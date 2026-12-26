
const CACHE_NAME = 'bid-futebol-amador-shell-v6';

const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.json'
];

// INSTALAÇÃO
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async cache => {

  await cache.addAll(APP_SHELL);

  const bibliotecas = [
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
    'https://unpkg.com/@supabase/supabase-js@2'
  ];

  await Promise.allSettled(
    bibliotecas.map(url => cache.add(url))
  );

})
      .catch(error => {
        console.error('Erro ao preparar cache:', error);
      })
  );

  self.skipWaiting();
});

// ATIVAÇÃO
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// CACHE
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  // Não armazenar requisições do Supabase
  if (
    url.hostname.includes('supabase.co') ||
    url.pathname.includes('/functions/')
  ) {
    return;
  }

// RECUPERAR A BIBLIOTECA DO SUPABASE OFFLINE.
if (
  url.href ===
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2' ||
  url.href ===
    'https://unpkg.com/@supabase/supabase-js@2'
) {

  event.respondWith(
    caches.match(request).then(cached => {

      return cached || fetch(request);

    })
  );

  return;
}
  
  // Navegação: tenta a rede primeiro
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        return await caches.match('/index.html') ||
          await caches.match('/');
      })
    );
    return;
  }

  // Arquivos locais: cache primeiro
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        if (response.ok) {
          const copia = response.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, copia);
          });
        }

        return response;
      });
    })
  );
});

// RECEBER NOTIFICAÇÃO PUSH
self.addEventListener('push', event => {
  let dados = {
    titulo: 'BID FUTEBOL AMADOR',
    mensagem: 'Tem novidade da sua equipe!',
    url: '/'
  };

  if (event.data) {
    try {
      dados = {
        ...dados,
        ...event.data.json()
      };
    } catch {
      dados.mensagem = event.data.text();
    }
  }

  const opcoes = {
    body: dados.mensagem,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    data: {
      url: dados.url || '/'
    },
    vibrate: [200, 100, 200],
    tag: dados.tag || 'bid-futebol-amador',
    renotify: true
  };

  event.waitUntil(
    self.registration.showNotification(
      dados.titulo,
      opcoes
    )
  );
});

// CLIQUE NA NOTIFICAÇÃO
self.addEventListener('notificationclick', event => {
  event.notification.close();

  const destino = new URL(
    event.notification.data?.url || '/',
    self.location.origin
  ).href;

  event.waitUntil(
    self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then(clientes => {
      for (const cliente of clientes) {
        if (cliente.url.startsWith(self.location.origin)) {
          return cliente.navigate(destino)
            .then(() => cliente.focus());
        }
      }

      return self.clients.openWindow(destino);
    })
  );
});
