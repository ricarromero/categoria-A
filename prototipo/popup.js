/* Avisos flotantes: "Esta semana en la Liga" (se arma solo con los partidos cargados) e "Instalá la app". */
(function () {
  'use strict';
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin storage */ } }
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hoy = new Date(); const HOY = ymd(hoy);
  const enDias = n => { const d = new Date(hoy); d.setDate(d.getDate() + n); return ymd(d); };
  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const nombreDia = f => {
    if (f === HOY) return 'Hoy';
    if (f === enDias(1)) return 'Mañana';
    const [y, m, d] = f.split('-').map(Number); const dt = new Date(y, m - 1, d);
    return `${DIAS[dt.getDay()]} ${pad(d)}/${pad(m)}`;
  };
  const minutos = h => { const m = /(\d+):(\d+)/.exec(h || ''); return m ? (+m[1]) * 60 + (+m[2]) : 9999; };
  const CAT = { A: ['Categoría A', '#1A8FE3'], B: ['Categoría B', '#17A84F'], C: ['Categoría C', '#F27A00'], F: ['Femenina', '#B0237F'], P: ['Promoción', '#4B4F9E'] };

  // ---------- 1) Esta semana ----------
  function partidos() {
    const out = [];
    const PR = window.LIGA_PROMOCION;
    ((PR && PR.partidos) || []).forEach(x => out.push({ cat: 'P', ronda: 'Promoción', fecha: x.fecha, hora: x.hora, l: x.local, v: x.visitante, jug: x.golesL != null, link: './' }));
    const D = { A: window.LIGA_DATA, B: window.LIGA_DATA_B, C: window.LIGA_DATA_C, F: window.LIGA_DATA_F };
    Object.keys(D).forEach(c => {
      const o = D[c] && D[c].clausura && D[c].clausura.crucesOficiales;
      ((o && o.partidos) || []).forEach(x => out.push({
        cat: c, ronda: x.copa === 'Copa de Plata' ? 'Copa de Plata' : (x.ronda || 'Playoffs'), fecha: x.fecha, hora: x.hora,
        l: x.local, v: x.visitante, jug: x.golesL != null, link: `./?cat=${c.toLowerCase()}#fixture`
      }));
    });
    return out.filter(x => x.fecha && !x.jug && x.fecha >= HOY && x.fecha <= enDias(7) && x.l && x.v && !/ganador|perdedor/i.test(x.l + x.v));
  }
  function cardSemana() {
    const ps = partidos();
    if (!ps.length) return null;
    const fechas = [...new Set(ps.map(x => x.fecha))].sort().slice(0, 2);
    const id = 'liga_pop_semana_' + fechas.join('_') + '_' + ps.length;
    if (LS.get(id)) return null;
    const titulo = fechas.map(f => {
      const delDia = ps.filter(x => x.fecha === f);
      const cosas = [...new Set(delDia.map(x => x.cat === 'P' ? 'Promoción' : x.cat === 'F' ? `${x.ronda === 'Copa de Plata' ? 'Plata' : x.ronda} Femenina` : `${x.ronda} ${x.cat}`))];
      return { f, cosas, delDia: delDia.sort((a, b) => minutos(a.hora) - minutos(b.hora)) };
    });
    const html = titulo.map(t => `
      <div class="lp-dia"><b>${esc(nombreDia(t.f))}</b><span>${esc(t.cosas.join(' · '))}</span></div>
      ${t.delDia.slice(0, 4).map(x => `<a class="lp-row" href="${x.link}" style="--c:${CAT[x.cat][1]}">
        <span class="lp-h">${esc(x.hora || '')}</span><span class="lp-tag">${x.cat === 'P' ? '⇅' : x.cat}</span>
        <span class="lp-m">${esc(x.l)} <i>vs</i> ${esc(x.v)}</span></a>`).join('')}
      ${t.delDia.length > 4 ? `<div class="lp-mas">+${t.delDia.length - 4} partidos más</div>` : ''}`).join('');
    return { id, html: `<div class="lp-k">Esta semana en la Liga</div>${html}<div class="lp-pie">El Palomar · Tocá un partido para ver más</div>`, onClose: () => LS.set(id, '1') };
  }

  // ---------- 5) Instalá la app ----------
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const ua = navigator.userAgent || '';
  const esIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const enApp = /Instagram|FBAN|FBAV|WhatsApp/i.test(ua);
  const movil = /Android|iPhone|iPad|iPod/i.test(ua) || (navigator.maxTouchPoints > 1 && innerWidth < 900);
  let promptEv = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEv = e; const b = document.querySelector('.lp-instalar'); if (b) b.hidden = false; });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  function cardApp() {
    if (standalone() || !movil) return null;
    const k = 'liga_pop_app'; const t = +LS.get(k) || 0;
    if (Date.now() - t < 30 * 864e5) return null;
    let como;
    if (enApp) como = `Abrí la página en ${esIOS ? 'Safari' : 'Chrome'} (menú <b>⋯</b> → <b>Abrir en el navegador</b>) y desde ahí agregala a tu inicio.`;
    else if (esIOS) como = `Tocá <b>Compartir</b> <span class="lp-ico">⬆︎</span> abajo y después <b>Agregar a inicio</b>.`;
    else como = `Tocá el menú <b>⋮</b> de Chrome y después <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.`;
    return {
      id: k, onClose: () => LS.set(k, String(Date.now())),
      html: `<div class="lp-app"><img src="img/icon-192.png?v=3" alt=""><div><b>Tené la Liga en tu celu</b><span>Entrá directo desde la pantalla de inicio, como una app. Sin descargar nada.</span></div></div>
        <button class="lp-instalar" ${promptEv ? '' : 'hidden'}>Instalar</button>
        <div class="lp-como" ${promptEv ? 'hidden' : ''}>${como}</div>`
    };
  }

  // ---------- Mostrar ----------
  function mostrar(c, luego) {
    const el = document.createElement('div');
    el.className = 'lp-card'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Aviso');
    el.innerHTML = `<button class="lp-x" aria-label="Cerrar">×</button>${c.html}`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    const cerrar = () => { c.onClose(); el.classList.remove('on'); setTimeout(() => { el.remove(); luego && luego(); }, 300); };
    el.querySelector('.lp-x').addEventListener('click', cerrar);
    el.querySelectorAll('.lp-row').forEach(a => a.addEventListener('click', () => c.onClose()));
    const b = el.querySelector('.lp-instalar');
    if (b) b.addEventListener('click', async () => {
      if (!promptEv) return; promptEv.prompt();
      try { await promptEv.userChoice; } catch (e) { /* nada */ }
      promptEv = null; cerrar();
    });
    // Si no llega el aviso de instalación nativo, quedan las instrucciones a mano
  }
  function iniciar() {
    if (/[?&]nopopup/.test(location.search)) return;
    const cola = [cardSemana, cardApp];
    const siguiente = () => { while (cola.length) { const c = cola.shift()(); if (c) return setTimeout(() => mostrar(c, siguiente), 1200); } };
    siguiente();
  }
  if (document.readyState === 'complete') iniciar(); else window.addEventListener('load', iniciar);
})();
