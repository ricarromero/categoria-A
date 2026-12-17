/* Prototipo 2027 · Posiciones, Fixture, Goleadores y Estadísticas con el diseño nuevo */
(function () {
  'use strict';
  const V2 = window.V2;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => V2.ctx.escapeHtml(s);
  const st = V2.st = V2.st || { pos: 'clausura', fx: 'clausura', fxRonda: null, gol: 'clausura', est: 'clausura' };
  const jug = m => typeof m.golesL === 'number' && typeof m.golesV === 'number';
  function escudo(n) {
    const d = V2.ctx.DATA;
    const eq = (d.equipos || []).find(e => e.nombre.toLowerCase() === String(n).toLowerCase());
    return (eq && eq.escudo) || V2.ctx.escudoGlobal(n) || V2.ctx.genericCrestUri(n);
  }
  const crest = (n, s) => `<span class="v2-crest" style="width:${s}px;height:${s}px"><img src="${escudo(n)}" alt="" loading="lazy"></span>`;
  const team = (n, cls) => `<button type="button" class="v2-tm ${cls || ''}" data-team="${esc(n)}">${esc(n)}</button>`;
  const pills = (opts, cur, key) => `<div class="v2-pills">${opts.map(([v, t]) => `<button type="button" class="v2-pl ${v === cur ? 'on' : ''}" data-st="${key}" data-v="${v}">${t}</button>`).join('')}</div>`;
  function bindAll(cont, rerender) {
    $$('[data-st]', cont).forEach(b => b.addEventListener('click', () => { st[b.dataset.st] = b.dataset.v; if (b.dataset.st === 'fx') st.fxRonda = null; rerender(); }));
    $$('[data-team]', cont).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const t = V2.ctx.getTeam(b.dataset.team); if (t && !t.generic) V2.ctx.openTeamModal(t.id); }));
    $$('[data-goto]', cont).forEach(b => b.addEventListener('click', () => V2.ctx.switchTab(b.dataset.goto)));
  }
  const nombreJug = j => { const p = String(j).split(','); return p.length > 1 ? `${p.slice(1).join(',').trim()} ${p[0].trim()}` : j; };
  const tor = t => (t === 'apertura' ? 'Apertura' : t === 'anual' ? 'Temporada' : 'Clausura') + ' 2026';
  function kicker(t) { const k = $('#v2Kicker'); if (k) k.textContent = `${tor(t)} · ${V2.ctx.catNombre(V2.ctx.CAT)}`; }

  // ================= POSICIONES =================
  V2.posiciones = function () {
    const c = V2.ctx, d = c.DATA, cont = $('#view-posiciones');
    const t = st.pos;
    kicker(t);
    const nCamp = (d.formato && d.formato.clausura && d.formato.clausura.campeonato) || 4;
    const zonaUnica = c.ZONA_UNICA;
    const th = (x, w, al, cls) => `<th scope="col" style="width:${w}" class="${cls || ''} ${al || ''}">${x}</th>`;
    const tabla = (titulo, rows) => {
      const n = (rows || []).length;
      const body = (rows || []).map((r, i) => {
        const q = r.pos <= nCamp;
        const cut = r.pos === nCamp && r.pos < n;
        return `<tr class="${cut ? 'cut' : ''}"><td class="p"><span class="v2-posb ${q ? 'q' : ''}">${r.pos}</span></td>
          <th scope="row" class="e"><span class="v2-te">${crest(r.equipo, 34)}${team(r.equipo)}${r.sancion ? `<span class="v2-sanc">${r.sancion} pts</span>` : ''}</span></th>
          <td>${r.pj}</td><td>${r.pg}</td><td>${r.pe}</td><td>${r.pp}</td><td class="h">${r.gf}</td><td class="h">${r.gc}</td><td>${r.dg > 0 ? '+' : ''}${r.dg}</td><td class="pts">${r.pts}</td></tr>`;
      }).join('');
      return `<div class="v2-tb"><div class="v2-tb-h"><h2>${titulo}</h2><span>${n} equipos</span></div>
        <div class="v2-tbw"><table class="v2-t"><thead><tr>${th('#', '9%', 'l')}${th('Equipo', '37%', 'l')}${th('PJ', '6%')}${th('G', '6%')}${th('E', '6%')}${th('P', '6%')}${th('GF', '6%', '', 'h')}${th('GC', '6%', '', 'h')}${th('DG', '7%')}${th('Pts', '11%', 'r')}</tr></thead><tbody>${body}</tbody></table></div></div>`;
    };
    let html = '';
    if (t === 'anual') {
      const rows = d.tablaAnual || []; const PTS = d.tablaAnualModo === 'puntos'; const f2 = x => PTS ? x : Number(x).toFixed(2).replace('.', ',');
      const n = rows.length;
      html = rows.length ? `<div class="v2-tb wide"><div class="v2-tb-h"><h2>Tabla anual</h2><span>${PTS ? 'Suma de puntos de Apertura y Clausura, más los bonus' : 'Coeficiente: (puntos + bonus) ÷ partidos de cada torneo'}</span></div>
        <div class="v2-tbw"><table class="v2-t"><thead><tr>${th('#', '6%', 'l')}${th('Equipo', '34%', 'l')}${th('Pts Ap.', '8%')}${th('Bonus', '7%')}${PTS ? th('Total Ap.', '9%') : th('Coef. Ap.', '9%')}${th('Pts Cl.', '8%')}${th('Bonus', '7%')}${PTS ? th('Total Cl.', '9%') : th('Coef. Cl.', '9%')}${th('Total', '12%', 'r')}</tr></thead><tbody>
        ${rows.map(r => `<tr class="${r.pos > n - 2 ? 'desc' : ''}"><td class="p"><span class="v2-posb ${r.pos <= 1 ? 'q' : ''}">${r.pos}</span></td><th scope="row" class="e"><span class="v2-te">${crest(r.equipo, 34)}${team(r.equipo)}</span></th><td>${r.ptsAp}</td><td>${r.bonus ? '+' + r.bonus : '–'}</td><td>${PTS ? r.totalAp : Number(r.coefAp).toFixed(2).replace('.', ',')}</td><td>${r.ptsCl}</td><td>${r.bonusCl ? '+' + r.bonusCl : '–'}</td><td>${PTS ? r.totalCl : Number(r.coefCl).toFixed(2).replace('.', ',')}</td><td class="pts">${f2(r.total)}</td></tr>`).join('')}
        </tbody></table></div></div>
        <div class="v2-legend"><span><i class="lg-d"></i>Últimos puestos: zona de descenso según el reglamento de la categoría</span></div>` : '<div class="v2-empty">La tabla anual todavía no está disponible.</div>';
    } else {
      const tb = (d[t] && d[t].tablas) || {};
      const dos = tb.zonaB && tb.zonaB.length && !zonaUnica;
      html = `<div class="v2-tbs">${dos ? tabla('Zona A', tb.zonaA) + tabla('Zona B', tb.zonaB) : tabla(zonaUnica ? 'Zona única' : 'Tabla', tb.zonaA)}</div>
        <div class="v2-legend"><span><i class="lg-q"></i><b>1° a ${nCamp}°</b> Fase Campeonato (Copa de Oro)</span><span><i class="lg-p"></i><b>${nCamp + 1}° en adelante</b> Copa de Plata</span>
        <span class="v2-muted">Las tablas se actualizan con el informe oficial de cada fecha.</span>
        ${t === 'clausura' && d.clausura && d.clausura.crucesOficiales ? '<button type="button" class="v2-pl on" data-goto="fixture">Ver los cruces →</button>' : ''}</div>`;
    }
    cont.innerHTML = `<div class="v2-bar">${pills([['clausura', 'Clausura'], ['apertura', 'Apertura'], ['anual', 'Tabla anual']], t, 'pos')}</div>${html}`;
    bindAll(cont, V2.posiciones);
  };

  // ================= FIXTURE =================
  function cardPartido(p, extra, copa) {
    const hecho = jug(p) && p.estado !== 'pendiente';
    if (p.estado === 'libre') {
      const eq = p.local === 'Libre' ? p.visitante : p.local;
      return `<div class="v2-mc libre">${crest(eq, 40)}<span><b>${esc(eq)}</b><small>Fecha libre</small></span></div>`;
    }
    let gL = null, gV = null;
    if (hecho) {
      if (p.golesL !== p.golesV) { gL = p.golesL > p.golesV; gV = !gL; }
      else if (p.penalesL != null) { gL = p.penalesL > p.penalesV; gV = !gL; }
      else if (p.ganador) { gL = p.ganador === p.local; gV = !gL; }
    }
    const fila = (n, g, w, pen) => `<div class="v2-mc-r ${hecho && !w ? 'lose' : ''}">${crest(n, 40)}${team(n)}${pen != null ? `<small class="v2-pen">(${pen})</small>` : ''}<b class="${w ? 'w' : ''}">${hecho ? g : ''}</b></div>`;
    const info = [copa ? p.dia : '', p.hora, (p.cancha || '').replace('Cancha de ', 'Cancha ')].filter(Boolean).join(' · ') || (hecho ? '' : 'Horario a confirmar');
    const estado = hecho ? (p.provisorio ? '<span class="v2-st prov">Provisorio</span>' : '<span class="v2-st fin">Final</span>') : '<span class="v2-st pen">Por jugar</span>';
    return `<div class="v2-mc ${hecho ? '' : 'pend'}">${copa ? `<span class="v2-copa ${/Plata/.test(copa) ? 'plata' : ''}">${esc(copa)}</span>` : ''}<div class="v2-mc-h"><span>${esc(extra || '')}${extra && info ? ' · ' : ''}${esc(info)}</span>${estado}</div>
      ${fila(p.local, p.golesL, gL, p.penalesL)}${fila(p.visitante, p.golesV, gV, p.penalesV)}${p.nota && !/^Penales/.test(p.nota) ? `<div class="v2-mc-n">${esc(p.nota)}</div>` : ''}</div>`;
  }
  function playoffsGrupos(t) {
    const d = V2.ctx.DATA;
    const RON = r => /final$/i.test(r) && !/semi|cuartos/i.test(r) ? 'Finales' : /3/.test(r) ? 'Finales' : /semi/i.test(r) ? 'Semifinales' : 'Cuartos de final';
    const orden = ['Finales', 'Semifinales', 'Cuartos de final'];
    const g = {};
    let nota = '';
    if (t === 'clausura') {
      const co = d.clausura && d.clausura.crucesOficiales;
      if (!co || !(co.partidos || []).length) return null;
      co.partidos.forEach(p => { const k = RON(p.ronda); (g[k] = g[k] || []).push({ ...p, _lbl: `${p.copa === 'Copa de Plata' ? 'Copa de Plata' : 'Copa de Oro'} · ${p.ronda}` }); });
      const dir = co.directos ? Object.values(co.directos) : [];
      if (dir.length) nota = `Directo a semifinales de la Copa de Plata: ${dir.join(', ')}`;
    } else {
      const p = d.apertura && d.apertura.playoffs;
      if (!p) return null;
      [['Copa de Oro', p.faseCampeonato], ['Copa de Plata', p.copaPlata]].forEach(([copa, x]) => {
        if (!x) return;
        [['Final', x.final], ['3° puesto', x.tercerPuesto], ['Semifinales', x.semifinales], ['Cuartos de final', x.cuartos]].forEach(([r, v]) => {
          (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean).forEach(m => { const k = RON(r); (g[k] = g[k] || []).push({ ...m, estado: jug(m) ? 'finalizado' : 'pendiente', _lbl: `${copa} · ${r}` }); });
        });
      });
    }
    const rank = l => (/Oro/.test(l) ? 0 : 2) + (/3°/.test(l) ? 1 : 0);
    Object.values(g).forEach(arr => arr.sort((a, b) => rank(a._lbl) - rank(b._lbl) || String(a.codigo).localeCompare(String(b.codigo))));
    const keys = orden.filter(k => g[k]);
    return keys.length ? { keys, g, nota } : null;
  }
  V2.fixture = function () {
    const c = V2.ctx, d = c.DATA, cont = $('#view-fixture');
    const t = st.fx;
    kicker(t);
    const fechas = (d[t] && d[t].fechas) || [];
    const po = playoffsGrupos(t);
    if (!st.fxRonda) {
      if (t === 'clausura') {
        const enJuego = fechas.find(f => !f.disputada && (f.partidos || []).some(p => p.estado === 'pendiente' || (p.estado === 'finalizado' && p.provisorio)));
        st.fxRonda = po && (!enJuego) ? 'po' : String(enJuego ? enJuego.numero : (c.state.fixtureFecha || fechas.length));
      } else st.fxRonda = po ? 'po' : String(fechas.length);
    }
    const r = st.fxRonda;
    const chips = `<div class="v2-pills">${fechas.map(f => `<button type="button" class="v2-pl ${String(f.numero) === r ? 'on' : ''}" data-r="${f.numero}">F${f.numero}</button>`).join('')}${po ? `<button type="button" class="v2-pl ${r === 'po' ? 'on' : ''}" data-r="po">Playoffs</button>` : ''}</div>`;
    let body = '';
    if (r === 'po' && po) {
      body = (po.nota ? `<div class="v2-info">${esc(po.nota)}</div>` : '') + po.keys.map(k => `<div class="v2-grp"><div class="v2-grp-h"><h2>${esc(k)}</h2><span class="v2-muted">${po.g[k].length} partidos</span></div>
        <div class="v2-mcs">${po.g[k].map(p => cardPartido(p, '', p._lbl)).join('')}</div></div>`).join('');
    } else {
      const f = fechas.find(x => String(x.numero) === r) || fechas[fechas.length - 1];
      if (f) {
        const zonas = {};
        (f.partidos || []).forEach(p => { const z = c.ZONA_UNICA ? 'Partidos' : (p.zona || 'Partidos'); (zonas[z] = zonas[z] || []).push(p); });
        const mins = h => { const m = /(\d+):(\d+)/.exec(h || ''); return m ? +m[1] * 60 + +m[2] : 9999; };
        const jugados = (f.partidos || []).filter(p => p.estado === 'finalizado').length, tot = (f.partidos || []).filter(p => p.estado !== 'libre').length;
        body = `<div class="v2-info"><b>${esc(f.nombre)}${f.dia ? ' · ' + esc(f.dia) : ''}</b><span>${jugados === tot ? (f.disputada ? 'Todos los partidos finalizados · resultados oficiales' : 'Partidos finalizados · resultados provisorios hasta el informe oficial') : `${jugados} de ${tot} partidos jugados`}</span></div>` +
          Object.keys(zonas).map(z => `<div class="v2-grp"><div class="v2-grp-h"><h2>${esc(z)}</h2><span class="v2-muted">${zonas[z].filter(p => p.estado !== 'libre').length} partidos</span></div>
          <div class="v2-mcs">${zonas[z].slice().sort((a, b) => (a.estado === 'libre') - (b.estado === 'libre') || mins(a.hora) - mins(b.hora)).map(p => cardPartido(p, p.dia && f.dia && p.dia !== f.dia ? p.dia : '')).join('')}</div></div>`).join('');
      }
    }
    cont.innerHTML = `<div class="v2-bar">${pills([['clausura', 'Clausura'], ['apertura', 'Apertura']], t, 'fx')}${chips}</div>${body}`;
    $$('[data-r]', cont).forEach(b => b.addEventListener('click', () => { st.fxRonda = b.dataset.r; V2.fixture(); }));
    bindAll(cont, V2.fixture);
  };

  // ================= GOLEADORES =================
  V2.goleadores = function () {
    const c = V2.ctx, d = c.DATA, cont = $('#view-goleadores');
    const t = st.gol;
    kicker(t);
    const L = ((d[t] && d[t].goleadores) || []).slice().sort((a, b) => a.pos - b.pos || b.goles - a.goles);
    if (!L.length) { cont.innerHTML = `<div class="v2-bar">${pills([['clausura', 'Clausura'], ['apertura', 'Apertura']], t, 'gol')}</div><div class="v2-empty">Todavía no hay goleadores cargados.</div>`; bindAll(cont, V2.goleadores); return; }
    const top = L.filter(g => g.pos <= 3).slice(0, 4);
    const podio = top.map((g, i) => `<div class="v2-pod ${g.pos === 1 && i === 0 ? 'first' : ''}"><div class="v2-pod-h"><span>${g.pos}°</span>${crest(g.equipo, 52)}</div>
      <div><div class="v2-pod-n">${g.goles}</div><div class="v2-pod-l">Goles</div><b>${esc(nombreJug(g.jugador))}</b>${team(g.equipo, 'sub')}</div></div>`).join('');
    const rest = L.slice(top.length);
    const porEq = {};
    L.forEach(g => { porEq[g.equipo] = (porEq[g.equipo] || 0) + g.goles; });
    const eqs = Object.entries(porEq).sort((a, b) => b[1] - a[1]).slice(0, 5);
    cont.innerHTML = `<div class="v2-bar">${pills([['clausura', 'Clausura'], ['apertura', 'Apertura']], t, 'gol')}</div>
      <div class="v2-pods">${podio}</div>
      ${rest.length ? `<div class="v2-gl"><div class="v2-gl-main"><h2 class="v2-h2">Tabla de goleadores</h2><div class="v2-tbw"><table class="v2-t"><thead><tr><th scope="col" class="l" style="width:9%">#</th><th scope="col" class="l" style="width:43%">Jugador</th><th scope="col" class="l" style="width:36%">Equipo</th><th scope="col" class="r" style="width:12%">Goles</th></tr></thead><tbody>
        ${rest.map(g => `<tr><td class="p"><span class="v2-posb">${g.pos}</span></td><th scope="row" class="e" style="font-weight:700">${esc(nombreJug(g.jugador))}</th><td><span class="v2-te">${crest(g.equipo, 30)}${team(g.equipo, 'sub')}</span></td><td class="pts">${g.goles}</td></tr>`).join('')}
        </tbody></table></div></div>
        <aside class="v2-gl-side"><b>Goles de los goleadores, por equipo</b>${eqs.map(([e, n]) => `<div class="v2-gl-r">${crest(e, 32)}${team(e)}<span>${n}</span></div>`).join('')}<p>Según la tabla oficial de goleadores del ${tor(t)}.</p></aside></div>` : ''}`;
    bindAll(cont, V2.goleadores);
  };

  // ================= ESTADÍSTICAS =================
  V2.estadisticas = function () {
    const c = V2.ctx, d = c.DATA, cont = $('#view-estadisticas');
    const t = st.est;
    kicker(t);
    const ms = c.getTournamentMatchesForStats(t, 'todas').filter(jug);
    if (!ms.length) { cont.innerHTML = `<div class="v2-bar">${pills([['clausura', 'Clausura'], ['apertura', 'Apertura']], t, 'est')}</div><div class="v2-empty">Todavía no hay partidos jugados.</div>`; bindAll(cont, V2.estadisticas); return; }
    const goles = ms.reduce((s, m) => s + m.golesL + m.golesV, 0);
    const prom = (goles / ms.length).toFixed(2).replace('.', ',');
    const vallas = ms.reduce((s, m) => s + (m.golesV === 0) + (m.golesL === 0), 0);
    const penales = ms.filter(m => m.penalesL != null).length;
    const kpi = [[ms.length, 'Partidos jugados'], [goles, 'Goles'], [prom, 'Goles por partido'], [vallas, 'Vallas invictas'], [penales, 'Definiciones por penales']]
      .map(([n, l], i) => `<div class="v2-kpi ${i ? '' : 'on'}"><b>${n}</b><span>${l}</span></div>`).join('');
    // Goles por fecha / ronda
    const grupos = [];
    const add = (k, g) => { let x = grupos.find(y => y.k === k); if (!x) grupos.push(x = { k, g: 0, n: 0 }); x.g += g; x.n++; };
    ms.forEach(m => {
      let k;
      if (m.playoff) { const cod = m.codigo || ''; k = /^C/.test(cod) ? '4tos' : /^S/.test(cod) ? 'Semis' : 'Final'; if (!cod) k = 'PO'; }
      else k = (m.fechaNombre || '').replace('Fecha ', 'F');
      add(k, m.golesL + m.golesV);
    });
    const ordenK = k => /^F\d+/.test(k) ? +k.slice(1) : { '4tos': 100, Semis: 101, Final: 102, PO: 99 }[k] || 98;
    grupos.sort((a, b) => ordenK(a.k) - ordenK(b.k));
    const mx = Math.max(...grupos.map(x => x.g));
    const bestF = grupos.filter(x => /^F\d/.test(x.k)).sort((a, b) => b.g - a.g)[0];
    const bars = grupos.map(x => `<div class="v2-bc"><span class="v2-bv">${x.g}</span><div class="v2-bb ${bestF && x.k === bestF.k ? 'on' : /^F\d/.test(x.k) ? '' : 'po'}" style="height:${Math.max(6, Math.round(190 * x.g / mx))}px"></div><span class="v2-bl">${x.k}</span></div>`).join('');
    const lw = ms.filter(m => m.golesL > m.golesV).length, vw = ms.filter(m => m.golesV > m.golesL).length, em = ms.length - lw - vw;
    const pc = n => Math.round(100 * n / ms.length);
    const goleadas = ms.slice().sort((a, b) => Math.abs(b.golesL - b.golesV) - Math.abs(a.golesL - a.golesV) || (b.golesL + b.golesV) - (a.golesL + a.golesV)).slice(0, 4);
    // Equipos
    const T = {};
    ms.forEach(m => [[m.local, m.golesL, m.golesV], [m.visitante, m.golesV, m.golesL]].forEach(([e, gf, gc]) => { const x = T[e] = T[e] || { e, pj: 0, gf: 0, gc: 0, cs: 0 }; x.pj++; x.gf += gf; x.gc += gc; if (!gc) x.cs++; }));
    const arr = Object.values(T).filter(x => x.e && x.e !== 'Libre');
    const fmt = n => (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');
    const rank = (titulo, sub, list, val, extra) => `<div class="v2-rk"><h3>${titulo}</h3><p>${sub}</p>${list.slice(0, 5).map((x, i) => `<div class="v2-rk-r"><span class="${i ? '' : 'on'}">${i + 1}</span>${crest(x.e, 34)}${team(x.e)}<small>${extra(x)}</small><b class="${i ? '' : 'on'}">${val(x)}</b></div>`).join('')}</div>`;
    const ataque = arr.slice().sort((a, b) => b.gf - a.gf || a.pj - b.pj);
    const defensa = arr.filter(x => x.pj >= 3).sort((a, b) => a.gc / a.pj - b.gc / b.pj || b.pj - a.pj);
    const valla = arr.slice().sort((a, b) => b.cs - a.cs || a.pj - b.pj);
    cont.innerHTML = `<div class="v2-bar">${pills([['clausura', 'Clausura'], ['apertura', 'Apertura']], t, 'est')}<span class="v2-muted">Fase regular y playoffs</span></div>
      <div class="v2-kpis">${kpi}</div>
      <div class="v2-row2">
        <div class="v2-box grow"><div class="v2-box-h"><h2>Goles por fecha</h2>${bestF ? `<span>La ${bestF.k.replace('F', 'Fecha ')} fue la más goleadora: ${bestF.g} goles</span>` : ''}</div>
          <div class="v2-bars">${bars}</div><p class="v2-note">Las barras más claras son los playoffs.</p></div>
        <div class="v2-box"><h2>¿Quién gana más?</h2>
          <div class="v2-lev"><span style="flex:${lw};background:var(--c)">${lw}</span><span style="flex:${em};background:#C9C9C4;color:var(--ink)">${em}</span><span style="flex:${vw};background:var(--cd)">${vw}</span></div>
          <div class="v2-lev-l"><span style="color:var(--c)">Local ${pc(lw)}%</span><span>Empate ${pc(em)}%</span><span>Visitante ${pc(vw)}%</span></div>
          <div class="v2-gd"><b>Goleadas</b>${goleadas.map(m => `<div class="v2-gd-r"><span class="f">${esc((m.fechaNombre || '').replace('Playoffs ', ''))}</span>${crest(m.local, 26)}<span class="${m.golesL > m.golesV ? 'w' : ''}">${esc(m.local)}</span><b>${m.golesL}–${m.golesV}</b><span class="r ${m.golesV > m.golesL ? 'w' : ''}">${esc(m.visitante)}</span>${crest(m.visitante, 26)}</div>`).join('')}</div>
        </div>
      </div>
      <div class="v2-rks">
        ${rank('Mejor ataque', 'Goles a favor', ataque, x => x.gf, x => `${x.pj} PJ`)}
        ${rank('Mejor defensa', 'Goles recibidos por partido', defensa, x => fmt(x.gc / x.pj), x => `${x.gc} en ${x.pj}`)}
        ${rank('Vallas invictas', 'Partidos sin recibir goles', valla, x => x.cs, x => `de ${x.pj}`)}
      </div>
      ${avanzadas(t, ms)}`;
    bindAll(cont, V2.estadisticas);
    $$('[data-sort]', cont).forEach(h => h.addEventListener('click', () => { const k = h.dataset.sort; st.sortAsc = st.sortCol === k ? !st.sortAsc : (k === 'gc' || k === 'e'); st.sortCol = k; V2.estadisticas(); }));
  };

  // ---------- Estadísticas avanzadas ----------
  function resumen(ms) {
    const T = {};
    ms.forEach(m => [[m.local, m.golesL, m.golesV, m.penalesL, m.penalesV], [m.visitante, m.golesV, m.golesL, m.penalesV, m.penalesL]].forEach(([e, gf, gc]) => {
      if (!e || e === 'Libre') return;
      const x = T[e] = T[e] || { e, pj: 0, g: 0, em: 0, p: 0, gf: 0, gc: 0, cs: 0, pts: 0 };
      x.pj++; x.gf += gf; x.gc += gc; if (!gc) x.cs++;
      if (gf > gc) { x.g++; x.pts += 3; } else if (gf < gc) x.p++; else { x.em++; x.pts += 1; }
    }));
    return Object.values(T).map(x => ({ ...x, dg: x.gf - x.gc, ef: x.pj ? x.pts / (x.pj * 3) : 0, gfp: x.pj ? x.gf / x.pj : 0, gcp: x.pj ? x.gc / x.pj : 0 }));
  }
  function avanzadas(t, ms) {
    const c = V2.ctx;
    const R = resumen(ms);
    if (R.length < 3) return '';
    const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');
    // Dispersión ataque / defensa
    const maxX = Math.max(...R.map(x => x.gfp)) * 1.1 || 1, maxY = Math.max(...R.map(x => x.gcp)) * 1.1 || 1;
    const avgX = R.reduce((s, x) => s + x.gfp, 0) / R.length, avgY = R.reduce((s, x) => s + x.gcp, 0) / R.length;
    const pts = R.map(x => `<button type="button" class="v2-sc-p" data-team="${esc(x.e)}" style="left:${(100 * x.gfp / maxX).toFixed(1)}%;top:${(100 * x.gcp / maxY).toFixed(1)}%" title="${esc(x.e)}: ${f2(x.gfp)} a favor y ${f2(x.gcp)} en contra por partido"><img src="${escudo(x.e)}" alt="${esc(x.e)}"></button>`).join('');
    const scatter = `<div class="v2-box grow"><div class="v2-box-h"><h2>Ataque y defensa</h2><span>Promedio por partido · las líneas marcan la media</span></div>
      <div class="v2-sc"><span class="v2-sc-y">Goles en contra por partido (arriba, menos)</span>
        <div class="v2-sc-a"><div class="v2-sc-q" style="left:${(100 * avgX / maxX).toFixed(1)}%;top:0;height:${(100 * avgY / maxY).toFixed(1)}%"></div>
        <div class="v2-sc-gx" style="left:${(100 * avgX / maxX).toFixed(1)}%"></div><div class="v2-sc-gy" style="top:${(100 * avgY / maxY).toFixed(1)}%"></div>${pts}</div>
        <span class="v2-sc-x">Goles a favor por partido →</span></div>
      <p class="v2-note">Arriba a la derecha: los que más hacen y menos reciben.</p></div>`;
    // Goles a favor y en contra
    const mg = Math.max(...R.map(x => Math.max(x.gf, x.gc))) || 1;
    const bf = R.slice().sort((a, b) => b.dg - a.dg).map(x => `<div class="v2-bf-r"><span class="v2-bf-v">${x.gc}</span><span class="v2-bf-l"><i style="width:${(100 * x.gc / mg).toFixed(1)}%"></i></span>
      <span class="v2-bf-t">${crest(x.e, 22)}${team(x.e)}</span><span class="v2-bf-rr"><i style="width:${(100 * x.gf / mg).toFixed(1)}%"></i></span><span class="v2-bf-v r">${x.gf}</span></div>`).join('');
    const butterfly = `<div class="v2-box"><div class="v2-box-h"><h2>Goles a favor y en contra</h2><span>Ordenado por diferencia de gol</span></div>
      <div class="v2-bf-h"><span>En contra</span><span>Equipo</span><span>A favor</span></div>${bf}</div>`;
    // Tabla por equipo
    const forma = n => c.getTeamChronologicalMatches(n).filter(m => t === 'apertura' ? /^Apertura/.test(m.torneo) : /^Clausura/.test(m.torneo)).slice(0, 5).reverse()
      .map(m => { const r = m.gf > m.gc ? 'g' : m.gf < m.gc ? 'p' : 'e'; return `<i class="${r}">${r.toUpperCase()}</i>`; }).join('');
    const col = st.sortCol || 'pts', asc = !!st.sortAsc;
    const rows = R.slice().sort((a, b) => (asc ? 1 : -1) * ((a[col] - b[col]) || (b.dg - a.dg) * (asc ? -1 : 1)) || a.e.localeCompare(b.e));
    const H = [['pj', 'PJ'], ['pts', 'Pts'], ['ef', 'Efect.'], ['g', 'G'], ['em', 'E'], ['p', 'P'], ['gf', 'GF'], ['gc', 'GC'], ['dg', 'DG'], ['gfp', 'GF/PJ'], ['gcp', 'GC/PJ'], ['cs', 'Vallas']];
    const tabla = `<div class="v2-sec2"><div class="v2-box-h"><h2 class="v2-h2" style="margin:0">Equipo por equipo</h2><span class="v2-muted">Tocá una columna para ordenar · incluye playoffs</span></div>
      <div class="v2-tbw" style="margin-top:14px"><table class="v2-t v2-t-adv"><thead><tr><th scope="col" class="l" style="padding-left:16px">#</th><th scope="col" class="l">Equipo</th>
      ${H.map(([k, l]) => `<th scope="col" class="srt ${k === col ? 'on' : ''}" data-sort="${k}" aria-sort="${k === col ? (asc ? 'ascending' : 'descending') : 'none'}">${l}${k === col ? (asc ? ' ↑' : ' ↓') : ''}</th>`).join('')}<th scope="col">Últimos</th></tr></thead><tbody>
      ${rows.map((x, i) => `<tr><td class="p"><span class="v2-posb ${i < 3 ? 'q' : ''}">${i + 1}</span></td><th scope="row" class="e"><span class="v2-te">${crest(x.e, 30)}${team(x.e)}</span></th>
        <td>${x.pj}</td><td class="b">${x.pts}</td><td><span class="v2-ef"><i style="width:${Math.round(x.ef * 100)}%"></i></span>${Math.round(x.ef * 100)}%</td><td>${x.g}</td><td>${x.em}</td><td>${x.p}</td><td>${x.gf}</td><td>${x.gc}</td><td>${x.dg > 0 ? '+' : ''}${x.dg}</td><td>${f2(x.gfp)}</td><td>${f2(x.gcp)}</td><td>${x.cs}</td><td><span class="v2-forma">${forma(x.e)}</span></td></tr>`).join('')}
      </tbody></table></div><p class="v2-note" style="margin-top:10px">Efectividad: puntos obtenidos sobre los posibles (3 por partido). En playoffs, un empate definido por penales cuenta como empate.</p></div>`;
    // Apertura vs Clausura
    let dumb = '';
    const A = resumen(c.getTournamentMatchesForStats('apertura', 'todas').filter(jug)), C = resumen(c.getTournamentMatchesForStats('clausura', 'todas').filter(jug));
    const both = C.map(x => ({ e: x.e, cl: x.ef, ap: (A.find(y => y.e === x.e) || {}).ef })).filter(x => x.ap != null).sort((a, b) => (b.cl - b.ap) - (a.cl - a.ap));
    if (both.length >= 3) {
      dumb = `<div class="v2-sec2"><div class="v2-box-h"><h2 class="v2-h2" style="margin:0">Apertura vs Clausura</h2><span class="v2-muted">Efectividad en cada torneo, ordenado de la mayor mejora a la mayor caída</span></div>
        <div class="v2-db-leg"><span><i class="ap"></i>Apertura</span><span><i class="cl"></i>Clausura</span></div>
        <div class="v2-box" style="margin-top:10px">${both.map(x => { const lo = Math.min(x.ap, x.cl), hi = Math.max(x.ap, x.cl), dlt = Math.round((x.cl - x.ap) * 100);
          return `<div class="v2-db-r"><span class="v2-db-t">${crest(x.e, 22)}${team(x.e)}</span><span class="v2-db-tr"><i class="ln ${x.cl >= x.ap ? 'up' : 'dn'}" style="left:${(lo * 100).toFixed(1)}%;width:${((hi - lo) * 100).toFixed(1)}%"></i><i class="pt ap" style="left:${(x.ap * 100).toFixed(1)}%"></i><i class="pt cl" style="left:${(x.cl * 100).toFixed(1)}%"></i></span><b class="${dlt >= 0 ? 'up' : 'dn'}">${dlt > 0 ? '+' : ''}${dlt}</b></div>`; }).join('')}
        <div class="v2-db-ax"><span>0%</span><span>50%</span><span>100%</span></div></div></div>`;
    }
    return `<div class="v2-row2">${scatter}${butterfly}</div>${tabla}${dumb}`;
  }
})();
