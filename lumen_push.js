// Ponte entre o app (Dart) e as notificações do navegador.
(function () {
  function b64u(s) {
    const p = '='.repeat((4 - (s.length % 4)) % 4);
    const bin = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
    const a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return a;
  }
  function cofre(modo, fn) {
    return new Promise((ok, erro) => {
      const r = indexedDB.open('lumen', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('cofre');
      r.onerror = () => erro(r.error);
      r.onsuccess = () => {
        const t = r.result.transaction('cofre', modo);
        fn(t.objectStore('cofre'));
        t.oncomplete = () => ok('');
        t.onerror = () => erro(t.error);
      };
    });
  }
  window.lumenPush = {
    suportado: () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window,
    instalado: () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
    ehIOS: () => /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    permissao: () => ('Notification' in window ? Notification.permission : 'unsupported'),
    inscrever: async (vapid) => {
      // Pedir a permissão primeiro (o iPhone exige que seja logo depois do toque).
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return '';
      const reg = await navigator.serviceWorker.register('push_sw.js');
      await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(vapid) });
      return JSON.stringify(sub.toJSON());
    },
    atual: async () => {
      if (!('serviceWorker' in navigator)) return '';
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = reg && reg.pushManager ? await reg.pushManager.getSubscription() : null;
      return sub ? JSON.stringify(sub.toJSON()) : '';
    },
    sair: async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = reg && reg.pushManager ? await reg.pushManager.getSubscription() : null;
      if (sub) await sub.unsubscribe();
      return '';
    },
    guardarChave: (b64) => cofre('readwrite', (s) => s.put(b64, 'chave')),
    apagarChave: () => cofre('readwrite', (s) => s.delete('chave')),
  };
})();
