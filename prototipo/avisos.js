/* Avisos de la Liga: campanita en el encabezado para recibir notificaciones push de los equipos que sigas. */
(function () {
  'use strict';
  const API = '../api/avisos';
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin storage */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* sin storage */ } }
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CATS = [['A', 'Categoría A', '#1A8FE3'], ['B', 'Categoría B', '#17A84F'], ['C', 'Categoría C', '#F27A00'], ['F', 'Femenina', '#B0237F']];
  const DATOS = { A: () => window.LIGA_DATA, B: () => window.LIGA_DATA_B, C: () => window.LIGA_DATA_C, F: () => window.LIGA_DATA_F };

  const ua = navigator.userAgent || '';
  const esIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const enApp = /Instagram|FBAN|FBAV|WhatsApp/i.test(ua);
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const soporta = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  let sigue = new Set(JSON.parse(LS.get('liga_avisos_sigue') || '[]'));
  let activo = false;

  function equipos(c) {
    const d = DATOS[c](); if (!d || !d.equipos) return [];
    return d.equipos.filter(e => e && e.nombre && !/^libre$/i.test(e.nombre))
      .map(e => ({ nombre: e.nombre, escudo: e.escudo ? (/^(https?:|\.\.\/|\/)/.test(e.escudo) ? e.escudo : '../' + e.escudo) : '' }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }

  async function suscripcion() {
    if (!soporta()) return null;
    try { const reg = await navigator.serviceWorker.getRegistration(); return reg ? await reg.pushManager.getSubscription() : null; }
    catch (e) { return null; }
  }
  const b64aBytes = s => { const p = '='.repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
  async function post(body) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || 'No se pudo conectar');
    return j;
  }

  // ---------- Campanita ----------
  function campana() {
    const top = document.querySelector('.v2-top'); if (!top || document.querySelector('.av-bell')) return;
    const b = document.createElement('button');
    b.className = 'av-bell'; b.type = 'button'; b.setAttribute('aria-label', 'Avisos de tus equipos');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2Z"/></svg><i></i>';
    b.addEventListener('click', abrir);
    top.appendChild(b);
    marcar();
  }
  function marcar() { const b = document.querySelector('.av-bell'); if (b) b.classList.toggle('on', activo); }

  // ---------- Panel ----------
  let panel = null, tab = 'A';
  function abrir() {
    if (panel) return;
    panel = document.createElement('div');
    panel.className = 'av-fondo';
    panel.innerHTML = `<div class="av-panel" role="dialog" aria-modal="true" aria-label="Avisos de la Liga"><button class="av-x" aria-label="Cerrar">×</button><div class="av-cont"></div></div>`;
    document.body.appendChild(panel);
    document.documentElement.classList.add('av-abierto');
    requestAnimationFrame(() => panel.classList.add('on'));
    panel.addEventListener('click', e => { if (e.target === panel || e.target.closest('.av-x')) cerrar(); });
    pintar();
  }
  function cerrar() {
    if (!panel) return; const p = panel; panel = null;
    p.classList.remove('on'); document.documentElement.classList.remove('av-abierto');
    setTimeout(() => p.remove(), 250);
  }
  function msj(t, tipo) { const m = panel && panel.querySelector('.av-msj'); if (m) { m.textContent = t; m.className = 'av-msj ' + (tipo || ''); } }

  function bloqueo() {
    if (enApp) return `<p>Estás dentro de Instagram o WhatsApp. Abrí la página en <b>${esIOS ? 'Safari' : 'Chrome'}</b> (menú <b>⋯</b> → <b>Abrir en el navegador</b>) para activar los avisos.</p>`;
    if (esIOS && !standalone()) return `<ol class="av-pasos"><li>Tocá <b>Compartir</b> <span class="av-ico">⬆︎</span> abajo en Safari.</li><li>Elegí <b>Agregar a inicio</b>.</li><li>Abrí la Liga desde el ícono nuevo y tocá la 🔔 otra vez.</li></ol><p class="av-nota">En iPhone, Apple solo permite avisos en las páginas agregadas al inicio (iOS 16.4 o más nuevo).</p>`;
    if (!soporta()) return '<p>Este navegador no permite avisos. Probá con Chrome en Android o agregando la página al inicio en iPhone.</p>';
    if (Notification.permission === 'denied') return `<p>Bloqueaste las notificaciones de esta página. Para activarlas, entrá a los ajustes del navegador (${esIOS ? 'Ajustes → Notificaciones → La Liga' : 'candado 🔒 junto a la dirección → Notificaciones → Permitir'}) y volvé a tocar la 🔔.</p>`;
    return '';
  }

  function pintar() {
    if (!panel) return;
    const c = panel.querySelector('.av-cont');
    const b = bloqueo();
    const head = `<div class="av-k">🔔 Avisos de la Liga</div><p class="av-sub">Te avisamos <b>cuando juega</b> tu equipo y <b>apenas se carga el resultado</b>.</p>`;
    if (b) { c.innerHTML = head + `<div class="av-bloq">${b}</div>`; return; }
    const todo = sigue.has('todo');
    const chips = CATS.map(([k, n, col]) => `<button class="av-chip ${sigue.has('cat:' + k) || todo ? 'sel' : ''}" data-t="cat:${k}" style="--c:${col}">${n}</button>`).join('');
    const tabs = CATS.map(([k, n, col]) => `<button class="av-tab ${tab === k ? 'on' : ''}" data-tab="${k}" style="--c:${col}">${k === 'F' ? 'Fem' : k}</button>`).join('');
    const col = CATS.find(x => x[0] === tab)[2];
    const eqs = equipos(tab).map(e => {
      const t = `eq:${tab}|${e.nombre}`, sel = sigue.has(t) || sigue.has('cat:' + tab) || todo;
      return `<button class="av-eq ${sel ? 'sel' : ''}" data-t="${esc(t)}" style="--c:${col}">${e.escudo ? `<img src="${esc(e.escudo)}" alt="" loading="lazy">` : '<span class="av-sin"></span>'}<span>${esc(e.nombre)}</span><i>✓</i></button>`;
    }).join('');
    const n = sigue.size;
    c.innerHTML = head + `
      <div class="av-l">¿Qué querés seguir?</div>
      <div class="av-chips"><button class="av-chip todo ${todo ? 'sel' : ''}" data-t="todo">Toda la Liga</button>${chips}</div>
      <div class="av-l">O elegí equipos</div>
      <div class="av-tabs">${tabs}</div>
      <div class="av-eqs">${eqs || '<p class="av-nota">Sin equipos cargados.</p>'}</div>
      <div class="av-pie">
        <button class="av-ok" ${n ? '' : 'disabled'}>${activo ? 'Guardar cambios' : 'Activar avisos'}</button>
        ${activo ? '<div class="av-sec"><button class="av-prueba">Mandarme una prueba</button><button class="av-ej">Ver ejemplos</button><button class="av-off">Desactivar</button></div>' : ''}
        <div class="av-msj"></div>
      </div>`;
    c.querySelectorAll('[data-t]').forEach(x => x.addEventListener('click', () => alternar(x.dataset.t)));
    c.querySelectorAll('[data-tab]').forEach(x => x.addEventListener('click', () => { tab = x.dataset.tab; pintar(); }));
    c.querySelector('.av-ok').addEventListener('click', activar);
    const pr = c.querySelector('.av-prueba'); if (pr) pr.addEventListener('click', prueba);
    const ej = c.querySelector('.av-ej'); if (ej) ej.addEventListener('click', ejemplos);
    const off = c.querySelector('.av-off'); if (off) off.addEventListener('click', desactivar);
  }

  function alternar(t) {
    if (t === 'todo') { if (sigue.has('todo')) sigue.delete('todo'); else sigue = new Set(['todo']); }
    else if (sigue.has('todo')) return; // con "Toda la Liga" ya está todo incluido
    else if (t.startsWith('cat:')) {
      const k = t.slice(4);
      if (sigue.has(t)) sigue.delete(t); else { sigue.add(t); [...sigue].forEach(x => { if (x.startsWith(`eq:${k}|`)) sigue.delete(x); }); }
    } else {
      const k = t.slice(3, 4);
      if (sigue.has('cat:' + k)) return; // ya sigue toda la categoría
      if (sigue.has(t)) sigue.delete(t); else sigue.add(t);
    }
    pintar();
  }

  async function activar() {
    const btn = panel.querySelector('.av-ok'); btn.disabled = true; msj('Activando…');
    try {
      // El permiso se pide primero, directo desde el toque (iPhone lo exige así)
      const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (perm !== 'granted') { msj(perm === 'denied' ? 'Bloqueaste las notificaciones. Activálas en los ajustes del navegador.' : 'Necesitamos tu permiso para mandarte avisos.', 'err'); btn.disabled = false; return; }
      const reg = (await navigator.serviceWorker.getRegistration()) || (await navigator.serviceWorker.register('sw.js'));
      await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        const r = await fetch(API + '?accion=clave'); const j = await r.json();
        if (!j.ok) throw new Error(j.error || 'Los avisos todavía no están disponibles');
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64aBytes(j.clave) });
      }
      await post({ accion: 'suscribir', sub: sub.toJSON(), sigue: [...sigue] });
      LS.set('liga_avisos_sigue', JSON.stringify([...sigue]));
      const nuevo = !activo; activo = true; marcar(); pintar();
      msj(nuevo ? '¡Listo! Ya tenés los avisos activados.' : 'Cambios guardados.', 'ok');
    } catch (e) {
      msj('No se pudo activar: ' + (e.message || e), 'err'); if (panel) panel.querySelector('.av-ok').disabled = false;
    }
  }
  async function prueba() {
    msj('Mandando…');
    try { const s = await suscripcion(); if (!s) throw new Error('No hay avisos activos en este teléfono'); await post({ accion: 'prueba', endpoint: s.endpoint }); msj('Enviado. Te debería llegar en unos segundos.', 'ok'); }
    catch (e) { msj(e.message || String(e), 'err'); }
  }
  async function ejemplos() {
    msj('Mandando 4 avisos de ejemplo, uno cada pocos segundos…');
    try { const s = await suscripcion(); if (!s) throw new Error('No hay avisos activos en este teléfono'); const j = await post({ accion: 'ejemplos', endpoint: s.endpoint }); msj(`Listo: ${j.enviados} avisos de ejemplo enviados.`, 'ok'); }
    catch (e) { msj(e.message || String(e), 'err'); }
  }
  async function desactivar() {
    msj('Desactivando…');
    try {
      const s = await suscripcion();
      if (s) { await post({ accion: 'desuscribir', endpoint: s.endpoint }).catch(() => {}); await s.unsubscribe(); }
      activo = false; LS.del('liga_avisos_sigue'); sigue = new Set(); marcar(); pintar(); msj('Avisos desactivados.', 'ok');
    } catch (e) { msj(e.message || String(e), 'err'); }
  }

  async function iniciar() {
    campana();
    const s = await suscripcion();
    activo = !!(s && Notification.permission === 'granted' && sigue.size);
    marcar();
    if (/[?&]avisos\b/.test(location.search)) abrir();
  }
  window.LigaAvisos = { abrir };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
