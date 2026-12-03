const CACHE='combate-bullying-v69';
const CORE=[
  './','./index.html','./style.css','./ux-mobile-fix-v20.css','./ux-mobile-fix-v20.js','./album-data.js','./layout-cb.css','./tema-cb.css','./logo-escola.png','./script.js','./supabase-config.js','./jornada-cb.js','./painel-cb.js','./painel-config.js','./painel-app.js','./simulados-v13.js','./student-ui-v22.css','./student-ui-v22.js','./manifest.webmanifest','./logo-escola.png',
  './professor.html','./projetor.html','./nav-cb.js?v=1','./logo-projeto.svg','./logo-projeto-192.png','./logo-projeto-512.png','./audio/acerto.mp3','./audio/erro-simulado.mp3','./qrcode-lib.js',
  './game/index.html'
];
const STICKERS=Array.from({length:36},(_,i)=>`./figurinhas/${String(i+1).padStart(2,'0')}.webp`);
const AUDIO=['./audio/click.mp3','./audio/erro.mp3','./audio/sparkle.mp3','./audio/swipe.mp3','./audio/vitoria.mp3','./game/conteudo/audio/abertura.mp3','./game/conteudo/audio/acerto.mp3','./game/conteudo/audio/bomba.mp3','./game/conteudo/audio/click.mp3','./game/conteudo/audio/combo-grande.mp3','./game/conteudo/audio/combo-medio.mp3','./game/conteudo/audio/embaralhar.mp3','./game/conteudo/audio/fogos.mp3','./game/conteudo/audio/fundo-10.mp3','./game/conteudo/audio/fundo-11.mp3','./game/conteudo/audio/fundo-12.mp3','./game/conteudo/audio/fundo-13.mp3','./game/conteudo/audio/fundo-14.mp3','./game/conteudo/audio/fundo-15.mp3','./game/conteudo/audio/fundo-16.mp3','./game/conteudo/audio/fundo-2.mp3','./game/conteudo/audio/fundo-3.mp3','./game/conteudo/audio/fundo-4.mp3','./game/conteudo/audio/fundo-5.mp3','./game/conteudo/audio/fundo-6.mp3','./game/conteudo/audio/fundo-7.mp3','./game/conteudo/audio/fundo-8.mp3','./game/conteudo/audio/fundo.mp3','./game/conteudo/audio/ofensa.mp3','./game/conteudo/audio/reforco.mp3','./game/conteudo/audio/resposta-certa.mp3','./game/conteudo/audio/resposta-errada.mp3'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll([...CORE,...STICKERS,...AUDIO])).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin) return;

  const dynamic=/\.(?:html|css|js)$/.test(url.pathname)||url.pathname.endsWith('/')||url.pathname.includes('/figurinhas/');
  if(dynamic){
    e.respondWith(
      fetch(e.request).then(r=>{
        const copy=r.clone();
        caches.open(CACHE).then(c=>c.put(e.request,copy));
        return r;
      }).catch(()=>caches.match(e.request).then(hit=>hit||caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
    const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;
  })));
});
