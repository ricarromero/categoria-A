/* Prototipo 2027 · Página de cada equipo */
(function () {
  'use strict';
  const V2 = window.V2;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => V2.ctx.escapeHtml(s);
  const st = V2.st = V2.st || {};
  // Foto de portada por equipo y qué parte de la foto priorizar al recortar (x% y%)
  const PORTADAS = {
    constructores: ['img/constructores_portada.jpg', '50% 88%'],
    vial: ['img/vial_portada.jpg', '50% 42%'],
    central: ['img/central_portada.jpg', '50% 68%'],
    de_zurda: ['img/de_zurda_portada.jpg', '50% 62%'],
    al_costado: ['img/al_costado_portada.jpg', '50% 66%'],
    malvinas: ['img/malvinas_portada.jpg', '50% 58%'],
    nottingham: ['img/nottingham_portada.jpg', '50% 22%']
  };
  V2.portadaEquipo = id => (PORTADAS[String(id || '').toLowerCase()] || [null])[0];
  V2.portadaPos = id => (PORTADAS[String(id || '').toLowerCase()] || [])[1] || '';
  const jug = m => typeof m.golesL === 'number' && typeof m.golesV === 'number';
  function escudo(n) { const d = V2.ctx.DATA; const eq = (d.equipos || []).find(e => e.nombre.toLowerCase() === String(n).toLowerCase()); return (eq && eq.escudo) || V2.ctx.escudoGlobal(n) || V2.ctx.genericCrestUri(n); }
  const crest = (n, s) => `<span class="v2-crest" style="width:${s}px;height:${s}px"><img src="${escudo(n)}" alt="" loading="lazy"></span>`;
  const trofeo = '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>';

  V2.openTeam = function (id) {
    const t = V2.ctx.getTeam(id);
    if (!t || t.generic) return;
    st.team = t.id;
    st.teamTor = 'clausura';
    V2.ctx.switchTab('equipo');
  };

  function ganadorDe(m) {
    if (!jug(m)) return null;
    if (m.golesL !== m.golesV) return m.golesL > m.golesV ? m.local : m.visitante;
    if (m.penalesL != null) return m.penalesL > m.penalesV ? m.local : m.visitante;
    return m.ganador || null;
  }
  function palmares(nombre) {
    const c = V2.ctx, d = c.DATA, out = [];
    const ap = d.apertura || {};
    if (ap.campeon === nombre) out.push(['Campeón Apertura 2026', 'Copa de Oro', 'oro']);
    else if (ap.subcampeon === nombre) out.push(['Subcampeón Apertura 2026', 'Copa de Oro', '']);
    if (ap.campeonPlata === nombre) out.push(['Campeón Copa de Plata', 'Apertura 2026', 'plata']);
    if (ap.tercero === nombre) out.push(['3° puesto Apertura 2026', 'Copa de Oro', '']);
    const ps = ((d.clausura && d.clausura.crucesOficiales) || {}).partidos || [];
    const F = ps.find(p => p.codigo === 'F'), FP = ps.find(p => p.codigo === 'FP'), TP = ps.find(p => p.codigo === 'TP');
    const res = (m, yo) => { const a = m.local === yo; return `${a ? m.golesL : m.golesV}-${a ? m.golesV : m.golesL} con ${a ? m.visitante : m.local}`; };
    if (F && ganadorDe(F)) {
      if (ganadorDe(F) === nombre) out.push(['Campeón Clausura 2026', 'Copa de Oro · ' + res(F, nombre), 'oro']);
      else if (F.local === nombre || F.visitante === nombre) out.push(['Subcampeón Clausura 2026', 'Copa de Oro · ' + res(F, nombre), '']);
    }
    if (FP && ganadorDe(FP) === nombre) out.push(['Campeón Copa de Plata', 'Clausura 2026 · ' + res(FP, nombre), 'plata']);
    if (TP && ganadorDe(TP) === nombre) out.push(['3° puesto Clausura 2026', 'Copa de Oro · ' + res(TP, nombre), '']);
    try {
      const M = c.getChallengerModel();
      if (M && M.final.ganador) {
        const w = M.CC.equipos[M.final.ganador];
        const otro = [M.final.a, M.final.b].find(x => x && x.slot !== M.final.ganador);
        if (w === nombre) out.push(['Campeón Copa Challenger 2026', 'Final ganada ' + Math.max(M.final.res.a, M.final.res.b) + '-' + Math.min(M.final.res.a, M.final.res.b), 'cc']);
        else if (otro && otro.nombre === nombre) out.push(['Subcampeón Copa Challenger 2026', 'Llegó a la final', '']);
      }
    } catch (e) { /* sin copa */ }
    const t = (d.clausura && d.clausura.tablas) || {};
    const row = [...(t.zonaA || []), ...(t.zonaB || [])].find(r => r.equipo === nombre);
    if (row && row.pos === 1) out.push([`1° de la ${c.ZONA_UNICA ? 'tabla' : 'Zona ' + row.zona} del Clausura`, `${row.pts} puntos`, '']);
    const an = (d.tablaAnual || []).find(r => r.equipo === nombre);
    if (an && an.pos <= 3) out.push([`${an.pos}° en la Tabla Anual`, (d.tablaAnualModo === 'puntos' ? `${an.total} puntos` : `Coeficiente ${String(an.total).replace('.', ',')}`), '']);
    return out;
  }

  V2.equipo = function () {
    const c = V2.ctx, d = c.DATA, cont = $('#view-equipo');
    const eq = c.getTeam(st.team) || (d.equipos || [])[0];
    if (!eq || eq.generic) { cont.innerHTML = '<div class="v2-empty">No encontramos ese equipo.</div>'; return; }
    const nombre = eq.nombre;
    try { history.replaceState({ view: 'equipo' }, '', '#equipo=' + encodeURIComponent(eq.id)); } catch (e) { /* */ }
    const tor = st.teamTor || 'clausura';
    const T = tor === 'apertura' ? 'Apertura' : 'Clausura';
    const tabs = (d[tor] && d[tor].tablas) || {};
    const row = [...(tabs.zonaA || []), ...(tabs.zonaB || [])].find(r => r.equipo === nombre);
    const ms = c.getTeamChronologicalMatches(nombre).filter(m => m.torneo.indexOf(T) === 0);
    // orden cronológico: fase regular por fecha y después playoffs
    const reg = ms.filter(m => m.torneo === T).sort((a, b) => a.fechaNum - b.fechaNum);
    const po = ms.filter(m => m.torneo !== T).reverse();
    // fechas libres
    const libres = ((d[tor] && d[tor].fechas) || []).filter(f => (f.partidos || []).some(p => p.estado === 'libre' && (p.local === nombre || p.visitante === nombre))).map(f => f.numero);
    const items = [];
    const maxF = Math.max(0, ...reg.map(m => m.fechaNum), ...libres);
    for (let n = 1; n <= maxF; n++) {
      const m = reg.find(x => x.fechaNum === n);
      if (m) items.push({ lbl: 'Fecha ' + n, m });
      else if (libres.includes(n)) items.push({ lbl: 'Fecha ' + n, libre: true });
    }
    po.forEach(m => items.push({ lbl: m.faseLabel.replace(/^Ap /, ''), m, po: true }));
    const res = m => m.gf > m.gc ? 'g' : m.gf < m.gc ? 'p' : 'e';
    const pen = m => m.penalesL != null ? (m.esLocal ? `${m.penalesL}-${m.penalesV}` : `${m.penalesV}-${m.penalesL}`) : '';
    const penGano = m => m.penalesL != null && (m.esLocal ? m.penalesL > m.penalesV : m.penalesV > m.penalesL);
    const jugados = items.filter(i => i.m);
    const G = jugados.filter(i => res(i.m) === 'g').length, E = jugados.filter(i => res(i.m) === 'e').length, P = jugados.filter(i => res(i.m) === 'p').length;
    const GF = jugados.reduce((s, i) => s + i.m.gf, 0), GC = jugados.reduce((s, i) => s + i.m.gc, 0), CS = jugados.filter(i => i.m.gc === 0).length;
    const stats = [[jugados.length, 'Partidos'], [G, 'Ganados'], [E, 'Empatados'], [P, P === 1 ? 'Perdido' : 'Perdidos'], [GF, 'Goles a favor', 1], [GC, GC === 1 ? 'Gol en contra' : 'Goles en contra', 1], [CS, 'Vallas invictas', 1]]
      .map(([n, l, h]) => `<div class="v2-ts ${h ? 'h' : ''}"><b>${n}</b><span>${l}</span></div>`).join('') + (row ? `<div class="v2-ts h"><b>${row.pos}°</b><span>${c.ZONA_UNICA ? 'Posición' : 'Zona ' + row.zona}</span></div>` : '');
    const lista = items.map(i => {
      if (i.libre) return `<div class="v2-cp libre"><span class="v2-cp-f">${i.lbl}</span><span class="v2-cp-t">Fecha libre</span><span></span></div>`;
      const m = i.m, r = res(m), pw = penGano(m);
      const letra = r === 'e' && m.penalesL != null ? (pw ? 'g' : 'p') : r;
      return `<div class="v2-cp ${i.po ? 'po' : ''}"><span class="v2-cp-f">${esc(i.lbl)}</span><span class="v2-cp-t">${crest(m.rival, 32)}<button type="button" class="v2-tm" data-team="${esc(m.rival)}">vs ${esc(m.rival)}</button><small>${m.esLocal ? 'Local' : 'Visitante'}${pen(m) ? ' · penales ' + pen(m) : ''}${m.nota && /provis/i.test(m.nota) ? ' · provisorio' : ''}</small></span>
        <span class="v2-cp-r"><b>${m.gf}–${m.gc}</b><i class="${letra}">${letra.toUpperCase()}</i></span></div>`;
    }).join('') || '<div class="v2-empty">Todavía no jugó partidos en este torneo.</div>';
    // Próximo partido
    let prox = '';
    const pend = [];
    ((d.clausura && d.clausura.fechas) || []).forEach(f => (f.partidos || []).forEach(p => { if (p.estado === 'pendiente' && (p.local === nombre || p.visitante === nombre)) pend.push({ ...p, lbl: f.nombre, dia: p.dia || f.dia }); }));
    (((d.clausura && d.clausura.crucesOficiales) || {}).partidos || []).forEach(p => { if (!jug(p) && (p.local === nombre || p.visitante === nombre)) pend.push({ ...p, lbl: p.ronda }); });
    if (pend.length) {
      const p = pend[0], riv = p.local === nombre ? p.visitante : p.local;
      prox = `<div class="v2-side-c"><b class="v2-side-h">Próximo partido</b><div class="v2-prox1">${crest(riv, 44)}<span><b>vs ${esc(riv)}</b><small>${esc([p.lbl, p.dia, p.hora, (p.cancha || '').replace('Cancha de ', 'Cancha ')].filter(Boolean).join(' · '))}</small></span></div></div>`;
    }
    const pal = palmares(nombre);
    const palH = pal.length ? `<div class="v2-pal"><b class="v2-side-h">Temporada 2026</b>${pal.map(([a, b, k]) => `<div class="v2-pal-r"><span class="v2-pal-i ${k}">${trofeo}</span><span><b>${esc(a)}</b><small>${esc(b)}</small></span></div>`).join('')}</div>` : '';
    const gols = ((d[tor] && d[tor].goleadores) || []).filter(g => g.equipo === nombre);
    const golH = gols.length ? `<div class="v2-side-c"><b class="v2-side-h">Goleadores del ${T}</b>${gols.map(g => { const p = String(g.jugador).split(','); return `<div class="v2-gq"><span class="v2-gq-n">${g.goles}</span><span>${esc(p.length > 1 ? p.slice(1).join(',').trim() + ' ' + p[0].trim() : g.jugador)}</span><small>${g.pos}° en la tabla</small></div>`; }).join('')}</div>` : '';
    const sanc = (d.sanciones || []).filter(s => s.equipo === nombre && /vigente|curso|provis/i.test(s.estado || ''));
    const sanH = sanc.length ? `<div class="v2-side-c alerta"><b class="v2-side-h">No pueden jugar</b>${sanc.map(s => `<div class="v2-sq"><b>${esc(s.jugador)}</b><small>${esc(s.sancion || '')} · ${esc(s.estado || '')}</small></div>`).join('')}<button type="button" class="v2-link" data-goto="sanciones">Ver sanciones →</button></div>` : '';
    const F = window.LIGA_FOTOS || {};
    const albs = (F.albumes || []).filter(a => { const dd = c.CAT_DATOS[a.cat]; const p = (((dd && dd.clausura && dd.clausura.crucesOficiales) || {}).partidos || []).find(x => x.codigo === a.codigo); return p && (p.local === nombre || p.visitante === nombre); });
    const fotH = albs.length ? `<button type="button" class="v2-side-l" data-goto="fotos"><span><b>Fotos de ${esc(nombre)}</b><small>${albs.length} ${albs.length === 1 ? 'álbum' : 'álbumes'} de sus partidos</small></span><em>→</em></button>` : '';
    // Historia del equipo (js: historias.js)
    const H = (window.LIGA_HISTORIAS || {})[String(eq.id || '').toLowerCase()];
    const histH = H ? (() => {
      const tit = (H.hitos || []).filter(h => /^Campe/.test(h.titulo)).length;
      const datos = [H.fundado && ['Fundado', H.fundado], H.desde && ['En la liga desde', H.desde], H.categoriaInicial && ['Arrancó en la', 'Categoría ' + H.categoriaInicial], tit && ['Títulos', tit]].filter(Boolean);
      return `<section class="v2-sec v2-hist"><div class="v2-h2row"><h2 class="v2-h2">Historia</h2><span class="v2-muted">Su recorrido en la liga</span></div>
        ${H.resumen ? `<p class="v2-hist-r">${esc(H.resumen)}</p>` : ''}
        <div class="v2-hist-d">${datos.map(([a, b]) => `<div><small>${esc(a)}</small><b>${esc(String(b))}</b></div>`).join('')}</div>
        <ol class="v2-hist-l">${(H.hitos || []).map(h => `<li><span class="v2-hist-y">${esc(String(h.anio))}</span><span class="v2-pal-i ${esc(h.tipo || '')}">${h.tipo === 'asc' ? '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>' : h.tipo === 'inicio' ? '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>' : h.tipo === 'perm' ? '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>' : h.tipo === 'desc' ? '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12l7 7 7-7"/></svg>' : trofeo}</span><span><b>${esc(h.titulo)}</b>${h.detalle ? `<small>${esc(h.detalle)}</small>` : ''}</span></li>`).join('')}</ol></section>`;
    })() : '';
    const igH = eq.instagram ? `<a class="v2-side-l" href="${esc(eq.instagram)}" target="_blank" rel="noopener noreferrer"><span><b>Instagram</b><small>${esc(eq.instagramHandle || '')}</small></span><em>↗</em></a>` : '';
    // Otros equipos
    const otros = (d.equipos || []).filter(e => e.nombre !== nombre).sort((a, b) => a.nombre.localeCompare(b.nombre));
    cont.innerHTML = `<div class="v2-bar"><button type="button" class="v2-pl" data-goto="equipos">← Todos los equipos</button><div class="v2-pills">${['clausura', 'apertura'].map(k => `<button type="button" class="v2-pl ${k === tor ? 'on' : ''}" data-tor="${k}">${k === 'clausura' ? 'Clausura' : 'Apertura'}</button>`).join('')}</div></div>
      <div class="v2-tss">${stats}</div>
      <div class="v2-tcols">
        <div class="v2-tmain">${prox ? '' : ''}<div class="v2-h2row"><h2 class="v2-h2">Campaña ${T}</h2><span class="v2-muted">Fase regular${po.length ? ' y playoffs' : ''}</span></div><div class="v2-cps">${lista}</div></div>
        <aside class="v2-tside">${prox}${palH}${sanH}${golH}${fotH}${igH}</aside>
      </div>
      ${histH}
      <section class="v2-sec"><h2 class="v2-h2">Otros equipos de la ${c.CAT === 'F' ? 'Femenina' : c.CAT}</h2><div class="v2-otros">${otros.map(e => `<button type="button" class="v2-otro" data-team="${esc(e.nombre)}">${crest(e.nombre, 44)}<span>${esc(e.nombre)}</span></button>`).join('')}</div></section>`;
    $$('[data-tor]', cont).forEach(b => b.addEventListener('click', () => { st.teamTor = b.dataset.tor; V2.equipo(); }));
    $$('[data-goto]', cont).forEach(b => b.addEventListener('click', () => c.switchTab(b.dataset.goto)));
    $$('[data-team]', cont).forEach(b => b.addEventListener('click', () => V2.openTeam(b.dataset.team)));
    // Banda: nombre, escudo y títulos
    const zona = row ? (c.ZONA_UNICA ? 'Zona única' : 'Zona ' + row.zona) : '';
    const titulos = pal.filter(p => /^Campeón/.test(p[0]));
    const chip = titulos.length >= 2 ? (titulos.filter(p => /Apertura|Clausura/.test(p[0]) && p[2] === 'oro').length >= 2 ? 'Bicampeón 2026' : `${titulos.length} títulos en 2026`) : titulos.length ? titulos[0][0] : '';
    V2.setTeamBand(nombre, `${c.catNombre(c.CAT)}${zona ? ' · ' + zona : ''}`, `<div class="v2-tb-x">${chip ? `<span class="v2-tag">${esc(chip)}</span>` : ''}<span class="v2-tb-crest"><img src="${escudo(nombre)}" alt="Escudo de ${esc(nombre)}"></span></div>`, V2.portadaEquipo(eq.id), V2.portadaPos(eq.id));
    document.title = `${nombre} · ${c.catNombre(c.CAT)} · La Liga Universitaria`;
  };
})();
