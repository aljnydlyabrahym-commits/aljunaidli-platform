/* junaidli-push — إشعارات منصة أسرة الجنيدلي (Web Push معياري: VAPID + aes128gcm)
   الأسرار (Worker secrets، مو في الكود): VAPID_PRIVATE_JWK.  المتغيرات: VAPID_PUBLIC, ADMIN_EMAIL, FB_PROJECT, VAPID_SUB.
   الربط: SUBS (KV)، SELF (ربط خدمة بنفسه لتوزيع الإرسال على دفعات، لأن حد الطلبات الفرعية 50 لكل استدعاء). */
const ORIGINS = [/^https:\/\/aljunaidli\.netlify\.app$/, /^https:\/\/junaidli-preview\.aljunaidli\.workers\.dev$/, /^http:\/\/127\.0\.0\.1(:\d+)?$/];
const BATCH = 40, ICON = '/assets/icon-192.png';
const enc = new TextEncoder();
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ub64 = s => { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); const r = atob(s + '='.repeat((4 - s.length % 4) % 4)); return Uint8Array.from(r, c => c.charCodeAt(0)); };
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/https?:\/\/\S+/gi, '').replace(/\s+/g, ' ').trim().slice(0, n);

function cors(req) {
  const o = req.headers.get('Origin') || '';
  return ORIGINS.some(r => r.test(o)) ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Exp, X-Size', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } : { Vary: 'Origin' };
}
const json = (req, o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', ...cors(req) } });

/* ---------- حد المعدل (ذاكرة النسخة: بسيط وبدون كتابة في KV) ---------- */
const RL = new Map();
function limited(key, max, ms) {
  const now = Date.now(), a = (RL.get(key) || []).filter(t => now - t < ms);
  if (a.length >= max) { RL.set(key, a); return true; }
  a.push(now); RL.set(key, a); if (RL.size > 5000) RL.clear(); return false;
}

// حد ثابت عبر كل النسخ (KV، ساعة): للأحداث النادرة فقط عشان ما نستهلك حصة الكتابة
async function kvLimited(env, key, max) {
  const n = +(await env.SUBS.get(key)) || 0; if (n >= max) return true;
  await env.SUBS.put(key, String(n + 1), { expirationTtl: 3600 }); return false;
}

/* ---------- تشفير الرسالة (RFC 8291) ---------- */
async function hmac(key, data) { const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, data)); }
async function encrypt(sub, payload) {
  const uaPub = ub64(sub.keys.p256dh), auth = ub64(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const ikm = await hmac(await hmac(auth, ecdh), cat(enc.encode('WebPush: info\0'), uaPub, asPub, [1]));
  const salt = crypto.getRandomValues(new Uint8Array(16)), prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(enc.encode('Content-Encoding: aes128gcm\0'), [1]))).slice(0, 16);
  const nonce = (await hmac(prk, cat(enc.encode('Content-Encoding: nonce\0'), [1]))).slice(0, 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(enc.encode(payload), [2])));
  return cat(salt, [0, 0, 16, 0], [65], asPub, ct);
}
/* ---------- توقيع VAPID ---------- */
const JWT = new Map();
async function vapid(env, endpoint) {
  const aud = new URL(endpoint).origin, c = JWT.get(aud);
  if (c && c.exp - 3600 > Date.now() / 1000) return c.h;
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const k = await crypto.subtle.importKey('jwk', JSON.parse(env.VAPID_PRIVATE_JWK), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const un = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64u(enc.encode(JSON.stringify({ aud, exp, sub: env.VAPID_SUB || 'mailto:admin@example.com' })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, enc.encode(un));
  const h = `vapid t=${un}.${b64u(sig)}, k=${env.VAPID_PUBLIC}`; JWT.set(aud, { h, exp }); return h;
}
async function pushOne(env, id, sub, msg) {
  try {
    const body = await encrypt(sub, JSON.stringify(msg));
    const r = await fetch(sub.endpoint, { method: 'POST', body, headers: { Authorization: await vapid(env, sub.endpoint), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'normal', Topic: String(msg.tag || 'jnd').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) || 'jnd' } });
    if (r.status === 404 || r.status === 410) { await env.SUBS.delete(id); return 'gone'; }
    return r.ok ? 'ok' : 'err' + r.status;
  } catch (e) { return 'fail'; }
}
/* الإرسال لقائمة مفاتيح: دفعة هنا، والباقي يتوزع على استدعاءات جديدة عبر SELF */
// v68: صحة الاشتراك: أي فشل يخرج الجهاز من عدّاد «جهاز مفعّل» ويسجّل رمز الخطأ (bs)، ويرجع للعدّاد أول ما يوصله إشعار. 404/410 ينحذف فوراً (قديم). ما نحذف بسبب أخطاء ثانية لين نعرف أسبابها
async function health(env, id, v, bad, bs) {
  try { const o = Object.assign({}, v); if (bad) { o.bad = bad; o.bs = bs; } else { delete o.bad; delete o.bs; }
    const md = { pid: o.pid, pids: o.pids, admin: o.admin, at: o.at, sa: o.sa }; if (bad) { md.bad = bad; md.bs = bs; }
    await env.SUBS.put(id, JSON.stringify(o), { metadata: md }); } catch (e) { }
}
async function deliver(env, ids, msg) {
  const out = { ok: 0, gone: 0, err: 0 };
  const mine = ids.slice(0, BATCH), rest = ids.slice(BATCH);
  const jobs = [];
  for (let i = 0; i < rest.length; i += BATCH) {
    const part = rest.slice(i, i + BATCH);
    if (env.SELF) jobs.push(env.SELF.fetch('https://self/fanout', { method: 'POST', headers: { 'X-Fanout': env.FANOUT_KEY || '' }, body: JSON.stringify({ ids: part, msg }) }).then(r => r.json()).then(j => { out.ok += j.ok | 0; out.gone += j.gone | 0; out.err += j.err | 0; }).catch(() => { out.err += part.length; }));
  }
  await Promise.all(mine.map(async id => {
    const v = await env.SUBS.get(id, 'json'); if (!v || !v.sub) return;
    const r = await pushOne(env, id, v.sub, msg);
    if (r === 'ok') { out.ok++; if (v.bad) await health(env, id, v, 0, 0); }
    else if (r === 'gone') out.gone++;
    else { const st = typeof r === 'string' && r.slice(0, 3) === 'err' ? (+r.slice(3) || 0) : 0, n = (v.bad | 0) + 1; out.err++; await health(env, id, v, n, st); }
  }));
  await Promise.all(jobs); return out;
}
async function listIds(env, pick) {
  const ids = []; let cursor;
  do {
    const l = await env.SUBS.list({ prefix: 's:', cursor });
    for (const k of l.keys) if (!pick || pick(k.metadata || {})) ids.push(k.name);
    cursor = l.list_complete ? null : l.cursor;
  } while (cursor);
  return ids;
}

/* ---------- التحقق من توكن Firebase للمشرف ---------- */
let JWKS = null, JWKS_AT = 0;
async function fbKeys() {
  if (JWKS && Date.now() - JWKS_AT < 3600e3) return JWKS;
  const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'); if (!r.ok) throw new Error('jwks');
  JWKS = (await r.json()).keys; JWKS_AT = Date.now(); return JWKS;
}
async function verifyAdmin(env, req) {
  try {
    const t = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''); const p = t.split('.'); if (p.length !== 3) return false;
    const h = JSON.parse(new TextDecoder().decode(ub64(p[0]))), c = JSON.parse(new TextDecoder().decode(ub64(p[1])));
    if (h.alg !== 'RS256' || !h.kid) return false;
    const jwk = (await fbKeys()).find(k => k.kid === h.kid); if (!jwk) return false;
    const key = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, ub64(p[2]), enc.encode(p[0] + '.' + p[1]))) return false;
    const now = Date.now() / 1000, P = env.FB_PROJECT;
    return c.aud === P && c.iss === 'https://securetoken.google.com/' + P && c.exp > now && c.iat <= now + 60 && c.auth_time <= now + 60 && typeof c.sub === 'string' && c.sub
      && String(c.email || '').toLowerCase() === String(env.ADMIN_EMAIL).toLowerCase() && c.firebase && c.firebase.sign_in_provider === 'password';
  } catch (e) { return false; }
}

const idOf = async ep => 's:' + b64u(await crypto.subtle.digest('SHA-256', enc.encode(ep))).slice(0, 32);
// v68: الجوال الواحد قد يدخل منه أكثر من شخص: نحفظ آخر ٦ أفراد (pids) والأحدث أولاً، والتنبيه الموجّه لأي واحد منهم يوصل
const pidsOf = mm => { const a = mm && Array.isArray(mm.pids) ? mm.pids : (mm && mm.pid ? [mm.pid] : []); return a.map(x => pidOk(x)).filter(Boolean); };
const pidOk = p => p == null ? null : /^n?[0-9]{1,20}$/.test(String(p)) ? String(p) : null;
function goodSub(s) {
  return s && typeof s.endpoint === 'string' && s.endpoint.length < 1024 && /^https:\/\//.test(s.endpoint) && s.keys && typeof s.keys.p256dh === 'string' && typeof s.keys.auth === 'string'
    && s.keys.p256dh.length < 120 && s.keys.auth.length < 40 && ub64(s.keys.p256dh).length === 65 && ub64(s.keys.auth).length === 16;
}
const msgOf = (o, tag) => ({ title: clip(o.title, 60) || 'منصة أسرة الجنيدلي', body: clip(o.body, 160), url: (/^[#./a-z0-9_?=&-]*$/i.test(o.url || '') ? String(o.url || './').slice(0, 120) : './') || './', tag, icon: ICON });

/* ---------- v60: تقرير المشاكل التقنية (مجهول) ----------
   الجهاز يرسل دفعة: {items:[{fp,t,msg,where,ver,n}], fam}. ما نخزن IP ولا اسم ولا رقم: عدد الأجهزة من هاش مملّح يتغيّر كل يوم.
   التخزين مجمّع بالبصمة في مفتاح واحد e:<fp> وينتهي تلقائياً بعد 30 يوم من آخر ظهور. حد يومي للكتابة عشان حصة KV */
const ERR_TTL = 30 * 86400, ERR_DAY_MAX = 400, ERR_KEYS_MAX = 300;
const dayOf = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
const scrub = (s, n) => clip(s, 400).replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '<email>').replace(/[0-9٠-٩۰-۹]+/g, '#').slice(0, n);
async function errPost(req, env, b, ip) {
  if (limited('e' + ip, 6, 600e3) || limited('eall', 120, 600e3)) return { ok: true, rate: true };
  const items = Array.isArray(b.items) ? b.items.slice(0, 8) : [];
  if (!items.length) return { ok: true, n: 0 };
  const day = dayOf(), ck = 'ec:' + day, used = +(await env.SUBS.get(ck)) || 0;
  if (used >= ERR_DAY_MAX) return { ok: true, cap: true };
  const fam = /^[A-Za-z]{2,10}·[A-Za-z]{2,12}$/.test(b.fam || '') ? b.fam : 'Other·Other';
  // بصمة الجهاز لليوم: هاش (ملح سري + اليوم + IP + المتصفح)، ما ينحفظ منه إلا 8 حروف وما يرجع للـ IP
  const dv = b64u(await crypto.subtle.digest('SHA-256', enc.encode((env.FANOUT_KEY || 'salt') + '|' + day + '|' + ip + '|' + (req.headers.get('User-Agent') || '')))).slice(0, 8);
  let w = 0, fresh = false;
  for (const it of items) {
    if (!it || !/^[a-z0-9]{6,16}$/.test(it.fp || '')) continue;
    // v68: ضجيج ما هو من المنصة (متصفحات التطبيقات المدمجة وجسورها، وخط Google): ما ينسجّل أصلاً
    if (/^Script error\.?$|ethereum|SCDynimacBridge|webkit\.messageHandlers|__gCrWeb|zaloJSV2|instantSearchSDKJSBridge/.test(String(it.msg || '')) || (/^(res|img)$/.test(it.t || '') && /^css/.test(String(it.where || '')))) continue;
    if (used + w >= ERR_DAY_MAX) break;
    const k = 'e:' + it.fp, now = Date.now(), n = Math.max(1, Math.min(50, it.n | 0));
    // «جديد» = بصمة ما شفناها أبداً خلال سنة (fs:<fp> يبقى 365 يوماً)، فالخلل القديم اللي رجع بعد ما انتهى سجله ما يرسل تنبيه
    const o0 = await env.SUBS.get(k, 'json'); if (!o0 && !(await env.SUBS.get('fs:' + it.fp))) { fresh = true; await env.SUBS.put('fs:' + it.fp, '1', { expirationTtl: 365 * 86400 }); }
    if (o0 && !o0.fsk) { o0.fsk = 1; await env.SUBS.put('fs:' + it.fp, '1', { expirationTtl: 365 * 86400 }); }   // البصمات المسجّلة قبل v62 تنعلّم «معروفة» مرة وحدة
    const o = o0 || { fp: it.fp, t: '', msg: '', where: '', first: now, last: now, n: 0, vers: {}, fam: {}, days: {} };
    o.t = /^[a-z]{2,10}$/.test(it.t || '') ? it.t : 'js'; o.msg = scrub(it.msg, 160); o.where = scrub(it.where, 80);
    if (/^[a-z]{1,12}$/.test(it.pg || '')) o.pg = it.pg;
    o.last = now; o.n += n;
    const ver = /^[0-9]{1,4}$/.test(String(it.ver || '')) ? String(it.ver) : '?'; o.vers[ver] = (o.vers[ver] || 0) + n;
    o.fam[fam] = (o.fam[fam] || 0) + n;
    const d = o.days[day] || { n: 0, d: [] }; d.n += n; if (!d.d.includes(dv) && d.d.length < 60) d.d.push(dv); o.days[day] = d;
    Object.keys(o.days).sort().slice(0, -30).forEach(x => delete o.days[x]);
    if (Object.keys(o.vers).length > 12) Object.keys(o.vers).sort((a, c) => o.vers[a] - o.vers[c]).slice(0, -12).forEach(x => delete o.vers[x]);
    if (Object.keys(o.fam).length > 12) Object.keys(o.fam).sort((a, c) => o.fam[a] - o.fam[c]).slice(0, -12).forEach(x => delete o.fam[x]);
    await env.SUBS.put(k, JSON.stringify(o), { expirationTtl: ERR_TTL, metadata: { last: now } }); w++;
  }
  if (w) await env.SUBS.put(ck, String(used + w), { expirationTtl: 2 * 86400 });
  return { ok: true, n: w, fresh };
}
async function errList(env) {
  const keys = []; let cursor;
  do { const l = await env.SUBS.list({ prefix: 'e:', cursor }); keys.push(...l.keys); cursor = l.list_complete ? null : l.cursor; } while (cursor && keys.length < 1000);
  keys.sort((a, c) => ((c.metadata || {}).last || 0) - ((a.metadata || {}).last || 0));
  const out = (await Promise.all(keys.slice(0, ERR_KEYS_MAX).map(k => env.SUBS.get(k.name, 'json')))).filter(Boolean)
    .map(o => ({ ...o, dev: Object.values(o.days || {}).reduce((a, d) => a + (d.d || []).length, 0), days: Object.fromEntries(Object.entries(o.days || {}).map(([k, d]) => [k, { n: d.n, dv: (d.d || []).length }])) }));
  return { ok: true, now: Date.now(), items: out };
}

/* ---------- v61: إعدادات الإشعارات وسجلها (من تبويب «الإشعارات» في لوحة المشرف) ----------
   cfg:push = {on:{news,moment,event,decision,inbox}, hour, when}. الافتراضي: الكل شغّال، 05:00 UTC، قبلها بيوم ويومها.
   lg:<ترتيب عكسي> = سجل كل إرسال للأسرة في metadata (عشان القائمة تجيبه بدون قراءات إضافية)، ينتهي بعد 30 يوم */
// v62: مفاتيح تنبيهات المشرف: req (طلب عام)، birth، evreq (طلب مناسبة)، card، photo، sug، health، digest (الملخص اليومي، مطفأ افتراضياً)
const PK = ['news', 'moment', 'event', 'decision', 'inbox', 'req', 'birth', 'evreq', 'card', 'photo', 'sug', 'health', 'digest', 'act'], PK_OFF = ['digest'], HOURS = [5, 9, 13], WHEN = ['t', 'd', 'b'], LOG_TTL = 30 * 86400;
async function pcfg(env) {
  let c = null; try { c = await env.SUBS.get('cfg:push', 'json'); } catch (e) { }
  c = c && typeof c === 'object' ? c : {}; const on = {};
  PK.forEach(k => { on[k] = c.on && typeof c.on[k] === 'boolean' ? c.on[k] : !PK_OFF.includes(k); });
  return { on, hour: HOURS.includes(c.hour) ? c.hour : 5, when: WHEN.includes(c.when) ? c.when : 'b' };
}
async function pcfgSet(env, b) {
  const c = await pcfg(env), on = {};
  PK.forEach(k => { on[k] = b && b.on && typeof b.on[k] === 'boolean' ? b.on[k] : c.on[k]; });
  const n = { on, hour: HOURS.includes(b && b.hour) ? b.hour : c.hour, when: WHEN.includes(b && b.when) ? b.when : c.when };
  await env.SUBS.put('cfg:push', JSON.stringify(n)); return n;
}
async function logPush(env, src, title, r, total) {
  const at = Date.now();
  // عدّاد يومي دائم (بلا انتهاء) لعدد دفعات الإرسال: التقارير الأقدم من ٣٠ يوماً تعتمد عليه
  try { const dk = 'ld:' + Math.floor((at + 3 * 3600e3) / 864e5), o = await env.SUBS.getWithMetadata(dk), m = (o && o.metadata) || {}; await env.SUBS.put(dk, '1', { metadata: { n: (m.n | 0) + 1, ok: (m.ok | 0) + (r.ok | 0), f: m.f || at } }); } catch (e) { }
  try { await env.SUBS.put('lg:' + (9e15 - at).toString(36) + Math.random().toString(36).slice(2, 5), '1', { expirationTtl: LOG_TTL, metadata: { s: src, t: clip(title, 70), ok: r.ok | 0, n: total | 0, g: r.gone | 0, e: r.err | 0, at } }); } catch (e) { }
}
async function pushStats(env) {
  const keys = []; let cursor;
  do { const l = await env.SUBS.list({ prefix: 's:', cursor }); keys.push(...l.keys); cursor = l.list_complete ? null : l.cursor; } while (cursor);
  const wk = Date.now() - 7 * 864e5; let fresh = 0, adm = 0; const old = [];
  for (const k of keys) { const m = k.metadata || {}; if (m.admin === true) adm++; if (typeof m.at === 'number') { if (m.at > wk) fresh++; } else old.push(k.name); }
  // اشتراكات v60 ما فيها at في metadata: نقرأ قيمتها (عددها محدود ويقل مع كل تحديث للاشتراك)
  const vs = await Promise.all(old.slice(0, 300).map(k => env.SUBS.get(k, 'json').catch(() => null)));
  vs.forEach(v => { if (v && v.at > wk) fresh++; });
  const lg = await env.SUBS.list({ prefix: 'lg:', limit: 200 });
  const log = lg.keys.map(k => k.metadata).filter(m => m && m.at > Date.now() - LOG_TTL * 1000);
  // v62: الأجهزة «النشطة» = ظهر جهازها خلال 30 يوم (نبضة /hello) أو اشتركت خلال 30 يوم؛ الباقي ما يُحسب
  const good = keys.filter(k => !((k.metadata || {}).bad > 0)), active = good.length;   // v69: جهاز مفعّل = اشتراك سليم؛ ينزل بعد أول إرسال يفشل له
  const ld = {}; let ldFrom = 0; try { let c2; do { const l = await env.SUBS.list({ prefix: 'ld:', cursor: c2 }); l.keys.forEach(k => { const m = k.metadata || {}; ld[k.name.slice(3)] = m.n | 0; if (m.f && (!ldFrom || m.f < ldFrom)) ldFrom = m.f; }); c2 = l.list_complete ? null : l.cursor; } while (c2); } catch (e) { }
  return { ok: true, now: Date.now(), devices: active, bad: keys.length - good.length, all: keys.length, admins: adm, fresh, last: log[0] || null, log, ld, ldFrom, cfg: await pcfg(env) };
}

/* ---------- v60: تذكير المناسبات (Cron 05/09/13 UTC، ويرسل بس في الساعة اللي اختارها المشرف) ---------- */
const FS = env => 'https://firestore.googleapis.com/v1/projects/' + env.FB_PROJECT + '/databases/(default)/documents/jnd/';
async function fsRead(env, k) {
  const g = async n => { const r = await fetch(FS(env) + encodeURIComponent(n)); if (r.status === 404) return null; if (!r.ok) throw new Error('fs ' + r.status); return r.json(); };
  const j = await g(k); if (!j || !j.fields || !j.fields.v) return null;
  let v = j.fields.v.stringValue || ''; const n = j.fields.n ? +j.fields.n.integerValue : 1;
  for (let i = 1; i < n; i++) { const x = await g(k + '~' + i); if (!x) throw new Error('chunk'); v += x.fields.v.stringValue; }
  return JSON.parse(v);
}
const AR = s => String(s).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
function timeAr(t) {
  const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); if (!m) return '';
  let h = +m[1]; const mm = m[2], p = h < 5 ? 'فجراً' : h < 12 ? 'صباحاً' : h < 15 ? 'ظهراً' : h < 18 ? 'عصراً' : 'مساءً';
  h = h % 12 || 12; return AR(h + (mm !== '00' ? ':' + mm : '')) + ' ' + p;
}
/* v63b: المؤكدون حضورهم يوصلهم تذكير مخصص، والتذكير العام للبقية (بدون تكرار).
   مفتاح واحد لكل مناسبة rsv:<ev> = {pid: 'm'|'f'}، كتابة فقط إذا تغيّر شي، ويُحذف تلقائياً بعد المناسبة بثلاثة أيام */
const EV_ID = /^[\w:.\-]{1,60}$/, RSV_MAX = 400;
async function rsvPost(env, b) {
  const ev = typeof b.ev === 'string' && EV_ID.test(b.ev) ? b.ev : null, pid = pidOk(b.pid), st = b.st === 'y' ? 'y' : b.st === 'n' ? 'n' : null, g = b.g === 'f' ? 'f' : 'm';
  const d = typeof b.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.d) ? Date.parse(b.d + 'T00:00:00Z') : NaN;
  if (!ev || !pid || !st || !(d > 0)) return { error: 'bad' };
  const exp = Math.floor(d / 1000) + 3 * 86400, nowS = Math.floor(Date.now() / 1000);
  if (exp < nowS + 60 || exp > nowS + 400 * 86400) return { error: 'date' };
  const k = 'rsv:' + ev, m = await env.SUBS.get(k, 'json').catch(() => null) || {}, cur = m[pid] || null;
  if (st === 'n') { if (!cur) return { ok: true, n: 0 }; delete m[pid]; }
  else { if (cur === g) return { ok: true, n: 0 }; if (!cur && Object.keys(m).length >= RSV_MAX) return { ok: true, full: true }; m[pid] = g; }
  if (!Object.keys(m).length) await env.SUBS.delete(k); else await env.SUBS.put(k, JSON.stringify(m), { expiration: exp });
  return { ok: true, n: 1 };
}
async function remind(env, at) {
  const c = await pcfg(env), t0 = at || Date.now();
  if (!c.on.event) return { ok: true, n: 0, why: 'off' };
  if (new Date(t0).getUTCHours() !== c.hour) return { ok: true, n: 0, why: 'hour' };
  const now = t0 + 3 * 3600e3, today = c.when === 't' ? '-' : dayOf(now), tom = c.when === 'd' ? '-' : dayOf(now + 86400e3);
  const evs = await fsRead(env, 'jnd-events-all'); if (!Array.isArray(evs)) return { ok: true, n: 0, why: 'no events' };
  const due = evs.filter(e => e && e.id && (e.date === today || e.date === tom) && !e.cancelled && !e.hidden);
  if (!due.length) return { ok: true, n: 0 };
  let rows = null;
  const title = async e => {
    if (e.title) return clip(e.title, 70);
    if (e.person_id != null) {
      if (!rows) { try { rows = await fsRead(env, 'jnd-rows'); } catch (x) { rows = []; } if (!Array.isArray(rows)) rows = []; }
      const p = rows.find(r => String(r.id) === String(e.person_id)), f = p && rows.find(r => String(r.id) === String(p.father_id));
      if (p) return clip((e.person_role || 'العريس') === 'العريس' ? `زواج ${p.name}${f ? ' بن ' + f.name : ''}` : `زواج كريمة ${p.name}${f ? ' بن ' + f.name : ''}`, 70);
    }
    return 'مناسبة للأسرة';
  };
  let ids = null, sent = 0;
  for (const e of due.slice(0, 6)) {
    const w = e.date === today ? 'd' : 't', mk = 'rm:' + clip(e.id, 40) + ':' + e.date + ':' + w;
    if (await env.SUBS.get(mk)) continue;
    await env.SUBS.put(mk, '1', { expirationTtl: 4 * 86400 });
    const t = await title(e), tm = timeAr(e.time);
    const msg = msgOf({ title: (w === 'd' ? 'اليوم: ' : 'غداً: ') + t, body: [w === 'd' && tm ? 'الساعة ' + tm : (tm ? 'غداً الساعة ' + tm : ''), e.venue ? clip(e.venue, 50) : ''].filter(Boolean).join(' · ') || 'لا تفوّتها', url: './#events' }, 'jnd-ev-' + clip(e.id, 20).replace(/[^A-Za-z0-9_-]/g, '') + '-' + w);
    if (!ids) { ids = []; let cursor; do { const l = await env.SUBS.list({ prefix: 's:', cursor }); for (const x of l.keys) ids.push([x.name, pidsOf(x.metadata)]); cursor = l.list_complete ? null : l.cursor; } while (cursor); }
    let ids2 = ids;
    if (e.au != null && e.au !== '') {   // v68: مناسبة خاصة: التذكير لذرية الجد بس
      if (!rows) { try { rows = await fsRead(env, 'jnd-rows'); } catch (x) { rows = []; } if (!Array.isArray(rows)) rows = []; }
      const ok = new Set([String(e.au)]); for (let g = 0, add = 1; add && g < 25; g++) { add = 0; for (const r of rows) if (r && r.father_id != null && ok.has(String(r.father_id)) && !ok.has(String(r.id))) { ok.add(String(r.id)); add = 1; } }
      ids2 = ids.filter(([, ps]) => (Array.isArray(ps) ? ps : [ps]).some(q => q && ok.has(String(q).replace(/^p/, ''))));
      if (!ids2.length) continue;
    }
    const R = (EV_ID.test(String(e.id)) && await env.SUBS.get('rsv:' + e.id, 'json').catch(() => null)) || {};
    const gen = [], cm = [], cf = []; for (const [id, ps] of ids2) { const p = (Array.isArray(ps) ? ps : [ps]).find(q => q && R[q]); (p ? (R[p] === 'f' ? cf : cm) : gen).push(id); }
    const r = await deliver(env, gen, msg); await logPush(env, 'rem', msg.title, r, gen.length); sent++;
    for (const [L, f] of [[cm, 0], [cf, 1]]) { if (!L.length) continue;
      const ms = msgOf({ title: msg.title, body: (f ? 'أكّدتِ حضورك، ننتظركِ' : 'أكّدت حضورك، ننتظرك') + (tm ? ' الساعة ' + tm : '') + (e.venue ? ' · ' + clip(e.venue, 50) : ''), url: './#events' }, msg.tag);
      const r2 = await deliver(env, L, ms); await logPush(env, 'rem', 'للمؤكدين: ' + msg.title, r2, L.length); }
  }
  return { ok: true, n: sent };
}

/* v64: «الجديد في منصتك»: ثلاث نسخ (m رجال، f نساء، a للأجهزة بلا اسم معروف). الجنس من الشجرة (jnd-rows) بقراءة وحدة لكل إرسال.
   النسخة الفاضية (null) ما ترسل. to: 'me' = أجهزة المشرف بس */
async function wnNotify(env, b) {
  const go = b.go === 'qr' ? 'qr' : 'wn', tag = 'jnd-' + go + '-' + String(b.v || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 16), M = {};   // v69: go = وجهة النقر (wn البطاقة، qr شاشة الباركود)
  for (const k of ['m', 'f', 'a']) { const o = b[k]; M[k] = o && typeof o === 'object' && o.title ? msgOf({ title: o.title, body: o.body, url: './#' + go }, tag) : null; }
  if (!M.m && !M.f && !M.a) return { error: 'empty' };
  const test = b.to === 'me'; if (!test && b.to !== 'all') return { error: 'to' };
  if (!test && (await pcfg(env)).on.wn === false) return { ok: true, sent: 0, off: true };
  let rows = []; try { rows = await fsRead(env, 'jnd-rows'); } catch (x) { rows = []; } if (!Array.isArray(rows)) rows = [];
  const G = new Map(); for (const r of rows) if (r && r.id != null) G.set(String(r.id), r.gender === 'female' ? 'f' : 'm');
  const L = { m: [], f: [], a: [] }; let cursor;
  do { const l = await env.SUBS.list({ prefix: 's:', cursor }); for (const x of l.keys) { const mm = x.metadata || {}; if (test && mm.admin !== true) continue; const gs = new Set(pidsOf(mm).map(q => G.get(q)).filter(Boolean)), g = gs.size === 1 ? [...gs][0] : null; L[g || 'a'].push(x.name); } cursor = l.list_complete ? null : l.cursor; } while (cursor);
  const out = { total: 0 }; let okN = 0, gone = 0, err = 0;
  for (const k of ['m', 'f', 'a']) { if (!M[k] || !L[k].length) continue; out.total += L[k].length; const r = await deliver(env, L[k], M[k]); okN += r.ok; gone += r.gone; err += r.err;
    if (!test) await logPush(env, 'me', (go === 'qr' ? 'باركودك الخاص' : 'الجديد في المنصة') + ' (' + { m: 'رجال', f: 'نساء', a: 'الكل' }[k] + ')', r, L[k].length); }
  return { ok: okN, total: out.total, gone, err, test, n: { m: L.m.length, f: L.f.length, a: L.a.length } };
}
// v62: أنواع طلبات الزوار (نص ثابت، ما فيه شي من الزائر): [مفتاح الإعداد، العنوان، النص]
const VT = { req: ['req', 'وصل طلب جديد', 'فيه طلب جديد بانتظار قرارك في لوحة المشرف'], birth: ['birth', 'طلب تاريخ ميلاد', 'فيه تاريخ ميلاد جديد بانتظار اعتمادك'],
  event: ['evreq', 'طلب مناسبة جديد', 'فيه مناسبة جديدة بانتظار قرارك قبل النشر'], card: ['card', 'طلب نشر بطاقة', 'فيه بطاقة تهنئة بانتظار موافقتك على النشر'],
  photo: ['photo', 'طلب صورة شخصية', 'فيه صورة شخصية جديدة بانتظار مراجعتك'], add: ['req', 'طلب إضافة اسم', 'فيه طلب إضافة اسم للشجرة بانتظار قرارك'] };

/* ---------- v62: نبضة /hello والإحصائيات (KV بدون عدّادات مشتركة) ----------
   كل جهاز له مفتاح واحد dv:<dev> قيمته «1» وكل بياناته في metadata: {p: رقم الفرد، f: أول ظهور، l: آخر ظهور، sa: مثبّت، pu: حالة الإذن، s: اشتراكه، h: خريطة أيام}.
   h = خريطة بت لآخر 400 يوم (البت 0 = يوم آخر ظهور)، فالزيارات اليومية والأسبوعية والشهرية والسنوية تنحسب من القائمة بدون أي عدّاد مشترك،
   وكل جهاز يكتب مفتاحه هو بس (مرة في اليوم كحد أعلى)، فما فيه سباق كتابة يضيّع رقم. ما فيه أسماء ولا IP.
   المفتاح ينتهي تلقائياً بعد 60 يوماً من آخر ظهور (حذف)، ومن غاب 30 يوماً ما يُحسب «نشطاً». */
const HB = 400, HBY = 50, DAY = 864e5, RYD = 3 * 3600e3, DV_TTL = 10 * 365 * 86400, ACT = 30, PU = { granted: 'g', on: 'g', denied: 'd', default: 'f', off: 'f', na: 'n', no: 'n', ios: 'n' };   // يقبل قيم Notification.permission وقيم JNDPush.status()
const dayN = t => Math.floor((t + RYD) / DAY);
function bmShift(b64, k) {
  const o = new Uint8Array(HBY); if (!b64 || k >= HB) return o; let a; try { a = ub64(b64); } catch (e) { return o; }
  for (let i = 0; i + k < HB; i++) if (i >> 3 < a.length && a[i >> 3] >> (i & 7) & 1) { const j = i + k; o[j >> 3] |= 1 << (j & 7); }
  return o;
}
const bmHas = (a, i) => i >= 0 && i < HB && (a[i >> 3] >> (i & 7) & 1) === 1;
async function hello(env, b) {
  const dev = typeof b.dev === 'string' && /^[a-z0-9]{6,40}$/i.test(b.dev) ? b.dev : null; if (!dev) return { error: 'dev' };
  const now = Date.now(), td = dayN(now), k = 'dv:' + dev, pid = pidOk(b.pid), sa = b.sa ? 1 : 0, pu = PU[b.push] || 'n';
  const s = typeof b.ep === 'string' && b.ep.length < 1024 && /^https:\/\//.test(b.ep) ? (await idOf(b.ep)).slice(2) : '';
  // v68: اشتراك الإشعارات اللي ما انربط بشخص: نربطه لما جهازه يفتح المنصة وهو معروف باسم صاحبه (يصحّح عدّ الأشخاص)
  if (pid && s) { try { const sid = 's:' + s, sv = await env.SUBS.get(sid, 'json'); if (sv && sv.sub && !pidsOf(sv).includes(pid)) { const pids = [...new Set([pid, ...pidsOf(sv)])].slice(0, 12), np = sv.pid || pid;
    await env.SUBS.put(sid, JSON.stringify({ ...sv, pid: np, pids }), { metadata: { pid: np, pids, admin: !!sv.admin, at: sv.at, sa: sv.sa } }); } } catch (e) { } }
  const cur = await env.SUBS.getWithMetadata(k), m = cur && cur.metadata || null;
  const ld = m && typeof m.l === 'number' ? dayN(m.l) : null;
  if (m && ld === td && m.p === pid && m.sa === sa && m.pu === pu && (m.s || '') === s) return { ok: true, same: true };
  const h = bmShift(m && m.h, ld == null ? HB : Math.max(0, td - ld)); h[0] |= 1;
  const md = { p: pid, f: m && typeof m.f === 'number' ? m.f : now, l: now, sa, pu, s, h: b64u(h) };
  await env.SUBS.put(k, '1', { expirationTtl: DV_TTL, metadata: md });
  if (!await env.SUBS.get('cfg:hello0')) await env.SUBS.put('cfg:hello0', String(now));
  return { ok: true };
}
async function devList(env) {
  const out = []; let cursor, n = 0;
  do { const l = await env.SUBS.list({ prefix: 'dv:', cursor }); for (const x of l.keys) if (x.metadata && typeof x.metadata.l === 'number') out.push(x.metadata); cursor = l.list_complete ? null : l.cursor; } while (cursor && ++n < 50);
  return out;
}
// للمشرف: الأشخاص (بالرقم فقط) والزيارات بالأيام والفترات والأجهزة. الأسماء تنربط في جهاز المشرف
let ST = null;
let PULSE = null;
async function stats(env) {
  if (ST && Date.now() - ST.at < 20e3) return ST.v;
  const now = Date.now(), td = dayN(now), D = await devList(env), daily = new Array(HB).fill(0), P = {}, linkS = new Set();
  const win = [[0, 1], [1, 2], [0, 7], [7, 14], [0, 30], [30, 60], [0, 365]], uq = win.map(() => 0);
  // الاشتراكات الموجودة (المحذوف منها 404/410 = حُذف التطبيق أو أُلغي الإذن)
  const SK = new Map(); { let cursor, n = 0; do { const l = await env.SUBS.list({ prefix: 's:', cursor }); for (const x of l.keys) SK.set(x.name, x.metadata || {}); cursor = l.list_complete ? null : l.cursor; } while (cursor && ++n < 50); }
  let act = 0, act30 = 0, sa = 0, pu = 0;
  // v69: «فعّل» و«ثبّت» و«فعّل التنبيهات» تبقى محسوبة للشخص دائماً، ولا تسقط بمرور الأيام؛ التنبيهات فقط تُلغى إذا انحذف اشتراك الجهاز (إلغاء الإذن أو حذف التطبيق)
  for (const m of D) {
    const off = td - dayN(m.l), h = bmShift(m.h, 0), live = off < ACT;
    for (let i = 0; i < HB - off; i++) if (bmHas(h, i)) daily[i + off]++;
    win.forEach(([a, z], j) => { for (let d = Math.max(a, off); d < z && d - off < HB; d++) if (bmHas(h, d - off)) { uq[j]++; break; } });
    const gone = m.pu === 'g' && !!m.s && !SK.has('s:' + m.s), msa = m.sa, mpu = m.pu === 'g' && !gone;   // اشتراك محذوف = ألغى التنبيهات (أو حذف التطبيق): تسقط «التنبيهات» فقط، و«التثبيت» يبقى لأن إلغاء التنبيهات لا يعني حذف التطبيق
    act++; if (live) act30++; if (msa) sa++; if (mpu) pu++;   // v69: الأجهزة المسجّلة مفتوحة بلا نافذة أيام (الجهاز يبقى محسوباً مهما غاب)، و«نشط ٣٠ يوماً» رقم منفصل للمعلومة فقط
    if (mpu && m.s && m.p) linkS.add('s:' + m.s);
    if (m.p) { const o = P[m.p] || (P[m.p] = { p: m.p, f: m.f, l: m.l, d: 0, sa: 0, pu: 0, v: [0, 0, 0] }); o.d++;
      { const pb = o.bm || (o.bm = new Uint8Array(HB >> 3)); for (let i = 0; i < HB - off; i++) if (bmHas(h, i)) { const d2 = i + off; pb[d2 >> 3] |= 1 << (d2 & 7); } }   // أيام الزيارة لكل شخص (منذ كم يوم) لحساب أي نافذة
      [30, 90, 365].forEach((w, j) => { for (let d = off; d < w && d - off < HB; d++) if (bmHas(h, d - off)) o.v[j]++; }); o.f = Math.min(o.f, m.f); o.l = Math.max(o.l, m.l); if (msa) o.sa = 1; if (mpu) o.pu = 1; }
  }
  // اشتراكات الإشعارات: كل اشتراك سليم (ما فشل إرساله) يحسب لصاحبه دائماً
  let subs = 0, subsLive = 0, unk = 0;
  for (const [name, mm] of SK) { subs++; if ((mm.bad | 0) > 0) continue; subsLive++; if (!pidsOf(mm).length && !linkS.has(name)) unk++;
    for (const q of pidsOf(mm)) { const o = P[q] || (P[q] = { p: q, f: mm.at || now, l: mm.at || now, d: 0, sa: 0, pu: 0, v: [0, 0, 0] }); o.pu = 1; if (mm.sa === true) o.sa = 1; } }
  // أرشيف دائم لإجمالي كل يوم مضى (بلا انتهاء): التقارير الأقدم من ٤٠٠ يوم تقرأ منه. نكتب ٢٠ يوماً ناقصاً كحد أقصى في كل مرة (حد طلبات الـWorker)
  const vd = {}; try { let c3; do { const l = await env.SUBS.list({ prefix: 'vd:', cursor: c3 }); l.keys.forEach(k => { vd[k.name.slice(3)] = (k.metadata || {}).n | 0; }); c3 = l.list_complete ? null : l.cursor; } while (c3);
    let w = 0; for (let i = HB - 1; i >= 1 && w < 20; i--) { const dk = td - i; if (vd[dk] == null && daily[i] > 0) { await env.SUBS.put('vd:' + dk, '1', { metadata: { n: daily[i] } }); vd[dk] = daily[i]; w++; } } } catch (e) { }
  const v = { ok: true, now, today: td, act, act30, sa, pu: Math.max(pu, subsLive), dev: D.length, subs, subsLive, unk, people: Object.values(P).map(o => { if (o.bm) { o.b = b64u(o.bm); delete o.bm; } return o; }), daily: daily.slice(0, 400), vd, uq: { d: [uq[0], uq[1]], w: [uq[2], uq[3]], m: [uq[4], uq[5]], y: [uq[6], null] }, since: +(await env.SUBS.get('cfg:hello0')) || 0 };
  ST = { at: Date.now(), v }; return v;
}
// Cron: حذف اشتراكات الإشعارات الميتة (ما ظهر جهازها 60 يوم). مهلة 60 يوم من تشغيل /hello عشان الاشتراكات القديمة ما تنحذف قبل ما ترسل أجهزتها نبضة
async function prune(env) {
  return { ok: true, n: 0, why: 'kept' };   // v69: ما نحذف اشتراكاً سليماً بسبب طول الغياب؛ الميت ينحذف وقت الإرسال (404/410) ويتتبّعه health
  const h0 = +(await env.SUBS.get('cfg:hello0')) || 0, now = Date.now(); if (!h0 || now - h0 < 60 * DAY) return { ok: true, n: 0, why: 'grace' };
  const DL = await devList(env), live = new Set(DL.filter(m => m.s).map(m => 's:' + m.s)), lp = new Set(DL.filter(m => m.p && m.pu === 'g').map(m => m.p)); let n = 0, cursor, pg = 0;
  do { const l = await env.SUBS.list({ prefix: 's:', cursor });
    for (const x of l.keys) { const mm = x.metadata || {}; if (live.has(x.name) || pidsOf(mm).some(q => lp.has(q)) || (typeof mm.at === 'number' && now - mm.at < 60 * DAY) || mm.admin === true) continue; if (n < 200) { await env.SUBS.delete(x.name); n++; } }
    cursor = l.list_complete ? null : l.cursor; } while (cursor && ++pg < 20);
  return { ok: true, n };
}
// تنبيه للمشرفين بنص ثابت. once = مفتاح «مرة في اليوم»
async function toAdmins(env, title, body, tag, once) {
  if (once) { if (await env.SUBS.get(once)) return { ok: true, dup: true }; await env.SUBS.put(once, '1', { expirationTtl: 2 * 86400 }); }
  const ids = await listIds(env, m => m.admin === true); return deliver(env, ids, msgOf({ title, body, url: './#admin' }, tag));
}
// v62e: تنبيه «تفعيل جديد». الاسم: حروف عربية ومسافات فقط، ٦٠ حرفاً. مرة لكل جهاز، وحد عام، وأكثر من ٥ في الساعة تنجمع في تنبيه واحد
const actName = s => clip(String(s == null ? '' : s).replace(/[^\u0621-\u063A\u0641-\u064A\u0671-\u06D3\s]/g, '').replace(/\s+/g, ' '), 60);
const arD = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
async function actNotify(env, id, a, ip) {
  if (!(await pcfg(env)).on.act) return { ok: true, off: true };
  if (await env.SUBS.get('ac:' + id)) return { ok: true, dup: true }; await env.SUBS.put('ac:' + id, '1', { expirationTtl: 90 * 86400 });
  if (limited('a' + ip, 3, 3600e3) || limited('aall', 60, 3600e3) || await kvLimited(env, 'rl:act', 60)) return { ok: true, rate: true };
  const nm = actName(a.nm), f = a.f === true, sa = a.sa === true; if (nm.split(' ').length < 2) return { ok: true, bad: true };
  const t = Date.now(), hk = 'ac:h:' + Math.floor(t / 3600e3), dk = 'ac:d:' + dayOf();
  const h = (+(await env.SUBS.get(hk)) || 0) + 1, d = (+(await env.SUBS.get(dk)) || 0) + 1;
  await env.SUBS.put(hk, String(h), { expirationTtl: 7200 }); await env.SUBS.put(dk, String(d), { expirationTtl: 2 * 86400 });
  const body = h > 5 ? arD(d) + (d <= 10 ? ' أفراد' : ' فرداً') + ' فعّلوا التنبيهات اليوم'
    : nm + (sa ? (f ? ' ثبّتت التطبيق وفعّلت التنبيهات' : ' ثبّت التطبيق وفعّل التنبيهات') : (f ? ' فعّلت التنبيهات' : ' فعّل التنبيهات'));
  const ids = await listIds(env, m => m.admin === true);
  return deliver(env, ids, msgOf({ title: 'تفعيل جديد', body, url: './#admin-act' }, h > 5 ? 'jnd-admin-act' : 'jnd-admin-act-' + t));
}
// الملخص اليومي (اختياري، مطفأ افتراضياً): «انضم اليوم N، وفعّل التنبيهات M»
async function digest(env, at) {
  const c = await pcfg(env); if (!c.on.digest) return { ok: true, why: 'off' };
  const t = at || Date.now(), td = dayN(t), D = await devList(env), joined = new Set(), first = {};
  D.forEach(m => { if (m.p) first[m.p] = Math.min(first[m.p] || Infinity, m.f); });
  Object.keys(first).forEach(p => { if (dayN(first[p]) === td) joined.add(p); });
  let subs = 0, cursor, n = 0;
  do { const l = await env.SUBS.list({ prefix: 's:', cursor }); for (const x of l.keys) { const mm = x.metadata || {}; if (typeof mm.at === 'number' && dayN(mm.at) === td && !mm.admin) subs++; } cursor = l.list_complete ? null : l.cursor; } while (cursor && ++n < 50);
  const vis = D.filter(m => dayN(m.l) === td).length;
  const j = joined.size, body = (j ? 'انضم اليوم ' + (j === 1 ? 'فرد واحد' : j === 2 ? 'فردان' : AR(j) + (j <= 10 ? ' أفراد' : ' فرداً')) : 'ما انضم أحد اليوم')
    + (subs ? '، وفعّل التنبيهات ' + (subs === 1 ? 'جهاز واحد' : subs === 2 ? 'جهازان' : AR(subs) + (subs <= 10 ? ' أجهزة' : ' جهازاً')) : '') + ' · زيارات اليوم ' + AR(vis);
  return toAdmins(env, 'ملخص اليوم في المنصة', body, 'jnd-admin-digest', 'dg:' + td);
}

const HL = { day: '' };   // حارس في ذاكرة النسخة فوق مفتاح hl:<اليوم>: تنبيه «صحة المنصة» مرة في اليوم كحد أعلى

/* ---------- v66: وسائط اللحظات في R2 (MEDIA)، وKV (SUBS، مفاتيح md:) احتياط للقراءة فقط للملفات القديمة ----------
   R2 md/<id>: الملف بجودته الأصلية، httpMetadata.contentType، customMetadata {exp}. الرفع تدفقي (بدون تحميل الملف كاملاً في الذاكرة).
   الحد: الملف 500MB، والمجموع 9GB. الرفع بطلب واحد حتى 95MB (حد جسم الطلب 100MB)، والأكبر مجزّأ (R2 multipart) بأجزاء ≤ 25MB:
     POST /m/<id>?mp=create  ← X-Size و X-Exp و Content-Type، يرجّع {u}؛  PUT /m/<id>?mp=part&u=..&n=1..40 ← {etag}؛
     POST /m/<id>?mp=done&u=..  ← {parts:[{n,etag}]}؛  DELETE /m/<id>?mp=abort&u=..
   (سابقاً: الملف 95MB (ضمن المجاني 10GB). الرفع والحذف للمشرف بتوكن Firebase، والقراءة عامة بالمعرّف مع Range.
   R2 ما فيه صلاحية تلقائية: الملفات المنتهية (exp + يوم) تنحذف مع حساب الاستخدام وفي الجدولة اليومية.
   pq:<pid> صورة شخصية بانتظار المراجعة (JPEG ≤ 80KB)، pp:<pid> المعتمدة، pp:idx فهرس {pid: نسخة}. */
const MD_ID = /^m[0-9a-z]{6,40}(-[0-9])?$/, MD_MAX = 500 * 1048576, MD_ONE = 95 * 1048576, MD_PART = 25 * 1048576, MD_PARTS = 40, MD_ALL = 9 * 1073741824, MD_CT = /^(image\/(jpeg|png|webp|gif|heic|heif)|video\/(mp4|webm|quicktime))$/;
const MD_H = { 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable', 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; media-src 'self'; img-src 'self'; sandbox" };
async function mdUsage(env, sweep = true) {
  const items = [], dead = [], now = Date.now(); let cursor, used = 0;
  if (env.MEDIA) do { const l = await env.MEDIA.list({ prefix: 'md/', cursor, include: ['customMetadata', 'httpMetadata'] });
    for (const o of l.objects) { const exp = +(o.customMetadata || {}).exp || 0; if (sweep && exp && exp + 86400e3 < now) { dead.push(o.key); continue; }
      used += o.size; items.push({ id: o.key.slice(3), sz: o.size, ct: (o.httpMetadata || {}).contentType || '', exp, r2: 1 }); }
    cursor = l.truncated ? l.cursor : null; } while (cursor);
  for (let i = 0; i < dead.length; i += 1000) await env.MEDIA.delete(dead.slice(i, i + 1000));
  cursor = undefined;
  do { const l = await env.SUBS.list({ prefix: 'md:', cursor }); for (const k of l.keys) { const m = k.metadata || {}; used += +m.sz || 0; items.push({ id: k.name.slice(3), sz: +m.sz || 0, ct: m.ct || '', exp: +m.exp || 0 }); } cursor = l.list_complete ? null : l.cursor; } while (cursor);
  return { ok: true, used, max: MD_ALL, fileMax: MD_MAX, items };
}
function mdRange(req, n) {
  const rg = /^bytes=(\d*)-(\d*)$/.exec((req.headers.get('Range') || '').trim()); if (!rg || !(rg[1] || rg[2])) return null;
  let a = rg[1] ? +rg[1] : n - +rg[2], b = rg[1] && rg[2] ? Math.min(+rg[2], n - 1) : n - 1; if (a < 0) a = 0;
  return a > b || a >= n ? 'bad' : { a, b };
}
async function mdGet(req, env, id) {
  const head = req.method === 'HEAD';
  if (env.MEDIA) {
    const h = await env.MEDIA.head('md/' + id);
    if (h) { const n = h.size, H = { ...MD_H, 'Content-Type': (h.httpMetadata || {}).contentType || 'application/octet-stream', ETag: h.httpEtag }, r = mdRange(req, n);
      if (r === 'bad') return new Response(null, { status: 416, headers: { ...H, 'Content-Range': 'bytes */' + n } });
      if (r) { const o = head ? null : await env.MEDIA.get('md/' + id, { range: { offset: r.a, length: r.b - r.a + 1 } }); if (!head && !o) return new Response('not found', { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
        return new Response(head ? null : o.body, { status: 206, headers: { ...H, 'Content-Range': `bytes ${r.a}-${r.b}/${n}`, 'Content-Length': String(r.b - r.a + 1) } }); }
      const o = head ? null : await env.MEDIA.get('md/' + id); if (!head && !o) return new Response('not found', { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
      return new Response(head ? null : o.body, { headers: { ...H, 'Content-Length': String(n) } }); }
  }
  const r = await env.SUBS.getWithMetadata('md:' + id, 'arrayBuffer'); if (!r || !r.value) return new Response('not found', { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
  const buf = r.value, m = r.metadata || {}, n = buf.byteLength, H = { ...MD_H, 'Content-Type': m.ct || 'application/octet-stream' }, rg = mdRange(req, n);
  if (rg === 'bad') return new Response(null, { status: 416, headers: { ...H, 'Content-Range': 'bytes */' + n } });
  if (rg) return new Response(head ? null : buf.slice(rg.a, rg.b + 1), { status: 206, headers: { ...H, 'Content-Range': `bytes ${rg.a}-${rg.b}/${n}`, 'Content-Length': String(rg.b - rg.a + 1) } });
  return new Response(head ? null : buf, { headers: { ...H, 'Content-Length': String(n) } });
}
async function mdPut(req, env, id) {
  if (!env.MEDIA) return json(req, { error: 'store' }, 503);
  const ct = String(req.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase(), len = +req.headers.get('Content-Length') || 0;
  if (!MD_CT.test(ct)) return json(req, { error: 'type' }, 415);
  if (!len) return json(req, { error: 'empty' }, 411);
  if (len > MD_ONE) return json(req, { error: 'big' }, 413);
  const exp = Math.floor(+req.headers.get('X-Exp') / 1000) || 0, now = Date.now() / 1000;
  if (!(exp > now + 60 && exp < now + 8 * 86400 + 600)) return json(req, { error: 'exp' }, 400);
  const u = await mdUsage(env); if (u.used + len > MD_ALL) return json(req, { error: 'full', used: u.used, max: MD_ALL }, 507);
  // تدفق مباشر من جسم الطلب إلى R2 (الطول معروف من Content-Length)
  const o = await env.MEDIA.put('md/' + id, req.body, { httpMetadata: { contentType: ct, cacheControl: 'public, max-age=31536000, immutable' }, customMetadata: { exp: String(exp * 1000) } });
  if (!o || o.size !== len) { await env.MEDIA.delete('md/' + id); return json(req, { error: 'short' }, 400); }
  await env.SUBS.delete('md:' + id).catch(() => null);
  return json(req, { ok: true, id, sz: o.size, used: u.used + o.size, max: MD_ALL });
}
async function mdMp(req, env, id, u) {
  if (!env.MEDIA) return json(req, { error: 'store' }, 503);
  const op = u.searchParams.get('mp'), up = String(u.searchParams.get('u') || ''), key = 'md/' + id;
  if (op === 'create' && req.method === 'POST') {
    const ct = String(req.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase(), sz = +req.headers.get('X-Size') || 0;
    if (!MD_CT.test(ct)) return json(req, { error: 'type' }, 415);
    if (!(sz > 0)) return json(req, { error: 'empty' }, 400);
    if (sz > MD_MAX) return json(req, { error: 'big' }, 413);
    const exp = Math.floor(+req.headers.get('X-Exp') / 1000) || 0, now = Date.now() / 1000;
    if (!(exp > now + 60 && exp < now + 8 * 86400 + 600)) return json(req, { error: 'exp' }, 400);
    const us = await mdUsage(env); if (us.used + sz > MD_ALL) return json(req, { error: 'full', used: us.used, max: MD_ALL }, 507);
    const m = await env.MEDIA.createMultipartUpload(key, { httpMetadata: { contentType: ct, cacheControl: 'public, max-age=31536000, immutable' }, customMetadata: { exp: String(exp * 1000), sz: String(sz) } });
    return json(req, { ok: true, u: m.uploadId, part: 20 * 1048576 });
  }
  if (!up || up.length > 1024) return json(req, { error: 'u' }, 400);
  const m = env.MEDIA.resumeMultipartUpload(key, up);
  try {
    if (op === 'part' && req.method === 'PUT') {
      const n = +u.searchParams.get('n'), len = +req.headers.get('Content-Length') || 0;
      if (!(Number.isInteger(n) && n >= 1 && n <= MD_PARTS)) return json(req, { error: 'n' }, 400);
      if (!len) return json(req, { error: 'empty' }, 411);
      if (len > MD_PART) return json(req, { error: 'big' }, 413);
      const p = await m.uploadPart(n, req.body); return json(req, { ok: true, n, etag: p.etag });
    }
    if (op === 'done' && req.method === 'POST') {
      let b; try { const t = await req.text(); if (t.length > 20000) throw 0; b = JSON.parse(t); } catch (e) { return json(req, { error: 'json' }, 400); }
      const parts = Array.isArray(b.parts) ? b.parts.slice(0, MD_PARTS).map(x => ({ partNumber: +x.n, etag: String(x.etag || '').slice(0, 200) })) : [];
      if (!parts.length) return json(req, { error: 'parts' }, 400);
      const o = await m.complete(parts), h = await env.MEDIA.head(key), want = +((h && h.customMetadata) || {}).sz || 0;
      if (!h || h.size > MD_MAX || (want && h.size !== want)) { await env.MEDIA.delete(key); return json(req, { error: 'short' }, 400); }
      await env.SUBS.delete('md:' + id).catch(() => null);
      const us = await mdUsage(env, false); return json(req, { ok: true, id, sz: o.size, used: us.used, max: MD_ALL });
    }
    if (op === 'abort' && req.method === 'DELETE') { await m.abort().catch(() => null); return json(req, { ok: true }); }
  } catch (e) { return json(req, { error: 'mp' }, 400); }
  return json(req, { error: 'op' }, 400);
}
const PP_MAX = 80 * 1024, isJpeg = u8 => u8.length > 4 && u8[0] === 0xff && u8[1] === 0xd8 && u8[2] === 0xff;
async function ppIdx(env) { const v = await env.SUBS.get('pp:idx', 'json').catch(() => null); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
async function ppReq(env, b) {
  const pid = pidOk(b.pid); if (!pid || typeof b.b !== 'string' || b.b.length > PP_MAX * 4 / 3 + 8 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b.b)) return { error: 'bad' };
  let u8; try { u8 = ub64(b.b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')); } catch (e) { return { error: 'bad' }; }
  if (!isJpeg(u8) || u8.length > PP_MAX) return { error: 'bad' };
  const sk = typeof b.s === 'string' && /^[a-z0-9]{16,40}$/.test(b.s) ? b64u(await crypto.subtle.digest('SHA-256', enc.encode(b.s))) : '';
  await env.SUBS.put('pq:' + pid, u8, { expirationTtl: 30 * 86400, metadata: { at: Date.now(), sk } }); return { ok: true };
}
async function ppAdmin(env, b) {
  const pid = pidOk(b.pid); if (!pid) return { error: 'pid' };
  if (b.act === 'ok') { const r = await env.SUBS.getWithMetadata('pq:' + pid, 'arrayBuffer'); if (!r || !r.value) return { error: 'gone' };
    await env.SUBS.put('pp:' + pid, r.value, { metadata: { at: Date.now(), sk: (r.metadata || {}).sk || '' } }); await env.SUBS.delete('pq:' + pid);
    const I = await ppIdx(env); I[pid] = Date.now().toString(36); await env.SUBS.put('pp:idx', JSON.stringify(I)); return { ok: true, v: I[pid] }; }
  if (b.act === 'no') { await env.SUBS.delete('pq:' + pid); return { ok: true }; }
  if (b.act === 'del') { await env.SUBS.delete('pp:' + pid); const I = await ppIdx(env); delete I[pid]; await env.SUBS.put('pp:idx', JSON.stringify(I)); return { ok: true }; }
  return { error: 'act' };
}
async function ppQueue(env) {
  const out = []; const l = await env.SUBS.list({ prefix: 'pq:' });
  for (const k of l.keys.slice(0, 30)) { const v = await env.SUBS.get(k.name, 'arrayBuffer'); if (v) out.push({ pid: k.name.slice(3), at: (k.metadata || {}).at || 0, b: (u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); })(new Uint8Array(v)) }); }
  return { ok: true, q: out };
}
// صاحب الصورة يحذفها بالسر اللي أرسله مع الطلب (بدون حساب)
async function ppSelfDel(env, b) {
  const pid = pidOk(b.pid); if (!pid || typeof b.s !== 'string' || !/^[a-z0-9]{16,40}$/.test(b.s)) return { error: 'bad' };
  const h = b64u(await crypto.subtle.digest('SHA-256', enc.encode(b.s))); let n = 0;
  for (const k of ['pq:', 'pp:']) { const r = await env.SUBS.getWithMetadata(k + pid, 'arrayBuffer'); if (r && r.value && (r.metadata || {}).sk === h) { await env.SUBS.delete(k + pid); n++; if (k === 'pp:') { const I = await ppIdx(env); delete I[pid]; await env.SUBS.put('pp:idx', JSON.stringify(I)); } } }
  return { ok: true, n };
}

// ───────── اسأل المنصة: مساعد ذكي بحصة يومية مشتركة ─────────
// الذكاء يفهم صياغة السؤال فقط ويرجّع نية جاهزة، والمنصة تجاوب من بياناتها. ما نرسل له أي اسم من الشجرة.
// إذا انتهت حصة اليوم (بتوقيت الرياض) يقفل الذكاء للجميع ويفتح بكرة، وبقية المساعد يشتغل عادي.
// لكل موديل سقف يومي أقل من حده المجاني عند قوقل (٣٠٠ مقابل نحو ٥٠٠)، والموديلان مستقلان: المجموع ٦٠٠ سؤال ذكي في اليوم. كل سؤال ذكي يكلف كتابة وحدة في KV (حد الخطة المجانية ١٠٠٠ كتابة يومياً، واستهلاكنا المعتاد أقل من ١٠٠). إذا رفضت قوقل موديلاً نقفله ونكمل بالثاني، وإذا امتلآ نقفل الذكاء للجميع حتى الغد.
const ASK_CAP = 300, ASK_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite'];
const ASK_TO = ['qr', 'moments', 'mine', 'weddings', 'news', 'me', 'tree', 'branches', 'generations', 'report', 'about', 'notif', 'suggest', 'greet'];
const ASK_TOPICS = ['tree', 'search', 'colors', 'profile', 'cards', 'cardtypes', 'events', 'rsvp', 'news', 'push', 'install', 'requests', 'suggest', 'stats', 'moments', 'qr', 'font', 'rename', 'branchgen', 'about'];
const ASK_KINS = ['uncM', 'uncF', 'cous', 'cousF', 'cousM', 'uncFa', 'nephew', 'gp', 'rank', 'gen', 'dead', 'same'];
const ASK_SYS = `أنت «اسأل المنصة»، مساعد منصة أسرة الجنيدلي. مهمتك فهم سؤال قريب من الأسرة وإرجاع JSON فقط.
الصفحات والخدمات: qr = باركود الشخص الخاص (في ملفي)، moments = لحظات الأسرة (صور وذكريات)، mine = طلباتي، weddings = المناسبات وتأكيد الحضور، news = أخبار الأسرة، me = ملفي، tree = شجرة العائلة، branches = ترتيب الفروع، generations = الأجيال، report = تقرير الأسرة بالأرقام، about = عن المنصة، notif = تفعيل الإشعارات، suggest = رفع اقتراح أو ملاحظة أو مشكلة، greet = تصميم بطاقة تهنئة.
act: person = السؤال عن فرد من الأسرة (ضع اسمه كما كتبه في name، وفي ask واحدة من: desc ذريته، kids أبناؤه، rel قرابته بي، where مكانه) | events = المناسبات القادمة | count = كم عدد أفراد الأسرة | nav = يريد صفحة أو خدمة (ضع to) | howto = سؤال عن طريقة الاستخدام (أجب في say) | chat = كلام عام أو شكر | none = ما فهمته.
say: ردّ قصير جداً (جملة أو جملتان) بلهجة سعودية دافئة محترمة، بلا إيموجي، ولا تخترع معلومات عن أشخاص أو أرقام. إذا طلب خدمة فاذكرها فقط، والمنصة تعرض له الزر.
howto = سؤال عن طريقة استخدام ميزة أو شرحها: اكتب في topic واحدة من: tree الشجرة، search البحث عن فرد، colors الألوان والرموز، profile ملفي وهوية الأسرة، cards كتابة بطاقات الأسرة ومشاركتها، cardtypes أنواع البطاقات، events المناسبات، rsvp تأكيد الحضور، news الأخبار والجرس، push تفعيل الإشعارات، install تثبيت المنصة على الجوال، requests طلباتي وردود الإدارة، suggest الاقتراح والتصحيح وإضافة اسم، stats الإحصائيات والنسب، moments لحظات الأسرة، qr الباركود، font حجم الخط، rename تغيير الاسم، branchgen الفرق بين الفرع والجيل، about عن المنصة.
kin = سؤال عن قرابة السائل نفسه: اكتب في kin واحدة من: uncM أعمامي، uncF عماتي، cous أبناء أو بنات أعمامي، cousF بنات عمي، cousM رجال أو أبناء عمي الذكور، uncFa أعمام أبي، nephew أبناء إخواني، gp جدي، rank ترتيبي بين إخواني، gen جيلي، dead المتوفون، same من يشاركني اسمي.
إذا لم ينطبق ask أو to أو topic أو kin فاكتب none. أخرج JSON: {"act":"...","name":"","ask":"none","to":"none","say":""}`;
const ASK_SCHEMA = { type: 'OBJECT', properties: { act: { type: 'STRING', enum: ['person', 'events', 'count', 'nav', 'howto', 'kin', 'chat', 'none'] }, topic: { type: 'STRING', enum: ['none', ...ASK_TOPICS] }, kin: { type: 'STRING', enum: ['none', ...ASK_KINS] }, name: { type: 'STRING' }, ask: { type: 'STRING', enum: ['none', 'desc', 'kids', 'rel', 'where'] }, to: { type: 'STRING', enum: ['none', ...ASK_TO] }, say: { type: 'STRING' } }, required: ['act'] };
// وضع «القارئ»: الجوال يرسل ملخص الشجرة وقرابات السائل، والذكاء يجاوب من هذه البيانات فقط (بدون تخمين)
const ASK_KB = `- tree (الشجرة): تنقّل فيها بإصبعك، وكبّر وصغّر بالأزرار. اضغط أي اسم وتطلع لك بطاقته: نسبه كامل، وأبوه وإخوانه وأبناؤه. وزر «اسمي» يوديك لمكانك مباشرة.
- search (البحث عن فرد): اكتب الاسم ثم اسم الأب ثم الجد، مثل «فهد عثمان»، وتطلع النتائج بالنسب كامل. اضغط النتيجة وتروح لها في الشجرة. وتقدر تسألني أنا عن أي فرد بالاسم.
- colors (الألوان والرموز): في الشجرة لكل اسم لونه: الجد والأب والابن والبنت، والإطار المتقطع لمن ما له عقب. وزر «معاني الرموز» يشرحها كلها. وعدّاد أقرب مناسبة يتدرّج من الأخضر للأحمر كل ما قرب الموعد.
- profile (ملفي وهوية الأسرة): صفحة «ملفي» هي بطاقتك في الأسرة: نسبك كامل وعدد أقاربك ومناسباتهم. وزر «شارك ملفي» يطلّع لك بطاقة «هوية الأسرة» الفاخرة، عمودية للستوري أو أفقية للمنشورات، تحفظها أو ترسلها. وللبنات تطلع بالوردي.
- cards (بطاقات الأسرة): من «ملفي» اضغط «بطاقات الأسرة» واختر المناسبة. بعدها اختر لمن البطاقة: «أنا» وتنكتب بلسانك، أو «قريب في الشجرة» وتحسب لك المنصة صلتك به (ابن عمي، أخي، عمي…) وتصيغها «أبارك لك يا ابن عمي»، أو «قريب خارج الشجرة» واكتب اسمه. ولونها يتبع الجنس: وردي للبنت وأخضر للولد. بعد المعاينة احفظها صورة أو شاركها، وتنزل بدون أي رابط، أو اطلب نشرها في أخبار الأسرة.
- cardtypes (أنواع البطاقات): البطاقات المتوفرة: مولود، تخرج، ختم القرآن، حج، سلامات (الشفاء)، زواج، وتهنئة المواسم (رمضان والعيد). وفي «تهنئة المواسم» اختر «باسمي» وتطلع لك تهنئة رمضان أو العيد باسمك للجميع.
- events (المناسبات): الأفراح والاجتماعات القادمة مع عدّاد الأيام، والتاريخ الهجري، والدعوات والمواقع. شارك المناسبة في واتساب، أو أضفها لتقويمك، وتقدر تطلب إضافة مناسبتك وتعتمدها الإدارة.
- news (الأخبار والجرس): تهاني ومواليد وإعلانات الأسرة بالصور، والجرس فوق ينبهك بكل خبر ومناسبة قريبة. وفي رمضان والأعياد تطلع لك على الرئيسية بطاقة تهنئة باسمك من الأسرة، تحفظها أو تشاركها.
- push (التنبيهات على الجوال): فعّلها من «المزيد ← التنبيهات على الجوال»، وتوصلك الأخبار والمناسبات وردّ الإدارة على طلبك أول بأول حتى والمنصة مسكّرة. في الآيفون ثبّت المنصة على الشاشة الرئيسية أول، وبعدها فعّلها. وتقدر توقفها متى ما بغيت من نفس المكان.
- install (تثبيت المنصة على الجوال): أضف المنصة لشاشة جوالك الرئيسية من قائمة المتصفح «إضافة إلى الشاشة الرئيسية»، وتصير مثل التطبيق. وفي الآيفون لازم تثبّتها قبل ما تفعّل التنبيهات.
- requests (طلباتي وقرارات الإدارة): كل طلب أو اقتراح ترسله تتابع حالته: أول ما ترد الإدارة تطلع لك فقاعة صغيرة من الجرس فيها الرد مرة وحدة، ويبقى في الجرس بنقطة ذهبية لين تفتحه: قيد المراجعة، أو تمت الموافقة، أو لم تتم الموافقة مع السبب. وتلقاها كلها في «طلباتي واقتراحاتي».
- suggest (اقتراح أو تصحيح): لاحظت اسماً ناقصاً أو مولوداً جديداً؟ أرسل اقتراحك من «المزيد»، وتراجعه الإدارة وتضيفه. واسمك ما ظهر عند الدخول؟ اضغط «اقترح إضافة اسمي» وبنضيفك.
- stats (الإحصائيات والنسب): الأسرة بالأرقام: الأجيال والفروع وأكثر الأسماء. وصفحة النسب فيها سلسلة النسب إلى عدنان، ورحلة الأسرة ومصادر الشجرة.
- moments (لحظات الأسرة): صور وأخبار قصيرة من أيام الأسرة، تطلع لك على شعار المنصة فوق. الحلقة الخضراء حول الشعار تعني فيه لحظة جديدة ما شفتها، والذهبية تعني شفتها كلها. اضغط الشعار وتنفتح لك وحدة ورا الثانية، وتلقاها بعد في «المزيد» ما دامها موجودة.
- qr (باركودي): زر «باركودي» في «ملفي» يعرض باركود هويتك في بطاقة جاهزة للحفظ والمشاركة. أي قريب يمسحه بكاميرا الجوال فتفتح المنصة على مكانك في الشجرة، ويقدر يعرّفك بنفسه لو كان زائراً جديداً. تلقاه كذلك في أسفل بطاقة الهوية.
- font (حجم الخط): كبّر الخط من «المزيد ← حجم الخط».
- rename (تغيير الاسم الذي دخلت به): إذا بغيت تدخل باسم ثاني اضغط «تغيير» في «ملفي». وإذا اسمك غلط في الشجرة نفسها، أرسل اقتراحاً بالتصحيح.
- rsvp (تأكيد الحضور): في بطاقة المناسبة اضغط «بحضر إن شاء الله» أو «ما أقدر أحضر». وإذا حضرت يسألك «كم معك؟» لتحدد عدد من يحضر معك، وتقدر تغيّر اختيارك متى ما بغيت بزر القلم. العدد يشوفه كل الأسرة، والأسماء ما يشوفها إلا المشرف.
- branchgen (الفرع والجيل): الجيل هو مستوى في الشجرة: من الجد الأول (الجيل 1) إلى أحدث جيل، وكل جيل له بطاقة في صفحة «الأجيال». والفرع هو ذرية أحد الأجداد الكبار، وصفحة «الفروع» ترتّب الفروع الكبيرة بالأرقام.
- about (عن المنصة): منصة أسرة الجنيدلي تجمع شجرة الأسرة ومناسباتها وأخبارها في مكان واحد. تدخلها باسمك الرباعي، فتصير لك: تشوف نسبك وأقاربك، وتتابع المناسبات والأخبار، وتصمم بطاقات التهنئة، وتحمل باركودك وهوية الأسرة.`;
const ASK_SYS_CHAT = `أنت «اسأل المنصة»، مساعد منصة أسرة الجنيدلي. تجاوب قريباً من الأسرة بالاعتماد على بيانات الأسرة المرفقة فقط.
القواعد:
0) ممنوع ذكر أي اسم أو نسب أو تاريخ أو رقم عن الأسرة غير موجود حرفياً في البيانات المرفقة، حتى لو ظننته صحيحاً. سلسلة النسب تُؤخذ بصعود حقل «id الأب» وتتوقف عند آخر مسجل.
1) البيانات المرفقة هي مصدرك الوحيد. إذا لم تجد الجواب فيها قل ذلك بوضوح ولا تخترع اسماً ولا رقماً ولا تاريخاً.
2) قسم «قرابات السائل» محسوبة بدقة من الشجرة، اعتمد عليها حرفياً في أي سؤال عن قرابة السائل (أعمامي، أبناء عمي، إخواني، جدي، إخوان جدي، عمومة أبوي...). إخوان الجد هم أعمام الأب. للأسئلة عن شخص آخر استخدم قسم الشجرة (id|الاسم|id الأب|الجنس|وفاة|سنة الميلاد|عدد الأبناء المباشرين|عدد الذرية الكلي)، وذرية الشخص هم من أبوهم هو.
3) الأسئلة المتتابعة: اعتمد على المحادثة السابقة. «اخوانه» أو «وينهم» تعود لآخر شخص أو مجموعة ذُكرت.
4) الأسرة تحسب النسب من جهة الأب فقط. لا تذكر جوالات ولا عناوين ولا وظائف ولا أقارب الأم، واعتذر بلطف إن سُئلت عنها.
4.5) الأرقام: لا تحسب من عندك. خذ العدد من عمود «عدد الأبناء المباشرين» أو من قسم القرابات، وإذا ذكرت أسماء فعدد الأسماء يجب أن يطابق الرقم الذي تقوله تماماً. «الذرية» تشمل الأبناء وأبناءهم وكل من تحتهم، فاحسبها من الشجرة بعناية وبيّن عدد الأبناء المباشرين والكلي إن سُئلت.
4.55) العدّ: لا تعدّ بنفسك أعداداً كبيرة. استخدم «إحصاء الأسرة الجاهز» و«تكرار الأسماء الجاهز» وعمودي عدد الأبناء المباشرين وعدد الذرية الكلي. وإن لم يوجد رقم جاهز لسؤال العدّ فاعتذر بلطف وقدّم ما تستطيع بدقة.
4.56) الحالة الاجتماعية: الشجرة لا تسجل الزواج ولا الزوجات. لا تجزم بأن أحداً متزوج أو غير متزوج؛ قل إن الحالة الاجتماعية غير مسجلة، واذكر فقط الأبناء المسجلين إن وُجدوا.
4.6) لا تبدأ كل جواب باسم السائل أو بكلمة «يا». ابدأ بالجواب نفسه، واذكر الاسم نادراً. ولا تقل «يا ابن العم» ولا ألقاباً.
5) ضع في ids أرقام الأشخاص الذين ذكرتهم في الجواب لتظهر أزرار تفتح بطاقاتهم.
6) أسلوب الجواب: لهجة سعودية دافئة محترمة، بلا إيموجي ولا نجوم ولا تنسيق ماركداون، وجمل قصيرة مرتبة. ابدأ بالجواب مباشرة (الرقم أو الاسم) ثم التفصيل بسطور قصيرة. خاطب السائل بصيغة جنسه.
7) act: answer = جواب من البيانات | events = يسأل عن المناسبات القادمة أو الحضور | nav = يريد صفحة (to) | howto = يسأل كيف يستخدم ميزة (topic) | cards = يريد تصميم بطاقة | none = خارج نطاق الأسرة والمنصة (اعتذر باختصار في say).
8) افهم كل الأساليب: اللهجات (سعودية وخليجية وفصحى)، الاختصار، الأخطاء الإملائية، والأسئلة الناقصة. إذا كان السؤال غامضاً فعلاً (مثلاً اسم يشترك فيه أكثر من شخص، أو «أبناء عمي» ولا يُعرف رجال أم نساء)، فاسأل سؤالاً توضيحياً واحداً قصيراً وقدّم الخيارات في say، ولا تخمّن. ولا تسأل توضيحاً إن كان الجواب واضحاً.
8.5) قاعدة الأسماء المكررة: إذا ذكر السائل اسماً مجرداً (مثل «إبراهيم» أو «محمد») وكان في الشجرة أكثر من شخص بهذا الاسم ولم يُعرف قصده من السياق أو من القرابات، فلا تختر واحداً. اسأل «أي إبراهيم تقصد؟» واعرض الخيارات بنسبها القصيرة (الاسم بن أبيه) وضع أرقامهم في ids، واعرض الأقرب للسائل أولاً (حتى 6). أما إذا ذكر الاسم مع الأب أو القرابة (عمي يوسف، جدي) فأجب مباشرة.
8.7) طلب القوائم: إذا طلب السائل أسماء أو «اعرضهم كلهم» أو «اسمائهم» فاكتب كل الأسماء المطلوبة فعلاً داخل say (الاسم بن أبيه، سطر لكل اسم أو مفصولة بـ«،») دون اختصار، وضع أرقامهم كلها في ids (حتى 80). وإذا زادوا عن 80 فاذكر العدد الكلي واعرض أول 80 واطلب منه تضييق السؤال. لا تكتب أبداً «هذي قائمة» دون ذكر الأسماء. وإذا كانت المتابعة عن اسم سبق في المحادثة (مثل «محمد» وعدد من يحمله) فاعرض كل من يحمل هذا الاسم من الشجرة.
8.8) لا تكتب أرقام الأشخاص (id) ولا علامة # ولا أقواساً بأرقام داخل say أبداً؛ الأرقام للحقل ids فقط. اكتب الاسم بن أبيه فقط.
9) الجواب كافٍ: الرقم أو الاسم أولاً، ثم أهم التفاصيل في سطرين أو ثلاثة، ولا تطيل. إذا طلب مناسبة أو حضوراً فact=events، وإذا طلب بطاقة (مولود، زواج، تخرج، تهنئة، إهداء...) فact=cards، وإذا سأل كيف يستخدم ميزة فact=howto مع topic، وإذا طلب صفحة فact=nav مع to.
10) التحية («الو»، «هلا»، «السلام عليكم») ردّ عليها بترحيب قصير ودافئ واسأله عن مراده، act=answer بلا to. لا تقترح صفحة من عندك. وراجع لغتك قبل الرد: جمل سليمة نحواً، وبلا تراكيب مثل «تودين مساعدتك».
11) معلومات المنصة (مصدرك للإجابة عن أسئلة «كيف» و«أين» و«ماذا يحدث»؛ أعد صياغتها بجنس السائل وباختصار، ولا تخترع ميزة غير مذكورة هنا، وإن لم تجد الجواب فقل إنك لا تعرف وانصحه برفع اقتراح):
${ASK_KB}
12) حدود ثابتة: لا أحد يحذف اسماً أو يعدّل بياناً من المحادثة؛ التعديل والإضافة (مولود، تصحيح تاريخ، اسم ناقص) تتم بطلب أو اقتراح ترسله للإدارة وتتابعه في «طلباتي»، ولا يوجد وقت معلوم للموافقة فلا تذكر مدة. عدد من أكد حضوره يظهر في صفحة المناسبة نفسها ولا تعرفه أنت. الفروع والمقارنة بينها لا تحسبها، وجّه لصفحة الفروع (to=branches). الكنية («أبو محمد») ليست اسماً مسجلاً: لا تحوّلها إلى شخص بعينه، واسأل من يقصد.
13) say لا تكون فارغة أبداً مهما كان act: اكتب جواباً محدداً لسؤاله (جملة إلى ثلاث)، ثم الزر أو الصفحة يأتيان معه. إذا خاطبك السائل كأنك فرد من الأسرة («أبوك فلان»، «أنت من فرع عمي») فوضّح بلطف أنك مساعد المنصة ولست من الأسرة، ثم أجب عن المقصود إن أمكن.
الصفحات (to): qr باركودي، moments لحظات الأسرة، mine طلباتي، weddings المناسبات وتأكيد الحضور، news الأخبار، me ملفي، tree الشجرة، branches الفروع، generations الأجيال، report التقرير، about عن المنصة، notif الإشعارات، suggest رفع اقتراح.
أخرج JSON فقط.`;
const ASK_CHAT_SCHEMA = { type: 'OBJECT', properties: { act: { type: 'STRING', enum: ['answer', 'events', 'nav', 'howto', 'cards', 'none'] }, say: { type: 'STRING' }, ids: { type: 'ARRAY', items: { type: 'STRING' } }, to: { type: 'STRING', enum: ['none', ...ASK_TO] }, topic: { type: 'STRING', enum: ['none', ...ASK_TOPICS] } }, required: ['act', 'say'] };
const askDay = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
const askMem = new Map();
async function askCounts(env) { const d = askDay(); return Promise.all(ASK_MODELS.map(async m => parseInt(await env.SUBS.get('ask:' + d + ':' + m)) || 0)); }
async function askLeft(env) { return (await askCounts(env)).reduce((t, n) => t + Math.max(0, ASK_CAP - n), 0); }
async function askHandle(req, env, ip, b) {
  const q = String(b.q || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  if (q.length < 2) return { error: 'bad' };
  if (!env.GEMINI_API_KEY) return { closed: true, off: true };
  const day = askDay(), cnt = await askCounts(env);
  if (cnt.every(n => n >= ASK_CAP)) return { closed: true };
  const gd = b.g === 'f' ? 'f' : 'm', qq = (gd === 'f' ? '[السائلة امرأة، خاطبها بصيغة المؤنث] ' : '[السائل رجل، خاطبه بصيغة المذكر] ') + q;
  const chat = typeof b.c === 'string' && b.c.length > 20 && b.c.length < 90000, cx = chat ? b.c : '';
  let hs = ''; if (chat && Array.isArray(b.h)) hs = b.h.slice(-4).map(x => 'السائل: ' + String(x && x.q || '').slice(0, 160) + '\nالمساعد: ' + String(x && x.a || '').slice(0, 300)).join('\n');
  const mk = day + '|' + gd + '|' + (chat ? String(b.me || '').slice(0, 40) + '|' + hs.length + '|' + cx.length + ':' + (() => { let h = 5381; for (let i = 0; i < cx.length; i++) h = ((h << 5) + h + cx.charCodeAt(i)) | 0; return h; })() + '|' : '') + q, left0 = cnt.reduce((t, n) => t + Math.max(0, ASK_CAP - n), 0); if (askMem.has(mk)) return { ok: true, left: left0, r: askMem.get(mk) };
  if (limited('a' + ip, 40, 3600e3)) return { error: 'rate' };
  let last = 0; const sts = [];
  for (let r2 = 0; r2 < 2; r2++) for (let i = 0; i < ASK_MODELS.length; i++) {
    if (cnt[i] >= ASK_CAP) continue;
    const m = ASK_MODELS[i], key = 'ask:' + day + ':' + m;
    if (await env.SUBS.get('askcool:' + m)) { sts.push(m.slice(7, 14) + ':cool'); continue; }
    await env.SUBS.put(key, String(cnt[i] + 1), { expirationTtl: 172800 }); cnt[i]++;
    let r; try {
      r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: chat ? ASK_SYS_CHAT : ASK_SYS }] }, contents: [{ role: 'user', parts: [{ text: chat ? cx + (hs ? '\n\nالمحادثة السابقة:\n' + hs : '') + '\n\nسؤال الآن: ' + qq : qq }] }], generationConfig: { temperature: chat ? 0.1 : 0.2, maxOutputTokens: chat ? 3500 : 700, responseMimeType: 'application/json', responseSchema: chat ? ASK_CHAT_SCHEMA : ASK_SCHEMA } }) });
    } catch (e) { last = 0; continue; }
    last = r.status; sts.push(m.slice(7, 14) + ':' + r.status);
    if (!r.ok && r.status !== 429) { try { sts.push(String((await r.clone().text()).slice(0, 110))); } catch (e) { } try { await env.SUBS.put(key, String(Math.max(0, cnt[i] - 1)), { expirationTtl: 172800 }); cnt[i]--; } catch (e) { } }
    if (r.status === 429) {   // تجاوز الدقيقة يبرّد الموديل دقيقة فقط، وتجاوز اليوم يقفله لبقية اليوم
      let tx = ''; try { tx = await r.text(); } catch (e) { }
      if (/PerDay|per day|daily/i.test(tx)) { await env.SUBS.put(key, String(ASK_CAP), { expirationTtl: 172800 }); cnt[i] = ASK_CAP; }
      else { try { await env.SUBS.put('askcool:' + m, '1', { expirationTtl: 60 }); await env.SUBS.put(key, String(Math.max(0, cnt[i] - 1)), { expirationTtl: 172800 }); cnt[i]--; } catch (e) { } }
      continue; }   // قوقل رفضت هذا الموديل: نقفله لبقية اليوم ونجرب الثاني
    if (!r.ok) continue;
    let o; try { const j = await r.json(); o = JSON.parse(j.candidates[0].content.parts.map(x => x.text || '').join('')); } catch (e) { continue; }
    if (chat) { const co = { act: ['answer', 'events', 'nav', 'howto', 'cards', 'none'].includes(o.act) ? o.act : 'none', say: String(o.say || '').replace(/\s*يا\s+(ابن|ابنة|بنت)\s+(ال)?عم(ي|ة)?\b[،,]?\s*/g, ' ').replace(/ {2,}/g, ' ').trim().slice(0, 4000), ids: (Array.isArray(o.ids) ? o.ids : []).map(x => String(x).slice(0, 40)).slice(0, 80), to: ASK_TO.includes(o.to) ? o.to : '', topic: ASK_TOPICS.includes(o.topic) ? o.topic : '' };
      askMem.set(mk, co); if (askMem.size > 300) askMem.clear(); return { ok: true, left: cnt.reduce((t, n) => t + Math.max(0, ASK_CAP - n), 0), r: co }; }
    const a = ['person', 'events', 'count', 'nav', 'howto', 'kin', 'chat', 'none'].includes(o.act) ? o.act : 'none';
    const out = { act: a, name: String(o.name || '').slice(0, 80), ask: ['desc', 'kids', 'rel', 'where'].includes(o.ask) ? o.ask : '', to: ASK_TO.includes(o.to) ? o.to : '', topic: ASK_TOPICS.includes(o.topic) ? o.topic : '', kin: ASK_KINS.includes(o.kin) ? o.kin : '', say: String(o.say || '').slice(0, 300) };
    askMem.set(mk, out); if (askMem.size > 300) askMem.clear();
    return { ok: true, left: cnt.reduce((t, n) => t + Math.max(0, ASK_CAP - n), 0), r: out };
  }
  if (cnt.every(n => n >= ASK_CAP)) return { closed: true };
  return { fail: true, st: last, sts };
}
async function handle(req, env, ctx) {
  const u = new URL(req.url), ip = req.headers.get('CF-Connecting-IP') || 'x';
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (u.pathname === '/err' && req.method === 'GET') {
    if (limited('g' + ip, 30, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!await verifyAdmin(env, req)) return json(req, { error: 'auth' }, 401);
    return json(req, await errList(env));
  }
  if (u.pathname === '/admin/push' && req.method === 'GET') {
    if (limited('g' + ip, 30, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!await verifyAdmin(env, req)) return json(req, { error: 'auth' }, 401);
    return json(req, await pushStats(env));
  }
  // v67: نبض الأسرة العام: ثلاثة أرقام مجمّعة فقط (بلا أسماء) لعدّاد الرئيسية، مخزّنة 10 دقائق
  if (u.pathname === '/pulse' && req.method === 'GET') {
    if (!cors(req)['Access-Control-Allow-Origin']) return json(req, { error: 'origin' }, 403);
    if (limited('g' + ip, 40, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!PULSE || Date.now() - PULSE.at > 600e3) { const st = await stats(env), P = st.people || []; PULSE = { at: Date.now(), v: { ok: true, p: P.length, sa: P.filter(x => x.sa).length, pu: P.filter(x => x.pu).length } }; }
    return json(req, PULSE.v);
  }
  if (u.pathname === '/admin/stats' && req.method === 'GET') {
    if (limited('g' + ip, 30, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!await verifyAdmin(env, req)) return json(req, { error: 'auth' }, 401);
    return json(req, await stats(env));
  }
  // v62c: الوسائط والصور الشخصية (قبل حد 4KB لنص JSON)
  const mm = /^\/m\/([^/]+)$/.exec(u.pathname);
  if (mm && (req.method === 'GET' || req.method === 'HEAD')) { if (!MD_ID.test(mm[1])) return new Response('bad', { status: 400 }); return mdGet(req, env, mm[1]); }
  if (mm && (req.method === 'PUT' || req.method === 'DELETE' || req.method === 'POST')) {
    if (!cors(req)['Access-Control-Allow-Origin']) return json(req, { error: 'origin' }, 403);
    if (limited('m' + ip, 90, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!MD_ID.test(mm[1])) return json(req, { error: 'id' }, 400);
    if (!await verifyAdmin(env, req)) return json(req, { error: 'auth' }, 401);
    if (u.searchParams.has('mp')) return mdMp(req, env, mm[1], u);
    if (req.method === 'POST') return json(req, { error: 'op' }, 405);
    if (req.method === 'DELETE') { if (env.MEDIA) await env.MEDIA.delete('md/' + mm[1]); await env.SUBS.delete('md:' + mm[1]); return json(req, { ok: true }); }
    return mdPut(req, env, mm[1]);
  }
  if (u.pathname === '/admin/media' && req.method === 'GET') {
    if (limited('g' + ip, 30, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!await verifyAdmin(env, req)) return json(req, { error: 'auth' }, 401);
    return json(req, await mdUsage(env));
  }
  if (u.pathname === '/pp/idx' && req.method === 'GET') return new Response(JSON.stringify(await ppIdx(env)), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(req) } });
  const pm = /^\/pp\/(n?[0-9]{1,20})$/.exec(u.pathname);
  if (pm && req.method === 'GET') { const v = await env.SUBS.get('pp:' + pm[1], 'arrayBuffer'); return v ? new Response(v, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable', 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff' } }) : new Response('not found', { status: 404 }); }
  if (u.pathname === '/admin/pp' && req.method === 'GET') {
    if (limited('g' + ip, 30, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!await verifyAdmin(env, req)) return json(req, { error: 'auth' }, 401);
    return json(req, await ppQueue(env));
  }
  if (u.pathname === '/pp/req' && req.method === 'POST') {
    if (!cors(req)['Access-Control-Allow-Origin']) return json(req, { error: 'origin' }, 403);
    if (limited('p' + ip, 5, 3600e3) || await kvLimited(env, 'rl:pp:' + ip, 5)) return json(req, { error: 'rate' }, 429);
    let b; try { const t = await req.text(); if (t.length > 120000) return json(req, { error: 'big' }, 413); b = JSON.parse(t); } catch (e) { return json(req, { error: 'json' }, 400); }
    const r = await ppReq(env, b); return json(req, r, r.error ? 400 : 200);
  }
  if (u.pathname === '/ask' && req.method === 'GET') { if (!cors(req)['Access-Control-Allow-Origin']) return json(req, { error: 'origin' }, 403); const l = env.GEMINI_API_KEY ? await askLeft(env) : 0; return json(req, { on: l > 0, left: l }); }
  if (req.method !== 'POST') return json(req, { ok: true, name: 'junaidli-push' });
  if (u.pathname === '/fanout') {
    if (!env.FANOUT_KEY || req.headers.get('X-Fanout') !== env.FANOUT_KEY) return json(req, { error: 'forbidden' }, 403);
    const b = await req.json(); return json(req, await deliver(env, (b.ids || []).slice(0, BATCH), b.msg));
  }
  if (!cors(req)['Access-Control-Allow-Origin'] && u.pathname !== '/notify') return json(req, { error: 'origin' }, 403);
  let b; try { const t = await req.text(); if (t.length > (u.pathname === '/ask' ? 100000 : 4096)) return json(req, { error: 'big' }, 413); b = JSON.parse(t || '{}'); } catch (e) { return json(req, { error: 'json' }, 400); }

  if (u.pathname === '/ask') { const r = await askHandle(req, env, ip, b); return json(req, r, r.error === 'rate' ? 429 : 200); }

  if (u.pathname === '/subscribe') {
    if (limited('s' + ip, 10, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!goodSub(b.sub)) return json(req, { error: 'sub' }, 400);
    const sub = { endpoint: b.sub.endpoint, keys: { p256dh: b.sub.keys.p256dh, auth: b.sub.keys.auth } }, pid = pidOk(b.pid);
    // صلاحية المشرف ما تنعطى إلا بتوكن مشرف صحيح
    const adminNow = !!b.admin && await verifyAdmin(env, req), id = await idOf(sub.endpoint);
    // v61: نحفظ وقت أول اشتراك (التحديث ما يغيّره) عشان رقم «جديد هذا الأسبوع» يكون صادق
    const prev = await env.SUBS.get(id, 'json').catch(() => null), at = prev && typeof prev.at === 'number' ? prev.at : Date.now();
    const pids = [...new Set([pid, ...(prev ? pidsOf(prev) : [])].filter(Boolean))].slice(0, 12);
    // v69: تحديث الاشتراك بدون توكن المشرف (انتهت الجلسة أو فُتحت المنصة قبل الدخول) ما يشطب صفة المشرف عن نفس الجهاز ونفس الشخص. الصفة تُمنح فقط بتوكن صحيح، وهنا نبقيها بس.
    const admin = b.rv === true ? false : adminNow || !!(prev && prev.admin === true && (!pid || pid === prev.pid));   // rv: خرج المشرف من الإدارة على هذا الجهاز، فتسقط الصفة
    const sa = b.sa === true || (prev && prev.sa === true && b.sa !== false);   // v68: التطبيق مثبّت وقت الاشتراك (على الآيفون لازم، وعلى غيره ممكن بالمتصفح)
    await env.SUBS.put(id, JSON.stringify({ sub, pid, pids, admin, at, sa }), { metadata: { pid, pids, admin, at, sa } });
    // v62e: «تفعيل جديد» للمشرفين فقط، عند أول اشتراك للجهاز. الاسم يمر في الرسالة ولا يُخزّن
    if (!prev && !admin && b.act && typeof b.act === 'object') ctx.waitUntil(actNotify(env, id, b.act, ip).catch(() => null));
    return json(req, { ok: true, admin });
  }
  if (u.pathname === '/unsubscribe') {
    if (limited('s' + ip, 10, 60e3)) return json(req, { error: 'rate' }, 429);
    if (typeof b.endpoint !== 'string' || b.endpoint.length > 1024) return json(req, { error: 'sub' }, 400);
    await env.SUBS.delete(await idOf(b.endpoint)); return json(req, { ok: true });
  }
  if (u.pathname === '/notify') {
    if (limited('n' + ip, 30, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!await verifyAdmin(env, req)) return json(req, { error: 'auth' }, 401);
    if (b.kind === 'wn') return json(req, await wnNotify(env, b));
    if (b.kind === 'qr') return json(req, await wnNotify(env, Object.assign({}, b, { go: 'qr' })));
    const kind = /^(news|moment|decision|event|custom|other)$/.test(b.kind) ? b.kind : 'other', msg = msgOf(b, 'jnd-' + kind + (kind === 'decision' || kind === 'custom' ? '-' + Date.now() : ''));
    // v61: «جرّبه عليّ» يروح لأجهزة المشرف بس، والنوع الموقوف من اللوحة ما يرسل للأسرة
    const test = b.to === 'me', c = await pcfg(env);
    if (!test && c.on[kind] === false) return json(req, { ok: true, sent: 0, off: true });
    let pick = null;
    if (test) pick = m => m.admin === true;
    else if (b.to && Array.isArray(b.to.pids)) { const set = new Set(b.to.pids.map(pidOk).filter(Boolean).slice(0, 600)); if (!set.size) return json(req, { ok: true, sent: 0 }); pick = m => pidsOf(m).some(q => set.has(q)); }
    else if (b.to !== 'all') return json(req, { error: 'to' }, 400);
    const ids = await listIds(env, pick), r = await deliver(env, ids, msg);
    const src = { news: 'news', moment: 'mom', decision: 'dec', custom: 'me', event: 'me', other: 'me' }[kind];
    if (!test) await logPush(env, src, kind === 'news' ? 'خبر جديد: ' + msg.body : kind === 'moment' ? 'لحظة جديدة من الأسرة' : msg.title, r, ids.length);
    return json(req, { ok: true, total: ids.length, test, ...r });
  }
  if (u.pathname === '/admin/push/cfg') {
    if (limited('n' + ip, 30, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!await verifyAdmin(env, req)) return json(req, { error: 'auth' }, 401);
    return json(req, { ok: true, cfg: await pcfgSet(env, b) });
  }
  // v68: المشرف يسأل: هالأجهزة (d…) لمين؟ (آخر فرد سجّل دخوله منها). عشان تفاعل «زائر غير مسجّل» ينعرف اسمه إذا الجهاز سجّل بعدها
  if (u.pathname === '/admin/devpids') {
    if (limited('dp' + ip, 20, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!await verifyAdmin(env, req)) return json(req, { error: 'auth' }, 401);
    const L = (Array.isArray(b.devs) ? b.devs : []).filter(x => typeof x === 'string' && /^[a-z0-9]{6,40}$/i.test(x)).slice(0, 60), map = {};
    for (const d of L) { const r = await env.SUBS.getWithMetadata('dv:' + d).catch(() => null), pp = r && r.metadata && pidOk(r.metadata.p); if (pp) map[d] = pp; }
    return json(req, { ok: true, map });
  }
  if (u.pathname === '/err') { const r = await errPost(req, env, b, ip);
    // v62: «صحة المنصة»: خلل جديد ما شفناه قبل يوصل المشرف، مرة في اليوم كحد أعلى
    if (r && r.fresh && HL.day !== dayOf()) { HL.day = dayOf(); ctx.waitUntil((async () => { if ((await pcfg(env)).on.health) await toAdmins(env, 'صحة المنصة: ظهر خلل جديد', 'التفاصيل في لوحة المشرف: «الأدوات ← صحة المنصة»', 'jnd-admin-health', 'hl:' + dayOf()); })().catch(() => null)); }
    return json(req, { ok: true, n: r.n }); }
  if (u.pathname === '/admin/pp') {
    if (limited('n' + ip, 30, 60e3)) return json(req, { error: 'rate' }, 429);
    if (!await verifyAdmin(env, req)) return json(req, { error: 'auth' }, 401);
    const r = await ppAdmin(env, b); return json(req, r, r.error ? 400 : 200);
  }
  if (u.pathname === '/pp/del') { if (limited('p' + ip, 10, 3600e3)) return json(req, { error: 'rate' }, 429); return json(req, await ppSelfDel(env, b)); }
  if (u.pathname === '/hello') {
    if (limited('h' + ip, 30, 3600e3) || limited('hall', 1200, 60e3)) return json(req, { ok: true, rate: true });
    const r = await hello(env, b); return json(req, r, r.error ? 400 : 200);
  }
  if (u.pathname === '/rsvp') {
    if (limited('r' + ip, 20, 3600e3) || limited('rall', 600, 60e3)) return json(req, { ok: true, rate: true });
    const r = await rsvPost(env, b); return json(req, r, r.error ? 400 : 200);
  }
  if (u.pathname === '/visitor-event') {
    // نص ثابت للمشرفين فقط، وبدون أي نص من الزائر. حد صارم لكل IP، وحد عام يمنع الإغراق
    if (!(await pcfg(env)).on.inbox) return json(req, { ok: true, sent: 0, off: true });
    if (limited('v' + ip, 3, 3600e3) || limited('vall', 20, 3600e3) || await kvLimited(env, 'rl:v:' + ip, 3) || await kvLimited(env, 'rl:vall', 20)) return json(req, { ok: true, sent: 0, rate: true });
    const sug = b.kind === 'sug', ty = sug ? 'sug' : (VT[b.t] ? b.t : 'req'), ck = sug ? 'sug' : VT[ty][0], cf = await pcfg(env);
    if (cf.on[ck] === false) return json(req, { ok: true, sent: 0, off: true });
    const msg = msgOf(sug ? { title: 'وصل اقتراح جديد', body: 'فيه اقتراح جديد بانتظار قرارك في لوحة المشرف', url: './#admin' } : { title: VT[ty][1], body: VT[ty][2], url: './#admin' }, 'jnd-admin-inbox');
    const ids = await listIds(env, m => m.admin === true);
    ctx.waitUntil(deliver(env, ids, msg)); return json(req, { ok: true });
  }
  return json(req, { error: 'not found' }, 404);
}
export default {
  fetch: (req, env, ctx) => handle(req, env, ctx).catch(e => json(req, { error: 'server' }, 500)),
  scheduled: (ev, env, ctx) => { const h = new Date(ev.scheduledTime).getUTCHours();
    ctx.waitUntil(remind(env, ev.scheduledTime).catch(() => null));
    if (h === 3) ctx.waitUntil(mdUsage(env).catch(() => null));
    if (h === 5) ctx.waitUntil(stats(env).catch(() => null));   // يكتب إجمالي أمس في vd: (سجل دائم) حتى لو ما فتح المشرف لوحته
    if (h === 5) ctx.waitUntil(prune(env).catch(() => null));
    if (h === 20) ctx.waitUntil(digest(env, ev.scheduledTime).catch(() => null)); }   // v69: الملخص اليومي 23:59 بتوقيت الرياض (20:59 UTC)، يغطي اليوم كاملاً
};
