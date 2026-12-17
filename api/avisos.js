// Avisos de la Liga (notificaciones push)
// GET  /api/avisos?accion=clave        → clave pública para suscribirse
// POST /api/avisos {accion:'suscribir', sub, sigue}   → guarda o actualiza la suscripción
// POST /api/avisos {accion:'desuscribir', endpoint}
// POST /api/avisos {accion:'prueba', endpoint}         → manda un aviso de prueba solo a ese teléfono
// POST /api/avisos {accion:'enviar', pin, titulo, cuerpo, a} → aviso manual desde /cargar (con el PIN de carga)
// POST /api/avisos {accion:'contar', pin}              → cuántos suscriptos hay
const crypto = require('crypto');
const P = require('./_push');

const esperar = ms => new Promise(r => setTimeout(r, ms));
const texto = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max) : '');
const hash = s => crypto.createHash('sha256').update(String(s)).digest();
const FALLOS = new Map();
function ipDe(req) { return String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x'; }
function pinOk(pin) {
  const real = process.env.CARGA_PIN || '';
  if (!real || typeof pin !== 'string' || !/^\d{4,12}$/.test(pin)) return false;
  return crypto.timingSafeEqual(hash(pin), hash(real));
}
function bloqueada(ip) { const r = FALLOS.get(ip); if (!r) return false; if (Date.now() - r.desde > 9e5) { FALLOS.delete(ip); return false; } return r.n >= 5; }
function fallo(ip) { const r = FALLOS.get(ip); if (!r || Date.now() - r.desde > 9e5) FALLOS.set(ip, { n: 1, desde: Date.now() }); else r.n++; }

const TEMA = /^(todo|cat:[ABCF]|eq:[ABCF]\|[^<>\u0000-\u001f]{1,60})$/;
function subValida(s) {
  if (!s || typeof s.endpoint !== 'string' || s.endpoint.length > 800 || !s.keys) return null;
  let u; try { u = new URL(s.endpoint); } catch (e) { return null; }
  if (u.protocol !== 'https:') return null;
  const { p256dh, auth } = s.keys;
  if (typeof p256dh !== 'string' || typeof auth !== 'string' || !/^[\w-]{80,100}$/.test(p256dh) || !/^[\w-]{16,32}$/.test(auth)) return null;
  return { endpoint: s.endpoint, keys: { p256dh, auth } };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!P.hayRedis()) return res.status(503).json({ ok: false, error: 'Falta conectar la base de avisos (Upstash Redis) en Vercel' });
  const accion = req.method === 'GET' ? req.query.accion : (req.body || {}).accion;
  try {
    if (accion === 'clave') {
      const v = await P.vapid();
      return res.json({ ok: true, clave: v.publica });
    }
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Método no permitido' });
    const b = req.body || {};

    if (accion === 'suscribir') {
      const sub = subValida(b.sub);
      const sigue = Array.isArray(b.sigue) ? [...new Set(b.sigue.filter(x => typeof x === 'string' && TEMA.test(x)))].slice(0, 60) : [];
      if (!sub) return res.status(400).json({ ok: false, error: 'Suscripción inválida' });
      if (!sigue.length) return res.status(400).json({ ok: false, error: 'Elegí al menos un equipo o categoría' });
      const id = P.idDe(sub.endpoint);
      const total = await P.redis('HLEN', 'liga:subs');
      if (total > 50000 && !(await P.redis('HEXISTS', 'liga:subs', id))) return res.status(507).json({ ok: false, error: 'Lleno' });
      await P.redis('HSET', 'liga:subs', id, JSON.stringify({ sub, sigue, desde: new Date().toISOString() }));
      return res.json({ ok: true, sigue });
    }
    if (accion === 'desuscribir') {
      if (typeof b.endpoint === 'string') await P.redis('HDEL', 'liga:subs', P.idDe(b.endpoint));
      return res.json({ ok: true });
    }
    if (accion === 'prueba') {
      if (typeof b.endpoint !== 'string') return res.status(400).json({ ok: false, error: 'Falta la suscripción' });
      const id = P.idDe(b.endpoint);
      const raw = await P.redis('HGET', 'liga:subs', id);
      if (!raw) return res.status(404).json({ ok: false, error: 'Este teléfono no tiene los avisos activados' });
      if (!(await P.redis('SET', 'liga:prueba:' + id, '1', 'NX', 'EX', 30))) return res.status(429).json({ ok: false, error: 'Esperá unos segundos para otra prueba' });
      const s = JSON.parse(raw);
      const st = await P.enviarA(s.sub, { titulo: '✅ Avisos activados', cuerpo: 'Así te van a llegar los resultados y los partidos del día de tus equipos.', url: './', tag: 'prueba' });
      if (st === 404 || st === 410) await P.redis('HDEL', 'liga:subs', id);
      return res.json({ ok: st >= 200 && st < 300, estado: st });
    }

    if (accion === 'ejemplos') {
      // Manda a ESE teléfono solamente una tanda de avisos de muestra, para ver cómo se ven
      if (typeof b.endpoint !== 'string') return res.status(400).json({ ok: false, error: 'Falta la suscripción' });
      const id = P.idDe(b.endpoint);
      const raw = await P.redis('HGET', 'liga:subs', id);
      if (!raw) return res.status(404).json({ ok: false, error: 'Este teléfono no tiene los avisos activados' });
      if (!(await P.redis('SET', 'liga:ejemplos:' + id, '1', 'NX', 'EX', 60))) return res.status(429).json({ ok: false, error: 'Esperá un minuto para ver los ejemplos otra vez' });
      const s = JSON.parse(raw);
      const ej = [
        { titulo: '⚽ Hoy juega Vial', cuerpo: '15:00 hs · Vial vs Imputables FC · Estadio del Bicentenario (Superfinal 2026)', url: './?cat=c#fixture', tag: 'ej-hoy' },
        { titulo: '🏁 Final · Necaxa 2-1 Central', cuerpo: 'Categoría B · Superfinal 2026. Resultado provisorio hasta el informe oficial.', url: './?cat=b#fixture', tag: 'ej-res' },
        { titulo: '🏆 ¡Tercer Tiempo campeona!', cuerpo: 'Liga Femenina · Gran final: Tercer Tiempo 2-1 Galana. Mirá cómo quedó el cuadro.', url: './?cat=f#fixture', tag: 'ej-camp' },
        { titulo: '📢 Cambio de horario', cuerpo: 'La Superfinal de la A pasa a las 18:30 hs. Mismo lugar: Estadio del Bicentenario.', url: './', tag: 'ej-manual' },
      ];
      let ok = 0;
      for (const d of ej) { const st = await P.enviarA(s.sub, d); if (st >= 200 && st < 300) ok++; await esperar(2500); }
      return res.json({ ok: ok > 0, enviados: ok });
    }

    // Acciones de administración (con el PIN de /cargar)
    const ip = ipDe(req);
    if (bloqueada(ip)) { await esperar(1500); return res.status(429).json({ ok: false, error: 'Demasiados intentos. Esperá 15 minutos.' }); }
    if (!pinOk(b.pin)) { fallo(ip); await esperar(2000); return res.status(401).json({ ok: false, error: 'PIN incorrecto' }); }
    FALLOS.delete(ip);
    if (accion === 'contar') {
      const lista = await P.suscriptos();
      const por = {};
      lista.forEach(s => (s.sigue || []).forEach(t => { const k = t === 'todo' ? 'todo' : t.slice(0, 5).replace('|', ''); por[k] = (por[k] || 0) + 1; }));
      return res.json({ ok: true, total: lista.length, por });
    }
    if (accion === 'enviar') {
      const titulo = texto(b.titulo, 80), cuerpo = texto(b.cuerpo, 220);
      const a = ['todo', 'A', 'B', 'C', 'F'].includes(b.a) ? b.a : 'todo';
      if (!titulo) return res.status(400).json({ ok: false, error: 'Falta el título' });
      const filtro = a === 'todo' ? () => true : s => (s.sigue || []).some(x => x === 'todo' || x === `cat:${a}` || x.startsWith(`eq:${a}|`));
      const r = await P.difundir(filtro, () => ({ titulo, cuerpo, url: a === 'todo' ? './' : `./?cat=${a.toLowerCase()}`, tag: 'manual-' + Date.now() }));
      return res.json({ ok: true, ...r });
    }
    return res.status(400).json({ ok: false, error: 'Acción desconocida' });
  } catch (e) {
    return res.status(500).json({ ok: false, error: 'Error de avisos: ' + String(e.message || e).slice(0, 120) });
  }
};
