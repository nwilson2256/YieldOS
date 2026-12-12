self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data?.text() || 'A new preorder arrived.' }; }
  event.waitUntil(self.registration.showNotification(data.title || 'New Annex preorder', {
    body: data.body || 'A new preorder was added.',
    tag: data.tag || `annex-${Date.now()}`, renotify: true, data: { url: data.url || '/' }
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const found = list.find(c => c.url.startsWith(self.location.origin));
    return found ? found.focus() : clients.openWindow(event.notification.data?.url || '/');
  }));
});
