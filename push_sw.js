// Lúmen: recebe os lembretes da nuvem e mostra a notificação.
// O texto chega criptografado com a chave da clínica, guardada só neste aparelho.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

function lerChave() {
  return new Promise((ok) => {
    const r = indexedDB.open('lumen', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('cofre');
    r.onerror = () => ok(null);
    r.onsuccess = () => {
      const t = r.result.transaction('cofre', 'readonly').objectStore('cofre').get('chave');
      t.onsuccess = () => ok(t.result || null);
      t.onerror = () => ok(null);
    };
  });
}

function b64(s) {
  const bin = atob(s);
  const a = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return a;
}

async function abrir(chave, dados) {
  const k = await lerChave();
  if (!k) return null;
  const key = await crypto.subtle.importKey('raw', b64(k), 'AES-GCM', false, ['decrypt']);
  const caixa = b64(dados);
  const texto = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: caixa.slice(0, 12), additionalData: new TextEncoder().encode('aviso|' + chave) },
    key,
    caixa.slice(12),
  );
  return JSON.parse(new TextDecoder().decode(texto));
}

self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    let titulo = 'Lúmen', corpo = 'Você tem um lembrete. Toque para abrir.', tag = 'lumen';
    try {
      const m = e.data.json();
      tag = m.c || tag;
      const a = await abrir(m.c, m.d);
      if (a) { titulo = a.titulo; corpo = a.corpo; }
    } catch (_) {}
    await self.registration.showNotification(titulo, {
      body: corpo, tag, icon: 'icons/Icon-192.png', badge: 'icons/Icon-192.png',
    });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const l = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of l) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow(self.registration.scope);
  })());
});
