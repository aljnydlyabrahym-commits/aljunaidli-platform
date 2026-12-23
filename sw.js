/* منصة أسرة الجنيدلي — تشغيل بدون نت + فتح فوري */
// v58: ملفات الإدارة (admin-67.js) وقارئ الإكسل (xl-58.js) والبطاقات (cc-60.js) مستثناة من SHELL عن قصد: الزائر ما يحمّل الأولين أبد، والثالث يتحمّل لما يفتح البطاقات،
// وتنحفظ في الكاش أول ما تنطلب (مسار /assets/ تحت). رقم الكاش الجديد يمسح كاش 57 كامل عند التفعيل
// v62c: الصور الكبيرة (البرواز، الدعوات، صورة المشاركة) خرجت من التثبيت الأول: تنحفظ أول ما تنطلب (مسار /assets/ تحت)، فالتثبيت أخف بـ 740KB تقريباً
const V = 'jnd-v92', SHELL = ['./', 'index.html', 'manifest.webmanifest', 'assets/logo-61.png', 'assets/icon-192.png', 'assets/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => { })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const tag = r => r && (r.headers.get('etag') || r.headers.get('last-modified') || r.headers.get('content-length'));
// v67: الصفحة تسأل عن رقم الإصدار لتعرف إن كان أحدث منها (رقم V لازم يطابق T.build في index.html)
self.addEventListener('message', e => { if (e.data && e.data.jndAsk && e.ports && e.ports[0]) e.ports[0].postMessage({ v: V }); });
// v71: الحكم على «نسخة أحدث» برقم الإصدار داخل الصفحة نفسها (build)، مو برؤوس HTTP: نسخة أقدم من عقدة CDN متأخرة ما تُكتب ولا تُبلَّغ، وما يتكرر زر التحديث
const bld = t => { const m = /build\s*:\s*(\d+)/.exec(t || ''); return m ? +m[1] : 0; };
async function freshAssets(c) { try { const ks = await c.keys(); await Promise.all(ks.filter(k => /\/assets\/[^/]+\.js$/.test(new URL(k.url).pathname)).map(k => fetch(new Request(k.url, { cache: 'reload' })).then(r => r.ok ? c.put(k, r) : 0).catch(() => 0))); } catch (x) { } }
self.addEventListener('message', e => {
  if (!(e.data && e.data.jndRefresh && e.ports && e.ports[0])) return; const port = e.ports[0];
  e.waitUntil(caches.open(V).then(async c => { try {
    const res = await fetch('index.html', { cache: 'reload' });
    if (res.ok) { const old = await c.match('index.html'), ob = bld(old ? await old.clone().text() : ''), nb = bld(await res.clone().text()); if (!ob || nb >= ob) { await c.put('index.html', res.clone()); await freshAssets(c); } }
  } catch (x) { } port.postMessage({ ok: 1 }); }));
});
function notify() { self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ jndUpdate: 1 }))); }
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // بيانات Firebase والدخول: دايم من الشبكة
  if (/firestore\.googleapis|identitytoolkit|securetoken/.test(u.hostname)) return;
  // v62c: وسائط اللحظات والصور الشخصية من الـWorker (فيديو بطلبات Range): من الشبكة مباشرة، ما تنخزن
  if (/workers\.dev$|youtube/.test(u.hostname)) return;
  // الخطوط: من المحفوظ أولاً ويتحدث بالخلفية
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(V).then(c => c.match(r).then(hit => { const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }).catch(() => hit); return hit || net; })));
    return;
  }
  if (u.origin !== location.origin) return;
  // الصور والملفات الثابتة: من المحفوظ فوراً ويتحدّث بالخلفية
  if (/\/assets\/|\/og6\.jpg$|manifest\.webmanifest$/.test(u.pathname)) {
    e.respondWith(caches.open(V).then(c => c.match(r).then(hit => { const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit); return hit || net; })));
    return;
  }
  // صفحة الموقع: تنفتح فوراً من المحفوظ، وتتحدّث بالخلفية، وإذا فيه نسخة أحدث يطلع للمستخدم زر «تحديث»
  e.respondWith(caches.open(V).then(async c => {
    const key = 'index.html', hit = await c.match(key);
    const upd = fetch(key, { cache: 'no-cache' }).then(async res => {
      if (!res.ok) return null;
      const old = await c.match(key), ot = old ? await old.clone().text() : '', nt = await res.clone().text(), ob = bld(ot), nb = bld(nt);
      if (old && ob && nb && nb < ob) return res;   // أقدم مما عندنا: لا نكتبها ولا نبلّغ
      const changed = !!old && ot !== nt && nb > ob;
      await c.put(key, res.clone());
      // v61: نسخة جديدة: نحدّث ملفات السكربت المحفوظة (الإدارة والبطاقات والإكسل) قبل الإبلاغ، عشان الصفحة الجديدة ما تشتغل بسكربت قديم بعد الإعادة التلقائية
      if (changed) { await freshAssets(c); notify(); }
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(upd); return hit; }
    const res = await upd; return res || new Response('ما فيه اتصال', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }));
});
// v60: التنبيهات الفورية (Web Push من junaidli-push). النص يجي مشفّر من الخادم، ونعرضه بأيقونة المنصة
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const s = (v, n) => String(v == null ? '' : v).slice(0, n);
  const url = /^[#./a-z0-9_?=&-]*$/i.test(d.url || '') && d.url ? d.url : './';
  e.waitUntil(self.registration.showNotification(s(d.title, 60) || 'منصة أسرة الجنيدلي', {
    body: s(d.body, 160), icon: 'assets/icon-192.png', badge: 'assets/icon-192.png', tag: s(d.tag, 40) || 'jnd', renotify: true, lang: 'ar', dir: 'rtl', data: { url }
  }).then(() => self.clients.matchAll({ type: 'window' })).then(L => L.forEach(c => c.postMessage({ t: 'jnd-push', tag: s(d.tag, 40) }))).catch(() => null));   // v62: الصفحة المفتوحة تحدّث أرقامها فوراً
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const to = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    // v61.1: المنصة مفتوحة: نرسل لها الوجهة فتنتقل بدون إعادة تحميل (يشتغل في الآيفون كذلك)
    if (c) { try { c.postMessage({ jndNav: to }); } catch (x) { } return c.focus().catch(() => c); }
    return self.clients.openWindow(to);
  }));
});
