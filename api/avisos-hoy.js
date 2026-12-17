// Aviso de la mañana: "Hoy juega tu equipo". Lo dispara la tarea programada de Vercel una vez por día (ver vercel.json).
// Lee los partidos con fecha de hoy de los mismos archivos de datos de la página y avisa a quien siga a esos equipos.
// Aunque alguien llame a esta dirección a mano, manda una sola vez por día (queda marcado en Redis).
const vm = require('vm');
const P = require('./_push');

const ARCHIVOS = ['js/data.js', 'js/data_b.js', 'js/data_c.js', 'js/data_f.js', 'js/promocion.js'];

async function cargarDatos(base) {
  const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
  for (const f of ARCHIVOS) {
    try {
      const r = await fetch(`${base}/${f}?v=${Date.now()}`);
      if (r.ok) vm.runInContext(await r.text(), ctx, { timeout: 2000 });
    } catch (e) { /* si falta un archivo, seguimos con el resto */ }
  }
  return ctx.window;
}

function partidosDeHoy(W, hoy) {
  const out = [];
  const D = { A: W.LIGA_DATA, B: W.LIGA_DATA_B, C: W.LIGA_DATA_C, F: W.LIGA_DATA_F };
  for (const c of Object.keys(D)) {
    const d = D[c]; if (!d) continue;
    for (const t of ['apertura', 'clausura']) {
      const o = d[t] && d[t].crucesOficiales;
      ((o && o.partidos) || []).forEach(x => out.push({ cat: c, ...x }));
      ((d[t] && d[t].fechas) || []).forEach(f => (f.partidos || []).forEach(x => out.push({ cat: c, fecha: x.fecha || f.fecha, dia: x.dia || f.dia, hora: x.hora || f.hora, cancha: x.cancha, local: x.local, visitante: x.visitante, golesL: x.golesL, ronda: f.nombre })));
    }
  }
  const PR = W.LIGA_PROMOCION;
  ((PR && PR.partidos) || []).forEach(x => out.push({ cat: 'P', ...x, ronda: 'Promoción' }));
  return out.filter(x => x.fecha === hoy && x.local && x.visitante && x.golesL == null && !/ganador|perdedor|libre/i.test(x.local + x.visitante));
}

const min = h => { const m = /(\d+):(\d+)/.exec(h || ''); return m ? +m[1] * 60 + +m[2] : 9999; };
const lugar = c => (c || '').replace('Cancha de ', 'Cancha de ').trim();

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!P.hayRedis()) return res.status(503).json({ ok: false, error: 'Sin base de avisos' });
  const hoy = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10); // hora de Argentina
  try {
    if (!(await P.redis('SET', 'liga:hoy:' + hoy, '1', 'NX', 'EX', 60 * 60 * 36))) return res.json({ ok: true, yaEnviado: hoy });
    const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || 'ligauniversitaria.vercel.app';
    const W = await cargarDatos('https://' + host);
    const ps = partidosDeHoy(W, hoy).sort((a, b) => min(a.hora) - min(b.hora));
    if (!ps.length) return res.json({ ok: true, hoy, partidos: 0 });
    const temasDe = x => P.temasPartido(x.cat, x.local, x.visitante);
    const r = await P.difundir(s => ps.some(x => P.coincide(s, temasDe(x))), s => {
      const mios = ps.filter(x => P.coincide(s, temasDe(x)));
      if (!mios.length) return null;
      if (mios.length === 1) {
        const x = mios[0];
        const sigueEq = (s.sigue || []).find(t => t === `eq:${x.cat}|${x.local}` || t === `eq:${x.cat}|${x.visitante}`);
        const quien = sigueEq ? sigueEq.split('|').slice(1).join('|') : null;
        return {
          titulo: quien ? `⚽ Hoy juega ${quien}` : `⚽ Hoy hay partido · ${P.NOMBRE_CAT[x.cat]}`,
          cuerpo: `${x.hora ? x.hora + ' hs · ' : ''}${x.local} vs ${x.visitante}${x.cancha ? ' · ' + lugar(x.cancha) : ''}${x.ronda ? ' (' + x.ronda + ')' : ''}`,
          url: x.cat === 'P' ? './' : `./?cat=${x.cat.toLowerCase()}#fixture`, tag: 'hoy-' + hoy, ttl: 12 * 3600,
        };
      }
      return {
        titulo: `⚽ Hoy hay ${mios.length} partidos que seguís`,
        cuerpo: mios.slice(0, 4).map(x => `${x.hora || ''} ${x.local} vs ${x.visitante}`.trim()).join(' · ') + (mios.length > 4 ? ' · y más' : ''),
        url: './', tag: 'hoy-' + hoy, ttl: 12 * 3600,
      };
    });
    return res.json({ ok: true, hoy, partidos: ps.length, ...r });
  } catch (e) {
    await P.redis('DEL', 'liga:hoy:' + hoy).catch(() => {});
    return res.status(500).json({ ok: false, error: String(e.message || e).slice(0, 120) });
  }
};
