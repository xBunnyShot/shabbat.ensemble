// Notifications seulement : aucune donnée personnelle n'est mise en cache, hormis le jeton de connexion.
importScripts('config.js');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Le push arrive sans contenu : on demande au serveur ce qui est nouveau.
self.addEventListener('push', e => e.waitUntil((async () => {
  let textes = [];
  try {
    const jeton = await (await (await caches.open('se')).match('jeton')).text();
    textes = (await (await fetch(self.SE_SERVEUR, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'notifs', args: {}, jeton }) })).json()).textes || [];
  } catch {}
  await self.registration.showNotification('Shabbat Ensemble', { body: [...new Set(textes)].join('\n') || 'Du nouveau dans votre espace.', icon: 'icon-192.png', tag: 'se', renotify: true, lang: 'fr' });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const f = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))[0];
    if (!f) return self.clients.openWindow('./#mon-espace');
    await f.focus(); f.postMessage('actualiser');
  })());
});
