/* Prototipo 2027 · "Color de categoría" — capa visual sobre la app actual (app2.js) */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const COLORS = { A: '#2F6CA8', B: '#22814D', C: '#D9770B', F: '#B0237F' };
  const TITLES = { portada: '', posiciones: 'Posiciones', fixture: 'Fixture', goleadores: 'Goleadores', estadisticas: 'Estadísticas', equipos: 'Equipos', fotos: 'Fotos', challenger: 'Copa Challenger', sanciones: 'Sanciones', reglamento: 'Reglamento' };
  const FOTO_CAMPEON = { Necaxa: 'img/necaxa.jpg', Constructores: 'img/constructores_portada.jpg' };
  const V2 = { ctx: null };
  window.V2 = V2;

  const esc = s => (V2.ctx ? V2.ctx.escapeHtml(s) : String(s == null ? '' : s));
  const nombreCat = c => (c === 'F' ? 'Liga Femenina' : 'Categoría ' + c);
  const ICON = {
    tabla: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    fix: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    gol: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 4.5h-5L8 10z"/>',
    foto: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="4"/>',
    copa: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    stats: '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>'
  };
  const ic = (n, s) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;

  function escudo(nombre, d) {
    const eq = ((d && d.equipos) || []).find(e => e.nombre.toLowerCase() === String(nombre).toLowerCase());
    if (eq && eq.escudo) return eq.escudo;
    const c = V2.ctx;
    return (c && c.escudoGlobal(nombre)) || (c ? c.genericCrestUri(nombre) : '');
  }
  const crest = (n, d, s) => `<span class="v2-crest" style="width:${s || 40}px;height:${s || 40}px"><img src="${escudo(n, d)}" alt="" loading="lazy"></span>`;
  const jugado = m => typeof m.golesL === 'number' && typeof m.golesV === 'number';
  function ganador(m) {
    if (!jugado(m)) return null;
    if (m.golesL !== m.golesV) return m.golesL > m.golesV ? m.local : m.visitante;
    if (m.penalesL != null && m.penalesV != null) return m.penalesL > m.penalesV ? m.local : m.visitante;
    return m.ganador || null;
  }
  const pen = m => (m.penalesL != null && m.penalesV != null ? `${m.penalesL}-${m.penalesV} pen.` : '');
  const finalesDe = d => {
    const co = d && d.clausura && d.clausura.crucesOficiales;
    const ps = (co && co.partidos) || [];
    return ['F', 'FP', 'TP'].map(k => ps.find(p => p.codigo === k)).filter(Boolean);
  };
  const ETAPA = { F: 'Gran final', FP: 'Final Copa de Plata', TP: '3° puesto' };
  const fotosCat = c => ((window.LIGA_FOTOS && window.LIGA_FOTOS.albumes) || []).filter(a => a.cat === c);

  function setBand(kicker, title, extra) {
    const k = $('#v2Kicker'), t = $('#v2Title'), x = $('#v2Extra');
    if (k) k.innerHTML = kicker;
    if (t) { t.textContent = title; t.classList.toggle('long', title.length > 12); }
    if (x) x.innerHTML = extra || '';
  }

  // ---------- Cada cambio de sección ----------
  V2.setTeamBand = function (nombre, kicker, extra, foto, pos) {
    const band = $('#v2Band'), ph = $('#v2Photo');
    band && band.classList.toggle('v2-tf', !!foto);
    if (ph) { ph.src = foto || 'img/hinchada.jpg'; ph.style.objectPosition = (foto && pos) || ''; }
    setBand(kicker, nombre, extra);
    const t = $('#v2Title'); if (t) t.classList.toggle('long', nombre.length > 10);
  };
  V2.onTab = function (view) {
    const c = V2.ctx; if (!c) return;
    if (view !== 'equipo') { const band = $('#v2Band'), ph = $('#v2Photo'); if (band) band.classList.remove('v2-tf'); if (ph && !/hinchada/.test(ph.src)) { ph.src = 'img/hinchada.jpg'; ph.style.objectPosition = ''; } }
    if (view === 'equipo') { const b = $('#mainTabs .tab-btn[data-view="equipos"]'); if (b) b.classList.add('active'); return; }
    document.documentElement.classList.toggle('v2-cc', view === 'challenger');
    const tor = 'Clausura 2026 · ' + nombreCat(c.CAT);
    if (view === 'portada') setBand('Temporada 2026', nombreCat(c.CAT), V2._extraPortada || '');
    else if (view === 'challenger') setBand('Copa Challenger 2026 · Categorías A, B y C', 'Copa Challenger', '<img class="v2-cc-trofeo" src="../public/copa_challenger_blanco.png?v=2" alt="">');
    else if (view === 'reglamento' || view === 'sanciones') setBand(nombreCat(c.CAT) + ' · Temporada 2026', 'Reglas y sanciones');
    else if (view === 'fotos') setBand('Temporada 2026 · Todas las categorías', 'Fotos');
    else setBand(tor, TITLES[view] || '');
    const act = $(`#mainTabs .tab-btn[data-view="${view}"]`);
    if (act && act.scrollIntoView) { try { act.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* */ } }
    document.title = `${TITLES[view] || nombreCat(c.CAT)} · ${nombreCat(c.CAT)} · La Liga Universitaria`;
  };

  // ---------- Inicio de una categoría ----------
  V2.portada = function () {
    const c = V2.ctx, d = c.DATA, cl = d.clausura || {}, cont = $('#view-portada');
    if (!cont) return;
    const co = cl.crucesOficiales || {};
    const fin = finalesDe(d);
    const F = fin.find(m => m.codigo === 'F');
    const champ = F && ganador(F);
    let hero = '';
    if (champ) {
      const ms = c.getTeamChronologicalMatches(champ).filter(m => /^Clausura/.test(m.torneo));
      const gf = ms.reduce((s, m) => s + (m.gf || 0), 0), gc = ms.reduce((s, m) => s + (m.gc || 0), 0);
      const cs = ms.filter(m => m.gc === 0).length;
      const camino = (co.partidos || []).filter(p => p.copa === 'Fase Campeonato' && (p.local === champ || p.visitante === champ) && jugado(p))
        .sort((a, b) => (a.n || 0) - (b.n || 0));
      const directo = co.directos && Object.values(co.directos).includes(champ);
      const ronda = p => p.codigo === 'F' ? 'Final' : /^S/.test(p.codigo) ? 'Semis' : 'Cuartos';
      const cam = (directo ? `<div class="v2-cam"><div class="v2-cam-h"><span>Cuartos</span></div><div class="v2-cam-dir">Clasificó directo a semis</div></div>` : '') + camino.map(p => `
        <div class="v2-cam ${p.codigo === 'F' ? 'on' : ''}"><div class="v2-cam-h"><span>${ronda(p)}</span><span>${pen(p)}</span></div>
        <div class="v2-cam-r">${crest(p.local, d, 44)}<b>${p.golesL} – ${p.golesV}</b>${crest(p.visitante, d, 44)}</div></div>`).join('');
      const foto = FOTO_CAMPEON[champ];
      const nm = champ.length > 10 ? 'xl' : '';
      hero = `<div class="v2-hero ${foto ? 'con-foto' : ''}">
        ${foto ? `<img class="v2-hero-img" src="${foto}" alt="${esc(champ)}, campeón del Clausura">` : `<span class="v2-hero-crest" aria-hidden="true"><img src="${escudo(champ, d)}" alt=""></span>`}
        <div class="v2-hero-in">
          <div class="v2-hero-l">
            <div><span class="v2-tag">Campeón Clausura 2026 · ${nombreCat(c.CAT)}</span>
            <div class="v2-hero-stats">
              <div><b>${gf}</b><span>Goles a favor</span></div>
              <div><b>${gc}</b><span>${gc === 1 ? 'Gol en contra' : 'Goles en contra'}</span></div>
              <div><b>${cs}/${ms.length}</b><span>Vallas invictas</span></div>
            </div></div>
            <h2 class="v2-hero-name ${nm}"><button type="button" data-team="${esc(champ)}">${esc(champ)}</button></h2>
          </div>
          <aside class="v2-hero-r"><div class="v2-cam-top"><b>Camino al título</b><span>Copa de Oro</span></div>${cam}</aside>
        </div></div>`;
    } else {
      const f = c.proximaFecha(d);
      const zonas = cl.tablas || {};
      const lid = (zonas.zonaA || [])[0];
      const ps = f ? (f.partidos || []).filter(p => p.estado !== 'libre') : [];
      hero = `<div class="v2-hero sin-campeon"><div class="v2-hero-in">
        <div class="v2-hero-l"><div><span class="v2-tag">Clausura en juego · ${nombreCat(c.CAT)}</span>
          ${lid ? `<div class="v2-lider">${crest(lid.equipo, d, 64)}<div><span>Puntero${zonas.zonaB && zonas.zonaB.length ? ' Zona A' : ''}</span><b>${esc(lid.equipo)}</b><small>${lid.pts} puntos en ${lid.pj} partidos</small></div></div>` : ''}</div>
          <h2 class="v2-hero-name">${esc(f ? f.nombre : 'Clausura')}</h2></div>
        <aside class="v2-hero-r"><div class="v2-cam-top"><b>${esc(f ? f.nombre : 'Próxima fecha')}</b><span>${esc((f && f.dia) || 'A confirmar')}</span></div>
          ${ps.slice(0, 5).map(p => `<div class="v2-cam"><div class="v2-cam-h"><span>${esc(p.hora || '')}</span><span>${p.estado === 'finalizado' ? 'Final' : esc((p.cancha || '').replace('Cancha de ', ''))}</span></div>
          <div class="v2-cam-r">${crest(p.local, d, 40)}<b>${p.estado === 'finalizado' ? `${p.golesL} – ${p.golesV}` : 'vs'}</b>${crest(p.visitante, d, 40)}</div></div>`).join('')}</aside>
      </div></div>`;
    }

    const finales = fin.length ? `<section class="v2-sec v2-split">
      <div class="v2-split-l"><h2 class="v2-h2 big">Las finales<br>de la ${c.CAT === 'F' ? 'Femenina' : c.CAT}</h2>
      <p>${esc(F && F.dia ? F.dia : '')} · El Palomar.${champ ? ` ${esc(champ)} se quedó con la Copa de Oro${fin.find(m => m.codigo === 'FP') && ganador(fin.find(m => m.codigo === 'FP')) ? ` y ${esc(ganador(fin.find(m => m.codigo === 'FP')))} con la de Plata` : ''}.` : ''}</p>
      <button type="button" class="v2-btn-o" data-goto="fixture">Ver el fixture</button></div>
      <div class="v2-cards">${fin.map(m => {
        const g = ganador(m);
        return `<article class="v2-fcard"><div class="v2-fcard-top">${crest(m.local, d, 56)}${crest(m.visitante, d, 56)}</div>
          <div class="v2-fcard-b"><span class="v2-eyebrow">${ETAPA[m.codigo]}</span>
          <b>${jugado(m) ? `<span class="${g === m.local ? 'w' : ''}">${esc(m.local)}</span> ${m.golesL} – ${m.golesV} <span class="${g === m.visitante ? 'w' : ''}">${esc(m.visitante)}</span>` : `${esc(m.local)} vs ${esc(m.visitante)}`}</b>
          <small>${jugado(m) ? (pen(m) ? 'Penales ' + pen(m).replace(' pen.', '') : esc(m.dia || '')) : esc([m.dia, m.hora].filter(Boolean).join(' · '))}</small>
          <button type="button" class="v2-link" data-goto="fotos">Ver fotos →</button></div></article>`;
      }).join('')}</div></section>` : '';

    // Números
    const t = cl.tablas || {};
    const dosZonas = t.zonaB && t.zonaB.length;
    const top = (rows, n) => (rows || []).slice(0, n).map((r, i) => `<div class="v2-zr"><span class="v2-pos">${r.pos || i + 1}</span>${crest(r.equipo, d, 30)}<button type="button" data-team="${esc(r.equipo)}">${esc(r.equipo)}</button><b>${r.pts}</b></div>`).join('');
    const zt = (titulo, rows, n) => `<div class="v2-zt" data-goto="posiciones" role="link" tabindex="0"><div class="v2-zt-h"><b>${titulo}</b><span>Top ${n} · Pts</span></div>${top(rows, n)}</div>`;
    const gol = (cl.goleadores || [])[0];
    let tot = 0, np = 0, best = null;
    (cl.fechas || []).forEach(f => {
      let g = 0;
      (f.partidos || []).forEach(p => { if (p.estado === 'finalizado' && jugado(p)) { g += p.golesL + p.golesV; np++; } });
      tot += g;
      if (!best || g > best.g) best = { g, n: f.numero };
    });
    (co.partidos || []).filter(jugado).forEach(p => { tot += p.golesL + p.golesV; np++; });
    const prom = np ? (tot / np).toFixed(2).replace('.', ',') : '–';
    const nombreGol = g => { const [ap, no] = String(g.jugador).split(','); return no ? `${no.trim()} ${ap.trim()}` : g.jugador; };
    const numeros = `<section class="v2-sec"><div class="v2-h2row"><h2 class="v2-h2">El Clausura en números</h2><button type="button" class="v2-link" data-goto="estadisticas">Ver estadísticas →</button></div>
      <div class="v2-nums">
        ${dosZonas ? zt('Zona A', t.zonaA, 4) + zt('Zona B', t.zonaB, 4) : zt('Tabla', t.zonaA, 6)}
        ${gol ? `<button type="button" class="v2-golcard" data-goto="goleadores"><span class="v2-golcard-h"><span>Goleador</span>${crest(gol.equipo, d, 44)}</span><span><b class="v2-golcard-n">${gol.goles}</b><b class="v2-golcard-p">${esc(nombreGol(gol))}</b><small>${esc(gol.equipo)} · Goleadores →</small></span></button>` : ''}
        <div class="v2-mini"><div><b>${prom}</b><span>goles por partido · ${tot} en ${np} partidos</span></div>${best ? `<div><b>${best.g}</b><span>goles en la Fecha ${best.n}, la más goleadora</span></div>` : ''}</div>
      </div></section>`;

    const nFotos = fotosCat(c.CAT).length;
    const lider = (cl.goleadores || [])[0];
    const explora = `<section class="v2-sec"><h2 class="v2-h2">Explorá la ${c.CAT === 'F' ? 'Femenina' : c.CAT}</h2><div class="v2-explora">
      ${[['tabla', 'Posiciones', dosZonas ? 'Zona A, Zona B y anual' : 'Tabla y anual', 'posiciones'], ['fix', 'Fixture', `${(cl.fechas || []).length} fechas y playoffs`, 'fixture'], ['gol', 'Goleadores', lider ? `${esc(lider.jugador.split(',')[0])} lidera con ${lider.goles}` : 'Tabla de goleadores', 'goleadores'], ['foto', 'Fotos', nFotos ? `${nFotos} álbumes` : 'Álbumes de los partidos', 'fotos']]
        .map(([i, tt, s, v]) => `<button type="button" class="v2-xp" data-goto="${v}"><span class="v2-xp-ic">${ic(i, 24)}</span><span class="v2-xp-t"><b>${tt}</b><small>${s}</small></span><em>→</em></button>`).join('')}
      </div></section>`;

    cont.innerHTML = hero + finales + numeros + explora;
    bind(cont);
  };

  function bind(root) {
    const c = V2.ctx;
    $$('[data-goto]', root).forEach(el => {
      const go = e => { e.preventDefault(); e.stopPropagation(); c.switchTab(el.dataset.goto); };
      el.addEventListener('click', go);
      if (el.getAttribute('role') === 'link') el.addEventListener('keydown', e => { if (e.key === 'Enter') go(e); });
    });
    $$('[data-team]', root).forEach(el => el.addEventListener('click', e => {
      e.stopPropagation();
      const t = c.getTeam(el.dataset.team);
      if (t && !t.generic) c.openTeamModal(t.id);
    }));
  }

  // ---------- Equipos ----------
  V2.equipos = function () {
    const c = V2.ctx, d = c.DATA, cont = $('#view-equipos');
    if (!cont) return;
    const t = (d.clausura && d.clausura.tablas) || {};
    const dosZonas = t.zonaB && t.zonaB.length;
    const nCamp = (d.formato && d.formato.clausura && d.formato.clausura.campeonato) || 4;
    const fin = finalesDe(d);
    const titulo = {};
    fin.forEach(m => { const g = ganador(m); if (g && m.codigo !== 'TP') titulo[g] = m.codigo === 'F' ? 'Campeón' : 'Campeón Plata'; });
    if (d.apertura && d.apertura.campeon && !titulo[d.apertura.campeon]) titulo[d.apertura.campeon] = 'Campeón Apertura';
    const forma = n => c.getTeamChronologicalMatches(n).filter(m => /^Clausura/.test(m.torneo)).slice(0, 5).reverse()
      .map(m => { const r = m.gf > m.gc ? 'g' : m.gf < m.gc ? 'p' : (m.penalesL != null ? ((m.esLocal ? m.penalesL > m.penalesV : m.penalesV > m.penalesL) ? 'g' : 'p') : 'e'); return `<i class="${r}">${r.toUpperCase()}</i>`; }).join('');
    const card = (r, zona) => {
      const eq = (d.equipos || []).find(e => e.nombre === r.equipo) || { nombre: r.equipo };
      return `<button type="button" class="v2-eq" data-eq="${esc(r.equipo)}" data-busca="${esc(r.equipo.toLowerCase())}">
                <span class="v2-eq-top">${crest(r.equipo, d, 72)}<span class="v2-eq-pos ${r.pos <= nCamp ? 'q' : ''}">${r.pos}°</span></span>
        <span>${titulo[r.equipo] ? `<span class="v2-eq-badge">${titulo[r.equipo]}</span>` : ''}<span class="v2-eq-name" style="display:block">${esc(r.equipo)}</span><span class="v2-eq-sub" style="display:block">${zona} · ${r.pj} PJ · ${r.gf}-${r.gc} goles${eq.instagramHandle ? ' · ' + esc(eq.instagramHandle) : ''}</span></span>
        <span class="v2-eq-bot"><span class="v2-forma" title="Últimos partidos del Clausura">${forma(r.equipo)}</span><span class="v2-eq-pts">${r.pts}<small>pts</small></span></span>
      </button>`;
    };
    const zonas = dosZonas ? [['Zona A', t.zonaA], ['Zona B', t.zonaB]] : [['Zona única', t.zonaA || []]];
    const enTabla = new Set(zonas.flatMap(([, rs]) => (rs || []).map(r => r.equipo)));
    const resto = (d.equipos || []).filter(e => !enTabla.has(e.nombre));
    cont.innerHTML = `<div class="v2-eq-tools"><span class="v2-muted">${(d.equipos || []).length} equipos · ordenados por su posición en el Clausura. Tocá uno para ver su ficha.</span>
      <label class="v2-eq-search"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="v2EqBuscar" placeholder="Buscar equipo" aria-label="Buscar equipo"></label></div>
      ${zonas.map(([z, rs]) => `<section class="v2-eq-zona"><div class="v2-eq-zh"><h2>${z}</h2><span>${(rs || []).length} equipos</span></div><div class="v2-eq-grid">${(rs || []).map(r => card(r, z)).join('')}</div></section>`).join('')}
      ${resto.length ? `<section class="v2-eq-zona"><div class="v2-eq-zh"><h2>Otros equipos</h2></div><div class="v2-eq-grid">${resto.map(e => `<button type="button" class="v2-eq" data-eq="${esc(e.nombre)}" data-busca="${esc(e.nombre.toLowerCase())}"><span class="v2-eq-top">${crest(e.nombre, d, 72)}</span><span class="v2-eq-name">${esc(e.nombre)}</span></button>`).join('')}</div></section>` : ''}`;
    $$('[data-eq]', cont).forEach(b => b.addEventListener('click', () => { const tm = c.getTeam(b.dataset.eq); if (tm) c.openTeamModal(tm.id); }));
    const inp = $('#v2EqBuscar', cont);
    inp && inp.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase();
      $$('[data-busca]', cont).forEach(b => { b.hidden = q && !b.dataset.busca.includes(q); });
      $$('.v2-eq-zona', cont).forEach(z => { z.hidden = !$$('[data-busca]', z).some(b => !b.hidden); });
    });
  };

  // ---------- Portada general (sin categoría) ----------
  V2.home = function () {
    const c = V2.ctx, cont = $('#view-inicio');
    if (!cont) return;
    const D = c.CAT_DATOS;
    const cats = c.catsVisibles();
    const url = (k, v) => c.urlCat(k, v);
    // Menú de la portada: categorías
    const nav = $('#mainTabs');
    if (nav) nav.innerHTML = cats.map(k => `<a class="tab-btn v2-catlink" href="${url(k)}"><i style="background:${COLORS[k]}"></i><span class="lg">${nombreCat(k)}</span><span class="sh">${k === 'F' ? 'Femenina' : 'Cat. ' + k}</span></a>`).join('') +
      `<a class="tab-btn v2-catlink" href="${url('A', 'challenger')}"><i style="background:#C0283F"></i>Challenger</a><a class="tab-btn v2-catlink" href="${url('A', 'fotos')}"><i style="background:#fff"></i>Fotos</a>`;
    const nEq = cats.reduce((s, k) => s + ((D[k] && D[k].equipos) || []).length, 0);
    const nAl = ((window.LIGA_FOTOS && window.LIGA_FOTOS.albumes) || []).length;
    setBand('Temporada 2026 · El Palomar, San Juan', 'La Liga Universitaria',
      `<div class="v2-counts"><div><b>${nEq}</b><span>Equipos</span></div><div><b>${cats.length}</b><span>Categorías</span></div><div><b>${nAl}</b><span>Álbumes de fotos</span></div></div>`);
    $('#v2Title') && $('#v2Title').classList.add('home');

    // Próximos partidos (si hay alguno sin jugar)
    const prox = cats.map(k => {
      const f = c.proximaFecha(D[k]);
      if (!f) return '';
      const ps = (f.partidos || []).filter(p => p.estado === 'pendiente');
      if (!ps.length) return '';
      return `<div class="v2-prox"><div class="v2-prox-h"><span class="v2-chip" style="background:${COLORS[k]}">${k}</span><b>${nombreCat(k)} · ${esc(f.nombre)}</b><span>${esc(f.dia || 'A confirmar')}</span></div>
        ${ps.map(p => `<a class="v2-prox-r" href="${url(k, 'fixture')}"><span class="h">${esc(p.hora || '')}</span><span class="l">${esc(p.local)}${crest(p.local, D[k], 28)}</span><b>vs</b><span class="v">${crest(p.visitante, D[k], 28)}${esc(p.visitante)}</span></a>`).join('')}</div>`;
    }).join('');

    const card = k => {
      const d = D[k], cl = (d && d.clausura) || {};
      const fin = finalesDe(d);
      const F = fin.find(m => m.codigo === 'F'), FP = fin.find(m => m.codigo === 'FP');
      const oro = F && ganador(F), plata = FP && ganador(FP);
      const t = cl.tablas || {};
      let cuerpo;
      if (oro) cuerpo = `<span class="v2-pc-l">Campeones Clausura 2026</span>
        <span class="v2-pc-row">${crest(oro, d, 36)}<b>${esc(oro)}</b><em>Oro</em></span>${plata ? `<span class="v2-pc-row dim">${crest(plata, d, 36)}<b>${esc(plata)}</b><em>Plata</em></span>` : ''}`;
      else {
        const l = (t.zonaA || [])[0], l2 = (t.zonaB || [])[0];
        cuerpo = `<span class="v2-pc-l">Clausura en juego</span>` + (l ? `<span class="v2-pc-row">${crest(l.equipo, d, 36)}<b>${esc(l.equipo)}</b><em>${l2 ? 'Zona A' : 'Puntero'}</em></span>` : '') +
          (l2 ? `<span class="v2-pc-row dim">${crest(l2.equipo, d, 36)}<b>${esc(l2.equipo)}</b><em>Zona B</em></span>` : (l ? `<small>${l.pts} puntos en ${l.pj} partidos</small>` : ''));
      }
      return `<a class="v2-pc v2-pc-${k}" href="${url(k)}"><span class="v2-pc-big" aria-hidden="true">${k}</span>
        <span class="v2-pc-top"><span>${((d && d.equipos) || []).length} equipos</span><em>→</em></span>
        <b class="v2-pc-name">${nombreCat(k)}</b><span class="v2-pc-body">${cuerpo}</span></a>`;
    };

    let cc = '';
    try {
      const M = c.getChallengerModel();
      if (M && M.final && M.final.ganador) {
        const w = M.CC.equipos[M.final.ganador], r = M.final.res || {};
        cc = `<a class="v2-ccban" href="${url('A', 'challenger')}"><img src="../public/copa_challenger_blanco.png?v=2" alt="Copa Challenger">
          <span class="v2-ccban-t"><span>Copa Challenger 2026 · Campeón</span><b>${esc(w)}</b><small>Ganó la final ${r.a != null ? Math.max(r.a, r.b) + '-' + Math.min(r.a, r.b) : ''}${r.pa != null ? ` (${Math.max(r.pa, r.pb)}-${Math.min(r.pa, r.pb)} pen.)` : ''}</small></span>
          <span class="v2-ccban-r">${crest(w, null, 88)}<em>→</em></span></a>`;
      } else if (M) {
        cc = `<a class="v2-ccban" href="${url('A', 'challenger')}"><img src="../public/copa_challenger_blanco.png?v=2" alt="Copa Challenger"><span class="v2-ccban-t"><span>Copa Challenger 2026</span><b>Ver el cuadro</b><small>Equipos de A, B y C</small></span><span class="v2-ccban-r"><em>→</em></span></a>`;
      }
    } catch (e) { /* sin copa */ }

    const champs = [];
    cats.forEach(k => finalesDe(D[k]).filter(m => m.codigo !== 'TP').forEach(m => {
      const g = ganador(m); if (!g) return;
      const rival = g === m.local ? m.visitante : m.local;
      const gs = g === m.local ? [m.golesL, m.golesV] : [m.golesV, m.golesL];
      const ps = m.penalesL != null ? (g === m.local ? [m.penalesL, m.penalesV] : [m.penalesV, m.penalesL]) : null;
      champs.push(`<a class="v2-champ" href="${url(k)}"><span class="v2-champ-h"><span class="v2-chip" style="background:${COLORS[k]}">${k}</span><span>${m.codigo === 'F' ? 'Copa de Oro' : 'Copa de Plata'}</span></span>${crest(g, D[k], 64)}<b>${esc(g)}</b><small>Final: ${gs[0]}-${gs[1]}${ps ? ` (${ps[0]}-${ps[1]} pen.)` : ''} a ${esc(rival)}</small></a>`);
    }));

    const fs = (window.LIGA_FOTOS && window.LIGA_FOTOS.fotografos) || {};
    const fotos = nAl ? `<a class="v2-fotoban" href="${url('A', 'fotos')}"><img class="v2-fotoban-img" src="img/constructores_portada.jpg" alt="">
      <span class="v2-fotoban-t"><b>Buscá tus fotos</b><small>${nAl} álbumes de ${Object.values(fs).map(f => esc(f.nombre)).join(', ').replace(/, ([^,]*)$/, ' y $1')}</small></span>
      <span class="v2-fotoban-r"><span class="v2-avs">${Object.values(fs).map(f => `<img src="${f.logo}" alt="">`).join('')}</span><span class="v2-pill">Ver fotos →</span></span></a>` : '';

    cont.innerHTML = `
      ${prox ? `<section class="v2-sec"><h2 class="v2-h2">Próximos partidos</h2><div class="v2-proxs">${prox}</div></section>` : ''}
      <section class="v2-sec v2-elegi"><h2 class="v2-h2">Elegí tu categoría</h2><div class="v2-pcs">${cats.map(card).join('')}</div></section>
      ${cc ? `<section class="v2-sec">${cc}</section>` : ''}
      ${champs.length ? `<section class="v2-sec"><div class="v2-h2row"><h2 class="v2-h2">Campeones del Clausura</h2><span class="v2-muted">Finales 2026</span></div><div class="v2-champs">${champs.join('')}</div></section>` : ''}
      ${fotos ? `<section class="v2-sec">${fotos}</section>` : ''}`;
  };

  // Accesos del pie (Reglamento, Sanciones)
  document.addEventListener('click', e => {
    const a = e.target.closest('.v2-footer [data-goto]');
    if (!a || !V2.ctx) return;
    e.preventDefault();
    if (V2.ctx.INICIO) location.href = V2.ctx.urlCat('A', a.dataset.goto);
    else V2.ctx.switchTab(a.dataset.goto);
  });
})();
