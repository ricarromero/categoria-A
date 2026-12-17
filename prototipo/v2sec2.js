/* Prototipo 2027 · Fotos, Copa Challenger, Sanciones y Reglamento con el diseño nuevo */
(function () {
  'use strict';
  const V2 = window.V2;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => V2.ctx.escapeHtml(s);
  const st = V2.st = V2.st || {};
  const COL = { A: '#2F6CA8', B: '#22814D', C: '#D9770B', F: '#B0237F' };
  const CATD = () => V2.ctx.CAT_DATOS;
  function escudoEn(n, cat) {
    const ds = cat ? [CATD()[cat]] : Object.values(CATD());
    for (const d of ds) { const eq = ((d && d.equipos) || []).find(e => e.nombre.toLowerCase() === String(n).toLowerCase()); if (eq && eq.escudo) return eq.escudo; }
    return V2.ctx.escudoGlobal(n) || V2.ctx.genericCrestUri(n);
  }
  const crest = (n, s, cat) => `<span class="v2-crest" style="width:${s}px;height:${s}px"><img src="${escudoEn(n, cat)}" alt="" loading="lazy"></span>`;
  const jug = m => typeof m.golesL === 'number' && typeof m.golesV === 'number';
  const ig = '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>';
  const wa = '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/></svg>';
  const pill = (v, t, cur, key) => `<button type="button" class="v2-pl ${v === cur ? 'on' : ''}" data-k="${key}" data-v="${v}">${t}</button>`;
  function bindPills(cont, fn) { $$('[data-k]', cont).forEach(b => b.addEventListener('click', () => { st[b.dataset.k] = b.dataset.v; fn(); })); }

  // ================= FOTOS =================
  V2.fotos = function () {
    const c = V2.ctx, cont = $('#view-fotos');
    const F = window.LIGA_FOTOS || {}, fs = F.fotografos || {}, al = F.albumes || [];
    const ronda = cod => /^(F|FP|TP)$/.test(cod) ? 'Finales' : /^S/.test(cod) ? 'Semifinales' : /^C/.test(cod) ? 'Cuartos de final' : 'Fase regular';
    const ETQ = { F: 'Gran final', FP: 'Final Copa de Plata', TP: '3° puesto' };
    const etq = (cod, p) => ETQ[cod] || `${p && p.copa === 'Copa de Plata' ? 'Copa de Plata · ' : 'Copa de Oro · '}${/^S/.test(cod) ? 'Semifinal' : 'Cuartos'}`;
    const grupos = {};
    al.forEach(a => {
      const d = CATD()[a.cat];
      const p = (((d && d.clausura && d.clausura.crucesOficiales) || {}).partidos || []).find(x => x.codigo === a.codigo) || {};
      const k = a.cat + '|' + a.codigo;
      const g = grupos[k] = grupos[k] || { cat: a.cat, cod: a.codigo, p, links: [] };
      a.fotografos.forEach(id => g.links.push({ id, url: a.url }));
    });
    const rondas = ['Finales', 'Semifinales', 'Cuartos de final', 'Fase regular'].filter(r => Object.values(grupos).some(g => ronda(g.cod) === r));
    if (!st.ftR || !rondas.includes(st.ftR)) st.ftR = rondas[0];
    const cats = [...new Set(al.map(a => a.cat))].sort();
    st.ftC = st.ftC || 'todas';
    const lista = Object.values(grupos).filter(g => ronda(g.cod) === st.ftR && (st.ftC === 'todas' || g.cat === st.ftC))
      .sort((a, b) => ['F', 'FP', 'TP'].indexOf(a.cod) - ['F', 'FP', 'TP'].indexOf(b.cod) || a.cat.localeCompare(b.cat) || a.cod.localeCompare(b.cod));
    const chips = Object.entries(fs).map(([id, f]) => `<div class="v2-ph"><img src="${esc(f.logo)}" alt=""><span><b>${esc(f.nombre)}</b><small>@${esc(f.usuario)}</small></span>
      <span class="v2-ph-l">${f.instagram ? `<a href="${esc(f.instagram)}" target="_blank" rel="noopener noreferrer" aria-label="Instagram de ${esc(f.nombre)}">${ig}</a>` : ''}${f.whatsapp ? `<a href="https://wa.me/${esc(f.whatsapp)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp de ${esc(f.nombre)}">${wa}</a>` : ''}</span></div>`).join('');
    const card = g => {
      const p = g.p, hecho = jug(p);
      const w = hecho ? (p.golesL !== p.golesV ? (p.golesL > p.golesV ? p.local : p.visitante) : (p.penalesL != null ? (p.penalesL > p.penalesV ? p.local : p.visitante) : null)) : null;
      return `<article class="v2-al" style="--cc:${COL[g.cat]}"><div class="v2-al-top"><span class="v2-al-tag">Categoría ${g.cat} · ${etq(g.cod, p)}</span>
        <div class="v2-al-m">${crest(p.local || '?', 60, g.cat)}<b>${hecho ? `${p.golesL} – ${p.golesV}` : 'vs'}</b>${crest(p.visitante || '?', 60, g.cat)}</div>
        ${p.penalesL != null ? `<small class="v2-al-pen">Penales ${p.penalesL}-${p.penalesV}</small>` : ''}</div>
        <div class="v2-al-b"><b><span class="${w === p.local ? 'w' : ''}">${esc(p.local || '')}</span> vs <span class="${w === p.visitante ? 'w' : ''}">${esc(p.visitante || '')}</span></b><small>${esc(p.dia || '')} · El Palomar</small>
        <div class="v2-al-ls">${g.links.map(l => { const f = fs[l.id] || { nombre: l.id }; return `<a class="v2-al-l" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><img src="${esc(f.logo || '')}" alt=""><span>${esc(f.nombre)}</span><em>Ver álbum →</em></a>`; }).join('')}</div></div></article>`;
    };
    cont.innerHTML = `<div class="v2-bar"><div class="v2-pills">${rondas.map(r => pill(r, r, st.ftR, 'ftR')).join('')}</div><div class="v2-pills">${pill('todas', 'Todas', st.ftC, 'ftC')}${cats.map(k => pill(k, 'Categoría ' + k, st.ftC, 'ftC')).join('')}</div></div>
      <div class="v2-ft-intro"><div><h2 class="v2-h2" style="margin:0 0 6px">Buscá tu partido</h2><p>Entrá al álbum, encontrá tus fotos y compráselas directamente al fotógrafo.</p></div><div class="v2-ft-steps"><span><b>1</b>Elegí el partido</span><span><b>2</b>Abrí el álbum</span><span><b>3</b>Comprá tus fotos</span></div></div>
      <div class="v2-al-grid">${lista.map(card).join('') || '<div class="v2-empty">No hay álbumes para este filtro.</div>'}</div>
      <section class="v2-sec"><div class="v2-h2row"><h2 class="v2-h2">Fotógrafos</h2><span class="v2-muted">Contacto directo por Instagram o WhatsApp</span></div><div class="v2-phs">${chips}</div></section>`;
    bindPills(cont, V2.fotos);
  };

  // ================= COPA CHALLENGER =================
  V2.challenger = function () {
    const c = V2.ctx, cont = $('#view-challenger');
    const M = c.getChallengerModel();
    if (!M) { cont.innerHTML = '<div class="v2-empty">La Copa Challenger no está disponible.</div>'; return; }
    const R = m => m.r === 5 ? 'Final' : m.kids && m.kids.every(k => k.r === 3) ? 'Semifinales' : ['Previa', '16avos de final', 'Octavos de final', 'Cuartos de final', 'Semifinales'][m.r] || 'Copa';
    const fecha = d => d ? c.ccFecha(d, true) : 'A confirmar';
    const par = (x, w) => x && x.nombre ? `<div class="v2-mc-r ${w === false ? 'lose' : ''}">${crest(x.nombre, 40, x.cat)}<span class="v2-tm-wrap"><span class="v2-tm">${esc(x.nombre)}</span>${x.cat ? `<i class="v2-catc" style="background:${COL[x.cat]}">${x.cat}</i>` : ''}</span>` : `<div class="v2-mc-r tbd"><span class="v2-crest" style="width:40px;height:40px"></span><span class="v2-tm-wrap"><span class="v2-tm">A definir</span></span>`;
    const card = m => {
      const r = m.res && m.res.a != null ? m.res : null;
      const wa = m.ganador ? m.ganador === (m.a && m.a.slot) : null;
      const st2 = r ? '<span class="v2-st fin">Final</span>' : (m.a && m.a.nombre && m.b && m.b.nombre ? '<span class="v2-st pen">Por jugar</span>' : '<span class="v2-st">A definir</span>');
      return `<div class="v2-mc ${r ? '' : 'pend'}"><div class="v2-mc-h"><span>P${m.no} · ${esc(fecha(m.date))}${m.t ? ' · ' + esc(m.t) : ''}${m.c ? ' · Cancha ' + (m.c === 'R' ? 'Rugby' : 'Fútbol') : ''}</span>${st2}</div>
        ${par(m.a, wa === null ? null : wa)}${r && r.pa != null ? `<small class="v2-pen">(${r.pa})</small>` : ''}<b class="${wa ? 'w' : ''}">${r ? r.a : ''}</b></div>
        ${par(m.b, wa === null ? null : !wa)}${r && r.pb != null ? `<small class="v2-pen">(${r.pb})</small>` : ''}<b class="${wa === false ? 'w' : ''}">${r ? r.b : ''}</b></div></div>`;
    };
    const orden = ['Final', 'Semifinales', 'Cuartos de final', 'Octavos de final', '16avos de final', 'Previa'];
    const por = {};
    M.all.forEach(m => { (por[R(m)] = por[R(m)] || []).push(m); });
    const rondas = orden.filter(r => por[r]);
    st.ccR = st.ccR && (st.ccR === 'todas' || rondas.includes(st.ccR)) ? st.ccR : 'todas';
    // Campeón
    let hero = '';
    if (M.final.ganador) {
      const w = M.CC.equipos[M.final.ganador];
      const wCat = M.final.a && M.final.a.slot === M.final.ganador ? M.final.a.cat : M.final.b && M.final.b.cat;
      const riv = M.final.a && M.final.a.slot === M.final.ganador ? M.final.b : M.final.a;
      const r = M.final.res || {};
      const gs = M.final.a && M.final.a.slot === M.final.ganador ? [r.a, r.b] : [r.b, r.a];
      const camino = M.all.filter(m => m.ganador === M.final.ganador || (m.a && m.a.slot === M.final.ganador) || (m.b && m.b.slot === M.final.ganador)).filter(m => m.res && m.res.a != null).sort((a, b) => a.r - b.r || (a.date || '').localeCompare(b.date || ''));
      const fotoCC = { constructores: 'img/challenger_campeon.jpg' }[String(w).toLowerCase()];
      hero = `<div class="v2-cch ${fotoCC ? 'con-foto' : ''}">${fotoCC ? `<img class="v2-cch-ph" src="${fotoCC}" alt="${esc(w)} levanta la Copa Challenger">` : '<img class="v2-cch-tr" src="../public/copa_challenger_blanco.png?v=2" alt="">'}
        <div class="v2-cch-l"><span class="v2-tag" style="color:#7A1424">Campeón Copa Challenger 2026</span>
          <h2 class="v2-cch-n"><button type="button" data-team="${esc(w)}">${esc(w)}</button></h2>
          <p>Categoría ${esc(wCat || '')} · Ganó la final ${gs[0]}-${gs[1]} a ${esc(riv && riv.nombre || '')}${r.pa != null ? ` (${Math.max(r.pa, r.pb)}-${Math.min(r.pa, r.pb)} por penales)` : ''}</p></div>
        <aside class="v2-cch-r"><div class="v2-cam-top"><b>Camino al título</b><span>${camino.length} partidos</span></div>
          ${camino.map(m => { const soyA = m.a && m.a.slot === M.final.ganador; const rv = soyA ? m.b : m.a; const rr = m.res; const g1 = soyA ? rr.a : rr.b, g2 = soyA ? rr.b : rr.a;
            return `<div class="v2-cam ${m.r === 5 ? 'on' : ''}"><div class="v2-cam-h"><span>${R(m)}</span><span>${rr.pa != null ? 'Penales' : ''}</span></div><div class="v2-cam-r">${crest(rv && rv.nombre || '?', 36, rv && rv.cat)}<span class="v2-cam-n">${esc(rv && rv.nombre || '')}</span><b>${g1}–${g2}</b></div></div>`; }).join('')}
        </aside></div>`;
    }
    const lista = (st.ccR === 'todas' ? rondas : [st.ccR]).map(r => `<div class="v2-grp"><div class="v2-grp-h"><h2>${r}</h2><span class="v2-muted">${por[r].length} ${por[r].length === 1 ? 'partido' : 'partidos'}</span></div>
      <div class="v2-mcs">${por[r].slice().sort((a, b) => (a.date || '').localeCompare(b.date || '') || String(a.t || '').localeCompare(String(b.t || ''))).map(card).join('')}</div></div>`).join('');
    // Llaves (cuadro)
    const cols = { L: {}, R: {} };
    const walk = (n, side) => { if (!n || n.leaf) return; (cols[side][n.r] = cols[side][n.r] || []).push(n); (n.kids || []).forEach(k => walk(k, side)); };
    walk(M.roots.L, 'L'); walk(M.roots.R, 'R');
    // orden de arriba hacia abajo: recorrido en profundidad respetando el orden de los hijos
    const ordenar = (root, side) => { const out = {}; const dfs = n => { if (!n || n.leaf) return; (n.kids || []).forEach(dfs); (out[n.r] = out[n.r] || []).push(n); }; dfs(root); cols[side] = out; };
    ordenar(M.roots.L, 'L'); ordenar(M.roots.R, 'R');
    const NOMR = ['Previa', '16avos', 'Octavos', 'Cuartos', 'Semis'];
    const mini = m => {
      const r = m.res && m.res.a != null ? m.res : null;
      const fila = (x, g, pn, w) => `<div class="v2-bk-t ${w === true ? 'w' : w === false ? 'l' : ''}">${x && x.nombre ? `<span class="v2-bk-c" style="background:${COL[x.cat] || '#999'}"></span><img src="${escudoEn(x.nombre, x.cat)}" alt=""><span class="v2-bk-n">${esc(x.nombre)}</span>` : '<span class="v2-bk-n tbd">A definir</span>'}${pn != null ? `<small>(${pn})</small>` : ''}<b>${r ? g : ''}</b></div>`;
      const wa = m.ganador ? m.ganador === (m.a && m.a.slot) : null;
      return `<div class="v2-bk-m ${m.r === 5 ? 'fin' : ''}"><span class="v2-bk-h">P${m.no}${m.date ? ' · ' + esc(fecha(m.date)) : ''}</span>${fila(m.a, r && r.a, r && r.pa, wa === null ? null : wa)}${fila(m.b, r && r.b, r && r.pb, wa === null ? null : !wa)}</div>`;
    };
    const colH = (side, rr) => cols[side][rr] && cols[side][rr].length ? `<div class="v2-bk-col"><span class="v2-bk-rh">${NOMR[rr]}</span><div class="v2-bk-ms">${cols[side][rr].map(mini).join('')}</div></div>` : '';
    const llaves = `<section class="v2-sec"><div class="v2-h2row"><h2 class="v2-h2">Las llaves</h2><span class="v2-muted">Deslizá para ver todo el cuadro · Llave 1 a la izquierda, Llave 2 a la derecha</span></div>
      <div class="v2-bk"><div class="v2-bk-in">
        ${[0, 1, 2, 3, 4].map(rr => colH('L', rr)).join('')}
        <div class="v2-bk-col final"><span class="v2-bk-rh">Final</span><div class="v2-bk-ms">${mini(M.final)}${M.final.ganador ? `<div class="v2-bk-camp"><img src="../public/copa_challenger_blanco.png?v=2" alt=""><b>${esc(M.CC.equipos[M.final.ganador])}</b><small>Campeón</small></div>` : ''}</div></div>
        ${[4, 3, 2, 1, 0].map(rr => colH('R', rr)).join('')}
      </div></div></section>`;
    cont.innerHTML = `${hero}${llaves}
      <div class="v2-bar" style="margin-top:44px"><h2 class="v2-h2" style="margin:0 12px 0 0">Partido por partido</h2><div class="v2-pills">${pill('todas', 'Todas', st.ccR, 'ccR')}${rondas.map(r => pill(r, r.replace(' de final', ''), st.ccR, 'ccR')).join('')}</div>
      <span class="v2-cc-leg">${['A', 'B', 'C'].map(k => `<span><i class="v2-catc" style="background:${COL[k]}">${k}</i>Categoría ${k}</span>`).join('')}</span></div>
      <div class="v2-info"><b>Eliminación directa entre equipos de las categorías A, B y C</b><span>Si hay empate se define por penales</span></div>
      ${lista}`;
    bindPills(cont, V2.challenger);
    $$('[data-team]', cont).forEach(b => b.addEventListener('click', () => { const t = c.getTeam(b.dataset.team); if (t && !t.generic) c.openTeamModal(t.id); }));
  };

  // ================= SANCIONES =================
  V2.sanciones = function () { V2.ctx.switchTab('reglamento'); setTimeout(() => { const el = document.getElementById('v2San'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); };
  V2.sancionesEn = function (cont) {
    const c = V2.ctx, d = c.DATA;
    if (!cont) return;
    const S = d.sanciones || [];
    const estados = [...new Set(S.map(s => s.estado || 'Sin estado'))];
    const cnt = e => S.filter(s => (s.estado || 'Sin estado') === e).length;
    st.snE = st.snE || (estados.includes('Vigente') ? 'Vigente' : 'todas');
    st.snQ = st.snQ || '';
    const q = st.snQ.toLowerCase();
    const rows = S.filter(s => (st.snE === 'todas' || (s.estado || 'Sin estado') === st.snE) && (!q || [s.jugador, s.equipo, s.motivo, s.articulo].join(' ').toLowerCase().includes(q)));
    const cls = e => /vigente|curso|provis/i.test(e) ? 'v' : /definit/i.test(e) ? 'd' : /cumpl/i.test(e) ? 'c' : '';
    cont.innerHTML = `<div class="v2-bar"><div class="v2-pills">${pill('todas', `Todas · ${S.length}`, st.snE, 'snE')}${estados.map(e => pill(e, `${e}${/[ae]$/.test(e) && !/s$/.test(e) ? 's' : ''} · ${cnt(e)}`, st.snE, 'snE')).join('')}</div>
      <label class="v2-eq-search" style="margin-left:auto"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="v2SnQ" placeholder="Buscar jugador o equipo" aria-label="Buscar jugador o equipo" value="${esc(st.snQ)}"></label></div>
      ${rows.length ? `<div class="v2-tbw"><table class="v2-t v2-t-sn"><thead><tr><th scope="col" class="l" style="padding-left:18px;width:26%">Jugador</th><th scope="col" class="l" style="width:22%">Equipo</th><th scope="col" class="l" style="width:16%">Sanción</th><th scope="col" class="l" style="width:22%">Artículo / motivo</th><th scope="col" class="r" style="width:14%">Estado</th></tr></thead><tbody>
        ${rows.map(s => `<tr><th scope="row" class="e" style="padding-left:18px;font-weight:700">${esc(s.jugador)}</th><td class="l"><span class="v2-te">${s.equipo && !/sin equipo/i.test(s.equipo) ? crest(s.equipo, 28, c.CAT) : ''}<span style="color:var(--ink);font-weight:600">${esc(s.equipo || '')}</span></span></td>
          <td class="l" style="color:var(--ink);font-weight:700">${esc(s.sancion || '')}</td><td class="l" style="font-size:13px">${esc(s.articulo || '')}${s.motivo ? `<br><span style="color:var(--mut)">${esc(s.motivo)}</span>` : ''}</td><td style="text-align:right;padding-right:18px"><span class="v2-sn ${cls(s.estado || '')}">${esc(s.estado || '')}</span></td></tr>`).join('')}
      </tbody></table></div>` : '<div class="v2-empty">No hay sanciones para este filtro.</div>'}
      <p class="v2-note" style="margin-top:12px">Datos tal cual figuran en los boletines oficiales del Tribunal de Disciplina de la Liga.</p>`;
    bindPills(cont, () => V2.sancionesEn(cont));
    const inp = $('#v2SnQ', cont);
    if (inp) inp.addEventListener('input', () => { st.snQ = inp.value; clearTimeout(V2._snT); V2._snT = setTimeout(() => { V2.sancionesEn(cont); const i = $('#v2SnQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); });
  };

  // ================= REGLAMENTO =================
  V2.reglamento = function () {
    const c = V2.ctx, d = c.DATA, cont = $('#view-reglamento');
    const RC = d.reglamentosCompletos || {};
    const NOM = { categoriaA: c.catNombre(c.CAT), formaDisputa: 'Forma de disputa', reglamentoGeneral: 'Reglamento general', tribunalDisciplina: 'Tribunal de disciplina', fifa: 'Cambios FIFA' };
    const secs = Object.keys(RC).filter(k => (RC[k] || []).length);
    const todos = secs.flatMap(k => RC[k].map(a => ({ ...a, sec: k })));
    st.rgS = st.rgS && (st.rgS === 'todas' || secs.includes(st.rgS)) ? st.rgS : 'todas';
    st.rgQ = st.rgQ || '';
    const limpio = t => String(t || '').replace(/^\s*Art\.?\s*\d+\s*º?\s*-\s*/i, '').replace(/\f/g, '').replace(/\s*\n\s*/g, ' ').trim();
    const corto = (t, n) => { const x = limpio(t); return x.length > n ? x.slice(0, n).replace(/\s+\S*$/, '') + '…' : x; };
    const CLAVES = [[/amarilla/i, '¿Cuántas amarillas para quedar suspendido?'], [/desempate/i, '¿Cómo se desempata?'], [/fase campeonato|clasificatoria/i, '¿Quién clasifica a los playoffs?'], [/descenso/i, '¿Cómo se desciende?'], [/duraci/i, '¿Cuánto dura un partido?'], [/sustituci/i, '¿Cuántos cambios hay?']];
    const faq = [];
    CLAVES.forEach(([re, q]) => { const a = todos.find(x => re.test(x.titulo) && (x.sec === 'categoriaA' || x.sec === 'formaDisputa')); if (a && !faq.some(f => f.a === a)) faq.push({ q, a }); });
    const q = st.rgQ.toLowerCase();
    const lista = todos.filter(a => (st.rgS === 'todas' || a.sec === st.rgS) && (!q || (a.titulo + ' ' + a.texto).toLowerCase().includes(q)));
    const fmt = t => esc(String(t || '').replace(/\f/g, '')).replace(/\n\s*(•|[a-z]\)|\d+\.)\s*/g, '<br>$1 ').replace(/\n/g, ' ');
    cont.innerHTML = `${faq.length ? `<section><div class="v2-h2row"><h2 class="v2-h2">Lo más consultado</h2><span class="v2-muted">Resumen · el texto completo está abajo</span></div>
      <div class="v2-faqs">${faq.map(f => `<button type="button" class="v2-faq" data-art="${esc(f.a.id)}"><span class="v2-faq-h"><b>${f.q}</b><em>${esc(f.a.articulo || '')}</em></span><span class="v2-faq-t">${esc(corto(f.a.texto, 190))}</span></button>`).join('')}</div></section>` : ''}
      <section class="v2-sec" id="v2San"><div class="v2-h2row"><h2 class="v2-h2">Sanciones</h2><span class="v2-muted">Boletín oficial del Tribunal de Disciplina</span></div><div id="v2SanBox"></div></section>
      <section class="v2-sec"><div class="v2-h2row"><h2 class="v2-h2">Reglamento completo</h2><span class="v2-muted">${todos.length} artículos</span></div>
      <div class="v2-bar"><div class="v2-pills">${pill('todas', 'Todo', st.rgS, 'rgS')}${secs.map(k => pill(k, NOM[k] || k, st.rgS, 'rgS')).join('')}</div>
        <label class="v2-eq-search" style="margin-left:auto"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="v2RgQ" placeholder="Buscar: amarillas, penales, descenso…" aria-label="Buscar en el reglamento" value="${esc(st.rgQ)}"></label></div>
      <div class="v2-arts">${lista.map(a => `<details class="v2-art" id="art-${esc(a.id)}"><summary><span class="v2-art-n">${esc(a.articulo || '')}</span><span class="v2-art-t">${esc(a.titulo)}</span><span class="v2-art-s">${esc(NOM[a.sec] || '')}</span><i aria-hidden="true">+</i></summary><div class="v2-art-b">${fmt(a.texto)}</div></details>`).join('') || '<div class="v2-empty">No hay artículos que coincidan con la búsqueda.</div>'}</div></section>`;
    $$('.v2-sec:last-child [data-k], section:first-child [data-k]', cont).forEach(() => {});
    $$('[data-k]', cont).filter(x => !x.closest('#v2SanBox')).forEach(b => b.addEventListener('click', () => { st[b.dataset.k] = b.dataset.v; V2.reglamento(); }));
    V2.sancionesEn($('#v2SanBox', cont));
    $$('[data-art]', cont).forEach(b => b.addEventListener('click', () => { st.rgQ = ''; st.rgS = 'todas'; V2.reglamento(); const el = document.getElementById('art-' + b.dataset.art); if (el) { el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }));
    const inp = $('#v2RgQ', cont);
    if (inp) inp.addEventListener('input', () => { st.rgQ = inp.value; clearTimeout(V2._rgT); V2._rgT = setTimeout(() => { V2.reglamento(); const i = $('#v2RgQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300); });
  };
})();
