// Avisos (Web Push) sin dependencias: cifrado aes128gcm (RFC 8291) + firma VAPID (RFC 8292) con el crypto de Node.
// Los suscriptos y las claves VAPID se guardan en Upstash Redis (base conectada desde Vercel → Storage).
// Los archivos de /api que empiezan con "_" no son rutas públicas: esto solo lo usan avisos.js, avisos-hoy.js y guardar.js.
const crypto = require('crypto');

const b64u = buf => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64u = s => Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64');

// ---------- Redis (API REST de Upstash) ----------
const R_URL = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const R_TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const hayRedis = () => !!(R_URL() && R_TOKEN());
async function redis(...cmd) {
  const r = await fetch(R_URL(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${R_TOKEN()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error('Redis: ' + (j.error || r.status));
  return j.result;
}

// ---------- Claves VAPID: se generan solas la primera vez y quedan en Redis ----------
let VAPID = null;
async function vapid() {
  if (VAPID) return VAPID;
  let v = await redis('GET', 'liga:vapid');
  if (!v) {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
    const jwk = privateKey.export({ format: 'jwk' });
    const pub = publicKey.export({ format: 'jwk' });
    const nuevo = JSON.stringify({ jwk, publica: b64u(Buffer.concat([Buffer.from([4]), deB64u(pub.x), deB64u(pub.y)])) });
    await redis('SET', 'liga:vapid', nuevo, 'NX'); // si dos llamadas compiten, gana la primera
    v = await redis('GET', 'liga:vapid');
  }
  const o = JSON.parse(v);
  VAPID = { publica: o.publica, privada: crypto.createPrivateKey({ key: o.jwk, format: 'jwk' }) };
  return VAPID;
}

function jwtVapid(endpoint, privada) {
  const aud = new URL(endpoint).origin;
  const sub = process.env.VAPID_SUBJECT || 'https://ligauniversitaria.vercel.app';
  const h = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const p = b64u(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub }));
  const firma = crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key: privada, dsaEncoding: 'ieee-p1363' });
  return `${h}.${p}.${b64u(firma)}`;
}

const hmac = (k, d) => crypto.createHmac('sha256', k).update(d).digest();

// Cifra el contenido para una suscripción (RFC 8291, un solo registro)
function cifrar(sub, payload) {
  const uaPub = deB64u(sub.keys.p256dh), auth = deB64u(sub.keys.auth);
  const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys();
  const asPub = ecdh.getPublicKey();
  const secreto = ecdh.computeSecret(uaPub);
  const prkKey = hmac(auth, secreto);
  const ikm = hmac(prkKey, Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, asPub, Buffer.from([1])]));
  const salt = crypto.randomBytes(16);
  const prk = hmac(salt, ikm);
  const cek = hmac(prk, Buffer.from('Content-Encoding: aes128gcm\0\x01')).subarray(0, 16);
  const nonce = hmac(prk, Buffer.from('Content-Encoding: nonce\0\x01')).subarray(0, 12);
  const c = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const cuerpo = Buffer.concat([c.update(Buffer.concat([Buffer.from(payload), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([asPub.length]), asPub, cuerpo]);
}

// Manda un aviso a una suscripción. Devuelve el código HTTP del servicio de push (201 = enviado; 404/410 = ya no existe).
async function enviarA(sub, datos) {
  const v = await vapid();
  const r = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `vapid t=${jwtVapid(sub.endpoint, v.privada)}, k=${v.publica}`,
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: String(datos.ttl || 6 * 3600),
      Urgency: 'normal',
    },
    body: cifrar(sub, JSON.stringify({ t: datos.titulo, b: datos.cuerpo, u: datos.url || './', tag: datos.tag || undefined })),
  });
  return r.status;
}

// ---------- Suscriptos ----------
const idDe = endpoint => crypto.createHash('sha256').update(endpoint).digest('hex').slice(0, 24);
async function suscriptos() {
  const plano = await redis('HGETALL', 'liga:subs') || [];
  const out = [];
  for (let i = 0; i < plano.length; i += 2) { try { out.push({ id: plano[i], ...JSON.parse(plano[i + 1]) }); } catch (e) { /* dato roto */ } }
  return out;
}

// ¿Este suscripto sigue alguno de estos temas? temas: ['todo', 'cat:B', 'eq:B|Necaxa', ...]
const sigueAlgo = (s, temas) => (s.sigue || []).some(x => x === 'todo' || temas.includes(x));
function temasPartido(cat, local, visitante) {
  if (cat === 'P') return ['nombre|' + local, 'nombre|' + visitante]; // promoción: equipos de distintas categorías
  return [`cat:${cat}`, `eq:${cat}|${local}`, `eq:${cat}|${visitante}`];
}
const coincide = (s, temas) => sigueAlgo(s, temas) || (s.sigue || []).some(x => x.startsWith('eq:') && temas.includes('nombre|' + x.split('|').slice(1).join('|')));

// Envía a todos los que correspondan, de a 20 en paralelo, y borra las suscripciones vencidas.
async function difundir(filtro, datosDe) {
  const lista = (await suscriptos()).filter(filtro);
  let ok = 0, vencidas = 0;
  for (let i = 0; i < lista.length; i += 20) {
    await Promise.all(lista.slice(i, i + 20).map(async s => {
      const d = datosDe(s); if (!d) return;
      try {
        const st = await enviarA(s.sub, d);
        if (st >= 200 && st < 300) ok++;
        else if (st === 404 || st === 410) { vencidas++; await redis('HDEL', 'liga:subs', s.id); }
      } catch (e) { /* un aviso que falla no frena al resto */ }
    }));
  }
  return { destinatarios: lista.length, enviados: ok, vencidas };
}

const NOMBRE_CAT = { A: 'Categoría A', B: 'Categoría B', C: 'Categoría C', F: 'Liga Femenina', P: 'Promoción' };

// Lo llama guardar.js después de cargar un resultado en /cargar
async function avisarResultado({ cat, torneo, clave, local, visitante, item }) {
  if (!hayRedis()) return null;
  const marca = `${item.golesL}-${item.golesV}` + (item.penalesL != null ? ` (${item.penalesL}-${item.penalesV})` : '');
  const previo = await redis('GET', 'liga:res:' + clave);
  if (previo === marca) return null; // mismo resultado guardado otra vez: no repetir el aviso
  await redis('SET', 'liga:res:' + clave, marca, 'EX', 60 * 60 * 24 * 120);
  const temas = temasPartido(cat, local, visitante);
  const pen = item.penalesL != null ? ` · Penales ${item.penalesL}-${item.penalesV}` : '';
  const ronda = torneo === 'playoffs' ? 'Playoffs' : torneo === 'challenger' ? 'Copa Challenger' : torneo === 'promocion' ? 'Promoción' : '';
  return difundir(s => coincide(s, temas), () => ({
    titulo: `${previo ? '✏️ Corregido · ' : '🏁 Final · '}${local} ${item.golesL}-${item.golesV} ${visitante}`,
    cuerpo: `${NOMBRE_CAT[cat] || ''}${ronda ? ' · ' + ronda : ''}${pen}. Resultado provisorio hasta el informe oficial.`,
    url: cat === 'P' ? './' : `./?cat=${cat.toLowerCase()}#fixture`,
    tag: 'res-' + clave,
  }));
}

module.exports = { hayRedis, redis, vapid, enviarA, idDe, suscriptos, difundir, coincide, sigueAlgo, temasPartido, avisarResultado, NOMBRE_CAT, _cifrar: cifrar, _jwt: jwtVapid, b64u, deB64u };
