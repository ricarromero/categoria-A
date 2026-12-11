// Service worker mínimo: solo para que la página se pueda instalar como app.
// No guarda nada en caché, así los datos siempre se ven actualizados.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
