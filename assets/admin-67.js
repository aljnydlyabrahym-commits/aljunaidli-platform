/* منصة أسرة الجنيدلي — أدوات المشرف (الإصدار 64)
   يتحمّل من index.html بعد دخول المشرف فقط (admLoad)، والزائر ما يحمّله أبد.
   الكود منقول كما هو من index.html، والدوال المشتركة توصل له من J (نفس الكائنات، مو نسخ). */
window.JNDAdmin = function (J) {
  'use strict';
  const { newsPids, wnCardHtml, wnDoc, wnFor, wnClean, WN_IC, WN_GO, wnSv, bGet, isBig, $, $$, A, AD, AD_TAB, AD_TABS, ARW, ARWB, BKEYS, CC_OCC, GR, HMS, IDB, JND_V, LK, MOM, MOM_CAP, MOM_DAY, MOM_IDX_MAX, MOM_MAX, NOSELF, momOpen, momVcLoad, momWho, MOM_W, MOM_BG, MOM_TXT, momUrl, momYt, momSrc, ppAdm,RJ, ROLE, S, SECS, SEG, SITE0, adOpen, adSave, adScroller, adTop, addRow, admPend, adminIds, afterUnlock, applySite, ar, armDelete, bFmt, bFull, bReqOf, bellBadge, bkDays, bkDue, ccLoad, ccMeta, ccModal, ccPreview, ccTitle, chain, cloudOn, daysTo, daysWord, decOf, descendants, dispName, dnRM, drawRows, dupScan, errOpen, esc, evSorted, evTitle, gStr, gateId, gateNode, go, grActive, grList, greetOpen, hStr, hasPh, hp, isAdmin, iso, lineage, logIt, meRender, momClean, momCloud, momDay0, momImg, momList, momLogo, mqDays, mqT, nCount, nDate, newsSorted, norm, nz, openEvent, openNewsEd, phDisp, quad, refresh, relTag, reload, removeEvent, rjOpen, rqBind, rqDone, rqRerender, rsGen, rsSub, rsWhen, saveEvents, saveNews, saveReqs, saveRows, saveSugs, sd, search, segHtml, sgOpen, stPill, stamp, sv, t12, toLat, toast, today, treeFocus, upcoming, utc, wday, ymd } = J;
  function decideBirth(r, ok, why) {
    const p = S.byId[r.pid];
    if (ok) {
      const row = S.rows.find(x => String(x.id) === String(r.pid)); if (!row) { toast('الشخص مو موجود'); return; }
      row.birth = String(r.y); row.bfull = r.m ? `${r.y}-${r.m}-${r.d || 0}` : null;
      (S.reqs || []).forEach(x => { if (x !== r && x.type === 'birth' && x.status === 'pending' && String(x.pid) === String(r.pid)) { x.status = 'no'; stamp(x, 'no', 'اعتمدنا تاريخ ثاني لنفس الشخص'); } });
      r.status = 'ok'; stamp(r, 'ok'); saveRows(); logIt('تاريخ ميلاد', `${p ? lineage(p, 3) : ''} ← ${bFmt(r.y, r.m, r.d)}`); saveReqs(); AD.just.add(String(r.id)); refresh(); bellBadge(); try { J.rqPush && J.rqPush(r); } catch (e) { } toast('تمت الموافقة، واعتمدنا التاريخ');
    } else { r.status = 'no'; stamp(r, 'no', why); saveReqs(); rqDone(r); toast('لم تتم الموافقة، وبلّغنا صاحب الطلب'); }
  }
  function saveAdmins(ids, msg) { try { localStorage.setItem('jnd-admins', JSON.stringify(ids)); } catch (e) { } logIt('المشرفون', msg); adminRender(); toast('انحفظت قائمة المشرفين'); }
  function supHTML() {
    const ids = adminIds(), me = String(gateId());
    const rows = ids.map(id => { const n = S.byId[id]; if (!n) return ''; const self = id === me;
      return `<div class="ad-row"><span class="ad-av">${esc((n.name || '؟')[0])}</span><div class="ad-rt"><b>${esc(quad(n))}</b><small>${self ? 'أنت' : 'مشرف'}</small></div><div class="ad-btns"><button type="button" class="del" data-supd="${esc(id)}" title="${ids.length < 2 ? 'لازم يبقى مشرف واحد على الأقل' : self ? 'ما تقدر تشيل نفسك' : 'شيله من المشرفين'}" aria-label="شيله من المشرفين" ${ids.length < 2 || self ? 'disabled' : ''}>${sv('trash')}</button></div></div>`; }).join('');
    return `<p class="as-note" style="margin-top:0">اللي هنا يقدرون يدخلون اللوحة بكلمة المرور.</p>
      <div class="ad-list" id="sup-list">${rows || '<p class="ad-empty">ما حددت مشرفين، فأي أحد معه كلمة المرور يقدر يدخل.</p>'}</div>
      <div class="ad-q" style="margin-top:10px">${sv('search')}<input id="sup-q" placeholder="ابحث عن الاسم الرباعي" aria-label="ابحث عن الاسم الرباعي" autocomplete="off"></div><div id="sup-res" class="ad-list"></div>`;
  }
  function bindSup() {
    $$('#ad-s-sup [data-supd]').forEach(b => b.onclick = () => armDelete(b, () => { const id = b.dataset.supd, ids = adminIds().filter(x => x !== id); if (!ids.length) return; saveAdmins(ids, 'إزالة مشرف: ' + quad(S.byId[id])); }));
    const q = $('#sup-q'); if (!q) return;
    q.oninput = () => {
      const v = nz(q.value); const box = $('#sup-res'); if (!box) return; if (v.length < 2) { box.innerHTML = ''; return; }
      const cur = adminIds(), hits = S.all.filter(n => n.link === 'مؤكد' && chain(n).length >= 4 && !cur.includes(String(n.id)) && nz(quad(n)).includes(v)).slice(0, 8);
      box.innerHTML = hits.length ? hits.map(n => `<div class="ad-row"><span class="ad-av">${esc((n.name || '؟')[0])}</span><div class="ad-rt"><b>${esc(quad(n))}</b></div><div class="ad-btns"><button type="button" data-supa="${esc(n.id)}" title="أضفه مشرفاً" aria-label="أضفه مشرفاً">${sv('plus')}</button></div></div>`).join('') : '<p class="ad-empty">ما لقينا اسم مؤكد بهالبحث</p>';
      $$('#sup-res [data-supa]').forEach(b => b.onclick = () => { const n = S.byId[b.dataset.supa]; saveAdmins(adminIds().concat(String(n.id)), 'إضافة مشرف: ' + quad(n)); });
    };
  }
  function phAdminCard() {
    if (!cloudOn() || !window.JNDKey) return '';
    const pk = JNDKey.hasPk(), sk = JNDKey.hasSk();
    if (pk && sk) return '';   // الحماية شغّالة: تطلع تنبيه أخضر هادي في «بانتظارك»
    return `<div class="al bad al-col" id="ph-card">${sv('shield')}<span><b>حماية أرقام الواتس ${!pk ? 'مو شغّالة' : 'مقفلة على هالجهاز'}</b>${!pk ? 'ما فعّلت الحماية للحين. اكتب كلمة مرور المشرف (نفس كلمة دخولك) مرة وحدة، وبعدها كل الأرقام تنحفظ مشفّرة.' : 'الأرقام مشفّرة. اكتب كلمة مرور المشرف عشان تنفتح على هالجهاز.'}</span>
      <div class="ph-row"><input id="ph-pw" type="password" autocomplete="current-password" placeholder="كلمة مرور المشرف" aria-label="كلمة مرور المشرف" dir="ltr"><button type="button" id="ph-go">${!pk ? 'فعّل الحماية' : 'افتح الأرقام'}</button></div><p class="ph-err" id="ph-err" hidden></p>
      ${pk && !sk ? '<button class="ph-reset" id="ph-reset" type="button">نسيت كلمة المرور؟ ابدأ الحماية من جديد (الأرقام القديمة ما تنفتح)</button>' : ''}</div>`;
  }
  function phBind() {
    const go = $('#ph-go'); if (!go) return; const err = m => { const e = $('#ph-err'); if (e) { e.textContent = m; e.hidden = !m; } };
    const run = async force => { const pw = ($('#ph-pw') || {}).value; if (!pw) { err('اكتب كلمة المرور'); return; } go.disabled = true; err('');
      try { if (window.JNDCloud && JNDCloud.verify) await JNDCloud.verify(pw); } catch (e) { err('كلمة المرور غير صحيحة'); go.disabled = false; return; } if (window.JNDPush) JNDPush.refresh(S.me ? S.me.id : null);
      const hadPk = JNDKey.hasPk(), r = await JNDKey.unlock(pw, force);
      if (r === 'bad') { err('كلمة المرور ما تطابق اللي فعّلت فيها الحماية. إذا غيّرتها اضغط «ابدأ الحماية من جديد»'); go.disabled = false; return; }
      toast(r === 'nocrypto' ? 'المتصفح ما يدعم التشفير' : hadPk && !force ? 'انفتحت الأرقام' : 'تفعّلت حماية الأرقام'); await afterUnlock(r || 'ok'); };
    go.onclick = () => run(false); const rs = $('#ph-reset'); if (rs) rs.onclick = () => arm2(rs, 'متأكد؟ الأرقام القديمة ما تنفتح', () => run(true));
  }
  // نص مشاركة التهنئة للقروب: بدون رابط الموقع (القاعدة: لا رابط على محتوى التهنئة المشارك)
  const grText = g => `${GR[g.k].hi}\nبطاقة كل واحد منكم جاهزة باسمه في منصة الأسرة، تلقونها في الرئيسية.\nأسرة الجنيدلي`;
  function arm2(btn, label, fn) { if (btn.dataset.armed) { fn(); return; } btn.dataset.armed = 1; const old = btn.innerHTML; btn.classList.add('armed'); btn.innerHTML = `<b>${label}</b><small>اضغط مرة ثانية</small>`;
    setTimeout(() => { if (document.body.contains(btn)) { delete btn.dataset.armed; btn.classList.remove('armed'); btn.innerHTML = old; } }, 4000); }
  function grSend(k) { const L = grList().slice(-5); L.push({ id: 'g' + Date.now(), k, at: new Date().toISOString() }); try { localStorage.setItem('jnd-greet', JSON.stringify(L)); } catch (e) { toast('ما انحفظت'); return; }
    logIt('تهنئة الأسرة', GR[k].t); adminRender(); bellBadge(); toast('أرسلنا التهنئة للأسرة'); }
  function grStop() { const L = grList(); const g = L[L.length - 1]; if (!g) return; g.off = true; try { localStorage.setItem('jnd-greet', JSON.stringify(L)); } catch (e) { } logIt('تهنئة الأسرة', 'إيقاف ' + GR[g.k].t); adminRender(); bellBadge(); toast('وقّفنا التهنئة'); }
  function grAdminHtml() {
    const g = grActive(), days = g ? Math.floor((Date.now() - new Date(g.at)) / 864e5) : 0, left = g ? Math.max(1, GR[g.k].days - days) : 0;
    const since = days <= 0 ? 'بدأت اليوم' : days === 1 ? 'من أمس' : days === 2 ? 'من يومين' : `من ${ar(days)} ${days <= 10 ? 'أيام' : 'يوماً'}`;
    const ends = left === 1 ? 'تنتهي غداً' : left === 2 ? 'تنتهي بعد يومين' : `تنتهي بعد ${ar(left)} ${left <= 10 ? 'أيام' : 'يوماً'}`;
    return `<p class="as-note" style="margin:0 0 12px">كل فرد توصله بطاقة باسمه في الجرس والرئيسية.</p>
      ${g ? `<div class="gr-live"><i></i><div><b>التهنئة شغّالة: ${GR[g.k].b}</b><small>${since} · ${ends}</small></div></div>
        <div class="gr-acts"><a class="btn gold" id="gr-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(grText(g))}">شارك في قروب الأسرة</a><button class="btn line" id="gr-copy" type="button">انسخ الرسالة</button><button class="btn line" id="gr-pv" type="button">شوف بطاقتي</button><button class="btn line gr-stop" id="gr-stop" type="button">أوقفها</button></div>` : '<p class="gr-none">ما فيه تهنئة شغّالة الحين</p>'}
      <div class="gr-pick" role="group" aria-label="أرسل تهنئة">${Object.keys(GR).map(k => `<button type="button" class="gr-k" data-grk="${k}"><b>${GR[k].b}</b><small>${g && g.k === k ? 'أرسلها مرة ثانية' : GR[k].d}</small></button>`).join('')}</div>`;
  }
  function grBind() {
    $$('#admin [data-grk]').forEach(b => b.onclick = () => arm2(b, 'أرسلها للأسرة؟', () => grSend(b.dataset.grk)));
    const c = $('#gr-copy'); if (c) c.onclick = async () => { const g = grActive(); if (!g) return; try { await navigator.clipboard.writeText(grText(g)); toast('انتسخت الرسالة'); } catch (e) { toast('ما انتسخت، استخدم زر المشاركة'); } };
    const pv = $('#gr-pv'); if (pv) pv.onclick = () => greetOpen(); const st = $('#gr-stop'); if (st) st.onclick = () => arm2(st, 'متأكد توقفها؟', grStop);
  }
  async function decideReq(id, ok, why) {
    const r = (S.reqs || []).find(x => String(x.id) === String(id)); if (!r) return;
    if (r.type === 'birth') return decideBirth(r, ok, why);
    if (r.type === 'card') return decideCard(r, ok, why);
    try {
      const res = S.cfg.decideRequest ? await S.cfg.decideRequest(r, ok) : null;
      r.status = ok ? 'ok' : 'no'; stamp(r, r.status, why);
      if (ok) { const ev = { id: 'e' + Date.now(), person_id: null, title: r.title, subtitle: null, host: null, date: r.date, time: r.time, venue: r.venue, map: r.map, note: r.note, kind: r.kind, local: true };
        if (r.au) { ev.au = r.au; ev.aul = r.aul; }
        if (res && res.event) Object.assign(ev, res.event);
        else if (S.cfg.addEvent && !S.cfg.decideRequest) { const x = await S.cfg.addEvent(ev); if (x && x.id) Object.assign(ev, x); }
        S.events = (S.events || []).concat(ev); saveEvents(); logIt('موافقة على طلب مناسبة', r.title); }
      saveReqs(); rqDone(r); toast(ok ? 'تمت الموافقة، ونزلت المناسبة للجميع' : 'لم تتم الموافقة، وبلّغنا صاحب الطلب');
    } catch (x) { toast('ما مشى، جرّب مرة ثانية'); }
  }
  // نعيد تنظيف الطلب قبل ما نرسمه (الطلبات تجي من الزوار)
  function ccSafe(sp) {
    const J = window.JCC; sp = sp || {}; const k = CC_OCC.find(o => o.k === sp.occ); if (!k) return null;
    const o = { occ: k.k, g: sp.g === 'f' ? 'f' : 'm', date: J.cleanText(sp.date, 30) };
    if (k.k === 'eid') { o.eid = sp.eid === 'adha' ? 'adha' : sp.eid === 'ramadan' ? 'ramadan' : 'fitr'; const en = J.cleanText(sp.name, 60); if (en && sp.pers === true) { o.name = en; o.pers = true; } else if (en) { o.name = en; const rv = J.cleanArName(sp.rel, 24); if (rv) o.rel = rv; } else o.g = 'm'; return o; }
    o.name = J.cleanText(sp.name, 60); if (!o.name) return null;
    { const rv = J.cleanArName(sp.rel, 24); if (rv) o.rel = rv; else if (sp.self === true && !NOSELF.includes(k.k)) o.self = true; }
    if (k.k === 'birth') { o.mom = sp.mom === true; o.father = J.cleanText(sp.father, 60); o.name = J.cleanArName(sp.name, 20); if (!o.father || o.name.length < 2) return null; }
    if (k.k === 'grad') { o.degree = J.cleanText(sp.degree, 60); if (!o.degree) return null; }
    if (k.k === 'quran') o.hadiths = (Array.isArray(sp.hadiths) ? sp.hadiths : []).filter(id => J.QH.some(h => h.id === id)).slice(0, 2);
    return o;
  }
  async function ccAdminPreview(id) {
    const r = (S.reqs || []).find(x => String(x.id) === String(id)); if (!r || !isAdmin()) return;
    try { await ccLoad(); } catch (e) { toast('ما انحمّلت البطاقات، تأكد من النت وجرّب مرة ثانية'); return; }
    const o = ccSafe(r.spec); if (!o) { toast('بيانات الطلب غير صحيحة'); return; }
    ccModal().classList.add('open'); ccPreview(o, false);
  }
  async function decideCard(r, ok, why) {
    if (!ok) { r.status = 'no'; stamp(r, 'no', why); saveReqs(); rqDone(r); toast('لم تتم الموافقة، وبلّغنا صاحب الطلب'); return; }
    try {
      const J = await ccLoad(), o = ccSafe(r.spec); if (!o) { toast('بيانات الطلب غير صحيحة'); return; }
      const c = await J.make(o, await J.loadLogo(S.cfg.logo || ($('.brand img') || {}).src)), sm = document.createElement('canvas'); sm.width = 720; sm.height = 900;
      const g2 = sm.getContext('2d'); g2.imageSmoothingQuality = 'high'; g2.drawImage(c, 0, 0, 720, 900); const url = sm.toDataURL('image/jpeg', .74);
      if (JSON.stringify(S.news).length + url.length > 800000) { toast('مساحة الأخبار شبه ممتلئة، احذف بعض الأخبار القديمة أول'); return; }
      const n = { id: 'n' + Date.now(), title: ccTitle(o), body: 'تهنئة من أسرة الجنيدلي · قدّمها ' + (r.by || ''), kind: 'تهنئة', pinned: false, date: new Date().toISOString(), images: [url] };
      if (S.cfg.saveNews) { const x = await S.cfg.saveNews(n, [{ url }], false); if (x) Object.assign(n, x); }
      const old = S.news.slice(); S.news = S.news.concat(n); try { saveNews(); } catch (e) { S.news = old; return; }
      r.status = 'ok'; stamp(r, 'ok'); saveReqs(); logIt('نشر بطاقة تهنئة', n.title); rqDone(r); toast('تمت الموافقة، ونزلت البطاقة في أخبار الأسرة');
    } catch (e) { console.error(e); toast('ما مشى، جرّب مرة ثانية'); }
  }
  const CHV = '<svg class="arw" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 6l-6 6 6 6"/></svg>';
  // نسخة العرض: تجمع تعديلات الجهاز في نص مختصر يُرسل لـ Claude ليثبّتها في الرابط
  function exportLog() {
    const l = S.log || []; if (!l.length) { toast('السجل فاضي — ما فيه شي يتصدّر'); return; }
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""').replace(/\r?\n/g, ' ') + '"';
    const f = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-CA') + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
    const rows = [['التاريخ والوقت', 'نوع التعديل', 'التفاصيل', 'بواسطة'].map(q).join(',')].concat(l.map(x => [f(x.at), logA(x.action), x.text, x.by || ''].map(q).join(',')));
    const blob = new Blob(['\ufeff' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' }), u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = 'سجل-تعديلات-الجنيدلي-' + new Date().toLocaleDateString('en-CA') + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    toast(`نزل السجل (${nCount(l.length, ['تعديل واحد', 'تعديلين', 'تعديلات', 'تعديلاً'])})، ويفتح في إكسل`);
  }
  function exportChanges() {
    const F = ['name', 'father_id', 'gender', 'link', 'birth', 'bfull', 'note', 'dead', 'dy'], orig = {}, cur = {};
    S.original.rows.forEach(r => orig[r.id] = r); S.rows.forEach(r => cur[r.id] = r);
    const add = S.rows.filter(r => !orig[r.id]).map(r => ({ id: r.id, father_id: r.father_id, name: r.name, gender: r.gender, birth: r.birth || null }));
    const del = S.original.rows.filter(r => !cur[r.id]).map(r => r.id);
    const upd = S.rows.filter(r => orig[r.id]).map(r => { const d = {}; F.forEach(f => { if ((r[f] ?? null) !== (orig[r.id][f] ?? null)) d[f] = r[f] ?? null; }); return Object.keys(d).length ? Object.assign({ id: r.id }, d) : null; }).filter(Boolean);
    const oe = {}; S.original.events.forEach(e => oe[e.id] = JSON.stringify(Object.assign({}, e, { invite: !!e.invite })));
    const strip = e => { const x = Object.assign({}, e); x.invite = e.invite ? (oe[e.id] && JSON.parse(oe[e.id]).invite ? 'نفس الدعوة' : 'صورة جديدة') : null; delete x.local; delete x.inviteFile; return x; };
    const evs = S.events.map(strip).filter(e => oe[e.id] !== JSON.stringify(Object.assign({}, e, { invite: e.invite === 'نفس الدعوة' })));
    const evDel = S.original.events.filter(e => !S.events.some(x => String(x.id) === String(e.id))).map(e => e.id);
    const out = { v: 1, add, upd, del, events: evs, eventsDel: evDel };
    const n = add.length + upd.length + del.length + evs.length + evDel.length;
    if (!n) { toast('ما فيه تعديلات جديدة على جهازك'); return; }
    const txt = 'تعديلات موقع الجنيدلي:\n' + JSON.stringify(out);
    $('#ex-n').textContent = nCount(n, ['تعديل واحد', 'تعديلين', 'تعديلات', 'تعديلاً']) + (evs.some(e => e.invite === 'صورة جديدة') ? ' — وفيه صورة دعوة جديدة، أرسلها مع النص' : '');
    $('#ex-t').value = txt; $('#exm').classList.add('open');
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('انسخ النص — جاهز للإرسال'), () => { $('#ex-t').select(); });
  }
  /* تعديل وحذف فرد */
  const ED = {};
  function openEdit(n) {
    ED.dupOk = false; ED.n = n; ED.father = n.parent || null;
    $('#ed-who').textContent = lineage(n, 6);
    $('#ed-dead').checked = !!n.dead; $('#ed-dy').value = n.dy || ''; $('#ed-dyw').hidden = !n.dead;
    $('#ed-name').value = n.name; $('#ed-birth').value = n.birth || ''; $('#ed-note').value = n.note || ''; $('#ed-link').value = n.link || 'محتمل';
    $$('#ed-gender button').forEach(b => b.classList.toggle('on', b.dataset.g === (n.gender || 'male')));
    $('#ed-fq').value = ''; $('#ed-fres').innerHTML = ''; drawEdFather();
    const del = $('#ed-del'); del.disabled = !n.parent || n.kids.length > 0; delete del.dataset.armed; del.classList.remove('armed'); del.textContent = 'حذف من الشجرة';
    $('#ed-del-note').textContent = !n.parent ? 'الجد الأول ما ينحذف.' : n.kids.length ? `له أبناء في الشجرة (${ar(n.kids.length)})؛ احذفهم أو انقلهم لأب ثاني أول.` : 'الحذف نهائي، وينسجل في سجل التعديلات.';
    $('#edm').classList.add('open');
  }
  function drawEdFather() { $('#ed-father').innerHTML = ED.father ? `<b>${esc(lineage(ED.father, 5))}</b>` : '<b>— الجد الأول —</b>'; }
  function bindEdit() {
    $('#ed-dead').onchange = () => { $('#ed-dyw').hidden = !$('#ed-dead').checked; if (!$('#ed-dead').checked) $('#ed-dy').value = ''; };
    $$('#ed-gender button').forEach(b => b.onclick = () => $$('#ed-gender button').forEach(x => x.classList.toggle('on', x === b)));
    $('#ed-fq').addEventListener('input', () => {
      const bad = new Set([ED.n.id, ...descendants(ED.n).map(d => d.id)]);
      const res = search($('#ed-fq').value).filter(x => !bad.has(x.id)).slice(0, 6);
      $('#ed-fres').innerHTML = res.map(x => `<button type="button" data-id="${x.id}"><span style="flex:1;min-width:0"><b>${esc(x.name)}</b> ${x.parent ? 'بن ' + esc(chain(x).slice(1, 5).map(dispName).join(' بن ').replace(' بن آل جنيدلي', ' آل جنيدلي')) : ''}</span>${relTag(x)}</button>`).join('');
      $$('#ed-fres button').forEach(b => b.onclick = () => { ED.father = S.byId[b.dataset.id]; $('#ed-fq').value = ''; $('#ed-fres').innerHTML = ''; drawEdFather(); });
    });
    $('#ed-form').addEventListener('submit', async e => {
      e.preventDefault(); const n = ED.n, name = $('#ed-name').value.trim();
      if (!name) { toast('اكتب الاسم'); return; }
      { const fa = ED.father, g0 = $('#ed-gender .on').dataset.g; const same = fa ? fa.kids.filter(k => k !== n && norm(k.name) === norm(name) && (k.gender === 'female') === (g0 === 'female')) : [];
        if (same.length && !ED.dupOk) { ED.dupOk = true; toast(`«${name}» موجود أصلاً تحت ${dispName(fa)}. تأكد إنه شخص آخر ثم اضغط «حفظ» مرة ثانية`); return; } }
      const data = { name, gender: $('#ed-gender .on').dataset.g, father_id: ED.father ? ED.father.id : null, link: $('#ed-link').value,
        birth: $('#ed-birth').value.trim() || null, note: $('#ed-note').value.trim() || null,
        dead: $('#ed-dead').checked ? 1 : null, dy: $('#ed-dead').checked ? (toLat($('#ed-dy').value.trim()).replace(/\D/g, '').slice(0, 4) || null) : null };
      data.bfull = n.bfull && String(n.bfull).split('-')[0] === toLat(data.birth) ? n.bfull : null;
      try { if (S.cfg.updatePerson) await S.cfg.updatePerson(n, data);
        const row = S.rows.find(r => String(r.id) === String(n.id)); Object.assign(row, data, { name_c: 'واضح' });
        const moved = n.parent && String(n.parent.id) !== String(data.father_id);
        logIt('تعديل', `${lineage(n, 3)}${name !== n.name ? ` ← ${name}` : ''}${moved ? ` (نُقل تحت ${ED.father.name})` : ''}${(data.dead ? 1 : 0) !== (n.dead ? 1 : 0) ? (data.dead ? (data.gender === 'female' ? ' (سُجّلت متوفاة)' : ' (سُجّل متوفى)') : ' (أُلغي تسجيل الوفاة)') : ''}`);
        $('#edm').classList.remove('open'); refresh(n.id); saveRows(); if (S.view === 'tree') treeFocus(S.sel); toast('انحفظ التعديل'); }
      catch (x) { toast('ما انحفظ، جرّب مرة ثانية'); }
    });
    $('#ed-addk').onclick = () => { const n = ED.n; if (!n) return; $('#edm').classList.remove('open'); openAdd(n); };
    $('#ed-del').onclick = () => armDelete($('#ed-del'), async () => {
      const n = ED.n, f = n.parent;
      try { if (S.cfg.deletePerson) await S.cfg.deletePerson(n);
        S.rows = S.rows.filter(r => String(r.id) !== String(n.id)); logIt('حذف', lineage(n, 4));
        $('#edm').classList.remove('open'); refresh(f.id); saveRows(); toast(`انحذف ${n.name}`); }
      catch (x) { toast('ما انحذف، جرّب مرة ثانية'); }
    });
  }
  const bkLv = () => { const d = bkDays(); return d <= 7 ? 'ok' : d <= 14 ? 'warn' : 'bad'; };
  // الجوالات تبقى مشفّرة في النسخة: أي رقم مكشوف قديم (من قبل الحماية) ما يدخل النسخة أبداً، والمشفّر (phc) يدخل كما هو
  function bkSafe(v) {
    let L; try { L = JSON.parse(v); } catch (e) { return v; } if (!Array.isArray(L)) return v; let ch = 0;
    L = L.map(x => { if (x && x.phone) { ch = 1; const y = Object.assign({}, x); delete y.phone; return y; } return x; });
    return ch ? JSON.stringify(L) : v;
  }
  function bkDownload() {
    try {
      const data = {}; BKEYS.forEach(k => { const v = localStorage.getItem(k); if (v != null) data[k] = v; });
      const fb = { 'jnd-rows': S.rows, 'jnd-events-all': S.events || [], 'jnd-news': S.news || [], 'jnd-reqs': S.reqs || [], 'jnd-sugs': S.sugs || [], 'jnd-log': S.log || [], 'jnd-site': S.site };
      Object.keys(fb).forEach(k => { if (data[k] == null && fb[k] != null) data[k] = JSON.stringify(fb[k]); });
      for (const k of ['jnd-reqs', 'jnd-sugs']) if (data[k]) data[k] = bkSafe(data[k]);
      const d = new Date(), name = `نسخة-أسرة-الجنيدلي-${ymd(d)}.json`;
      const blob = new Blob([JSON.stringify({ app: 'jnd', v: 2, ver: JND_V, at: d.toISOString(), people: S.rows.length, keys: Object.keys(data), data })], { type: 'application/json' }), u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
      try { localStorage.setItem('jnd-bk-at', String(Date.now())); localStorage.removeItem('jnd-bk-snz'); } catch (e) { }
      toast('نزلت النسخة الاحتياطية'); bellBadge(); if (S.view === 'admin') adminRender(); return true;
    } catch (e) { toast('ما نزلت النسخة، جرّب مرة ثانية'); return false; }
  }
  const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
  function scrollKeep() {
    const els = []; for (let e = $('#admin'); e; e = e.parentElement) if (e.scrollTop > 0) els.push([e, e.scrollTop]);
    const y = window.scrollY; return () => requestAnimationFrame(() => { els.forEach(([e, t]) => { e.scrollTop = t; }); window.scrollTo(0, y); });
  }
  function setStatus(id, link) {
    if (!isAdmin() || !LK[link]) return;
    const row = S.rows.find(r => String(r.id) === String(id)), n = S.byId[id]; if (!row || !n || row.link === link) return;
    const keep = scrollKeep(), lab = SEG.find(x => x[0] === link)[2];
    row.link = link; saveRows(); logIt('تعديل', 'تغيير حالة «' + n.name + '» إلى ' + lab); AD.open = null;
    refresh(S.sel ? S.sel.id : undefined); keep(); toast('انحفظت الحالة: ' + lab);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-pst]'); if (!b) return;
    const id = b.dataset.pid != null ? b.dataset.pid : (S.sel && S.sel.id); if (id != null) setStatus(id, b.dataset.pst); });
  /* ── الشجرة: قائمة الأفراد (البحث والحالة). الحالة سطر مستقل تحت النسب، فما تزاحم الاسم ── */
  const SL = { ok: 'مؤكد', pr: 'غير مؤكد', un: 'غير واضح' }, SLP = { ok: 'مؤكدة', pr: 'غير مؤكدة', un: 'غير واضحة' };
  const NP = ['فرد واحد', 'فردين', 'أفراد', 'فرداً'];
  function adDraw() {
    const el = $('#ad-list'); if (!el) return;
    const all = S.all.filter(n => !n.pending), q = norm(AD.q), f = AD.st || 'all';
    const list = (q || f !== 'all') ? all.filter(n => (f === 'all' || n.lk === f) && (!q || norm(lineage(n, 5)).includes(q))) : [];
    const empty = f === 'all' ? (q ? 'ما لقينا الاسم، جرّب اسمه واسم أبوه' : '') : (q ? 'ما فيه اسم بهالحالة يطابق بحثك' : f === 'ok' ? 'ما فيه أسماء مؤكدة' : `<span class="ad-done">${sv('check')}</span>ما فيه أسماء ${SLP[f]}، كل شي تمام`);
    const rest = list.length - AD.limit;
    el.innerHTML = (!q && f === 'all') ? '<p class="ad-empty">اكتب الاسم واسم أبوه، مثل: فهد بن عثمان</p>' : !list.length ? `<p class="ad-empty">${empty}</p>` :
      (f !== 'all' ? `<p class="ad-count ad-flt"><span>${q ? '' : nCount(list.length, NP) + ' · '}${SL[f]}</span><button type="button" data-adst="all">اعرض الكل</button></p>` : '') +
      `<div class="pl">${list.slice(0, AD.limit).map(n => `<div class="pl-r"><span class="pl-av">${esc(dispName(n)[0])}</span><div class="pl-t"><b>${esc(dispName(n))}</b>${relTag(n)}<small>${esc(lineage(n))}</small>
        <button type="button" class="pl-st ast-${n.lk}" data-adss="${esc(n.id)}" aria-expanded="${AD.open === String(n.id)}" aria-label="الحالة: ${SL[n.lk]}، غيّرها"><i></i>${SL[n.lk]}</button>
        </div>
        <div class="pl-b"><button type="button" data-ed="${esc(n.id)}" title="عدّل" aria-label="عدّل">${sv('pen')}</button><button type="button" data-gox="${esc(n.id)}" title="شوفه في الشجرة" aria-label="شوفه في الشجرة">${sv('locate')}</button></div>
        ${AD.open === String(n.id) ? `<div class="ad-seg-w"><small>الحالة:</small>${segHtml(n.link, n.id)}</div>` : ''}</div>`).join('')}</div>`
      + (rest > 0 ? `<button type="button" class="ad-more" id="ad-more">اعرض ${ar(Math.min(25, rest))} زيادة</button>` : '');
    $$('#admin [data-adh]').forEach(b => b.setAttribute('aria-pressed', String(AD.tab === 'tree' && b.dataset.adh === AD.st)));
  }
  /* ── قوائم الصفوف (ما تنرسم إلا لما ينفتح الصف) ── */
  function adEvList() {
    const up = upcoming(), past = evSorted().filter(e => daysTo(e.date) < 0).reverse();
    const row = e => { const d = daysTo(e.date), h = sd(() => hp(utc(e.date))) || {};
      return `<div class="ad-row"><span class="ad-d ${d < 0 ? 'past' : ''}"><b>${h.d ? ar(h.d) : ''}</b><small>${HMS[h.m - 1] || ''}</small></span>
        <div class="ad-rt"><b>${esc(evTitle(e))}</b><small>${d < 0 ? 'فاتت' : esc(daysWord(d))}${e.venue ? ' · ' + esc(e.venue) : ''}</small></div>
        <div class="ad-btns"><button type="button" data-eve="${esc(e.id)}" title="عدّل" aria-label="عدّل المناسبة">${sv('pen')}</button><button type="button" class="del" data-evd="${esc(e.id)}" title="احذف" aria-label="احذف المناسبة">${sv('trash')}</button></div></div>`; };
    return (up.length ? (AD.evAll ? up : up.slice(0, 5)).map(row).join('') + (up.length > 5 ? `<button type="button" class="ad-more" data-adx="evAll">${AD.evAll ? 'اعرض أقل' : `اعرض الكل (${ar(up.length)})`}</button>` : '')
      : '<p class="ad-empty">ما فيه مناسبات قادمة للحين</p>')
      + (past.length ? `<button type="button" class="ad-sub" data-adx="evPast" aria-expanded="${AD.evPast}"><span>المناسبات الماضية (${ar(past.length)})</span><span class="chev">${CHEV}</span></button>${AD.evPast ? `<div class="ad-list">${past.map(row).join('')}</div>` : ''}` : '');
  }
  function adNwList() {
    const L = newsSorted();
    if (!L.length) return '<p class="ad-empty">ما فيه أخبار للحين</p>';
    return (AD.nwAll ? L : L.slice(0, 5)).map(n => `<div class="ad-row">${n.images && n.images[0] ? `<img class="ad-img" src="${esc(n.images[0])}" alt="" loading="lazy">` : `<span class="ad-d ad-ic">${sv('news')}</span>`}
      <div class="ad-rt"><b>${esc(n.title)}</b><small>${esc(n.kind || 'خبر')} · ${esc(nDate(n.date))}${n.pinned ? ' · مثبّت' : ''}</small></div>
      <div class="ad-btns"><button type="button" data-ned="${esc(n.id)}" title="عدّل" aria-label="عدّل الخبر">${sv('pen')}</button><button type="button" class="del" data-ndel="${esc(n.id)}" title="احذف" aria-label="احذف الخبر">${sv('trash')}</button></div></div>`).join('')
      + (L.length > 5 ? `<button type="button" class="ad-more" data-adx="nwAll">${AD.nwAll ? 'اعرض أقل' : `اعرض الكل (${ar(L.length)})`}</button>` : '');
  }
  function dupBody(L) {
    const tw = n => n === 2 ? 'مرتين' : `${ar(n)} ${n <= 10 ? 'مرات' : 'مرة'}`;
    const items = L.map(x => x.t === 'p'
      ? `<div class="dp-it"><h5>${esc(x.g[0].name)}<em>${tw(x.g.length)} تحت ${esc(dispName(x.f))}</em></h5>${x.g.map(n => `<div class="dp-row"><span>${esc(chain(n).slice(0, 3).map(dispName).join(' بن '))}<small class="dp-k">${n.kids.length ? 'أبناؤه: ' + esc(n.kids.slice(0, 3).map(k => k.name).join('، ')) + (n.kids.length > 3 ? `، وغيرهم (${ar(n.kids.length - 3)})` : '') : 'ما له أبناء مسجّلين'}${n.birth ? ' · مواليد ' + esc(n.birth) : ''}${n.pending ? ' · بانتظار الاعتماد' : ''} · رقمه ${esc(n.id)}</small></span><button type="button" data-dped="${esc(n.id)}">عدّل</button><button type="button" data-dptr="${esc(n.id)}">شوفه في الشجرة</button></div>`).join('')}<div class="dp-row"><span>إذا كانوا أشخاص مختلفين:</span><button type="button" data-dpok="${esc(x.k)}">مو تكرار</button></div></div>`
      : `<div class="dp-it"><h5>${esc(evTitle(x.g[0]))}<em>مناسبة مكررة · ${esc(sd(() => hStr(x.g[0].date)))}</em></h5><p class="as-note" style="margin:0">${nCount(x.g.length, ['مناسبة واحدة', 'مناسبتين', 'مناسبات', 'مناسبة'])} بنفس العنوان والتاريخ. احذف المكرر من «المناسبات».</p><div class="dp-row"><span>إذا كانت مناسبات مختلفة:</span><button type="button" data-dpok="${esc(x.k)}">مو تكرار</button></div></div>`).join('');
    return `<p class="as-note" style="margin-top:0">أسماء متشابهة تحت نفس الأب، ومناسبات متطابقة. راجعها قبل لا تحذف.</p>${L.length ? items : `<p class="dp-ok">${sv('check')}ما فيه تكرار، كل شي تمام</p>`}`;
  }
  const AD_LAZY = { ev: ['#ad-lz-ev', adEvList], nw: ['#ad-lz-nw', adNwList], dup: ['#ad-lz-dup', () => dupBody(dupScan())], log: ['#ad-log', () => logHTML(S.log || [])] };
  function adFill(k) {
    const z = AD_LAZY[k], el = z && $(z[0]); if (!el) return; el.innerHTML = z[1]();
    if (k === 'log' && S.cfg.logUrl) fetch(S.cfg.logUrl, { headers: { Accept: 'application/json' } }).then(r => r.json()).then(l => { const x = $('#ad-log'); if (x && Array.isArray(l)) x.innerHTML = logHTML(l); }).catch(() => { });
  }
  async function sugAct(b, st, msg, why0) {
    const id = b.dataset.sgr || b.dataset.sgd || b.dataset.sgn, x = (S.sugs || []).find(y => String(y.id) === String(id)); if (!x) return;
    const why = st === 'no' ? (why0 || '') : '';
    try { if (S.cfg.markSuggestion) await S.cfg.markSuggestion(x, st); x.status = st; stamp(x, st === 'review' ? 'review' : st, why); saveSugs(); AD.just.add(String(x.id)); rqRerender(); toast(msg);
      if (st === 'done' && x.kind === 'إضافة مولود') setTimeout(() => { try { openNewsEd(null, { title: 'مبروك المولود الجديد', body: x.text || '', kind: 'مولود', au: x.au }); } catch (e) { } }, 500); }
    catch (er) { toast('ما مشى، جرّب مرة ثانية'); }
  }
  function sugBind(root) {
    if (!root) return;
    $$('[data-sgr]', root).forEach(b => b.onclick = () => sugAct(b, 'review', 'صار قيد المراجعة، وبلّغنا صاحب الاقتراح'));
    $$('[data-sgd]', root).forEach(b => b.onclick = () => sugAct(b, 'done', 'تمت الموافقة، وبلّغنا صاحب الاقتراح'));
    $$('[data-sgn]', root).forEach(b => b.onclick = () => rjOpen(b, why => sugAct(b, 'no', 'لم تتم الموافقة، وبلّغنا صاحب الاقتراح', why)));
  }
  // نحفظ سبب الرفض المكتوب عشان إعادة الرسم ما تمسحه
  const whyKeep = root => { const w = {}; $$('.rj', root).forEach(f => { const r = $('input[type=radio]:checked', f); if (!f.hidden || r) w[f.dataset.rj] = { open: !f.hidden, v: r && r.value, t: $('.rj-t', f).value }; });
    return () => $$('.rj', root).forEach(f => { const k = w[f.dataset.rj]; if (!k) return; if (k.v != null) { const r = $$('input[type=radio]', f).find(x => x.value === k.v); if (r) r.checked = true; } $('.rj-t', f).value = k.t || '';
      if (k.open) { const a = f.closest('article'), b = a && a.querySelector('[data-rno],[data-sgn]'); if (b) b.click(); } }); };
  // أنواع البطاقة. الاقتراح يأخذ نوعه من اختيار المرسل
  const RQK = { event: ['cal', 'طلب مناسبة'], birth: ['cake', 'تاريخ ميلاد'], card: ['mail', 'بطاقة تهنئة'] };
  const SGK = { 'تصحيح اسم أو نسب': 'تصحيح اسم', 'تصحيح': 'تصحيح اسم', 'إضافة مولود': 'إضافة مولود', 'فكرة للمنصة': 'فكرة للمنصة' };
  const rqLine = (ic, t) => t ? `<div>${sv(ic)}<span>${t}</span></div>` : '';
  const rqAtFull = x => sd(() => { const d = new Date(x.at); return isNaN(d) ? '' : d.toLocaleString('ar-SA-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' }); });
  // صف «يبي الرد على الواتس»: لكل الأنواع إذا صاحبه طلب الرد. الرقم ينفك على جهاز المشرف بس (phFill)
  function rqWa(x) {
    const ph = hasPh(x); if (!ph && !x.phq) return '';
    const f = rsGen(x) === 'f', st = decOf(x);
    const lab = !st ? 'تواصل بالواتس' : (x.waAt ? 'تم التبليغ · ' : '') + (f ? (x.waAt ? 'بلّغها مرة ثانية' : 'بلّغها بالواتس') : (x.waAt ? 'بلّغه مرة ثانية' : 'بلّغه بالواتس'));
    const num = x.phc ? `<small><span class="ph-c" data-phc="${esc(x.phc)}" data-pid="${esc(x.id)}">••••••••</span></small>`
      : x.phone ? `<small><a href="tel:${esc(x.phone)}"><bdi dir="ltr">${esc(phDisp(x.phone))}</bdi></a></small>` : '<small>الرقم بانتظار التشفير</small>';
    return `<div class="rq2-wa">${sv('chat')}<span>${f ? 'تبي' : 'يبي'} الرد على الواتس${num}</span>${ph ? `<a class="rq-wa" data-wab="${esc(x.id)}" target="_blank" rel="noopener" role="button" hidden>${lab}</a>` : ''}</div>`;
  }
  // أسباب الرفض الثابتة: قائمة عمودية، كل سبب سطر 44px. نفس محددات rjOpen (.rj و.rj-o و.rj-t و.rj-go و.rj-back)
  const rj2 = (id, noName) => `<fieldset class="rj rj2" data-rj="${esc(id)}" hidden><legend>سبب عدم الموافقة<small>يوصل السبب لصاحب الطلب كما هو</small></legend>
    <div class="rj2-l" role="radiogroup" aria-label="سبب عدم الموافقة">${RJ.map((t, i) => noName && i === 0 ? '' : `<label><input type="radio" name="rj-${esc(id)}" value="${i}"><span>${t}</span></label>`).join('')}<label><input type="radio" name="rj-${esc(id)}" value="x"><span>سبب آخر</span></label></div>
    <div class="rj-o" hidden><label class="rj2-ol">اكتب السبب<input class="rj-t" maxlength="140" placeholder="سطر قصير يوصله كما تكتبه"></label><p class="rj-e" role="alert" hidden>اكتب السبب، أو اختر سبباً من القائمة</p></div>
    <div class="rj2-a"><button type="button" class="rj-go go" disabled>تأكيد الرفض</button><button type="button" class="rj-back bk">تراجع</button></div></fieldset>`;
  function rq2(x, sg) {
    const t = sg ? 'sug' : x.type === 'birth' ? 'birth' : x.type === 'card' ? 'card' : 'event', id = esc(x.id), sp = x.spec || {};
    const open = sg ? sgOpen(x) : x.status === 'pending', rev = open && (x.rev || x.status === 'review'), st = decOf(x), more = AD.more.has(String(x.id));
    let ic = 'pen', lab = SGK[x.kind] || 'اقتراح', sub = '';
    if (sg) { if (!SGK[x.kind] && x.kind && x.kind !== 'أخرى') sub = x.kind; }
    else { [ic, lab] = RQK[t]; sub = t === 'event' ? (x.kind || '') : t === 'card' ? ((sd(() => ccMeta(sp.occ)) || {}).t || '') : ''; }
    const p = t === 'birth' ? S.byId[x.pid] : null, cur = p && p.birth ? (bFull(p) || p.birth + 'هـ') : '';
    const title = t === 'birth' ? (x.pname || (p ? lineage(p, 3) : '')) : t === 'sug' ? '' : t === 'card' ? (typeof sp.name === 'string' ? sp.name.slice(0, 60) : '') : (x.title || '');
    const det = (t === 'event' ? rqLine('clock', '<span class="nw">' + esc(sd(() => wday(x.date) + ' ' + hStr(x.date))) + '</span>' + (x.time ? ' · <span class="nw">' + esc(sd(() => t12(x.time))) + '</span>' : '')) + rqLine('pin', x.venue ? esc(x.venue) : '')
      : t === 'birth' ? rqLine('cal', `<span class="nw">${esc(bFmt(x.y, x.m, x.d))}</span> · <span class="nw">المسجّل الحالي: ${cur ? esc(cur) : 'ما فيه'}</span>`)
      : t === 'card' ? rqLine('info', [sp.degree, sp.occ === 'birth' && sp.father ? (sp.mom ? 'الأم: ' : 'الأب: ') + sp.father : '', sp.date].filter(Boolean).map(v => '<span class="nw">' + esc(String(v)) + '</span>').join(' · '))
      : (x.bd && x.bd.y ? rqLine('cal', '<span class="nw">تاريخ الميلاد: ' + esc(bFmt(x.bd.y, x.bd.m, x.bd.d)) + '</span>') : '')) + (x.au && (t === 'event' || t === 'sug') ? rqLine('info', '<span class="nw">' + (t === 'event' ? 'المناسبة' : 'الخبر') + ' خاص: ذرية ' + esc(x.aul || '') + '</span>') : '');
    const txt = t === 'event' ? x.note : t === 'sug' ? x.text : '';
    const others = t === 'birth' && open ? bReqOf({ id: x.pid }).filter(y => y !== x) : [];
    const res = !open ? `<p class="rq2-res ${st === 'ok' ? 'ok' : 'no'}">${sv(st === 'ok' ? 'check' : 'xmark')}<span>${st === 'ok' ? 'تمت الموافقة' : 'لم تتم الموافقة'}${st === 'no' && x.why ? ' · السبب: ' + esc(x.why) : ''}</span></p>` : '';
    const mapOk = t === 'event' && /^https:\/\/\S+$/.test(String(x.map || ''));
    const xb = more ? `<div class="rq2-x" id="rqx-${id}">
        ${t === 'card' ? `<div class="rq2-cc" data-ccimg="${id}"><span>جاري تجهيز البطاقة…</span></div><button type="button" class="abtn line full" data-ccpv="${id}">اعرض البطاقة بحجمها</button>` : ''}
        <dl>${rqAtFull(x) ? `<div><dt>وقت الإرسال</dt><dd>${esc(rqAtFull(x))}</dd></div>` : ''}${t === 'event' && x.date ? `<div><dt>الموافق</dt><dd>${esc(sd(() => gStr(x.date)))}</dd></div>` : ''}${mapOk ? `<div><dt>الموقع</dt><dd><a href="${esc(x.map)}" target="_blank" rel="noopener noreferrer">افتح الخريطة</a></dd></div>` : ''}</dl>
        ${open ? (rev ? '<p class="rq2-rvn">قيد المراجعة، وصاحب الطلب يشوف هذا عنده</p>' : `<button type="button" class="abtn line full" ${sg ? 'data-sgr' : 'data-rrv'}="${id}">${sv('search')}بنراجعه</button><small class="rq2-rvh">يوصل لصاحب الطلب إنه قيد المراجعة</small>`) : ''}</div>` : '';
    return `<article class="rq2${open ? '' : ' dec'}" data-rq="${id}">
      <div class="rq2-h"><span class="rq2-k${sg ? ' k-sug' : ''}">${sv(ic)}${lab}${sub ? ' · ' + esc(sub) : ''}</span>${rev ? '<span class="rq2-rv">قيد المراجعة</span>' : ''}<time class="rq2-t">${esc(nDate(String(x.at || '')))}</time></div>
      ${title ? `<h4>${esc(title)}</h4>` : ''}${det ? `<div class="rq2-d">${det}</div>` : ''}${txt ? `<p class="rq2-q">${esc(txt)}</p>` : ''}
      <p class="rq2-by">${sv('user')}<span>من: <b>${esc(x.by || '')}</b>${t === 'birth' ? ' · ' + (x.self ? 'الشخص نفسه' : 'الأب') : ''}</span></p>
      ${others.length ? `<p class="rq-cf">فيه ${nCount(others.length + 1, ['طلب واحد', 'طلبين', 'طلبات', 'طلباً'])} لنفس الشخص: ${others.map(y => `${esc(bFmt(y.y, y.m, y.d))} (${y.self ? (p && p.gender === 'female' ? 'هي نفسها' : 'هو نفسه') : (p && p.gender === 'female' ? 'أبوها' : 'أبوه')})`).join('، ')}. إذا وافقت على واحد تنرفض الباقي تلقائياً.</p>` : ''}
      ${rqWa(x)}${res}
      ${open ? `<div class="rq2-a"><button type="button" class="ok" ${sg ? 'data-sgd' : 'data-rok'}="${id}">${sv('check')}${t === 'event' || t === 'card' ? 'اقبل وانشر' : 'اقبل'}</button><button type="button" class="no" ${sg ? 'data-sgn' : 'data-rno'}="${id}" aria-expanded="false">ارفض</button><button type="button" class="more" data-rq2-more="${id}" aria-expanded="${more}" aria-controls="rqx-${id}">التفاصيل</button></div>`
        : `<div class="rq2-a one"><button type="button" class="more" data-rq2-more="${id}" aria-expanded="${more}" aria-controls="rqx-${id}">التفاصيل</button></div>`}
      ${xb}${open ? rj2(x.id, !sg) : ''}
    </article>`;
  }
  // معاينة البطاقة داخل «التفاصيل»: البطاقة تبان قبل القرار بضغطة وحدة
  const CCIMG = {};
  async function rqCcFill(root) {
    for (const box of $$('[data-ccimg]', root)) {
      const id = box.dataset.ccimg, r = (S.reqs || []).find(x => String(x.id) === id); if (!r) continue;
      const put = () => { if (document.body.contains(box)) box.innerHTML = `<img src="${CCIMG[id]}" alt="معاينة البطاقة">`; };
      if (CCIMG[id]) { put(); continue; }
      try { const J = await ccLoad(), o = ccSafe(r.spec); if (!o) { box.innerHTML = '<span>بيانات الطلب غير صحيحة</span>'; continue; }
        const c = await J.make(o, await J.loadLogo(S.cfg.logo || ($('.brand img') || {}).src)), b = await J.toBlob(c, 'image/png'); CCIMG[id] = URL.createObjectURL(b); put(); }
      catch (e) { box.innerHTML = '<span>ما تجهّزت البطاقة، جرّب مرة ثانية</span>'; }
    }
  }
  // التنبيهات (آخر «بانتظارك»): صف لكل تنبيه بلون حالته
  const alRow = (c, ic, b, s, btn) => `<div class="al ${c}">${sv(ic)}<span><b>${b}</b>${s}</span>${btn || ''}</div>`;
  function adAlerts(P) {
    const A = [];
    if (bkDue()) { const d = bkDays(); A.push(alRow('bad', 'save', d === Infinity ? 'ما نزّلت نسخة احتياطية للحين' : `مضى ${nCount(d, ['يوم', 'يومان', 'أيام', 'يوماً'])} على آخر نسخة احتياطية`, 'نزّل نسخة الحين واحفظها عندك', '<button type="button" data-bkgo>نزّلها</button>')); }
    if (P.d) A.push(alRow('warn', 'copy', `أسماء مكررة محتملة (${ar(P.d)})`, 'راجعها قبل لا تحذف شي', '<button type="button" data-adsec="dup">افحصها</button>'));
    if (cloudOn() && window.JNDKey) A.push(JNDKey.hasPk() && JNDKey.hasSk() ? alRow('ok', 'lock', 'حماية أرقام الواتس شغّالة', 'أرقام المرسلين محفوظة مشفّرة، وما تحتاج تسوي شي') : phAdminCard());
    const hs = hlState(); if (hs && hs.lv !== 'ok') A.push(alRow(hs.lv === 'bad' ? 'bad' : 'warn', 'alert', 'صحة المنصة: ' + hs.t, hs.sub, '<button type="button" data-ero>اعرضها</button>'));
    const g = grActive(); if (g) A.push(alRow('ok', 'mail', `التهنئة شغّالة: ${GR[g.k].b}`, 'كل فرد توصله بطاقة باسمه في الجرس والرئيسية', '<button type="button" data-adsec="gr">افتحها</button>'));
    return A.length ? A.join('') : '<p class="ad-empty">ما فيه تنبيهات</p>';
  }
  // v62c: طلبات الصور الشخصية (من الـWorker): اعتماد أو رفض
  function ppCards() {
    return ppAdm.list().map(x => { const n = S.byId[x.pid];
      return `<article class="rq2 pp-rq" data-pprq="${esc(x.pid)}"><div class="rq2-h"><span class="rq2-k">${sv('cam')}صورة شخصية</span><span class="rq2-t">${x.at ? esc(rsWhen({ at: new Date(x.at).toISOString() })) : ''}</span></div>
        <div class="pp-rqb"><img src="data:image/jpeg;base64,${esc(x.b)}" alt="الصورة المرسلة"><span><b>${esc(n ? n.name : 'شخص غير موجود')}</b><small>${esc(n ? lineage(n, 5) : 'رقم ' + x.pid)}</small><small>تطلع لأفراد الأسرة المسجّلين فقط</small></span></div>
        <div class="rq2-a"><button type="button" class="ok" data-ppok>${sv('check')}اعتمدها</button><button type="button" class="no" data-ppno>ارفضها</button></div></article>`; }).join('');
  }
  function ppBindAd(el) {
    $$('[data-pprq]', el).forEach(c => { const pid = c.dataset.pprq, n = S.byId[pid];
      const go = async act => { $$('button', c).forEach(x => { x.disabled = true; }); try { await ppAdm.act(pid, act); logIt('الصور الشخصية', (act === 'ok' ? 'اعتماد صورة: ' : 'رفض صورة: ') + (n ? n.name : pid)); toast(act === 'ok' ? 'اعتمدت الصورة' : 'انرفضت الصورة'); adInbox(); }
        catch (e) { $$('button', c).forEach(x => { x.disabled = false; }); toast('ما تم، جرّب مرة ثانية'); } };
      $('[data-ppok]', c).onclick = () => go('ok'); $('[data-ppno]', c).onclick = e => armDelete(e.currentTarget, () => go('no')); });
  }
  function adInbox(dups) {
    const el = $('#adp-inbox'); if (!el) return; const back = whyKeep(el);
    const jr = x => AD.just.has(String(x.id));
    const R = (S.reqs || []).filter(r => !r.sup), SG = S.sugs || [];
    const rL = R.filter(r => r.status === 'pending' || jr(r)), rH = R.filter(r => r.status !== 'pending' && !jr(r));
    const sL = SG.filter(x => sgOpen(x) || jr(x)), sH = SG.filter(x => !sgOpen(x) && !jr(x));
    // الأحدث أول، والطلبات والاقتراحات في قائمة وحدة
    const L = rL.map(x => [x, 0]).concat(sL.map(x => [x, 1])).sort((a, b) => String(b[0].at || '').localeCompare(String(a[0].at || '')));
    // «السابقة»: سجل واحد (طلبات واقتراحات) مرتب بتاريخ القرار، والأقدم من شهر مطوي داخله
    const H = rH.concat(sH).sort((a, b) => mqT(b).localeCompare(mqT(a))), H1 = H.filter(x => mqDays(x) <= 30), H2 = H.filter(x => mqDays(x) > 30);
    const P = admPend(dups), tot = P.n, nH = H.length;   // v58: نفس مصدر رقم الجرس
    HF.L = H.map(x => [x, SG.includes(x) ? 'sug' : x.type === 'birth' ? 'birth' : x.type === 'card' ? 'card' : 'event']); HF.H1 = H1; HF.H2 = H2; if (!AD.hf) AD.hf = HF0();
    const pv = HF.pv = x => `<article class="ib-pv"><div class="rq-h"><span class="rq-k">${esc(x.kind || 'مناسبة')}</span>${stPill(x)}</div>
        <b>${esc(x.title || rsSub(x) || x.pname || '')}</b>${x.bd && x.bd.y ? `<small>تاريخ الميلاد: ${esc(bFmt(x.bd.y, x.bd.m, x.bd.d))}</small>` : ''}<small>من: ${esc(x.by || '')} · ${esc(rsWhen(x))}</small>${x.status === 'no' && x.why ? `<p class="rq-why-t">السبب: ${esc(x.why)}</p>` : ''}</article>`;
    if (AD.ib === 'hist' && !nH) AD.ib = '';
    const last = H[0] ? rsWhen(H[0]) : '';
    el.innerHTML = `<div class="adp-h"><h2>بانتظارك</h2>${tot ? `<small>${nCount(tot, ['أمر واحد', 'أمران', 'أمور', 'أمراً'])} · الأحدث أول</small>` : ''}</div>
      ${ppCards()}${L.length ? L.map(([x, s]) => sd(() => rq2(x, s))).join('') : tot ? '' : `<div class="ad-zero"><i>${sv('check')}</i><b>ما فيه شي بانتظارك</b><small>أول ما يوصل طلب أو اقتراح يطلع هنا</small></div>`}
      ${nH ? `<button type="button" class="adr" data-ib="hist" aria-expanded="${AD.ib === 'hist'}">${sv('clock')}<span><b>السابقة</b><small>${nCount(nH, ['قرار واحد', 'قراران', 'قرارات', 'قراراً'])}${last ? ' · آخرها ' + esc(last) : ''}</small></span>${CHV}</button>${AD.ib === 'hist' ? `<div class="ib-prev">${hfHtml()}</div>` : ''}` : ''}
      ${(() => { const al = adAlerts(P), n = (al.match(/class="al /g) || []).length, bad = (al.match(/class="al bad/g) || []).length;
        return fg('al', sv('bell'), 'التنبيهات', n ? nCount(n, ['تنبيه واحد', 'تنبيهان', 'تنبيهات', 'تنبيهاً']) + (bad ? ' · ' + ar(bad) + ' عاجلة' : '') : 'ما فيه تنبيهات', al, true); })()}`;
    rqBind(el); sugBind(el); phBind(); back(); rqCcFill(el); ppBindAd(el);
    if (!AD.ppAsk || Date.now() - AD.ppAsk > 60000) { AD.ppAsk = Date.now(); const n0 = ppAdm.list().length; ppAdm.load(true).then(q => { if (q.length !== n0 && $('#adp-inbox')) adInbox(); }).catch(() => { }); }
    if (AD.ib === 'hist') hfBind();
  }
  /* v59: فلتر «السابقة»: بحث بالاسم + رقائق النتيجة، والنوع والوقت في ورقة سفلية، وعدّاد «N من M» و«مسح الفلتر» */
  const HF = { L: [], H1: [], H2: [], pv: null, t: 0 };
  const HF0 = () => ({ q: '', r: '', t: '', w: '' });
  const HFT = { birth: ['cake', 'تاريخ ميلاد'], card: ['mail', 'بطاقة تهنئة'], event: ['cal', 'مناسبة'], sug: ['pen', 'اقتراح'] };
  const HFW = [['w', 'هذا الأسبوع'], ['m', 'هذا الشهر'], ['old', 'الأقدم']];
  const HFR = [['', 'الكل'], ['ok', 'تمت الموافقة'], ['no', 'لم تتم الموافقة']];
  const hfN = f => (f.r ? 1 : 0) + (f.t ? 1 : 0) + (f.w ? 1 : 0);
  function hfOk(x, k, f, skip) {
    if (f.q) { const q = norm(f.q).trim(); if (q && !norm([x.by, x.pname, x.title, rsSub(x)].filter(Boolean).join(' ')).includes(q)) return false; }
    if (f.r && skip !== 'r' && (decOf(x) === 'ok') !== (f.r === 'ok')) return false;
    if (f.t && k !== f.t) return false;
    if (f.w) { const d = mqDays(x); if (f.w === 'w' ? d > 7 : f.w === 'm' ? d > 30 : d <= 30) return false; }
    return true;
  }
  const hfHtml = () => `<div class="hfl" id="hf"><div class="hfl-bar"><label class="hfl-q">${sv('search')}<input type="search" id="hf-q" placeholder="ابحث باسم" aria-label="ابحث باسم صاحب الطلب أو الاقتراح" autocomplete="off" value="${esc(AD.hf.q)}"></label>
    <button type="button" class="hfl-btn" id="hf-btn" aria-haspopup="dialog">${sv('filter')}فلترة<em id="hf-n"${hfN(AD.hf) ? '' : ' hidden'}>${ar(hfN(AD.hf))}</em></button></div><div id="hf-res"></div></div>`;
  function hfRes() {
    const box = $('#hf-res'); if (!box) return; const f = AD.hf, M = HF.L.length, pv = x => sd(() => HF.pv(x));
    const base = HF.L.filter(([x, k]) => hfOk(x, k, f, 'r')), nOk = base.filter(([x]) => decOf(x) === 'ok').length, R = base.filter(([x, k]) => hfOk(x, k, f));
    const any = !!(f.q.trim() || hfN(f)), cnt = { '': base.length, ok: nOk, no: base.length - nOk };
    const n = $('#hf-n'); if (n) { n.hidden = !hfN(f); n.textContent = ar(hfN(f)); }
    box.innerHTML = `<div class="hfl-chips" role="group" aria-label="النتيجة">${HFR.map(([k, t]) => `<button type="button" data-hfr="${k}" aria-pressed="${f.r === k}">${t} <small>${ar(cnt[k])}</small></button>`).join('')}</div>
      ${any ? `<div class="hfl-act"><span>يظهر <b>${ar(R.length)} من ${ar(M)}</b>${f.w ? ' · ' + (HFW.find(w => w[0] === f.w) || [])[1] : ''}</span><button type="button" class="hfl-clr" data-hfclr>${sv('xmark')}مسح الفلتر</button></div>` : ''}
      ${!R.length ? `<div class="hfl-empty"><i>${sv('search')}</i><b>لا توجد قرارات مطابقة</b><p>جرّب نوعاً آخر أو وسّع المدة إلى «الأقدم»</p><button type="button" class="abtn line" data-hfclr>مسح الفلتر</button></div>`
        : any ? R.map(([x]) => pv(x)).join('')
        : HF.H1.map(pv).join('') + (HF.H2.length ? (AD.arch ? HF.H2.map(pv).join('') : `<button type="button" class="ib-old" data-arch>عرض الأقدم من شهر (${ar(HF.H2.length)})</button>`) : '')}`;
    $$('[data-hfr]', box).forEach(b => b.onclick = () => { AD.hf.r = b.dataset.hfr; hfRes(); const c = $(`[data-hfr="${b.dataset.hfr}"]`); c && c.focus(); });
    $$('[data-hfclr]', box).forEach(b => b.onclick = () => { AD.hf = HF0(); const q = $('#hf-q'); if (q) q.value = ''; hfRes(); const qq = $('#hf-q'); qq && qq.focus(); });
    const ao = $('[data-arch]', box); if (ao) ao.onclick = () => { AD.arch = 1; hfRes(); };
  }
  function hfBind() {
    const q = $('#hf-q'), b = $('#hf-btn'); if (!q || !b) return; hfRes();
    q.oninput = () => { AD.hf.q = q.value.slice(0, 40); clearTimeout(HF.t); HF.t = setTimeout(hfRes, 150); };
    b.onclick = hfSheet;
  }
  function hfSheet() {
    const old = $('#hf-sh'); if (old) old.remove();
    const D = Object.assign({}, AD.hf), ret = $('#hf-btn'), types = Object.keys(HFT).filter(k => HF.L.some(y => y[1] === k));
    const d = document.createElement('div'); d.className = 'sh'; d.id = 'hf-sh'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'hf-h');
    const grp = (h, key, L) => `<div class="hfl-g"><h4 id="hfg-${key}">${h}</h4><div class="hfl-chips" role="group" aria-labelledby="hfg-${key}">${L.map(([k, t, ic]) => `<button type="button" data-hs="${key}" data-v="${k}" aria-pressed="${D[key] === k}">${ic ? sv(ic) : ''}${t}</button>`).join('')}</div></div>`;
    const draw = fk => { const n = HF.L.filter(([x, k]) => hfOk(x, k, D)).length;
      d.innerHTML = `<div class="sh-c"><div class="sh-grip"></div><div class="sh-h"><h3 id="hf-h">فلترة السابقة</h3><button type="button" class="hfl-rst" data-hsa="rst">إعادة ضبط</button></div>
        ${grp('النتيجة', 'r', HFR)}${grp('النوع', 't', [['', 'الكل']].concat(types.map(k => [k, HFT[k][1], HFT[k][0]])))}${grp('الوقت', 'w', [['', 'الكل']].concat(HFW))}
        <div class="adrow2"><button type="button" class="abtn gold" data-hsa="go"${n ? '' : ' disabled'}>${n ? 'اعرض ' + nCount(n, ['قراراً واحداً', 'قرارين', 'قرارات', 'قراراً']) : 'لا توجد قرارات مطابقة'}</button><button type="button" class="abtn line" data-hsa="no">إلغاء</button></div></div>`;
      $$('[data-hs]', d).forEach(b => b.onclick = () => { D[b.dataset.hs] = b.dataset.v; draw(b.dataset.hs + '|' + b.dataset.v); });
      $('[data-hsa="rst"]', d).onclick = () => { D.r = D.t = D.w = ''; draw(); };
      $('[data-hsa="no"]', d).onclick = close;
      $('[data-hsa="go"]', d).onclick = () => { Object.assign(AD.hf, { r: D.r, t: D.t, w: D.w }); close(); hfRes(); };
      if (fk) { const [a, v] = fk.split('|'), e = $(`[data-hs="${a}"][data-v="${v}"]`, d); try { e && e.focus({ preventScroll: true }); } catch (x) { } }
    };
    const close = () => { d.remove(); document.removeEventListener('keydown', kd, true); if (!$('.sh')) document.body.classList.remove('sh-open'); try { ret && document.body.contains(ret) && ret.focus({ preventScroll: true }); } catch (e) { } };
    const kd = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
    draw(); document.body.appendChild(d); document.body.classList.add('sh-open'); document.addEventListener('keydown', kd, true);
    d.onclick = e => { if (e.target === d) close(); };
    setTimeout(() => { const b = $('[data-hs][aria-pressed="true"]', d); try { b && b.focus({ preventScroll: true }); } catch (e) { } }, 30);
  }
  function adBindAll() { phBind(); grBind(); wnBind(); wnBanBind(); bindSup(); adBind(); momAdBind(); pnBind(); }
  function adToggle(k, force) {
    const hd = $(`#admin [data-fold="${k}"]`), bd = $('#ad-b-' + k); if (!hd || !bd) return;
    const y0 = hd.getBoundingClientRect().top, open = force === true || AD.sec !== k;
    AD.sec = open ? k : ''; adSave();
    $$('#admin [data-fold]').forEach(h => { const kk = h.dataset.fold, on = kk === AD.sec, b = $('#ad-b-' + kk); h.setAttribute('aria-expanded', String(on)); if (b) b.hidden = !on; });
    if (open && !bd.dataset.f) { bd.innerHTML = AD_BODY[k] ? AD_BODY[k]() : ''; bd.dataset.f = '1'; adBindAll(); }
    if (open) adFill(k);
    // نثبّت رأس الصف في مكانه على الشاشة لما ينطوي الصف اللي فوقه (يشتغل مع أي حجم خط، لأن المقاسات كلها بإحداثيات الشاشة)
    const d = hd.getBoundingClientRect().top - y0; if (Math.abs(d) > 1) { const sc = adScroller(); sc.scrollTop += d; }
  }
  // بعد تبديل القسم: إذا كان الشريط ملزوق فوق، نرجع لأول القسم الجديد
  // ننزل لين يلزق شريط الأقسام فوق (بعد البطاقة)
  function adToBar() { const sc = adScroller(), h = $('#admin .ad-hero'); if (!h) return; const base = sc === document.scrollingElement || sc === document.documentElement || sc === document.body ? 0 : sc.getBoundingClientRect().top;
    sc.scrollTop = Math.max(0, h.getBoundingClientRect().bottom - base + sc.scrollTop); }
  function adTab(k, kb) {
    if (!AD_TABS.some(x => x[0] === k)) return;
    if (AD.tab !== k) { AD.tab = k; if (AD_TAB[AD.sec] !== k) AD.sec = ''; adSave(); adminRender(); adTop(); }
    if (kb) { const t = $('#adt-' + k); if (t) t.focus(); }
  }
  function adKey(e) {
    const t = e.target.closest('[role=tab]'); if (!t || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const ks = AD_TABS.map(x => x[0]), i = ks.indexOf(t.dataset.adt), rtl = getComputedStyle(t).direction === 'rtl';
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? ks.length - 1 : (i + ((e.key === 'ArrowLeft') === rtl ? 1 : -1) + ks.length) % ks.length;
    e.preventDefault(); adTab(ks[j], true);
  }
  // v58: التصدير والاستيراد بإكسل. القارئ assets/xl-58.js (window.JNDXL) ما يتحمّل إلا عند الضغط. كل نص منه يمر على esc()
  const NPS = ['اسم واحد', 'اسمان', 'أسماء', 'اسماً'];
  const XL_URL = 'assets/xl-58.js';
  const XL = {
    p: null,
    load() { return XL.p || (XL.p = new Promise((ok, no) => {
      if (window.JNDXL) return ok(window.JNDXL);
      const s = document.createElement('script'); s.src = XL_URL;
      s.onload = () => window.JNDXL ? ok(window.JNDXL) : (XL.p = null, no(new Error('xl')));
      s.onerror = () => { XL.p = null; s.remove(); no(new Error('xl-load')); };
      document.head.appendChild(s); })); },
    async need() { if (!window.JNDXL) toast('جاري تجهيز قارئ الإكسل…'); try { return await XL.load(); } catch (e) { toast('ما تحمّل قارئ الإكسل، تأكد من النت وجرّب مرة ثانية'); return null; } },
    async tree() { const J = await XL.need(); if (!J) return;
      try { J.save(J.exportTree(S.rows), J.names.tree(new Date())); toast(`نزل ملف الشجرة (${nCount(S.rows.length, J.NP)})`); } catch (e) { toast('ما نزل الملف، جرّب مرة ثانية'); } },
    async imp() { const J = await XL.need(); if (!J) return; impOpen(J); },
  };
  /* ── نافذة الاستيراد: الملف ← المراجعة ← الإضافة ── */
  let IMP = null;
  const IMP_ST = ['الملف', 'المراجعة', 'الإضافة'];
  const impIc = { ok: 'check', warn: 'info', err: 'xmark', skip: 'info' }, impCls = { ok: 'g', warn: 'y', err: 'r', skip: 's' };
  function impOpen(J) {
    impClose();
    const d = document.createElement('div'); d.className = 'imp'; d.id = 'imp'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'imp-t');
    document.body.appendChild(d); document.body.classList.add('sh-open', 'imp-open'); impToastOff();
    IMP = { J, el: d, step: 1, rows: null, dec: {}, f: '', all: false, R: null, busy: '', err: '', ret: document.activeElement, rec: null, done: null, undo: false };
    d.addEventListener('click', impClick); d.addEventListener('change', impChange);
    IMP.key = e => { if (!IMP) return; if (e.key === 'Escape' && !IMP.busy) { e.preventDefault(); impClose(); }
      if (e.key === 'Tab') { const F = $$('button:not([disabled]),input:not([type=file]),label.imp-drop', d).filter(x => x.offsetParent !== null); if (!F.length) return; const a = F.indexOf(document.activeElement);
        if (e.shiftKey ? a <= 0 : a === F.length - 1) { e.preventDefault(); F[e.shiftKey ? F.length - 1 : 0].focus(); } } };
    document.addEventListener('keydown', IMP.key, true);
    impDraw(); setTimeout(() => { const x = $('.imp-x', d); try { x && x.focus({ preventScroll: true }); } catch (e) { } }, 30);
  }
  function impClose() {
    if (!IMP) return; const { el, key, ret } = IMP; IMP = null; document.removeEventListener('keydown', key, true); el.remove(); document.body.classList.remove('sh-open', 'imp-open');
    try { ret && ret.focus && ret.focus({ preventScroll: true }); } catch (e) { }
  }
  // رسالة قديمة (مثل «نزّل ملف الشجرة») ما تبقى فوق النافذة: تنشال إذا انفتحت النافذة أو تغيّرت الخطوة
  const impToastOff = () => { const t = $('#toast'); if (t) { t.classList.remove('on'); clearTimeout(toast.t); } };
  const impVal = () => { IMP.R = IMP.J.validate(IMP.rows, S.rows, { decisions: IMP.dec }); return IMP.R; };
  function impRow(it, done) {
    const c = impCls[it.level], lid = 'ir-' + it.line;
    const sub = [it.gender === 'female' ? 'أنثى' : it.gender === 'male' ? 'ذكر' : '', it.birth ? String(it.birth) : ''].filter(Boolean).join(' · ');
    let m = '';
    if (done) m = `<p class="ir-m">${esc(it.msg || '')}</p>`;
    else if (it.level === 'err') m = `<p class="ir-m">${esc(it.msg || '')}${it.fix ? `<span class="ir-fix">الحل: ${esc(it.fix)}</span>` : ''}</p>${(it.errs || []).slice(1).map(x => `<p class="ir-m">${esc(x.msg)}${x.fix ? `<span class="ir-fix">الحل: ${esc(x.fix)}</span>` : ''}</p>`).join('')}`;
    else m = `<p class="ir-m">${esc(it.msg || '')}</p>`;
    const ch = !done && it.choices && it.choices.length ? `<div class="ir-c" role="radiogroup" aria-labelledby="${lid}">${it.choices.map(o => `<label><input type="radio" name="d${esc(String(it.line))}" data-xd="${esc(String(it.line))}" value="${esc(o.v)}"${it.decision === o.v ? ' checked' : ''}>${esc(o.t)}</label>`).join('')}</div>` : '';
    return `<div class="ir ${c}"><div class="ir-h">${sv(impIc[it.level])}<span><b id="${lid}">${esc(it.name || '—')}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="ir-n">السطر ${ar(it.line)}</span></div>${m}${ch}</div>`;
  }
  function impDraw() {
    if (!IMP) return; const d = IMP.el, s = IMP.step, J = IMP.J, keep = $('.imp-b', d) ? $('.imp-b', d).scrollTop : 0;
    const stp = `<ol class="imp-stp">${IMP_ST.map((t, i) => `<li class="${i + 1 < s ? 'done' : i + 1 === s ? 'cur' : ''}"${i + 1 === s ? ' aria-current="step"' : ''}><i>${i + 1 < s ? sv('check') : ar(i + 1)}</i>${t}</li>`).join('')}</ol>`;
    const head = `<div class="imp-h">${s === 2 ? `<button class="sh-x imp-bk" type="button" aria-label="رجوع">${ARWB}</button>` : ''}<h3 id="imp-t">أضف أسماء من إكسل</h3><button class="sh-x imp-x" type="button" aria-label="إغلاق">${sv('xmark')}</button></div>`;
    let body = '', foot = '';
    if (s === 1) {
      body = `<div class="atl imp-tl"><div class="atl-h"><span class="atl-ic gold">${sv('sheet')}</span><span><b>أضف أسماء كثيرة دفعة وحدة</b><small>نزّل النموذج، واكتب فيه الأسماء، وارفعه هنا. نقبل ملف إكسل (xlsx) أو csv.</small></span></div>
        <div class="imp-tw"><table class="imp-tbl"><thead><tr><th>الاسم</th><th>رقم الأب أو نسبه</th><th>الجنس</th><th>تاريخ الميلاد</th></tr></thead>
          <tbody><tr><td>نورة</td><td>245</td><td>أنثى</td><td>1445/03/12</td></tr><tr><td>عبدالله</td><td>فهد بن عثمان بن إبراهيم</td><td>ذكر</td><td></td></tr></tbody></table></div>
        <button type="button" class="abtn line full imp-tpl">${sv('down')}نزّل النموذج</button></div>
        ${IMP.err ? `<p class="imp-err" role="alert">${sv('alert')}<span>${esc(IMP.err)}</span></p>` : ''}
        <label class="imp-drop${IMP.busy ? ' busy' : ''}" tabindex="0">${sv('up')}<b>${IMP.busy ? esc(IMP.busy) : 'اختر الملف'}</b><small>إكسل (xlsx) أو csv</small><input type="file" class="imp-file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden></label>`;
      foot = `<div class="imp-f one"><button type="button" class="abtn line imp-x2">إلغاء</button></div>`;
    } else if (s === 2) {
      const R = IMP.R || impVal(), n = R.n, f = IMP.f;
      const grp = (lv, t) => { let L = R.items.filter(x => x.level === lv); if (!L.length || (f && f !== lv)) return '';
        let more = ''; if (lv === 'ok' && L.length > 20 && !IMP.all) { more = `<button type="button" class="abtn line full imp-all">اعرض الكل (${ar(L.length)})</button>`; L = L.slice(0, 5); }
        return `<h4 class="adp-sub">${t}</h4>${L.map(x => impRow(x)).join('')}${more}`; };
      body = `<h3 class="imp-ti">راجع الأسماء قبل الإضافة</h3>
        <div class="imp-rs" role="group" aria-label="تصفية الأسطر">${[['ok', 'g', 'check', 'جاهزة'], ['warn', 'y', 'info', 'تحتاج قرارك'], ['err', 'r', 'xmark', 'فيها خطأ']].map(([k, c, ic, t]) => `<button type="button" class="${c}" data-imf="${k}" aria-pressed="${f === k}"><b>${sv(ic)}${ar(n[k] || 0)}</b><small>${t}</small></button>`).join('')}</div>
        ${grp('warn', 'تحتاج قرارك')}${grp('err', 'فيها خطأ، ما تنضاف')}${grp('ok', 'جاهزة')}${grp('skip', 'ما تنضاف')}
        ${n.err ? `<p class="as-note">الأسطر الحمراء ما تنضاف. صلّحها في الملف وارفعه مرة ثانية، أو كمّل بالباقي.</p>` : ''}
        <p class="imp-note">${sv('info')}<span>بنحفظ نسخة احتياطية قبل الإضافة، وتقدر تتراجع بعدها.</span></p>`;
      const lab = IMP.busy ? esc(IMP.busy) : R.need > 0 ? `قرّر في الصفراء أول (باقي ${ar(R.need)})` : !R.add ? 'ما فيه أسطر جاهزة للإضافة' : `أضف ${esc(nCount(R.add, J.NP))}`;
      foot = `<div class="imp-f"><button type="button" class="abtn pri imp-go"${R.need > 0 || !R.add || IMP.busy ? ' disabled' : ''}>${lab}</button><button type="button" class="abtn line imp-bk">${ARWB}غيّر الملف</button></div>`;
    } else {
      const D = IMP.done, miss = D.miss;
      body = `<div class="imp-done"><i>${sv('check')}</i><h4>انضاف ${esc(nCount(D.n, NPS))} للشجرة</h4><p>انحفظت نسخة احتياطية قبل الإضافة، وانسجّلت العملية في السجل.</p></div>
        ${miss.length ? `<h4 class="adp-sub">ما انضاف ${esc(nCount(miss.length, ['سطر واحد', 'سطران', 'أسطر', 'سطراً']))}:</h4>${miss.map(x => impRow(x, 1)).join('')}` : ''}
        ${IMP.undo ? `<div class="imp-undo" role="alert"><p>بتنمسح الأسماء اللي انضافت في هالاستيراد (${ar(D.n)}). متأكد؟</p><div class="adrow2"><button type="button" class="abtn imp-redf imp-uy">نعم، تراجع</button><button type="button" class="abtn line imp-un">لا</button></div></div>` : ''}`;
      foot = `<div class="imp-f"><button type="button" class="abtn pri imp-see">${sv('tree')}شوف الأسماء في الشجرة</button><button type="button" class="abtn imp-redl imp-u"${IMP.undo ? ' aria-expanded="true"' : ''}>تراجع</button></div>`;
    }
    if (IMP.drawn !== s) { if (IMP.drawn) impToastOff(); IMP.drawn = s; }
    d.innerHTML = head + stp + `<div class="imp-b">${body}</div>` + foot;
    if (s === 2 && keep) $('.imp-b', d).scrollTop = keep;
  }
  async function impFile(file) {
    if (!IMP || !file) return; IMP.err = ''; IMP.busy = 'جاري قراءة الملف…'; impDraw();
    try { const rows = await IMP.J.parse(file); if (!IMP) return; IMP.rows = rows; IMP.dec = {}; IMP.f = ''; IMP.all = false; IMP.busy = ''; impVal(); IMP.step = 2; impDraw(); $('.imp-b', IMP.el).scrollTop = 0; }
    catch (e) { if (!IMP) return; IMP.busy = ''; IMP.err = e && e.code ? String(e.message) : 'ما قدرنا نقرأ الملف. احفظه من إكسل مرة ثانية وجرّب'; impDraw(); }
  }
  async function impAdd() {
    const R = impVal(); if (R.need > 0 || !R.add) { impDraw(); return; }
    IMP.busy = 'جاري حفظ نسخة احتياطية…'; impDraw();
    try { localStorage.setItem('jnd-imp-pre', JSON.stringify(S.rows)); } catch (e) { }
    if (!bkDownload()) { IMP.busy = ''; impDraw(); toast('ما انحفظت النسخة الاحتياطية، فما أضفنا شي. جرّب مرة ثانية'); return; }
    IMP.busy = 'جاري الإضافة…'; impDraw();
    const J = IMP.J; let out;
    try { out = J.build(R.plan); } catch (e) { IMP.busy = ''; impDraw(); toast('ما تمت الإضافة، جرّب مرة ثانية'); return; }
    S.rows.push(...out.rows); saveRows(); logIt('استيراد من إكسل', 'انضاف ' + nCount(out.rec.n, NPS));
    try { localStorage.setItem('jnd-imp-last', JSON.stringify(out.rec)); } catch (e) { }
    refresh(); bellBadge();
    IMP.rec = out.rec; IMP.added = out.rows; IMP.busy = ''; IMP.step = 3;
    IMP.done = { n: out.rec.n, miss: R.items.filter(x => x.level === 'err' || x.level === 'skip') };
    impDraw();
  }
  function impUndo() {
    const J = IMP.J; let u;
    try { u = J.undo(S.rows, IMP.rec); } catch (e) { toast('ما تم التراجع، جرّب مرة ثانية'); return; }
    if (!u || !u.ok) { IMP.undo = false; impDraw(); toast(u && u.msg ? u.msg : 'ما تم التراجع، جرّب مرة ثانية'); return; }
    S.rows = u.rows; saveRows(); logIt('تراجع عن استيراد', 'انمسح ' + nCount(u.n, NPS));
    try { localStorage.removeItem('jnd-imp-last'); } catch (e) { }
    impClose(); refresh(); bellBadge(); toast('تراجعنا، وانمسحت أسماء آخر استيراد');
  }
  function impClick(e) {
    if (!IMP) return; const t = e.target, at = s => t.closest(s);
    if (at('.imp-x,.imp-x2')) { if (!IMP.busy) impClose(); return; }
    if (at('.imp-bk')) { if (IMP.busy) return; IMP.step = 1; IMP.err = ''; impDraw(); return; }
    if (at('.imp-tpl')) { try { IMP.J.save(IMP.J.template(S.rows), IMP.J.names.template()); } catch (x) { toast('ما نزل الملف، جرّب مرة ثانية'); } return; }
    let b;
    if ((b = at('[data-imf]'))) { const k = b.dataset.imf; IMP.f = IMP.f === k ? '' : k; impDraw(); return; }
    if (at('.imp-all')) { IMP.all = true; impDraw(); return; }
    if (at('.imp-go')) { if (!IMP.busy) impAdd(); return; }
    if (at('.imp-see')) { const r = IMP.added && IMP.added[0], n = r && (S.byId[r.father_id] || S.byId[r.id]); impClose(); go('tree', n); return; }
    if (at('.imp-u')) { IMP.undo = !IMP.undo; impDraw(); return; }
    if (at('.imp-un')) { IMP.undo = false; impDraw(); return; }
    if (at('.imp-uy')) { impUndo(); return; }
  }
  function impChange(e) {
    if (!IMP) return; const t = e.target;
    if (t.classList.contains('imp-file')) { const f = t.files && t.files[0]; t.value = ''; impFile(f); return; }
    if (t.dataset.xd != null) { IMP.dec[t.dataset.xd] = t.value; impVal(); impDraw(); toast('انحفظ قرارك');
      const x = $(`input[name="d${CSS.escape(t.dataset.xd)}"]:checked`, IMP.el); if (x) try { x.focus({ preventScroll: true }); } catch (y) { } }
  }
  function adClick(e) {
    const t = e.target, at = s => t.closest(s);
    let b;
    if ((b = at('[data-adt]'))) { adTab(b.dataset.adt); return; }
    if ((b = at('[data-fg]'))) { fgToggle(b); return; }
    if ((b = at('#st-box [data-st]'))) { stClick(b); return; }
    if ((b = at('[data-st-open]'))) { STS.v = b.dataset.stOpen; stSave(); FG.st = true; try { sessionStorage.setItem('jnd-fg', JSON.stringify(FG)); } catch (x) { } AD.to = 'fg-st'; AD.tab = 'rep'; AD.sec = ''; adSave(); adminRender(); return; }
    if ((b = at('[data-pn]'))) { pnClick(b); return; }
    if ((b = at('[data-fold]'))) { adToggle(b.dataset.fold); return; }
    if ((b = at('[data-adq]'))) { const k = b.dataset.adq; if (k === 'person') openAdd(null); else if (k === 'event') openEvent(null); else if (k === 'news') openNewsEd(); return; }
    if ((b = at('[data-ib]'))) { AD.ib = AD.ib === b.dataset.ib ? '' : b.dataset.ib; adInbox(dupScan()); return; }
    if ((b = at('[data-adsec]'))) { adOpen(b.dataset.adsec); return; }
    if (at('[data-bkgo]')) { bkDownload(); return; }
    if (at('[data-ero]')) { errOpen(); return; }
    if ((b = at('[data-hl]'))) { hlClick(b); return; }
    if ((b = at('[data-xl]'))) { const f = XL[b.dataset.xl]; if (f) f(); return; }
    if ((b = at('[data-rq2-more]'))) { const k = b.dataset.rq2More; if (AD.more.has(k)) AD.more.delete(k); else AD.more.add(k); adInbox(dupScan());
      const nb = $(`#adp-inbox [data-rq2-more="${CSS.escape(k)}"]`); if (nb) nb.focus({ preventScroll: true }); return; }
    if ((b = at('[data-adx]'))) { const k = b.dataset.adx; AD[k] = !AD[k]; adFill(k === 'nwAll' ? 'nw' : 'ev'); return; }
    if ((b = at('[data-adw]'))) { if (AD.tab !== 'inbox') adTab('inbox'); adToBar(); return; }
    if ((b = at('[data-adh]'))) { const k = b.dataset.adh; AD.st = AD.tab === 'tree' && AD.st === k ? 'all' : k; AD.limit = 25; AD.open = null; if (AD.tab !== 'tree') adTab('tree'); else adDraw(); return; }
    if ((b = at('[data-adst]'))) { const k = b.dataset.adst; AD.st = AD.st === k ? 'all' : k; AD.limit = 25; AD.open = null; adDraw(); return; }
    const id = (k, a) => (b = at('[' + k + ']')) && b.dataset[a];
    let v;
    if ((v = id('data-ed', 'ed')) != null) { const n = S.byId[v]; if (n) openEdit(n); return; }
    if ((v = id('data-adk', 'adk')) != null) { const n = S.byId[v]; if (n) openAdd(n); return; }
    if ((v = id('data-gox', 'gox')) != null) { const n = S.byId[v]; if (n) go('tree', n); return; }
    if ((v = id('data-adss', 'adss')) != null) { AD.open = AD.open === v ? null : v; adDraw(); return; }
    if (at('#ad-more')) { AD.limit += 25; adDraw(); return; }
    if ((v = id('data-eve', 'eve')) != null) { const x = (S.events || []).find(y => String(y.id) === v); if (x) openEvent(x); return; }
    if ((v = id('data-evd', 'evd')) != null) { const x = (S.events || []).find(y => String(y.id) === v); if (x) armDelete(b, () => removeEvent(x)); return; }
    if ((v = id('data-ned', 'ned')) != null) { const x = (S.news || []).find(y => String(y.id) === v); if (x) openNewsEd(x); return; }
    if ((v = id('data-ndel', 'ndel')) != null) { const n = (S.news || []).find(y => String(y.id) === v); if (!n) return;
      armDelete(b, async () => { try { if (S.cfg.deleteNews) await S.cfg.deleteNews(n); S.news = S.news.filter(x => x !== n); try { const del = JSON.parse(localStorage.getItem('jnd-news-del') || '[]'); del.push(String(n.id)); localStorage.setItem('jnd-news-del', JSON.stringify(del)); } catch (x) { } saveNews(); logIt('حذف خبر', n.title); adminRender(); toast('انحذف الخبر'); } catch (er) { toast('ما انحذف، جرّب مرة ثانية'); } }); return; }
    if ((v = id('data-dped', 'dped')) != null) { const n = S.byId[v]; if (n) openEdit(n); return; }
    if ((v = id('data-dptr', 'dptr')) != null) { const n = S.byId[v]; if (n) go('tree', n); return; }
    if ((v = id('data-dpok', 'dpok')) != null) { S.site.dupOk = (S.site.dupOk || []).filter(x => x !== v).concat(v);
      try { localStorage.setItem('jnd-site', JSON.stringify(S.site)); } catch (x) { } logIt('إعدادات', 'أكّد إنها مو تكرار'); toast('تمام، ما راح ننبّهك عليها مرة ثانية'); bellBadge(); adminRender(); return; }
  }
  /* ── أجسام الصفوف ── */
  function setBody() {
    const a = S.all.filter(n => !n.pending && !n.dead), k = a.filter(n => n.birth).length, f = a.filter(n => n.bfull).length, pb = (S.reqs || []).filter(r => r.type === 'birth' && r.status === 'pending').length;
    return `<div class="as-grp" style="margin-top:0"><h4>هوية المنصة</h4>
        <label class="as-f"><span>اسم المنصة</span><input id="as-name" maxlength="40" value="${esc(S.site.name)}"></label>
        <label class="as-f"><span>عبارة الترحيب <small>تطلع فوق الاسم في الرئيسية</small></span><input id="as-welcome" maxlength="40" value="${esc(S.site.welcome)}"></label>
        <label class="as-f"><span>سطر النسب <small>يطلع تحت الاسم في الرئيسية</small></span><input id="as-lineage" maxlength="80" value="${esc(S.site.lineage)}"></label>
        <label class="as-f"><span>رقم واتساب الإدارة <small>يطلع للزوار زر «تواصل مع الإدارة». اتركه فاضي إذا ما تبيه.</small></span><input id="as-contact" inputmode="tel" dir="ltr" placeholder="05xxxxxxxx" maxlength="16" value="${esc(S.site.contact)}"></label>
        <div class="as-act"><button type="button" class="btn" id="as-save">احفظ</button><button type="button" class="btn line" id="as-reset">رجّع النصوص الأصلية</button></div></div>
      <div class="as-grp"><h4>وش يشوف الزوار</h4>
        ${SECS.map(([k2, t, d]) => `<label class="as-sw"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-sec="${k2}" ${S.site.hide[k2] ? '' : 'checked'}><i></i></label>`).join('')}
        <p class="as-note">القسم المطفي يختفي عن الزوار، وأنت تشوفه.</p></div>
      <div class="as-grp"><h4>ميزات الأسرة</h4>
        <label class="as-sw"><span><b>التفاعل للأسرة</b><small>القلوب وتأكيد الحضور والتبريك${S.site.rx ? '' : ' · مطفأ الحين'}</small></span><input type="checkbox" data-rxon2 ${S.site.rx ? 'checked' : ''}><i></i></label>
        ${S.site.rx ? rxSwHtml() : ''}
        <label class="as-sw"><span><b>عدّاد «أسرتنا على المنصة»</b><small>نسبة من ثبّت المنصة وفعّل الإشعارات، في الرئيسية بلا أسماء${S.site.pulse ? '' : ' · مخفي الحين'}</small></span><input type="checkbox" data-pulse ${S.site.pulse ? 'checked' : ''}><i></i></label>
        <label class="as-sw"><span><b>تاريخ الميلاد (هجري)</b><small>مسجّل: ${ar(k)} من ${ar(a.length)} · ${ar(f)} بتاريخ كامل · ${pb ? nCount(pb, ['طلب واحد', 'طلبين', 'طلبات', 'طلباً']) + ' بانتظارك' : 'ما فيه طلبات'}</small></span><input type="checkbox" data-birth ${S.site.birthOn ? 'checked' : ''}><i></i></label>
        <p class="as-note">«تاريخ الميلاد» لما تفتحه يظهر في «ملفي» لكل واحد يسجّل تاريخه، والأب يسجّل لأبنائه.</p>
        <p class="as-note"><b>باركود الفرد</b> يظهر في بطاقة الهوية فقط، ويفتح المنصة على مكان صاحبه في الشجرة، ومن يضاف جديداً يظهر له باركوده فوراً. في وسط كل باركود بالمنصة شعار الجنيدلي الصغير.</p>
      </div>`;
  }
  /* ── v60: صحة المنصة. المشاكل التقنية ترتفع تلقائياً من أجهزة الأسرة (مجهولة) للخادم junaidli-push، والمشرف يقراها هنا ── */
  const HL = { d: null, at: 0, busy: false, err: '' };
  const hlFix = () => { try { return JSON.parse(localStorage.getItem('jnd-errfix') || '{}') || {}; } catch (e) { return {}; } };
  const hlDay = t => new Date(t).toISOString().slice(0, 10);
  // وصف بلغة بسيطة لما يعيشه العضو، بدون مصطلحات تقنية ولا إنجليزي (التفاصيل التقنية تبقى في الخادم للمطوّر)
  const HL_PG = { home: 'الرئيسية', tree: 'الشجرة', weddings: 'المناسبات', news: 'الأخبار', admin: 'لوحة المشرف', me: 'ملفي', more: 'المزيد', poster: 'الملصق', moments: 'اللحظات' };
  function hlDesc(o) {
    const m = String(o.msg || ''), w = String(o.where || ''), t = o.t, fam = o.fam || {}, tot = Object.values(fam).reduce((a, n) => a + n, 0) || 1;
    const share = k => Object.keys(fam).filter(x => x.indexOf(k) === 0).reduce((a, x) => a + fam[x], 0) / tot;
    const who = share('iOS') >= .8 ? ' عند مستخدمي آيفون' : share('Android') >= .8 ? ' عند مستخدمي أندرويد' : share('Desktop') >= .8 ? ' على الكمبيوتر' : '';
    const pg = HL_PG[o.pg] || (/admin/.test(w) ? 'لوحة المشرف' : '');
    if (t === 'img') return 'بعض الصور ما تظهر' + who;
    if (t === 'res') return 'جزء من الموقع ما تحمّل' + who + (pg ? ' في صفحة ' + pg : '');
    if (t === 'push') return 'التنبيهات ما تفعّلت أو ما وصلت عند البعض' + who;
    if (/Failed to fetch|NetworkError|Load failed|network|ERR_INTERNET|timeout|fetch/i.test(m)) return 'تعذّر الحفظ أو التحميل أحياناً بسبب ضعف الإنترنت' + who;
    if (/Quota|storage/i.test(m)) return 'مساحة الجوال ممتلئة عند البعض فما تنحفظ البيانات' + who;
    if (/Loading chunk|dynamically imported|Importing a module/i.test(m)) return 'جزء من الموقع ما تحمّل' + who;
    if (/permission|NotAllowed|denied/i.test(m)) return 'الجوال رفض صلاحية يحتاجها الموقع (مثل الصور أو التنبيهات)' + who;
    return 'خطأ غير معروف في صفحة ' + (pg || 'الرئيسية') + who;
  }
  // حالة كل مشكلة: جديدة (ظهرت خلال يومين)، مستمرة، اختفت (ما تكررت ٣ أيام)
  const hlChip = o => Date.now() - o.last > 3 * 864e5 ? ['gone', 'اختفت'] : Date.now() - o.first < 2 * 864e5 ? ['new', 'جديدة'] : ['on', 'مستمرة'];
  function hlRel(t) { const d = Math.floor((Date.now() - t) / 864e5), h = Math.floor((Date.now() - t) / 36e5); return h < 1 ? 'قبل دقائق' : h < 24 ? `قبل ${nCount(h, ['ساعة', 'ساعتين', 'ساعات', 'ساعة'])}` : d === 1 ? 'أمس' : `قبل ${nCount(d, ['يوم', 'يومين', 'أيام', 'يوماً'])}`; }
  function hlItems() {
    const fx = hlFix(), all = (HL.d && HL.d.items) || [];
    const act = all.filter(o => !(fx[o.fp] && o.last <= fx[o.fp])).sort((a, b) => (b.dev - a.dev) || (b.n - a.n));
    return { act, hid: all.length - act.length };
  }
  function hlState() {
    if (!HL.d) return null; const { act } = hlItems(), wk = Date.now() - 7 * 864e5, day = Date.now() - 864e5;
    const live = act.filter(o => o.last > day); if (!live.length) return { lv: 'ok', t: 'سليمة', sub: 'المنصة تعمل بشكل سليم' };
    const dev = live.reduce((a, o) => a + (o.dev || 0), 0), recent = live.some(o => o.last > day);
    const lv = recent && (dev >= 3 || live.some(o => o.n >= 20)) ? 'bad' : 'warn';
    return { lv, t: lv === 'bad' ? 'خلل' : 'تنبيه', sub: lv === 'bad' ? 'فيه خلل يحتاج متابعة' : 'فيه مشكلة بسيطة تأثر على عدد قليل' };
  }
  function hlBars() {
    const { act } = hlItems(), days = []; for (let i = 6; i >= 0; i--) days.push(hlDay(Date.now() - i * 864e5));
    const v = days.map(d => act.reduce((a, o) => a + ((o.days || {})[d] ? o.days[d].n : 0), 0)), mx = Math.max(1, ...v), W = 7 * 30;
    const wd = d => d === days[6] ? 'اليوم' : (sd(() => new Date(d + 'T12:00:00Z').toLocaleDateString('ar-SA', { weekday: 'long' })) || '').replace(/^ال/, '');
    return `<figure class="hl-w"><figcaption>آخر 7 أيام <small>${nCount(v.reduce((a, b) => a + b, 0), ['مرة واحدة', 'مرتين', 'مرات', 'مرة'])}</small></figcaption>
      <svg viewBox="0 0 ${W} 64" role="img" aria-label="عدد المشاكل يومياً لآخر سبعة أيام: ${v.map(ar).join('، ')}">${v.map((n, i) => { const h = n ? Math.max(4, Math.round(n / mx * 44)) : 2; return `<rect x="${(6 - i) * 30 + 7}" y="${48 - h}" width="16" height="${h}" rx="4" class="${n ? 'on' : ''}${i === 6 ? ' td' : ''}"><title>${esc(wd(days[i]))}: ${ar(n)}</title></rect>`; }).join('')}
      ${days.map((d, i) => `<text x="${(6 - i) * 30 + 15}" y="62" text-anchor="middle">${esc(wd(d))}</text>`).join('')}</svg></figure>`;
  }
  function hlHtml() {
    if (!HL.d) return HL.err ? `<p class="hl-msg">${sv('alert')}${esc(HL.err)} <button type="button" class="hl-retry" data-hl="re">جرّب مرة ثانية</button></p>` : `<p class="hl-msg hl-ld"><i></i>نجيب آخر الأخبار من أجهزة الأسرة…</p>`;
    const { act, hid } = hlItems(), day = Date.now() - 864e5, cur = act.filter(o => o.last > day), old = act.filter(o => o.last <= day);
    const li = o => { const [ck, ct] = hlChip(o);
      return `<li class="hl-i"><div class="hl-it"><b>${esc(hlDesc(o))}</b><span class="hl-st ${ck}">${ct}</span></div>
        <div class="hl-ft"><p class="hl-m">${sv('users')}<span>${nCount(Math.max(1, o.dev || 1), ['جهاز واحد', 'جهازين', 'أجهزة', 'جهازاً'])} تقريباً · آخر مرة ${esc(hlRel(o.last))}</span></p>
        <button type="button" class="hl-hide" data-hl="fx" data-fp="${esc(o.fp)}">إخفاء</button></div></li>`; };
    const list = cur.length ? `<ol class="hl-l">${cur.slice(0, 5).map(li).join('')}</ol>`
      : `<div class="hl-ok"><span>${sv('shield')}</span><b>المنصة تعمل بشكل سليم</b><small>ما وصلت أي مشكلة آخر ٢٤ ساعة. لو صار شي يوصلك هنا تلقائياً، بدون ما أحد يرسل لك.</small></div>`;
    const nOld = old.length + hid;
    const hist = nOld ? `<details class="hl-hs"><summary>السجل · ${nCount(nOld, ['مشكلة سابقة', 'مشكلتان سابقتان', 'مشاكل سابقة', 'مشكلة سابقة'])}</summary>${hlBars()}${old.length ? `<ol class="hl-l">${old.slice(0, 20).map(li).join('')}</ol>` : ''}${hid ? `<p class="hl-hid">${nCount(hid, ['مشكلة وحدة مخفية', 'مشكلتين مخفيتين', 'مشاكل مخفية', 'مشكلة مخفية'])} لأنك أخفيتها، وترجع لو تكررت. <button type="button" data-hl="un">أظهرها</button></p>` : ''}</details>` : '';
    return `${list}${hist}
      <p class="hl-pv">${sv('lock')}التقارير مجهولة: ما فيها أسماء ولا أرقام ولا نصوص كتبها أحد، وتنحذف تلقائياً بعد 30 يوم.</p>`;
  }
  function hlHead() {
    const st = hlState(), lv = st ? st.lv : 'ld';
    return `<div class="atl-h"><span class="atl-ic hl-ic ${lv}">${sv('shield')}</span><span><b>صحة المنصة</b><small>${st ? esc(st.sub) : 'نتأكد من أجهزة الأسرة…'}</small></span><span class="hl-pill ${lv}"><i></i>${st ? esc(st.t) : '…'}</span></div>`;
  }
  function hlPaint() { const b = $('#hl-box'); if (!b) return; b.innerHTML = hlHead() + `<div class="hl-b">${hlHtml()}</div>`; }
  async function hlLoad(force) {
    if (HL.busy || (!force && HL.d && Date.now() - HL.at < 60e3)) { hlPaint(); return; }
    HL.busy = true; HL.err = ''; if (force) { HL.d = null; } hlPaint();
    try {
      const t = window.JNDCloud && JNDCloud.idTok ? await JNDCloud.idTok() : null; if (!t) throw new Error('nologin');
      const r = await fetch((window.JNDPush ? JNDPush.API : 'https://junaidli-push.aljunaidli.workers.dev') + '/err', { headers: { Authorization: 'Bearer ' + t }, cache: 'no-store' });
      if (!r.ok) throw new Error(String(r.status)); const j = await r.json(); if (!j || !Array.isArray(j.items)) throw new Error('bad');
      HL.d = j; HL.at = Date.now();
    } catch (e) { HL.err = String(e && e.message) === 'nologin' ? 'سجّل دخول المشرف عشان تشوف التقارير' : 'ما قدرت أوصل لخادم التقارير'; }
    HL.busy = false; hlPaint();
  }
  function hlClick(b) {
    const k = b.dataset.hl, o = ((HL.d && HL.d.items) || []).find(x => x.fp === b.dataset.fp);
    if (k === 're') return hlLoad(true);
    if (k === 'fx' && o) { const f = hlFix(); f[o.fp] = o.last; try { localStorage.setItem('jnd-errfix', JSON.stringify(f)); } catch (e) { } toast('انخفت، وترجع لو تكررت'); hlPaint(); return; }
    if (k === 'un') { try { localStorage.removeItem('jnd-errfix'); } catch (e) { } hlPaint(); }
  }
  /* ── v61: الإشعارات. الأرقام والإعدادات والسجل من الخادم junaidli-push (للمشرف فقط بتوكن الدخول)، والإشعار المخصص ينزل أيضاً في جرس المنصة كخبر ── */
  // الصياغات كلها هنا في مكان واحد عشان المراجعة اللغوية. {…} تتعبّى تلقائياً. bf = صيغة المؤنث
  const PN_TXT = {
    rem: { chip: 'تذكير بمناسبة', t: 'تذكير: {المناسبة}', b: '{اليوم} {الوقت} في {المكان}. حضوركم يسعدنا.', kind: 'إعلان' },
    ann: { chip: 'إعلان مهم', t: 'إعلان من أسرة الجنيدلي', b: '{النص}', kind: 'إعلان' },
    con: { chip: 'تعزية', t: 'تعزية', b: 'انتقل إلى رحمة الله {الاسم}. إنا لله وإنا إليه راجعون. نسأل الله أن يغفر له ويرحمه.', bf: 'انتقلت إلى رحمة الله {الاسم}. إنا لله وإنا إليه راجعون. نسأل الله أن يغفر لها ويرحمها.', kind: 'تعزية' },
    cng: { chip: 'تهنئة', t: 'تهنئة', b: 'نبارك لـ{الاسم} {المناسبة}، جعلها الله مباركة.', kind: 'تهنئة' },
    sick: { chip: 'دعاء لمريض', t: 'دعواتكم', b: '{الاسم} في المستشفى، نسأل الله له الشفاء العاجل. لا بأس طهور إن شاء الله.', bf: '{الاسم} في المستشفى، نسأل الله لها الشفاء العاجل. لا بأس طهور إن شاء الله.', kind: 'خبر' }
  };
  const PN_KINDS = [['news', 'news', 'الأخبار', 'أول ما تنشر خبر'], ['moment', 'mom', 'لحظات الأسرة', 'أول ما تنشر لحظة'], ['event', 'cal', 'تذكير المناسبات', 'للجميع، حسب الوقت تحت'],
    ['decision', 'check', 'ردّك على الطلبات', 'لصاحب الطلب بس']];
  // v62: «وش يوصلني»: تنبيهات المشرف على شاشة القفل، لكل نوع مفتاح
  const PN_AK = [['inbox', 'inbox', 'كل الطلبات والاقتراحات', 'المفتاح العام لكل اللي تحت'], ['req', 'plus', 'إضافة اسم وطلب عام', 'أول ما يوصل الطلب'], ['birth', 'cake', 'تاريخ ميلاد', 'ينتظر اعتمادك'],
    ['evreq', 'cal', 'طلب مناسبة', 'قبل ما تنشرها'], ['card', 'mail', 'نشر بطاقة تهنئة', 'تنتظر موافقتك'], ['photo', 'img', 'صورة شخصية', 'تنتظر مراجعتك'], ['sug', 'pen', 'الاقتراحات', 'أول ما يوصل اقتراح'],
    ['health', 'alert', 'صحة المنصة', 'عند خلل جديد، مرة في اليوم كحد أعلى'], ['digest', 'clock', 'ملخص يومي', 'نهاية اليوم ١١:٥٩ مساءً: من انضم ومن فعّل التنبيهات'], ['act', 'bell', 'تفعيل جديد', 'أول ما يفعّل أحد التنبيهات، بالاسم']];
  const PN_H = [[5, '٨ الصبح'], [9, '١٢ الظهر'], [13, '٤ العصر']], PN_W = [['t', 'قبلها بيوم'], ['d', 'يومها'], ['b', 'الاثنين']];
  const PN_SRC = { me: ['منك', 'pen'], rem: ['تذكير تلقائي', 'cal'], news: ['خبر', 'news'], mom: ['لحظة', 'mom'], dec: ['ردّ على طلب', 'check'] };
  const PN_DEV = ['جهاز واحد', 'جهازين', 'أجهزة', 'جهازاً'], PN_TMAX = 60, PN_BMAX = 160;
  const pi = p => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${p}</svg>`;
  const PI = { phone: pi('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'), send: pi('<path d="M21 3L10 14"/><path d="M21 3l-6.5 18-3.5-7-7-3.5z"/>'),
    sl: pi('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'), ok: pi('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), list: pi('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>') };
  const PN = { d: null, sent: null, at: 0, busy: false, err: '', tp: 'rem', p: { name: '', occ: '', txt: '', f: false }, ed: null, extra: null, ph: true, bl: true, conf: false, sending: '', msg: '', bad: false };
  const pnAPI = () => (window.JNDPush ? JNDPush.API : 'https://junaidli-push.aljunaidli.workers.dev');
  async function pnReq(path, body) {
    const t = window.JNDCloud && JNDCloud.idTok ? await JNDCloud.idTok() : null; if (!t) throw new Error('nologin');
    const r = await fetch(pnAPI() + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(body) } : { headers: { Authorization: 'Bearer ' + t }, cache: 'no-store' });
    if (!r.ok) throw new Error(String(r.status)); return r.json();
  }
  async function pnLoad(force) {
    if (PN.busy || (!force && PN.d && Date.now() - PN.at < 60e3)) return;
    PN.busy = true; PN.err = '';
    if (!PN.ref && window.JNDPush && JNDPush.refresh) { PN.ref = 1; try { await JNDPush.refresh(S.me ? S.me.id : null); } catch (e) { } }
    try { const j = await pnReq('/admin/push'); if (!j || !Array.isArray(j.log) || !j.cfg || !j.cfg.on) throw new Error('bad'); PN.d = j; PN.at = Date.now(); }
    catch (e) { PN.err = String(e && e.message) === 'nologin' ? 'سجّل دخول المشرف عشان تشوف الإشعارات' : 'ما قدرت أوصل لخادم الإشعارات'; }
    PN.busy = false; if (S.view === 'admin' && AD.tab === 'push') pnPaint();
    if (PN.d) try { stLoad(); } catch (e) { }   // أرقام الأشخاص لسطر «جهاز = شخص»
  }
  // v69: قائمة KV تتأخر حتى دقيقة بعد الإرسال، فنحفظ نتيجة آخر إرسال محلياً ونعيد جلب الأرقام بعد 70 ثانية
  const pnNote = r => { if (r && r.total) { PN.sent = { ok: r.ok | 0, at: Date.now() }; clearTimeout(PN.rt); PN.rt = setTimeout(() => pnLoad(true), 70e3); } };
  const pnFill = (s, v) => s.replace(/\{([^}]+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
  function pnTime(t) {
    const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); if (!m) return '';
    let h = +m[1]; const mm = m[2], p = h < 5 ? 'فجراً' : h < 12 ? 'صباحاً' : h < 15 ? 'ظهراً' : h < 18 ? 'عصراً' : 'مساءً';
    h = h % 12 || 12; return 'الساعة ' + ar(h + (mm !== '00' ? ':' + mm : '')) + ' ' + p;
  }
  const pnEv = () => (upcoming() || [])[0] || null;
  function pnDraft() {
    const T = PN_TXT[PN.tp], p = PN.p; let t = '', b = '', miss = '';
    if (PN.tp === 'rem') {
      const e = pnEv(); if (!e && !PN.ed) return { t: '', b: '', miss: 'ما فيه مناسبة قادمة في «المناسبات»' };
      if (e) { const d = daysTo(e.date), day = d === 0 ? 'اليوم' : d === 1 ? 'غداً' : (sd(() => wday(e.date)) || ''), tm = pnTime(e.time);
        let bt = T.b; if (!e.venue) bt = bt.replace(' في {المكان}', ''); if (!tm) bt = bt.replace(' {الوقت}', ''); if (!day) bt = bt.replace('{اليوم} ', '');
        t = pnFill(T.t, { 'المناسبة': String(evTitle(e) || '').replace(/\s+/g, ' ').trim() }); b = pnFill(bt, { 'اليوم': day, 'الوقت': tm, 'المكان': String(e.venue || '').trim() }); }
    } else {
      const nm = p.name.trim(), oc = p.occ.trim(), tx = p.txt.trim();
      if (PN.tp === 'ann' && !tx) miss = 'اكتب نص الإعلان';
      if (['con', 'sick', 'cng'].includes(PN.tp) && !nm) miss = 'اكتب الاسم';
      if (PN.tp === 'cng' && !miss && !oc) miss = 'اكتب المناسبة';
      t = T.t; b = pnFill(p.f && T.bf ? T.bf : T.b, { 'الاسم': nm || '…', 'المناسبة': oc || '…', 'النص': tx || '…' });
    }
    if (PN.ed) { t = PN.ed.t; b = PN.ed.b; miss = !t.trim() ? 'اكتب العنوان' : !b.trim() ? 'اكتب النص' : ''; }
    if (PN.extra && PN.extra.trim()) b = b.trim() + ' ' + PN.extra.trim();
    t = t.replace(/\s+/g, ' ').trim(); b = b.replace(/\s+/g, ' ').trim();
    if (!miss && t.length > PN_TMAX) miss = 'العنوان أطول من ' + ar(PN_TMAX) + ' حرف';
    if (!miss && b.length > PN_BMAX) miss = 'النص أطول من ' + ar(PN_BMAX) + ' حرف';
    return { t, b, miss };
  }
  const pnWhen = at => { const d = new Date(at), day = sd(() => nDate(ymd(d))) || '', h = d.getHours(), tm = ar((h % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0')) + ' ' + (h < 12 ? 'ص' : 'م'); return [day, tm].filter(Boolean).join(' · '); };
  // سطر «جهاز = شخص»: يتغير تلقائياً مع أرقام الإشعارات وإحصائيات الأشخاص
  function pnWho(D) {
    const T = STS.d; if (!D || !T || !Array.isArray(T.people) || typeof D.devices !== 'number') return '';
    const dev = D.devices | 0, ppl = T.people.filter(x => x && x.pu).length, unk = Math.max(0, T.unk | 0), diff = dev - ppl;
    if (!dev && !ppl) return '';
    const dv = nCount(dev, ['جهاز', 'جهازان', 'أجهزة', 'جهازاً']), pp = nCount(ppl, ['شخص', 'شخصان', 'أشخاص', 'شخصاً']);
    let t = `${dv} = <b>${pp}</b>`, note = '';
    if (diff === 0) { }
    else if (diff > 0) { const un = Math.min(unk, diff), ex = diff - un;
      if (un) t += ` + <i>${esc(ar(un))} بلا اسم</i>`; if (ex) t += ` + <i>${esc(ar(ex))} ${ex === 1 ? 'جهاز إضافي لشخص موجود' : 'أجهزة إضافية لأشخاص موجودين'}</i>`;
      if (un) note = 'بلا اسم: جهاز فعّل الإشعارات ولم يختر صاحبه اسمه بعد. الإشعار يصله، لكن لا يُحسب لشخص.'; }
    else note = 'الأشخاص أكثر من الأجهزة لأن بعض الجوالات يشترك فيها أكثر من شخص.';
    return `<div class="pn-who">${t}${note ? `<small>${esc(note)}</small>` : ''}</div>`;
  }
  function pnTopHtml() {
    const D = PN.d, c = D && D.cfg, L = D && D.last ? (() => { const a0 = D.last; let ok = 0; (D.log || [a0]).forEach(m => { if (m && m.s === a0.s && Math.abs((m.at | 0) - (a0.at | 0)) < 180000) ok += m.ok | 0; }); return Object.assign({}, a0, { ok }); })() : null, L2 = PN.sent && (!L || PN.sent.at > (L.at | 0) + 5000) ? { ok: PN.sent.ok, at: PN.sent.at } : L;   // v68: «وصلهم آخر إشعار» يجمع كل دفعة الإرسال (رجال ونساء وأجهزة غير معروفة)، مو آخر سطر فقط
    const tile = (v, t) => `<div><dd>${v}</dd><dt>${t}</dt></div>`;
    const stats = `<dl class="pn-st" aria-label="أرقام الإشعارات" aria-busy="${!D}">${tile(D ? esc(ar(D.devices)) : '…', 'جهاز مفعّل')}${tile(D ? (L2 ? esc(ar(L2.ok)) : '—') : '…', 'وصلهم آخر إشعار')}${tile(D ? '+' + esc(ar(D.fresh)) : '…', 'هذا الأسبوع')}</dl>${pnWho(D)}`;
    if (!D) return stats + (PN.err ? `<p class="hl-msg">${sv('alert')}${esc(PN.err)} <button type="button" class="hl-retry" data-pn="re">جرّب مرة ثانية</button></p>` : `<p class="hl-msg hl-ld"><i></i>نجيب أرقام الإشعارات…</p>`);
    const kOn = PN_KINDS.filter(k => c.on[k[0]]).length, akOn = k => typeof c.on[k] === 'boolean' ? c.on[k] : k !== 'digest', aOn = PN_AK.filter(k => akOn(k[0])).length, KW = ['نوع واحد مفعّل', 'نوعان مفعّلان', 'أنواع مفعّلة', 'نوعاً مفعّلاً'];
    const mine = fg('pa', sv('bell'), 'وش يوصلني', nCount(aOn, KW) + ' من ' + ar(PN_AK.length), `<section class="atl pn-sec"><div class="atl-h"></div><ul class="pn-ks pn-ka">${PN_AK.map(([k, ic, t, s]) => `<li><label class="pn-k"><span class="pn-ki">${sv(ic)}</span><span class="pn-kt"><b>${t}</b><small>${s}</small></span><input type="checkbox" role="switch" data-pnk="${k}"${akOn(k) ? ' checked' : ''}><i class="pn-sw" aria-hidden="true"></i></label></li>`).join('')}</ul></section>`, false, true);
    const kinds = fg('pk', PI.sl, 'وش يوصل للأسرة', nCount(kOn, KW), `<section class="atl pn-sec"><div class="atl-h"><span class="atl-ic">${PI.sl}</span><span><b>وش يوصل للأسرة</b><small>أي نوع توقفه ما يرسل إشعار لين ترجّعه</small></span></div>
      <ul class="pn-ks">${PN_KINDS.map(([k, ic, t, s]) => `<li><label class="pn-k"><span class="pn-ki">${sv(ic)}</span><span class="pn-kt"><b>${t}</b><small>${s}</small></span><input type="checkbox" role="switch" data-pnk="${k}"${c.on[k] ? ' checked' : ''}><i class="pn-sw" aria-hidden="true"></i></label></li>`).join('')}</ul></section>`, false);
    const hn = (PN_H.find(x => x[0] === c.hour) || PN_H[0])[1];
    const seg = (key, arr, cur, lbl) => `<div class="pn-seg" role="group" aria-label="${lbl}">${arr.map(([v, t]) => `<button type="button" data-pn="${key}" data-v="${v}" aria-pressed="${cur === v}">${t}</button>`).join('')}</div>`;
    const rem = `<section class="atl pn-sec${c.on.event ? '' : ' pn-dim'}"><div class="atl-h"><span class="atl-ic">${sv('clock')}</span><span><b>تذكير المناسبات</b><small>${c.on.event ? 'بتوقيت السعودية' : 'موقوف من «وش يوصل للأسرة»'}</small></span><span class="pn-now">الحين: ${hn}</span></div>
      <p class="pn-lb">الوقت</p>${seg('hr', PN_H, c.hour, 'وقت التذكير')}<p class="pn-lb">متى يوصل</p>${seg('wh', PN_W, c.when, 'متى يوصل التذكير')}</section>`;
    return stats + kinds + mine + fg('pr', sv('clock'), 'تذكير المناسبات', c.on.event ? hn + ' · ' + (PN_W.find(x => x[0] === c.when) || PN_W[2])[1] : 'موقوف', rem, false);
  }
  function pnLogHtml() {
    const D = PN.d; if (!D) return '';
    const L = D.log || [];
    const rows = L.length ? `<ol class="pn-lg">${L.slice(0, 60).map(x => { const s = PN_SRC[x.s] || PN_SRC.me, n = Math.max(0, x.n | 0), ok = Math.min(n, Math.max(0, x.ok | 0)), pc = n ? Math.round(ok / n * 100) : 0;
      const res = n === 1 ? (ok ? 'وصل' : 'ما وصل') : n ? `${ar(ok)} من ${ar(n)}` : 'ما فيه أجهزة';
      return `<li><span class="pn-li ${esc(x.s)}">${sv(s[1])}</span><div class="pn-lt"><div class="pn-lr"><b>${esc(x.t || '')}</b><span class="pn-res">${esc(res)}</span></div><small>${esc(s[0])} · ${esc(pnWhen(x.at))}</small><div class="pn-bar" aria-hidden="true"><i style="width:${pc}%"></i></div></div></li>`; }).join('')}</ol>`
      : `<p class="pn-empty">ما انرسل أي إشعار خلال آخر ٣٠ يوم.</p>`;
    return fg('pl', PI.list, 'آخر الإشعارات', 'آخر ٣٠ يوماً' + (L.length ? ' · ' + nCount(L.length, ['إشعار واحد', 'إشعاران', 'إشعارات', 'إشعاراً']) : ''), `<section class="atl pn-sec"><div class="atl-h"><span class="atl-ic">${PI.list}</span><span><b>آخر الإشعارات</b><small>آخر ٣٠ يوم</small></span></div>${rows}</section>`, false);
  }
  function pnCmpHtml() {
    const T = PN_TXT[PN.tp], d = pnDraft(), p = PN.p, dv = PN.d ? PN.d.devices : null;
    const chips = `<div class="pn-chips" role="group" aria-label="اختر صياغة جاهزة">${Object.keys(PN_TXT).map(k => `<button type="button" data-pn="tp" data-v="${k}" aria-pressed="${PN.tp === k}">${PN_TXT[k].chip}</button>`).join('')}</div>`;
    const fld = (id, lbl, v, ph, max) => `<label class="pn-f" for="${id}">${lbl}</label><input id="${id}" class="pn-in" value="${esc(v)}" placeholder="${ph}" maxlength="${max}" autocomplete="off">`;
    const g = `<div class="pn-seg sm" role="group" aria-label="الصيغة">${[[false, 'رجل'], [true, 'امرأة']].map(([v, t]) => `<button type="button" data-pn="g" data-v="${v ? 1 : 0}" aria-pressed="${p.f === v}">${t}</button>`).join('')}</div>`;
    let prm = '';
    if (!PN.ed) {
      if (PN.tp === 'ann') prm = `<label class="pn-f" for="pn-txt">نص الإعلان</label><textarea id="pn-txt" class="pn-in" rows="3" maxlength="${PN_BMAX}" placeholder="اكتب الإعلان باختصار">${esc(p.txt)}</textarea>`;
      if (PN.tp === 'con' || PN.tp === 'sick') prm = fld('pn-name', PN.tp === 'con' ? 'اسم المتوفى' : 'اسم المريض', p.name, 'الاسم الكامل', 50) + g;
      if (PN.tp === 'cng') prm = fld('pn-name', 'اسم المهنّأ', p.name, 'مثال: عبدالله بن محمد', 50) + fld('pn-occ', 'المناسبة', p.occ, 'مثال: بمناسبة تخرجه', 50);
    }
    const box = PN.ed ? `<div class="pn-ed"><label class="pn-f" for="pn-et">العنوان</label><input id="pn-et" class="pn-in" value="${esc(PN.ed.t)}" maxlength="${PN_TMAX}" autocomplete="off">
        <label class="pn-f" for="pn-eb">النص</label><textarea id="pn-eb" class="pn-in" rows="3" maxlength="${PN_BMAX}">${esc(PN.ed.b)}</textarea></div>`
      : `<div class="pn-box" id="pn-box">${pnBoxIn(d)}</div>`;
    const ex = PN.extra != null ? `<label class="pn-f" for="pn-ex">سطر إضافي</label><input id="pn-ex" class="pn-in" value="${esc(PN.extra)}" maxlength="${PN_BMAX}" placeholder="مثال: والعزاء في بيت العائلة" autocomplete="off">` : '';
    const ck = (k, ic, t, s, on) => `<label class="pn-ch"><input type="checkbox" data-pnc="${k}"${on ? ' checked' : ''}><span>${ic}<b>${t}</b><small>${s}</small></span></label>`;
    const busy = PN.sending, can = !d.miss && d.t && (PN.ph || PN.bl);
    const acts = PN.conf ? `<div class="pn-conf" role="group" aria-label="تأكيد الإرسال"><p>${PN.ph ? `يوصل ${dv != null ? 'لـ' + esc(nCount(dv, PN_DEV)) : 'لكل الأجهزة المفعّلة'}${PN.bl ? ' وفي جرس المنصة' : ''}` : 'ينزل في جرس المنصة للكل'}. متأكد؟</p>
        <div class="adrow2"><button type="button" class="abtn pri pn-go" data-pn="go"${busy ? ' disabled' : ''}>${busy === 'all' ? 'نرسل…' : 'نعم، أرسل'}</button><button type="button" class="abtn line" data-pn="no"${busy ? ' disabled' : ''}>إلغاء</button></div></div>`
      : `<div class="adrow2"><button type="button" class="abtn pri pn-go" data-pn="all"${can && !busy ? '' : ' disabled'}>${PI.send}أرسل للأسرة</button><button type="button" class="abtn line" data-pn="me"${!d.miss && d.t && !busy ? '' : ' disabled'}>${PI.phone}${busy === 'me' ? 'نرسل…' : 'جرّبه عليّ'}</button></div>`;
    return `<div class="atl-h"><span class="atl-ic gold">${sv('pen')}</span><span><b>إشعار من عندك</b><small>صياغة جاهزة، وتقدر تعدّلها أو تضيف لها</small></span></div>
      <p class="pn-lb">اختر صياغة جاهزة</p>${chips}${prm}${box}${ex}
      <p class="pn-cnt" id="pn-cnt">${pnCnt(d)}</p>
      <div class="adrow2"><button type="button" class="abtn soft" data-pn="ed">${sv('pen')}${PN.ed ? 'الصياغة المعتمدة' : 'عدّل الصياغة'}</button><button type="button" class="abtn soft" data-pn="ex"${PN.extra != null ? ' disabled' : ''}>${sv('plus')}أضف سطر</button></div>
      <p class="pn-lb">يوصل لكل الأسرة في مكانين مع بعض</p>
      <div class="pn-chs">${ck('ph', PI.phone, 'شاشة الجوال', 'حتى وهو مقفل', PN.ph)}${ck('bl', sv('bell'), 'جرس المنصة', 'يلقاه أول ما يفتح', PN.bl)}</div>
      ${acts}<p class="pn-msg${PN.bad ? ' bad' : ''}" id="pn-msg" role="status">${esc(PN.msg)}</p>`;
  }
  function pnBoxIn(d) {
    return `<p class="pn-ok">${PI.ok}صياغة معتمدة لغوياً</p>${d.t ? `<b>${esc(d.t)}</b>` : ''}<p>${esc(d.b || d.miss)}</p>${PN.tp === 'rem' && d.t ? '<small>عبّأنا المناسبة والوقت والمكان تلقائياً من «المناسبات»</small>' : ''}`;
  }
  function pnCnt(d) {
    const tl = d.t.length, bl = d.b.length, w = (n, m) => `<span class="${n > m ? 'over' : ''}">${ar(n)} / ${ar(m)}</span>`;
    return `العنوان ${w(tl, PN_TMAX)} · النص ${w(bl, PN_BMAX)}${d.miss ? ` · <em>${esc(d.miss)}</em>` : ''}`;
  }
  function adPushTab() {
    return `<div class="adp-h"><h2>الإشعارات</h2><small>الأرقام، ووش يوصل، وإشعار من عندك</small></div>
      <div id="pn-top" aria-live="polite">${pnTopHtml()}</div>
      ${fg('pc', sv('pen'), 'إشعار من عندك', 'صياغة جاهزة قابلة للتعديل', `<section class="atl pn-sec pn-c" id="pn-cmp">${pnCmpHtml()}</section>`, true)}
      <div id="pn-log">${pnLogHtml()}</div>`;
  }
  function pnPaint() { const a = $('#pn-top'), b = $('#pn-log'); if (a) a.innerHTML = pnTopHtml(); if (b) b.innerHTML = pnLogHtml(); }
  function pnCmpPaint() {
    const c = $('#pn-cmp'); if (!c) return; const ae = document.activeElement, id = ae && c.contains(ae) ? ae.id || (ae.dataset.pn ? '[data-pn="' + ae.dataset.pn + '"]' + (ae.dataset.v != null ? '[data-v="' + ae.dataset.v + '"]' : '') : '') : '';
    c.innerHTML = pnCmpHtml();
    if (id) { const x = id[0] === '[' ? c.querySelector(id) : document.getElementById(id); if (x && !x.disabled) x.focus({ preventScroll: true }); }
  }
  // الكتابة تحدّث المعاينة والعدّاد والأزرار بس، عشان المؤشر ما يتحرك
  function pnLive() {
    const d = pnDraft(), bx = $('#pn-box'), cn = $('#pn-cnt'); if (bx) bx.innerHTML = pnBoxIn(d); if (cn) cn.innerHTML = pnCnt(d);
    const ok = !d.miss && d.t, a = $('#pn-cmp [data-pn="all"]'), m = $('#pn-cmp [data-pn="me"]');
    if (a) a.disabled = !(ok && (PN.ph || PN.bl)) || !!PN.sending; if (m) m.disabled = !ok || !!PN.sending;
  }
  async function pnCfg(patch) {
    if (!PN.d) return; const old = PN.d.cfg;
    PN.d.cfg = { on: Object.assign({}, old.on, patch.on || {}), hour: patch.hour != null ? patch.hour : old.hour, when: patch.when || old.when }; pnPaint();
    try { const j = await pnReq('/admin/push/cfg', patch); if (!j || !j.cfg) throw new Error('bad'); PN.d.cfg = j.cfg; logIt('الإشعارات', 'تعديل إعدادات الإشعارات'); toast('انحفظ'); }
    catch (e) { PN.d.cfg = old; toast('ما انحفظ، جرّب مرة ثانية'); }
    pnPaint();
  }
  // الإشعار المخصص ينزل في الجرس كخبر (نفس مسار نشر الخبر بالضبط)، فيوصل للكل حتى اللي ما فعّل التنبيهات
  async function pnBell(d) {
    const n = { id: 'n' + Date.now(), title: d.t, body: d.b, kind: PN_TXT[PN.tp].kind, pinned: false, date: new Date().toISOString(), images: [] };
    if (S.cfg.saveNews) { const r = await S.cfg.saveNews(n, [], false); if (r) Object.assign(n, r); }
    const old = (S.news || []).slice(); S.news = old.concat(n);
    try { saveNews(); } catch (x) { S.news = old; throw x; }
    logIt('إضافة خبر', n.title); sd(bellBadge);
  }
  async function pnSend(test) {
    const d = pnDraft(); if (d.miss || !d.t || PN.sending) return;
    PN.sending = test ? 'me' : 'all'; PN.msg = ''; PN.bad = false; pnCmpPaint();
    const url = PN.tp === 'rem' ? './#events' : (test || PN.bl) ? './#news' : './';
    let bell = false;
    try {
      if (test) {
        if (window.JNDPush && JNDPush.refresh) { try { await JNDPush.refresh(S.me ? S.me.id : null); } catch (e) { } }   // v61: اشتراك هذا الجهاز ينربط بالمشرف تلقائياً قبل التجربة
        const r = await pnReq('/notify', { kind: 'custom', title: d.t, body: d.b, url, to: 'me' });
        if (!r.total) { PN.bad = true; PN.msg = 'ما لقينا جهاز مشرف مفعّل. فعّل التنبيهات من «المزيد» وأنت داخل كمشرف، وبعدها جرّب.'; }
        else if (r.ok) PN.msg = 'انرسل لـ' + nCount(r.ok, PN_DEV) + ' من أجهزتك. شف جوالك.';
        else { PN.bad = true; PN.msg = 'ما وصل لأجهزتك، جرّب مرة ثانية.'; }
      } else {
        if (PN.bl) { await pnBell(d); bell = true; }
        if (PN.ph) { const r = await pnReq('/notify', { kind: 'custom', title: d.t, body: d.b, url, to: 'all' }); pnNote(r);
          PN.msg = (r.total ? `وصل لـ${ar(r.ok | 0)} من ${ar(r.total)} ${r.total > 10 ? 'جهازاً' : r.total > 2 ? 'أجهزة' : r.total === 2 ? 'جهازين' : 'جهاز'}` : 'ما فيه أجهزة مفعّلة للحين') + (bell ? '، ونزل في جرس المنصة.' : '.'); }
        else PN.msg = 'نزل في جرس المنصة للكل.';
        logIt('الإشعارات', 'إشعار للأسرة: ' + d.t);
        PN.ed = null; PN.extra = null; PN.p = { name: '', occ: '', txt: '', f: false }; PN.conf = false;
        PN.sending = ''; pnLoad(true);
      }
    } catch (e) {
      PN.bad = true; PN.msg = bell ? 'نزل في جرس المنصة، بس إشعار الجوال ما انرسل. تأكد من النت.' : 'ما انرسل، تأكد من النت وجرّب مرة ثانية.';
      if (bell) { PN.conf = false; PN.ed = null; PN.extra = null; }
    }
    PN.sending = ''; pnCmpPaint();
  }
  function pnClick(b) {
    const k = b.dataset.pn, v = b.dataset.v;
    if (k === 're') { pnLoad(true); pnPaint(); return; }
    if (k === 'hr') { const h = +v; if (PN.d && PN.d.cfg.hour !== h) pnCfg({ hour: h }); return; }
    if (k === 'wh') { if (PN.d && PN.d.cfg.when !== v) pnCfg({ when: v }); return; }
    if (k === 'tp') { if (PN.tp !== v && PN_TXT[v]) { PN.tp = v; PN.ed = null; PN.conf = false; PN.msg = ''; } pnCmpPaint(); return; }
    if (k === 'g') { PN.p.f = v === '1'; pnCmpPaint(); return; }
    if (k === 'ed') { if (PN.ed) PN.ed = null; else { const d = pnDraft(), T = PN_TXT[PN.tp]; PN.ed = { t: d.t || T.t, b: d.b.replace(/…/g, '').trim() }; if (PN.extra) { PN.ed.b = d.b; PN.extra = null; } } PN.conf = false; pnCmpPaint(); const x = $('#pn-eb'); if (x) x.focus(); return; }
    if (k === 'ex') { PN.extra = ''; pnCmpPaint(); const x = $('#pn-ex'); if (x) x.focus(); return; }
    if (k === 'me') { pnSend(true); return; }
    if (k === 'all') { if (!b.disabled) { PN.conf = true; PN.msg = ''; pnCmpPaint(); const x = $('#pn-cmp [data-pn="go"]'); if (x) x.focus(); } return; }
    if (k === 'no') { PN.conf = false; pnCmpPaint(); return; }
    if (k === 'go') { pnSend(false); }
  }
  function pnBind() {
    const p = $('#adp-push'); if (!p) return;
    p.oninput = e => { const t = e.target, v = t.value;
      if (t.id === 'pn-name') PN.p.name = v; else if (t.id === 'pn-occ') PN.p.occ = v; else if (t.id === 'pn-txt') PN.p.txt = v;
      else if (t.id === 'pn-et' && PN.ed) PN.ed.t = v; else if (t.id === 'pn-eb' && PN.ed) PN.ed.b = v; else if (t.id === 'pn-ex') PN.extra = v; else return;
      if (PN.conf) { PN.conf = false; pnCmpPaint(); return; } pnLive(); };
    p.onchange = e => { const t = e.target;
      if (t.dataset.pnk) { const on = {}; on[t.dataset.pnk] = t.checked; pnCfg({ on }); return; }
      if (t.dataset.pnc) { PN[t.dataset.pnc] = t.checked; PN.conf = false; pnCmpPaint(); } };
    pnLoad();
  }
  // بعد نشر خبر جديد: نسأل المشرف يرسل إشعار ولا لا (الافتراضي: يرسل). Esc = بدون إشعار
  function newsAsk(n) {
    const old = document.getElementById('pn-ask'); if (old) old.remove();
    const c = PN.d && PN.d.cfg, off = !!(c && c.on && c.on.news === false), dv = PN.d ? PN.d.devices : null, back = document.activeElement;
    const m = document.createElement('div'); m.id = 'pn-ask'; m.className = 'modal open pn-ask'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'pn-ask-h');
    m.innerHTML = `<div class="dlg"><div class="pn-ask-h"><span>${sv('news')}</span><h3 id="pn-ask-h">نشرت الخبر. ترسل إشعار؟</h3></div>
      <label class="pn-opt"><input type="radio" name="pn-ask" value="1"${off ? '' : ' checked'}><span><b>${n.au ? 'أرسل إشعار لـ' + esc(n.aul || 'الفرع') + ' وذريته' : 'أرسل إشعار للجميع'}</b><small>${n.au ? 'يوصل لأفراد هالفرع بس' : dv ? 'يوصل لـ' + esc(nCount(dv, PN_DEV)) + ' الحين' : 'يوصل لكل جهاز مفعّل'}</small></span></label>
      <label class="pn-opt"><input type="radio" name="pn-ask" value="0"${off ? ' checked' : ''}><span><b>بدون إشعار</b><small>للأخبار البسيطة والتصحيحات</small></span></label>
      ${off ? '<p class="pn-note">إشعارات الأخبار موقوفة من تبويب «الإشعارات»، فما راح يوصل شي حتى لو اخترت الإرسال.</p>' : ''}
      <button type="button" class="pn-done">تم</button></div>`;
    document.body.appendChild(m);
    const close = send => { m.remove(); document.removeEventListener('keydown', key, true);
      if (send && window.JNDPush) JNDPush.notify({ kind: 'news', title: 'خبر جديد من الأسرة', body: String(n.title || '').replace(/\s+/g, ' ').slice(0, 90), url: './#news', to: n.au ? { pids: newsPids(n) } : 'all' }).then(() => { PN.at = 0; });
      toast(send ? 'نرسل الإشعار للأسرة' : 'نُشر بدون إشعار'); if (back && back.isConnected) sd(() => back.focus()); };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); } };
    document.addEventListener('keydown', key, true);
    m.querySelector('.pn-done').onclick = () => { const r = m.querySelector('input[name=pn-ask]:checked'); close(!!r && r.value === '1'); };
    const f = m.querySelector('input[name=pn-ask]:checked'); if (f) f.focus();
  }
  const logBody = () => `<div class="as-bk ad-acts">${S.cfg.persistLocal ? '<button type="button" class="btn line" data-cmd="export">أرسل تعديلات الجهاز للمطوّر</button>' : ''}<button type="button" class="btn line" data-cmd="exportlog">نزّل سجل التعديلات (إكسل)</button></div>
      <div class="a-log" id="ad-log"></div>`;
  const AD_BODY = { ev: () => '<div class="ad-list" id="ad-lz-ev"></div>', nw: () => '<div class="ad-list" id="ad-lz-nw"></div>', gr: () => grAdminHtml(), wn: () => wnAdminHtml(), dup: () => '<div id="ad-lz-dup"></div>',
    set: () => setBody(), sup: () => supHTML(), log: () => logBody() };
  // صف ينفتح: الرأس .adr والجسم يتعبّى أول ما ينفتح
  const adf = (k, ic, t, sum) => { const o = AD.sec === k;
    return `<section class="adf" id="ad-s-${k}"><button type="button" class="adr" data-fold="${k}" aria-expanded="${o}" aria-controls="ad-b-${k}">${sv(ic)}<span><b>${t}</b><small>${sum}</small></span>${CHV}</button><div class="adx" id="ad-b-${k}"${o ? ' data-f="1"' : ' hidden'}>${o ? AD_BODY[k]() : ''}</div></section>`; };
  const BK = ['jnd-rows', 'jnd-events-all', 'jnd-news', 'jnd-news-del', 'jnd-reqs', 'jnd-sugs', 'jnd-log', 'jnd-site', 'jnd-admins', 'jnd-greet'];
  function adBind() {
    const on = (s, ev, fn) => { const x = $(s); if (x) x[ev] = fn; };
    const saveSite = msg => { try { localStorage.setItem('jnd-site', JSON.stringify(S.site)); } catch (e) { } applySite(); logIt('إعدادات', msg); toast('انحفظت'); };
    on('#as-save', 'onclick', () => { const g = i => { const x = $('#' + i); return x ? x.value.trim() : ''; }; S.site.name = g('as-name') || SITE0.name; S.site.welcome = g('as-welcome') || SITE0.welcome; S.site.lineage = g('as-lineage') || SITE0.lineage; S.site.contact = g('as-contact').replace(/[^\d+]/g, ''); saveSite('تعديل نصوص الموقع'); adminRender(); });
    on('#as-reset', 'onclick', () => { S.site = Object.assign({}, S.site, { name: SITE0.name, welcome: SITE0.welcome, lineage: SITE0.lineage }); saveSite('رجوع النصوص للافتراضي'); adminRender(); });
    $$('#admin [data-rxon2]').forEach(c => c.onchange = () => rxSetOn(c));
    $$('#admin [data-rxsw]').forEach(c => c.onchange = () => rxSubSet(c));
    $$('#admin [data-pulse]').forEach(c => c.onchange = () => { S.site.pulse = c.checked; saveSite(c.checked ? 'إظهار عدّاد الأسرة' : 'إخفاء عدّاد الأسرة'); });
    $$('#admin [data-birth]').forEach(c => c.onchange = () => { S.site.birthOn = c.checked; saveSite(c.checked ? 'فتح تسجيل تاريخ الميلاد' : 'قفل تسجيل تاريخ الميلاد'); if (S.view === 'me') meRender(); });
    $$('#admin [data-sec]').forEach(c => c.onchange = () => { S.site.hide[c.dataset.sec] = !c.checked; saveSite((c.checked ? 'إظهار قسم ' : 'إخفاء قسم ') + (SECS.find(x => x[0] === c.dataset.sec) || [])[1]); });
    on('#bk-dl', 'onclick', bkDownload);
    on('#bk-up', 'onclick', () => { const f = $('#bk-file'); if (f) f.click(); });
    on('#bk-file', 'onchange', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { let j = null; try { j = JSON.parse(r.result); } catch (x) { }
        const box = $('#bk-conf'); if (!box) return; box.hidden = false;
        if (!j || j.app !== 'jnd' || !j.data || !j.data['jnd-rows']) { box.innerHTML = '<b class="bad">هذا الملف مو نسخة من المنصة.</b>'; return; }
        let n = 0; try { n = JSON.parse(j.data['jnd-rows']).length; } catch (x) { }
        if (!n) { box.innerHTML = '<b class="bad">الملف ما فيه أسماء، ما نقدر نرجّعه.</b>'; return; }
        const AP = ['اسم واحد', 'اسمين', 'أسماء', 'اسماً'];
        box.innerHTML = `<b>نسخة بتاريخ ${esc(sd(() => hStr(String(j.at).slice(0, 10))))}، فيها ${nCount(n, AP)}</b><p>بتنمسح البيانات الحالية (${nCount(S.rows.length, AP)}) وتحل محلها هذي النسخة عند الجميع.</p><div class="as-act"><button type="button" class="btn danger" id="bk-go">نعم، رجّعها</button><button type="button" class="btn line" id="bk-no">إلغاء</button></div>`;
        $('#bk-no').onclick = () => { box.hidden = true; const fi = $('#bk-file'); if (fi) fi.value = ''; };
        $('#bk-go').onclick = () => { try { BK.forEach(k => { if (j.data[k] != null) localStorage.setItem(k, j.data[k]); else if (k !== 'jnd-greet') localStorage.removeItem(k); }); } catch (x) { toast('ما كفت مساحة الجهاز'); return; }
          logIt('استعادة نسخة احتياطية', String(j.at).slice(0, 10)); toast('رجعت النسخة'); reload(BK); setTimeout(() => go('admin'), 400); }; };
      r.readAsText(f); });
    if ($('#hl-box')) hlLoad();
    on('#ad-q', 'oninput', e => { AD.q = e.target.value; AD.limit = 25; AD.open = null; adDraw(); });
  }
  /* ── الأقسام الأربعة ── */
  function adTreeTab(all, dups) {
    const o = AD.sec === 'dup';
    return `<div class="adp-h"><h2>أفراد الشجرة</h2><small>${nCount(all.length, NP)}</small></div>
      <div class="adrow2"><button type="button" class="abtn pri" data-adq="person">${sv('plus')}أضف فرداً</button><button type="button" class="abtn line" data-fold="dup" aria-expanded="${o}" aria-controls="ad-b-dup">${sv('copy')}المكررة (${ar(dups.length)})</button></div>
      <section class="adf" id="ad-s-dup"><div class="adx" id="ad-b-dup"${o ? ' data-f="1"' : ' hidden'}>${o ? AD_BODY.dup() : ''}</div></section>
      ${bdTreeFold()}
      <label class="ad-q2">${sv('search')}<input id="ad-q" type="search" placeholder="ابحث عن اسم في الشجرة" aria-label="ابحث عن اسم في الشجرة" autocomplete="off" value="${esc(AD.q)}"></label>
      <div id="ad-list"></div>`;
  }
  // v58: إدارة لحظات الأسرة (adMomHtml في قسم «لحظات الأسرة» تحت) تنرسم فوق «المحتوى»
  function adMomTab() {
    const up = upcoming(), nL = newsSorted().length, g = grActive(), m = adMomHtml();
    return `${m}<div class="adp-h"><h2>المحتوى</h2><small>وش تشوفه الأسرة الحين</small></div>
      <div class="adrow2"><button type="button" class="abtn pri" data-adq="event">${sv('cal')}أضف مناسبة</button><button type="button" class="abtn line" data-adq="news">${sv('news')}أضف خبراً</button></div>
      ${adf('ev', 'cal', 'المناسبات', up.length ? nCount(up.length, ['مناسبة قادمة', 'مناسبتان قادمتان', 'مناسبات قادمة', 'مناسبة قادمة']) : 'ما فيه قادمة')}
      ${adf('nw', 'news', 'الأخبار', nL ? nCount(nL, ['خبر واحد', 'خبرين', 'أخبار', 'خبراً']) : 'ما فيه أخبار')}
      ${adf('gr', 'mail', 'تهنئة الأسرة', g ? 'شغّالة: ' + GR[g.k].b : 'مو شغّالة')}
      ${adf('wn', 'bell', 'الجديد في المنصة', wnSum())}`;
  }
  function adToolsTab() {
    const ids = adminIds(), bt = +localStorage.getItem('jnd-bk-at') || 0, lv = bkLv(), bd = bt ? new Date(bt) : null;
    const last = bd ? `آخر نسخة: ${esc(nDate(ymd(bd)))} <small>· ${esc(sd(() => wday(ymd(bd)) + ' ' + hStr(ymd(bd))))}</small>` : 'ما نزّلت نسخة للحين';
    return `<div class="adp-h"><h2>الأدوات</h2><small>المتابعة والبيانات والإعدادات</small></div>
      <h3 class="adp-sub">المتابعة</h3>
      <section class="atl hl" id="ad-s-err" aria-live="polite"><div id="hl-box">${hlHead()}<div class="hl-b">${hlHtml()}</div></div></section>
      ${adf('log', 'pen', 'سجل التعديلات', (S.log || [])[0] ? 'آخر تعديل: ' + esc(nDate(String(S.log[0].at || ''))) : 'ما فيه تعديلات')}
      <h3 class="adp-sub">البيانات</h3>
      ${fg('bk', sv('save'), 'النسخ الاحتياطي', bd ? 'آخر نسخة: ' + esc(nDate(ymd(bd))) : 'لم تُنزَّل نسخة بعد', `<div class="atl" id="ad-bk"><div class="atl-h"><span class="atl-ic">${sv('save')}</span><span><b>النسخ الاحتياطي</b><small>نسخة كاملة فيها الأسماء والمناسبات والأخبار والطلبات والسجل والإعدادات. الجوالات تبقى مشفّرة فيها.</small></span></div>
        <p class="atl-last ${lv}"><i></i><span>${last}</span></p>
        <div class="adrow2"><button type="button" class="abtn pri" id="bk-dl">${sv('down')}نزّل نسخة الحين</button><button type="button" class="abtn line" id="bk-up">${sv('up')}رجّع من نسخة</button></div>
        <input type="file" id="bk-file" accept=".json,application/json" hidden><div id="bk-conf" class="bk-conf" hidden></div></div>`, true)}
      ${fg('io', vi('io'), 'التصدير والاستيراد', 'إكسل: تصدير الشجرة · إضافة أسماء', `<div class="atl" id="ad-xl"><div class="atl-h"><span class="atl-ic gold">${sv('sheet')}</span><span><b>التصدير لإكسل</b><small>ملف فيه كل أفراد الشجرة، يفتح في إكسل.</small></span></div>
        <div class="atl-cols" aria-label="أعمدة الملف">${['الرقم', 'الاسم', 'رقم الأب', 'نسب الأب', 'الجنس', 'تاريخ الميلاد', 'حالة التأكيد'].map(t => `<span>${t}</span>`).join('')}</div>
        <div class="adrow2 one"><button type="button" class="abtn line" data-xl="tree">${sv('down')}صدّر الشجرة لإكسل</button><button type="button" class="abtn line" data-cmd="exportlog">${sv('down')}نزّل سجل التعديلات (إكسل)</button></div></div>
      <div class="atl" id="ad-imp"><div class="atl-h"><span class="atl-ic">${sv('up')}</span><span><b>أضف أسماء من إكسل</b><small>لما يكون عندك أسماء كثيرة. قبل الإضافة تنحفظ نسخة احتياطية تلقائياً، وتقدر تتراجع.</small></span></div>
        <div class="atl-steps"><span>الملف</span><span>المراجعة</span><span>الإضافة</span></div>
        <button type="button" class="abtn pri full" data-xl="imp">استورد من إكسل${ARW}</button></div>`, false)}
      <h3 class="adp-sub">الإعدادات</h3>
      ${adf('set', 'gear', 'إعدادات المنصة', 'التفاعل: ' + (S.site.rx ? 'شغّال' : 'مطفأ') + ' · تاريخ الميلاد: ' + (S.site.birthOn ? 'مفتوح' : 'مقفل'))}
      ${adf('sup', 'shield', 'المشرفون', ids.length ? nCount(ids.length, ['مشرف واحد', 'مشرفين', 'مشرفين', 'مشرفاً']) : 'ما حددت مشرفين')}`;
  }
  // v68: تبويب «التقارير»: الإحصائيات والتفاعل وتقارير النشر والتقرير الشهري (كانت تحت «الأدوات»)
  function adRepTab() {
    return `<div class="adp-h"><h2>التقارير</h2><small>الإحصائيات والتفاعل والنشر</small></div>
      ${fg('st', vi('chart'), 'الإحصائيات', STS.d ? '…' : 'الانتشار والزيارات وتواريخ الميلاد', '<div id="st-box"></div>', false, true)}
      ${fg('rx', sv('heart'), 'التفاعل', 'قلوب اللحظات · الحضور · الأخبار', '<div id="rx-box"></div>', false)}
      ${fg('np', sv('share'), 'تقارير النشر', 'تقرير لكل فرع، وتقرير عام للأسرة', '<div id="np-box"></div>', false, '٦٨')}
      ${fg('rp', vi('doc'), 'حصاد الأسرة', 'أرقام الفترة بصورة للواتساب · قصة أو مربع', '<div id="rp-box"></div>', false, ['٦٢', '٦٨'])}`;
  }
  function adminRender() {
    const box = $('#admin'); if (!box) return; if (!isAdmin()) { box.innerHTML = ''; return; }
    if (!box.dataset.dg) { box.dataset.dg = '1'; box.addEventListener('click', adClick); box.addEventListener('keydown', adKey); }
    const ae = document.activeElement, fk = ae && box.contains(ae) && ae.id ? { id: ae.id, s: sd(() => ae.selectionStart), e: sd(() => ae.selectionEnd) } : null, back = whyKeep(box);
    const all = S.all.filter(n => !n.pending), dups = dupScan(), P = admPend(dups), tab = AD.tab, me = S.me || gateNode();
    if (AD.sec && AD_TAB[AD.sec] !== tab) AD.sec = '';
    const gens = all.length ? Math.max(...all.map(n => n.depth)) + 1 : 0, cnt = { ok: all.filter(n => n.lk === 'ok').length, pr: all.filter(n => n.lk === 'pr').length, un: all.filter(n => n.lk === 'un').length };
    const hd = sd(() => { const t = iso(today()); return wday(t) + ' ' + hStr(t); });
    const wl = [P.r ? nCount(P.r, ['طلب واحد', 'طلبان', 'طلبات', 'طلباً']) : '', P.s ? nCount(P.s, ['اقتراح واحد', 'اقتراحان', 'اقتراحات', 'اقتراحاً']) : '', P.d ? nCount(P.d, ['اسم مكرر محتمل', 'اسمان مكرران محتملان', 'أسماء مكررة محتملة', 'اسماً مكرراً محتملاً']) : ''].filter(Boolean);
    const wsub = wl.map(x => `<span class="nw">${esc(x)}</span>`).join(' و');
    box.innerHTML = `<header class="ad-hero" aria-labelledby="ad-hi"><div class="adh2-in">
        <div class="adh2-top"><span class="ad-badge">${sv('shield')}لوحة المشرف</span><button class="ad-out" type="button" data-cmd="logout">${sv('out')}اخرج</button></div>
        <h1 id="ad-hi">${me ? `${me.gender === 'female' ? 'حيّاكِ' : 'حيّاك'} الله يا ${esc(me.name)}` : 'حيّاك الله'}</h1>
        ${hd ? `<p class="ad-date">${sv('moon')}<time>${esc(hd)}</time></p>` : ''}<p class="ad-live${navigator.onLine ? '' : ' off'}" id="ad-live" aria-live="off"><i></i><span></span></p>
        <dl class="ad-k2" aria-label="أرقام المنصة"><div><dt>فرد</dt><dd data-lv="h-n">${ar(all.length)}</dd></div><div><dt>أجيال</dt><dd data-lv="h-g">${ar(gens)}</dd></div><div><dt>مناسبة قادمة</dt><dd data-lv="h-e">${ar(upcoming().length)}</dd></div><div><dt>خبر</dt><dd data-lv="h-w">${ar(newsSorted().length)}</dd></div></dl>
        <div class="ad-st2" role="group" aria-labelledby="ad-st2-t"><div class="ad-st2-h"><span id="ad-st2-t">حالة الأسماء</span><span>اضغط أي حالة وتفتح لك <b>الشجرة</b></span></div>
          <div class="ad-bar" aria-hidden="true">${['ok', 'pr', 'un'].map(k => cnt[k] ? `<i class="${k}" style="flex:${cnt[k]}"></i>` : '').join('')}</div>
          <div class="ad-st2-b">${[['ok', 'مؤكد'], ['pr', 'غير مؤكد'], ['un', 'غير واضح']].map(([k, t]) => `<button type="button" class="ast-${k}" data-adh="${k}" aria-pressed="${tab === 'tree' && AD.st === k}"><b data-lv="h-${k}">${ar(cnt[k])}</b><small><i></i>${t}</small></button>`).join('')}</div></div>
      </div>${P.n ? `<button type="button" class="ad-wait" data-adw><span class="w-ic">${sv('inbox')}</span><span>عندك ${nCount(P.n, ['أمر واحد', 'أمران', 'أمور', 'أمراً'])} بانتظار قرارك<small>${wsub}</small></span>${CHV.replace('class="arw"', 'class="w-go"')}</button>`
        : `<div class="ad-wait calm"><span class="w-ic">${sv('check')}</span><span>ما فيه شي بانتظارك اليوم<small>خلصت كل الطلبات والاقتراحات</small></span></div>`}
      </header>${wnBanner()}
      <nav class="adt" role="tablist" aria-label="أقسام لوحة المشرف">${AD_TABS.map(([k, ic, t]) => { const on = tab === k, n = k === 'inbox' ? P.n : 0;
        return `<button type="button" role="tab" id="adt-${k}" aria-controls="adp-${k}" data-adt="${k}" aria-selected="${on}" tabindex="${on ? 0 : -1}"${n ? ` aria-label="${t}، ${nCount(n, ['أمر واحد', 'أمران', 'أمور', 'أمراً'])}"` : ''}>${sv(ic)}<span>${t}</span>${n ? `<i class="adt-n" aria-hidden="true">${n > 99 ? '99+' : ar(n)}</i>` : ''}</button>`; }).join('')}</nav>
      <section class="adp" id="adp-${tab}" role="tabpanel" aria-labelledby="adt-${tab}">${tab === 'tree' ? adTreeTab(all, dups) : tab === 'mom' ? adMomTab() : tab === 'rep' ? adRepTab() : tab === 'tools' ? adToolsTab() : tab === 'push' ? adPushTab() : ''}</section>`;
    if (tab === 'inbox') adInbox(dups);
    adBindAll();
    if (tab === 'rep') { stBind(); rpBind(); npBind(); if (fgOpen('st', false)) stPaint(true); if (fgOpen('rp', false)) rpPaint(); if (fgOpen('np', false)) npPaint(); if (fgOpen('rx', false)) rxAdPaint(); stSum(); }
    if (tab === 'tree') adDraw();
    if (AD.sec) adFill(AD.sec);
    back();
    if (fk) { const x = document.getElementById(fk.id); if (x && box.contains(x)) { x.focus({ preventScroll: true }); if (fk.s != null && fk.s !== '') sd(() => x.setSelectionRange(fk.s, fk.e)); } }
    livePaint();
    if (AD.to) { const id = AD.to; AD.to = null; requestAnimationFrame(() => { const t = document.getElementById(id), f = t && t.closest('.v79f'); if (f && t !== f) { const h = f.querySelector('[data-fg]'); if (h && h.getAttribute('aria-expanded') !== 'true') fgSet(h.dataset.fg, true); } if (t) t.scrollIntoView({ behavior: dnRM() ? 'auto' : 'smooth', block: 'start' }); }); }
  }
  const LOGA = { edit: 'تعديل' }, logA = a => LOGA[a] || a;
  function logHTML(l) {
    if (!Array.isArray(l) || !l.length) return '<p class="as-note ad-none">ما فيه تعديلات للحين</p>';
    return l.slice(0, 40).map(x => `<div class="lg"><span class="lg-a">${esc(logA(x.action))}</span><span>${esc(x.text)}${x.by ? `<small class="lg-by"> — ${esc(x.by)}</small>` : ''}</span><time>${esc(sd(() => new Date(x.at).toLocaleString('ar-SA-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' })))}</time></div>`).join('');
  }
  function openAdd(father) {
    A.father = father || null; A.rows = [{ name: '', gender: 'male', birth: '' }];
    $('#a-q').value = ''; $('#a-res').innerHTML = ''; $('#a-done').style.display = 'none'; $('#a-body').style.display = '';
    step(A.father ? 2 : 1); $('#addm').classList.add('open');
    if (!A.father) setTimeout(() => $('#a-q').focus(), 50);
  }
  function step(k) {
    A.step = k;
    $$('#addm .st').forEach((e, i) => { e.classList.toggle('on', i + 1 === k); e.classList.toggle('done', i + 1 < k); });
    $$('#addm .pane').forEach((e, i) => e.hidden = i + 1 !== k);
    if (k === 2) { $('#a-father').innerHTML = `<span class="dot" style="background:${ROLE[A.father.role].c}"></span><div><small>الأب</small><b>${esc(lineage(A.father, 6))}</b></div><button type="button" class="lnkbtn" id="a-change">تغيير</button>`;
      $('#a-change').onclick = () => step(1); drawRows(); }
    if (k === 3) drawReview();
  }
  function drawReview() {
    const list = A.rows.filter(r => r.name);
    $('#a-review').innerHTML = list.map(r => `<div class="rv-item"><span class="dot" style="background:${r.gender === 'female' ? 'var(--r-girl)' : 'var(--r-son)'}"></span>
      <div><b>${esc(r.name)}</b> ${r.gender === 'female' ? 'بنت' : 'بن'} ${esc(lineage(A.father, 5))}${r.birth ? `<small> · مواليد ${esc(r.birth)}</small>` : ''}</div></div>`).join('');
  }
  function bindAdd() {
    const m = $('#addm');
    m.addEventListener('click', e => { if (e.target === m || e.target.hasAttribute('data-close')) m.classList.remove('open'); });
    $('#a-q').addEventListener('input', () => {
      const res = search($('#a-q').value).slice(0, 8);
      $('#a-res').innerHTML = res.map(n => `<button type="button" data-id="${n.id}"><span class="dot" style="background:${ROLE[n.role].c}"></span><span style="flex:1;min-width:0"><b>${esc(n.name)}</b>${n.parent ? (n.gender === 'female' ? 'بنت ' : 'بن ') + esc(chain(n).slice(1, 6).map(dispName).join(' بن ').replace(' بن آل جنيدلي', ' آل جنيدلي')) : 'آل جنيدلي'}<small>${n.kids.length ? ` · ${n.kids.length} أبناء` : ''}</small></span>${relTag(n)}</button>`).join('')
        || ($('#a-q').value.trim() ? '<div class="empty">ما لقيته. اكتب اسم الأب ثم اسم أبوه، مثل «فيصل عثمان».</div>' : '');
      $$('#a-res button').forEach(b => b.onclick = () => { A.father = S.byId[b.dataset.id]; step(2); setTimeout(() => $('#a-rows [data-n]').focus(), 50); });
    });
    $('#a-more').onclick = addRow;
    $('#a-next').onclick = () => {
      if (!A.rows.some(r => r.name)) { toast('اكتب اسم واحد على الأقل'); return; }
      const exist = new Set(A.father.kids.map(k => norm(k.name)));
      const dup = A.rows.filter(r => r.name && exist.has(norm(r.name)));
      if (dup.length && !A.dupOk) { A.dupOk = true; drawRows(); toast('فيه اسم موجود أصلاً تحت ' + A.father.name + '، تأكد ثم اضغط التالي مرة ثانية'); return; }
      A.dupOk = false; step(3); };
    $('#a-back').onclick = () => step(2);
    $('#a-send').onclick = async () => {
      const kids = A.rows.filter(r => r.name);
      const who = {};
      const btn = $('#a-send'); btn.disabled = true;
      try {
        const r = S.cfg.addChildren ? await S.cfg.addChildren(A.father, kids, who) : { pending: false };
        const pending = !r || r.pending !== false;
        kids.forEach((k, i) => S.rows.push({ id: (r && r.ids && r.ids[i]) || 'n' + Date.now() + i, father_id: A.father.id, name: k.name, gender: k.gender, birth: k.birth,
          kind: 'ورقة', link: pending ? 'محتمل' : 'مؤكد', name_c: 'واضح', note: null, x: null, y: null, pending, at: new Date().toISOString() }));
        const father = A.father; father.collapsed = false;
        logIt('إضافة', `${kids.map(k => k.name).join('، ')} تحت ${lineage(father, 3)}`);
        refresh(); saveRows(); const f = S.byId[father.id];
        $('#a-body').style.display = 'none'; $('#a-done').style.display = 'block';
        $('#a-done-t').textContent = `أُضيف ${kids.length === 1 ? kids[0].name : kids.length + ' أسماء'} تحت ${f.name} في الشجرة.`;
        $('#a-show').onclick = () => { m.classList.remove('open'); go('tree', f); };
        $('#a-again').onclick = () => openAdd(f);
      } catch (e) { toast('ما تمت الإضافة، جرّب مرة ثانية'); }
      btn.disabled = false;
    };
  }
  /* ── المشرف ── */
  // أقل من 24 ساعة: عدّ تنازلي بالساعات ثم بالدقائق، ويتحدّث كل دقيقة (data-mexp)
  const momLeftH = exp => { const ms = exp - Date.now(); if (ms <= 0) return 'تختفي الحين'; const h = Math.floor(ms / 36e5);
    return h >= 1 ? 'باقي ' + nCount(h, ['ساعة', 'ساعتين', 'ساعات', 'ساعة']) : 'باقي ' + nCount(Math.max(1, Math.ceil(ms / 6e4)), ['دقيقة', 'دقيقتين', 'دقائق', 'دقيقة']); };
  setInterval(() => { document.querySelectorAll('[data-mexp]').forEach(e => { e.textContent = momLeftH(+e.dataset.mexp); }); }, 60e3);
  const momLeft = x => { if (x.exp - Date.now() < 864e5) return `<span data-mexp="${+x.exp}">${momLeftH(x.exp)}</span>`; const d = Math.round((momDay0(x.exp - 1) - momDay0(Date.now())) / MOM_DAY);
    return d <= 0 ? 'تختفي اليوم' : d === 1 ? 'تختفي غداً' : d === 2 ? 'تختفي بعد يومين' : `تختفي بعد ${ar(d)} ${d <= 10 ? 'أيام' : 'يوماً'}`; };
  const MOM_TN = { img: ['img', 'صورة'], pic: ['img', 'صورة'], txt: ['txt', 'نص'], url: ['link', 'رابط'], yt: ['vid', 'يوتيوب'], vid: ['vid', 'فيديو'] };
  const momTitle = m => m.k === 'p' ? (m.t === 'txt' ? m.txt : m.cap || (m.t === 'url' ? m.url : m.t === 'yt' || m.t === 'vid' ? 'مقطع بدون تعليق' : 'صورة بدون تعليق')) : m.k === 'b' ? `${m.n.gender === 'female' ? 'مولودة جديدة' : 'مولود جديد'}: ${m.n.name} ${m.n.gender === 'female' ? 'بنت' : 'بن'} ${m.n.parent.name}${m.n.parent.parent ? ' بن ' + m.n.parent.parent.name : ''}` : m.k === 'e' ? `اليوم ${evTitle(m.e)}` : `خبر جديد: ${m.n.title || ''}`;
  const MOM_AUTO = [['b', 'baby', 'مولود جديد'], ['e', 'cal', 'مناسبة اليوم'], ['n', 'news', 'خبر جديد']];
  function adMomHtml() {
    const L = momList().slice().reverse(), I = MOM.idx || momClean({});
    return `<div class="adp-h"><h2>لحظات الأسرة</h2><small>تطلع للأسرة في الشعار فوق</small></div>
      <button type="button" class="abtn gold full" data-mom-add>${sv('plus')}أضف لحظة</button>
      <p class="ma-use" id="mm-use">${MOM.use ? `مساحة الصور والمقاطع: المستخدم ${szAr(MOM.use.used)} من ${szAr(MOM.use.max)}` : ''}</p>
      <div class="mm-sw mm-vt"><label>${sv('eye')}<span><b>اعرض عدد المشاهدات للأسرة</b><small>يشوف الأعضاء العدد فقط بدون أسماء</small></span><input type="checkbox" data-mmvc${S.site && S.site.momVc ? ' checked' : ''}><i aria-hidden="true"></i></label></div>
      ${fg('mp', vi('list'), `المنشورة الحين (${ar(L.length)})`, 'تختفي تلقائياً بعد مدتها', `${L.length ? `<div class="mm-l">${L.map(m => `<div class="mm-r"><button type="button" class="mm-th${m.k === 'p' ? '' : ' auto'}" data-mmopen="${esc(m.id)}"${m.k === 'p' && (m.t === 'img' || m.t === 'pic') ? ` data-mmth="${esc(m.id)}"` : ''} aria-label="اعرض اللحظة">${sv(m.k === 'p' ? MOM_TN[m.t][0] : m.k === 'b' ? 'baby' : m.k === 'e' ? 'cal' : 'news')}</button>
        <div class="mm-t"><b>${esc(momTitle(m))}</b><small><span class="mm-k${m.k === 'p' ? '' : ' auto'}">${m.k === 'p' ? MOM_TN[m.t][1] : 'تلقائي'}</span>${momLeft(m)}</small>${m.k === 'p' && /^(img|pic|vid)$/.test(m.t) ? `<label class="mm-fw"><input type="checkbox" data-mmfw="${esc(m.id)}"${(I.ns || []).includes(m.id) ? '' : ' checked'}><i aria-hidden="true"></i><span>السماح بالتحويل</span></label>` : ''}</div>
        <button type="button" class="mm-vc" data-mmvcn="${esc(m.id)}" aria-label="من شاف اللحظة" disabled><b>…</b><span>شافها</span></button>
        <button type="button" class="mm-del" data-mmdel="${esc(m.id)}" aria-label="احذف اللحظة">${sv('trash')}</button></div>`).join('')}</div>
        <p class="mm-lock">${sv('lock')}الأسماء تطلع لك فقط لما تضغط على العدد</p>`
        : '<p class="ad-empty mm-none">ما فيه لحظات منشورة الحين. اضغط «أضف لحظة» وابدأ.</p>'}`, true)}
      ${fg('ma', vi('auto'), 'اللحظات التلقائية', `${nCount(MOM_AUTO.length, ['نوع واحد', 'نوعان', 'أنواع', 'نوعاً'])} · تطلع لحالها`, `<div class="mm-sw">${MOM_AUTO.map(([k, ic, t]) => `<label>${sv(ic)}<span><b>${t}</b></span><input type="checkbox" data-mmsw="${k}"${I.auto[k] ? ' checked' : ''}><i aria-hidden="true"></i></label>`).join('')}</div>`, false)}`;
  }
  function momAdBind() {
    const box = $('#admin'); if (!box || AD.tab !== 'mom') return;
    const add = $('[data-mom-add]', box); if (add) add.onclick = momAddOpen;
    $$('[data-mmdel]', box).forEach(b => b.onclick = () => armDelete(b, () => momDelete(b.dataset.mmdel, b)));
    $$('[data-mmsw]', box).forEach(c => c.onchange = async () => {
      const k = c.dataset.mmsw, on = c.checked; c.disabled = true;
      try { await momIdxWrite(I => { I.auto[k] = on; }); logIt('لحظات الأسرة', (on ? 'تشغيل' : 'إيقاف') + ' اللحظات التلقائية: ' + (MOM_AUTO.find(x => x[0] === k) || [])[2]); toast('انحفظ'); }
      catch (e) { c.checked = !on; toast('ما انحفظ، جرّب مرة ثانية'); }
      c.disabled = false; if (AD.tab === 'mom' && S.view === 'admin') adminRender();
    });
    // v59: الضغط على صورة اللحظة يفتحها في العارض، والعدد يفتح الأسماء، والمفتاح يشغّل العدد للأسرة
    $$('[data-mmopen]', box).forEach(b => b.onclick = () => momOpen(b.dataset.mmopen));
    // v65: «السماح بالتحويل» لكل لحظة (الافتراضي مسموح، والممنوعة في ns)
    $$('[data-mmfw]', box).forEach(c => c.onchange = async () => {
      const id = c.dataset.mmfw, on = c.checked; c.disabled = true;
      try { await momIdxWrite(I => { I.ns = (I.ns || []).filter(x => x !== id); if (!on) I.ns.push(id); }); logIt('لحظات الأسرة', (on ? 'السماح بتحويل لحظة: ' : 'قفل تحويل لحظة: ') + momTitle(momList().find(x => x.id === id) || { k: 'p', t: 'pic' })); toast('انحفظ'); }
      catch (e) { c.checked = !on; toast('ما انحفظ، جرّب مرة ثانية'); }
      c.disabled = false; });
    $$('[data-mmvcn]', box).forEach(b => b.onclick = () => momWho(b.dataset.mmvcn));
    const fill = () => $$('[data-mmvcn]', box).forEach(b => { const o = MOM.vc[b.dataset.mmvcn], n = o ? Object.keys(o).length : 0; $('b', b).textContent = ar(n); b.disabled = false; b.setAttribute('aria-label', `شافها ${ar(n)}، اعرض الأسماء`); });
    if ($('[data-mmvcn]', box)) momVcLoad(!MOM.vcAt || Date.now() - MOM.vcAt > 60000).then(fill).catch(() => $$('[data-mmvcn] b', box).forEach(b => { b.textContent = '؟'; }));
    const vt = $('[data-mmvc]', box); if (vt) vt.onchange = async () => {
      const on = vt.checked; vt.disabled = true;
      try { await JNDCloud.momPut('vcfg', { on: on ? '1' : '0' }); S.site.momVc = on; localStorage.setItem('jnd-site', JSON.stringify(S.site)); logIt('لحظات الأسرة', (on ? 'إظهار' : 'إخفاء') + ' عدد المشاهدات للأسرة'); toast('انحفظ'); }
      catch (e) { vt.checked = !on; toast('ما انحفظ، جرّب مرة ثانية'); }
      vt.disabled = false;
    };
    if (!MOM.use || Date.now() - MOM.use.at > 60000) momUsage().then(u => { const e = $('#mm-use'); if (e) e.textContent = `مساحة الصور والمقاطع: المستخدم ${szAr(u.used)} من ${szAr(u.max)}`; }).catch(() => { });
    $$('[data-mmth]', box).forEach(async el => { if ((MOM.idx && MOM.idx.l.find(x => x.id === el.dataset.mmth) || {}).t === 'pic') { el.innerHTML = `<img src="${esc(momSrc(el.dataset.mmth))}" alt="" loading="lazy">`; return; } try { const s = await momImg(el.dataset.mmth); if (document.body.contains(el)) el.innerHTML = `<img src="${s}" alt="">`; } catch (e) { } });
  }
  // نقرأ الفهرس من السحابة قبل الكتابة (مشرف ثاني يمكن عدّله)، ونطبّق التعديل، ونكتبه
  async function momIdxWrite(fn) {
    if (!momCloud()) throw new Error('cloud');
    const d = await JNDCloud.momGet('idx'); let o = {}; if (d && typeof d.v === 'string') try { o = JSON.parse(d.v); } catch (e) { }
    const I = momClean(o), now = Date.now(); fn(I); Object.keys(I.hid).forEach(k => { if (I.hid[k] < now) delete I.hid[k]; }); I.ns = (I.ns || []).filter(x => I.l.some(y => y.id === x));
    const v = JSON.stringify(I); if (v.length > MOM_IDX_MAX) throw new Error('full');
    await JNDCloud.momPut('idx', { v }); MOM.idx = I; MOM.at = now; IDB.set('idx', I); momLogo(); return I;
  }
  // سجل مشاهدات اللحظات المحذوفة/المنتهية: mom/vhist = {v: JSON {d: {يوم: عدد}, a: [معرّفات تمت أرشفتها]}}، عشان التقرير الشهري والسنوي ما ينقص مع مسح اللحظة
  const MVID = /^m[0-9a-z]{6,40}$/, dkey = t => { const d = new Date(t + 3 * 3600e3); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };   // توقيت الرياض مثل نوافذ التقرير
  // عدّ أيام زيارة شخص داخل نافذة (a..z بعدد الأيام منذ اليوم) من الخريطة الثنائية اللي يرجعها الخادم؛ -1 = ما فيه خريطة
  const bmC = (b, a, z) => { if (!b || a >= 400) return -1; let n = 0; try { const s = atob(String(b).replace(/-/g, '+').replace(/_/g, '/')); for (let d = Math.max(0, a); d < z && (d >> 3) < s.length; d++) if ((s.charCodeAt(d >> 3) >> (d & 7)) & 1) n++; } catch (e) { return -1; } return n; };
  async function momVhRead() { let o = { d: {}, a: [] }; const x = await JNDCloud.momGet('vhist');   // الخطأ يطلع للمستدعي (ما نكتب فوق سجل ما قدرنا نقرأه)؛ null = ما فيه سجل بعد
    if (x && typeof x.v === 'string') { const j = JSON.parse(x.v); if (j && typeof j.d === 'object') o = { d: j.d || {}, a: Array.isArray(j.a) ? j.a : [] }; } return o; }
  async function momArchive(ids) {   // يحفظ مشاهدات هذي اللحظات في السجل الدائم قبل مسح مستنداتها
    ids = ids.filter(id => MVID.test(id)); if (!ids.length) return true; if (!JNDCloud.momViews || !JNDCloud.hasTok()) throw new Error('notok');
    const H = await momVhRead(), vc = await JNDCloud.momViews(ids); let ch = 0;
    ids.forEach(id => { if (H.a.includes(id)) return; const o = vc[id]; if (o) Object.keys(o).forEach(k => { if (o[k] > 0) { const dk = dkey(o[k]); H.d[dk] = (H.d[dk] || 0) + 1; } }); H.a.push(id); ch = 1; });
    if (!ch) return true; H.a = H.a.filter(x => x === 'seed-1').concat(H.a.filter(x => x !== 'seed-1').slice(-2000));   // علامة seed-1 تبقى دائماً، وإلا انضافت أرقامها مرة ثانية
    await JNDCloud.momPut('vhist', { v: JSON.stringify(H) }); return true;
  }
  async function momVhLoad() {   // كل مشاهدات اللحظات: الحيّة + المنتهية اللي ما انمسحت + السجل الدائم
    const L = await JNDCloud.momList(), ids = (L || []).map(x => x.id).filter(x => x.startsWith('v-')).map(x => x.slice(2)).filter(id => MVID.test(id));
    const vc = ids.length ? await JNDCloud.momViews(ids) : {}; let H = { d: {}, a: [] }; try { H = await momVhRead(); } catch (e) { throw e; }
    if (!H.a.includes('seed-1') && JNDCloud.hasTok && JNDCloud.hasTok()) {   // إضافة لمرة وحدة: مشاهدات لحظتين انحذفتا قبل الأرشفة (أرقام ذكرها المالك: 40 بداية رجب، و65 بعدها بأسبوع)
      H.d['20261211'] = (H.d['20261211'] || 0) + 40; H.d['20261215'] = (H.d['20261215'] || 0) + 65; H.a.push('seed-1');
      try { await JNDCloud.momPut('vhist', { v: JSON.stringify(H) }); } catch (e) { H.d['20261211'] -= 40; H.d['20261215'] -= 65; H.a.pop(); }
    }
    return { vc, H };
  }
  async function momDelete(id, btn) {
    const m = momList().find(x => x.id === id); if (!m) { adminRender(); return; } if (btn) btn.disabled = true;
    try {
      if (m.k === 'p') { if (m.t === 'img') await JNDCloud.momDel(id); await momIdxWrite(I => { I.l = I.l.filter(x => x.id !== id); }); IDB.del('img:' + id); try { await momArchive([id]); JNDCloud.momDel('v-' + id).catch(() => { }); } catch (e) { toast('انحذفت اللحظة، لكن مشاهداتها ما انحفظت في السجل فتركتها لين تنحفظ'); } if (m.t === 'pic' || m.t === 'vid') { momMediaDel(id); MOM.use = null; } }
      else await momIdxWrite(I => { I.hid[id] = m.exp; });
      logIt('لحظات الأسرة', 'حذف لحظة: ' + momTitle(m)); toast('انحذفت اللحظة');
    } catch (e) { toast('ما انحذفت، جرّب مرة ثانية'); }
    adminRender();
  }
  // المنتهية: يمسحها المشرف أول ما يدخل (مرة في الجلسة)، ومعها أي صورة يتيمة (انرفعت وما دخلت الفهرس)
  async function momSweep() {
    if (MOM.swept || !isAdmin() || !momCloud() || !JNDCloud.hasTok()) return; MOM.swept = 1;
    try {
      const now = Date.now(), d = await JNDCloud.momGet('idx'); let o = {}; if (d && typeof d.v === 'string') try { o = JSON.parse(d.v); } catch (e) { }
      const I = momClean(o), oldM = I.l.filter(x => x.exp <= now), old = oldM.map(x => x.id);
      oldM.forEach(x => { if (x.t === 'pic' || x.t === 'vid') momMediaDel(x.id); });   // v62c: وسائط الـWorker تنحذف مع انتهاء لحظتها
      let orph = []; try { orph = (await JNDCloud.momList()).filter(x => {   // v59: مستندات المشاهدات v-… تنمسح مع لحظتها (والتلقائية بعد 10 أيام)، و vcfg يبقى
        if (x.id === 'idx' || x.id === 'vcfg' || x.id === 'vhist' || x.id === 'lstat') return false; const live = id => I.l.some(y => y.id === id && y.exp > now);
        if (x.id.startsWith('v-')) { const id = x.id.slice(2); return id.startsWith('m') ? !live(id) && now - x.ct > MOM_DAY : now - x.ct > 10 * MOM_DAY; }
        return !I.l.some(y => y.id === x.id) && now - x.ct > MOM_DAY; }).map(x => x.id); } catch (e) { }
      const staleHid = Object.keys(I.hid).some(k => I.hid[k] < now);
      if (!old.length && !orph.length && !staleHid) return;
      try { await momArchive(old.concat(orph).filter(x => x.startsWith('v-')).map(x => x.slice(2)).concat(old)); } catch (e) { MOM.swept = 0; return; }   // ما نمسح قبل ما تنحفظ المشاهدات
      for (const id of old.concat(orph)) { try { await JNDCloud.momDel(id); } catch (e) { } IDB.del('img:' + id); }
      if (old.length || staleHid) await momIdxWrite(J => { J.l = J.l.filter(x => x.exp > now); });
      if (old.length) { toast(`انمسحت ${nCount(old.length, ['لحظة منتهية', 'لحظتان منتهيتان', 'لحظات منتهية', 'لحظة منتهية'])}`); logIt('لحظات الأسرة', 'مسح اللحظات المنتهية'); }
      if (S.view === 'admin' && AD.tab === 'mom') adminRender();
    } catch (e) { MOM.swept = 0; }
  }
  /* ── ضغط الصورة في الجوال: عرض 1080 بالكثير وحجم ≈120KB، والرسم على canvas يمسح بيانات الصورة (ومنها الموقع) ── */
  function momDecode(file) {
    return new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('decode')); }; im.src = u; });
  }
  /* v62c: إضافة لحظة بأربعة أنواع (صورة · نص · رابط · فيديو). الصورة والمقطع بجودتهما الأصلية في الـWorker (R2)، والحد 500MB للملف (رفع مجزّأ) و9GB للكل */
  const MOM_FMAX = 500 * 1048576, MOM_TT = [['pic', 'img', 'صورة'], ['txt', 'txt', 'نص'], ['url', 'link', 'رابط'], ['vid', 'vid', 'فيديو']];
  const mbAr = n => ar((n / 1048576).toFixed(n < 10485760 ? 1 : 0));
  // v66: المساحة بالجيجا إذا تعدّت ١ جيجا (الحد الكلي ٩ جيجا في R2)
  const szAr = n => n >= 1073741824 ? ar((n / 1073741824).toFixed(n < 10737418240 ? 1 : 0)).replace(/[.٫]٠$/, '') + ' جيجا' : mbAr(n) + ' م.ب';
  async function momTok() { const t = JNDCloud.idTok && await JNDCloud.idTok(); if (!t) throw new Error('nologin'); return t; }
  async function momUsage() { const r = await fetch(MOM_W + '/admin/media', { cache: 'no-store', headers: { Authorization: 'Bearer ' + await momTok() } }); if (!r.ok) throw new Error('http ' + r.status); const j = await r.json(); MOM.use = { used: +j.used || 0, max: +j.max || 9 * 1073741824, at: Date.now() }; return MOM.use; }
  // طلب واحد بـXHR (عشان تقدّم الرفع)؛ يرجّع JSON أو يرمي خطأ برمز الـWorker
  function momXhr(t, method, url, body, hd, onp) {
    return new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open(method, url); x.setRequestHeader('Authorization', 'Bearer ' + t); for (const k in hd || {}) x.setRequestHeader(k, hd[k]);
      if (onp) x.upload.onprogress = e => { if (e.lengthComputable) onp(e.loaded); };
      x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch (e) { } if (x.status === 200 && j.ok) res(j); else { const er = new Error(j.error || 'http ' + x.status); er.st = x.status; rej(er); } };
      x.onerror = () => rej(new Error('net')); x.send(body); });
  }
  /* v66: الملف حتى 50MB بطلب واحد، والأكبر (حتى 500MB) مجزّأ: أجزاء ≈20MB بالتتابع، وكل جزء يعاد حتى ٣ مرات، وإلغاء الرفع عند الفشل */
  const MOM_ONE = 50 * 1048576;
  async function momUpload(id, blob, exp, onp) {
    const t = await momTok(), U = MOM_W + '/m/' + id, N = blob.size, fin = j => { if (MOM.use) MOM.use.used = +j.used || MOM.use.used; return j; };
    if (N <= MOM_ONE) return fin(await momXhr(t, 'PUT', U, blob, { 'Content-Type': blob.type, 'X-Exp': String(exp) }, l => onp && onp(l / N)));
    const c = await momXhr(t, 'POST', U + '?mp=create', null, { 'Content-Type': blob.type, 'X-Exp': String(exp), 'X-Size': String(N) }), q = '&u=' + encodeURIComponent(c.u), P = Math.min(+c.part || 20 * 1048576, 24 * 1048576), parts = [];
    try {
      for (let n = 1, o = 0; o < N; n++, o += P) {
        const ch = blob.slice(o, Math.min(o + P, N));
        for (let k = 0; ; k++) { try { const r = await momXhr(t, 'PUT', U + '?mp=part&n=' + n + q, ch, null, l => onp && onp((o + l) / N)); parts.push({ n, etag: r.etag }); break; }
          catch (e) { if (k >= 2 || e.st === 401 || e.st === 413 || e.st === 415) throw e; await new Promise(r => setTimeout(r, 1500 * (k + 1))); } }
      }
      return fin(await momXhr(t, 'POST', U + '?mp=done' + q, JSON.stringify({ parts }), { 'Content-Type': 'application/json' }));
    } catch (e) { fetch(U + '?mp=abort' + q, { method: 'DELETE', headers: { Authorization: 'Bearer ' + t } }).catch(() => { }); throw e; }
  }
  const momMediaDel = id => momTok().then(t => fetch(MOM_W + '/m/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + t } })).catch(() => { });
  // الصورة بدقتها الأصلية: نعيد رسمها بنفس الأبعاد (يمسح بيانات الموقع من الملف) بجودة عالية، وإذا تعدّت الحد نصغّرها شوي
  async function momFull(file) {
    const im = await momDecode(file), W0 = im.naturalWidth, H0 = im.naturalHeight; if (!W0 || !H0) throw new Error('decode');
    let s = Math.min(1, 4096 / Math.max(W0, H0));
    for (let round = 0; round < 4; round++) {
      const w = Math.round(W0 * s), h = Math.round(H0 * s), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
      const bl = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.93)); c.width = c.height = 0; if (bl && bl.size <= MOM_FMAX) return { blob: bl, w, h, url: URL.createObjectURL(bl) }; s *= 0.8;
    }
    throw new Error('size');
  }
  function momVidMeta(file) { return new Promise((res, rej) => { const u = URL.createObjectURL(file), v = document.createElement('video'); v.preload = 'metadata'; v.muted = true;
    v.onloadedmetadata = () => res({ d: v.duration, url: u }); v.onerror = () => { URL.revokeObjectURL(u); rej(new Error('decode')); }; v.src = u; }); }
  function momAddOpen() {
    if (!momCloud() || !JNDCloud.hasTok()) { toast('سجّل دخول الإدارة عشان تنشر لحظة'); return; }
    const old = $('#mom-add'); if (old) old.remove();
    const MA = { t: 'pic', bg: 0, f: null, url: '' }, ret = document.activeElement;
    const d = document.createElement('div'); d.className = 'sh'; d.id = 'mom-add'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'ma-h');
    d.innerHTML = `<div class="sh-c"><div class="sh-grip"></div>
      <div class="sh-h"><h3 id="ma-h">لحظة جديدة</h3><button class="sh-x" type="button" aria-label="إغلاق">${sv('xmark')}</button></div>
      <div class="ma-tt" role="tablist" aria-label="نوع اللحظة">${MOM_TT.map(([k, ic, t]) => `<button type="button" role="tab" data-mat="${k}" aria-selected="${k === 'pic'}">${sv(ic)}<span>${t}</span></button>`).join('')}</div>
      <div id="ma-body"></div>
      <label class="fld" id="ma-capf"><span id="ma-capl">تعليق قصير (اختياري)<small id="ma-n">${ar(0)} من ${ar(MOM_CAP)}</small></span><input id="ma-cap" maxlength="${MOM_CAP}" placeholder="مثال: من اجتماع الأسرة في بريدة" autocomplete="off"></label>
      <div class="fld"><span id="ma-dl">تختفي بعد</span><div class="seg3" role="radiogroup" aria-labelledby="ma-dl">${[[1, 'يوم'], [3, '3 أيام'], [7, 'أسبوع']].map(([v, t]) => `<label><input type="radio" name="ma-d" value="${v}"${v === 3 ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></div>
      <p class="ma-use" id="ma-use"></p>
      <p class="ma-err" id="ma-err" role="alert" hidden></p>
      <p class="note">${sv('info')}<span>المنصة مفتوحة لكل من عنده الرابط، فاختر المحتوى بعناية.</span></p>
      <div class="adrow2"><button type="button" class="abtn gold" id="ma-go">انشر اللحظة</button><button type="button" class="abtn line" id="ma-no">إلغاء</button></div><div class="ma-pb" id="ma-pb" hidden role="progressbar" aria-label="تقدّم الرفع" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div></div>`;
    document.body.appendChild(d); document.body.classList.add('sh-open');
    const body = $('#ma-body', d), cap = $('#ma-cap', d), go = $('#ma-go', d), er = $('#ma-err', d), use = $('#ma-use', d);
    const err = t => { er.textContent = t; er.hidden = !t; };
    const useTxt = () => { const u = MOM.use; use.textContent = u ? `المساحة المستخدمة للصور والمقاطع: ${szAr(u.used)} من ${szAr(u.max)}` : ''; use.classList.toggle('hi', !!u && u.used > u.max * 0.85); };
    momUsage().then(useTxt).catch(() => { }); useTxt();
    const freeUrl = () => { if (MA.f && MA.f.url) URL.revokeObjectURL(MA.f.url); };
    const fileBox = (kind) => { const f = MA.f; if (!f) return `<button type="button" class="ph-empty" id="ma-pick">${sv(kind === 'vid' ? 'up' : 'img')}${kind === 'vid' ? `ارفع مقطعاً<small>بجودته الأصلية، حتى ${ar(500)} م.ب</small>` : 'اختر صورة<small>تنحفظ بجودتها الأصلية</small>'}</button>`;
      return `<div class="ph-pick">${kind === 'vid' ? `<video src="${f.url}" muted playsinline preload="metadata"></video>` : `<img src="${f.url}" alt="معاينة الصورة">`}<span class="ph-sz">${mbAr(f.blob.size)} م.ب${f.d ? ' · ' + ar(Math.round(f.d)) + ' ث' : ''}</span><button type="button" class="ph-chg" id="ma-chg">${sv(kind === 'vid' ? 'vid' : 'img')}${kind === 'vid' ? 'غيّر المقطع' : 'غيّر الصورة'}</button></div>`; };
    const draw = () => {
      $$('[data-mat]', d).forEach(b => b.setAttribute('aria-selected', String(b.dataset.mat === MA.t)));
      $('#ma-capf', d).hidden = MA.t === 'txt'; $('#ma-capl', d).firstChild.textContent = MA.t === 'url' ? 'عنوان الرابط (يطلع للأسرة)' : 'تعليق قصير (اختياري)';
      if (MA.t === 'pic') body.innerHTML = `<div id="ma-ph">${fileBox('pic')}</div><input type="file" id="ma-file" accept="image/*" hidden>`;
      else if (MA.t === 'txt') body.innerHTML = `<div class="ma-tp" id="ma-tp" style="background:${MOM_BG[MA.bg]}"${MA.bg === MOM_BG.length - 1 ? ' data-lt' : ''}><p id="ma-tpv"></p></div>
        <div class="fld"><span id="ma-bgl">لون الخلفية</span><div class="ma-bg" role="radiogroup" aria-labelledby="ma-bgl">${MOM_BG.map((c, k) => `<button type="button" role="radio" data-mabg="${k}" aria-checked="${k === MA.bg}" aria-label="لون ${ar(k + 1)}" style="background:${c}"></button>`).join('')}</div></div>
        <label class="fld"><span>النص<small id="ma-tn">${ar(0)} من ${ar(MOM_TXT)}</small></span><textarea id="ma-txt" rows="3" maxlength="${MOM_TXT}" placeholder="مثال: جمعة مباركة يا أهلنا"></textarea></label>`;
      else if (MA.t === 'url') body.innerHTML = `<label class="fld"><span>الرابط</span><input id="ma-url" type="url" inputmode="url" dir="ltr" maxlength="300" placeholder="https://" autocomplete="off"></label><p class="ma-hint">${sv('lock')}روابط https فقط، وتطلع للأسرة بزر «افتح الرابط»</p>`;
      else body.innerHTML = `<label class="fld"><span>رابط يوتيوب</span><input id="ma-yt" type="url" inputmode="url" dir="ltr" maxlength="300" placeholder="https://youtu.be/…" autocomplete="off"></label>
        <div class="ma-or"><span>أو</span></div><div id="ma-ph">${fileBox('vid')}</div><input type="file" id="ma-file" accept="video/mp4,video/webm,video/quicktime" hidden>`;
      const pk = $('#ma-pick, #ma-chg', body), fi = $('#ma-file', body); if (pk) pk.onclick = () => { fi.value = ''; fi.click(); };
      if (fi) fi.onchange = () => onFile(fi.files && fi.files[0]);
      const tx = $('#ma-txt', body); if (tx) { tx.value = MA.txt || ''; const up = () => { MA.txt = tx.value; $('#ma-tpv', body).textContent = tx.value || 'اكتب نصك هنا'; const tp = $('#ma-tp', body), L = tx.value.length; tp.classList.toggle('l', L > 140 && L <= 260); tp.classList.toggle('xl', L > 260 && L <= 430); tp.classList.toggle('xxl', L > 430); $('#ma-tn', body).textContent = `${ar(tx.value.length)} من ${ar(MOM_TXT)}`; }; tx.oninput = up; up(); }
      $$('[data-mabg]', body).forEach(b => b.onclick = () => { MA.bg = +b.dataset.mabg; draw(); });
      const ui = $('#ma-url', body); if (ui) { ui.value = MA.url || ''; ui.oninput = () => { MA.url = ui.value; }; }
      const yi = $('#ma-yt', body); if (yi) { yi.value = MA.yt || ''; yi.oninput = () => { MA.yt = yi.value; }; }
    };
    const onFile = async f => {
      if (!f) return; err('');
      if (MA.t === 'vid') {
        if (!/^video\/(mp4|webm|quicktime)$/.test(f.type)) { err('المقطع لازم يكون MP4 أو MOV أو WebM'); return; }
        if (f.size > MOM_FMAX) { err(`المقطع أكبر من ${ar(500)} م.ب، قصّره أو صوّره بجودة أقل`); return; }
        let mt; try { mt = await momVidMeta(f); } catch (e) { err('ما انفتح المقطع في هالمتصفح، جرّب مقطع MP4'); return; }
        freeUrl(); MA.f = { blob: f, url: mt.url, d: mt.d }; draw(); return;
      }
      const heic = /hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name || '');
      if (!heic && !/^image\//.test(f.type || '')) { err('الملف مو صورة، اختر صورة JPG أو PNG'); return; }
      go.disabled = true; $('#ma-ph', body).innerHTML = `<button type="button" class="ph-empty" disabled>${sv('img')}جاري تجهيز الصورة…</button>`;
      try { const r = await momFull(f); freeUrl(); MA.f = r; } catch (e) { err(heic ? 'صورة HEIC ما انفتحت في هالمتصفح، اختر صورة JPG أو PNG' : String(e && e.message) === 'size' ? 'الصورة كبيرة جداً، اختر صورة ثانية' : 'الملف مو صورة، اختر صورة JPG أو PNG'); }
      go.disabled = false; draw();
    };
    $$('[data-mat]', d).forEach(b => b.onclick = () => { if (go.disabled || MA.t === b.dataset.mat) return; freeUrl(); MA.f = null; MA.t = b.dataset.mat; err(''); draw(); });
    draw();
    cap.oninput = () => { $('#ma-n', d).textContent = `${ar(cap.value.length)} من ${ar(MOM_CAP)}`; };
    const close = () => { freeUrl(); d.remove(); document.body.classList.remove('sh-open'); document.removeEventListener('keydown', key, true); try { ret && ret.focus({ preventScroll: true }); } catch (e) { } };
    const key = e => { if (e.key === 'Escape' && !go.disabled) { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
    document.addEventListener('keydown', key, true);
    $('.sh-x', d).onclick = $('#ma-no', d).onclick = () => { if (!go.disabled) close(); };
    d.addEventListener('click', e => { if (e.target === d && !go.disabled) close(); });
    go.onclick = async () => {
      err(''); const c = cap.value.trim().replace(/\s+/g, ' '), now0 = Date.now();
      const dur = +(($('input[name=ma-d]:checked', d) || {}).value || 3), id = 'm' + now0.toString(36) + Math.random().toString(36).slice(2, 8), exp = now0 + dur * MOM_DAY;
      const it = { id, at: now0, exp, cap: MA.t === 'txt' ? '' : c, t: MA.t };
      if (c.length > MOM_CAP) { err('التعليق طويل، اختصره'); return; }
      if (MA.t === 'txt') { const tx = String(MA.txt || '').trim(); if (!tx) { err('اكتب النص أول'); return; } it.txt = tx.slice(0, MOM_TXT); it.bg = MA.bg; }
      else if (MA.t === 'url') { const u = momUrl(MA.url); if (!u) { err('الرابط لازم يبدأ بـ https:// ويكون صحيحاً'); return; } it.url = u; }
      else if (MA.t === 'vid') { const y = String(MA.yt || '').trim(); if (y) { const yid = momYt(y); if (!yid) { err('رابط يوتيوب غير صحيح'); return; } it.t = 'yt'; it.yt = yid; } else if (!MA.f) { err('الصق رابط يوتيوب أو ارفع مقطعاً'); return; } else it.d = Math.round(MA.f.d); }
      else if (!MA.f) { err('اختر صورة أول'); return; }
      if ((MOM.idx || momClean({})).l.filter(x => x.exp > Date.now()).length >= MOM_MAX) { err('مساحة اللحظات امتلأت، احذف لحظة أول'); return; }
      const up = (it.t === 'pic' || it.t === 'vid') ? MA.f.blob : null;
      if (up && MOM.use && MOM.use.used + up.size > MOM.use.max) { err(`المساحة ما تكفي (المستخدم ${szAr(MOM.use.used)} من ${szAr(MOM.use.max)})، احذف لحظة فيها مقطع أول`); return; }
      go.disabled = true; go.textContent = 'جاري النشر…'; $('#ma-no', d).disabled = true;
      try {
        if (up) { const pb = $('#ma-pb', d); if (pb) pb.hidden = false; await momUpload(id, up, exp, p => { const n = Math.round(p * 100); go.textContent = `جاري الرفع ${ar(n)}٪`; if (pb) { pb.firstChild.style.width = n + '%'; pb.setAttribute('aria-valuenow', n); } }); }
        try { await momIdxWrite(I => { if (I.l.filter(x => x.exp > Date.now()).length >= MOM_MAX) throw new Error('full'); I.l.push(it); }); }
        catch (e) { if (up) momMediaDel(id); throw e; }
        const kind = { pic: 'صورة', txt: 'نص', url: 'رابط', yt: 'يوتيوب', vid: 'فيديو' }[it.t];
        logIt('لحظات الأسرة', 'نشر لحظة (' + kind + ')' + (c ? ': ' + c : it.txt ? ': ' + it.txt.slice(0, 60) : '')); close();
        if (window.JNDPush) JNDPush.notify({ kind: 'moment', title: 'لحظة جديدة من الأسرة', body: (c || it.txt || '').slice(0, 90) || 'افتحوا المنصة وشوفوا اللحظة من الشعار', url: './#moments', to: 'all' });
        toast('نُشرت اللحظة، وتطلع للأسرة في الشعار'); adminRender();
      } catch (e) { const m = String(e && e.message); go.disabled = false; go.textContent = 'انشر اللحظة'; { const pb = $('#ma-pb', d); if (pb) { pb.hidden = true; pb.firstChild.style.width = '0'; } } $('#ma-no', d).disabled = false;
        err(m === 'full' ? 'مساحة اللحظات امتلأت، احذف لحظة أول' : m === 'big' ? `الملف أكبر من ${ar(500)} م.ب` : m === 'type' ? 'نوع الملف غير مدعوم، استخدم JPG أو PNG أو MP4 أو MOV' : m === 'nologin' || m === 'auth' ? 'سجّل دخول الإدارة من جديد' : 'ما تم النشر، جرّب مرة ثانية'); momUsage().then(useTxt).catch(() => { }); }
    };
    setTimeout(() => { const b = $('#ma-pick', d); try { b && b.focus({ preventScroll: true }); } catch (e) { } }, 50);
  }
  // أنماط الأدوات اللي ما يحتاجها الزائر (تنضاف للصفحة مع الملف)
  const ADM_CSS = `
/* v58 · الاستيراد من إكسل: نافذة بملء الشاشة بثلاث خطوات (تصميم المصمم design/admin-58.css القسم 9، والأسماء بادئتها imp- عشان ما تتعارض مع .drop و.rs في الموقع) */
.imp{position:fixed;inset:0;z-index:55;display:flex;flex-direction:column;background:var(--paper)}
.imp svg{fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.imp-h{flex:none;display:flex;align-items:center;gap:10px;padding:calc(8px + env(safe-area-inset-top)) 16px 8px;background:#fff;border-bottom:1px solid var(--line)}
.imp-h h3{flex:1;min-width:0;margin:0;font-size:16.5px;color:var(--g-dark)}
.imp-h .sh-x .arw{width:20px;height:20px}
.imp-stp{flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:10px 16px;background:#fff;border-bottom:1px solid var(--line);margin:0;list-style:none}
.imp-stp li{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--muted);min-width:0;white-space:nowrap}
.imp-stp li::after{content:'';flex:1;min-width:6px;height:2px;border-radius:2px;background:var(--line)}
.imp-stp li:last-child::after{display:none}
.imp-stp i{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:13px;font-weight:700;border:1.5px solid var(--line);background:#fff;color:var(--muted)}
.imp-stp i svg{width:15px;height:15px}
.imp-stp .done i{background:#3F7C69;border-color:#3F7C69;color:#fff} .imp-stp .done::after{background:#3F7C69}
.imp-stp .cur{color:var(--g-dark)} .imp-stp .cur i{border-color:var(--g-dark);background:var(--g-dark);color:#fff}
.imp-b{flex:1;overflow:auto;padding:14px 16px 20px;overscroll-behavior:contain}
.imp-b>.atl:first-child{margin-top:0}
.imp-f{flex:none;display:grid;grid-template-columns:1.6fr 1fr;gap:8px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid var(--line);box-shadow:0 -6px 18px rgba(29,42,41,.06)}
.imp-f.one{grid-template-columns:1fr}
.imp-f .abtn{min-height:48px;padding:6px 12px;white-space:normal}
.imp-f .abtn[disabled]{background:#E6EAE7;color:#4F5D58;cursor:not-allowed;font-size:13px}
.imp-f .arw,.imp-h .arw{flex:none}
.imp-ti{margin:0 0 10px;font-size:16px;color:var(--g-dark)}
.imp-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:170px;margin-top:12px;border:2px dashed #C9D9D3;border-radius:18px;background:#fff;text-align:center;padding:16px;color:var(--g-dark);cursor:pointer}
.imp-drop svg{width:34px;height:34px;color:var(--g)}
.imp-drop b{font-size:15px} .imp-drop small{font-size:13px;color:var(--muted)}
.imp-drop.busy{cursor:progress;border-style:solid;background:#F6FAF8}
.imp-drop:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.imp-err{display:flex;gap:8px;align-items:flex-start;margin:12px 0 0;padding:10px 12px;border-radius:12px;background:#FBEDEA;border:1px solid #EFCFC6;color:#8F3A26;font-size:13.5px;line-height:1.7}
.imp-err svg{width:18px;height:18px;flex:none;margin-top:3px}
.imp-tw{overflow-x:auto;margin-inline:-2px;padding-inline:2px}
.imp-tbl{width:100%;border-collapse:separate;border-spacing:0;margin-top:10px;font-size:12.5px;background:#fff;border:1px solid var(--line);border-radius:14px;overflow:hidden}
.imp-tbl th,.imp-tbl td{padding:8px;text-align:start;vertical-align:top;border-bottom:1px solid #EEF1EE;line-height:1.5}
.imp-tbl td:last-child,.imp-tbl th:last-child{white-space:nowrap}
.imp-tbl th{background:var(--paper);font-weight:700;color:var(--g-dark)}
.imp-tbl tr:last-child td{border-bottom:0}
.imp-tl .abtn{margin-top:12px}
.imp-rs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.imp-rs button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:72px;padding:10px 12px;border-radius:16px;border:1.5px solid;font:inherit;cursor:pointer;text-align:start;min-width:0}
.imp-rs b{display:flex;align-items:center;gap:6px;font-size:22px;line-height:1.1;font-variant-numeric:tabular-nums}
.imp-rs b svg{width:18px;height:18px}
.imp-rs small{font-size:12.5px;font-weight:600;line-height:1.4}
.imp-rs .g{background:#EEF5F1;border-color:#CFE3D8;color:#2F6B5F}
.imp-rs .y{background:#FBF4E2;border-color:#E6D3A2;color:#6B5228}
.imp-rs .r{background:#FBEDEA;border-color:#EFCFC6;color:#8F3A26}
.imp-rs button[aria-pressed=true]{box-shadow:inset 0 0 0 2px currentColor}
.imp-rs button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.imp .adp-sub{margin:18px 2px 0;font-size:14px}
.imp .ir{position:relative;margin-top:8px;padding:12px;padding-inline-start:16px;border-radius:14px;background:#fff;border:1px solid var(--line);overflow:hidden}
.imp .ir::before{content:'';position:absolute;inset-block:0;inset-inline-start:0;width:5px;background:var(--c)}
.imp .ir.g{--c:#3F7C69} .imp .ir.y{--c:#C09A4E;background:#FFFCF3;border-color:#EFE2BF} .imp .ir.r{--c:#C0533A;background:#FFF9F7;border-color:#F2D9D2} .imp .ir.s{--c:#9AA6A1;background:#F7F8F6}
.imp .ir-h{display:flex;align-items:flex-start;gap:8px}
.imp .ir-h>svg{width:18px;height:18px;flex:none;margin-top:3px;color:var(--c)}
.imp .ir-h>span:not(.ir-n){flex:1;min-width:0}
.imp .ir-h b{display:block;font-size:14px;line-height:1.6;color:var(--ink);overflow-wrap:anywhere}
.imp .ir-h small{display:block;font-size:12.5px;line-height:1.7;color:var(--muted);overflow-wrap:anywhere}
.imp .ir-n{flex:none;font-size:12.5px;color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.imp .ir-m{margin:8px 0 0;font-size:13px;line-height:1.7;font-weight:600;overflow-wrap:anywhere}
.imp .ir.y .ir-m{color:#6B5228} .imp .ir.r .ir-m{color:#8F3A26} .imp .ir.s .ir-m{color:#4F5D58}
.imp .ir-fix{display:block;font-weight:400;color:var(--ink);margin-top:2px}
.imp .ir-c{display:grid;gap:6px;margin-top:8px}
.imp .ir-c label{display:flex;align-items:center;gap:10px;min-height:44px;padding:6px 12px;border-radius:12px;border:1.5px solid #E9DDBE;background:#fff;font-size:13.5px;line-height:1.5;cursor:pointer;overflow-wrap:anywhere}
.imp .ir-c input{width:20px;height:20px;flex:none;margin:0;accent-color:var(--g-dark)}
.imp .ir-c label:has(input:checked){border-color:var(--g-dark);background:#F3F8F6;font-weight:700}
.imp .ir-c label:has(input:focus-visible){outline:3px solid var(--gold);outline-offset:1px}
.imp .imp-all{margin-top:10px}
.imp-note{display:flex;gap:8px;margin:14px 0 0;padding:10px 12px;border-radius:12px;background:#FBF4E2;color:#6B5228;font-size:13px;line-height:1.7}
.imp-note svg{width:18px;height:18px;flex:none;margin-top:3px}
.imp-done{text-align:center;padding:10px 4px 4px}
.imp-done i{display:grid;place-items:center;width:72px;height:72px;margin:0 auto 10px;border-radius:50%;background:#3F7C69;color:#fff;box-shadow:0 0 0 8px #E3EFE9}
.imp-done i svg{width:34px;height:34px;stroke-width:2.4}
.imp-done h4{margin:0;font-family:var(--display);font-size:24px;line-height:1.5;color:var(--g-dark)}
.imp-done p{margin:4px 0 0;font-size:13.5px;color:var(--muted);line-height:1.8}
.imp-undo{margin-top:14px;padding:12px;border-radius:14px;background:#FBEDEA;border:1.5px solid #EFCFC6;color:#8F3A26;font-size:13.5px;line-height:1.7}
.imp-undo p{margin:0 0 10px;font-weight:600}
.abtn.imp-redf{background:#A8432C;color:#fff}
.abtn.imp-redl{background:#fff;color:#8F3A26;border:1.5px solid #E2B4A8}
body.imp-open .toast{bottom:calc(84px + env(safe-area-inset-bottom))!important}
@media (min-width:861px){.imp{inset:0 calc(50% - 360px)}.imp-h,.imp-f{border-inline:1px solid var(--line)}}
/* v59 · فلتر «السابقة» */
.hfl svg,#hf-sh svg,.mm-vt svg,.mm-lock svg{fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.hfl{min-width:0;width:100%}
.hfl-bar{display:flex;gap:8px;margin:4px 0 0;min-width:0}
.hfl-q{flex:1;min-width:0;display:flex;align-items:center;gap:8px;height:44px;padding:0 12px;border-radius:14px;background:#fff;border:1.5px solid var(--line)}
.hfl-q:focus-within{border-color:var(--gold)}
.hfl-q svg{width:18px;height:18px;flex:none;color:var(--muted)}
.hfl-q input{flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;font-size:14px;color:var(--ink)}
.hfl-btn{flex:none;display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 14px;border-radius:14px;border:1.5px solid var(--line);background:#fff;font:inherit;font-size:14px;font-weight:600;color:var(--g-dark);cursor:pointer}
.hfl-btn svg{width:18px;height:18px}
.hfl-btn em{font-style:normal;min-width:20px;height:20px;padding:0 5px;border-radius:99px;background:var(--g-dark);color:#fff;font-size:12px;line-height:20px;text-align:center}
.hfl-btn em[hidden]{display:none}
.hfl-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.hfl-chips button{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:99px;border:1.5px solid var(--line);background:#fff;font:inherit;font-size:13.5px;font-weight:600;color:var(--ink);cursor:pointer}
.hfl-chips button svg{width:16px;height:16px}
.hfl-chips button small{font-size:12px;color:var(--muted);font-weight:600}
.hfl-chips button[aria-pressed=true]{background:var(--g-dark);border-color:var(--g-dark);color:#fff}
.hfl-chips button[aria-pressed=true] small{color:#D6E4DF}
.hfl-chips button:focus-visible,.hfl-btn:focus-visible,.hfl-clr:focus-visible,.hfl-rst:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.hfl-act{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;font-size:13px;color:var(--muted)}
.hfl-act b{color:var(--ink)}
.hfl-clr,.hfl-rst{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 6px;border:0;background:none;font:inherit;font-size:13.5px;font-weight:600;color:#8F3A26;cursor:pointer}
.hfl-clr svg{width:16px;height:16px}
.hfl-rst{color:var(--g-dark);margin-inline-start:auto}
.hfl-empty{text-align:center;padding:22px 10px 8px}
.hfl-empty i{display:grid;place-items:center;width:56px;height:56px;margin:0 auto 10px;border-radius:50%;background:#EEF3F1;color:var(--g-dark)}
.hfl-empty i svg{width:26px;height:26px}
.hfl-empty b{display:block;font-size:15px;color:var(--ink)}
.hfl-empty p{margin:6px 0 14px;font-size:13px;line-height:1.7;color:var(--muted)}
.hfl-g h4{margin:14px 0 0;font-size:13.5px;color:var(--muted)}
/* v59 · مشاهدات اللحظات في اللوحة */
.mm-vt{margin-top:12px}
button.mm-th{border:0;padding:0;cursor:pointer;font:inherit}
button.mm-th:focus-visible,.mm-vc:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.mm-vc{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:2px 4px;border-radius:12px;border:1px solid var(--line);background:#fff;font:inherit;cursor:pointer;color:var(--g-dark)}
.mm-vc b{font-size:16px;line-height:1.2;font-variant-numeric:tabular-nums}
.mm-vc span{font-size:12px;color:var(--muted)}
.mm-vc:disabled{cursor:progress;opacity:.7}
.ma-pb{height:8px;border-radius:4px;background:#E6EEEC;overflow:hidden;margin-top:10px}.ma-pb[hidden]{display:none}.ma-pb i{display:block;height:100%;width:0;background:#2D6369;transition:width .2s}
.mm-fw{position:relative;display:inline-flex;align-items:center;gap:7px;min-height:36px;margin-top:2px;font-size:12px;white-space:nowrap;font-weight:600;color:var(--ink);cursor:pointer}
.mm-fw input{position:absolute;opacity:0;width:1px;height:1px}
.mm-fw i{position:relative;width:38px;height:22px;flex:none;border-radius:99px;background:#D9D2C2;transition:background .2s}
.mm-fw i::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:inset-inline-start .2s}
.mm-fw input:checked+i{background:#2D6369}.mm-fw input:checked+i::after{inset-inline-start:19px}
.mm-fw input:focus-visible+i{outline:3px solid #C9A45C;outline-offset:2px}
.mm-fw input:disabled+i{opacity:.6}
@media (prefers-reduced-motion:reduce){.mm-fw i,.mm-fw i::after{transition:none}}
.mm-lock{display:flex;align-items:center;gap:6px;margin:10px 2px 0;font-size:12.5px;color:var(--muted)}
.mm-lock svg{width:16px;height:16px;flex:none}
/* v60 · صحة المنصة */
.hl-hs{margin-top:12px;border-top:1px solid #EFE7D2;padding-top:6px}.hl-hs summary{min-height:44px;display:flex;align-items:center;font-size:13.5px;font-weight:600;color:#2D6369;cursor:pa [left out to save space] ssor:pointer;list-style:none}.hl-hs summary::-webkit-details-marker{display:none}.hl-hs[open] summary{color:#1C4448}
.atl.hl{margin-top:0;padding:16px 14px}
.hl .atl-h{align-items:center}
.hl-ic.ok{background:#E6F3EC;color:#2F7A57}.hl-ic.warn{background:#FBF1DC;color:#8A6420}.hl-ic.bad{background:#FBE7E2;color:#A8432C}
.hl-pill{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:0 12px;border-radius:99px;font-size:12.5px;font-weight:700;background:#EEF1EE;color:var(--muted);white-space:nowrap}
.hl-pill i{width:8px;height:8px;border-radius:50%;background:currentColor}
.hl-pill.ok{background:#E6F3EC;color:#2F7A57}.hl-pill.warn{background:#FBF1DC;color:#8A6420}.hl-pill.bad{background:#FBE7E2;color:#A8432C}
.hl-pill.ok i{box-shadow:0 0 0 3px rgba(47,122,87,.18)}.hl-pill.bad i{animation:hlP 1.6s ease-in-out infinite}
@keyframes hlP{50%{box-shadow:0 0 0 5px rgba(168,67,44,.18)}}
@media (prefers-reduced-motion:reduce){.hl-pill.bad i{animation:none}}
.hl-w{margin:14px 0 0;padding:12px 12px 6px;border-radius:14px;background:var(--paper);border:1px solid var(--line)}
.hl-w figcaption{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;font-weight:700;color:var(--ink)}
.hl-w figcaption small{font-weight:400;font-size:12.5px;color:var(--muted)}
.hl-w svg{display:block;width:100%;height:auto;margin-top:6px}
.hl-w svg *{stroke:none}
.hl-w rect{fill:#DCE3DF}.hl-w rect.on{fill:#C9A866}.hl-w rect.on.td{fill:#A8432C}
.hl-w text{font-size:8.5px;fill:#7A857F;font-family:inherit}
.hl-l{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px}
.hl-i{padding:12px;border-radius:16px;border:1px solid var(--line);background:#FFFEFA}
.hl-it{display:flex;align-items:flex-start;gap:10px}
.hl-it b{flex:1;min-width:0;font-size:14.5px;line-height:1.6;color:var(--ink);overflow-wrap:anywhere}
.hl-m{margin:4px 0 0;font-size:12.5px;line-height:1.7;color:var(--muted)}
.hl-ok{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;margin-top:12px;padding:20px 14px;border-radius:16px;background:radial-gradient(120% 120% at 50% 0%,#EEF7F1,#FFFEFA 70%);border:1px solid #D9EBE0}
.hl-ok span{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:#fff;color:#2F7A57;box-shadow:0 0 0 6px rgba(47,122,87,.08),0 6px 16px rgba(47,122,87,.14)}
.hl-ok span svg{width:26px;height:26px}
.hl-ok b{font-size:16px;color:#2F6B5F}.hl-ok small{font-size:13px;line-height:1.8;color:var(--muted);max-width:30em}
.hl-msg{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0 0;font-size:13.5px;color:var(--muted)}
.hl-msg svg{width:17px;height:17px;color:#A8432C}
.hl-retry,.hl-hid button{min-height:44px;padding:0 12px;border-radius:12px;border:1.5px solid var(--line);background:#fff;font:inherit;font-size:13px;font-weight:700;color:var(--g-dark);cursor:pointer}
.hl-ld i{width:16px;height:16px;border-radius:50%;border:2px solid var(--line);border-top-color:var(--gold);animation:hlS .8s linear infinite}
@keyframes hlS{to{transform:rotate(360deg)}}
.hl-hid{margin:10px 0 0;font-size:12.5px;line-height:1.7;color:var(--muted)}
.hl-pv{display:flex;align-items:flex-start;gap:6px;margin:12px 2px 0;font-size:12px;line-height:1.7;color:var(--muted)}
.hl-pv svg{width:15px;height:15px;flex:none;margin-top:3px}
.hl-st{flex:none;font-size:12px;font-weight:700;padding:3px 10px;border-radius:99px;white-space:nowrap}
.hl-st.new{background:#FBE7E2;color:#A8432C}.hl-st.on{background:#FBF1DC;color:#7A5A1E}.hl-st.gone{background:#E6F3EC;color:#2F7A57}
.hl-ft{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px}
.hl-ft .hl-m{flex:1;min-width:0;margin:0}
.hl-m{display:flex;align-items:center;gap:6px}.hl-m svg{width:15px;height:15px;flex:none}
.hl-hide{flex:none;display:inline-flex;align-items:center;min-height:44px;margin:0;padding:0 4px;border:0;background:none;font:inherit;font-size:12.5px;color:var(--muted);text-decoration:underline dotted;text-underline-offset:4px;cursor:pointer}
@media (max-width:340px){.hl .atl-h{flex-wrap:wrap}}
/* v61 · الإشعارات */
#admin .adt{grid-template-columns:repeat(6,minmax(0,1fr))}
@media (max-width:374px){#admin .adt button{font-size:11px;letter-spacing:-.4px;padding-inline:0}#admin .adt{gap:2px}}
.pn-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 14px;padding:10px;border-radius:20px;background:linear-gradient(150deg,#2D6369,#1C4448);box-shadow:0 10px 26px rgba(28,68,72,.22)}
.pn-st div{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:92px;padding:10px 4px;border-radius:14px;background:rgba(255,255,255,.07);text-align:center}
.pn-st dd{margin:0;font-size:26px;font-weight:700;line-height:1.1;color:#E2C483;font-variant-numeric:tabular-nums}
.pn-st dt{font-size:12.5px;line-height:1.5;color:rgba(255,255,255,.86)}
.pn-sec{margin-top:14px}
.pn-dim .pn-seg{opacity:.55}
.pn-ks{list-style:none;margin:10px 0 0;padding:0}
.pn-ks li+li{border-top:1px solid var(--line)}
.pn-k{display:flex;align-items:center;gap:12px;min-height:60px;padding:8px 0;cursor:pointer;position:relative}
.pn-ki{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#EEF3F2;color:#2D6369}
.pn-ki svg{width:20px;height:20px}
.pn-kt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.pn-kt b{font-size:15px;color:var(--ink)}.pn-kt small{font-size:12.5px;color:var(--muted);line-height:1.5}
.pn-k input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}
.pn-sw{flex:none;position:relative;width:50px;height:30px;border-radius:99px;background:#DCD6C8;transition:background .2s}
.pn-sw::after{content:"";position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:transform .2s}
.pn-k input:checked+.pn-sw{background:#2F7A57}
.pn-k input:checked+.pn-sw::after{transform:translateX(-20px)}
.pn-k input:focus-visible+.pn-sw{outline:3px solid var(--gold);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.pn-sw,.pn-sw::after{transition:none}}
.pn-now{flex:none;font-size:12.5px;font-weight:700;color:#8A6B33;white-space:nowrap}
.pn-lb{margin:14px 0 6px;font-size:13px;font-weight:600;color:var(--muted)}
.pn-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.pn-seg.sm{grid-template-columns:repeat(2,minmax(0,1fr));margin-top:8px}
.pn-seg button,.pn-chips button{min-height:44px;padding:0 8px;border-radius:14px;border:1.5px solid var(--line);background:#fff;font:inherit;font-size:14px;font-weight:600;color:var(--g-dark);cursor:pointer}
.pn-seg button[aria-pressed=true],.pn-chips button[aria-pressed=true]{background:#1C4448;border-color:#1C4448;color:#fff}
.pn-seg button:focus-visible,.pn-chips button:focus-visible,.pn-ch input:focus-visible+span,.pn-in:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.pn-chips{display:flex;flex-wrap:wrap;gap:8px}
.pn-chips button{border-radius:99px;padding:0 16px}
.pn-f{display:block;margin:12px 0 5px;font-size:13px;font-weight:600;color:var(--ink)}
.pn-in{display:block;width:100%;box-sizing:border-box;min-height:46px;padding:10px 12px;border:1.5px solid var(--line);border-radius:14px;background:#FFFEFA;font:inherit;font-size:15px;color:var(--ink);resize:vertical}
textarea.pn-in{min-height:84px;line-height:1.7}
.pn-box{margin-top:14px;padding:14px;border-radius:16px;background:#FBF6EA;border:1.5px solid #EADFC4}
.pn-box b{display:block;font-size:16px;line-height:1.6;color:var(--ink);overflow-wrap:anywhere}
.pn-box p{margin:4px 0 0;font-size:14.5px;line-height:1.8;color:var(--ink);overflow-wrap:anywhere}
.pn-box small{display:block;margin-top:8px;font-size:12px;line-height:1.6;color:#8A6B33}
.pn-box .pn-ok{display:flex;align-items:center;gap:6px;margin:0 0 6px;font-size:12.5px;font-weight:700;color:#2F7A57}
.pn-ok svg{width:16px;height:16px;flex:none}
.pn-cnt{margin:8px 2px 0;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums;line-height:1.7}
.pn-cnt .over,.pn-cnt em{color:#A8432C;font-style:normal;font-weight:700}
#admin .abtn.soft{background:#EEF3F2;color:var(--g-dark)}
.abtn svg{flex:none}
.abtn:disabled{opacity:.5;cursor:not-allowed}
.pn-chs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pn-ch{position:relative;cursor:pointer}
.pn-ch input{position:absolute;opacity:0;width:1px;height:1px}
.pn-ch span{display:flex;flex-direction:column;align-items:center;gap:4px;min-height:96px;justify-content:center;padding:10px 6px;border-radius:16px;border:1.5px solid var(--line);background:#fff;text-align:center;color:var(--muted)}
.pn-ch span svg{width:24px;height:24px}
.pn-ch b{font-size:14.5px;color:var(--muted)}.pn-ch small{font-size:12px;line-height:1.5}
.pn-ch input:checked+span{border-color:#2D6369;background:#F2F7F6;color:#2D6369;box-shadow:inset 0 0 0 1px #2D6369}
.pn-ch input:checked+span b{color:var(--ink)}
#admin .abtn.pn-go{background:linear-gradient(135deg,#C9A45C,#A8863F);color:#fff}
.pn-conf{margin-top:14px;padding:12px;border-radius:16px;background:#FBF6EA;border:1.5px solid #EADFC4}
.pn-conf p{margin:0;font-size:14px;line-height:1.7;font-weight:600;color:var(--ink)}
.pn-conf .adrow2{margin-top:10px}
.pn-msg{margin:10px 2px 0;font-size:13.5px;line-height:1.7;color:#2F7A57;font-weight:600}
.pn-msg:empty{display:none}.pn-msg.bad{color:#A8432C}
.pn-lg{list-style:none;margin:10px 0 0;padding:0}
.pn-lg li{display:flex;gap:12px;padding:12px 0}
.pn-lg li+li{border-top:1px solid var(--line)}
.pn-li{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#2D6369;color:#fff}
.pn-li svg{width:19px;height:19px}
.pn-li.me{background:#B8924A}.pn-li.dec{background:#7A5A1E}.pn-li.news{background:#3D7A6A}
.pn-lt{flex:1;min-width:0}
.pn-lr{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.pn-lr b{flex:1;min-width:0;font-size:14.5px;line-height:1.6;color:var(--ink);overflow-wrap:anywhere}
.pn-res{flex:none;font-size:12.5px;font-weight:700;color:#2F7A57;white-space:nowrap;font-variant-numeric:tabular-nums}
.pn-lt small{display:block;font-size:12.5px;color:var(--muted);line-height:1.6}
.pn-bar{height:6px;margin-top:6px;border-radius:99px;background:#E6E1D4;overflow:hidden}
.pn-bar i{display:block;height:100%;border-radius:99px;background:#2F7A57}
.pn-empty{margin:12px 0 0;font-size:13.5px;color:var(--muted)}
.pn-ask .dlg{width:min(420px,100%)}
.pn-ask-h{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.pn-ask-h span{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#EEF3F2;color:#2D6369}
.pn-ask-h span svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pn-ask-h h3{font-size:19px;line-height:1.5}
.pn-opt{display:flex!important;align-items:center;gap:12px;margin:10px 0 0!important;padding:14px;border-radius:16px;border:1.5px solid var(--line);cursor:pointer}
.pn-opt:has(input:checked){border-color:#2D6369;background:#F2F7F6}
.pn-opt input{flex:none;width:22px!important;height:22px;margin:0;padding:0!important;accent-color:#2D6369}
.pn-opt span{display:flex;flex-direction:column;gap:2px}
.pn-opt b{font-size:15px;color:var(--ink)}.pn-opt small{font-size:12.5px;color:var(--muted);line-height:1.5}
.pn-note{margin:10px 0 0;font-size:12.5px;line-height:1.7;color:#8A6420}
.pn-done{display:block;width:100%;min-height:52px;margin-top:16px;border:0;border-radius:16px;background:linear-gradient(135deg,#C9A45C,#A8863F);color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer}
.pn-done:focus-visible{outline:3px solid #1C4448;outline-offset:2px}
@media (max-width:340px){.pn-st dd{font-size:22px}.pn-st dt{font-size:11.5px}.pn-chs{grid-template-columns:1fr}}

/* v62c: طلب صورة شخصية في «بانتظارك» */
.pp-rqb{display:flex;align-items:center;gap:12px;margin-top:10px}
.pp-rqb img{flex:none;width:76px;height:76px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 3px #C9A866}
.pp-rqb span{min-width:0} .pp-rqb b{display:block;font-size:15px;color:var(--g-dark)} .pp-rqb small{display:block;font-size:12.5px;line-height:1.7;color:var(--muted);overflow-wrap:anywhere}
.pp-rq .rq2-a{grid-template-columns:1.35fr 1fr}
/* v62c: لحظة جديدة بأربعة أنواع (design/v76 board-2) */
.ma-tt{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 12px}
.ma-tt button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:62px;border-radius:14px;border:1.5px solid var(--line);background:#fff;color:var(--muted);font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.ma-tt button svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.ma-tt button[aria-selected=true]{border-color:var(--g-dark);background:#EEF5F3;color:var(--g-dark);font-weight:700}
.ma-tt button:focus-visible,.ma-bg button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.ma-tp{display:grid;place-items:center;min-height:190px;padding:24px 18px;border-radius:18px;color:#FFFEFA;text-align:center}
.ma-tp[data-lt]{color:#1C4448;border:1px solid var(--line)}
.ma-tp p{margin:0;font-family:var(--display);font-weight:700;font-size:22px;line-height:1.7;white-space:pre-line;overflow-wrap:anywhere}
.ma-bg{display:flex;flex-wrap:wrap;gap:10px}
.ma-bg button{width:44px;height:44px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px var(--line);cursor:pointer}
.ma-bg button[aria-checked=true]{box-shadow:0 0 0 3px var(--g-dark)}
.fld textarea{width:100%;min-height:96px;border:1.5px solid #E5DBC6;border-radius:14px;padding:10px 14px;font:inherit;font-size:16px;line-height:1.7;background:#fff;outline:0;resize:vertical}
.fld textarea:focus{border-color:var(--g-dark);box-shadow:0 0 0 4px rgba(45,99,105,.1)}
.fld input[dir=ltr]{text-align:left}
.ma-hint{display:flex;align-items:center;gap:6px;margin:8px 2px 0;font-size:12.5px;color:var(--muted)}
.ma-hint svg{width:15px;height:15px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9}
.ma-or{display:flex;align-items:center;gap:10px;margin:14px 0;color:var(--muted);font-size:13px}
.ma-or::before,.ma-or::after{content:'';flex:1;height:1px;background:var(--line)}
.ph-empty small{font-weight:500;font-size:12.5px;color:var(--muted)}
.ph-pick video{width:100%;height:100%;object-fit:contain;display:block;background:#000}
.ph-sz{position:absolute;top:10px;inset-inline-end:10px;padding:3px 10px;border-radius:99px;background:rgba(8,20,22,.7);color:#fff;font-size:12.5px;font-weight:600}
.ma-use{margin:10px 2px 0;font-size:12.5px;color:var(--muted)}
.ma-use:empty{display:none}
.ma-use.hi{color:#8F3A26;font-weight:700}
`;
  // أنماط اللوحة نفسها: كانت في index.html، وانتقلت هنا عشان الزائر ما يحمّلها. ترجع لنفس مكانها بالضبط (وسوم style[data-adm] فاضية في index.html) فترتيب الأنماط ما يتغيّر
  /* ══════════ v62: الإحصائيات، التقرير، التحديث الفوري، طيّ الأقسام ══════════
     كل الأسماء تنربط هنا في جهاز المشرف من الشجرة؛ الخادم (/admin/stats) يرجع أرقام أفراد وأجهزة بس. كل نص يمر على esc() */
  const VP = { chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>', doc: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', auto: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    io: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', sl: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', dn: '<path d="M12 5v14M6 13l6 6 6-6"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>', scale: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
    square: '<rect x="4" y="4" width="16" height="16" rx="2"/>', story: '<rect x="7" y="2.5" width="10" height="19" rx="2"/>', bars: '<path d="M5 20V10M12 20V4M19 20v-7"/>' };
  const vi = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${VP[k] || ''}</svg>`;
  const FCHV = '<svg class="v79chv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';
  // طيّ الأقسام (v79): نفس رأس .adf/.adr الموجود، وكل قسم ينفتح لحاله. الحالة محفوظة للجلسة
  const FG = (() => { try { return JSON.parse(sessionStorage.getItem('jnd-fg') || '{}') || {}; } catch (e) { return {}; } })();
  const fgOpen = (k, d) => typeof FG[k] === 'boolean' ? FG[k] : d;
  const fg = (k, ic, t, sum, body, d, isNew) => { const o = fgOpen(k, d);
    return `<section class="adf v79f" id="fg-${k}"><button type="button" class="adr" data-fg="${k}" aria-expanded="${o}" aria-controls="fgb-${k}">${ic}<span><b>${t}</b><small data-fgs="${k}">${sum}</small></span>${FCHV}</button><div class="adx" id="fgb-${k}"${o ? '' : ' hidden'}>${body}</div></section>`; };
  function fgSet(k, o) {
    const b = $(`#admin [data-fg="${k}"]`), x = $('#fgb-' + k); if (!b || !x) return;
    b.setAttribute('aria-expanded', String(o)); x.hidden = !o; FG[k] = o; try { sessionStorage.setItem('jnd-fg', JSON.stringify(FG)); } catch (e) { }
    if (o && k === 'st') stPaint(true); if (o && k === 'rp') rpPaint(); if (o && k === 'np') npPaint(); if (o && k === 'rx') rxAdPaint();
  }
  const fgToggle = b => fgSet(b.dataset.fg, b.getAttribute('aria-expanded') !== 'true');

  /* ── البيانات ── */
  const AI = n => String(ar(n)).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/,/g, '٬');
  const MEM = () => S.all.filter(n => !n.pending && !n.dead && n.depth > 0); // v62e: المتوفّون (رحمهم الله) خارج كل الإحصائيات والقوائم والتقارير والنسب
  const brOf = n => { for (let x = n; x; x = x.parent) if (isBig(x)) return x; return null; };
  function brList() {
    const B = new Map(); MEM().forEach(n => { const b = brOf(n); if (!b) return; const o = B.get(b.id) || B.set(b.id, { b, n: 0 }).get(b.id); o.n++; });
    const L = [...B.values()].sort((x, y) => y.n - x.n), dup = new Set(), seen = new Set();
    L.forEach(o => { if (seen.has(o.b.name)) dup.add(o.b.name); seen.add(o.b.name); });
    L.forEach(o => { o.t = 'فرع ' + o.b.name + (dup.has(o.b.name) && o.b.parent ? ' بن ' + o.b.parent.name : ''); });
    return L;
  }
  const STS = { d: null, at: 0, busy: false, err: '', v: 'sp', k: 'act', bk: 'none', q: '', br: '', per: 'w', lim: 40 };
  try { const s0 = JSON.parse(sessionStorage.getItem('jnd-st') || '{}'); ['v', 'k', 'bk', 'per', 'br'].forEach(k => { if (typeof s0[k] === 'string') STS[k] = s0[k]; }); } catch (e) { }
  const stSave = () => { try { sessionStorage.setItem('jnd-st', JSON.stringify({ v: STS.v, k: STS.k, bk: STS.bk, per: STS.per, br: STS.br })); } catch (e) { } };
  async function stLoad(force) {
    if (STS.busy || (!force && STS.d && Date.now() - STS.at < 45e3)) return;   // كان ٥ دقائق: التفعيل الجديد كان يتأخر عن المشرف
    STS.busy = true; STS.err = '';
    try { const j = await pnReq('/admin/stats'); if (!j || !Array.isArray(j.daily) || !Array.isArray(j.people)) throw new Error('bad'); STS.d = j; STS.at = Date.now(); }
    catch (e) { STS.err = String(e && e.message) === 'nologin' ? 'سجّل دخول المشرف عشان تشوف الإحصائيات' : 'ما قدرت أوصل لخادم الإحصائيات'; }
    STS.busy = false; if (S.view === 'admin' && AD.tab === 'rep') { stPaint(); stSum(); if (fgOpen('np', false)) npPaint(); }
    if (S.view === 'admin' && AD.tab === 'push') try { pnPaint(); } catch (e) { }
  }
  // الأشخاص المفعّلون: رقم الفرد لازم يكون في الشجرة
  function spPeople() { const M = new Map(); ((STS.d && STS.d.people) || []).forEach(o => { const n = S.byId[o.p]; if (n && !n.pending) M.set(String(n.id), Object.assign({ n }, o)); }); return M; }
  // فئات المواليد: بانتظار الاعتماد أولاً، ثم كامل، ثم سنة فقط، ثم بدون
  function bdCat(n) { if (bReqOf(n).length) return 'pd'; const b = bGet(n); return !b.y ? 'no' : b.m && b.d ? 'full' : 'yr'; }
  const BDK = [['full', 'تاريخ كامل', '#2D6369'], ['yr', 'سنة فقط', '#E2C77A'], ['no', 'بدون تاريخ', '#D9CFB8'], ['pd', 'بانتظار الاعتماد', '#A35466']];
  function bdCounts(L) { const c = { full: 0, yr: 0, no: 0, pd: 0 }; L.forEach(n => c[bdCat(n)]++); return c; }
  const SPK = [['act', 'فعّلوا'], ['sa', 'ثبّتوا'], ['pu', 'تنبيهات'], ['off', 'ما فعّلوا'], ['gh', 'غابوا']];
  // غابوا: مثبّتون ما دخلوا منذ ٦٠ يوماً (يبقون محسوبين في «ثبّتوا»، والقائمة للمتابعة)
  const ghOk = o => !!o && !!o.sa && Date.now() - o.l > 60 * 864e5;
  const GEN = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر'];
  const genT = n => 'الجيل ' + (GEN[n.depth] || ar(n.depth + 1));
  function agoT(t) { const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? 'اليوم' : d === 1 ? 'أمس' : 'قبل ' + nCount(d, ['يوم', 'يومين', 'أيام', 'يوماً']); }
  function inBr(L) { return STS.br ? L.filter(n => { const b = brOf(n); return b && String(b.id) === STS.br; }) : L; }
  function qOk(n) { const q = norm(STS.q || '').trim(); return !q || norm(lineage(n, 5)).includes(q); }
  function stSum() { const s = $('#admin [data-fgs="st"]'); if (!s) return; const d = STS.d, P = d ? spPeople() : null;
    s.textContent = d ? `${ar(MEM().filter(n => P.has(String(n.id))).length)} فعّلوا · ${ar(d.uq.w[0])} زائراً هذا الأسبوع` : `${ar(bdCounts(MEM()).no)} بدون تاريخ ميلاد`; }

  /* ── رسم قسم «الإحصائيات» ── */
  const segB = (key, arr, cur, lbl) => `<div class="v62seg" role="group" aria-label="${lbl}">${arr.map(([v, t]) => `<button type="button" data-st="${key}" data-v="${v}" aria-pressed="${cur === v}">${t}</button>`).join('')}</div>`;
  function brSel(L) {
    const B = brList(), cur = B.find(o => String(o.b.id) === STS.br);
    if (STS.br && !cur) STS.br = '';
    return `<label class="v62br">${vi('filter')}<span>الفرع:</span><select id="st-br" aria-label="اختر الفرع"><option value="">الكل (${ar(L.length)})</option>${B.map(o => `<option value="${esc(o.b.id)}"${String(o.b.id) === STS.br ? ' selected' : ''}>${esc(o.t)} (${ar(o.n)})</option>`).join('')}</select></label>`;
  }
  const brName = () => { const o = brList().find(x => String(x.b.id) === STS.br); return o ? o.t : ''; };
  const avatar = n => `<span class="v62av${n.gender === 'female' ? ' f' : ''}" aria-hidden="true">${esc(String(n.name || '؟').trim()[0] || '؟')}</span>`;
  function stPaint(load) {
    const box = $('#st-box'); if (!box) return; const fk = document.activeElement && box.contains(document.activeElement) ? document.activeElement.id : '';
    if (load) stLoad();
    const live = `<p class="v62live${STS.d ? '' : ' off'}"><i></i><span id="st-live">${STS.d ? 'آخر تحديث: ' + esc(relT(STS.at)) : STS.busy ? 'نجيب الأرقام…' : ''}</span></p>`;
    box.innerHTML = segB('v', [['sp', 'الانتشار'], ['vi', 'الزيارات'], ['bd', 'المواليد']], STS.v, 'نوع الإحصائية') + live + (STS.v === 'vi' ? viHtml() : STS.v === 'bd' ? bdHtml() : spHtml());
    if (fk) { const x = document.getElementById(fk); if (x) { x.focus({ preventScroll: true }); if (x.type === 'search') sd(() => x.setSelectionRange(x.value.length, x.value.length)); } }
    livePaint(box);
  }
  const errBox = () => STS.err ? `<p class="hl-msg">${sv('alert')}${esc(STS.err)} <button type="button" class="hl-retry" data-st="re">جرّب مرة ثانية</button></p>` : `<p class="hl-msg hl-ld"><i></i>نجيب الأرقام…</p>`;
  function spHtml() {
    if (!STS.d) return errBox();
    const all = MEM(), L = inBr(all), P = spPeople();
    const has = (n, k) => { const o = P.get(String(n.id)); return k === 'off' ? !o : k === 'gh' ? ghOk(o) : !!o && (k === 'act' || !!o[k]); };
    const c = {}; SPK.forEach(([k]) => { c[k] = L.filter(n => has(n, k)).length; });
    const R = L.filter(n => has(n, STS.k) && qOk(n)).sort((a, b) => { const x = P.get(String(a.id)), y = P.get(String(b.id)); return x && y ? y.l - x.l : a.depth - b.depth; });
    const kt = (SPK.find(x => x[0] === STS.k) || SPK[0])[1], bn = brName(), d = STS.d;
    const row = n => { const o = P.get(String(n.id));
      return `<div class="v62r">${avatar(n)}<span class="v62rt"><b>${esc(lineage(n, 4))}</b><small>${o ? 'آخر دخول: ' + esc(agoT(o.l)) + (o.d > 1 ? ' · ' + nCount(o.d, PN_DEV) : '') : esc(genT(n))}</small></span>${o ? `<span class="v62tags">${o.sa ? '<i>تطبيق</i>' : ''}${o.pu ? '<i>تنبيهات</i>' : ''}</span>` : ''}</div>`; };
    return `<div class="v62card"><div class="v62h"><b>الانتشار</b>${bn ? `<em>${esc(bn)} · ${ar(L.length)}</em>` : ''}</div>${brSel(all)}
        <div class="v62k" role="group" aria-label="الفئة">${SPK.map(([k, t]) => `<button type="button" data-st="k" data-v="${k}" aria-pressed="${STS.k === k}"><b data-lv="sp-${k}-${STS.br}">${ar(c[k])}</b><small>${t}</small></button>`).join('')}</div>
        <label class="ad-q2 v62q">${sv('search')}<input id="st-q" type="search" placeholder="${bn ? 'ابحث بالاسم داخل الفرع' : 'ابحث بالاسم'}" aria-label="ابحث بالاسم" autocomplete="off" value="${esc(STS.q)}"></label></div>
      <div class="v62card"><div class="v62h"><b>${esc(STS.k === 'gh' ? 'مثبّتون ما دخلوا منذ ٦٠ يوماً' : STS.k === 'off' ? 'ما فعّلوا المنصة' : STS.k === 'sa' ? 'ثبّتوا التطبيق' : STS.k === 'pu' ? 'فعّلوا التنبيهات' : 'فعّلوا المنصة')}${bn ? ' · ' + esc(bn) : ''}</b><em class="n">${nCount(R.length, NPS)}</em></div>
        ${STS.k === 'gh' ? `<p class="v62note">${sv('info')}<span>هم محسوبون في «ثبّتوا»، لكن قد يكونون حذفوا التطبيق. تواصل معهم وتأكد.</span></p>` : ''}
        ${R.length ? R.slice(0, STS.lim).map(row).join('') + (R.length > STS.lim ? `<button type="button" class="ad-more" data-st="more">اعرض ${ar(Math.min(40, R.length - STS.lim))} أكثر</button>` : '') : `<p class="ad-empty">ما فيه أسماء ${esc(kt === 'ما فعّلوا' ? 'هنا' : 'في هذي الفئة')}</p>`}</div>
      <div class="v62card v62x"><b>${STS.k === 'gh' ? 'نزّل أسماء الغائبين' + (bn ? ' · ' + esc(bn) : '') : 'نزّل أسماء ' + esc(bn || 'الكل')} (إكسل)</b><button type="button" class="abtn line" data-st="xl">${sv('down')}تنزيل</button></div>
      <p class="v62note">${sv('info')}<span>${nCount(d.dev != null ? d.dev : d.act, PN_DEV)} دخلت المنصة، منها ${ar(d.act30 != null ? d.act30 : d.act)} نشطة آخر ٣٠ يوماً، و${ar(d.sa)} ${d.act30 != null ? 'مثبّتة' : 'من النشطين مثبّتة'} كتطبيق. التنبيهات: ${ar([...P.values()].filter(x => x.pu).length)} شخصاً بأسمائهم على ${ar(d.pu)} جهازاً${d.unk ? '، منها ' + ar(d.unk) + ' جهازاً بدون اسم لين يفتح صاحبه المنصة' : ''}. «فعّل» و«مثبّت» يبقيان محسوبين مهما غاب الشخص، و«التنبيهات» تُلغى إذا أُلغيت أو حُذف التطبيق.${(() => { const q = [...P.values()].filter(x => x.sa && Date.now() - x.l > 60 * 864e5).length; return q ? ' ' + ar(q) + ' من المثبّتين ما دخلوا منذ ٦٠ يوماً، وقد يكونون حذفوا التطبيق.' : ''; })()}${d.since ? ' الأرقام تبدأ من ' + esc(sd(() => nDate(ymd(new Date(d.since))))) + '.' : ''}</span></p>`;
  }
  const WD = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  const wdOf = i => WD[new Date(Date.now() + 3 * 3600e3 - i * 864e5).getUTCDay()];
  const PER = { d: ['يومي', 'زوار اليوم', 'أمس'], w: ['أسبوعي', 'زوار هذا الأسبوع', 'الأسبوع الماضي'], m: ['شهري', 'زوار هذا الشهر', 'الشهر الماضي'], y: ['سنوي', 'زوار هذه السنة', 'السنة الماضية'] };
  function viBars(p) {
    const D = STS.d.daily, sum = (a, z) => { let s = 0; for (let i = a; i < z && i < D.length; i++) s += D[i] || 0; return s; };
    if (p === 'd') return [...Array(14)].map((_, i) => [D[13 - i] || 0, 13 - i === 0 ? 'اليوم' : (13 - i) % 2 ? '' : wdOf(13 - i)]);
    if (p === 'w') return [...Array(7)].map((_, i) => [D[6 - i] || 0, wdOf(6 - i)]);
    if (p === 'm') return [...Array(30)].map((_, i) => [D[29 - i] || 0, (29 - i) % 7 ? '' : (29 - i ? 'قبل ' + ar(29 - i) : 'اليوم')]);
    return [...Array(12)].map((_, i) => [sum((11 - i) * 30, (12 - i) * 30), (11 - i) % 3 ? '' : (11 - i ? 'قبل ' + ar(11 - i) + ' ش' : 'آخر ٣٠ يوماً')]);
  }
  function viHtml() {
    if (!STS.d) return errBox();
    const d = STS.d, p = STS.per, [cur, prev] = d.uq[p] || [0, null], W = { d: 1, w: 7, m: 30, y: 365 }[p];
    let vis = 0; for (let i = 0; i < W && i < d.daily.length; i++) vis += d.daily[i] || 0;
    const pc = prev ? Math.round((cur - prev) / prev * 100) : null, B = viBars(p), mx = Math.max(1, ...B.map(b => b[0]));
    const cmp = prev == null ? `<small class="v62cmp">ما فيه ${PER[p][2]} للمقارنة للحين</small>` : !prev ? `<small class="v62cmp">ما فيه زوار ${PER[p][2]} للمقارنة</small>`
      : `<small class="v62cmp">مقارنة بـ${PER[p][2]} (${ar(prev)})</small>`;
    return segB('per', Object.entries(PER).map(([k, v]) => [k, v[0]]), p, 'الفترة') + `<div class="v62card v62vi"><small>${PER[p][1]}</small>
        <div class="v62big"><b data-lv="vi-${p}">${ar(cur)}</b>${pc != null && prev ? `<span class="${pc >= 0 ? 'up' : 'dn'}">${vi(pc >= 0 ? 'up' : 'dn')}${ar(Math.abs(pc))}٪</span>` : ''}</div>${cmp}
        <div class="v62bars" role="img" aria-label="الزيارات حسب الأيام">${B.map(([v, t], i) => `<div class="${i === B.length - 1 ? 'on' : ''}"><em>${v === mx && v ? ar(v) : ''}</em><i style="height:${Math.max(3, Math.round(v / mx * 100))}%"></i><small>${esc(t)}</small></div>`).join('')}</div></div>
      <div class="v62g2"><div class="v62t"><small>زيارات (جهاز في اليوم)</small><b data-lv="vi-v-${p}">${ar(vis)}</b></div><div class="v62t"><small>أجهزة دخلت المنصة</small><b data-lv="vi-act">${ar(d.dev != null ? d.dev : d.act)}</b></div></div>
      <p class="v62note">${sv('info')}<span>الزائر = جهاز فتح المنصة. ما نعدّ الصفحات ولا المدة، وما نحفظ موقعاً ولا IP.</span></p>`;
  }
  function bdHtml() {
    const all = MEM(), L = inBr(all), c = bdCounts(L), k = STS.bk === 'none' ? 'no' : STS.bk, bn = brName();
    const R = L.filter(n => bdCat(n) === k && qOk(n)).sort((a, b) => a.depth - b.depth || String(a.name).localeCompare(String(b.name), 'ar'));
    const act = n => k === 'full' ? `<span class="v62d">${esc(bFull(n))}</span>` : k === 'pd' ? `<button type="button" class="v62add" data-adsec="req">راجع</button>` : `<button type="button" class="v62add" data-ed="${esc(n.id)}">أضف</button>`;
    return `<div class="v62card"><div class="v62h"><b>${sv('cal')}اكتمال تواريخ الميلاد</b><em>${bn ? esc(bn) + ' · ' : 'من '}${nCount(L.length, NPS)}</em></div>${brSel(all)}
        <div class="v79bar" aria-hidden="true">${BDK.map(([x, , col]) => c[x] ? `<i style="flex:${c[x]};background:${col}"></i>` : '').join('')}</div>
        <div class="v62k" role="group" aria-label="الفئة">${BDK.map(([x, t, col]) => `<button type="button" data-st="bk" data-v="${x}" aria-pressed="${k === x}"><b data-lv="bd-${x}-${STS.br}">${ar(c[x])}</b><small><i style="background:${col}"></i>${t}</small></button>`).join('')}</div>
        <label class="ad-q2 v62q">${sv('search')}<input id="st-q" type="search" placeholder="${bn ? 'ابحث بالاسم داخل الفرع' : 'ابحث بالاسم'}" aria-label="ابحث بالاسم" autocomplete="off" value="${esc(STS.q)}"></label></div>
      <div class="v62card"><div class="v62h"><b>${esc((BDK.find(x => x[0] === k) || BDK[2])[1])}${bn ? ' · ' + esc(bn) : ''}</b><em class="n">${nCount(R.length, NPS)}</em></div>
        ${R.length ? R.slice(0, STS.lim).map(n => `<div class="v62r">${avatar(n)}<span class="v62rt"><b>${esc(lineage(n, 4))}</b><small>${esc(genT(n))}</small></span>${act(n)}</div>`).join('') + (R.length > STS.lim ? `<button type="button" class="ad-more" data-st="more">اعرض ${ar(Math.min(40, R.length - STS.lim))} أكثر</button>` : '') : '<p class="ad-empty">ما فيه أسماء في هذي الفئة</p>'}</div>
      <div class="v62card v62x"><b>${STS.k === 'gh' ? 'نزّل أسماء الغائبين' + (bn ? ' · ' + esc(bn) : '') : 'نزّل أسماء ' + esc(bn || 'الكل')} (إكسل)</b><button type="button" class="abtn line" data-st="xl">${sv('down')}تنزيل</button></div>
      <p class="v62note">${sv('lock')}<span>القوائم لك أنت بس، وما تدخل في التقرير المشارك.</span></p>`;
  }
  async function stXl() {
    const J = await XL.need(); if (!J) return; if (!J.exportList) { toast('حدّث الصفحة وجرّب مرة ثانية'); return; }
    const bn = brName() || 'كل الفروع', all = inBr(MEM()), P = spPeople(), now = new Date();
    let o;
    if (STS.v === 'bd') { const T = Object.fromEntries(BDK.map(x => [x[0], x[1]]));
      o = { title: 'تواريخ الميلاد · ' + bn, sheet: 'تواريخ الميلاد', head: ['الرقم', 'الاسم', 'الجيل', 'الفئة', 'تاريخ الميلاد'],
        rows: all.map(n => [String(n.id), lineage(n, 6), genT(n), T[bdCat(n)], bFull(n)]) }; }
    else if (STS.k === 'gh') { const G = all.filter(n => ghOk(P.get(String(n.id))));
      o = { title: 'مثبّتون ما دخلوا منذ ٦٠ يوماً · ' + bn, sheet: 'الغائبون', head: ['الرقم', 'الاسم', 'الجيل', 'آخر دخول', 'أيام الغياب'],
        rows: G.map(n => { const p = P.get(String(n.id)); return [String(n.id), lineage(n, 6), genT(n), agoT(p.l), String(Math.floor((Date.now() - p.l) / 864e5))]; }) }; }
    else { o = { title: 'انتشار المنصة · ' + bn, sheet: 'الانتشار', head: ['الرقم', 'الاسم', 'الجيل', 'فعّل المنصة', 'ثبّت التطبيق', 'التنبيهات', 'آخر دخول'],
        rows: all.map(n => { const p = P.get(String(n.id)); return [String(n.id), lineage(n, 6), genT(n), p ? 'نعم' : 'لا', p && p.sa ? 'نعم' : 'لا', p && p.pu ? 'نعم' : 'لا', p ? agoT(p.l) : '']; }) }; }
    try { J.save(J.exportList(Object.assign(o, { now })), (STS.v === 'bd' ? 'تواريخ-الميلاد-' : STS.k === 'gh' ? 'الغائبون-' : 'انتشار-المنصة-') + ymd(now) + '.xlsx'); toast('نزل الملف (' + nCount(o.rows.length, NPS) + ')'); }
    catch (e) { toast('ما نزل الملف، جرّب مرة ثانية'); }
  }
  function stClick(b) {
    const k = b.dataset.st, v = b.dataset.v;
    if (k === 're') { stLoad(true); stPaint(); return; }
    if (k === 'xl') { stXl(); return; }
    if (k === 'more') { STS.lim += 40; stPaint(); return; }
    if (k === 'v') { STS.v = v; STS.q = ''; STS.lim = 40; } else if (k === 'k') { STS.k = v; STS.lim = 40; } else if (k === 'bk') { STS.bk = v; STS.lim = 40; } else if (k === 'per') STS.per = v; else return;
    stSave(); stPaint(); const x = $(`#st-box [data-st="${k}"][data-v="${v}"]`); if (x) x.focus({ preventScroll: true });
  }
  function stBind() {
    const box = $('#st-box'); if (!box || box.dataset.b) return; box.dataset.b = '1';
    box.addEventListener('input', e => { if (e.target.id !== 'st-q') return; STS.q = e.target.value.slice(0, 40); STS.lim = 40; clearTimeout(STS.t); STS.t = setTimeout(stPaint, 150); });
    box.addEventListener('change', e => { if (e.target.id !== 'st-br') return; STS.br = e.target.value; STS.lim = 40; stSave(); stPaint(); });
  }
  // «اكتمال تواريخ الميلاد» في تبويب الشجرة (مطوي)
  function bdTreeFold() {
    const c = bdCounts(MEM());
    return fg('bd', sv('cal'), 'اكتمال تواريخ الميلاد', `${ar(c.no)} بدون تاريخ · ${ar(c.pd)} بانتظار الاعتماد`,
      `<div class="v79bar" aria-hidden="true">${BDK.map(([x, , col]) => c[x] ? `<i style="flex:${c[x]};background:${col}"></i>` : '').join('')}</div>
      <div class="v79g">${BDK.map(([x, t]) => `<div class="v79t"><b data-lv="bdt-${x}">${ar(c[x])}</b><small>${t}</small></div>`).join('')}</div>
      <button type="button" class="abtn line full v62go" data-st-open="bd">اعرض القوائم وأضف التواريخ${ARW}</button>`, false, true);
  }

  /* ── التحديث الفوري: نبضة ذهبية على الرقم المتغيّر، و«آخر تحديث» ── */
  const LV = {}, LIVE = { at: Date.now(), t: 0, k: 0 };
  function relT(t) { const s = Math.round((Date.now() - t) / 1000); return s < 45 ? 'قبل ثوانٍ' : s < 3600 ? 'قبل ' + nCount(Math.round(s / 60), ['دقيقة', 'دقيقتين', 'دقائق', 'دقيقة']) : 'قبل ' + nCount(Math.round(s / 3600), ['ساعة', 'ساعتين', 'ساعات', 'ساعة']); }
  function livePaint(root) {
    $$('[data-lv]', root || $('#admin')).forEach(e => { const k = e.dataset.lv, v = e.textContent;
      if (LV[k] != null && LV[k] !== v && !dnRM()) { e.classList.remove('v62p'); void e.offsetWidth; e.classList.add('v62p'); }
      LV[k] = v; });
    liveText();
  }
  function liveText() {
    const on = navigator.onLine, l = $('#ad-live'); if (l) { l.classList.toggle('off', !on); const s = l.querySelector('span'); if (s) s.textContent = (on ? 'مباشر · ' : 'غير متصل · ') + 'آخر تحديث: ' + relT(LIVE.at); }
    const st = $('#st-live'); if (st && STS.d) st.textContent = 'آخر تحديث: ' + relT(STS.at);
  }
  function liveRefresh() {
    clearTimeout(LIVE.t);
    if (S.view !== 'admin' || !isAdmin()) return;
    const ae = document.activeElement, typing = ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName) && ae.id !== 'st-q' && ae.id !== 'ad-q';
    if ($$('.modal.open').length || $('.sh') || typing) { LIVE.t = setTimeout(liveRefresh, 1500); return; }
    LIVE.at = Date.now(); adminRender();
  }
  window.addEventListener('jnd:data', () => { clearTimeout(LIVE.t); LIVE.t = setTimeout(liveRefresh, 400); });
  window.addEventListener('online', liveText); window.addEventListener('offline', liveText);
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {};
    if (d.t !== 'jnd-push' || !isAdmin()) return; if (window.JNDCloud && JNDCloud.poll) JNDCloud.poll(true); LIVE.at = Date.now();
    if (/admin/.test(d.tag || '') && S.view === 'admin' && (AD.tab === 'rep' || AD.tab === 'push')) { stLoad(true); setTimeout(() => stLoad(true), 25e3); } });   // تنبيه تفعيل جديد: نحدّث فوراً ثم مرة ثانية بعد ٢٥ث (ذاكرة الخادم ٢٠ث)
  setInterval(() => {
    if (S.view !== 'admin' || document.hidden || !isAdmin()) return;
    LIVE.k = (LIVE.k + 1) % 3;
    if (!LIVE.k && navigator.onLine && window.JNDCloud && JNDCloud.poll) { JNDCloud.poll(true); LIVE.at = Date.now(); if (AD.tab === 'rep' && fgOpen('st', false)) stLoad(); }
    liveText();
  }, 10e3);
  /* ── التقرير (v77): إعداد ثم صورة قصة 1080×1920 أو مربع 1080×1080. أرقام مجمّعة فقط: لا أسماء أفراد ولا رابط ── */
  const GM = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const RP0 = () => ({ per: 'm', mo: 0, num: true, vis: true, push: true, bd: true, mom: true, rank: false, by: 'act', fair: true, br: '', fmt: 'story' });
  const RP = (() => { const o = RP0(); try { const s = JSON.parse(localStorage.getItem('jnd-rp') || '{}'); Object.keys(o).forEach(k => { if (typeof s[k] === typeof o[k]) o[k] = s[k]; }); } catch (e) { } o.mo = 0; return o; })();
  // الفترة: آخر يوم = نهاية الشهر المختار (أو اليوم إذا هو الشهر الحالي)، والطول شهر أو ربع أو سنة
  // v68: الفترة بالتقويم الهجري (أم القرى): شهر هجري كامل، أو آخر ٣ أو ١٢ شهراً هجرياً. إذا تعذّر التقويم نرجع للميلادي
  const HJM = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  const HJF = (() => { try { return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }); } catch (e) { return null; } })();
  const HAI = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);   // سنة بدون فاصل آلاف
  const hjp = dn => { const p = HJF.formatToParts(new Date(dn * 864e5)), g = t => parseInt((p.find(x => x.type === t) || {}).value, 10); const r = [g('year'), g('month'), g('day')]; if (!(r[0] > 1300) || !(r[1] >= 1 && r[1] <= 12) || !(r[2] >= 1)) throw new Error('hj'); return r; };
  // رقم أول يوم (أيام منذ 1970) للشهر الهجري المرتّب tot = سنة×12 + (شهر-1)، من اليوم tday للخلف
  function hjStart(tday, tot) { const [y, m, d] = hjp(tday); let dn = tday - (d - 1), cur = y * 12 + m - 1, g = 0;
    while (cur > tot && g++ < 400) { dn -= 28; const [y2, m2, d2] = hjp(dn); dn -= d2 - 1; cur = y2 * 12 + m2 - 1; } if (cur !== tot) throw new Error('hj'); return dn; }
  const hjMonths = () => { const tday = Math.floor((Date.now() + 3 * 3600e3) / 864e5), [y, m] = hjp(tday), cur = y * 12 + m - 1; return [...Array(12)].map((_, i) => { const t = cur - i; return [i, HJM[t % 12] + ' ' + HAI(Math.floor(t / 12)) + 'هـ']; }); };
  function rpWin() {
    const len = RP.per === 'y' ? 12 : RP.per === 'q' ? 3 : 1, tday = Math.floor((Date.now() + 3 * 3600e3) / 864e5);
    let start, end, mn, yr, sm, sub;
    try { if (!HJF) throw new Error('hj'); const [hy, hm] = hjp(tday), et = hy * 12 + hm - 1 - RP.mo, st = et - len + 1, sd = hjStart(tday, st), ed = RP.mo === 0 ? tday : hjStart(tday, et + 1) - 1, [, em, edd] = hjp(ed), [, sm0] = hjp(sd);
      start = new Date(sd * 864e5); end = new Date(ed * 864e5); mn = HJM[em - 1]; yr = HAI(Math.floor(et / 12)) + 'هـ'; sm = HJM[sm0 - 1]; sub = RP.per === 'm' ? 'من ١ إلى ' + AI(edd) : '';
    } catch (e) { const now = new Date(Date.now() + 3 * 3600e3), y = now.getUTCFullYear(), m = now.getUTCMonth() - RP.mo; end = new Date(Date.UTC(y, m + 1, 0)); start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - len + 1, 1));
      mn = GM[end.getUTCMonth()]; yr = AI(end.getUTCFullYear()); sm = GM[start.getUTCMonth()]; sub = RP.per === 'm' ? 'من ١ إلى ' + AI(end.getUTCDate()) : ''; }
    const e0 = Math.max(0, tday - Math.floor(end.getTime() / 864e5)), s0 = tday - Math.floor(start.getTime() / 864e5);
    return { a: e0, z: s0 + 1, days: s0 + 1 - e0, start, end, label: RP.per === 'y' ? 'سنة ' + yr : RP.per === 'q' ? sm + ' – ' + mn + ' ' + yr : mn + ' ' + yr,
      word: RP.per === 'y' ? 'العام' : RP.per === 'q' ? 'الربع' : mn, kind: RP.per === 'y' ? 'التقرير السنوي' : RP.per === 'q' ? 'تقرير الربع' : 'التقرير الشهري', sub };
  }
  // كل أرقام التقرير من البيانات الحالية، مع فرع واحد اختياري
  // v76: أرقام «جمادى الآخرة ١٤٤٨» (١١ نوفمبر – ٩ ديسمبر ٢٠٢٦) كما أعطاها المالك، لأنها ضاعت لما فشل تحميل الإحصائيات. تُطبّق على هذي النافذة فقط، ولا تُجمع مع الحيّ: الزيارات بالأعلى يوماً بيوم، والبقية بالأعلى أو بالقيمة المثبتة (للشهر نفسه فقط)
  const RPSEED = { a: Math.floor(Date.UTC(2026, 10, 11) / 864e5), z: Math.floor(Date.UTC(2026, 11, 9) / 864e5), vis: 346, act: 63, added: 2, mom: 5, views: 215, push: 4 };
  const rpSeedDay = dn => { const S0 = RPSEED, n = S0.z - S0.a + 1; if (dn < S0.a || dn > S0.z) return 0; const b = Math.floor(S0.vis / n); return b + (dn - S0.a < S0.vis - b * n ? 1 : 0); };
  function rpData() {
    const W = rpWin(), d = STS.d, all = MEM(), brId = RP.br, P = spPeople();
    const inB = n => { if (!brId) return true; const b = brOf(n); return !!b && String(b.id) === brId; };
    const L = all.filter(inB), D = (d && d.daily) || [];
    const tdN = Math.floor((Date.now() + 3 * 3600e3) / 864e5), wS = tdN - (W.z - 1), wE = tdN - W.a, sCov = !brId && wS <= RPSEED.a && wE >= RPSEED.z, sExact = sCov && RP.per === 'm' && Math.abs(wS - RPSEED.a) <= 1 && Math.abs(wE - RPSEED.z) <= 1;
    const Dd0 = i => i < D.length ? D[i] || 0 : (((d && d.vd) || {})[((d && d.today) | 0) - i] | 0), Dd = i => sCov ? Math.max(Dd0(i), rpSeedDay(tdN - i)) : Dd0(i), vw = (a, z) => { let s = 0; for (let i = a; i < z && i < 3000; i++) s += Dd(i); return s; };
    const vk = RP.per === 'y' ? 2 : RP.per === 'q' ? 1 : 0;
    let visits;
    if (!brId) { visits = vw(W.a, W.z); }
    else visits = L.reduce((s, n) => { const o = P.get(String(n.id)), c = o ? bmC(o.b, W.a, W.z) : -1; return s + (c >= 0 ? c : (o && o.v ? o.v[vk] : 0)); }, 0);
    const t0 = W.start.getTime() - 3 * 3600e3, t1 = W.end.getTime() + 21 * 3600e3;
    const actL = L.filter(n => { const o = P.get(String(n.id)); if (!o) return false; const c = bmC(o.b, W.a, W.z); return c >= 0 ? c > 0 : (o.l >= t0 && o.f < t1); }), fresh = actL.filter(n => { const f = P.get(String(n.id)).f; return f >= t0 && f < t1; }).length;
    const LS = MOM.ls, lsT = LS ? LS.since : 0, lsSum = i => { let n = 0; if (LS) { const k0 = dkey(t0), k1 = dkey(t1 - 1); Object.keys(LS.d).forEach(k => { if (+k >= k0 && +k <= k1) n += LS.d[k][i] | 0; }); } return n; };
    const added = lsSum(0) + (S.log || []).filter(x => x.action === 'إضافة' && Date.parse(x.at) >= t0 && Date.parse(x.at) < t1 && (!lsT || Date.parse(x.at) < lsT)).reduce((s, x) => s + String(x.text || '').split(' تحت ')[0].split('، ').filter(Boolean).length, 0);
    const momP = brId ? 0 : lsSum(1) + (S.log || []).filter(x => x.action === 'لحظات الأسرة' && String(x.text || '').indexOf('نشر لحظة') === 0 && Date.parse(x.at) >= t0 && Date.parse(x.at) < t1 && (!lsT || Date.parse(x.at) < lsT)).length;
    let momV = 0;
    if (!brId && MOM.vh) { try { const { vc, H } = MOM.vh, seen = new Set(H.a || []);
      Object.keys(vc).forEach(id => { if (seen.has(id)) return; Object.keys(vc[id]).forEach(k => { const t = vc[id][k]; if (t >= t0 && t < t1) momV++; }); });
      const k0 = dkey(t0), k1 = dkey(t1 - 1); Object.keys(H.d || {}).forEach(dk => { if (+dk >= k0 && +dk <= k1) momV += H.d[dk] | 0; }); } catch (e) { } }
    else if (!brId && MOM.vcAt) { try { momList().filter(m => m.k === 'p').forEach(m => { const o = MOM.vc[m.id]; if (o) Object.keys(o).forEach(k => { if (o[k] >= t0 && o[k] < t1) momV++; }); }); } catch (e) { } }
    const dN = t => Math.floor((t + 3 * 3600e3) / 864e5), ldF = PN.d && PN.d.ldFrom || 0;
    let pushN = !brId && PN.d && Array.isArray(PN.d.log) ? PN.d.log.filter(x => x.at >= t0 && x.at < t1 && (!ldF || x.at < ldF)).length : null;
    if (pushN != null && PN.d.ld) { const a0 = dN(t0), a1 = dN(t1 - 1); Object.keys(PN.d.ld).forEach(k => { if (+k >= a0 && +k <= a1) pushN += PN.d.ld[k] | 0; }); }
    const series = []; if (!brId) { if (W.days > 92) { for (let i = W.z - 30; i >= W.a; i -= 30) series.push(vw(Math.max(W.a, i), i + 30)); } else for (let i = W.z - 1; i >= W.a; i--) series.push(Dd(i)); }
    // ترتيب الفروع: نسبة داخل الفرع (العادل) أو العدد الخام
    const B0 = brList().map(o => { const M = all.filter(n => brOf(n) === o.b), pp = M.map(n => P.get(String(n.id))).filter(Boolean), nn = Math.max(1, M.length);
      const raw = RP.by === 'vis' ? pp.reduce((s, x) => { const c = bmC(x.b, W.a, W.z); return s + (c >= 0 ? c : (x.v ? x.v[vk] : 0)); }, 0) : RP.by === 'eng' ? pp.filter(x => x.pu).length : pp.length;
      const val = RP.fair ? (RP.by === 'vis' ? raw / nn : Math.round(raw / nn * 100)) : raw;
      // v68: المقاييس الثلاثة معاً (نسبة داخل الفرع): التفعيل، الزيارات لكل فرد، التفاعل
      return { t: o.t, n: M.length, raw, val, a: Math.round(pp.length / nn * 100), v: Math.round(pp.reduce((s, x) => { const c = bmC(x.b, W.a, W.z); return s + (c >= 0 ? c : (x.v ? x.v[vk] : 0)); }, 0) / nn * 10) / 10, e: Math.round(pp.filter(x => x.pu).length / nn * 100) }; }).filter(o => o.n >= 3);
    // «الكل معاً»: المؤشر العام من ١٠٠ = متوسط نسبة الفرع إلى الأعلى في كل مقياس (التعادل يُكسر بالتفعيل)
    if (RP.by === 'all') { const m = k => Math.max(1e-9, ...B0.map(o => o[k])), ma = m('a'), mv = m('v'), me = m('e'); B0.forEach(o => { o.ix = Math.round((o.a / ma + o.v / mv + o.e / me) / 3 * 100); }); B0.sort((a, b) => b.ix - a.ix || b.a - a.a); }
    else B0.sort((a, b) => b.val - a.val);
    const B = B0.slice(0, 6);
    const sx = (v, k, ov) => !sExact ? v : ov ? RPSEED[k] : Math.max(v, RPSEED[k]);
    return { W, L, visits, act: sx(actL.length, 'act'), fresh, added: sx(added, 'added', 1), pushN: pushN == null ? pushN : sx(pushN, 'push', 1), momP: sx(momP, 'mom'), momV: sx(momV, 'views'), tot: Math.max(L.filter(n => P.get(String(n.id))).length, sx(actL.length, 'act')), series, B, brT: brId ? (brList().find(o => String(o.b.id) === brId) || {}).t || '' : '' };
  }
  const rpValT = v => RP.fair ? (RP.by === 'vis' ? AI(Math.round(v * 10) / 10) + ' لكل فرد' : AI(v) + '٪') : AI(v);
  const BYT = { act: 'نسبة التفعيل', vis: 'الزيارات', eng: 'التفاعل', all: 'التفعيل والزيارات والتفاعل' };
  function rpBody() {
    const W = rpWin(), B = brList(), sw = (k, t, s, ic) => `<label class="v62sw">${ic}<span><b>${t}</b><small>${s}</small></span><input type="checkbox" role="switch" data-rp="${k}"${RP[k] ? ' checked' : ''}><i aria-hidden="true"></i></label>`;
    const mos = (() => { try { return hjMonths(); } catch (e) { return [...Array(12)].map((_, i) => { const n = new Date(Date.now() + 3 * 3600e3); const d = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() - i, 1)); return [i, GM[d.getUTCMonth()] + ' ' + AI(d.getUTCFullYear())]; }); } })();
    return `<p class="v62lead">صمّم حصاد الفترة كما تحب يشوفه أهلك، ثم عاينه قبل المشاركة.</p>
      <div class="v62card"><div class="v62h"><b>${sv('cal')}الفترة</b></div>${segB('rper', [['m', 'الشهر'], ['q', 'الربع'], ['y', 'السنة']], RP.per, 'الفترة').replace(/data-st=/g, 'data-rps=')}
        <label class="v62br"><span>${RP.per === 'm' ? 'الشهر' : 'ينتهي في'}</span><select id="rp-mo" aria-label="اختر الشهر">${mos.map(([i, t]) => `<option value="${i}"${RP.mo === i ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
        <p class="v62sub2">${esc(W.label)}${W.sub ? ' · ' + W.sub : ''}</p></div>
      <div class="v62card"><div class="v62h"><b>${vi('list')}ما يدخل التقرير</b></div><div class="v62sws">
        ${sw('num', 'الأرقام العامة', 'الأعضاء والتفعيل والإضافات', vi('bars'))}${sw('vis', 'الزيارات', 'رسم يومي للفترة', vi('chart'))}${sw('push', 'التنبيهات', 'عدد ما أُرسل من تنبيهات', sv('bell'))}${sw('bd', 'الأسماء المضافة', 'عدد فقط، بلا أسماء', sv('plus'))}${sw('mom', 'لحظات الأسرة', 'عدد المنشور والمشاهدات', sv('mom'))}</div></div>
      <div class="v62card v62rank${RP.rank ? ' on' : ''}"><div class="v62sws">${sw('rank', 'ترتيب الفروع <i class="v62off">مطفأ افتراضياً</i>', 'فعّله للمعاينة، وطفّه متى ما بغيت', vi('bars'))}</div>
        <div class="v62rk"${RP.rank ? '' : ' hidden'}><p class="v62lb">مقياس الترتيب</p>${segB('rby', [['eng', 'التفاعل'], ['vis', 'الزيارات'], ['act', 'نسبة التفعيل'], ['all', 'الكل معاً']], RP.by, 'مقياس الترتيب').replace(/data-st=/g, 'data-rps=')}
          ${RP.by === 'all' ? '' : `<div class="v62fair"><label class="v62sw">${vi('scale')}<span><b>الترتيب العادل</b><small>تُحسب النسبة داخل كل فرع لا العدد الخام، فلا يُظلم الفرع الصغير أمام الكبير.</small></span><input type="checkbox" role="switch" data-rp="fair"${RP.fair ? ' checked' : ''}><i aria-hidden="true"></i></label></div>`}
          <p class="v62note">${sv('info')}<span>${RP.by === 'all' ? 'يعرض الفروع بالمقاييس الثلاثة معاً: التفعيل والزيارات والتفاعل. النسب داخل كل فرع، والمؤشر العام من ١٠٠ هو متوسط قرب الفرع من الأعلى في كل مقياس.' : 'يظهر في التقرير اسم الفرع فقط، بلا أسماء أفراد، مع عبارة تشجيعية ودّية.'}</span></p></div></div>
      <div class="v62card"><div class="v62h"><b>${sv('tree')}تقرير فرع واحد</b><em>لك أنت</em></div>
        <label class="v62br">${vi('filter')}<span>الفرع:</span><select id="rp-br" aria-label="تقرير فرع واحد"><option value="">كل الأسرة</option>${B.map(o => `<option value="${esc(o.b.id)}"${String(o.b.id) === RP.br ? ' selected' : ''}>${esc(o.t)}</option>`).join('')}</select></label></div>
      <div class="v62card"><div class="v62h"><b>${sv('down')}صيغ التصدير</b></div><div class="v62fmt" role="group" aria-label="صيغة الصورة">
        <button type="button" data-rps="fmt" data-v="story" aria-pressed="${RP.fmt === 'story'}">${vi('story')}<span><b>قصة</b><small>1080 × 1920</small></span></button>
        <button type="button" data-rps="fmt" data-v="square" aria-pressed="${RP.fmt === 'square'}">${vi('square')}<span><b>مربع للواتس</b><small>1080 × 1080</small></span></button></div></div>
      <div class="v62act"><button type="button" class="abtn pri" data-rpgo="pv">${vi('eye')}معاينة التقرير</button><button type="button" class="abtn line" data-rpgo="save">حفظ</button></div>`;
  }
  function rpPaint() { const b = $('#rp-box'); if (!b) return; b.innerHTML = rpBody(); if (!STS.d) stLoad(); if (!PN.d) pnLoad(); }
  const rpKeep = () => { try { localStorage.setItem('jnd-rp', JSON.stringify(RP)); } catch (e) { } };
  function rpBind() {
    const b = $('#rp-box'); if (!b || b.dataset.b) return; b.dataset.b = '1';
    b.addEventListener('change', e => { const t = e.target;
      if (t.dataset.rp) { RP[t.dataset.rp] = t.checked; if (t.dataset.rp === 'rank') { const r = $('.v62rk', b); if (r) r.hidden = !t.checked; t.closest('.v62rank').classList.toggle('on', t.checked); } return; }
      if (t.id === 'rp-mo') { RP.mo = +t.value || 0; rpPaint(); } else if (t.id === 'rp-br') RP.br = t.value; });
    b.addEventListener('click', e => { const x = e.target.closest('[data-rps],[data-rpgo]'); if (!x) return;
      if (x.dataset.rpgo === 'save') { rpKeep(); toast('انحفظ إعداد التقرير'); return; }
      if (x.dataset.rpgo === 'pv') { rpPreview(); return; }
      const k = x.dataset.rps, v = x.dataset.v; if (k === 'rper') RP.per = v; else if (k === 'rby') RP.by = v; else if (k === 'fmt') RP.fmt = v; else return;
      rpPaint(); const f = $(`#rp-box [data-rps="${k}"][data-v="${v}"]`); if (f) f.focus({ preventScroll: true }); });
  }
  /* الرسم على canvas */
  const RKC = [['#2D6369', '#173A3E'], ['#4E8A8F', '#2D6369'], ['#82B3B5', '#4E8A8F']];   // v71: ألوان المراكز الثلاثة من عائلة التيل: الأول الأغمق، ثم الأوسط، ثم الأفتح
  const RC = { teal: '#1C4448', teal2: '#2D6369', gold: '#C9A45C', gold2: '#E2C483', ivory: '#F7F1E3', ink: '#1F2A2A', mut: '#6B7774', line: '#E2D6B9' };
  const FNT = (w, s, f) => `${w} ${s}px ${f === 'd' ? '"Amiri", serif' : '"IBM Plex Sans Arabic", system-ui, sans-serif'}`;
  function rr(x, c, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); if (c) { x.fillStyle = c; x.fill(); } }
  function cnum(x, s, cx, cy, f, c) { x.font = f; const m = x.measureText(String(s)); tx(x, s, cx, cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, f, c, 'center'); }   // الرقم يتوسّط الدائرة بالحبر لا بخط الأساس
  function tx(x, s, X, Y, f, c, al) { x.font = f; x.fillStyle = c; x.textAlign = al || 'right'; x.direction = 'rtl'; x.fillText(String(s), X, Y); }
  function fitF(x, s, max, w, sz, fam) { let z = sz; x.font = FNT(w, z, fam); while (z > 12 && x.measureText(String(s)).width > max) { z -= 2; x.font = FNT(w, z, fam); } return FNT(w, z, fam); }
  const loadImg = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  function cover(x, W, H) { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2D6369'); g.addColorStop(1, '#173A3E'); x.fillStyle = g; x.fillRect(0, 0, W, H); lat(x, 0, 0, W, H); }
  // نقش المعيّنات الذهبية الخفيف: واحد للغلاف والخاتمة في التقرير الشهري
  function lat(x, X, Y, W, H) { x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.globalAlpha = .07; x.strokeStyle = '#E2C483'; x.lineWidth = 2; for (let i = -H; i < W; i += 56) { x.beginPath(); x.moveTo(X + i, Y); x.lineTo(X + i + H, Y + H); x.stroke(); x.beginPath(); x.moveTo(X + i + H, Y); x.lineTo(X + i, Y + H); x.stroke(); } x.restore(); }
  // الشعار بحلقته الذهبية الخاصة مباشرة، بدون قرص أبيض حوله: ظل ناعم يرفعه عن الخلفية فقط
  function seal(x, img, cx, cy, r) { const R = r + 6; x.save(); x.shadowColor = 'rgba(0,0,0,.30)'; x.shadowBlur = r * .4; x.shadowOffsetY = r * .1; x.beginPath(); x.arc(cx, cy, R - 1, 0, 7); x.fillStyle = RC.teal2; x.fill(); x.restore();
    if (img) { x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip(); x.drawImage(img, cx - R, cy - R, 2 * R, 2 * R); x.restore(); } }
  const NCN = { eye: '#2D6369', group: '#2D6369', act: '#3E8E5E', user: '#B8893A', bell: '#A4566C' };
  function momRow(x, R, X, Y, W, H, sc) {
    if (!RP.mom || RP.br || (!R.momP && !R.momV)) return 0;
    const cells = []; const cnt = (n, o) => n === 1 ? o[0] : n === 2 ? o[1] : n <= 10 ? o[2] : o[3]; if (R.momP) cells.push([AI(R.momP), cnt(R.momP, ['لحظة نُشرت للأسرة', 'لحظتان نُشرتا للأسرة', 'لحظات نُشرت للأسرة', 'لحظة نُشرت للأسرة']), 'frame']); if (R.momV) cells.push([AI(R.momV), cnt(R.momV, ['مشاهدة', 'مشاهدتان', 'مشاهدات', 'مشاهدة']), 'eye']);
    rr(x, '#F3E6C4', X, Y, W, H, 24 * sc); const w = W / cells.length;
    const cy = Y + H / 2;
    cells.forEach(([v, t, ik], i) => {
      if (i) { x.fillStyle = 'rgba(184,137,58,.45)'; x.fillRect(X + W - i * w - 1, Y + H * .22, 2, H * .56); }
      // المجموعة (أيقونة، رقم، نص) تتوسّط الخلية، والرقم والأيقونة على خط منتصف واحد
      const vf = fitF(x, v, w * .22, 700, 52 * sc, 'd'), lf = FNT(700, 24 * sc), is = 36 * sc, g1 = 14 * sc, g2 = 16 * sc;
      x.save(); x.font = vf; const vm = x.measureText(v), vw = vm.width, vb = cy + (vm.actualBoundingBoxAscent - vm.actualBoundingBoxDescent) / 2; x.font = lf; const lw = x.measureText(t).width; x.restore();
      const G = is + g1 + vw + g2 + lw, R0 = X + W - i * w - w / 2 + G / 2;
      nic(x, ik, R0 - is / 2, cy, is, '#8A6420');
      tx(x, v, R0 - is - g1 - vw / 2, vb, vf, RC.teal, 'center');
      tx(x, t, R0 - is - g1 - vw - g2 - lw / 2, cy + 8 * sc, lf, RC.ink, 'center');
    });
    return 1;
  }
  function numCards(x, R, X, Y, W, H, sc) {
    const it = []; if (RP.vis || RP.num) it.push(['group', AI(R.visits), 'زيارة خلال ' + (RP.per === 'm' ? 'الشهر' : RP.per === 'q' ? 'الربع' : 'العام'), '']);
    if (RP.num) it.push(['act', AI(R.act), 'عضواً مفعّلاً خلال ' + (RP.per === 'm' ? 'الشهر' : RP.per === 'q' ? 'الربع' : 'العام'), R.tot ? 'فعّل المنصة حتى الآن ' + AI(R.tot) : '']);
    if (RP.bd) it.push(['user', AI(R.added), 'اسماً أُضيف للشجرة', '']);
    if (RP.push && R.pushN != null) it.push(['bell', AI(R.pushN), 'تنبيهاً أُرسل', '']);
    if (!it.length) return 0; const g = 18 * sc, w = (W - g * (it.length - 1)) / it.length;
    it.forEach(([ik, v, t, s], i) => { const cx = X + W - i * (w + g), mx = cx - w / 2, col = NCN[ik]; x.save(); x.shadowColor = 'rgba(20,50,50,.14)'; x.shadowBlur = 24 * sc; x.shadowOffsetY = 8 * sc; rr(x, '#fff', cx - w, Y, w, H, 26 * sc); x.restore();
      x.fillStyle = col; x.fillRect(cx - w + 30 * sc, Y, w - 60 * sc, 4 * sc);
      nic(x, ik, mx, Y + 38 * sc, 36 * sc, col);
      tx(x, v, mx, Y + 112 * sc, fitF(x, v, w - 24 * sc, 700, 56 * sc, 'd'), col, 'center'); tx(x, t, mx, Y + 148 * sc, fitF(x, t, w - 20 * sc, 700, 23 * sc), NC.ink, 'center');
      if (s) tx(x, s, mx, Y + 178 * sc, fitF(x, s, w - 20 * sc, 700, 21 * sc), NC.mut, 'center'); });
    return 1;
  }
  function head2(x, t, chip, X, Y, W, sc) { tx(x, t, X + W, Y, FNT(700, 40 * sc, 'd'), RC.teal); x.font = FNT(700, 40 * sc, 'd'); const tw = x.measureText(t).width;
    if (chip) { x.font = FNT(600, 20 * sc); const cw = x.measureText(chip).width + 28 * sc, cx = X + W - tw - 20 * sc - cw; rr(x, '#F3E6C4', cx, Y - 26 * sc, cw, 36 * sc, 18 * sc); tx(x, chip, cx + cw / 2, Y - 1 * sc, FNT(600, 20 * sc), '#7A5A16', 'center');
      x.strokeStyle = RC.line; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y - 10 * sc); x.lineTo(cx - 16 * sc, Y - 10 * sc); x.stroke(); } }
  function chart(x, v, X, Y, W, H) {
    if (!v.length) return; const mx = Math.max(1, ...v), mn = 0, n = v.length, px = i => X + W - (n === 1 ? W / 2 : i * W / (n - 1)), py = a => Y + H - (a - mn) / (mx - mn || 1) * (H - 20);
    x.strokeStyle = RC.line; x.setLineDash([4, 8]); x.lineWidth = 1.5; [0, .5, 1].forEach(f => { x.beginPath(); x.moveTo(X, Y + 10 + f * (H - 20)); x.lineTo(X + W, Y + 10 + f * (H - 20)); x.stroke(); }); x.setLineDash([]);
    const g = x.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, 'rgba(45,99,105,.28)'); g.addColorStop(1, 'rgba(45,99,105,0)');
    x.beginPath(); v.forEach((a, i) => i ? x.lineTo(px(i), py(a)) : x.moveTo(px(i), py(a))); x.lineTo(px(n - 1), Y + H); x.lineTo(px(0), Y + H); x.closePath(); x.fillStyle = g; x.fill();
    x.beginPath(); v.forEach((a, i) => i ? x.lineTo(px(i), py(a)) : x.moveTo(px(i), py(a))); x.strokeStyle = RC.teal2; x.lineWidth = 4; x.lineJoin = 'round'; x.stroke();
    const k = v.indexOf(Math.max(...v)); if (v[k]) { x.beginPath(); x.arc(px(k), py(v[k]), 9, 0, 7); x.fillStyle = RC.ivory; x.fill(); x.strokeStyle = RC.gold; x.lineWidth = 4; x.stroke();
      const lb = 'الذروة ' + AI(v[k]); x.font = FNT(700, 21); const w = x.measureText(lb).width + 30, bx = Math.min(Math.max(px(k) - w / 2, X), X + W - w); rr(x, RC.teal, bx, py(v[k]) - 58, w, 40, 20); tx(x, lb, bx + w / 2, py(v[k]) - 31, FNT(700, 21), RC.gold2, 'center'); }
  }
  function podium(x, B, X, Y, W, sc) {
    const top = [B[1], B[0], B[2]], hs = [150, 205, 110], ws = [W * .26, W * .32, W * .26], g = W * .04; let cx = X + W;
    const col = ['#C8CCCB', RC.gold, '#C48A5C'], rk = [2, 1, 3];
    top.forEach((o, i) => { const w = ws[i]; cx -= w; if (o) { const h = hs[i] * sc, by = Y + 330 * sc - h; const gg = x.createLinearGradient(0, by, 0, by + h); gg.addColorStop(0, RKC[rk[i] - 1][0]); gg.addColorStop(1, RKC[rk[i] - 1][1]); rr(x, gg, cx, by, w, h, 6 * sc); x.fillStyle = RC.gold2; x.fillRect(cx, by, w, 5 * sc);
        cnum(x, AI(rk[i]), cx + w / 2, by + h / 2, FNT(700, 52 * sc), '#fff');
        tx(x, o.t, cx + w / 2, by - 50 * sc, fitF(x, o.t, w + 30 * sc, 700, (i === 1 ? 34 : 29) * sc), RC.teal, 'center'); tx(x, rpValT(o.val), cx + w / 2, by - 16 * sc, FNT(700, 22 * sc), '#8E7038', 'center');
        const gy = by - (i === 1 ? 118 : 104) * sc, gr = (i === 1 ? 32 : 26) * sc; x.beginPath(); for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4 + Math.PI / 8; x.lineTo(cx + w / 2 + gr * Math.cos(t), gy + gr * Math.sin(t)); } x.closePath(); x.fillStyle = col[i]; x.fill();
        cnum(x, AI(rk[i]), cx + w / 2, gy, FNT(700, 26 * sc), '#4A3A1A'); } cx -= g; });
    return 340 * sc;
  }
  // v68: لوحة الفروع بالمقاييس الثلاثة معاً، بنفس روح صفحة «بيوت أبنائه»: بطاقة لكل فرع، ونسبة كبيرة، وشريط متدرّج بألوان التقارير (أحمر تحت ٤٠٪، برتقالي حتى ٧٠٪، أخضر بعدها)
  const hx6 = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, t) => { const A = hx6(a), B = hx6(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const rgba6 = (c, a) => 'rgba(' + hx6(c).join(',') + ',' + a + ')';
  function crown(x, cx, cy, u, c) { x.beginPath(); [[-1, .7], [-1, -.35], [-.5, .1], [0, -.7], [.5, .1], [1, -.35], [1, .7]].forEach(([a, b], i) => i ? x.lineTo(cx + a * u, cy + b * u) : x.moveTo(cx + a * u, cy + b * u)); x.closePath(); x.fillStyle = c; x.fill(); }
  function board(x, B, X, Y, W, sc, maxH) {
    const hdr = 60 * sc, foot = 98 * sc, ic = 124 * sc; let n = Math.min(B.length, 6), rh = Math.min(104 * sc, (maxH - hdr - foot) / n);
    while (n > 3 && rh < 66 * sc) { n--; rh = Math.min(104 * sc, (maxH - hdr - foot) / n); }
    rh = Math.max(rh, 56 * sc); const R = B.slice(0, n), H = hdr + n * rh + foot, rx = X + W, nr = rx - 96 * sc, nw = W * .26, cr = nr - nw - 20 * sc, cw = (cr - (X + ic + 10 * sc)) / 3;
    const M = [['a', 'التفعيل', o => AI(o.a) + '٪'], ['v', 'الزيارات لكل فرد', o => AI(o.v)], ['e', 'التفاعل', o => AI(o.e) + '٪']], mx = {};
    M.forEach(([k]) => { mx[k] = Math.max(1e-9, ...R.map(o => o[k])); });
    x.save(); x.shadowColor = 'rgba(20,50,50,.12)'; x.shadowBlur = 22 * sc; x.shadowOffsetY = 6 * sc; rr(x, '#fff', X, Y, W, H, 24 * sc); x.restore();
    x.save(); rr(x, null, X, Y, W, H, 24 * sc); x.clip(); const hg = x.createLinearGradient(X, 0, rx, 0); hg.addColorStop(0, '#173A3E'); hg.addColorStop(1, '#2D6369'); x.fillStyle = hg; x.fillRect(X, Y, W, hdr); x.fillStyle = RC.gold2; x.fillRect(X, Y + hdr - 3 * sc, W, 3 * sc); x.restore();
    tx(x, 'الفرع', nr, Y + hdr / 2 + 8 * sc, FNT(700, 24 * sc), RC.gold2);
    M.forEach(([k, t], j) => { const cx = cr - j * cw - cw / 2; tx(x, t, cx, Y + hdr / 2 + 8 * sc, fitF(x, t, cw - 8 * sc, 700, 23 * sc), '#F7F1E3', 'center'); });
    tx(x, 'المؤشر', X + ic / 2, Y + hdr / 2 + 8 * sc, FNT(700, 23 * sc), RC.gold2, 'center');
    R.forEach((o, i) => { const y0 = Y + hdr + i * rh, mid = y0 + rh / 2; if (i) { x.strokeStyle = RC.line; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X + 20 * sc, y0); x.lineTo(rx - 20 * sc, y0); x.stroke(); }
      let mc = '#EFE6D0'; if (i < 3) { mc = x.createLinearGradient(0, mid - 24 * sc, 0, mid + 24 * sc); mc.addColorStop(0, RKC[i][0]); mc.addColorStop(1, RKC[i][1]); } x.beginPath(); x.arc(rx - 48 * sc, mid, 24 * sc, 0, 7); x.fillStyle = mc; x.fill();   // v71: شارات المراكز بتدرّج التيل نفسه
      cnum(x, AI(i + 1), rx - 48 * sc, mid, FNT(700, 26 * sc), i < 3 ? '#fff' : '#8E7038');
      tx(x, o.t, nr, mid - 2 * sc, fitF(x, o.t, nw, 700, 30 * sc), RC.ink); tx(x, AI(o.n) + ' فرداً', nr, mid + 26 * sc, FNT(500, 19 * sc), '#8E7038');
      M.forEach(([k, , f], j) => { const cx = cr - j * cw - cw / 2, t = k === 'v' ? o[k] / mx[k] : o[k] / 100, top = o[k] === mx[k] && o[k] > 0, [c1, c2] = npBarC(t * 100), col = c1, bw = cw * .72, bx = cx - bw / 2, by = mid + 14 * sc;
                const vt = f(o); x.font = FNT(700, 30 * sc); const vw = x.measureText(vt).width; tx(x, vt, cx, mid - 6 * sc, FNT(700, 30 * sc), mixc(col, '#1D2A29', .45), 'center'); if (top) crown(x, cx + vw / 2 + 16 * sc, mid - 15 * sc, 9 * sc, RC.gold);
        rr(x, '#EFE6D0', bx, by, bw, 10 * sc, 5 * sc);
        if (o[k] > 0) { const fw = Math.max(10 * sc, bw * Math.min(1, t)), fx = bx + bw - fw, g = x.createLinearGradient(bx + bw, 0, fx, 0); g.addColorStop(0, c1); g.addColorStop(1, c2); rr(x, g, fx, by, fw, 10 * sc, 5 * sc); } });
      const rcx = X + ic / 2, rr0 = 29 * sc, ft = Math.max(0, Math.min(1, o.ix / 100)), rc = npBarC(o.ix)[0];
      x.lineWidth = 9 * sc; x.lineCap = 'round'; x.strokeStyle = '#EFE6D0'; x.beginPath(); x.arc(rcx, mid, rr0, 0, 7); x.stroke(); if (ft > 0) { x.strokeStyle = rc; x.beginPath(); x.arc(rcx, mid, rr0, -Math.PI / 2, -Math.PI / 2 + ft * Math.PI * 2); x.stroke(); } x.lineCap = 'butt';
      cnum(x, AI(o.ix), rcx, mid, FNT(700, 25 * sc), mixc(rc, '#1D2A29', .45)); });
    // أبطال المقاييس
    const lead = M.map(([k]) => R.reduce((a, o) => (o[k] > a[k] ? o : a), R[0])), same = lead.every(o => o === lead[0]), cy = Y + hdr + n * rh + 8 * sc, ch = 46 * sc, gp = 10 * sc, cx0 = X + 20 * sc, tw = W - 40 * sc;
    const chips = same ? [['يتصدّر المقاييس الثلاثة', lead[0]]] : [['الأعلى تفعيلاً', lead[0]], ['الأكثر زيارة', lead[1]], ['الأكثر تفاعلاً', lead[2]]], w = (tw - gp * (chips.length - 1)) / chips.length;
    chips.forEach(([t, o], i) => { const bx = cx0 + tw - (i + 1) * w - i * gp; rr(x, '#F3E6C4', bx, cy, w, ch, ch / 2); crown(x, bx + w - 24 * sc, cy + ch / 2 - 1 * sc, 8 * sc, '#B8892F'); const lb = same ? o.t + ' ' + t : t + ' · ' + o.t; tx(x, lb, bx + w - 44 * sc, cy + ch / 2 + 7 * sc, fitF(x, lb, w - 64 * sc, 700, 22 * sc), '#6B4E12'); });
    const LG = [['أحمر: أقل من ٤٠٪', '#C0533A'], ['برتقالي: حتى ٧٠٪', '#E08A3C'], ['أخضر: ٧٠٪ فأكثر', '#2E9E6A']], LN = 'المؤشر من ١٠٠ = متوسط قرب الفرع من الأعلى', ly = Y + H - 18 * sc;
    let lf = 17 * sc; const mz = f => { x.font = FNT(600, f); return LG.reduce((t, g) => t + x.measureText(g[0]).width + f * 2.8, 0) + x.measureText(LN).width; };
    const lw0 = mz(lf); if (lw0 > W - 40 * sc) lf = lf * (W - 40 * sc) / lw0 * .97;
    let lx = X + W / 2 + mz(lf) / 2; LG.forEach(g => { x.font = FNT(600, lf); const tw2 = x.measureText(g[0]).width; x.beginPath(); x.arc(lx - lf * .4, ly - lf * .3, lf * .34, 0, 7); x.fillStyle = g[1]; x.fill(); tx(x, g[0], lx - lf, ly, FNT(600, lf), mixc(g[1], '#1D2A29', .3)); lx -= tw2 + lf * 2.8; });
    tx(x, LN, lx, ly, FNT(500, lf), '#8E7038');
    return H;
  }
  function rankRows(x, B, X, Y, W, sc) {
    const R = B.slice(3, 6); if (!R.length) return 0; const rh = 52 * sc, H = R.length * rh + 26 * sc, mx = Math.max(...B.map(o => o.val), 1);
    rr(x, '#fff', X, Y, W, H, 22 * sc);
    R.forEach((o, i) => { const y = Y + 13 * sc + i * rh + rh / 2 + 8 * sc; const my = Y + 13 * sc + i * rh + rh / 2; x.beginPath(); x.arc(X + W - 36 * sc, my, 20 * sc, 0, 7); x.fillStyle = '#EFE6D0'; x.fill(); cnum(x, AI(i + 4), X + W - 36 * sc, my, FNT(700, 24 * sc), '#8E7038'); tx(x, o.t, X + W - 74 * sc, y, fitF(x, o.t, W * .3, 700, 28 * sc), RC.ink);
      const bx = X + 120 * sc, bw = W * .48; rr(x, '#EFE6D0', bx, y - 12 * sc, bw, 10 * sc, 5 * sc); if (o.val > 0) rr(x, RC.teal2, bx + bw * (1 - o.val / mx), y - 12 * sc, Math.max(10 * sc, bw * o.val / mx), 10 * sc, 5 * sc);
      tx(x, rpValT(o.val), X + 24 * sc, y, FNT(700, 22 * sc), RC.ink, 'left'); });
    return H;
  }
  function footer(x, img, W, Y, H, sc) {
    const g = x.createLinearGradient(0, Y, W, Y + H); g.addColorStop(0, '#2D6369'); g.addColorStop(1, '#173A3E'); x.fillStyle = g; x.fillRect(0, Y, W, H); lat(x, 0, Y, W, H);
    const v = '﴿وَاتَّقُوا اللَّهَ الَّذِي تَسَاءَلُونَ بِهِ وَالْأَرْحَامَ﴾'; tx(x, v, W / 2, Y + H * .38, fitF(x, v, W - 120 * sc, 700, 46 * sc, 'd'), '#F7F1E3', 'center');
    tx(x, 'سورة النساء، الآية ١', W / 2, Y + H * .38 + 40 * sc, FNT(500, 22 * sc), RC.gold2, 'center');
    if (H > 200 * sc) { tx(x, 'أسرة الجنيدلي · صلة تجمعنا', W / 2 - 24 * sc, Y + H * .78, FNT(500, 24 * sc), '#D6E4DF', 'center'); if (img) seal(x, img, W / 2 + 150 * sc, Y + H * .78 - 9 * sc, 18 * sc); }
  }
  async function rpDraw() {
    try { await Promise.all(['700 40px "Amiri"', '700 40px "IBM Plex Sans Arabic"', '500 20px "IBM Plex Sans Arabic"'].map(f => document.fonts && document.fonts.load(f))); } catch (e) { }
    const R = rpData(), story = RP.fmt === 'story', W = 1080, H = story ? 1920 : 1080, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), img = await loadImg(S.cfg.logo || ($('.brand img') || {}).src), M = 70, showRank = RP.rank && !R.brT && R.B.length >= 3;
    x.fillStyle = RC.ivory; x.fillRect(0, 0, W, H);
    const ttl = 'حصاد ' + R.W.word, kick = R.W.kind + ' · ' + R.W.label;
    if (story) {
      x.save(); x.beginPath(); x.rect(0, 0, W, 610); x.clip(); cover(x, W, 610); x.restore();
      seal(x, img, W / 2, 130, 66); tx(x, kick, W / 2, 268, FNT(600, 30), RC.gold2, 'center');
      tx(x, ttl, W / 2, 390, fitF(x, ttl, W - 160, 700, 118, 'd'), '#FFFEFA', 'center');
      tx(x, R.brT ? R.brT + ' في منصة أسرة الجنيدلي' : 'في منصة أسرة الجنيدلي', W / 2, 462, FNT(500, 32), '#D6E4DF', 'center');
      let y = 520; if (numCards(x, R, M, y, W - 2 * M, 196, 1)) y += 196;
      if (momRow(x, R, M, y + 36, W - 2 * M, 104, 1)) y += showRank ? 104 : 114;
      y += showRank && RP.mom && R.momP + R.momV > 0 ? 70 : 90;
      if (RP.vis && R.series.length > 1 && !(showRank && RP.by === 'all')) { head2(x, 'نبض الزيارات', R.W.days > 92 ? 'شهرياً' : 'يومياً', M, y, W - 2 * M, 1); const sh = showRank && R.momP + R.momV > 0 && RP.mom ? 70 : 200; chart(x, R.series, M, y + 60, W - 2 * M, sh); y += sh + 110; }   // «الكل معاً» يعرض الزيارات لكل فرع، فنخلي المساحة للجدول
      if (showRank) { const ALL = RP.by === 'all'; head2(x, 'ترتيب الفروع', ALL ? 'التفعيل · الزيارات · التفاعل' : RP.fair ? BYT[RP.by] + ' داخل الفرع' : BYT[RP.by], M, y, W - 2 * M, 1); y += 40; if (ALL) y += board(x, R.B, M, y, W - 2 * M, 1, H - 250 - 110 - y) + 56; else { y += podium(x, R.B, M + 60, y, W - 2 * M - 120, 1); y += 10; const h = rankRows(x, R.B, M, y, W - 2 * M, 1); y += h + 56; }
        if (!ALL) tx(x, 'كل الفروع حاضرة، والسباق ودّي. الفرق بينها خطوة، وكل زيارة تقرّب.', W / 2, y, fitF(x, 'كل الفروع حاضرة، والسباق ودّي. الفرق بينها خطوة، وكل زيارة تقرّب.', W - 2 * M, 600, 28), RC.ink, 'center'); }
      footer(x, img, W, H - 250, 250, 1);
    } else {
      x.save(); x.beginPath(); x.rect(0, 0, W, 300); x.clip(); cover(x, W, 300); x.restore();
      seal(x, img, 150, 140, 62); tx(x, kick, W - M, 80, FNT(600, 26), RC.gold2); tx(x, ttl, W - M, 178, fitF(x, ttl, W - 340, 700, 92, 'd'), '#FFFEFA'); tx(x, R.brT ? R.brT + ' في منصة أسرة الجنيدلي' : 'في منصة أسرة الجنيدلي', W - M, 232, FNT(500, 27), '#D6E4DF');
      let y = 270, mm = 0; if (numCards(x, R, 56, y, W - 112, 162, .8)) y += 162;
      if (showRank) { if (momRow(x, R, 56, y + 8, W - 112, 72, .8)) { mm = 1; y += 80; } y += mm ? 46 : 70; } else { if (momRow(x, R, 56, y + 14, W - 112, 80, .8)) y += 94; y += 70; }
      if (showRank) { const ALL = RP.by === 'all'; head2(x, 'ترتيب الفروع', ALL ? 'التفعيل · الزيارات · التفاعل' : RP.fair ? BYT[RP.by] + ' داخل الفرع' : BYT[RP.by], 56, y, W - 112, .8); y += 10; if (ALL) y += board(x, R.B, 56, y + 6, W - 112, .72, H - 160 - 24 - y - 6) + 30; else { const ps = mm ? .64 : .72; y += podium(x, R.B, mm ? 250 : 200, y, W - (mm ? 500 : 400), ps); const h = rankRows(x, R.B, 56, y + 6, W - 112, ps); y += h + 40; } }
      else if (RP.vis && R.series.length > 1) { head2(x, 'نبض الزيارات', R.W.days > 92 ? 'شهرياً' : 'يومياً', 56, y, W - 112, .8); chart(x, R.series, 56, y + 60, W - 112, 260); }
      footer(x, img, W, H - 160, 160, .8);
    }
    return c;
  }
  // ملاحظات معاينة التقرير (للمشرف فقط، ما تدخل الصورة المصدّرة)
  function rpNotes() {
    const W = rpWin(), t0 = W.start.getTime() - 3 * 3600e3, now = Date.now(), N = [], dt = t => { try { return new Date(t).toLocaleDateString('ar-SA-u-ca-gregory', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };
    const ldF = PN.d && PN.d.ldFrom || 0, LS = MOM.ls, D = (STS.d && STS.d.daily) || [];
    if (t0 < now - 30 * 864e5 && (!ldF || t0 < ldF) && !RP.br) N.push(['w', 'التنبيهات قبل بداية العدّاد الدائم', 'عدّاد التنبيهات المرسلة الدائم ' + (ldF ? 'بدأ في ' + esc(dt(ldF)) : 'يبدأ بعد هذا التحديث') + '، وما قبله لم يُحفظ إلا ٣٠ يومًا، فرقم «تنبيهاً أرسل» لهذه الفترة قد يكون ناقصًا.']);
    { const vd = (STS.d && STS.d.vd) || {}, ks = Object.keys(vd).map(Number), td = (STS.d && STS.d.today) | 0, oldest = td - (W.z - 1);
      if (D.length && W.z > D.length && (!ks.length || oldest < Math.min.apply(null, ks))) N.push(['w', 'الفترة أبعد من بداية الأرشيف', 'أرشيف الزيارات اليومي الدائم بدأ قريبًا، فجزء من هذه الفترة قبل بدايته لا يظهر في أرقام الزيارات.']); }
    if (STS.d && !(STS.d.dev > 0)) N.push(['w', 'سجل الأجهزة رجع فارغاً', 'الخادم ما أرجع أي جهاز، فأرقام الزيارات والتفعيل غير موثوقة. لا تشارك هذا التقرير وأعد المحاولة.']);
    if (MOM.lsErr) N.push(['w', 'تعذّر تحميل عدّادات الإضافات واللحظات', 'أرقام الأسماء المضافة واللحظات قد تكون غير دقيقة. أعد فتح المعاينة بعد قليل.']);
    if (!RP.br && !MOM.vh) N.push(['w', 'تعذّر تحميل سجل المشاهدات', 'رقم مشاهدات اللحظات قد يكون ناقصًا. أعد فتح المعاينة بعد قليل.']);
    const lsT = LS ? LS.since : 0, oldest = (S.log || []).length >= 200 ? Date.parse((S.log[S.log.length - 1] || {}).at) || 0 : 0;
    if (oldest && oldest > t0 && (!lsT || lsT > t0)) N.push(['w', 'سجل العمليات لا يغطي كل الفترة', 'الأسماء المضافة واللحظات المنشورة قبل ' + esc(dt(Math.min(oldest, lsT || oldest))) + ' محسوبة من آخر ٢٠٠ عملية فقط، وقد تكون ناقصة.']);
    N.push(['i', 'أرقام لحظية', 'عدد من فعّلوا التنبيهات وأجهزتهم يُحسب بوضعه الحالي، وأسماء الفروع ونسبها بوضع الشجرة الحالي.']);
    return N.map(([k, t, b]) => `<div class="rpn rpn-${k}"><i aria-hidden="true">${k === 'w' ? '!' : 'i'}</i><div><b>${t}</b>${b}</div></div>`).join('');
  }
  async function rpPreview() {
    rpKeep(); if (!STS.d) await stLoad(true); if (!STS.d) { await new Promise(r => setTimeout(r, 1500)); await stLoad(true); }   // محاولة ثانية تلقائية
    if (!STS.d) { toast(STS.err || 'ما قدرت أجيب الإحصائيات'); toast('ما أعرض التقرير بأرقام ناقصة. أعد المحاولة بعد قليل'); return; }   // v76: الفشل ما يصير أصفاراً
    MOM.lsErr = false; try { await momVcLoad(true); } catch (e) { } try { MOM.vh = await momVhLoad(); } catch (e) { try { await new Promise(r => setTimeout(r, 1200)); MOM.vh = await momVhLoad(); } catch (e2) { MOM.vh = null; } } try { const x = await JNDCloud.momGet('lstat'); MOM.ls = null; if (x && typeof x.v === 'string') { const j = JSON.parse(x.v); if (j && j.d) MOM.ls = { since: j.since || 0, d: j.d }; } } catch (e) { MOM.ls = null; MOM.lsErr = true; }
    let c; try { c = await rpDraw(); } catch (e) { toast('ما تجهّز التقرير، جرّب مرة ثانية'); return; }
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png')); if (!blob) { toast('ما تجهّز التقرير، جرّب مرة ثانية'); return; }
    const u = URL.createObjectURL(blob), name = 'تقرير-أسرة-الجنيدلي-' + ymd(new Date()) + '.png', ret = document.activeElement;
    const old = $('#rp-sh'); if (old) old.remove();
    const d = document.createElement('div'); d.className = 'sh'; d.id = 'rp-sh'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'rp-h');
    d.innerHTML = `<div class="sh-c"><div class="sh-grip"></div><div class="sh-h"><h3 id="rp-h">معاينة التقرير</h3><button type="button" class="sh-x" data-x aria-label="إغلاق">${sv('xmark')}</button></div>
      <div class="rpns">${rpNotes()}</div>
      <img class="v62pv${RP.fmt === 'story' ? ' stq' : ''}" src="${u}" alt="معاينة صورة التقرير">
      <p class="v62note">${sv('lock')}<span>الصورة فيها أرقام مجمّعة وأسماء فروع فقط، بلا أسماء أفراد وبلا رابط، واللحظات أعداد فقط.</span></p>
      <div class="adrow2"><button type="button" class="abtn gold" data-sh="share">${sv('share')}شارك الصورة</button><button type="button" class="abtn line" data-sh="dl">${sv('down')}نزّلها</button></div></div>`;
    const close = () => { d.remove(); URL.revokeObjectURL(u); document.removeEventListener('keydown', kd, true); if (!$('.sh')) document.body.classList.remove('sh-open'); try { ret && ret.isConnected && ret.focus({ preventScroll: true }); } catch (e) { } };
    const kd = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
    const dl = () => { const a = document.createElement('a'); a.href = u; a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); toast('نزلت الصورة'); };
    d.onclick = async e => { if (e.target === d || e.target.closest('[data-x]')) { close(); return; } const b = e.target.closest('[data-sh]'); if (!b) return;
      if (b.dataset.sh === 'dl') { dl(); return; }
      const f = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (x) { if (x && x.name !== 'AbortError') dl(); } } else dl(); };
    document.body.appendChild(d); document.body.classList.add('sh-open'); document.addEventListener('keydown', kd, true);
    setTimeout(() => { const b = $('[data-sh="share"]', d); try { b && b.focus({ preventScroll: true }); } catch (e) { } }, 30);
  }
  // v62d: مولّد QR صغير داخلي (بايت، تصحيح M، الإصدارات ١–٦) بلا مكتبات. يرجع مصفوفة 0/1
  function qrM(s, fm) {
    const d = [...new TextEncoder().encode(s)], T = [[16, 10, 1], [28, 16, 1], [44, 26, 1], [64, 18, 2], [86, 24, 2], [108, 16, 4]];
    let v = 0; while (v < 6 && T[v][0] * 8 < 12 + d.length * 8) v++; if (v > 5) return null;
    const [dc, ec, nb] = T[v]; v++; const N = 17 + 4 * v, bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
    put(4, 4); put(d.length, 8); d.forEach(b => put(b, 8)); put(0, Math.min(4, dc * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = b << 1 | bits[i + j]; data.push(b); }
    for (let p = 0xEC; data.length < dc; p ^= 0xEC ^ 0x11) data.push(p);
    const EX = [], LG = []; for (let i = 0, x = 1; i < 255; i++) { EX[i] = x; LG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EX[i] = EX[i - 255];
    const mul = (a, b) => a && b ? EX[LG[a] + LG[b]] : 0;
    let g = [1]; for (let i = 0; i < ec; i++) { const n = new Array(g.length + 1).fill(0); g.forEach((c, j) => { n[j] ^= c; n[j + 1] ^= mul(c, EX[i]); }); g = n; }
    const rs = bk => { const r = new Array(ec).fill(0); bk.forEach(b => { const f = b ^ r.shift(); r.push(0); for (let i = 0; i < ec; i++) r[i] ^= mul(g[i + 1], f); }); return r; };
    const bl = dc / nb, B = []; for (let i = 0; i < nb; i++) B.push(data.slice(i * bl, (i + 1) * bl)); const E = B.map(rs), cw = [];
    for (let i = 0; i < bl; i++) B.forEach(b => cw.push(b[i])); for (let i = 0; i < ec; i++) E.forEach(e => cw.push(e[i]));
    const M = [...Array(N)].map(() => new Array(N).fill(0)), F = [...Array(N)].map(() => new Array(N).fill(false)), set = (r, c, x) => { M[r][c] = x ? 1 : 0; F[r][c] = true; };
    [[0, 0], [N - 7, 0], [0, N - 7]].forEach(([r0, c0]) => { for (let a = -1; a <= 7; a++) for (let b = -1; b <= 7; b++) { const r = r0 + a, c = c0 + b; if (r < 0 || c < 0 || r >= N || c >= N) continue; const k = Math.max(Math.abs(a - 3), Math.abs(b - 3)); set(r, c, k !== 2 && k !== 4); } });
    for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    if (v >= 2) { const p = N - 7; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) set(p + a, p + b, Math.max(Math.abs(a), Math.abs(b)) !== 1); }
    for (let i = 0; i <= 8; i++) { F[8][i] = F[i][8] = true; } for (let i = 0; i < 8; i++) { F[8][N - 1 - i] = F[N - 1 - i][8] = true; } set(N - 8, 8, 1);
    let k = 0; const tot = cw.length * 8;
    for (let rt = N - 1; rt >= 1; rt -= 2) { if (rt === 6) rt = 5; const up = ((rt + 1) & 2) === 0; for (let vt = 0; vt < N; vt++) for (let j = 0; j < 2; j++) { const c = rt - j, r = up ? N - 1 - vt : vt; if (!F[r][c] && k < tot) { M[r][c] = (cw[k >>> 3] >>> (7 - (k & 7))) & 1; k++; } } }
    const MK = [(r, c) => (r + c) % 2 === 0, r => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => r * c % 2 + r * c % 3 === 0, (r, c) => (r * c % 2 + r * c % 3) % 2 === 0, (r, c) => ((r + c) % 2 + r * c % 3) % 2 === 0];
    const build = m => { const A = M.map(r => r.slice()); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!F[r][c] && MK[m](r, c)) A[r][c] ^= 1;
      let rem = m; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537); const fb = ((m << 10) | rem) ^ 0x5412, bt = i => (fb >>> i) & 1;
      for (let i = 0; i < 6; i++) A[i][8] = bt(i); A[7][8] = bt(6); A[8][8] = bt(7); A[8][7] = bt(8); for (let i = 9; i < 15; i++) A[8][14 - i] = bt(i);
      for (let i = 0; i < 8; i++) A[8][N - 1 - i] = bt(i); for (let i = 8; i < 15; i++) A[N - 15 + i][8] = bt(i); A[N - 8][8] = 1; return A; };
    const pen = A => { let p = 0, dk = 0; const ln = get => { let s = 0, run = 1, str = '' + get(0); for (let i = 1; i < N; i++) { str += get(i); if (get(i) === get(i - 1)) run++; else { if (run >= 5) s += run - 2; run = 1; } } if (run >= 5) s += run - 2;
        const q = '0000' + str + '0000'; for (let i = 0; i + 11 <= q.length; i++) { const w = q.substr(i, 11); if (w === '10111010000' || w === '00001011101') s += 40; } return s; };
      for (let i = 0; i < N; i++) { p += ln(j => A[i][j]) + ln(j => A[j][i]); for (let j = 0; j < N; j++) { dk += A[i][j]; if (i < N - 1 && j < N - 1 && A[i][j] === A[i + 1][j] && A[i][j] === A[i][j + 1] && A[i][j] === A[i + 1][j + 1]) p += 3; } }
      return p + Math.floor(Math.abs(dk * 20 - N * N * 10) / (N * N)) * 10; };
    if (fm != null) return build(fm);
    let best = null, bp = 1e9; for (let m = 0; m < 8; m++) { const A = build(m), p = pen(A); if (p < bp) { bp = p; best = A; } } return best;
  }
  /* ══════════ v62d: تقارير النشر (design/v82) ══════════
     تقرير فرع (صفحة التقرير + «ننتظرهم معنا» اختيارية) وتقرير عام للأسرة (قصة + مربع). كل نص في HTML يمر على esc()، والرسم على canvas بلا رابط إلا رمز QR في التقرير العام */
  const NP_URL = 'https://aljunaidli.netlify.app';
  const NPR = { t: 'br', br: '', pid: '', names: false, det: false, top: false, topN: 5, per: 'all', pk: 0, busy: false };
  try { const s0 = JSON.parse(sessionStorage.getItem('jnd-np') || '{}'); if (s0.t === 'br' || s0.t === 'fam' || s0.t === 'pr') NPR.t = s0.t; if (typeof s0.pid === 'string') NPR.pid = s0.pid; if (typeof s0.br === 'string') NPR.br = s0.br; NPR.names = s0.names === true; NPR.det = s0.det === true; NPR.top = s0.top === true; if ([3, 5, 10].includes(+s0.topN)) NPR.topN = +s0.topN; if (['all', 'w', 'm', 'y'].includes(s0.per)) NPR.per = s0.per; if (+s0.pk >= 0 && +s0.pk < 13) NPR.pk = +s0.pk | 0; } catch (e) { }
  const npSave = () => { try { sessionStorage.setItem('jnd-np', JSON.stringify({ t: NPR.t, br: NPR.br, pid: NPR.pid, names: NPR.names, det: NPR.det, top: NPR.top, topN: NPR.topN, per: NPR.per, pk: NPR.pk })); } catch (e) { } };
  const IN = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const npPc = (v, n) => n ? Math.round(v * 100 / n) : 0;
  const npCnt = (n, w) => n === 1 ? w[0] : n === 2 ? w[1] : IN(n) + ' ' + (n <= 10 ? w[2] : w[3]);
  const NPF = ['فرد واحد', 'فردان', 'أفراد', 'فرداً'];
  const HMF = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  function npHij() { try { const p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Asia/Riyadh' }).formatToParts(new Date()), g = t => parseInt((p.find(x => x.type === t) || {}).value, 10);
    const d = g('day'), m = g('month'), y = g('year'); return m >= 1 && m <= 12 && y > 1400 ? { m: (d ? IN(d) + ' ' : '') + HMF[m - 1], y: IN(y) + 'هـ' } : null; } catch (e) { return null; } }
  const NPORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
  const NPCW = { 2: 'الفرعان', 3: 'الفروع الثلاثة', 4: 'الفروع الأربعة', 5: 'الفروع الخمسة', 6: 'الفروع الستة', 7: 'الفروع السبعة', 8: 'الفروع الثمانية', 9: 'الفروع التسعة', 10: 'الفروع العشرة' };
  // الأرقام: لكل فرع أفراده الأحياء في الشجرة، ومن فعّل/ثبّت/فعّل التنبيهات من /admin/stats. الترتيب بنسبة التفعيل داخل الفرع
  function npData() {
    const P = spPeople(), all = MEM(), wk = Date.now() - 7 * 864e5;
    const B = brList().map(o => { const M = all.filter(n => brOf(n) === o.b); let a = 0, s = 0, u = 0, f = 0; const off = [];
      M.forEach(n => { const p = P.get(String(n.id)); if (p) { a++; if (p.sa) s++; if (p.pu) u++; if (p.f >= wk) f++; } else off.push(n); });
      return { id: String(o.b.id), t: o.t, nm: o.t.replace(/^فرع /, ''), n: M.length, a, s, u, f, off, M, b: o.b }; }).filter(o => o.n > 0);
    B.sort((x, y) => npPc(y.a, y.n) - npPc(x.a, x.n) || y.n - x.n); B.forEach((o, i) => { o.rk = i + 1; });
    const T = B.reduce((t, o) => ({ n: t.n + o.n, a: t.a + o.a, s: t.s + o.s, u: t.u + o.u }), { n: 0, a: 0, s: 0, u: 0 });
    return { B, T };
  }
  const NPV = { doc: '<path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h5"/>', lock: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
    bars: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', down: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16v.5"/>', send: '<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>' };
  const nvi = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${NPV[k] || ''}</svg>`;
  // v68: تقرير شخص وذريته: نفس شكل الفرع، لكن المجموعة = الشخص + كل نسله (الأحياء)
  const npNorm = t => String(t || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
  function npSub(pid, bare) {
    const root = pid && S.byId[pid]; if (!root) return null; const P = spPeople(), wk = Date.now() - 7 * 864e5, set = new Set(), M = [], grp = new Map(); let gen = 1;
    MEM().forEach(n => { let d = 0, k = null; for (let x = n; x; x = x.parent) { if (x === root) { set.add(String(n.id)); M.push(n); gen = Math.max(gen, d + 1); if (k) { if (!grp.has(k)) grp.set(k, []); grp.get(k).push(n); } break; } k = x; d++; } });
    if (!M.length) return null; let a = 0, s = 0, u = 0, f = 0; const off = [];
    M.forEach(n => { const p = P.get(String(n.id)); if (p) { a++; if (p.sa) s++; if (p.pu) u++; if (p.f >= wk) f++; } else off.push(n); });
    const sons = [...grp.entries()].map(([k, L]) => ({ n: k, tot: L.length, a: L.filter(m => P.has(String(m.id))).length })).sort((x, y) => y.tot - x.tot);
    const nm = chain(root).filter(o => o.name && o.depth > 0).slice(0, 3).map(o => o.name).join(' بن ');
    const c = { id: 'pr' + root.id, pr: 1, root, set, t: 'ذرية ' + nm, nm, n: M.length, a, s, u, f, off, M, sons, gen, rk: 0, rn: 0, brt: '' };
    // مركزهم = ترتيب فرعهم المرجعي بين الفروع (نفس ترتيب تقرير الفرع، بنسبة التفعيل)
    if (!bare) { const bn = brOf(root), B = npData().B, bo = bn && B.find(o => o.id === String(bn.id)); if (bo) { c.brt = bo.t; c.rk = bo.rk; c.rn = B.length; } }
    return c;
  }
  function npFind(q) {
    const tk = npNorm(q).split(' ').filter(w => w && w !== 'بن' && w !== 'ابن' && w !== 'بنت'); if (!tk.length) return [];
    const R = S.all.filter(n => !n.pending && n.depth > 0 && n.parent).filter(n => { const h = npNorm(chain(n).slice(0, 4).map(o => o.name).join(' ')); return tk.every(w => h.includes(w)); }).sort((x, y) => x.depth - y.depth).slice(0, 40);
    return R.map(n => [n, (npSub(String(n.id)) || { n: 0 }).n]).filter(r => r[1] > 0).slice(0, 8);
  }
  function npPrUi(c) {
    const cnt = k => npCnt(k, ['فرد واحد', 'فردان', 'أفراد', 'فرداً']);
    return `<label class="v82sel"><span class="vh">ابحث عن الشخص</span><input type="search" id="np-q" class="v82in" autocomplete="off" placeholder="اكتب اسمه واسم أبيه وجده" aria-label="ابحث عن الشخص"></label><div id="np-res" class="v82res" aria-live="polite"></div>
      ${c ? `<div class="v82pk"><span class="v82ic">${nvi('doc')}</span><span><b>${esc(c.t)}</b><small>${cnt(c.n)} · ${npCnt(c.gen, ['جيل واحد', 'جيلان', 'أجيال', 'جيلاً'])}${c.sons.length ? ' · ' + npCnt(c.sons.length, ['بيت واحد', 'بيتان', 'بيوت', 'بيتاً']) : ''}</small></span></div>
      <label class="v82tg"><span class="v82ic">${nvi('lock')}</span><span><b>إضافة صفحة الأسماء</b><small>صفحة ثانية: «ننتظرهم معنا»</small></span><input type="checkbox" role="switch" id="np-names"${NPR.names ? ' checked' : ''}><i aria-hidden="true"></i></label><label class="v82tg"><span class="v82ic">${nvi('eye')}</span><span><b>الأفراد بالتفصيل (بالأسماء)</b><small>كل فرد باسمه وحالته: فعّل، ثبّت، تنبيهات</small></span><input type="checkbox" role="switch" id="np-det"${NPR.det ? ' checked' : ''}><i aria-hidden="true"></i></label>` : '<p class="v82sub">اكتب اسم الشخص (ومعه اسم أبيه أو جده إذا تشابهت الأسماء) واختره من القائمة، يطلع لك تقرير له ولأبنائه وأحفاده كلهم.</p>'}`;
  }
  function npSons(c0, img) {
    const W = 1080, H = 1920, [c, x] = npCan(W, H), X = 64, CW = W - 128, L = c0.sons.slice(0, 10), more = c0.sons.length - L.length;
    ncover(x, img, W, 500, 'تقرير ' + c0.t, 'بيوت ', c0.pr ? 'أبنائه' : 'الفرع', c0.pr ? 'نسبة التفعيل في كل بيت من ذريته' : 'نسبة التفعيل في كل بيت من بيوت الفرع');
    nsec(x, 'من ' + c0.t, npCnt(c0.sons.length, ['بيت واحد', 'بيتان', 'بيوت', 'بيتاً']), X, 552, CW, 40);
    const y0 = 620, RH = Math.min(130, Math.floor((H - 200 - y0 - 40 - (more > 0 ? 50 : 0)) / L.length));
    L.forEach((o, i) => { const y = y0 + i * RH, h = RH - 14, p = npPc(o.a, o.tot), nm = 'بيت ' + o.n.name, rx = X + CW - 32;
      ncard(x, X, y, CW, h, 22, i % 2 ? '#fff' : '#FBF7EE', 1);
      tx(x, nm, rx, y + 33, fitF(x, nm, CW - 300, 700, 32, 'd'), NC.deep);
      tx(x, IN(o.a) + ' من ' + IN(o.tot) + ' فعّلوا', rx, y + 67, FNT(400, 21), NC.mut);
      tx(x, IN(p) + '٪', X + 32, y + 52, FNT(700, 40), NC.deep, 'left');
      const bx = X + 32, bw = CW - 64, by = y + h - 12; rr(x, NC.track, bx, by, bw, 8, 4);
      if (p > 0) { const fw = Math.max(10, bw * Math.min(p, 100) / 100), [c1, c2] = npBarC(p), g = x.createLinearGradient(bx + bw, 0, bx + bw - fw, 0); g.addColorStop(0, c1); g.addColorStop(1, c2); rr(x, g, bx + bw - fw, by, fw, 8, 4); } });
    if (more > 0) tx(x, 'و ' + npCnt(more, ['بيت آخر', 'بيتان آخران', 'بيوت أخرى', 'بيتاً آخر']), W / 2, y0 + L.length * RH + 24, FNT(600, 24), NC.mut, 'center');
    nend(x, img, W, H - 200); return c;
  }
  // الأكثر تفاعلاً: كل قلب لحظة/خبر وكل رد حضور وكل تبريك = تفاعل. مع الفرع: أفراده بس
  // v68: اسم رباعي بصيغة صحيحة للمرأة: «بنت» بدل «بن»
  const npQuad = n => { const ch = chain(n).slice(0, 4).map(dispName); if (!ch.length) return ''; const r = ch.slice(1).join(' بن '); return (ch[0] + (r ? (n.gender === 'female' ? ' بنت ' : ' بن ') + r : '')).replace(/ بن(ت)? آل جنيدلي/, ' آل جنيدلي'); };
  // v68: فترة التفاعل: أسبوع / شهر هجري / سنة هجرية، تُحسب بالتاريخ الفعلي (القلوب والردود على الأخبار بوقتها، وحضور المناسبة بتاريخ المناسبة)
  const NPW_MS = (n) => n * 864e5 - 3 * 3600e3;
  const npDayT = dn => { try { const [, m, d] = hjp(dn); return IN(d) + ' ' + HJM[m - 1]; } catch (e) { return ''; } };
  function npWinMs() {
    const per = NPR.per; if (per === 'all') return null; const pk = NPR.pk | 0, tday = Math.floor((Date.now() + 3 * 3600e3) / 864e5);
    try {
      if (per === 'w') { const b = tday - pk * 7, a = b - 6; return { a: NPW_MS(a), b: NPW_MS(b + 1) - 1, vk: -1, label: pk ? npDayT(a) + ' – ' + npDayT(b) : 'آخر ٧ أيام' }; }
      const [hy, hm] = hjp(tday);
      if (per === 'm') { const et = hy * 12 + hm - 1 - pk, sd = hjStart(tday, et), ed = pk === 0 ? tday : hjStart(tday, et + 1) - 1; return { a: NPW_MS(sd), b: NPW_MS(ed + 1) - 1, vk: pk === 0 ? 0 : -1, label: HJM[et % 12] + ' ' + HAI(Math.floor(et / 12)) + 'هـ' }; }
      const y0 = hy - pk, sd = hjStart(tday, y0 * 12), ed = pk === 0 ? tday : hjStart(tday, (y0 + 1) * 12) - 1; return { a: NPW_MS(sd), b: NPW_MS(ed + 1) - 1, vk: pk === 0 ? 2 : -1, label: 'سنة ' + HAI(y0) + 'هـ' };
    } catch (e) { return null; }
  }
  function npPkOpts() {
    const per = NPR.per, tday = Math.floor((Date.now() + 3 * 3600e3) / 864e5);
    if (per === 'w') return [...Array(8)].map((_, i) => [i, i ? npDayT(tday - i * 7 - 6) + ' – ' + npDayT(tday - i * 7) : 'آخر ٧ أيام']);
    if (per === 'm') return hjMonths();
    if (per === 'y') { const hy = hjp(tday)[0]; return [0, 1, 2].map(i => [i, 'سنة ' + HAI(hy - i) + 'هـ' + (i ? '' : ' (حتى الآن)')]); }
    return [];
  }
  function npTopList(c0, N) {
    const R = window.JNDRx && window.JNDRx.RX; if (!R || !R.ok || !R.p) return null; const cnt = {}, W = npWinMs(), inW = t => !W || (+t >= W.a && +t <= W.b), evD = {};
    (S.events || []).forEach(e => { try { const id = window.JNDRx.id(e.id); if (id && e.date) evD[id] = Date.parse(String(e.date).slice(0, 10) + 'T12:00:00+03:00'); } catch (x) { } });
    Object.keys(R.p).forEach(k => { const a = k.split('__'); if (a.length === 3 && /^pn?[0-9]{1,20}$/.test(a[2]) && (a[0] === 'h' || a[0] === 'r')) { if (a[0] === 'h' ? !inW(R.p[k]) : (W && !(a[1] in evD && inW(evD[a[1]])))) return; cnt[a[2]] = (cnt[a[2]] || 0) + 1; } });
    Object.values(R.n || {}).forEach(m => Object.keys(m || {}).forEach(w => { if (/^pn?[0-9]{1,20}$/.test(w) && inW(m[w])) cnt[w] = (cnt[w] || 0) + 1; }));
    // الدخول للمنصة: أيام دخل فيها آخر 30 يوم (من نبضة الجهاز)، تُحسب مع التفاعل
    const vis = {}; ((STS.d && STS.d.people) || []).forEach(o => { const vk = W ? W.vk : 0, dN2 = t => Math.floor((t + 3 * 3600e3) / 864e5), nw = dN2(Date.now()), bc = o && W ? bmC(o.b, nw - dN2(W.b), nw - dN2(W.a) + 1) : -1, dv = bc >= 0 ? bc : (o && o.v && vk >= 0 ? o.v[vk] : 0); if (o && o.p != null && dv > 0) vis['p' + o.p] = dv; });
    Object.keys(vis).forEach(w => { if (cnt[w] == null) cnt[w] = 0; });
    return Object.entries(cnt).map(([w, c]) => [S.byId[w.slice(1)], c + (vis[w] || 0), vis[w] || 0, c]).filter(([n]) => n && (!c0 || (c0.set ? c0.set.has(String(n.id)) : brOf(n) && String(brOf(n).id) === String(c0.id)))).sort((a, b) => b[1] - a[1] || String(a[0].name).localeCompare(String(b[0].name), 'ar')).slice(0, N);
  }
  function npTop(c0, L, img) {
    const W = 1080, H = 1920, [c, x] = npCan(W, H), X = 64, CW = W - 128, mx = L[0][1];
    ncover(x, img, W, 500, 'تقرير ' + (c0 ? c0.t : 'الأسرة'), 'أبرز ', 'المتفاعلين', (npWinMs() ? 'التفاعل: ' + npWinMs().label : 'شكراً لمن يدخل ويتابع ويشاركنا فرحه'));
    nsec(x, c0 ? 'من ' + c0.t : 'من أسرة الجنيدلي', npCnt(L.length, ['اسم واحد', 'اسمان', 'أسماء', 'اسماً']), X, 552, CW, 40);
    const two = (s, mw, wt, sz) => { x.font = FNT(wt, sz, 'd'); if (x.measureText(s).width <= mw) return [s]; const w = s.split(' '); let k = Math.ceil(w.length / 2), best = [w.slice(0, k).join(' '), w.slice(k).join(' ')]; return best; };
    // منصة التتويج: الأول بالوسط وأعلى، والثاني على اليمين، والثالث على اليسار
    const base = 1090, PD = [[W / 2, 300, RKC[0]], [W / 2 + 318, 220, RKC[1]], [W / 2 - 318, 160, RKC[2]]];   // v71: كل المنصة بتدرّج التيل نفسه (كان الأول ذهبياً)
    x.save(); x.strokeStyle = 'rgba(201,164,92,.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X, base + 14); x.lineTo(X + CW, base + 14); x.stroke(); x.restore();
    L.slice(0, 3).forEach((it, i) => { const [cx, h, g] = PD[i], T = base - h, bw = 296, n = it[0], nm = npQuad(n), ls = two(nm, bw - 8, 700, 34);
      const gr = x.createLinearGradient(0, T, 0, base); gr.addColorStop(0, g[0]); gr.addColorStop(1, g[1]); rr(x, gr, cx - bw / 2, T, bw, h, 26);
      x.save(); x.globalAlpha = .12; x.fillStyle = '#fff'; rr(x, null, cx - bw / 2, T, bw, 10, 26); x.fill(); x.restore();
      x.beginPath(); x.arc(cx, T, 46, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 6; x.strokeStyle = i === 0 ? NC.gold : NC.teal3; x.stroke();
      tx(x, IN(i + 1), cx, T + 16, FNT(700, 46, 'd'), i === 0 ? NC.brn : NC.deep, 'center');
      ls.forEach((l, j) => tx(x, l, cx, T - 70 - (ls.length - 1 - j) * 40, fitF(x, l, bw, 700, 34, 'd'), NC.deep, 'center'));
      tx(x, ['المركز الأول', 'المركز الثاني', 'المركز الثالث'][i], cx, T + 96, FNT(700, 26), '#fff', 'center'); });
    // باقي الأسماء: قائمة مرتبة
    const rest = L.slice(3), y0 = 1150, RH = rest.length ? Math.min(104, Math.floor((H - 200 - y0 - 24) / rest.length)) : 0;
    rest.forEach((it, k) => { const y = y0 + k * RH, i = k + 3, h = RH - 12, cy = y + h / 2; ncard(x, X, y, CW, h, 22, k % 2 ? '#fff' : '#FBF7EE', 1);
      const nx = X + CW - 44; x.beginPath(); x.arc(nx, cy, 24, 0, 7); x.fillStyle = '#F1E4C6'; x.fill(); tx(x, IN(i + 1), nx, cy + 9, FNT(700, 24), NC.brn, 'center');
      const nm = quad(it[0]), tr = nx - 24 - 20; tx(x, nm, tr, cy + 3, fitF(x, nm, CW - 440, 700, 32, 'd'), NC.deep);
      tx(x, 'المركز ' + IN(i + 1), X + 32, cy + 8, FNT(600, 22), '#8E7038', 'left'); });
    nend(x, img, W, H - 200); return c;
  }
  function npBody() {
    const lead = '<p class="v82lead">تقارير جاهزة لنشر المنصة: لكل فرع، أو لأي شخص وذريته، أو عام لقروب الأسرة. تطلع ملف PDF واحد برابط المنصة.</p>';
    if (!STS.d) return lead + (STS.err ? `<p class="hl-msg">${sv('alert')}${esc(STS.err)} <button type="button" class="hl-retry" data-np="re">جرّب مرة ثانية</button></p>` : '<p class="hl-msg hl-ld"><i></i>نجيب الأرقام…</p>');
    const { B } = npData(); if (!B.length) return lead + '<p class="ad-empty">ما فيه فروع في الشجرة للحين</p>';
    if (!B.find(o => o.id === NPR.br)) NPR.br = B.slice().sort((x, y) => y.n - x.n)[0].id;
    const cur = B.find(o => o.id === NPR.br), br = NPR.t === 'br', pr = NPR.t === 'pr', curP = pr ? npSub(NPR.pid) : null, pOff = pr && !curP;
    const seg = `<div class="v82seg" role="group" aria-label="نوع التقرير">${[['br', 'تقرير فرع'], ['pr', 'شخص وذريته'], ['fam', 'عام للأسرة']].map(([v, t]) => `<button type="button" data-np="t" data-v="${v}" aria-pressed="${NPR.t === v}">${t}</button>`).join('')}</div>`;
    const sel = pr ? npPrUi(curP) : br ? `<label class="v82sel"><span class="vh">الفرع</span><select id="np-br" aria-label="اختر الفرع">${B.slice().sort((x, y) => y.n - x.n).map(o => `<option value="${esc(o.id)}"${o.id === NPR.br ? ' selected' : ''}>${esc(o.t)} (${IN(o.n)} ${o.n <= 10 && o.n > 2 ? 'أفراد' : 'فرداً'})</option>`).join('')}</select>${FCHV}</label>
      <label class="v82tg"><span class="v82ic">${nvi('lock')}</span><span><b>إضافة صفحة الأسماء</b><small>صفحة ثانية: «ننتظرهم معنا»</small></span><input type="checkbox" role="switch" id="np-names"${NPR.names ? ' checked' : ''}><i aria-hidden="true"></i></label><label class="v82tg"><span class="v82ic">${nvi('eye')}</span><span><b>الأفراد بالتفصيل (بالأسماء)</b><small>كل فرد باسمه وحالته: فعّل، ثبّت، تنبيهات</small></span><input type="checkbox" role="switch" id="np-det"${NPR.det ? ' checked' : ''}><i aria-hidden="true"></i></label>
      <button type="button" class="v82xls" data-np="xl"${cur.off.length ? '' : ' disabled'}>${nvi('down')}<span>${cur.off.length ? `تنزيل أسماء من لم يفعّل (إكسل)، ${IN(cur.off.length)} ${cur.off.length <= 10 && cur.off.length > 2 ? 'أسماء' : 'اسماً'}` : 'كل أفراد الفرع فعّلوا المنصة'}</span></button>`
      : `<p class="v82sub">صورتان: قصة ومربع، فيهما ترتيب الفروع ورمز QR للمنصة.</p><button type="button" class="v82xls" data-np="xl">${nvi('down')}<span>تنزيل جدول الفروع (إكسل)</span></button>`;
    const row = o => `<tr${br && o.id === NPR.br ? ' class="hl"' : ''}><td><b>${IN(o.rk)}</b> ${esc(o.nm)}<small>${IN(o.n)} ${o.n <= 10 && o.n > 2 ? 'أفراد' : 'فرداً'}</small></td>${[o.a, o.s, o.u].map(v => `<td>${IN(npPc(v, o.n))}٪<small>${IN(v)}</small></td>`).join('')}</tr>`;
    // v68: صفحة «أبرز المتفاعلين»: أسماء الأكثر تفاعلاً (قلوب وحضور وتبريك) حسب العدد اللي تحدده. للفرع: من الفرع بس. إذا التفاعل ضعيف تطلع الأسماء الموجودة بس
    const tl = pOff ? null : npTopList(pr ? curP : br ? cur : null, NPR.topN), tcnt = tl ? tl.length : 0;
    const topCard = `<div class="v82cd"><label class="v82tg"><span class="v82ic">${nvi('bars')}</span><span><b>أبرز المتفاعلين</b><small>${NPR.top ? (tl ? (tcnt ? 'صفحة فيها ' + npCnt(tcnt, ['اسم واحد', 'اسمان', 'أسماء', 'اسماً']) + ' من أكثر الناس دخولاً وتفاعلاً' : 'ما فيه تفاعل للحين، فما راح تنضاف الصفحة') : 'التفاعل مطفأ أو ما انحمّل للحين') : 'صفحة بأسماء الأكثر تفاعلاً مع المنصة'}</small></span><input type="checkbox" role="switch" id="np-top"${NPR.top ? ' checked' : ''}><i aria-hidden="true"></i></label>
      ${NPR.top ? `<label class="v82sel"><span class="vh">كم اسم</span><select id="np-topn" aria-label="عدد الأسماء">${[3, 5, 10].map(v => `<option value="${v}"${v === NPR.topN ? ' selected' : ''}>أعلى ${IN(v)}</option>`).join('')}</select></label>
        <div class="v82pr"><p class="v62lb">فترة التفاعل</p>${segB('npper', [['all', 'الكل'], ['w', 'الأسبوع'], ['m', 'الشهر'], ['y', 'السنة']], NPR.per, 'فترة التفاعل').replace(/data-st=/g, 'data-npp=')}
        ${NPR.per !== 'all' ? `<label class="v62br"><span>${NPR.per === 'w' ? 'الأسبوع' : NPR.per === 'm' ? 'الشهر' : 'السنة'}</span><select id="np-pk" aria-label="اختر الفترة">${npPkOpts().map(([v, t]) => `<option value="${v}"${v === NPR.pk ? ' selected' : ''}>${t}</option>`).join('')}</select></label><p class="v62sub2">${esc((npWinMs() || {}).label || '')}${npWinMs() && npWinMs().vk < 0 ? ' · القلوب والردود تُحسب كاملة، والدخول ما يُحسب لفترة سابقة' : ''}</p>` : ''}</div>` : ''}
      ${NPR.top && tcnt ? `<ol class="v82tl" aria-label="أرقام المتفاعلين (لك أنت، ما تظهر في الصورة)">${tl.map(it => `<li><b>${esc(npQuad(it[0]))}</b><small>${[it[2] ? 'دخل ' + npCnt(it[2], ['يوماً', 'يومين', 'أيام', 'يوماً']) : '', it[3] ? npCnt(it[3], ['تفاعل', 'تفاعلان', 'تفاعلات', 'تفاعلاً']) : ''].filter(Boolean).join(' · ') || '—'}</small></li>`).join('')}</ol><p class="v82tn">الأرقام لك أنت بس. الصورة اللي تنرسل للأسرة فيها الأسماء والمراكز بدون أرقام.</p>` : ''}</div>`;
    return lead + `<div class="v82cd"><div class="v82h">${nvi('doc')}نوع التقرير</div>${seg}${sel}</div>${topCard}
      <div class="v82btns"><button type="button" class="v82bt o" data-np="pv"${NPR.busy || pOff ? ' disabled' : ''}>${nvi('eye')}معاينة</button><button type="button" class="v82bt f" data-np="sh"${NPR.busy || pOff ? ' disabled' : ''}>${nvi('share')}مشاركة</button></div>
      <div class="v82cd"><div class="v82h">${nvi('bars')}الفروع الآن <span class="v82def">بنسبة التفعيل</span></div>
        <div class="v82tw"><table class="v82t"><thead><tr><th scope="col">الفرع</th><th scope="col">تفعيل</th><th scope="col">تثبيت</th><th scope="col">تنبيهات</th></tr></thead><tbody>${B.map(row).join('')}</tbody></table></div>
        <p class="v82note">${nvi('info')}<span>النسبة من أفراد الفرع الأحياء. «تفعيل» و«تثبيت» يبقيان محسوبين مهما غاب الشخص، و«تنبيهات» تُلغى إذا أُلغيت أو حُذف التطبيق.</span></p></div>`;
  }
  function npPaint() { const b = $('#np-box'); if (!b) return; if (NPR.top && !npPaint.l && !npPaint.d && window.JNDRx && !(window.JNDRx.RX.ok && window.JNDRx.RX.p)) { npPaint.l = 1; window.JNDRx.load(true).then(() => { npPaint.l = 0; npPaint.d = 1; npPaint(); }).catch(() => { npPaint.l = 0; npPaint.d = 1; }); } /* محاولة وحدة: إذا التفاعل مطفأ يرجع الرد بدون بيانات، وما نعيد الطلب في حلقة */ const fk = document.activeElement && b.contains(document.activeElement) ? document.activeElement.id || '' : ''; b.innerHTML = npBody(); if (!STS.d && !STS.busy && !STS.err) stLoad(); if (fk) { const x = document.getElementById(fk); if (x) x.focus({ preventScroll: true }); } }
  function npBind() {
    const b = $('#np-box'); if (!b || b.dataset.b) return; b.dataset.b = '1';
    b.addEventListener('change', e => { const t = e.target; if (t.id === 'np-br') { NPR.br = t.value; npSave(); npPaint(); } else if (t.id === 'np-names') { NPR.names = t.checked; npSave(); } else if (t.id === 'np-det') { NPR.det = t.checked; npSave(); } else if (t.id === 'np-top') { NPR.top = t.checked; npPaint.d = 0; npSave(); npPaint(); if (t.checked) window.JNDRx.load(true).then(() => npPaint()).catch(() => { }); } else if (t.id === 'np-topn') { NPR.topN = +t.value; npSave(); npPaint(); } else if (t.id === 'np-per') { NPR.per = t.value; NPR.pk = 0; npSave(); npPaint(); } else if (t.id === 'np-pk') { NPR.pk = +t.value | 0; npSave(); npPaint(); } });
    b.addEventListener('input', e => { if (e.target.id !== 'np-q') return; const R = $('#np-res'); if (!R) return; const L = npFind(e.target.value); R.innerHTML = e.target.value.trim() ? (L.length ? L.map(([n, k]) => `<button type="button" data-np="pick" data-id="${esc(String(n.id))}"><b>${esc(quad(n))}</b><small>${IN(k)} ${k <= 10 && k > 2 ? 'أفراد' : 'فرداً'}</small></button>`).join('') : '<p class="v82tn">ما لقيت اسم بهالشكل، جرّب تكتب اسم أبيه أو جده.</p>') : ''; });
    b.addEventListener('click', e => { const sp = e.target.closest('[data-npp]'); if (sp) { NPR.per = sp.dataset.v; NPR.pk = 0; npSave(); npPaint(); return; } const x = e.target.closest('[data-np]'); if (!x || x.disabled) return; const k = x.dataset.np;
      if (k === 're') { STS.err = ''; stLoad(true); npPaint(); return; }
      if (k === 't') { NPR.t = x.dataset.v; npSave(); npPaint(); const f = $(`#np-box [data-np="t"][data-v="${NPR.t}"]`); if (f) f.focus({ preventScroll: true }); return; }
      if (k === 'pick') { NPR.pid = x.dataset.id; npSave(); npPaint(); return; }
      if (k === 'xl') { npXl(); return; }
      if (k === 'pv' || k === 'sh') npGo(k); });
  }
  async function npXl() {
    const J = await XL.need(); if (!J) return; if (!J.exportList) { toast('حدّث الصفحة وجرّب مرة ثانية'); return; }
    const { B } = npData(), now = new Date(); let o, fn;
    if (NPR.t === 'br') { const c = B.find(x => x.id === NPR.br); if (!c) return;
      o = { title: 'لم يفعّلوا المنصة · ' + c.t, sheet: 'لم يفعّلوا', head: ['الرقم', 'الاسم', 'الجيل'], rows: c.off.map(n => [String(n.id), lineage(n, 6), genT(n)]) }; fn = 'لم-يفعلوا-' + c.nm.replace(/\s+/g, '-') + '-'; }
    else { o = { title: 'تقرير الفروع', sheet: 'الفروع', head: ['الترتيب', 'الفرع', 'الأفراد', 'فعّلوا المنصة', 'النسبة', 'ثبّتوا التطبيق', 'النسبة', 'فعّلوا التنبيهات', 'النسبة'],
      rows: B.map(c => [String(c.rk), c.t, String(c.n), String(c.a), npPc(c.a, c.n) + '%', String(c.s), npPc(c.s, c.n) + '%', String(c.u), npPc(c.u, c.n) + '%']) }; fn = 'تقرير-الفروع-'; }
    try { J.save(J.exportList(Object.assign(o, { now })), fn + ymd(now) + '.xlsx'); toast('نزل الملف (' + nCount(o.rows.length, NPS) + ')'); } catch (e) { toast('ما نزل الملف، جرّب مرة ثانية'); }
  }
  /* ── الرسم ── */
  const NC = { deep: '#1C4448', teal: '#2D6369', teal3: '#4E8A8F', gold: '#C9A45C', gold2: '#E2C483', brn: '#8E7038', ivory: '#F7F1E3', paper: '#FFFCF4', ink: '#1D2A29', mut: '#5E6B67', mut2: '#4C5E5B', line: '#F0E9DA', track: '#E9E0CC' };
  const NCOL = [NC.teal, '#B8893A', NC.teal3];
  const NPI = { frame: ['M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'M3 16l5-5 4 4 3-3 6 6', 'M15.5 9.5h.01'], group: ['M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M3 19c0-3 2.7-5 6-5s6 2 6 5', 'M16 5.2a3 3 0 0 1 0 5.6', 'M18 14.2c1.8.6 3 2.2 3 4.8'], eye: ['M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'], act: ['M12 3a9 9 0 1 0 9 9', 'M8 12l3 3 9-9'], inst: ['M9 2.5h6a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3z', 'M12 7v7M9 11l3 3 3-3M10 18.5h4'],
    bell: ['M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z', 'M10 20a2 2 0 0 0 4 0'], link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
    user: ['M16 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0z', 'M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6'], up: ['M4 17l6-6 4 4 6-7', 'M15 8h5v5'], flag: ['M5 21V4M5 4h11l-2 4 2 4H5'], chev: ['M15 6l-6 6 6 6'] };
  function nic(x, k, cx, cy, s, c, lw) { x.save(); x.translate(cx - s / 2, cy - s / 2); x.scale(s / 24, s / 24); x.strokeStyle = c; x.lineWidth = lw || 1.8; x.lineCap = 'round'; x.lineJoin = 'round'; NPI[k].forEach(d => x.stroke(new Path2D(d))); x.restore(); }
  function nlat(x, X, Y, W, H) { x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.globalAlpha = .13; x.strokeStyle = NC.gold2; x.lineWidth = 1; x.beginPath();
    for (let yy = Y; yy < Y + H; yy += 56) for (let xx = X; xx < X + W; xx += 56) { x.moveTo(xx + 28, yy); x.lineTo(xx + 56, yy + 28); x.lineTo(xx + 28, yy + 56); x.lineTo(xx, yy + 28); x.closePath(); x.moveTo(xx + 28, yy + 11); x.lineTo(xx + 45, yy + 28); x.lineTo(xx + 28, yy + 45); x.lineTo(xx + 11, yy + 28); x.closePath(); }
    x.stroke(); x.restore(); }
  function nbg(x, W, Y, H) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, NC.teal); g.addColorStop(.7, NC.deep); g.addColorStop(1, NC.deep);
    x.save(); x.beginPath(); x.rect(0, Y, W, H); x.clip(); x.translate(W / 2, Y); x.scale(1.2 * W, .9 * H); x.fillStyle = g; x.fillRect(-1, 0, 2, H / (.9 * H) + .1); x.restore(); nlat(x, 0, Y, W, H); }
  function nseal(x, img, cx, cy, d) { const r = d / 2 + 6; x.beginPath(); x.arc(cx, cy, r + 12, 0, 7); x.fillStyle = 'rgba(226,196,131,.16)'; x.fill();
    x.save(); x.shadowColor = 'rgba(0,0,0,.28)'; x.shadowBlur = r * .35; x.shadowOffsetY = r * .08; x.beginPath(); x.arc(cx, cy, r - 1, 0, 7); x.fillStyle = '#2D6369'; x.fill(); x.restore();
    if (img) { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.drawImage(img, cx - r, cy - r, 2 * r, 2 * r); x.restore(); } }
  // نص بجزأين متتاليين (يمين ← يسار) في المنتصف
  function t2(x, a, fa, ca, b, fb, cb, cx, y, max) { x.font = fa; let wa = x.measureText(a).width; x.font = fb; let wb = x.measureText(b).width, k = 1;
    if (max && wa + wb > max) { k = max / (wa + wb); fa = fa.replace(/(\d+(\.\d+)?)px/, (m, p) => (p * k).toFixed(1) + 'px'); fb = fb.replace(/(\d+(\.\d+)?)px/, (m, p) => (p * k).toFixed(1) + 'px'); wa *= k; wb *= k; }
    const r = cx + (wa + wb) / 2; tx(x, a, r, y, fa, ca); tx(x, b, r - wa, y, fb, cb); }
  function wrapT(x, s, max, f) { x.font = f; const w = String(s).split(' '), L = []; let cur = ''; w.forEach(t => { const n = cur ? cur + ' ' + t : t; if (x.measureText(n).width > max && cur) { L.push(cur); cur = t; } else cur = n; }); if (cur) L.push(cur); return L; }
  function ncard(x, X, Y, W, H, R, fill, sh) { x.save(); if (sh) { x.shadowColor = 'rgba(28,68,72,.08)'; x.shadowBlur = 28; x.shadowOffsetY = 8; } rr(x, fill, X, Y, W, H, R); x.restore(); }
  function ntopB(x, X, Y, W, H, R, c, h) { x.save(); rr(x, null, X, Y, W, H, R); x.clip(); x.fillStyle = c; x.fillRect(X, Y, W, h); x.restore(); }
  function ncover(x, img, W, H, kick, a, b, sub) { nbg(x, W, 0, H); nseal(x, img, W / 2, 126, 140); tx(x, kick, W / 2, 252, fitF(x, kick, W - 120, 600, 28), NC.gold2, 'center');
    t2(x, a, FNT(700, 84, 'd'), '#fff', b, FNT(700, 84, 'd'), NC.gold2, W / 2, 352, W - 120); if (sub) tx(x, sub, W / 2, 418, FNT(400, 36, 'd'), '#CFE0DA', 'center'); }
  function nend(x, img, W, Y) { const H = 200, g = x.createLinearGradient(0, Y, W * .35, Y + H); g.addColorStop(0, NC.teal); g.addColorStop(1, NC.deep); x.fillStyle = g; x.fillRect(0, Y, W, H); nlat(x, 0, Y, W, H);
    const v = '﴿وَاتَّقُوا اللَّهَ الَّذِي تَسَاءَلُونَ بِهِ وَالْأَرْحَامَ﴾'; tx(x, v, W / 2, Y + 72, fitF(x, v, W - 120, 400, 44, 'd'), '#fff', 'center');
    tx(x, 'سورة النساء، الآية ١', W / 2, Y + 124, FNT(500, 22), NC.gold2, 'center');
    const ft = 'أسرة الجنيدلي · صلة تجمعنا'; x.font = FNT(500, 23); const fw = x.measureText(ft).width, tot = fw + 12 + 44, r = W / 2 + tot / 2;
    tx(x, ft, r, Y + 176, FNT(500, 23), '#CFE0DA'); const cx = r - fw - 12 - 22; x.beginPath(); x.arc(cx, Y + 168, 25, 0, 7); x.fillStyle = '#2D6369'; x.fill(); if (img) { x.save(); x.beginPath(); x.arc(cx, Y + 168, 25, 0, 7); x.clip(); x.drawImage(img, cx - 25, Y + 143, 50, 50); x.restore(); } }
  function nsec(x, t, chip, X, Y, W, sz) { tx(x, t, X + W, Y, FNT(700, sz, 'd'), NC.deep); x.font = FNT(700, sz, 'd'); let e = X + W - x.measureText(t).width - 16;
    if (chip) { const cf = FNT(600, 22); x.font = cf; const cw = x.measureText(chip).width + 32; rr(x, '#F1E4C6', e - cw, Y - 30, cw, 40, 20); tx(x, chip, e - cw / 2, Y - 2, cf, NC.brn, 'center'); e -= cw + 16; }
    x.strokeStyle = '#E2D6B9'; x.lineWidth = 2; x.beginPath(); x.moveTo(X + 20, Y - 10); x.lineTo(e, Y - 10); x.stroke(); }
  function ngem(x, cx, cy, d, rk) { const r = d / 2, C = rk >= 1 && rk <= 3 ? RKC[rk - 1] : ['#F6EBD3', '#E2D6B9'], g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]);
    x.beginPath(); for (let a = 0; a < 6; a++) { const t = a * Math.PI / 3 + Math.PI / 6; x.lineTo(cx + r * Math.cos(t), cy + r * Math.sin(t)); } x.closePath(); x.fillStyle = g; x.fill();
    tx(x, IN(rk), cx, cy + d * .17, FNT(700, d * .48), rk >= 1 && rk <= 3 ? '#fff' : NC.deep, 'center'); }
  const npBarC = p => p < 40 ? ['#C0533A', '#E07A4F'] : p < 70 ? ['#E08A3C', '#E9B04F'] : ['#2E9E6A', '#5FCB8F'];
  function npRankTxt(rk, n) { return rk === 1 ? (n > 1 ? 'فرعكم في الصدارة، أحسنتم، وحافظوا عليها.' : 'أحسنتم، وكل اسمٍ ينضم يزيدها جمالاً.') : rk <= 3 ? 'فرعكم قريب من الصدارة، وخطوة واحدة تكفي.' : 'كل اسمٍ ينضم يرفع ترتيب فرعكم.'; }
  async function npFonts() { try { await Promise.all(['700 40px "Amiri"', '400 40px "Amiri"', '700 40px "IBM Plex Sans Arabic"', '600 20px "IBM Plex Sans Arabic"', '500 20px "IBM Plex Sans Arabic"', '400 20px "IBM Plex Sans Arabic"'].map(f => document.fonts && document.fonts.load(f))); } catch (e) { } }
  const npCan = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = NC.ivory; x.fillRect(0, 0, W, H); return [c, x]; };
  function npPage1(c0, D, img, hj) { NP_LOGO.v = img;
    const W = 1080, H = 1920, [c, x] = npCan(W, H), X = 64, CW = W - 128, N = D.B.length;
    ncover(x, img, W, 500, 'تقرير ' + (c0.pr ? 'الذرية' : c0.t) + (hj ? ' / ' + hj.m + ' ' + hj.y : ''), c0.pr ? 'ذرية ' : 'فرع ', c0.nm, 'منصتكم، وبكم تكتمل'); const FW = c0.pr ? 'ذريتكم' : 'فرعكم', GN = c0.pr ? npCnt(c0.gen, ['جيل واحد', 'جيلان', 'أجيال', 'جيلاً']) : '';
    // الحلقات الثلاث
    const RY = 470, RH = 400, CRD = !!window.__numCards; if (!CRD) { ncard(x, X, RY, CW, RH, 30, '#fff', 1); ntopB(x, X, RY, CW, RH, 30, NC.gold, 4); }
    const cw = (CW - 32 - 36) / 3; [[c0.a, 'فعّلوا المنصة', 'act'], [c0.s, 'ثبّتوا التطبيق', 'inst'], [c0.u, 'فعّلوا التنبيهات', 'bell']].forEach(([v, lab, k], i) => {
      const cx = X + CW - 16 - cw / 2 - i * (cw + 18), cy = RY + 154, p = npPc(v, c0.n), col = NCOL[i];
      if (CRD) { const bw = (CW - 40) / 3, bx = X + CW - (i + 1) * bw - i * 20; ncard(x, bx, RY + 10, bw, 372, 24, '#fff', 1); x.fillStyle = col; x.fillRect(bx + 24, RY + 10, bw - 48, 6); nic(x, k, bx + bw / 2, RY + 98, 44, col);
        tx(x, IN(p) + '٪', bx + bw / 2, RY + 226, fitF(x, IN(p) + '٪', bw - 30, 700, 84, 'd'), col, 'center'); tx(x, lab, bx + bw / 2, RY + 300, fitF(x, lab, bw - 24, 700, 29), NC.ink, 'center'); tx(x, IN(v) + ' من ' + IN(c0.n), bx + bw / 2, RY + 346, FNT(600, 24), NC.mut, 'center'); return; }
      x.lineWidth = 26; x.strokeStyle = NC.track; x.beginPath(); x.arc(cx, cy, 108, 0, 7); x.stroke();
      if (p > 0) { x.strokeStyle = col; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, 108, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(p, 100) / 100); x.stroke(); x.lineCap = 'butt'; }
      nic(x, k, cx, cy - 36, 40, col); tx(x, IN(p) + '٪', cx, cy + 46, FNT(700, 58), col, 'center');
      tx(x, lab, cx, RY + 330, fitF(x, lab, cw, 700, 29), NC.ink, 'center'); tx(x, IN(v) + ' من ' + IN(c0.n), cx, RY + 372, FNT(600, 25), NC.mut, 'center'); });
    // الترتيب والخطوة الجاية
    const DY = 892, DH = 254, dw = (CW - 20) / 2, rx = X + dw + 20;
    ncard(x, rx, DY, dw, DH, 26, '#fff', 1); ngem(x, rx + dw - 28 - 42, DY + DH / 2, 84, c0.pr ? (c0.rn > 1 ? c0.rk : c0.gen) : c0.rk);
    const tr = rx + dw - 28 - 84 - 22, tw = tr - rx - 24; const PK = c0.pr && c0.rn > 1; tx(x, c0.pr ? (PK ? 'ترتيب ' + c0.brt : 'عمق الذرية') : 'ترتيب الفرع', tr, DY + 64, FNT(700, 24), NC.brn);
    const rkT = c0.pr ? (PK ? (NPORD[c0.rk - 1] || IN(c0.rk)) + ' من ' + npCnt(c0.rn, ['فرع واحد', 'فرعان', 'فروع', 'فرعاً']) : GN) : (NPORD[c0.rk - 1] || IN(c0.rk)) + ' من ' + IN(N); tx(x, rkT, tr, DY + 122, fitF(x, rkT, tw, 700, 46), NC.deep);
    wrapT(x, c0.pr ? (PK ? 'مرجعهم ' + c0.brt + '، حسب نسبة التفعيل' : 'من الجد إلى أبعد حفيد في المنصة') : npRankTxt(c0.rk, N), tw, FNT(400, 24)).slice(0, 2).forEach((l, i) => tx(x, l, tr, DY + 170 + i * 38, FNT(400, 24), NC.mut));
    const gx = X, gg = x.createLinearGradient(gx, DY, gx + dw * .4, DY + DH); gg.addColorStop(0, NC.teal); gg.addColorStop(1, NC.deep); ncard(x, gx, DY, dw, DH, 26, gg, 1);
    const gr = gx + dw - 28, rem = c0.n - c0.a, pa = npPc(c0.a, c0.n);
    nic(x, 'flag', gr - 13, DY + 46, 26, NC.gold2); tx(x, 'الخطوة الجاية', gr - 36, DY + 55, FNT(700, 24), NC.gold2);
    const big = rem ? 'باقي ' + npCnt(rem, NPF) : 'اكتملت منصة ' + FW; tx(x, big, gr, DY + 114, fitF(x, big, dw - 56, 700, 46), '#fff');
    tx(x, rem ? 'لتكتمل منصة ' + FW + '.' : 'كل أفراد ' + (c0.pr ? 'الذرية' : 'الفرع') + ' معنا، أحسنتم.', gr, DY + 154, FNT(400, 24), '#CFE0DA');
    const bw = dw - 56, by = DY + 182; rr(x, 'rgba(255,255,255,.15)', gx + 28, by, bw, 14, 7);
    if (pa > 0) { const fw = Math.max(14, bw * Math.min(pa, 100) / 100), [c1, c2] = npBarC(pa), bg = x.createLinearGradient(gx + 28 + bw, 0, gx + 28 + bw - fw, 0); bg.addColorStop(0, c1); bg.addColorStop(1, c2); rr(x, bg, gx + 28 + bw - fw, by, fw, 14, 7); }
    tx(x, 'أقل من ٤٠٪', gr, by + 44, FNT(600, 17), '#E07A4F'); tx(x, '٤٠–٧٠٪', gx + 28 + bw / 2, by + 44, FNT(600, 17), '#E9B04F', 'center'); tx(x, 'أكثر من ٧٠٪', gx + 28, by + 44, FNT(600, 17), '#5FCB8F', 'left');
    // كيف يفعّلونها؟
    nsec(x, 'كيف يفعّلونها؟', 'أربع خطوات', X, 1242, CW, 40);
    const SY = 1290, SH = 236, GP = 30, sw = (CW - GP * 3) / 4;
    [['link', 'افتحوا الرابط', 'أو امسحوا الباركود'], ['user', 'اختاروا أسماءكم', 'من شجرة الأسرة'], ['inst', 'ثبّتوا التطبيق', 'على شاشة الجوال'], ['bell', 'فعّلوا التنبيهات', 'لتصلكم الأخبار']].forEach(([k, t, s], i) => {
      const r = X + CW - i * (sw + GP), cx = r - sw / 2; ncard(x, r - sw, SY, sw, SH, 24, '#fff', 1);
      if (i) nic(x, 'chev', r + GP / 2, SY + 118, 26, NC.gold, 2.2);
      const sg = x.createLinearGradient(0, SY - 19, 0, SY + 19); sg.addColorStop(0, NC.teal); sg.addColorStop(1, NC.deep); x.beginPath(); x.arc(cx, SY, 19, 0, 7); x.fillStyle = sg; x.fill(); tx(x, IN(i + 1), cx, SY + 8, FNT(700, 21), '#fff', 'center');
      x.beginPath(); x.arc(cx, SY + 74, 42, 0, 7); x.fillStyle = '#EAF1EF'; x.fill(); nic(x, k, cx, SY + 74, 40, NC.teal);
      tx(x, t, cx, SY + 160, fitF(x, t, sw - 18, 700, 27), NC.ink, 'center'); tx(x, s, cx, SY + 198, fitF(x, s, sw - 18, 400, 20), NC.mut, 'center'); });
    // بطاقة الباركود: امسحوا وادخلوا
    { const QY = SY + SH + 28, QH = 146, QS = 118; ncard(x, X, QY, CW, QH, 26, '#fff', 1); nqr(x, X + 22, QY + (QH - QS) / 2, QS);
      const rx = X + CW - 34; tx(x, 'امسحوا الباركود وادخلوا المنصة', rx, QY + 62, fitF(x, 'امسحوا الباركود وادخلوا المنصة', CW - QS - 110, 700, 34, 'd'), NC.deep);
      tx(x, 'كل اسمٍ ينضم، يقرّب البعيد ويصل الرحم.', rx, QY + 104, fitF(x, 'كل اسمٍ ينضم، يقرّب البعيد ويصل الرحم.', CW - QS - 110, 400, 23), NC.mut); }
    nend(x, img, W, H - 200); return c;
  }
  /* v62e: صفحة «ننتظرهم معنا» بتصميم جدول البيوت (design/v83 n3): كل بيت (الأب) صف، رقمه واسمه ونسبه القصير يميناً،
     والأسماء الثنائية يساراً بنقطة ذهبية قبل كل اسم (وردية للبنت، بلا تلوين الحروف). البيوت بترتيب الشجرة، والبيت ما ينقسم إلا إذا كان أطول من صفحة */
  const NT = { X: 64, CW: 952, c1: 300, top: 590, th: 52, bot: 1590, lh: 50, pad: 46, minH: 100, gap: 30 };
  const NSTC = ['', '#C9A45C', '#4E8A8F', '#3FA56B'];
  const NTB = ['بيت واحد', 'بيتان', 'بيوت', 'بيتاً'];
  function npOrd() { const O = new Map(); let k = 0; const st = S.all.filter(n => !n.parent).reverse();
    while (st.length) { const n = st.pop(); O.set(n, k++); for (let i = (n.kids || []).length - 1; i >= 0; i--) st.push(n.kids[i]); } return O; }
  function npHouses(x, off, det) {
    const O = npOrd(), M = new Map(), PP = det ? spPeople() : null; off.forEach(n => { const f = n.parent; if (!f) return; (M.get(f) || M.set(f, []).get(f)).push(n); });
    const kidI = (f, n) => { const i = (f.kids || []).indexOf(n); return i < 0 ? 1e6 : i; }, cw = NT.CW - NT.c1 - 2 * 24;
    const HS = [...M.entries()].sort((a, b) => (O.get(a[0]) ?? 1e9) - (O.get(b[0]) ?? 1e9)).map(([f, L]) => {
      L.sort((a, b) => kidI(f, a) - kidI(f, b) || String(a.name).localeCompare(String(b.name), 'ar'));
      const fn = String(f.name || '').trim(), it = L.map(n => { const a = String(n.name || '').trim(), b = (n.gender === 'female' ? 'بنت ' : 'بن ') + fn;
        x.font = FNT(700, 31, 'd'); const wa = x.measureText(a).width; x.font = FNT(500, 19); const wb = x.measureText(b).width; const pp = PP && PP.get(String(n.id)); return { a, b, wa, wb, w: 20 + wa + 8 + wb, g: n.gender === 'female', s: PP ? (!pp ? 0 : pp.pu ? 3 : pp.sa ? 2 : 1) : -1 }; });
      const lines = []; let cur = [], u = 0; it.forEach(t => { const need = (cur.length ? NT.gap : 0) + Math.min(t.w, cw); if (cur.length && u + need > cw) { lines.push(cur); cur = []; u = 0; } cur.push(t); u += (cur.length > 1 ? NT.gap : 0) + Math.min(t.w, cw); }); if (cur.length) lines.push(cur);
      const g1 = f.parent, g2 = g1 && g1.parent, lin = g1 ? 'بن ' + String(g1.name).trim() + (g2 && g2.parent ? ' بن ' + String(g2.name).trim() : '') : '';
      return { f, fn, lin, lines, n: L.length }; });
    return HS;
  }
  const npRowH = k => Math.max(NT.minH, k * NT.lh + NT.pad);
  // توزيع البيوت على الصفحات: البيت كاملاً في صفحة، وإن كان أطول من صفحة كاملة يتجزأ على أسطره
  function npPaginate(HS) {
    const CAP = NT.bot - NT.top - NT.th, P = []; let pg = [], used = 0; const flush = () => { if (pg.length) P.push(pg); pg = []; used = 0; };
    HS.forEach((h, hi) => { const hh = npRowH(h.lines.length);
      if (used + hh <= CAP) { pg.push({ h, hi, L: h.lines, cont: false }); used += hh; return; }
      if (hh <= CAP) { flush(); pg.push({ h, hi, L: h.lines, cont: false }); used = hh; return; }
      let rest = h.lines, cont = false; if (CAP - used < npRowH(2)) flush();
      while (rest.length) { const k = Math.max(1, Math.floor((CAP - used - NT.pad) / NT.lh)); pg.push({ h, hi, L: rest.slice(0, k), cont }); used += npRowH(Math.min(k, rest.length)); rest = rest.slice(k); cont = true; if (rest.length) flush(); } });
    flush(); return P;
  }
  function npNames(c0, img, rows, pg, last, nH, det) {
    const W = 1080, H = 1920, [c, x] = npCan(W, H), { X, CW, c1, top, th } = NT;
    ncover(x, img, W, 500, 'تقرير ' + c0.t + ' · الصفحة ' + IN(pg), det ? 'حالة ' : 'ننتظرهم ', det ? 'الأفراد' : 'معنا', det ? 'من فعّل ومن ننتظره' : 'نتطلع لانضمامهم قريباً');
    nsec(x, (det ? 'أفراد ' : 'أهلنا في ') + c0.t, pg > 2 ? 'تتمة' : npCnt(det ? c0.M.length : c0.off.length, NPF) + ' · ' + npCnt(nH, NTB), X, 552, CW, 40);
    const TH = th + rows.reduce((t, r) => t + npRowH(r.L.length), 0), R = 26, xr = X + CW, xd = xr - c1;
    ncard(x, X, top, CW, TH, R, '#fff', 1); x.save(); rr(x, null, X, top, CW, TH, R); x.clip();
    x.fillStyle = NC.deep; x.fillRect(X, top, CW, th); x.fillStyle = NC.gold; x.fillRect(X, top + th - 3, CW, 3);
    tx(x, 'البيت', xr - 26, top + 34, FNT(700, 22), NC.gold2); tx(x, det ? 'الأفراد وحالتهم' : 'أهلنا الذين ننتظرهم', xd - 26, top + 34, FNT(700, 22), NC.gold2);
    if (det) { let lx = X + 20; [[3, 'تنبيهات'], [2, 'ثبّت'], [1, 'فعّل'], [0, 'لم يفعّل']].reverse().forEach(([k, l]) => { x.font = FNT(500, 18); const lw = x.measureText(l).width; x.beginPath(); x.arc(lx + 6, top + 27, 6, 0, 7); if (k) { x.fillStyle = NSTC[k]; x.fill(); } else { x.lineWidth = 2; x.strokeStyle = '#B9B19B'; x.stroke(); } tx(x, l, lx + 18 + lw, top + 33, FNT(500, 18), '#CFE0DA'); lx += 18 + lw + 16; }); }
    let y = top + th; rows.forEach((r, i) => { const h = npRowH(r.L.length);
      x.fillStyle = r.hi % 2 ? '#fff' : '#FBF7EE'; x.fillRect(X, y, CW, h); if (i) { x.fillStyle = '#EFE3C6'; x.fillRect(X, y, CW, 1); }
      x.fillStyle = '#E7D7B0'; x.fillRect(xd - 1, y, 2, h);
      const cy = y + h / 2, nx = xr - 22 - 20; x.beginPath(); x.arc(nx, cy, 20, 0, 7); x.fillStyle = '#F1E4C6'; x.fill(); tx(x, IN(r.hi + 1), nx, cy + 7, FNT(700, 21), NC.brn, 'center');
      const tr = nx - 20 - 14, tw = tr - xd - 14, sub = r.cont ? 'تتمة البيت' : r.h.lin;
      tx(x, r.h.fn, tr, sub ? cy - 2 : cy + 12, fitF(x, r.h.fn, tw, 700, 36, 'd'), NC.deep); if (sub) tx(x, sub, tr, cy + 36, fitF(x, sub, tw, 500, 19), '#6B6A5E');
      const ly0 = cy - (r.L.length - 1) * NT.lh / 2; r.L.forEach((ln, li) => { let rx = xd - 24; const ly = ly0 + li * NT.lh;
        ln.forEach((t, ti) => { if (ti) rx -= NT.gap; x.beginPath(); x.arc(rx - 5, ly - 2, det ? 6 : t.g ? 5.5 : 4, 0, 7); if (det && t.s === 0) { x.lineWidth = 2.2; x.strokeStyle = '#B9B19B'; x.stroke(); } else { x.fillStyle = det ? NSTC[t.s] : t.g ? '#A4566C' : NC.gold; x.fill(); }
          const r2 = rx - 20; tx(x, t.a, r2, ly + 10, FNT(700, 31, 'd'), NC.ink); tx(x, t.b, r2 - t.wa - 8, ly + 9, FNT(500, 19), '#6B6A5E'); rx -= t.w; }); });
      y += h; });
    x.restore(); x.strokeStyle = '#E7D7B0'; x.lineWidth = 1.5; rr(x, null, X + .75, top + .75, CW - 1.5, TH - 1.5, R); x.stroke();
    if (last && !det) t2(x, 'مكانهم بيننا محفوظ.', FNT(700, 29), NC.deep, ' كل بيتٍ يدعو أهله، فتكتمل الصلة.', FNT(400, 29), NC.mut2, W / 2, Math.min(top + TH + 80, H - 200 - 50), CW);
    if (det) { // بيان الحالات: وش يعني كل لون، والعلامة تبيّن أعلى خطوة وصلها الشخص
      const cy0 = 1606, ch = 104; ncard(x, X, cy0, CW, ch, 22, '#fff', 1);
      [[1, 'فعّل', 'دخل المنصة واختار اسمه'], [2, 'ثبّت', 'ثبّت المنصة على جواله'], [3, 'تنبيهات', 'فعّل تنبيهات الأخبار واللحظات'], [0, 'لم يفعّل', 'ما دخل المنصة بعد']].forEach(([k, t, d], i) => {
        const colR = i % 2 ? X + CW / 2 - 12 : X + CW - 26, yy = cy0 + (i < 2 ? 34 : 76), cw2 = CW / 2 - 56;
        x.beginPath(); x.arc(colR - 6, yy - 6, 7, 0, 7); if (k) { x.fillStyle = NSTC[k]; x.fill(); } else { x.lineWidth = 2.2; x.strokeStyle = '#B9B19B'; x.stroke(); }
        x.font = FNT(700, 21); const tw = x.measureText(t).width; tx(x, t, colR - 22, yy, FNT(700, 21), NC.deep); tx(x, d, colR - 22 - tw - 10, yy, fitF(x, d, cw2 - tw - 10, 400, 19), NC.mut); }); }
    nend(x, img, W, H - 200); return c;
  }
  // الأكثر تقدماً: أكثر فرع زاد فيه المفعّلون خلال أسبوع، وإن ما فيه جديد فالأعلى نسبة
  function npBest(B) {
    // الأول بنسبة التفعيل، ومعه الأكثر تقدماً هذا الأسبوع (أكثر فرع زاد فيه المفعّلون)؛ إذا هو نفسه نكتبه مرة وحدة
    const top = B[0], pg = B.slice().sort((a, b) => b.f - a.f || npPc(b.a, b.n) - npPc(a.a, a.n))[0], L = [];
    const tS = IN(npPc(top.a, top.n)) + '٪ من أفراده فعّلوا المنصة';
    const pS = f => (f.f === 1 ? 'فرد جديد فعّل' : f.f === 2 ? 'فردان جديدان فعّلا' : IN(f.f) + (f.f <= 10 ? ' أفراد جدد فعّلوا' : ' فرداً جديداً فعّلوا')) + ' هذا الأسبوع';
    if (pg && pg.f && pg.id === top.id) L.push({ k: 'both', cap: 'الأول والأكثر تقدماً هذا الأسبوع', t: top.t, s: tS + ' · ' + pS(pg) });
    else { L.push({ k: 'top', cap: 'الأعلى تفعيلاً', t: top.t, s: tS }); if (pg && pg.f) L.push({ k: 'up', cap: 'الأكثر تقدماً هذا الأسبوع', t: pg.t, s: pS(pg) }); }
    return L;
  }
  const NP_LOGO = { v: undefined };
  function nqr(x, X, Y, S, url) { const m = qrM(url || NP_URL); if (!m) return; x.save(); rr(x, '#E2D6B9', X - 1, Y - 1, S + 2, S + 2, 13); rr(x, '#fff', X, Y, S, S, 12); x.restore();
    if (window.JNDQR) window.JNDQR.draw(x, m, X, Y, S, { qz: 2, logo: NP_LOGO.v, c1: NC.deep, c2: NC.deep, ring: NC.gold });
    else { const N = m.length, q = 2, u = S / (N + 2 * q); x.fillStyle = NC.deep; for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) if (m[r][k]) x.fillRect(X + (q + k) * u, Y + (q + r) * u, u + .4, u + .4); } }
  function npBars(x, B, X, Y, W, H, sq) {
    ncard(x, X, Y, W, H, 24, '#fff', 1); const n = B.length, pad = sq ? 6 : 12, rh = (H - 2 * pad) / n, P = sq ? 24 : 28, rkR = sq ? 18 : 22, nmW = sq ? 150 : 190, bh = Math.min(sq ? 9 : 12, Math.max(4, (rh - 20) / 3 - 4)), gap = Math.min(sq ? 4 : 7, bh * .6);
    const xr = X + W - P - 2 * rkR - 18 - nmW - 18, emW = sq ? 50 : 62, xl = X + P + emW + 14, bw = xr - xl;
    B.forEach((o, i) => { const y0 = Y + pad + i * rh, cy = y0 + rh / 2; if (i) { x.fillStyle = NC.line; x.fillRect(X + P, y0, W - 2 * P, 1); }
      const kx = X + W - P - rkR; let bc = '#F1E4C6'; if (i < 3) { bc = x.createLinearGradient(0, cy - rkR, 0, cy + rkR); bc.addColorStop(0, RKC[i][0]); bc.addColorStop(1, RKC[i][1]); } x.beginPath(); x.arc(kx, cy, rkR, 0, 7); x.fillStyle = bc; x.fill(); tx(x, IN(o.rk), kx, cy + rkR * .38, FNT(700, rkR * 1.1), i < 3 ? '#fff' : NC.brn, 'center');
      tx(x, o.t, kx - rkR - 18, cy + (sq ? 9 : 10), fitF(x, o.t, nmW, 700, sq ? 24 : 29), NC.ink);
      const tot = 3 * bh + 2 * gap; [o.a, o.s, o.u].forEach((v, j) => { const p = npPc(v, o.n), by = cy - tot / 2 + j * (bh + gap); rr(x, '#EFE8D8', xl, by, bw, bh, bh / 2); if (p > 0) rr(x, NCOL[j], xr - Math.max(bh, bw * Math.min(p, 100) / 100), by, Math.max(bh, bw * Math.min(p, 100) / 100), bh, bh / 2);
        tx(x, IN(p) + '٪', X + P, by + bh / 2 + (sq ? 6 : 7), FNT(700, Math.min(sq ? 17 : 21, bh + 10)), NCOL[j], 'left'); }); });
  }
  function npKps(x, T, X, Y, W, H, sq) { const g = sq ? 14 : 20, w = (W - 2 * g) / 3;
    [[T.a, 'فعّلوا المنصة', 'act'], [T.s, 'ثبّتوا التطبيق', 'inst'], [T.u, 'فعّلوا التنبيهات', 'bell']].forEach(([v, lab, k], i) => { const r = X + W - i * (w + g), P = sq ? 18 : 26;
      ncard(x, r - w, Y, w, H, 26, '#fff', 1); ntopB(x, r - w, Y, w, H, 26, NCOL[i], 5); nic(x, k, r - P - 20, Y + (sq ? 34 : 42), sq ? 30 : 40, NCOL[i]);
      tx(x, IN(npPc(v, T.n)) + '٪', r - P, Y + (sq ? 108 : 132), FNT(700, sq ? 58 : 72), NCOL[i]); tx(x, lab, r - P, Y + (sq ? 146 : 178), fitF(x, lab, w - 2 * P, 400, sq ? 23 : 26), NC.mut);
      tx(x, IN(v) + ' من ' + IN(T.n), r - P, Y + (sq ? 178 : 218), FNT(700, sq ? 21 : 23), NC.deep); }); }
  function npBestCard(x, L, X, Y, W, H, st) { const g = x.createLinearGradient(X, Y, X + W * .4, Y + H); g.addColorStop(0, NC.teal); g.addColorStop(1, NC.deep); ncard(x, X, Y, W, H, 24, g, 0);
    x.save(); rr(x, null, X + 1, Y + 1, W - 2, H - 2, 23); x.strokeStyle = NC.gold; x.lineWidth = 2; x.stroke(); x.restore();
    const n = L.length, bh = H / n, I = st ? 36 : 28;
    L.forEach((b, i) => { const by = Y + i * bh, r = X + W - 22, tr = r - I - 12, tw = tr - X - 18;
      if (i) { x.fillStyle = 'rgba(226,196,131,.35)'; x.fillRect(X + 22, by, W - 44, 1.5); }
      nic(x, b.k === 'top' ? 'act' : 'up', r - I / 2, by + (st ? 40 : 26), I, NC.gold2, 2);
      tx(x, b.cap, tr, by + (st ? 38 : 26), fitF(x, b.cap, tw, 700, st ? 22 : 17), NC.gold2);
      tx(x, b.t, tr, by + (st ? 80 : 54), fitF(x, b.t, tw, 700, st ? 34 : 27, 'd'), '#fff');
      tx(x, b.s, tr, by + (st ? 112 : 78), fitF(x, b.s, tw, 400, st ? 20 : 15), '#CFE0DA'); }); }
  function npCta(x, X, Y, W, H, st) { ncard(x, X, Y, W, H, 24, '#fff', 0); x.save(); rr(x, null, X + 1, Y + 1, W - 2, H - 2, 23); x.setLineDash([9, 7]); x.strokeStyle = NC.gold; x.lineWidth = 2; x.stroke(); x.restore();
    if (st) { const S = 170, cx = X + W / 2; nqr(x, cx - S / 2, Y + 16, S); tx(x, 'فعّلوها اليوم،', cx, Y + S + 66, FNT(700, 38, 'd'), NC.deep, 'center'); tx(x, 'ثبّتوا التطبيق وفعّلوا التنبيهات', cx, Y + S + 104, fitF(x, 'ثبّتوا التطبيق وفعّلوا التنبيهات', W - 32, 600, 24), NC.ink, 'center');
      tx(x, 'لتصلكم أخبار الأسرة · امسحوا الرمز بكاميرا الجوال', cx, Y + S + 136, fitF(x, 'لتصلكم أخبار الأسرة · امسحوا الرمز بكاميرا الجوال', W - 32, 400, 19), NC.mut, 'center'); }
    else { const S = 150; nqr(x, X + 20, Y + (H - S) / 2, S); const r = X + W - 20, tw = W - S - 60; tx(x, 'فعّلوها اليوم', r, Y + H / 2 - 8, fitF(x, 'فعّلوها اليوم', tw, 700, 36, 'd'), NC.deep); tx(x, 'ثبّتوا التطبيق وفعّلوا التنبيهات', r, Y + H / 2 + 30, fitF(x, 'ثبّتوا التطبيق وفعّلوا التنبيهات', tw, 600, 22), NC.ink); } }
  function npFam(D, img, hj, sq) { NP_LOGO.v = img;
    const W = 1080, H = sq ? 1080 : 1920, [c, x] = npCan(W, H), B = D.B, best = npBest(B);
    if (!sq) {
      ncover(x, img, W, 432, 'منصة أسرة الجنيدلي' + (hj ? ' / ' + hj.m + ' ' + hj.y : ''), 'أين ', 'وصلنا؟', '');
      const X = 64, CW = W - 128; npKps(x, D.T, X, 398, CW, 246, 0);
      nsec(x, NPCW[B.length] || 'الفروع', NPCW[B.length] ? '' : IN(B.length), X, 704, CW, 38);
      let lx = X + CW; [['تفعيل', 0], ['تثبيت', 1], ['تنبيهات', 2]].forEach(([t, j]) => { rr(x, NCOL[j], lx - 22, 754, 22, 12, 6); tx(x, t, lx - 30, 768, FNT(600, 23), NC.mut2); x.font = FNT(600, 23); lx -= 30 + x.measureText(t).width + 26; });
      tx(x, 'الترتيب بنسبة التفعيل داخل الفرع', X, 768, FNT(600, 21), NC.brn, 'left');
      npBars(x, B, X, 790, CW, 546, 0);
      const bw = (CW - 20) / 2; npBestCard(x, best, X + bw + 20, 1350, bw, 324, 1); npCta(x, X, 1350, bw, 324, 1);
      nend(x, img, W, H - 200);
    } else {
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, NC.teal); g.addColorStop(.75, NC.deep); g.addColorStop(1, NC.deep);
      x.save(); x.beginPath(); x.rect(0, 0, W, 147); x.clip(); x.translate(W / 2, 0); x.scale(1.2 * W, 1.4 * 147); x.fillStyle = g; x.fillRect(-1, 0, 2, 1); x.restore(); nlat(x, 0, 0, W, 147);
      nseal(x, img, W - 48 - 40, 73, 80); const kk = 'منصة أسرة الجنيدلي' + (hj ? ' / ' + hj.m : ''); tx(x, kk, W - 48 - 80 - 26, 52, FNT(600, 24), NC.gold2);
      x.font = FNT(700, 58, 'd'); const aw = x.measureText('أين ').width, tr = W - 48 - 80 - 26; tx(x, 'أين ', tr, 118, FNT(700, 58, 'd'), '#fff'); tx(x, 'وصلنا؟', tr - aw, 118, FNT(700, 58, 'd'), NC.gold2);
      const X = 48, CW = W - 96; npKps(x, D.T, X, 173, CW, 194, 1); npBars(x, B, X, 380, CW, 426, 1);
      const bw = (CW - 16) / 2; npBestCard(x, best, X + bw + 16, 820, bw, 184, 0); npCta(x, X, 820, bw, 184, 0);
    }
    return c;
  }
  async function npMake() {
    await npFonts(); if (!STS.d) await stLoad(true); if (!STS.d) throw new Error('nodata');
    const D = npData(), img = await loadImg(S.cfg.logo || ($('.brand img') || {}).src), hj = npHij(), day = ymd(new Date()), out = [];
    if (NPR.t === 'br' || NPR.t === 'pr') { const c0 = NPR.t === 'pr' ? npSub(NPR.pid) : D.B.find(o => o.id === NPR.br); if (!c0) throw new Error('nobr'); const base = 'تقرير-' + (c0.pr ? 'ذرية-' : '') + c0.nm.replace(/\s+/g, '-') + '-' + day;
      out.push([npPage1(c0, D, img, hj), base + '.png']);
      if (!c0.pr && !c0.sons && c0.b && c0.M) { const P = spPeople(), grp = new Map(); c0.M.forEach(n => { if (n === c0.b) return; let k = null; for (let y = n; y; y = y.parent) { if (y === c0.b) break; k = y; } if (k && k !== n || (k === n && n.parent === c0.b)) { if (!grp.has(k)) grp.set(k, []); grp.get(k).push(n); } }); c0.sons = [...grp.entries()].map(([k, L]) => ({ n: k, tot: L.length, a: L.filter(m => P.has(String(m.id))).length })).sort((x, y) => y.tot - x.tot); }
      if (c0.sons && c0.sons.length > 1) out.push([npSons(c0, img), base + '-بيوت.png']);
      if (NPR.top) { try { await window.JNDRx.load(true); } catch (e) { } const tl = npTopList(c0, NPR.topN); if (tl && tl.length) out.push([npTop(c0, tl, img), base + '-متفاعلين.png']); }
      if (NPR.det && c0.M && c0.M.length) { const HS = npHouses(document.createElement('canvas').getContext('2d'), c0.M, true), PG = npPaginate(HS);
        PG.forEach((rows, i) => out.push([npNames(c0, img, rows, i + 2, i === PG.length - 1, HS.length, true), base + '-أفراد-' + (i + 1) + '.png'])); }
      else if (NPR.names && c0.off.length) { const HS = npHouses(document.createElement('canvas').getContext('2d'), c0.off), PG = npPaginate(HS);
        PG.forEach((rows, i) => out.push([npNames(c0, img, rows, i + 2, i === PG.length - 1, HS.length), base + '-' + (i + 2) + '.png'])); } }
    else { out.push([npFam(D, img, hj, 0), 'تقرير-الأسرة-قصة-' + day + '.png']); out.push([npFam(D, img, hj, 1), 'تقرير-الأسرة-مربع-' + day + '.png']);
      if (NPR.top) { try { await window.JNDRx.load(true); } catch (e) { } const tl = npTopList(null, NPR.topN); if (tl && tl.length) out.push([npTop(null, tl, img), 'تقرير-الأسرة-متفاعلين-' + day + '.png']); } }
    const F = []; for (const [c, name] of out) { const blob = await new Promise(ok => c.toBlob(ok, 'image/png')); if (!blob) throw new Error('blob'); const jpg = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .92)); F.push({ blob, jpg, name, w: c.width, h: c.height }); }
    return F;
  }
  const npDl = F => { F.forEach((f, i) => setTimeout(() => { const u = URL.createObjectURL(f.blob), a = document.createElement('a'); a.href = u; a.download = f.name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }, i * 350)); toast(F.length > 1 ? 'نزلت الصور (' + IN(F.length) + ')' : 'نزلت الصورة'); };
  // v68: ملف PDF واحد بصفحات التقرير (صور JPEG مدمجة) وفي أسفل كل صفحة رابط للمنصة قابل للضغط
  async function npPdf(F) {
    const pg = F.filter(f => f.jpg && !(NPR.t === 'fam' && f.w === f.h)); if (!pg.length) return null;
    const enc = new TextEncoder(), parts = [], off = []; let len = 0; const push = b => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); len += u.length; };
    const obj = (n, body) => { off[n] = len; push(n + ' 0 obj\n' + body + '\nendobj\n'); }, K = 0.5, kids = [];
    push('%PDF-1.4\n'); const base = 3;
    for (let i = 0; i < pg.length; i++) { const f = pg[i], by = new Uint8Array(await f.jpg.arrayBuffer()), w = Math.round(f.w * K), h = Math.round(f.h * K), im = base + i * 4, ct = im + 1, an = im + 2, pa = im + 3, c = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
      off[im] = len; push(`${im} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${f.w} /Height ${f.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${by.length} >>\nstream\n`); push(by); push('\nendstream\nendobj\n');
      obj(ct, `<< /Length ${c.length} >>\nstream\n${c}\nendstream`);
      obj(an, `<< /Type /Annot /Subtype /Link /Rect [0 0 ${w} ${Math.round((NP_PV.url ? 600 : 200) * K)}] /Border [0 0 0] /A << /S /URI /URI (${NP_PV.url || NP_URL}) >> >>`);
      obj(pa, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R /Annots [${an} 0 R] >>`); kids.push(pa + ' 0 R'); }
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pg.length} >>`);
    const n = base + pg.length * 4, xr = len; let t = `xref\n0 ${n}\n0000000000 65535 f \n`; for (let i = 1; i < n; i++) t += String(off[i]).padStart(10, '0') + ' 00000 n \n';
    push(t + `trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);
    return { blob: new Blob(parts, { type: 'application/pdf' }), name: F[0].name.replace(/\.png$/, '') + '.pdf', n: pg.length };
  }
  const NP_MSG = 'منصة أسرة الجنيدلي\n' + NP_URL, NP_PV = { note: '', msg: '', title: '', url: '' };
  const npDlOne = (blob, name) => { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
  async function npShare(F, mode) {
    let files, pdf = mode === 'img' ? null : await npPdf(F);
    if (pdf && pdf.n < 2 && mode !== 'pdf') pdf = null;
    files = pdf ? [new File([pdf.blob], pdf.name, { type: 'application/pdf' })] : F.map(f => new File([f.blob], f.name, { type: 'image/png' }));
    const data = { files, text: NP_PV.msg || NP_MSG };
    if (navigator.canShare && navigator.share && navigator.canShare(data)) { try { await navigator.share(data); return; } catch (x) { if (x && x.name === 'AbortError') return; } }
    if (pdf) { npDlOne(pdf.blob, pdf.name); toast('نزل ملف PDF'); return; } npDl(F); }
  async function npDlPdf(F) { const pdf = await npPdf(F); if (!pdf) { npDl(F); return; } npDlOne(pdf.blob, pdf.name); toast('نزل ملف PDF'); }

  // ===== v68: صورة تأكيد الحضور للمناسبة (للمشرف: معاينة وPDF) =====
  const ATT = { busy: false };
  function attDays(d) { return d < 0 ? 'الحضور النهائي' : d === 0 ? 'اليوم' : d === 1 ? 'غداً' : d === 2 ? 'بعد يومين' : 'باقي ' + IN(d) + (d <= 10 ? ' أيام' : ' يوماً'); }
  function attList(e) {
    const X = window.JNDRx, R = X && X.RX; if (!R || !R.ok || !R.p) return null; const id = X.id(e.id), y = [], no = [];
    Object.keys(R.p).forEach(k => { const a = k.split('__'); if (a.length === 3 && a[0] === 'r' && a[1] === id) { (R.p[k] === 'n' ? no : y).push([a[2], R.p[k]]); } });
    y.sort((a, b) => X.rsvN(b[1]) - X.rsvN(a[1]) || rxName(a[0]).localeCompare(rxName(b[0]), 'ar'));
    return { y, no, all: y.reduce((t, r) => t + X.rsvN(r[1]), 0) };
  }
  function attPage(e, L, img, rows, pg, last, names, url) {
    const W = 1080, H = 1920, [c, x] = npCan(W, H), X = 64, CW = W - 128, d = daysTo(e.date), h = sd(() => hp(utc(e.date))) || {}, hs = h.y ? IN(h.d) + ' ' + HMF[h.m - 1] + ' ' + IN(h.y) + 'هـ' : '', ttl = evTitle(e);
    NP_LOGO.v = img;
    let y0;
    if (pg === 1) {
      nbg(x, W, 0, 500); nseal(x, img, W / 2, 126, 140); tx(x, 'تقرير المناسبة', W / 2, 252, FNT(600, 28), NC.gold2, 'center');
      t2(x, 'تأكيد ', FNT(700, 84, 'd'), '#fff', 'الحضور', FNT(700, 84, 'd'), NC.gold2, W / 2, 352, W - 120);
      tx(x, ttl, W / 2, 424, fitF(x, ttl, W - 140, 600, 36), '#CFE0DA', 'center');
      // بطاقة التاريخ ومدة الباقي
      ncard(x, X, 536, CW, 130, 26, '#fff', 1); tx(x, hs, X + CW - 36, 596, FNT(700, 38, 'd'), NC.deep);
      const gr = (() => { try { return IN(new Date(utc(e.date)).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })); } catch (z) { return e.date; } })();
      tx(x, gr, X + CW - 36, 640, FNT(500, 24), '#6B7774');
      const ch = attDays(d), cf = FNT(700, 26); x.font = cf; const cw = x.measureText(ch).width + 48; rr(x, d < 0 ? '#E8E3D6' : '#F1E4C6', X + 36, 568, cw, 56, 28); tx(x, ch, X + 36 + cw / 2, 606, cf, NC.brn, 'center');
      // الأرقام
      const bw = (CW - 40) / 3, items = [[IN(L.all), 'إجمالي الحضور', 'بالمرافقين', NC.deep], [IN(L.y.length), 'ردّوا بالحضور', 'من الأسرة', NC.teal], [IN(L.no.length), 'اعتذروا', 'عن الحضور', '#A4566C']];
      items.forEach((it, i) => { const bx = X + CW - (i + 1) * bw - i * 20; ncard(x, bx, 696, bw, 168, 24, '#fff', 1); x.fillStyle = it[3]; x.fillRect(bx + 24, 696, bw - 48, 6);
        tx(x, it[0], bx + bw / 2, 790, fitF(x, it[0], bw - 30, 700, 64, 'd'), it[3], 'center'); tx(x, it[1], bx + bw / 2, 826, FNT(600, 23), NC.ink, 'center'); tx(x, it[2], bx + bw / 2, 852, FNT(500, 19), '#6B7774', 'center'); });
      const au = (e.au && S.byId[e.au] ? 'خاصة بذرية ' + lineage(S.byId[e.au], 3) : 'مناسبة عامة لأسرة الجنيدلي') + ' · الردود حتى لحظة التجهيز';
      tx(x, au, W / 2, 904, fitF(x, au, CW, 500, 22), '#6B7774', 'center');
      if (names && L.y.length) nsec(x, 'الحاضرون', npCnt(L.y.length, ['اسم واحد', 'اسمان', 'أسماء', 'اسماً']), X, 976, CW, 38);
      y0 = 1012;
    } else {
      nbg(x, W, 0, 290); nseal(x, img, W / 2, 96, 110); tx(x, 'تأكيد الحضور · الصفحة ' + IN(pg), W / 2, 214, FNT(600, 26), NC.gold2, 'center');
      tx(x, ttl, W / 2, 262, fitF(x, ttl, W - 140, 700, 40, 'd'), '#fff', 'center'); y0 = 330;
    }
    const RH = 84; rows.forEach((r, k) => { const yy = y0 + k * RH, hh = RH - 12, cy = yy + hh / 2, n = S.byId[String(r[0]).slice(1)], f = n && n.gender === 'female', nm = n ? npQuad(n) : rxName(r[0]), cn = window.JNDRx.rsvN(r[1]);
      ncard(x, X, yy, CW, hh, 20, k % 2 ? '#fff' : '#FBF7EE', 1); const nx = X + CW - 40; x.beginPath(); x.arc(nx, cy, 20, 0, 7); x.fillStyle = f ? '#F4DCE3' : '#F1E4C6'; x.fill(); tx(x, IN((rows._o || 0) + k + 1), nx, cy + 8, FNT(700, 20), f ? '#A4566C' : NC.brn, 'center');
      tx(x, nm, nx - 20 - 18, cy + 4, fitF(x, nm, CW - 300, 700, 30, 'd'), NC.deep);
      if (cn > 1) { const t = '+' + IN(cn - 1) + ' مرافق'; x.font = FNT(700, 21); const w2 = x.measureText(t).width + 34; rr(x, '#F1E4C6', X + 28, cy - 19, w2, 38, 19); tx(x, t, X + 28 + w2 / 2, cy + 7, FNT(700, 21), NC.brn, 'center'); } });
    if (last) {
      // نفس بطاقة الباركود في التقارير السابقة: الباركود يسار، والعنوان يمين
      const QY = H - 200 - 28 - 146, QH = 146, QS = 118; ncard(x, X, QY, CW, QH, 26, '#fff', 1); nqr(x, X + 22, QY + (QH - QS) / 2, QS, url);
      const rx = X + CW - 34, t1 = 'رابط مناسبتكم'; tx(x, t1, rx, QY + 62, fitF(x, t1, CW - QS - 110, 700, 34, 'd'), NC.deep);
      tx(x, ttl, rx, QY + 104, fitF(x, ttl, CW - QS - 110, 400, 23), NC.mut);
    }
    nend(x, img, W, H - 200); return c;
  }
  async function attMake(e, names) {
    await npFonts(); try { await window.JNDRx.load(true); } catch (z) { } const L = attList(e); if (!L) throw new Error('nodata');
    const img = await loadImg(S.cfg.logo || ($('.brand img') || {}).src), url = NP_URL + '/#ev-' + encodeURIComponent(e.id), out = [], rows = names ? L.y : [], base = 'تأكيد-الحضور-' + String(evTitle(e)).replace(/\s+/g, '-').slice(0, 40) + '-' + ymd(new Date());
    const pg = []; let rest = rows.slice(); while (true) { const k = pg.length, capL = k === 0 ? 6 : 14, cap = k === 0 ? 8 : 16; if (rest.length <= capL) { pg.push([rest, true]); break; } pg.push([rest.slice(0, cap), false]); rest = rest.slice(cap); }
    let o = 0; pg.forEach(([r, last], i) => { r._o = o; o += r.length; out.push([attPage(e, L, img, r, i + 1, last, names, url), base + (pg.length > 1 ? '-' + (i + 1) : '') + '.png']); });
    const F = []; for (const [c, name] of out) { const blob = await new Promise(ok => c.toBlob(ok, 'image/png')), jpg = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .92)); if (!blob) throw new Error('blob'); F.push({ blob, jpg, name, w: c.width, h: c.height }); }
    return F;
  }
  async function attGo(id, k, btn) {
    if (ATT.busy) return; const e = (S.events || []).find(v => String(v.id) === String(id)); if (!e) return; ATT.busy = true; const t0 = btn && btn.innerHTML; if (btn) { btn.disabled = true; btn.textContent = 'جاري التجهيز…'; }
    try { const F = await attMake(e, true); NP_PV.title = 'معاينة تأكيد الحضور'; NP_PV.note = 'فيها أسماء الحاضرين. شاركها مع صاحب المناسبة وأهل بيته فقط. الأرقام حتى لحظة التجهيز، وتقدر تجهّزها من جديد متى ما وصلت ردود.'; NP_PV.url = NP_URL + '/#ev-' + encodeURIComponent(e.id); NP_PV.msg = 'تأكيد حضور: ' + evTitle(e) + '\nرابط المناسبة:\n' + NP_PV.url;
      if (k === 'sh') { await npShare(F); NP_PV.note = ''; NP_PV.msg = ''; NP_PV.title = ''; NP_PV.url = ''; } else npPreview(F); }
    catch (z) { toast(String(z && z.message) === 'nodata' ? 'ما وصلت الردود، جرّب مرة ثانية' : 'ما تجهّز التقرير، جرّب مرة ثانية'); }
    ATT.busy = false; if (btn) { btn.disabled = false; btn.innerHTML = t0; }
  }
  async function npGo(k) {
    if (NPR.busy) return; NPR.busy = true; npPaint(); let F;
    try { F = await npMake(); } catch (e) { NPR.busy = false; npPaint(); toast(String(e && e.message) === 'nodata' ? 'ما وصلت الأرقام، جرّب مرة ثانية' : 'ما تجهّز التقرير، جرّب مرة ثانية'); return; }
    NPR.busy = false; npPaint(); if (k === 'sh') { npShare(F); return; } npPreview(F);
  }
  function npPreview(F) {
    const U = F.map(f => URL.createObjectURL(f.blob)), ret = document.activeElement, old = $('#np-sh'); if (old) old.remove();
    const d = document.createElement('div'); d.className = 'sh'; d.id = 'np-sh'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'np-h');
    d.innerHTML = `<div class="sh-c"><div class="sh-grip"></div><div class="sh-h"><h3 id="np-h">${NP_PV.title || 'معاينة التقرير'}</h3><button type="button" class="sh-x" data-x aria-label="إغلاق">${sv('xmark')}</button></div>
      <div class="v82pvs">${F.map((f, i) => `<figure><img class="v82pv${f.h > f.w ? ' stq' : ''}" src="${U[i]}" alt="صورة التقرير ${IN(i + 1)} من ${IN(F.length)}"><figcaption>${F.length > 1 ? (NPR.t === 'fam' ? (f.h > f.w ? 'قصة' : 'مربع') : 'الصفحة ' + IN(i + 1)) : ''}</figcaption></figure>`).join('')}</div>
      <p class="v62note">${sv('lock')}<span>${NP_PV.note ? NP_PV.note : NPR.det && NPR.t !== 'fam' ? 'فيها أسماء الأفراد وحالة كل واحد. شاركها مع أهل البيت فقط، ولا ترسلها في قروب الأسرة العام.' : NPR.t === 'pr' && !NPR.names ? 'أرقام ذرية الشخص ونسبه الرباعي فقط، ورمز QR لرابط المنصة.' : NPR.t === 'fam' ? 'أرقام مجمّعة وأسماء فروع فقط، ورمز QR لرابط المنصة.' : NPR.names ? 'صفحة الأسماء فيها أسماء من لم يفعّل من الفرع. شاركها مع أهل الفرع فقط.' : 'أرقام الفرع فقط، بلا أسماء أفراد وبلا رابط.'}</span></p>
      <div class="adrow2"><button type="button" class="abtn gold" data-sh="share">${sv('share')}${F.length > 1 ? 'شارك PDF' : 'شارك الصورة'}</button><button type="button" class="abtn line" data-sh="dl">${sv('down')}${F.length > 1 ? 'نزّل PDF' : 'نزّلها'}</button></div>${F.length > 1 ? '<button type="button" class="abtn line" data-sh="img" style="width:100%;margin-top:8px">أو شاركها كصور منفصلة</button>' : ''}</div>`;
    const close = () => { NP_PV.note = ''; NP_PV.msg = ''; NP_PV.title = ''; NP_PV.url = ''; d.remove(); U.forEach(u => URL.revokeObjectURL(u)); document.removeEventListener('keydown', kd, true); if (!$('.sh')) document.body.classList.remove('sh-open'); try { ret && ret.isConnected && ret.focus({ preventScroll: true }); } catch (e) { } };
    const kd = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
    d.onclick = e => { if (e.target === d || e.target.closest('[data-x]')) { close(); return; } const b = e.target.closest('[data-sh]'); if (!b) return; if (b.dataset.sh === 'dl') { if (F.length > 1) npDlPdf(F); else npDl(F); } else if (b.dataset.sh === 'img') npShare(F, 'img'); else npShare(F); };
    document.body.appendChild(d); document.body.classList.add('sh-open'); document.addEventListener('keydown', kd, true);
    setTimeout(() => { const b = $('[data-sh="share"]', d); try { b && b.focus({ preventScroll: true }); } catch (e) { } }, 30);
  }
  const CSS62D = `.v82lead{margin:2px 2px 12px;font-size:13.5px;line-height:1.7;color:var(--muted)}
.v82cd{background:#fff;border-radius:20px;padding:16px;margin-bottom:14px;box-shadow:0 3px 14px rgba(29,42,41,.06)}
.v82h{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15.5px;margin-bottom:12px;color:#1C4448}.v82h svg{width:20px;height:20px;color:#2D6369;flex:none}
.v82seg{display:grid;grid-template-columns:1fr 1fr 1fr;background:#F1EAD8;border-radius:14px;padding:4px;gap:4px}
.v82seg button{min-height:44px;border:0;border-radius:11px;background:transparent;font:inherit;font-weight:600;font-size:13.5px;color:#4C5E5B;cursor:pointer}
.v82seg button[aria-pressed="true"]{background:#2D6369;color:#fff;box-shadow:0 2px 8px rgba(45,99,105,.3)}
.v82in{flex:1;min-width:0;min-height:46px;border:0;background:transparent;font:inherit;font-weight:600;font-size:15px;color:#1D2A29;padding:0 14px;border-radius:14px}
.v82res{display:flex;flex-direction:column;gap:6px;margin-top:8px}.v82res button{display:flex;flex-direction:column;align-items:flex-start;text-align:start;gap:2px;min-height:48px;padding:9px 14px;border:1px solid #E2D6B9;border-radius:14px;background:#fff;font:inherit;color:#1D2A29;cursor:pointer}.v82res button b{font-size:14.5px;line-height:1.5}.v82res button small{font-size:12.5px;color:#8E7038}
.v82pk{display:flex;align-items:center;gap:10px;margin-top:10px;padding:12px 14px;border-radius:14px;background:#EAF1EF}.v82pk b{display:block;font-size:14.5px;color:#1C4448;line-height:1.5}.v82pk small{display:block;font-size:12.5px;color:#4C5E5B}
.v82sel{position:relative;display:flex;align-items:center;margin-top:10px;min-height:48px;border:1px solid #E2D6B9;border-radius:14px;background:#fff}
.v82sel select{flex:1;min-width:0;min-height:46px;border:0;background:transparent;font:inherit;font-weight:600;font-size:15px;color:#1D2A29;padding:0 14px 0 40px;appearance:none;-webkit-appearance:none;border-radius:14px}
.v82sel .v79chv{width:18px;height:18px;position:absolute;top:50%;margin-top:-9px;inset-inline-end:12px;pointer-events:none;color:#8E7038}
.v82sel:focus-within{border-color:var(--gold)}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.v82tg{display:flex;align-items:center;gap:12px;min-height:56px;margin-top:6px;border-top:1px solid #F0E9DA;padding-top:6px;cursor:pointer}
.v82tg>span:nth-child(2){flex:1;min-width:0}.v82tg b{font-size:14.5px;display:block;color:#1D2A29}.v82tg small{font-size:12.5px;color:#6B7774}
.v82ic{width:38px;height:38px;border-radius:12px;background:#EAF1EF;color:#2D6369;display:grid;place-items:center;flex:none}.v82ic svg{width:19px;height:19px}
.v82tg input{position:absolute;opacity:0;width:1px;height:1px}
.v82tg>i{width:50px;height:30px;border-radius:99px;background:#D5CFC1;position:relative;flex:none;transition:background .2s}
.v82tg>i::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:inset-inline-start .2s}
.v82tg input:checked+i{background:#2D6369}.v82tg input:checked+i::after{inset-inline-start:23px}
.v82tg input:focus-visible+i{outline:2px solid var(--gold);outline-offset:2px}
.v82sub{margin:12px 2px 0;font-size:13px;line-height:1.7;color:#6B7774}
.v82xls{width:100%;margin-top:10px;min-height:48px;border:0;border-radius:14px;background:#F6EBD3;color:#6E5427;display:flex;align-items:center;gap:8px;padding:8px 14px;font:inherit;font-weight:600;font-size:14px;text-align:start;cursor:pointer}
.v82xls svg{width:18px;height:18px;flex:none}.v82xls:disabled{opacity:.7;cursor:default}
.v68att{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0 6px}.v68att .abtn{flex:1 1 130px;min-height:44px;font-size:13.5px;justify-content:center}.v68att .abtn svg{width:18px;height:18px}
.v82btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}
.v82bt{min-height:52px;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-weight:700;font-size:15.5px;cursor:pointer}.v82bt svg{width:20px;height:20px}
.v82bt.o{border:1.5px solid #2D6369;color:#2D6369;background:#fff}.v82bt.f{border:0;background:#2D6369;color:#fff;box-shadow:0 4px 12px rgba(45,99,105,.3)}
.v82bt:disabled{opacity:.6;cursor:progress}
.v82def{display:inline-block;font-size:11.5px;color:#8E7038;background:#F6EBD3;border-radius:99px;padding:2px 9px;margin-inline-start:2px;font-weight:600}
.v82tw{overflow-x:auto}
.v82t{width:100%;border-collapse:collapse;font-size:14px}.v82t th{font-size:12px;color:#6B7774;font-weight:600;text-align:start;padding:0 4px 8px}
.v82t td{padding:9px 4px;border-top:1px solid #F0E9DA;font-weight:700;color:#2D6369;vertical-align:top}.v82t td:first-child{color:#1C4448;overflow-wrap:anywhere}.v82t td:first-child b{color:#8E7038;margin-inline-end:4px}
.v82t td small{display:block;font-weight:400;color:#6B7774;font-size:11.5px}.v82t tr.hl td{background:#FBF6EA}
.v82note{display:flex;gap:8px;font-size:12.5px;color:#6B7774;line-height:1.7;margin:12px 0 0}.v82note svg{width:17px;height:17px;color:#8E7038;margin-top:3px;flex:none}
.v82tl{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}.v82tl li{display:flex;justify-content:space-between;gap:10px;align-items:baseline;background:#fff;border:1px solid var(--line,#F0E9DA);border-radius:12px;padding:8px 12px}.v82tl b{font-size:13.5px}.v82tl small{color:#6B6A5E;font-size:12px;white-space:nowrap}.v82tn{font-size:12px;color:#6B6A5E;margin:8px 2px 0}
.as-sub{margin:-4px 0 8px;padding:6px 14px 2px;border-inline-start:3px solid #E2C483;background:rgba(201,164,92,.07);border-radius:12px}.as-sub h5{margin:6px 0 2px;font-size:12.5px;color:#8E7038}.as-sub .mm-sw{margin:0;border:0;background:none;box-shadow:none;padding:0}.as-sub .rxa-n{margin:4px 0 8px;font-size:12px}.as-sub .rxa-n svg{width:15px;height:15px;vertical-align:-3px;margin-inline-end:4px;flex:none}
.v82pvs{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px}
.v82pvs figure{margin:0;flex:0 0 auto;width:min(78vw,320px);scroll-snap-align:center;text-align:center}
.v82pvs figure:only-child{margin-inline:auto}
.v82pv{display:block;width:100%;height:auto;border-radius:14px;box-shadow:0 4px 16px rgba(28,68,72,.15)}
.v82pvs figcaption{font-size:12.5px;color:#6B7774;margin-top:6px;min-height:1em}`;
  if (!document.getElementById('adm-css-62d')) { const st = document.createElement('style'); st.id = 'adm-css-62d'; st.textContent = CSS62D; document.head.appendChild(st); }
  const CSS62 = ".v79f .adr .v79chv{width:20px;height:20px;flex:none;color:var(--muted);transition:transform .2s}\n.v79f .adr[aria-expanded=\"true\"] .v79chv{transform:rotate(180deg)}\n.v79f>.adx{padding-top:4px}\n.v79f>.adx>.atl{margin-top:0;border:0;padding:6px 2px 2px;background:transparent}\n.v79f>.adx>.atl>.atl-h{display:none}\n.v79f>.adx>.atl.pn-sec{padding:6px 2px 2px}\n.v79new{display:inline-block;margin-inline-start:6px;padding:1px 8px;border-radius:999px;background:#F3E6C4;color:#7A5A16;font-size:12px;font-weight:700;font-style:normal;vertical-align:middle}\n.v79g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}\n.v79t{border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:#fff}\n.v79t b{display:block;font-size:22px;color:var(--g-dark);font-variant-numeric:tabular-nums}.v79t small{color:var(--muted);font-size:12px}\n.v79bar{display:flex;gap:2px;height:10px;border-radius:6px;overflow:hidden;margin-top:12px;background:#EFE8D6}\n.v62go{margin-top:12px}\n/* أشرطة v62 المعتمدة: بلاطات مدمجة منتظمة، والمختار تعبئة مصمتة */\n.v62seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:7px;margin-top:10px}\n.v62seg button{min-height:44px;padding:7px 8px;border-radius:12px;background:#FBF8F1;border:1px solid #EADFC4;font:inherit;font-size:13px;font-weight:700;color:#2D6369;cursor:pointer;white-space:nowrap}\n.v62seg button[aria-pressed=true]{background:#1C4448;border-color:#1C4448;color:#fff}\n.v62seg button:focus-visible,.v62k button:focus-visible,.v62fmt button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}\n.v62k{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-top:10px}\n.v62k button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:52px;padding:6px 2px;border-radius:12px;background:#FBF8F1;border:1px solid #EADFC4;font:inherit;color:#2D6369;cursor:pointer}\n.v62k button b{font-size:16px;font-variant-numeric:tabular-nums;line-height:1.3}\n.v62k button small{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;white-space:nowrap}\n.v62k button small i{width:7px;height:7px;border-radius:2px;flex:none}\n.v62k button[aria-pressed=true]{background:#1C4448;border-color:#1C4448;color:#fff}.v62k button[aria-pressed=true] small{color:#EBD39A}\n.v62card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:14px;margin-top:10px}\n.v62h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}\n.v62h b{display:inline-flex;align-items:center;gap:6px;font-size:15px;color:var(--ink);min-width:0}\n.v62h b svg{width:18px;height:18px;color:var(--g-dark);flex:none}\n.v62h em{flex:none;font-style:normal;font-size:12px;font-weight:700;color:#7A5A16;background:#F6EBCF;border-radius:99px;padding:3px 10px;white-space:nowrap}\n.v62h em.n{background:none;padding:0;color:#8E7038}\n.v62br{display:flex;align-items:center;gap:8px;min-height:48px;margin-top:10px;padding:0 12px;border-radius:14px;border:1.5px solid #2D6369;background:#fff;font-size:14px;font-weight:700;color:var(--ink)}\n.v62br svg{width:18px;height:18px;color:var(--g-dark);flex:none}\n.v62br span{flex:none}\n.v62br select{flex:1;min-width:0;min-height:46px;border:0;background:none;font:inherit;font-size:16px;font-weight:700;color:var(--g-dark);outline:0;cursor:pointer}\n.v62q{margin-top:10px}\n.v62r{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #EEF1EE}\n.v62h+.v62r{border-top-color:var(--line)}\n.v62av{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#E6EFEC;color:var(--g-dark);font-weight:700;font-size:16px}\n.v62av.f{background:#F6E3EA;color:#84304F}\n.v62rt{flex:1;min-width:0}.v62rt b{display:block;font-size:14px;line-height:1.55;color:var(--ink);overflow-wrap:anywhere}.v62rt small{display:block;font-size:12.5px;color:var(--muted)}\n.v62tags{flex:none;display:flex;flex-direction:column;gap:4px;align-items:flex-end}\n.v62tags i{font-style:normal;font-size:12px;font-weight:700;color:#2F6B5F;background:#E8F2ED;border-radius:99px;padding:3px 10px}\n.v62add{flex:none;min-height:44px;min-width:56px;padding:0 12px;border-radius:99px;border:0;background:#E8F2ED;color:#1F5A4E;font:inherit;font-size:13px;font-weight:700;cursor:pointer}\n.v62d{flex:none;font-size:12.5px;color:var(--muted)}\n.v62x{display:flex;align-items:center;justify-content:space-between;gap:10px}.v62x b{font-size:14px;color:var(--ink)}.v62x .abtn{min-height:44px;flex:none}\n.v62note{display:flex;gap:8px;align-items:flex-start;margin:10px 2px 0;font-size:12.5px;line-height:1.7;color:var(--muted)}\n.v62note svg{width:16px;height:16px;flex:none;margin-top:4px}\n.v62live{display:flex;align-items:center;gap:6px;margin:10px 2px 0;font-size:12px;color:var(--muted)}\n.v62live i,.ad-live i{width:8px;height:8px;border-radius:50%;background:#3FA672;box-shadow:0 0 0 3px rgba(63,166,114,.18);flex:none}\n.v62live.off i,.ad-live.off i{background:#A8B0AD;box-shadow:none}\n.ad-live{display:flex;align-items:center;gap:6px;margin:4px 0 0;font-size:12px;color:#CFE0DA}\n.v62vi>small{font-size:13px;color:var(--muted)}\n.v62big{display:flex;align-items:baseline;gap:10px;margin-top:2px}\n.v62big b{font-size:40px;font-weight:700;color:var(--g-dark);font-variant-numeric:tabular-nums;line-height:1.2}\n.v62big span{display:inline-flex;align-items:center;gap:2px;font-size:13px;font-weight:700}.v62big span svg{width:14px;height:14px}\n.v62big .up{color:#2F7A5A}.v62big .dn{color:#A8432C}\n.v62cmp{display:block;font-size:12.5px;color:var(--muted)}\n.v62bars{display:flex;align-items:flex-end;gap:4px;height:170px;margin-top:14px;padding-bottom:22px;position:relative}\n.v62bars>div{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;position:relative}\n.v62bars i{display:block;width:100%;max-width:38px;border-radius:8px 8px 3px 3px;background:#C4DAD3}\n.v62bars .on i{background:#2D6369}\n.v62bars em{font-style:normal;font-size:12px;font-weight:700;color:var(--g-dark);margin-bottom:3px}\n.v62bars small{position:absolute;bottom:-20px;font-size:12px;color:var(--muted);white-space:nowrap}\n.v62bars .on small{color:var(--g-dark);font-weight:700}\n.v62g2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}\n.v62t{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px}\n.v62t small{display:block;font-size:12px;color:var(--muted)}.v62t b{display:block;font-size:24px;color:var(--g-dark);font-variant-numeric:tabular-nums}\n@keyframes v62p{0%{box-shadow:0 0 0 0 rgba(201,164,92,.75);background:rgba(243,230,196,.9)}100%{box-shadow:0 0 0 14px rgba(201,164,92,0);background:transparent}}\n.v62p{animation:v62p 1.6s ease-out;border-radius:8px}\n@media (prefers-reduced-motion:reduce){.v62p{animation:none}}\n/* التقرير */\n.v62lead{margin:8px 2px 0;font-size:13px;line-height:1.7;color:var(--muted)}\n.v62sub2{margin:8px 2px 0;font-size:12.5px;color:var(--muted)}\n.v62sws{display:grid}\n.v62sw{display:flex;align-items:center;gap:12px;min-height:58px;cursor:pointer;position:relative}\n.v62sws .v62sw+.v62sw{border-top:1px solid #EEF1EE}\n.v62sw>svg{width:20px;height:20px;color:var(--g-dark);flex:none}\n.v62sw span{flex:1;min-width:0}.v62sw b{display:block;font-size:14px;color:var(--ink)}.v62sw small{display:block;font-size:12.5px;color:var(--muted);line-height:1.6}\n.v62sw input{position:absolute;opacity:0;pointer-events:none}\n.v62sw>i{flex:none;width:48px;height:28px;border-radius:99px;background:#CFC9BB;position:relative;transition:background .2s}\n.v62sw>i::after{content:'';position:absolute;top:3px;inset-inline-start:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.2);transition:transform .2s}\n.v62sw input:checked+i{background:var(--g-dark)}.v62sw input:checked+i::after{transform:translateX(-20px)}\n[dir=ltr] .v62sw input:checked+i::after{transform:translateX(20px)}\n.v62sw input:focus-visible+i{outline:3px solid var(--gold);outline-offset:2px}\n.v62off{font-style:normal;font-size:12px;font-weight:700;color:#7A5A16;background:#F3E6C4;border-radius:99px;padding:1px 8px;margin-inline-start:6px}\n.v62rank.on{border-color:#E6D3A2}\n.v62lb{margin:10px 2px 0;font-size:13px;font-weight:700;color:var(--ink)}\n.v62fair{margin-top:12px;padding:4px 14px;border-radius:16px;background:#1C4448}\n.v62fair .v62sw b{color:#fff}.v62fair .v62sw small{color:#CFE0DA}.v62fair .v62sw>svg{color:#E3C98E}\n.v62fair .v62sw input:checked+i{background:#C9A866}\n.v62fmt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}\n.v62fmt button{display:flex;align-items:center;gap:10px;min-height:60px;padding:8px 12px;border-radius:14px;border:1.5px solid var(--line);background:#fff;font:inherit;text-align:start;cursor:pointer;color:var(--ink)}\n.v62fmt button svg{width:22px;height:22px;color:var(--g-dark);flex:none}\n.v62fmt button b{display:block;font-size:14px}.v62fmt button small{display:block;font-size:12px;color:var(--muted)}\n.v62fmt button[aria-pressed=true]{border-color:#1C4448;background:#EEF4F2;box-shadow:inset 0 0 0 1px #1C4448}\n.v62act{display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:12px}.v62act .abtn.line{padding:0 20px}\n.v62pv{display:block;height:auto;width:100%;max-width:340px;margin:0 auto;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.18)}\n.v62pv.stq{max-width:260px}\n.pn-ka .pn-ki{background:#F6EBCF;color:#7A5A16}\n";
  const ADM_CSS_AT = [".ad-q{display:flex;align-items:center;gap:8px;height:44px;padding:0 12px;border-radius:14px;background:#F4F6F4;border:1.5px solid transparent}\n.ad-q:focus-within{border-color:var(--gold);background:#fff}\n.ad-q svg{width:17px;height:17px;fill:none;stroke:var(--muted);stroke-width:2} .ad-q input{flex:1;border:0;outline:0;background:none;font-family:inherit;font-size:14px}\n.ad-list{margin-top:6px}\n.ad-row{display:flex;align-items:center}\n.ad-row+.ad-row{border-top:1px solid #EEF1EE}\n.ad-av,.ad-d{flex-shrink:0;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;align-content:center;background:#E6EFEC;color:var(--g-dark);font-family:var(--display);font-size:18px;line-height:1}\n  .ad-d small{font-family:inherit} \n.ad-img{flex-shrink:0;width:40px;height:40px;border-radius:12px;object-fit:cover;object-position:top}\n.ad-rt{flex:1;min-width:0} .ad-rt b{display:block;font-size:14px;color:var(--ink)} .ad-rt small{display:block;font-size:12.5px;color:var(--muted);line-height:1.6}\n.ad-btns{display:flex;flex-shrink:0}\n.ad-btns button{width:32px;height:32px;border-radius:10px;border:1px solid var(--line);background:#fff;cursor:pointer;font-size:14px;color:var(--g-dark)}\n.ad-btns button.del{color:#B04A32} .ad-btns button.armed{width:auto;padding:0 10px;background:#C0533A;color:#fff;font-family:inherit;font-size:12px}\n.ad-empty{text-align:center;color:var(--muted);font-size:13px;padding:14px 0;margin:0}\n.ad-more{width:100%;margin-top:8px;height:38px;border-radius:12px;border:1px dashed var(--line);background:none;font-family:inherit;color:var(--g);cursor:pointer}", ".ad-date{display:flex;align-items:center;gap:6px;margin:2px 0 0;font-size:12.5px;color:#CFE0DA}\n.ad-date svg{width:15px;height:15px;flex:none;color:#E3C98E}\n\n/* 3) أرقام المنصة: شريط داكن واحد بفواصل رفيعة */\n.ad-k2{display:grid;grid-template-columns:1fr 1fr 1.35fr 1fr;margin:14px 0 0;padding:0;border-radius:16px;\n  background:rgba(10,30,32,.22);border:1px solid rgba(255,255,255,.09)}\n.ad-k2>div{position:relative;display:flex;flex-direction:column-reverse;align-items:center;justify-content:center;padding:10px 2px 9px;text-align:center}\n.ad-k2>div+div::before{content:'';position:absolute;inset-inline-start:0;top:24%;bottom:24%;width:1px;background:rgba(255,255,255,.14)}\n.ad-k2 dt{font-size:12px;line-height:1.4;color:#D6E4DF;white-space:nowrap}\n.ad-k2 dd{margin:0;font-family:var(--num,var(--font));font-weight:700;font-size:22px;line-height:1.2;color:#F1E0B8;font-variant-numeric:lining-nums tabular-nums}\n\n/* 4) حالة التأكيد: شريط نسبة + ثلاثة أزرار تفتح «الشجرة» مفلترة */\n.ad-st2{margin-top:12px}\n.ad-st2-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 2px 6px;font-size:12px;color:#CFE0DA}\n.ad-st2-h b{font-weight:700;color:#fff}\n.ad-bar{display:flex;gap:2px;height:6px;border-radius:99px;overflow:hidden;background:rgba(255,255,255,.12)}\n.ad-bar i{display:block;height:100%;min-width:3px}\n.ad-bar .ok,.ad-st2 .ast-ok i{background:#7BD0A8} .ad-bar .pr,.ad-st2 .ast-pr i{background:#E3C27A} .ad-bar .un,.ad-st2 .ast-un i{background:#F29A8C}\n.ad-st2-b{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}\n.ad-st2 button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:4px 6px;border-radius:12px;\n  border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#E3F0EB;font:inherit;cursor:pointer;transition:background .2s,transform .15s}\n.ad-st2 button:hover{background:rgba(255,255,255,.14)} .ad-st2 button:active{transform:scale(.97)}\n.ad-st2 button i{width:8px;height:8px;border-radius:50%;flex:none}\n.ad-st2 button b{font-family:var(--num,var(--font));font-size:16px;font-weight:700;color:#F1E0B8;font-variant-numeric:lining-nums tabular-nums}\n.ad-st2 button small{display:inline-flex;align-items:center;gap:5px;font-size:12px;white-space:nowrap}\n.ad-st2 button[aria-pressed=true]{background:#FFFEFA;border-color:#FFFEFA;color:var(--ink)} .ad-st2 button[aria-pressed=true] b{color:var(--g-dark)}\n\n/* 5) شريط «حالة اليوم» أسفل البطاقة: يفتح قسم «بانتظارك» */\n.ad-wait{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:8px 16px;border:0;border-top:1px solid rgba(227,201,142,.28);\n  background:linear-gradient(90deg,rgba(201,168,102,.10),rgba(201,168,102,.22));color:#FFFEFA;font:inherit;font-size:13.5px;font-weight:700;text-align:start;cursor:pointer}\n.ad-wait:hover{background:rgba(201,168,102,.28)}\n.ad-wait .w-ic{flex:none;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:#C9A866;color:#1C4448}\n.ad-wait .w-ic svg{width:17px;height:17px}\n.ad-wait span{flex:1;min-width:0} .ad-wait small{display:block;font-size:12px;font-weight:500;color:#E7D8B4;text-wrap:balance} .ad-wait small .nw{white-space:nowrap}\n.ad-wait .w-go{width:18px;height:18px;flex:none;color:#E3C98E}\n[dir=ltr] .ad-wait .w-go{transform:scaleX(-1)}\n.ad-wait.calm{cursor:default;background:rgba(255,255,255,.05);border-top-color:rgba(255,255,255,.10)}\n.ad-wait.calm .w-ic{background:rgba(123,208,168,.18);color:#7BD0A8}\n\n/* الشريط السفلي .adt يبقى كما هو؛ نقرّبه من البطاقة */\n.ad-hero+.adt{margin-top:-2px}", ".adt{position:sticky;top:env(safe-area-inset-top);z-index:20;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;\n  margin:0 -16px 14px;padding:8px 16px;background:rgba(251,249,243,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}\n.adt button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;padding:4px 2px;\n  border:0;border-radius:14px;background:none;font:inherit;font-size:13px;font-weight:600;color:var(--muted);cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}\n.adt button svg{width:20px;height:20px}\n.adt button[aria-selected=true]{background:var(--g-dark);color:#fff}\n.adt button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}\n.adt-n{position:absolute;top:2px;inset-inline-end:auto;inset-inline-start:calc(50% + 14px);min-width:20px;height:20px;padding:0 5px;border-radius:99px;background:#C0533A;color:#fff;\n  font-style:normal;font-size:12px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 0 0 2px var(--paper)}\n.adt button[aria-selected=true] .adt-n{box-shadow:0 0 0 2px var(--g-dark)}\n@media (max-width:340px){.adt button{font-size:12.5px}.adt-n{inset-inline-end:auto;inset-inline-start:calc(50% + 12px)}}\n/* عنوان القسم */\n.adp-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:4px 2px 10px}\n.adp-h h2{margin:0;font-size:17px;color:var(--ink)}\n.adp-h small{font-size:12.5px;color:var(--muted);text-align:end}\n.adp-sub{margin:22px 2px 8px;font-size:13px;font-weight:700;color:var(--gold-dark);display:flex;align-items:center;gap:8px}\n.adp-sub::after{content:'';flex:1;height:1px;background:var(--line)}\n.adp>.adp-sub:first-child{margin-top:4px}\n/* 3) بطاقة الطلب الموحدة */\n.rq2{scroll-margin-top:84px;background:#fff;border:1px solid var(--line);border-radius:18px;padding:14px 14px 12px;box-shadow:var(--shadow-s)}\n.rq2+.rq2{margin-top:10px}\n.rq2.dec{background:#FBFAF6}\n.rq2-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.rq2-k{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 12px;border-radius:99px;background:var(--gold-soft);color:var(--gold-dark);font-size:12.5px;font-weight:700}\n.rq2-k svg{width:15px;height:15px}\n.rq2-k.k-sug{background:#E8F2ED;color:#2F6B5F}\n.rq2-rv{font-size:12px;font-weight:700;color:#7E6332;border:1px dashed #E6D3A2;border-radius:99px;padding:3px 9px}\n.rq2-t{margin-inline-start:auto;font-size:12.5px;color:var(--muted);white-space:nowrap}\n.rq2 h4{margin:10px 0 4px;font-size:16px;line-height:1.6;color:var(--g-dark);overflow-wrap:anywhere}\n.rq2-d{margin:6px 0 0;display:grid;gap:4px}\n.rq2-d div{display:grid;grid-template-columns:20px 1fr;gap:6px;align-items:start;font-size:13.5px;line-height:1.7;color:var(--ink);overflow-wrap:anywhere}\n.rq2-d svg{width:16px;height:16px;margin-top:4px;color:var(--gold)}\n.rq2-d .nw{white-space:nowrap}\n.rq2-q{margin:8px 0 0;padding:10px 12px;border-radius:12px;background:var(--paper);font-size:13.5px;line-height:1.8;color:var(--ink);overflow-wrap:anywhere;white-space:pre-line}\n.rq2-by{display:flex;align-items:center;gap:6px;margin:10px 0 0;font-size:13px;color:var(--muted);line-height:1.6}\n.rq2-by span{min-width:0;overflow-wrap:anywhere}\n.rq2-by b{color:var(--ink);font-weight:600}\n.rq2-by svg{width:16px;height:16px;flex:none}\n.rq2 .rq-cf{margin:10px 0 0}\n.rq2-wa{display:flex;align-items:center;gap:8px;margin-top:10px;padding:6px 6px 6px 12px;border-radius:14px;background:#EEF5F1;border:1px solid #D3E6DC}\n.rq2-wa>svg{width:18px;height:18px;color:#2F6B5F;flex:none;margin-inline-start:4px}\n.rq2-wa>span{flex:1;min-width:0;font-size:13px;font-weight:600;color:#2F6B5F;line-height:1.5}\n.rq2-wa>span small{display:block;font-weight:400;color:#4E6B62;text-align:start}\n.rq2-wa>span small a{color:#1F5A4E}\n.rq2-wa .rq-wa{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:11px;background:#fff;border:1.5px solid #BFDCCD;color:#1F5A4E;font-size:13.5px;font-weight:700;text-decoration:none;white-space:normal;text-align:center;line-height:1.3}\n.rq2-wa .rq-wa[hidden]{display:none}\n.rq2-res{display:flex;align-items:center;gap:8px;margin:10px 0 0;padding:10px 12px;border-radius:12px;font-size:13.5px;font-weight:600;line-height:1.6}\n.rq2-res svg{width:18px;height:18px;flex:none}\n.rq2-res.ok{background:#EEF5F1;color:#2F6B5F}.rq2-res.no{background:#FBEDEA;color:#8F3A26}\n.rq2-a{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:8px;margin-top:12px}\n.rq2-a.one{grid-template-columns:1fr}\n.rq2-a button{min-height:44px;border-radius:12px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 6px;line-height:1.25}\n.rq2-a button svg{width:17px;height:17px;flex:none}\n.rq2-a .ok{border:0;background:var(--g-dark);color:#fff}\n.rq2-a .no{border:1.5px solid #EFCFC6;background:#FBEDEA;color:#A8432C}\n.rq2-a .no[aria-expanded=true]{background:#A8432C;border-color:#A8432C;color:#fff}\n.rq2-a .more{border:1.5px solid var(--line);background:#fff;color:var(--g-dark)}\n.rq2-a .more[aria-expanded=true]{background:#E6EFEC;border-color:#BFD3CE;color:var(--g-dark)}", ".rq2-a button:disabled{opacity:.6;cursor:default}\n/* «التفاصيل» */\n.rq2-x{margin-top:10px;padding:12px;border-radius:14px;background:var(--paper);border:1px solid var(--line);display:grid;gap:10px}\n.rq2-x dl{margin:0;display:grid;gap:6px}\n.rq2-x dl div{display:flex;gap:10px;font-size:13px;line-height:1.6}\n.rq2-x dt{flex:none;min-width:84px;color:var(--muted)}\n.rq2-x dd{margin:0;min-width:0;color:var(--ink);overflow-wrap:anywhere}\n.rq2-x dd a{color:var(--g-dark);font-weight:700}\n.rq2-cc{display:grid;place-items:center;min-height:120px;border-radius:12px;background:#fff;border:1px dashed var(--line);color:var(--muted);font-size:13px;overflow:hidden}\n.rq2-cc img{display:block;width:100%;max-width:340px;height:auto;border-radius:10px}\n.rq2-rvh{display:block;margin-top:-4px;font-size:12.5px;color:var(--muted);text-align:center}\n.rq2-rvn{margin:0;font-size:13px;color:#7E6332;font-weight:600}\n/* أسباب الرفض الثابتة: قائمة عمودية، كل سبب سطر 44px */\n.rj.rj2{scroll-margin-bottom:calc(var(--bnav,68px) + 28px + env(safe-area-inset-bottom));scroll-margin-top:84px;margin-top:10px;padding:12px;border-radius:14px;background:#FFF8F6;border:1.5px solid #F0D5CD}\n.rj2 legend{float:right;width:100%;margin:0 0 8px;padding:0;font-size:13.5px;font-weight:700;color:#8F3A26}\n.rj2 legend small{display:block;font-weight:400;font-size:12.5px;color:#7A5A52}\n.rj2-l{clear:both;display:grid;gap:6px}\n.rj2-l label{display:flex;align-items:center;gap:10px;min-height:44px;padding:4px 12px;border-radius:12px;background:#fff;border:1.5px solid #F0DDD7;font-size:14px;line-height:1.45;cursor:pointer}\n.rj2-l input{width:20px;height:20px;accent-color:#A8432C;flex:none;margin:0}\n.rj2-l label:has(input:checked){border-color:#A8432C;background:#FDF1EE;font-weight:700}\n.rj2 .rj-o{margin-top:8px}\n.rj2-ol{display:block;font-size:13px;font-weight:700;color:#8F3A26}\n.rj2-ol input{display:block;width:100%;min-height:48px;margin-top:6px;padding:0 12px;border:1.5px solid #F0DDD7;border-radius:12px;font:inherit;font-size:16px;background:#fff}\n.rj2 .rj-e{margin:6px 0 0;font-size:12.5px;color:#8F3A26}\n.rj2-a{display:grid;grid-template-columns:1.35fr 1fr;gap:8px;margin-top:10px}\n.rj2-a button{min-height:44px;border-radius:12px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}\n.rj2-a .go{border:0;background:#A8432C;color:#fff}\n.rj2-a .go:disabled{background:#E9D3CD;color:#6E4F47;cursor:not-allowed}\n.rj2-a .bk{border:1.5px solid var(--line);background:#fff;color:var(--ink)}\n/* الصف القابل للفتح (موحد في كل الأقسام) */\n.adf{scroll-margin-top:84px}", ".al.al-col{flex-wrap:wrap;padding:12px}\n.al.al-col>span{flex:1 1 calc(100% - 40px)}\n.al-col .ph-row{flex:1 1 100%;display:flex;gap:8px;margin:2px 0 0}\n.al-col .ph-row input{flex:1;min-width:0;min-height:48px;border:1.5px solid #EFCFC6;border-radius:12px;padding:0 12px;font:inherit;font-size:16px;background:#fff}\n.al-col .ph-row button{flex:none;min-height:48px;padding:0 16px;border-radius:12px;border:0;background:#A8432C;color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer}\n.al-col .ph-err{flex:1 1 100%;margin:0}\n.al-col .ph-reset{flex:1 1 100%;min-height:44px;margin:0;text-align:start;color:#8F3A26}\n/* 5) الشجرة: البحث والقائمة (مرشّح الحالة من رقائق البطاقة فوق) */\n.ad-q2{display:flex;align-items:center;gap:8px;min-height:48px;margin-top:10px;padding:0 14px;border-radius:14px;background:#fff;border:1.5px solid var(--line)}\n.ad-q2:focus-within{border-color:var(--g-dark);box-shadow:0 0 0 4px rgba(45,99,105,.1)}\n.ad-q2 svg{width:18px;height:18px;color:var(--muted);flex:none}\n.ad-q2 input{flex:1;min-width:0;min-height:46px;border:0;outline:0;background:none;font:inherit;font-size:16px;padding:0}\n#ad-list .ad-empty{padding:18px 4px;font-size:13.5px}\n#ad-list .ad-count{margin:12px 2px 0;font-size:12.5px}\n.pl{background:#fff;border:1px solid var(--line);border-radius:18px;margin-top:10px;padding:0 12px}\n.pl-r{display:flex;flex-wrap:wrap;align-items:flex-start;gap:10px;padding:12px 0}\n.pl-r>.ad-seg-w{flex:1 1 100%;padding:0 0 2px}\n.pl-r .ad-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}\n.pl-r .ad-seg button{min-height:44px;white-space:nowrap}\n.pl-r+.pl-r{border-top:1px solid #EEF1EE}\n.pl-av{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#E6EFEC;color:var(--g-dark);font-family:var(--display);font-size:18px}\n.pl-t{flex:1;min-width:0}\n.pl-t>b{font-size:14.5px;line-height:1.6;color:var(--ink);overflow-wrap:anywhere}\n.pl-t>small{display:block;font-size:12.5px;line-height:1.7;color:var(--muted);overflow-wrap:anywhere}\n.pl-st{position:relative;display:inline-flex;align-items:center;gap:6px;margin-top:6px;min-height:32px;padding:0 10px;border-radius:99px;border:1.3px solid var(--c);color:var(--c);background:#fff;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}\n.pl-st i{width:7px;height:7px;border-radius:50%;background:var(--c)}\n.pl-st.ast-pr{border-style:dashed}.pl-st.ast-un{border-style:dotted}\n.pl-st::after{content:\"\";position:absolute;inset:-6px -2px}\n.pl-b{flex:none;display:flex;gap:6px}\n.pl-b button{width:44px;height:44px;display:grid;place-items:center;border-radius:12px;border:1px solid #E4E9E6;background:#fff;color:var(--g-dark);cursor:pointer}\n.pl-b button svg{width:19px;height:19px}\n#admin .ad-more{min-height:44px;height:auto;margin-top:10px}\n/* الأزرار العريضة */\n.abtn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 14px;border-radius:14px;border:0;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer;text-decoration:none;line-height:1.3;text-align:center}\n.abtn svg{width:19px;height:19px;flex:none}\n.abtn.pri{background:var(--g-dark);color:#fff}\n.abtn.gold{background:linear-gradient(135deg,#8A6B33,#6F5427);color:#fff}\n.abtn.line{background:#fff;color:var(--g-dark);border:1.5px solid var(--line)}\n.abtn.full{width:100%}\n.adrow2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}\n.adp>.adrow2:first-of-type{margin-top:0}\n.adrow2.one{grid-template-columns:1fr}\n/* 6) الأدوات: بطاقة لكل أداة */\n.atl{scroll-margin-top:84px;background:#fff;border:1px solid var(--line);border-radius:20px;padding:16px;margin-top:10px}\n.atl-h{display:flex;align-items:flex-start;gap:12px}\n.atl-h>span:last-child{flex:1;min-width:0}\n.atl-ic{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:#E6EFEC;color:var(--g-dark)}\n.atl-ic svg{width:22px;height:22px}\n.atl-ic.gold{background:var(--gold-soft);color:var(--gold-dark)}\n.atl-h b{display:block;font-size:15.5px;color:var(--ink)}\n.atl-h small{display:block;font-size:13px;line-height:1.7;color:var(--muted)}\n.atl-last{display:flex;align-items:center;gap:8px;margin:12px 0 0;padding:10px 12px;border-radius:12px;font-size:13.5px;font-weight:600;line-height:1.5}\n.atl-last i{width:10px;height:10px;border-radius:50%;flex:none;background:currentColor}\n.atl-last.ok{background:#EEF5F1;color:#2F6B5F}.atl-last.warn{background:#FBF4E2;color:#6B5228}.atl-last.bad{background:#FBEDEA;color:#8F3A26}\n.atl-last small{font-weight:400;font-size:12.5px;opacity:.95}\n.atl-cols{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}\n.atl-cols span{font-size:12.5px;padding:4px 10px;border-radius:99px;background:var(--paper);border:1px solid var(--line);color:var(--ink)}\n.atl-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px;counter-reset:s}\n.atl-steps span{font-size:12.5px;line-height:1.5;color:var(--muted);text-align:center;padding:8px 4px;border-radius:12px;background:var(--paper)}\n.atl-steps span::before{counter-increment:s;content:counter(s);display:block;width:22px;height:22px;margin:0 auto 4px;border-radius:50%;background:#fff;border:1.5px solid var(--gold);color:var(--gold-dark);font-weight:700;line-height:19px}\n.atl .bk-conf .as-act .btn{min-height:44px}\n/* مكونات قديمة داخل اللوحة: كانت مكبّرة عشان التصغير، والحين المقاسات حقيقية */\n@media (max-width:860px){\n  #admin .as-bk .btn,#admin .as-act .btn,#admin .gr-acts .btn,#admin .dp-row button,#admin .rq-wa{min-height:44px}\n  #admin .ad-sub{min-height:48px}\n}\n#admin .as-f input{font-size:16px;min-height:48px}\n#admin .ad-btns button{min-width:44px;min-height:44px}\n#admin .ad-row .ad-rt{min-width:0}\n#admin .ad-rt b,#admin .ad-rt small{overflow-wrap:anywhere}", ".mm-l{background:#fff;border:1px solid var(--line);border-radius:18px;padding:0 12px;margin-top:10px}\n.mm-r{display:flex;align-items:center;gap:12px;padding:12px 0}\n.mm-r+.mm-r{border-top:1px solid #EEF1EE}\n.mm-th{flex:none;width:56px;height:56px;border-radius:14px;object-fit:cover;background:#E6EFEC;display:grid;place-items:center;color:#fff}\n.mm-th.auto{background:radial-gradient(130% 150% at 100% 0%,#4A8A75,#2D6369 55%,#173A3E)}\n.mm-th svg{width:24px;height:24px}\n.mm-t{flex:1;min-width:0}\n.mm-t b{display:block;font-size:14px;line-height:1.6;color:var(--ink);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}\n.mm-t small{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12.5px;color:var(--muted);margin-top:2px}\n.mm-k{font-weight:700;padding:1px 8px;border-radius:99px;background:var(--gold-soft);color:var(--gold-dark)}\n.mm-k.auto{background:#E8F2ED;color:#2F6B5F}\n.mm-del{flex:none;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;border:1px solid #F0D9D2;background:#FDF5F2;color:#A8432C;cursor:pointer}\n.mm-del svg{width:19px;height:19px}\n.mm-sw{background:#fff;border:1px solid var(--line);border-radius:18px;padding:2px 14px;margin-top:10px}\n.mm-sw label{display:flex;align-items:center;gap:12px;min-height:60px;cursor:pointer;position:relative}\n.mm-sw label+label{border-top:1px dashed #EFE6D3}\n.mm-sw label>svg{width:20px;height:20px;color:var(--gold);flex:none}\n.mm-sw span{flex:1} .mm-sw b{display:block;font-size:14px;color:var(--ink)} .mm-sw small{font-size:12.5px;color:var(--muted)}\n.mm-sw input{position:absolute;opacity:0;pointer-events:none}\n.mm-sw i{flex:none;width:48px;height:28px;border-radius:99px;background:#CFC9BB;position:relative;transition:background .2s}\n.mm-sw i::after{content:'';position:absolute;top:3px;inset-inline-start:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.2);transition:transform .2s}\n.mm-sw input:checked+i{background:var(--g-dark)} .mm-sw input:checked+i::after{transform:translateX(-20px)}\n.mm-sw input:focus-visible+i{outline:3px solid var(--gold);outline-offset:2px}", ".sh-c{width:min(560px,100%);max-height:calc(100dvh - 24px - env(safe-area-inset-top));overflow:auto;background:var(--ivory);border-radius:24px 24px 0 0;\n  padding:8px 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.25)}\n.sh-grip{width:40px;height:4px;border-radius:4px;background:#D9D4C7;margin:4px auto 10px}\n.sh-h{display:flex;align-items:center;gap:10px;margin-bottom:12px}\n.sh-h h3{flex:1;margin:0;font-size:17px;color:var(--g-dark)}\n.sh-x{width:44px;height:44px;border-radius:14px;border:1px solid var(--line);background:#fff;display:grid;place-items:center;color:var(--ink);cursor:pointer}\n.sh-x svg{width:20px;height:20px}\n.ph-pick{position:relative;border-radius:18px;overflow:hidden;background:#1C2B2A;aspect-ratio:4/5;max-height:46dvh;width:100%}\n.ph-pick img{width:100%;height:100%;object-fit:contain;display:block}\n.ph-chg{position:absolute;bottom:10px;inset-inline-start:10px;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:12px;border:0;background:rgba(255,255,255,.94);color:var(--g-dark);font:inherit;font-size:13.5px;font-weight:700}\n.ph-chg svg{width:17px;height:17px}\n.ph-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:180px;border:2px dashed #D9CCAE;border-radius:18px;background:#FFFDF7;color:var(--gold-dark);font-weight:700;font-size:14.5px}\n.ph-empty svg{width:32px;height:32px}\n.fld{display:block;margin-top:14px}\n.fld>span{display:flex;justify-content:space-between;font-size:13.5px;font-weight:700;color:var(--g-dark);margin-bottom:6px}\n.fld>span small{font-weight:400;color:var(--muted)}\n.fld input{width:100%;min-height:48px;border:1.5px solid #E5DBC6;border-radius:14px;padding:0 14px;font:inherit;font-size:16px;background:#fff;outline:0}\n.fld input:focus{border-color:var(--g-dark);box-shadow:0 0 0 4px rgba(45,99,105,.1)}\n.seg3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:4px;border-radius:14px;background:#EFEBE1}\n.seg3 label{position:relative} .seg3 input{position:absolute;opacity:0}\n.seg3 span{display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:11px;font-size:14px;font-weight:600;color:var(--muted);cursor:pointer}\n.seg3 input:checked+span{background:#fff;color:var(--g-dark);font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,.08)}\n.seg3 input:focus-visible+span{outline:3px solid var(--gold)}"];
  ADM_CSS_AT.forEach((c, i) => { const e = document.querySelector(`style[data-adm="${i}"]`); if (e && !e.textContent) e.textContent = c; });
  if (!document.getElementById('adm-css')) { const st = document.createElement('style'); st.id = 'adm-css'; st.textContent = ADM_CSS; document.head.appendChild(st); }
  if (!document.getElementById('adm-css-62')) { const st = document.createElement('style'); st.id = 'adm-css-62'; st.textContent = CSS62; document.head.appendChild(st); }
  bindEdit(); bindAdd();
  /* ── v63: قسم «التفاعل»: قلوب اللحظات، الحضور مع الأسماء، تفاعل الأخبار، ومفاتيح الإظهار ── */
  const rxBar = (cls, label, n, max, btn) => `<${btn ? `button type="button" ${btn}` : 'div'} class="rxa-r ${cls}"><span>${esc(label)}</span><i><em style="width:${max ? Math.max(4, Math.round(n * 100 / max)) : 0}%"></em></i><b>${esc(ar(n))}</b></${btn ? 'button' : 'div'}>`;
  const rxName = w => { const n = /^pn?[0-9]{1,20}$/.test(w) ? S.byId[w.slice(1)] : null; return n ? lineage(n, 3) : /^p/.test(w) ? 'اسم انحذف من الشجرة' : 'زائر غير مسجّل'; };
  const rxLock = `<span class="lk">${sv('lock')}للمشرف فقط</span>`;
  function rxAdHtml(R) {
    const X = window.JNDRx, P = R.p || {}, H = {}, E = {}, who = {};
    Object.entries(P).forEach(([k, v]) => { const a = k.split('__'); if (a.length !== 3) return;
      if (a[0] === 'h') { if (!/^N/.test(a[1])) H[a[1]] = (H[a[1]] || 0) + 1; if (/^p/.test(a[2])) who[a[2]] = (who[a[2]] || 0) + 1; }
      else if (a[0] === 'r') { (E[a[1]] = E[a[1]] || []).push([a[2], v]); who[a[2]] = (who[a[2]] || 0) + 1; } });
    const NW = {}; Object.entries(R.n || {}).forEach(([id, m]) => { const L = Object.keys(m || {}).filter(w => /^pn?[0-9]{1,20}$/.test(w)); if (L.length) NW[id] = L; L.forEach(w => { who[w] = (who[w] || 0) + 1; }); });
    const hT = Object.values(H).reduce((a, b) => a + b, 0), yT = Object.values(E).reduce((a, L) => a + L.filter(x => x[1] !== 'n').length, 0), nT = Object.values(NW).reduce((a, L) => a + L.length, 0);
    // اللحظات المنشورة الحين، الأكثر قلوب أول
    const M = momList().map(m => [m, H[X.id(m.id)] || 0]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 6), mMax = M.length ? M[0][1] : 0;
    // المناسبات: القادمة أو اللي صار لها أقل من أسبوع وفيها ردود
    const EV = (S.events || []).filter(e => e && X.id(e.id) && E[X.id(e.id)] && daysTo(e.date) >= -30).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const NL = newsSorted().filter(n => X.id(n.id) && NW[X.id(n.id)]).map(n => [n, NW[X.id(n.id)].length]).sort((a, b) => b[1] - a[1]).slice(0, 6), nMax = NL.length ? NL[0][1] : 0;
    const top = Object.entries(who).sort((a, b) => b[1] - a[1]).slice(0, 10);
    return `<div class="rxa">
      <div class="rxa-t"><div><b>${esc(ar(hT))}</b><small>قلوب اللحظات</small></div><div><b>${esc(ar(yT))}</b><small>تأكيد حضور</small></div><div><b>${esc(ar(nT))}</b><small>تبريك ودعاء</small></div></div>
      <h4 class="rxa-h">${sv('heart')}لحظات الأسرة</h4>
      ${M.length ? M.map(([m, n]) => rxBar('', momTitle(m), n, mMax, `data-rxmom="${esc(m.id)}" aria-label="${esc(momTitle(m))}: ${esc(ar(n))} قلب، اعرض الأسماء"`)).join('') : '<p class="rxa-n">ما فيه قلوب على اللحظات المنشورة الحين.</p>'}
      <h4 class="rxa-h">${sv('cal')}المناسبات</h4>
      ${EV.length ? EV.map(e => { const L = E[X.id(e.id)], y = L.filter(x => x[1] !== 'n'), no = L.filter(x => x[1] === 'n'), all = y.reduce((a, x) => a + X.rsvN(x[1]), 0), mx = Math.max(y.length, no.length);
        return `<div class="rxa-ev"><p class="rxa-h" style="margin-top:10px;font-size:13.5px">${esc(evTitle(e))}</p>${rxBar('ev', 'حاضر', y.length, mx)}${rxBar('no', 'معتذر', no.length, mx)}
          <p class="rxa-n">الإجمالي بالمرافقين ${esc(ar(all))}</p>
          <div class="v68att"><button type="button" class="abtn line" data-attv="${esc(e.id)}">${sv('eye')}معاينة الصورة</button><button type="button" class="abtn gold" data-atts="${esc(e.id)}">${sv('share')}شارك PDF</button></div>
          <details><summary>${sv('users')}الأسماء (${esc(ar(L.length))})${rxLock}</summary><ul>${y.sort((a, b) => X.rsvN(b[1]) - X.rsvN(a[1])).map(([w, v]) => `<li><span>${esc(rxName(w))}</span><em>${X.rsvN(v) > 1 ? '+' + esc(ar(X.rsvN(v) - 1)) : esc(ar(0)) + '+'}</em></li>`).join('')}${no.map(([w]) => `<li><span>${esc(rxName(w))}</span><em class="no">معتذر</em></li>`).join('')}</ul></details></div>`; }).join('')
        : '<p class="rxa-n">ما فيه ردود حضور على المناسبات القادمة.</p>'}
      <h4 class="rxa-h">${sv('news')}الأخبار</h4>
      ${NL.length ? NL.map(([n, c]) => { const t = X.nrxType(n);
        return `${rxBar('nw' + (t === 'mercy' || t === 'heal' ? ' m' : ''), n.title, c, nMax)}<details><summary>${sv('users')}الأسماء${rxLock}</summary><ul>${NW[X.id(n.id)].map(w => `<li><span>${esc(rxName(w))}</span></li>`).join('')}</ul></details>`; }).join('')
        : '<p class="rxa-n">ما فيه تفاعل على الأخبار للحين.</p>'}
      ${top.length ? `<h4 class="rxa-h">${sv('users')}الأكثر تفاعلاً <small style="font-weight:500;color:var(--muted)">من بداية التفاعل</small></h4><div class="rxa-c">${top.map(([w, c]) => `<span>${esc(S.byId[w.slice(1)] ? S.byId[w.slice(1)].name + ' بن ' + ((S.byId[w.slice(1)].parent || {}).name || '') : rxName(w))} · ${esc(ar(c))}</span>`).join('')}</div>` : ''}
    </div>`;
  }
  function rxAdPaint() {
    const b = $('#rx-box'), X = window.JNDRx; if (!b || !X) return;
    if (!S.site.rx) { b.innerHTML = '<p class="rxa-n">التفاعل مطفأ الحين، وما يظهر للأسرة أي زر تفاعل. شغّله من الأدوات ← إعدادات المنصة ← ميزات الأسرة.</p>'; rxAdBind(b); return; }
    if (!b.firstChild) b.innerHTML = '<p class="ad-empty">جاري التحميل…</p>';
    X.load(true).then(R => {
      if (!document.body.contains(b)) return;
      if (!R.ok) { b.innerHTML = '<p class="rxa-e">ما قدرنا نقرأ التفاعل. إذا ما انضافت قواعد التفاعل لقاعدة البيانات للحين، أضفها أول (راجع المطوّر)، أو تأكد من النت.</p>'; return; }
      b.innerHTML = rxAdHtml(R); rxAdBind(b);
      X.fix().then(ch => { if (ch) X.paint(); });
    });
  }
  // v68: مفاتيح ما يشوفه أفراد الأسرة من التفاعل: مكانها الإعدادات (التقارير للقراءة بس)
  function rxSwHtml() {
    const sw = (k, ic, t, s, on) => `<label>${sv(ic)}<span><b>${t}</b><small>${s}</small></span><input type="checkbox" data-rxsw="${k}"${on ? ' checked' : ''}><i aria-hidden="true"></i></label>`;
    return `<div class="as-sub">
      <h5>ما يراه أفراد الأسرة</h5>
      <div class="mm-sw">${sw('rxH', 'heart', 'اعرض عدد التفاعل للأسرة', 'إذا أطفأته يبقى القلب ويختفي الرقم', S.site.rxH !== false)}${sw('momVc', 'eye', 'اعرض عدد المشاهدات', 'يظهر أسفل كل لحظة', !!S.site.momVc)}${sw('rxN', 'news', 'اعرض عدد تفاعل الأخبار وأسماءهم', 'إذا أطفأته يبقى الزر ويختفي الرقم والأسماء', S.site.rxN !== false)}</div>
      <p class="rxa-n">${sv('lock')} أسماء المتفاعلين والحاضرين تطلع لك وحدك دائماً، مهما كان الإعداد.</p>
    </div>`;
  }
  function rxAdBind(b) {
    $$('[data-rxmom]', b).forEach(x => x.onclick = () => momWho(x.dataset.rxmom, 'h'));
    $$('[data-attv],[data-atts]', b).forEach(x => x.onclick = () => attGo(x.dataset.attv || x.dataset.atts, x.dataset.attv ? 'pv' : 'sh', x));
    const mo = $('[data-rxon]', b); if (mo) mo.onchange = () => rxSetOn(mo);
  }
  async function rxSubSet(c) {
    const k = c.dataset.rxsw, on = c.checked; c.disabled = true;
    try {
      if (k === 'momVc') await JNDCloud.momPut('vcfg', { on: on ? '1' : '0' });
      S.site[k] = on; localStorage.setItem('jnd-site', JSON.stringify(S.site));
      logIt('التفاعل', (on ? 'إظهار ' : 'إخفاء ') + (k === 'rxH' ? 'عدد قلوب اللحظات' : k === 'momVc' ? 'عدد المشاهدات' : 'عدد تفاعل الأخبار') + ' للأسرة'); toast('انحفظ');
    } catch (e) { c.checked = !on; toast('ما انحفظ، جرّب مرة ثانية'); }
    c.disabled = false;
  }
  async function rxSetOn(mo) {
    {
      const on = mo.checked; mo.disabled = true;
      if (on) { const R = await window.JNDRx.load(true, true); if (!R.ok) { mo.checked = false; mo.disabled = false; toast('ما قدرنا نوصل للتفاعل. تأكد إن قواعد التفاعل انضافت، وجرّب مرة ثانية'); return; } }
      S.site.rx = on; try { localStorage.setItem('jnd-site', JSON.stringify(S.site)); } catch (e) { } logIt('التفاعل', on ? 'تشغيل التفاعل للأسرة' : 'إيقاف التفاعل'); toast('انحفظ');
      window.JNDRx.paint(); rxAdPaint(); mo.disabled = false; if (S.view === 'admin' && AD.tab === 'tools') adminRender();
    }
  }
  /* v64: «الجديد في المنصة»: بنود الإصدار (مسودة تنحفظ في jnd-wn.dr)، معاينة كرجل/كامرأة، ثم «أرسل للأسرة»:
     بطاقة داخل المنصة مرة وحدة لكل إرسال + إشعار جوال عام حسب الجمهور (الـWorker يحدد الجنس من الشجرة) */
  /* سجل «الجديد» لكل إصدار: نكتبه مع كل تحديث، والمشرف يراجعه ويرسله (الجمهور هنا مقترح ويقدر يغيّره) */
  const JND_NEWS = {
    '64': [
      { id: 'v64a', ic: 'heart', t: 'قلبك يوصل', tf: '', d: 'صار تقدر تتفاعل بالقلب على لحظات الأسرة', df: 'صار تقدرين تتفاعلين بالقلب على لحظات الأسرة', a: 'all', go: 'moments' },
      { id: 'v64b', ic: 'cal', t: 'لا تفوّت المناسبة', tf: 'لا تفوّتين المناسبة', d: 'أكّد حضورك، ونذكّرك قبلها بيوم', df: 'أكّدي حضورك، ونذكّرك قبلها بيوم', a: 'all', go: 'weddings' },
      { id: 'v64c', ic: 'hand', t: 'دعوة طيبة تفرق', tf: '', d: 'ادعُ وهنّ أهلك على أخبارهم بلمسة', df: 'ادعي وهنّي أهلك على أخبارهم بلمسة', a: 'all', go: 'news' },
      { id: 'v64d', ic: 'cam', t: 'صورتك في شجرتك', tf: '', d: 'أضف صورتك تظهر بجانب اسمك', df: '', a: 'm', go: 'me' }],
    // v65: مسودة مقترحة فقط، ما تنرسل إلا إذا راجعها المشرف وضغط «أرسل للأسرة»
    '65': [
      { id: 'v65a', ic: 'cal', t: 'حضورك بلمسة', tf: '', d: 'اضغط «بحضر» واختر كم معك', df: 'اضغطي «بحضر» واختاري كم معكِ', a: 'all', go: 'weddings' },
      { id: 'v65b', ic: 'hand', t: 'شارك أهلك أخبارهم', tf: 'شاركي أهلك أخبارهم', d: 'بارك وادعُ وشارك الخبر بلمسة', df: 'باركي وادعي وشاركي الخبر بلمسة', a: 'all', go: 'news' },
      { id: 'v65c', ic: 'spark', t: 'حوّل اللحظة لأهلك', tf: 'حوّلي اللحظة لأهلك', d: 'أرسل صورة اللحظة أو احفظها في جوالك', df: 'أرسلي صورة اللحظة أو احفظيها في جوالك', a: 'all', go: 'moments' }]
  };
  const wnRel = () => JND_NEWS[JND_V] ? wnClean(JND_NEWS[JND_V]) : null;
  // التنبيه أعلى اللوحة: فيه بنود لهالإصدار، وما انرسلت، وما تجاهلها مشرف
  const wnPending = () => { const D = wnDoc(); return !!wnRel() && D.rv !== JND_V && D.sk !== JND_V; };
  const wnPut = o => { const D = wnDoc(); localStorage.setItem('jnd-wn', JSON.stringify(Object.assign({ v: D.v, at: D.at, items: D.items, dr: D.dr, drV: D.drV, rv: D.rv, sk: D.sk }, o))); };
  const wnBanner = () => wnPending() ? `<div class="wn-ban"><button type="button" class="wn-ban-go" data-wnban>${sv('bell')}<span><b>تحديث جديد جاهز للإعلان (الإصدار ${ar(JND_V)})</b><small>راجع البنود وأرسلها للأسرة</small></span></button><button type="button" class="wn-ban-x" data-wnskip aria-label="تجاهل">تجاهل</button></div>` : '';
  function wnBanBind() {
    const g = $('#admin [data-wnban]'); if (g) g.onclick = () => { WA.L = null; AD.tab = 'mom'; AD.sec = 'wn'; adSave(); adminRender(); setTimeout(() => { const s = $('#ad-s-wn'); if (s) s.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); };
    const x = $('#admin [data-wnskip]'); if (x) x.onclick = () => arm2(x, 'تتجاهله؟', () => { try { wnPut({ sk: JND_V }); } catch (e) { } logIt('الجديد في المنصة', 'تجاهل إعلان الإصدار ' + JND_V); adminRender(); });
  }
  const WA = { pv: 'm', push: true, msg: '', bad: false, busy: false, t: 0 };
  const WN_PUSH = { m: ['عندنا لك جديد في منصتك', 'جهّزنا لك أشياء تقرّبك من أهلك، افتحها وشوف'], f: ['عندنا لكِ جديد في منصتكِ', 'جهّزنا لكِ أشياء تقرّبكِ من أهلكِ، افتحيها وشوفي'], a: ['عندنا لكم جديد في المنصة', 'جهّزنا لكم أشياء تقرّبكم من أهلكم، افتحوا المنصة وشوفوا'] };
  const wnDraft = () => { const D = wnDoc(), R = wnRel(); if (D.dr && D.drV === JND_V) return D.dr; if (R && D.rv !== JND_V) return R; return D.dr || []; };
  function wnSaveDraft(L, now) { clearTimeout(WA.t); const run = () => { try { wnPut({ dr: wnClean(L), drV: JND_V }); } catch (e) { toast('ما انحفظت المسودة'); } };
    WA.L = L; if (now) run(); else WA.t = setTimeout(run, 700); }
  const wnCnt = L => ({ m: wnFor(L, 'm').length, f: wnFor(L, 'f').length, a: wnFor(L, '').length });
  const wnBn = n => n === 1 ? 'بند واحد' : n === 2 ? 'بندين' : ar(n) + (n <= 10 ? ' بنود' : ' بنداً');
  const wnSum = () => { const D = wnDoc(); return D.v ? 'آخر إرسال: ' + esc(nDate(D.at.slice(0, 10))) : 'مسودة جاهزة، ما انرسلت'; };
  const wnPv = L => { const f = WA.pv === 'f', I = wnFor(wnClean(L), WA.pv);
    return `<div class="wn-phone"><i class="wn-notch"></i><div class="wn-mini${f ? ' f' : ''}"><div class="b"><small>تحديث جديد</small><b>الجديد في منصتك</b><i class="wn-rule"></i></div><ul>${I.map(x => `<li><span class="mi">${wnSv(x.ic)}</span><span class="mt"><b>${esc(f && x.tf ? x.tf : x.t)}</b>${(f && x.df) || x.d ? `<em>${esc(f && x.df ? x.df : x.d)}</em>` : ''}</span></li>`).join('') || '<li><span class="mt"><em>ما فيه بنود لهالجمهور</em></span></li>'}</ul><div class="ok">تمام</div></div></div>`; };
  const WN_AUD = [['all', 'الكل'], ['m', 'رجال'], ['f', 'نساء']];
  function wnAdminHtml() {
    const L = WA.L || (WA.L = wnDraft()), D = wnDoc(), c = wnCnt(wnClean(L)), sent = D.v && JSON.stringify(D.items) === JSON.stringify(wnClean(L));
    return `<div class="wn-ad"><p class="as-note" style="margin:0 0 12px">بنود قصيرة تطلع لكل فرد مرة وحدة في بطاقة «الجديد في منصتك»، كل واحد يشوف اللي يخصه.</p>
      <div class="wn-row"><b>بنود هذا الإصدار</b><span class="wn-st${sent ? ' ok' : ''}">${wnBn(L.length)} · ${sent ? 'مرسلة' : 'مسودة'}</span></div>
      ${L.map((x, i) => `<div class="wn-it" data-wni="${i}">
        <div class="l1"><button type="button" class="wn-icb" data-wnic="${i}" aria-label="غيّر الأيقونة">${wnSv(x.ic)}</button>
          <div class="wn-tx"><input class="wn-in wn-t" data-wnf="t" value="${esc(x.t)}" maxlength="60" placeholder="العنوان" aria-label="العنوان"><input class="wn-in wn-d" data-wnf="d" value="${esc(x.d)}" maxlength="120" placeholder="سطر يشرحها" aria-label="الوصف"></div></div>
        ${x.a !== 'm' ? `<details class="wn-fem"><summary>صيغة النساء (اختياري)</summary><input class="wn-in" data-wnf="tf" value="${esc(x.tf)}" maxlength="60" placeholder="العنوان للنساء" aria-label="العنوان للنساء"><input class="wn-in wn-d" data-wnf="df" value="${esc(x.df)}" maxlength="120" placeholder="الوصف للنساء" aria-label="الوصف للنساء"></details>` : ''}
        <div class="wn-chips" role="group" aria-label="الجمهور">${WN_AUD.map(([k, t]) => `<button type="button" data-wna="${k}" class="${x.a === k ? (k === 'f' ? 'onf' : 'on') : ''}" aria-pressed="${x.a === k}">${t}</button>`).join('')}</div>
        <div class="l3"><label class="wn-go"><span>الوجهة</span><select class="wn-sel" data-wnf="go" aria-label="وجهة زر جرّبها">${WN_GO.map(g => `<option value="${g[0]}"${g[0] === x.go ? ' selected' : ''}>${g[1]}</option>`).join('')}</select></label>
          <span class="wn-tools"><button type="button" data-wnup="${i}" aria-label="ارفعه"${i ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button><button type="button" data-wndn="${i}" aria-label="نزّله"${i < L.length - 1 ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button><button type="button" class="wn-del" data-wndel="${i}" aria-label="احذف البند">${sv('trash')}</button></span></div></div>`).join('')}
      ${L.length < 12 ? `<button type="button" class="wn-add" id="wn-add">${sv('plus')}أضف بند</button>` : ''}
      ${L.length < 12 && !L.some(x => x.go === 'dl') ? `<button type="button" class="wn-add" id="wn-dl" style="margin-top:8px;border-style:solid">${sv('plus')}قالب جاهز: اسأل المنصة</button>` : ''}
      <div class="wn-row" style="margin-top:18px"><b>معاينة حيّة</b><span class="wn-tabs" role="group" aria-label="معاينة"><button type="button" data-wnpv="m" class="${WA.pv === 'm' ? 'on' : ''}">كرجل</button><button type="button" data-wnpv="f" class="${WA.pv === 'f' ? 'on' : ''}">كامرأة</button></span></div>
      <div id="wn-pvb">${wnPv(L)}</div><button type="button" class="wn-full" id="wn-full">شوف البطاقة كاملة</button>
      <p class="wn-msg${WA.bad ? ' bad' : ''}" aria-live="polite">${esc(WA.msg || (D.v ? 'آخر إرسال ' + nDate(D.at.slice(0, 10)) + '. الإرسال الجديد يطلع للكل مرة ثانية.' : ''))}</p>
      <div class="wn-bar"><label class="wn-sw"><input type="checkbox" id="wn-push"${WA.push ? ' checked' : ''}><i class="wn-tg"></i><span>إشعار على الجوال</span></label>
        <span class="wn-cnt" id="wn-cnt">يصل الرجال ${wnBn(c.m)}، النساء ${wnBn(c.f)}</span>
        <button type="button" class="wn-send" id="wn-send"${WA.busy || !L.some(x => x.t) ? ' disabled' : ''}><svg viewBox="0 0 24 24"><path d="M20 4 3 11l7 2 2 7z"/><path d="m10 13 4-4"/></svg>${WA.busy ? 'يرسل…' : 'أرسل للأسرة'}</button></div></div>`;
  }
  function wnPaint(full) { const b = $('#ad-b-wn'); if (!b || b.hidden) return; if (full) { const y = sd(() => adScroller().scrollTop); b.innerHTML = wnAdminHtml(); wnBind(); if (y != null) sd(() => { adScroller().scrollTop = y; }); } else { const p = $('#wn-pvb'); if (p) p.innerHTML = wnPv(WA.L); const c = wnCnt(wnClean(WA.L)), n = $('#wn-cnt'); if (n) n.textContent = `يصل الرجال ${wnBn(c.m)}، النساء ${wnBn(c.f)}`; } }
  function wnBind() {
    const box = $('#ad-b-wn .wn-ad'); if (!box || box.dataset.b) return; box.dataset.b = '1';
    const L = () => WA.L, ch = full => { wnSaveDraft(WA.L); wnPaint(full); };
    box.addEventListener('input', e => { const f = e.target.dataset.wnf, it = e.target.closest('[data-wni]'); if (!f || !it || f === 'go') return; L()[+it.dataset.wni][f] = e.target.value; ch(false); });
    box.addEventListener('change', e => { const it = e.target.closest('[data-wni]'); if (e.target.dataset.wnf === 'go' && it) { L()[+it.dataset.wni].go = e.target.value; ch(false); } if (e.target.id === 'wn-push') WA.push = e.target.checked; });
    box.addEventListener('click', e => { const q = s => e.target.closest(s), it = q('[data-wni]'), i = it ? +it.dataset.wni : -1; let x;
      if ((x = q('[data-wnup]')) && i > 0) { const a = L(); [a[i - 1], a[i]] = [a[i], a[i - 1]]; ch(true); }
      else if ((x = q('[data-wndn]')) && i < L().length - 1) { const a = L(); [a[i + 1], a[i]] = [a[i], a[i + 1]]; ch(true); }
      else if ((x = q('[data-wnic]'))) { const ks = Object.keys(WN_IC), o = L()[i]; o.ic = ks[(ks.indexOf(o.ic) + 1) % ks.length]; ch(true); }
      else if ((x = q('[data-wna]'))) { L()[i].a = x.dataset.wna; ch(true); }
      else if ((x = q('[data-wndel]'))) arm2(x, 'احذفه؟', () => { L().splice(i, 1); ch(true); });
      else if (q('#wn-dl')) { L().push({ id: 'i' + Date.now().toString(36), ic: 'spark', t: 'اسأل المنصة، مساعدك الذكي', tf: 'اسأل المنصة، مساعدك الذكي', d: 'الحمد لله، وبتفاعلكم نواصل التطوير. اسأله عن أي فرد وذريته أو المناسبات أو أي صفحة، ويجاوبك.', df: 'الحمد لله، وبتفاعلكم نواصل التطوير. اسأليه عن أي فرد وذريته أو المناسبات أو أي صفحة، ويجاوبكِ.', a: 'all', go: 'dl' }); ch(true); }
      else if (q('#wn-add')) { L().push({ id: 'i' + Date.now().toString(36), ic: 'spark', t: '', tf: '', d: '', df: '', a: 'all', go: 'home' }); ch(true); setTimeout(() => { const ins = $$('#ad-b-wn [data-wnf=t]'); const last = ins[ins.length - 1]; if (last) last.focus(); }, 30); }
      else if ((x = q('[data-wnpv]'))) { WA.pv = x.dataset.wnpv; $$('#ad-b-wn [data-wnpv]').forEach(y => y.classList.toggle('on', y === x)); wnPaint(false); }
      else if (q('#wn-full')) { const m = document.createElement('div'); m.className = 'modal wnm open'; m.innerHTML = wnCardHtml(wnFor(wnClean(L()), WA.pv), WA.pv, (S.me && S.me.name) || (WA.pv === 'f' ? 'نورة' : 'محمد')); document.body.appendChild(m); m.addEventListener('click', ev => { if (ev.target === m || ev.target.closest('.wn-ok,[data-wngo]')) m.remove(); }); }
      else if ((x = q('#wn-send'))) arm2(x, 'ترسلها للأسرة؟', wnSend);
    });
  }
  async function wnSend() {
    if (WA.busy) return; clearTimeout(WA.t); const items = wnClean(WA.L).filter(x => x.t); if (!items.length) return;
    const v = 'w' + Date.now().toString(36), at = new Date().toISOString(), c = wnCnt(items);
    try { wnPut({ v, at, items, dr: items, drV: JND_V, rv: JND_V }); } catch (e) { WA.bad = true; WA.msg = 'ما انحفظ، جرّب مرة ثانية'; wnPaint(true); return; }
    WA.L = items.map(x => Object.assign({}, x)); logIt('الجديد في المنصة', 'إرسال ' + wnBn(items.length) + ' للأسرة'); WA.bad = false; WA.msg = 'نزلت البطاقة في المنصة للأسرة.';
    if (WA.push) { WA.busy = true; wnPaint(true);
      const mk = k => c[k] ? { title: WN_PUSH[k][0], body: WN_PUSH[k][1] } : null;
      try { const r = await pnReq('/notify', { kind: 'wn', to: 'all', url: './#wn', v, m: mk('m'), f: mk('f'), a: mk('a') }); pnNote(r);
        WA.msg = 'نزلت البطاقة في المنصة، ' + (r.total ? `ووصل الإشعار لـ${ar(r.ok | 0)} من ${ar(r.total)} ${r.total > 10 ? 'جهازاً' : r.total > 2 ? 'أجهزة' : r.total === 2 ? 'جهازين' : 'جهاز'}.` : 'وما فيه أجهزة مفعّلة للإشعار للحين.');
      } catch (e) { WA.bad = true; WA.msg = 'نزلت البطاقة في المنصة، بس إشعار الجوال ما انرسل. تأكد من النت.'; }
      WA.busy = false; }
    toast('أرسلناها للأسرة'); const bn = $('#admin .wn-ban'); if (bn) bn.remove(); wnPaint(true); const s = $('#admin [data-fold="wn"] small'); if (s) s.textContent = wnSum();
  }
  try { if (!document.getElementById('wn-adm-css')) { const st = document.createElement('style'); st.id = 'wn-adm-css'; st.textContent = `.wn-ad{--wt:#2D6369;--wd:#1C4448;--wg:#C9A45C;--wr:#A4566C;--wrl:#F8E7EC;--wm:#5E6B69;--wl:#E6DCC6}
.wn-ad svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.wn-row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}.wn-row>b{font-size:15px}
.wn-st{font-size:12px;color:#8A6A2C;background:#F6EEDB;border-radius:99px;padding:3px 10px}.wn-st.ok{color:var(--wt);background:#E3EEEC}
.wn-it{background:#fff;border:1px solid var(--wl);border-radius:16px;padding:12px;margin-bottom:10px;box-shadow:0 1px 2px rgba(29,42,41,.04)}
.wn-it .l1{display:flex;gap:10px;align-items:flex-start}
.wn-icb{flex:none;width:44px;height:44px;border-radius:12px;background:#E3EEEC;color:var(--wt);display:grid;place-items:center;border:0;cursor:pointer}
.wn-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.wn-in{width:100%;min-width:0;border:1px solid #E2D9C5;border-radius:10px;padding:8px 10px;font-size:14px;background:#FCFAF4;min-height:44px;box-sizing:border-box}
.wn-in:focus{outline:none;border-color:var(--wt);background:#fff}
.wn-t{font-weight:600}.wn-d{font-size:13px;color:#3B4746}
.wn-fem{margin:8px 0 0;padding-inline-start:54px}.wn-fem summary{font-size:12px;color:var(--wr);cursor:pointer;min-height:32px;display:flex;align-items:center}.wn-fem .wn-in{margin-top:6px}
.wn-chips{display:flex;gap:6px;margin-top:10px;padding-inline-start:54px}
.wn-chips button{min-height:36px;padding:0 14px;border-radius:99px;border:1px solid #DCD2BC;background:#fff;font-size:13px;font-weight:600;color:var(--wm);cursor:pointer}
.wn-chips .on{background:var(--wt);border-color:var(--wt);color:#fff}.wn-chips .onf{background:var(--wr);border-color:var(--wr);color:#fff}
.wn-it .l3{display:flex;gap:8px;align-items:center;margin-top:10px;padding-top:10px;border-top:1px solid #F0E9DA}
.wn-go{flex:1;min-width:0;display:flex;align-items:center;gap:8px}.wn-go span{font-size:12px;color:var(--wm);flex:none}
.wn-sel{flex:1;min-width:0;border:1px solid #E2D9C5;border-radius:10px;padding:0 8px;min-height:40px;background:#FCFAF4;font-size:13px}
.wn-tools{display:flex;flex:none}.wn-tools button{width:36px;height:40px;border:0;background:none;color:var(--wm);display:grid;place-items:center;padding:0;cursor:pointer;border-radius:10px}
.wn-tools button:disabled{opacity:.25}.wn-tools .wn-del{color:var(--wr)}.wn-del.armed{width:auto;padding:0 8px;font-size:11px;line-height:1.2;background:var(--wrl)}
.wn-add{width:100%;border:1.5px dashed var(--wg);border-radius:14px;min-height:48px;display:flex;align-items:center;justify-content:center;gap:6px;color:#8A6A2C;font-weight:600;font-size:14px;background:none;cursor:pointer}
.wn-tabs{display:flex;gap:4px;background:#F1EBDC;border-radius:99px;padding:3px}.wn-tabs button{font-size:12px;min-height:32px;padding:0 12px;border-radius:99px;border:0;background:none;color:var(--wm);font-weight:600;cursor:pointer}.wn-tabs .on{background:var(--wd);color:#fff}
.wn-phone{width:232px;margin:0 auto;border:6px solid #1F2A29;border-radius:30px;background:#E9E2D1;padding:22px 8px 12px;position:relative;box-shadow:0 8px 24px rgba(29,42,41,.15)}
.wn-notch{position:absolute;top:7px;left:50%;transform:translateX(-50%);width:56px;height:8px;border-radius:99px;background:#1F2A29}
.wn-mini{border-radius:16px;overflow:hidden;background:#F7F1E3}.wn-mini .b{background:linear-gradient(160deg,var(--wd),var(--wt));color:#fff;padding:10px 12px 12px}.wn-mini.f .b{background:linear-gradient(160deg,#6E3446,var(--wr))}
.wn-mini .b small{font-size:9px;color:#E2C483;display:block}.wn-mini .b b{font-family:var(--display);font-size:17px;display:block;line-height:1.4}.wn-mini .wn-rule{display:block;height:2px;width:32px;background:var(--wg);border-radius:2px;margin-top:5px}
.wn-mini ul{margin:0;padding:2px 8px}.wn-mini li{list-style:none;display:flex;gap:7px;align-items:center;padding:6px 0;border-top:1px solid #EAE0CB}.wn-mini li:first-child{border-top:0}
.wn-mini .mi{flex:none;width:24px;height:24px;border-radius:7px;background:#E3EEEC;color:var(--wt);display:grid;place-items:center}.wn-mini.f .mi{background:var(--wrl);color:var(--wr)}.wn-mini .mi svg{width:14px;height:14px}
.wn-mini .mt{min-width:0}.wn-mini .mt b{display:block;font-size:11px;line-height:1.4}.wn-mini .mt em{display:block;font-style:normal;font-size:9.5px;color:var(--wm);line-height:1.5}
.wn-mini .ok{margin:4px 8px 10px;height:26px;border-radius:8px;background:var(--wt);color:#fff;font-size:11px;line-height:1;display:grid;place-items:center}.wn-mini.f .ok{background:var(--wr)}
.wn-full{display:block;margin:10px auto 0;border:0;background:none;color:var(--wt);font-size:13px;font-weight:600;min-height:40px;cursor:pointer;text-decoration:underline;text-underline-offset:4px}
.wn-msg{font-size:13px;color:var(--wt);margin:8px 0 0;line-height:1.7;text-align:center}.wn-msg:empty{display:none}.wn-msg.bad{color:#B65A4F}
.wn-bar{position:sticky;bottom:calc(76px + env(safe-area-inset-bottom));z-index:3;margin:14px -4px 4px;background:#fff;border:1px solid var(--wl);border-radius:18px;padding:10px 12px;box-shadow:0 8px 24px rgba(29,42,41,.14);display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:space-between}
.wn-sw{display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;font-weight:600;min-height:36px;position:relative}
.wn-sw input{position:absolute;opacity:0;width:1px;height:1px}.wn-tg{flex:none;width:40px;height:24px;border-radius:99px;background:#CFC6B2;position:relative;transition:background .2s}.wn-tg::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:inset-inline-start .2s}
.wn-sw input:checked+.wn-tg{background:var(--wt)}.wn-sw input:checked+.wn-tg::after{inset-inline-start:19px}.wn-sw input:focus-visible+.wn-tg{outline:2px solid var(--wg);outline-offset:2px}
.wn-cnt{font-size:12px;color:var(--wm)}
.wn-send{flex:1 0 100%;height:48px;border:0;border-radius:14px;background:var(--wg);color:var(--wd);font-weight:700;font-size:15px;display:flex;gap:6px;align-items:center;justify-content:center;padding:0 16px;cursor:pointer}.wn-send:disabled{opacity:.5}
.wn-send.armed{flex-direction:column;gap:0;font-size:13px}.wn-send.armed small{font-size:10px;font-weight:500}
@media(max-width:340px){.wn-fem,.wn-chips{padding-inline-start:0}.wn-send{padding:0 10px;font-size:14px}}
.wn-ban{display:flex;gap:8px;align-items:stretch;margin:12px 16px 0;background:linear-gradient(160deg,#1C4448,#2D6369);border-radius:16px;padding:6px;box-shadow:0 6px 18px rgba(28,68,72,.2)}
.wn-ban svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none;color:#E2C483}
.wn-ban-go{flex:1;min-width:0;display:flex;gap:10px;align-items:center;text-align:start;border:0;background:none;color:#fff;padding:8px;cursor:pointer;min-height:48px}
.wn-ban-go b{display:block;font-size:14px;line-height:1.5}.wn-ban-go small{display:block;font-size:12px;opacity:.85}
.wn-ban-x{flex:none;border:1px solid rgba(255,255,255,.3);background:none;color:#fff;border-radius:12px;padding:0 12px;font-size:12px;cursor:pointer;min-height:44px;align-self:center}
.wn-ban-x.armed{display:flex;flex-direction:column;justify-content:center;line-height:1.3}.wn-ban-x small{font-size:10px}
`; document.head.appendChild(st); } } catch (e) { }
  return { decideReq, ccAdminPreview, exportLog, exportChanges, openEdit, openAdd, adminRender, momSweep, newsAsk };
};
