// K Drop — меню «Поделиться» на Android: принимает файлы и текст из других приложений.
// Складывает их в хранилище браузера и открывает страницу, а она отправляет их на компьютер (takeShare в index.html).
// Остальные запросы не трогает: страница всегда загружается с сайта.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if(e.request.method === 'POST' && new URL(e.request.url).pathname === '/share') e.respondWith(take(e.request));
});

async function take(req){
  try{
    const d = await req.formData(), box = await caches.open('kd-share'), at = Date.now();
    let n = 0;
    for(const f of d.getAll('files')) if(typeof f !== 'string' && (f.size || f.name))
      await box.put('/shared/' + at + '-' + n++, new Response(f, { headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-Name': encodeURIComponent(f.name || 'file') } }));
    const text = String(d.get('text') || ''), url = String(d.get('url') || '');
    const all = [text, url && !text.includes(url) ? url : ''].filter(Boolean).join('\n') || String(d.get('title') || '');
    if(!n && all) await box.put('/shared/' + at + '-text', new Response(all));   // к файлам подпись не нужна
    return Response.redirect('/?share=1', 303);
  }catch(e){ return Response.redirect('/?share=err', 303); }
}
