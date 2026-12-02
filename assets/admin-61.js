/* منصة أسرة الجنيدلي — أدوات المشرف (الإصدار 61)
   يتحمّل من index.html بعد دخول المشرف فقط (admLoad)، والزائر ما يحمّله أبد.
   الكود منقول كما هو من index.html، والدوال المشتركة توصل له من J (نفس الكائنات، مو نسخ). */
window.JNDAdmin = function (J) {
  'use strict';
  const { $, $$, A, AD, AD_TAB, AD_TABS, ARW, ARWB, BKEYS, CC_OCC, GR, HMS, IDB, JND_V, LK, MOM, MOM_CAP, MOM_DAY, MOM_IDX_MAX, MOM_MAX, NOSELF, momOpen, momVcLoad, momWho,RJ, ROLE, S, SECS, SEG, SITE0, adOpen, adSave, adScroller, adTop, addRow, admPend, adminIds, afterUnlock, applySite, ar, armDelete, bFmt, bFull, bReqOf, bellBadge, bkDays, bkDue, ccLoad, ccMeta, ccModal, ccPreview, ccTitle, chain, cloudOn, daysTo, daysWord, decOf, descendants, dispName, dnRM, drawRows, dupScan, errOpen, esc, evSorted, evTitle, gStr, gateId, gateNode, go, grActive, grList, greetOpen, hStr, hasPh, hp, isAdmin, iso, lineage, logIt, meRender, momClean, momCloud, momDay0, momImg, momList, momLogo, mqDays, mqT, nCount, nDate, newsSorted, norm, nz, openEvent, openNewsEd, phDisp, quad, refresh, relTag, reload, removeEvent, rjOpen, rqBind, rqDone, rqRerender, rsGen, rsSub, rsWhen, saveEvents, saveNews, saveReqs, saveRows, saveSugs, sd, search, segHtml, sgOpen, stPill, stamp, sv, t12, toLat, toast, today, treeFocus, upcoming, utc, wday, ymd } = J;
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
    try { if (S.cfg.markSuggestion) await S.cfg.markSuggestion(x, st); x.status = st; stamp(x, st === 'review' ? 'review' : st, why); saveSugs(); AD.just.add(String(x.id)); rqRerender(); toast(msg); }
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
    const det = t === 'event' ? rqLine('clock', '<span class="nw">' + esc(sd(() => wday(x.date) + ' ' + hStr(x.date))) + '</span>' + (x.time ? ' · <span class="nw">' + esc(sd(() => t12(x.time))) + '</span>' : '')) + rqLine('pin', x.venue ? esc(x.venue) : '')
      : t === 'birth' ? rqLine('cal', `<span class="nw">${esc(bFmt(x.y, x.m, x.d))}</span> · <span class="nw">المسجّل الحالي: ${cur ? esc(cur) : 'ما فيه'}</span>`)
      : t === 'card' ? rqLine('info', [sp.degree, sp.occ === 'birth' && sp.father ? (sp.mom ? 'الأم: ' : 'الأب: ') + sp.father : '', sp.date].filter(Boolean).map(v => '<span class="nw">' + esc(String(v)) + '</span>').join(' · '))
      : (x.bd && x.bd.y ? rqLine('cal', '<span class="nw">تاريخ الميلاد: ' + esc(bFmt(x.bd.y, x.bd.m, x.bd.d)) + '</span>') : '');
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
      ${L.length ? L.map(([x, s]) => sd(() => rq2(x, s))).join('') : tot ? '' : `<div class="ad-zero"><i>${sv('check')}</i><b>ما فيه شي بانتظارك</b><small>أول ما يوصل طلب أو اقتراح يطلع هنا</small></div>`}
      ${nH ? `<button type="button" class="adr" data-ib="hist" aria-expanded="${AD.ib === 'hist'}">${sv('clock')}<span><b>السابقة</b><small>${nCount(nH, ['قرار واحد', 'قراران', 'قرارات', 'قراراً'])}${last ? ' · آخرها ' + esc(last) : ''}</small></span>${CHV}</button>${AD.ib === 'hist' ? `<div class="ib-prev">${hfHtml()}</div>` : ''}` : ''}
      <h3 class="adp-sub">التنبيهات</h3>${adAlerts(P)}`;
    rqBind(el); sugBind(el); phBind(); back(); rqCcFill(el);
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
  function adBindAll() { phBind(); grBind(); bindSup(); adBind(); momAdBind(); pnBind(); }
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
    const a = S.all.filter(n => !n.pending), k = a.filter(n => n.birth).length, f = a.filter(n => n.bfull).length, pb = (S.reqs || []).filter(r => r.type === 'birth' && r.status === 'pending').length;
    return `<div class="as-grp" style="margin-top:0"><h4>نصوص الموقع</h4>
        <label class="as-f"><span>اسم المنصة</span><input id="as-name" maxlength="40" value="${esc(S.site.name)}"></label>
        <label class="as-f"><span>عبارة الترحيب <small>تطلع فوق الاسم في الرئيسية</small></span><input id="as-welcome" maxlength="40" value="${esc(S.site.welcome)}"></label>
        <label class="as-f"><span>سطر النسب <small>يطلع تحت الاسم في الرئيسية</small></span><input id="as-lineage" maxlength="80" value="${esc(S.site.lineage)}"></label>
        <label class="as-f"><span>رقم واتساب الإدارة <small>يطلع للزوار زر «تواصل مع الإدارة». اتركه فاضي إذا ما تبيه.</small></span><input id="as-contact" inputmode="tel" dir="ltr" placeholder="05xxxxxxxx" maxlength="16" value="${esc(S.site.contact)}"></label>
        <div class="as-act"><button type="button" class="btn" id="as-save">احفظ</button><button type="button" class="btn line" id="as-reset">رجّع النصوص الأصلية</button></div></div>
      <div class="as-grp"><h4>وش يشوف الزوار</h4>
        ${SECS.map(([k2, t, d]) => `<label class="as-sw"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-sec="${k2}" ${S.site.hide[k2] ? '' : 'checked'}><i></i></label>`).join('')}
        <label class="as-sw"><span><b>تاريخ الميلاد (هجري)</b><small>مسجّل: ${ar(k)} من ${ar(a.length)} · ${ar(f)} بتاريخ كامل · ${pb ? nCount(pb, ['طلب واحد', 'طلبين', 'طلبات', 'طلباً']) + ' بانتظارك' : 'ما فيه طلبات'}</small></span><input type="checkbox" data-birth ${S.site.birthOn ? 'checked' : ''}><i></i></label>
        <p class="as-note">القسم المطفي يختفي عن الزوار، وأنت تشوفه. «تاريخ الميلاد» لما تفتحه يظهر في «ملفي» لكل واحد يسجّل تاريخه، والأب يسجّل لأبنائه.</p></div>`;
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
    const live = act.filter(o => o.last > wk); if (!live.length) return { lv: 'ok', t: 'سليمة', sub: 'المنصة تعمل بشكل سليم' };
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
    const { act, hid } = hlItems();
    const list = act.length ? `<ol class="hl-l">${act.slice(0, 20).map(o => { const [ck, ct] = hlChip(o);
      return `<li class="hl-i"><div class="hl-it"><b>${esc(hlDesc(o))}</b><span class="hl-st ${ck}">${ct}</span></div>
        <div class="hl-ft"><p class="hl-m">${sv('users')}<span>${nCount(Math.max(1, o.dev || 1), ['جهاز واحد', 'جهازين', 'أجهزة', 'جهازاً'])} تقريباً · من ${esc(hlRel(o.first).replace(/^قبل /, ''))}${ck === 'gone' ? ' · آخر مرة ' + esc(hlRel(o.last)) : ''}</span></p>
        <button type="button" class="hl-hide" data-hl="fx" data-fp="${esc(o.fp)}">إخفاء</button></div></li>`; }).join('')}</ol>`
      : `<div class="hl-ok"><span>${sv('shield')}</span><b>المنصة تعمل بشكل سليم</b><small>ما وصلت أي مشكلة من أجهزة الأسرة. لو صار شي يوصلك هنا تلقائياً، بدون ما أحد يرسل لك.</small></div>`;
    return `${hlBars()}${list}${hid ? `<p class="hl-hid">${nCount(hid, ['مشكلة وحدة مخفية', 'مشكلتين مخفيتين', 'مشاكل مخفية', 'مشكلة مخفية'])} لأنك أخفيتها، وترجع لو تكررت. <button type="button" data-hl="un">أظهرها</button></p>` : ''}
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
    ['decision', 'check', 'ردّك على الطلبات', 'لصاحب الطلب بس'], ['inbox', 'bell', 'طلب جديد يوصلني', 'لك أنت بس']];
  const PN_H = [[5, '٨ الصبح'], [9, '١٢ الظهر'], [13, '٤ العصر']], PN_W = [['t', 'قبلها بيوم'], ['d', 'يومها'], ['b', 'الاثنين']];
  const PN_SRC = { me: ['منك', 'pen'], rem: ['تذكير تلقائي', 'cal'], news: ['خبر', 'news'], mom: ['لحظة', 'mom'], dec: ['ردّ على طلب', 'check'] };
  const PN_DEV = ['جهاز واحد', 'جهازين', 'أجهزة', 'جهازاً'], PN_TMAX = 60, PN_BMAX = 160;
  const pi = p => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${p}</svg>`;
  const PI = { phone: pi('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'), send: pi('<path d="M21 3L10 14"/><path d="M21 3l-6.5 18-3.5-7-7-3.5z"/>'),
    sl: pi('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'), ok: pi('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), list: pi('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>') };
  const PN = { d: null, at: 0, busy: false, err: '', tp: 'rem', p: { name: '', occ: '', txt: '', f: false }, ed: null, extra: null, ph: true, bl: true, conf: false, sending: '', msg: '', bad: false };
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
  }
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
  function pnTopHtml() {
    const D = PN.d, c = D && D.cfg, L = D && D.last;
    const tile = (v, t) => `<div><dd>${v}</dd><dt>${t}</dt></div>`;
    const stats = `<dl class="pn-st" aria-label="أرقام الإشعارات" aria-busy="${!D}">${tile(D ? esc(ar(D.devices)) : '…', 'جهاز مفعّل')}${tile(D ? (L ? esc(ar(L.ok)) : '—') : '…', 'وصلهم آخر إشعار')}${tile(D ? '+' + esc(ar(D.fresh)) : '…', 'هذا الأسبوع')}</dl>`;
    if (!D) return stats + (PN.err ? `<p class="hl-msg">${sv('alert')}${esc(PN.err)} <button type="button" class="hl-retry" data-pn="re">جرّب مرة ثانية</button></p>` : `<p class="hl-msg hl-ld"><i></i>نجيب أرقام الإشعارات…</p>`);
    const kinds = `<section class="atl pn-sec"><div class="atl-h"><span class="atl-ic">${PI.sl}</span><span><b>وش يوصل للأسرة</b><small>أي نوع توقفه ما يرسل إشعار لين ترجّعه</small></span></div>
      <ul class="pn-ks">${PN_KINDS.map(([k, ic, t, s]) => `<li><label class="pn-k"><span class="pn-ki">${sv(ic)}</span><span class="pn-kt"><b>${t}</b><small>${s}</small></span><input type="checkbox" role="switch" data-pnk="${k}"${c.on[k] ? ' checked' : ''}><i class="pn-sw" aria-hidden="true"></i></label></li>`).join('')}</ul></section>`;
    const hn = (PN_H.find(x => x[0] === c.hour) || PN_H[0])[1];
    const seg = (key, arr, cur, lbl) => `<div class="pn-seg" role="group" aria-label="${lbl}">${arr.map(([v, t]) => `<button type="button" data-pn="${key}" data-v="${v}" aria-pressed="${cur === v}">${t}</button>`).join('')}</div>`;
    const rem = `<section class="atl pn-sec${c.on.event ? '' : ' pn-dim'}"><div class="atl-h"><span class="atl-ic">${sv('clock')}</span><span><b>تذكير المناسبات</b><small>${c.on.event ? 'بتوقيت السعودية' : 'موقوف من «وش يوصل للأسرة»'}</small></span><span class="pn-now">الحين: ${hn}</span></div>
      <p class="pn-lb">الوقت</p>${seg('hr', PN_H, c.hour, 'وقت التذكير')}<p class="pn-lb">متى يوصل</p>${seg('wh', PN_W, c.when, 'متى يوصل التذكير')}</section>`;
    return stats + kinds + rem;
  }
  function pnLogHtml() {
    const D = PN.d; if (!D) return '';
    const L = D.log || [];
    const rows = L.length ? `<ol class="pn-lg">${L.slice(0, 60).map(x => { const s = PN_SRC[x.s] || PN_SRC.me, n = Math.max(0, x.n | 0), ok = Math.min(n, Math.max(0, x.ok | 0)), pc = n ? Math.round(ok / n * 100) : 0;
      const res = n === 1 ? (ok ? 'وصل' : 'ما وصل') : n ? `${ar(ok)} من ${ar(n)}` : 'ما فيه أجهزة';
      return `<li><span class="pn-li ${esc(x.s)}">${sv(s[1])}</span><div class="pn-lt"><div class="pn-lr"><b>${esc(x.t || '')}</b><span class="pn-res">${esc(res)}</span></div><small>${esc(s[0])} · ${esc(pnWhen(x.at))}</small><div class="pn-bar" aria-hidden="true"><i style="width:${pc}%"></i></div></div></li>`; }).join('')}</ol>`
      : `<p class="pn-empty">ما انرسل أي إشعار خلال آخر ٣٠ يوم.</p>`;
    return `<section class="atl pn-sec"><div class="atl-h"><span class="atl-ic">${PI.list}</span><span><b>آخر الإشعارات</b><small>آخر ٣٠ يوم</small></span></div>${rows}</section>`;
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
      <section class="atl pn-sec pn-c" id="pn-cmp">${pnCmpHtml()}</section>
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
        if (PN.ph) { const r = await pnReq('/notify', { kind: 'custom', title: d.t, body: d.b, url, to: 'all' });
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
      <label class="pn-opt"><input type="radio" name="pn-ask" value="1"${off ? '' : ' checked'}><span><b>أرسل إشعار للجميع</b><small>${dv ? 'يوصل لـ' + esc(nCount(dv, PN_DEV)) + ' الحين' : 'يوصل لكل جهاز مفعّل'}</small></span></label>
      <label class="pn-opt"><input type="radio" name="pn-ask" value="0"${off ? ' checked' : ''}><span><b>بدون إشعار</b><small>للأخبار البسيطة والتصحيحات</small></span></label>
      ${off ? '<p class="pn-note">إشعارات الأخبار موقوفة من تبويب «الإشعارات»، فما راح يوصل شي حتى لو اخترت الإرسال.</p>' : ''}
      <button type="button" class="pn-done">تم</button></div>`;
    document.body.appendChild(m);
    const close = send => { m.remove(); document.removeEventListener('keydown', key, true);
      if (send && window.JNDPush) JNDPush.notify({ kind: 'news', title: 'خبر جديد من الأسرة', body: String(n.title || '').replace(/\s+/g, ' ').slice(0, 90), url: './#news', to: 'all' }).then(() => { PN.at = 0; });
      toast(send ? 'نرسل الإشعار للأسرة' : 'نُشر بدون إشعار'); if (back && back.isConnected) sd(() => back.focus()); };
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); } };
    document.addEventListener('keydown', key, true);
    m.querySelector('.pn-done').onclick = () => { const r = m.querySelector('input[name=pn-ask]:checked'); close(!!r && r.value === '1'); };
    const f = m.querySelector('input[name=pn-ask]:checked'); if (f) f.focus();
  }
  const logBody = () => `<div class="as-bk ad-acts">${S.cfg.persistLocal ? '<button type="button" class="btn line" data-cmd="export">أرسل تعديلات الجهاز للمطوّر</button>' : ''}<button type="button" class="btn line" data-cmd="exportlog">نزّل سجل التعديلات (إكسل)</button></div>
      <div class="a-log" id="ad-log"></div>`;
  const AD_BODY = { ev: () => '<div class="ad-list" id="ad-lz-ev"></div>', nw: () => '<div class="ad-list" id="ad-lz-nw"></div>', gr: () => grAdminHtml(), dup: () => '<div id="ad-lz-dup"></div>',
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
      ${adf('gr', 'mail', 'تهنئة الأسرة', g ? 'شغّالة: ' + GR[g.k].b : 'مو شغّالة')}`;
  }
  function adToolsTab() {
    const ids = adminIds(), bt = +localStorage.getItem('jnd-bk-at') || 0, lv = bkLv(), bd = bt ? new Date(bt) : null;
    const last = bd ? `آخر نسخة: ${esc(nDate(ymd(bd)))} <small>· ${esc(sd(() => wday(ymd(bd)) + ' ' + hStr(ymd(bd))))}</small>` : 'ما نزّلت نسخة للحين';
    return `<div class="adp-h"><h2>الأدوات</h2><small>صحة المنصة والنسخ والتصدير</small></div>
      <section class="atl hl" id="ad-s-err" aria-live="polite"><div id="hl-box">${hlHead()}<div class="hl-b">${hlHtml()}</div></div></section>
      <div class="atl" id="ad-bk"><div class="atl-h"><span class="atl-ic">${sv('save')}</span><span><b>النسخ الاحتياطي</b><small>نسخة كاملة فيها الأسماء والمناسبات والأخبار والطلبات والسجل والإعدادات. الجوالات تبقى مشفّرة فيها.</small></span></div>
        <p class="atl-last ${lv}"><i></i><span>${last}</span></p>
        <div class="adrow2"><button type="button" class="abtn pri" id="bk-dl">${sv('down')}نزّل نسخة الحين</button><button type="button" class="abtn line" id="bk-up">${sv('up')}رجّع من نسخة</button></div>
        <input type="file" id="bk-file" accept=".json,application/json" hidden><div id="bk-conf" class="bk-conf" hidden></div></div>
      <div class="atl" id="ad-xl"><div class="atl-h"><span class="atl-ic gold">${sv('sheet')}</span><span><b>التصدير لإكسل</b><small>ملف فيه كل أفراد الشجرة، يفتح في إكسل.</small></span></div>
        <div class="atl-cols" aria-label="أعمدة الملف">${['الرقم', 'الاسم', 'رقم الأب', 'نسب الأب', 'الجنس', 'تاريخ الميلاد', 'حالة التأكيد'].map(t => `<span>${t}</span>`).join('')}</div>
        <div class="adrow2 one"><button type="button" class="abtn line" data-xl="tree">${sv('down')}صدّر الشجرة لإكسل</button><button type="button" class="abtn line" data-cmd="exportlog">${sv('down')}نزّل سجل التعديلات (إكسل)</button></div></div>
      <div class="atl" id="ad-imp"><div class="atl-h"><span class="atl-ic">${sv('up')}</span><span><b>أضف أسماء من إكسل</b><small>لما يكون عندك أسماء كثيرة. قبل الإضافة تنحفظ نسخة احتياطية تلقائياً، وتقدر تتراجع.</small></span></div>
        <div class="atl-steps"><span>الملف</span><span>المراجعة</span><span>الإضافة</span></div>
        <button type="button" class="abtn pri full" data-xl="imp">استورد من إكسل${ARW}</button></div>
      <h3 class="adp-sub">الإعدادات</h3>
      ${adf('set', 'gear', 'نصوص الموقع وأقسامه', 'اسم المنصة، الترحيب، وش يشوف الزوار')}
      ${adf('sup', 'shield', 'المشرفون', ids.length ? nCount(ids.length, ['مشرف واحد', 'مشرفين', 'مشرفين', 'مشرفاً']) : 'ما حددت مشرفين')}
      ${adf('log', 'pen', 'سجل التعديلات', (S.log || [])[0] ? 'آخر تعديل: ' + esc(nDate(String(S.log[0].at || ''))) : 'ما فيه تعديلات')}`;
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
        ${hd ? `<p class="ad-date">${sv('moon')}<time>${esc(hd)}</time></p>` : ''}
        <dl class="ad-k2" aria-label="أرقام المنصة"><div><dt>فرد</dt><dd>${ar(all.length)}</dd></div><div><dt>أجيال</dt><dd>${ar(gens)}</dd></div><div><dt>مناسبة قادمة</dt><dd>${ar(upcoming().length)}</dd></div><div><dt>خبر</dt><dd>${ar(newsSorted().length)}</dd></div></dl>
        <div class="ad-st2" role="group" aria-labelledby="ad-st2-t"><div class="ad-st2-h"><span id="ad-st2-t">حالة الأسماء</span><span>اضغط أي حالة وتفتح لك <b>الشجرة</b></span></div>
          <div class="ad-bar" aria-hidden="true">${['ok', 'pr', 'un'].map(k => cnt[k] ? `<i class="${k}" style="flex:${cnt[k]}"></i>` : '').join('')}</div>
          <div class="ad-st2-b">${[['ok', 'مؤكد'], ['pr', 'غير مؤكد'], ['un', 'غير واضح']].map(([k, t]) => `<button type="button" class="ast-${k}" data-adh="${k}" aria-pressed="${tab === 'tree' && AD.st === k}"><b>${ar(cnt[k])}</b><small><i></i>${t}</small></button>`).join('')}</div></div>
      </div>${P.n ? `<button type="button" class="ad-wait" data-adw><span class="w-ic">${sv('inbox')}</span><span>عندك ${nCount(P.n, ['أمر واحد', 'أمران', 'أمور', 'أمراً'])} بانتظار قرارك<small>${wsub}</small></span>${CHV.replace('class="arw"', 'class="w-go"')}</button>`
        : `<div class="ad-wait calm"><span class="w-ic">${sv('check')}</span><span>ما فيه شي بانتظارك اليوم<small>خلصت كل الطلبات والاقتراحات</small></span></div>`}
      </header>
      <nav class="adt" role="tablist" aria-label="أقسام لوحة المشرف">${AD_TABS.map(([k, ic, t]) => { const on = tab === k, n = k === 'inbox' ? P.n : 0;
        return `<button type="button" role="tab" id="adt-${k}" aria-controls="adp-${k}" data-adt="${k}" aria-selected="${on}" tabindex="${on ? 0 : -1}"${n ? ` aria-label="${t}، ${nCount(n, ['أمر واحد', 'أمران', 'أمور', 'أمراً'])}"` : ''}>${sv(ic)}<span>${t}</span>${n ? `<i class="adt-n" aria-hidden="true">${n > 99 ? '99+' : ar(n)}</i>` : ''}</button>`; }).join('')}</nav>
      <section class="adp" id="adp-${tab}" role="tabpanel" aria-labelledby="adt-${tab}">${tab === 'tree' ? adTreeTab(all, dups) : tab === 'mom' ? adMomTab() : tab === 'tools' ? adToolsTab() : tab === 'push' ? adPushTab() : ''}</section>`;
    if (tab === 'inbox') adInbox(dups);
    adBindAll();
    if (tab === 'tree') adDraw();
    if (AD.sec) adFill(AD.sec);
    back();
    if (fk) { const x = document.getElementById(fk.id); if (x && box.contains(x)) { x.focus({ preventScroll: true }); if (fk.s != null && fk.s !== '') sd(() => x.setSelectionRange(fk.s, fk.e)); } }
    if (AD.to) { const id = AD.to; AD.to = null; requestAnimationFrame(() => { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: dnRM() ? 'auto' : 'smooth', block: 'start' }); }); }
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
      $('#a-res').innerHTML = res.map(n => `<button type="button" data-id="${n.id}"><span class="dot" style="background:${ROLE[n.role].c}"></span><span style="flex:1;min-width:0"><b>${esc(n.name)}</b> ${n.parent ? (n.gender === 'female' ? 'بنت ' : 'بن ') + esc(chain(n).slice(1, 6).map(dispName).join(' بن ').replace(' بن آل جنيدلي', ' آل جنيدلي')) : 'آل جنيدلي'}<small>${n.kids.length ? ` · ${n.kids.length} أبناء` : ''}</small></span>${relTag(n)}</button>`).join('')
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
  const momLeft = x => { const d = Math.round((momDay0(x.exp - 1) - momDay0(Date.now())) / MOM_DAY);
    return d <= 0 ? 'تختفي اليوم' : d === 1 ? 'تختفي غداً' : d === 2 ? 'تختفي بعد يومين' : `تختفي بعد ${ar(d)} ${d <= 10 ? 'أيام' : 'يوماً'}`; };
  const momTitle = m => m.k === 'p' ? (m.cap || 'صورة بدون تعليق') : m.k === 'b' ? `${m.n.gender === 'female' ? 'مولودة جديدة' : 'مولود جديد'}: ${m.n.name} ${m.n.gender === 'female' ? 'بنت' : 'بن'} ${m.n.parent.name}${m.n.parent.parent ? ' بن ' + m.n.parent.parent.name : ''}` : m.k === 'e' ? `اليوم ${evTitle(m.e)}` : `خبر جديد: ${m.n.title || ''}`;
  const MOM_AUTO = [['b', 'baby', 'مولود جديد'], ['e', 'cal', 'مناسبة اليوم'], ['n', 'news', 'خبر جديد']];
  function adMomHtml() {
    const L = momList().slice().reverse(), I = MOM.idx || momClean({});
    return `<div class="adp-h"><h2>لحظات الأسرة</h2><small>تطلع للأسرة في الشعار فوق</small></div>
      <button type="button" class="abtn gold full" data-mom-add>${sv('plus')}أضف لحظة</button>
      <div class="mm-sw mm-vt"><label>${sv('eye')}<span><b>اعرض عدد المشاهدات للأسرة</b><small>يشوف الأعضاء العدد فقط بدون أسماء</small></span><input type="checkbox" data-mmvc${S.site && S.site.momVc ? ' checked' : ''}><i aria-hidden="true"></i></label></div>
      <h3 class="adp-sub">المنشورة الحين (${ar(L.length)})</h3>
      ${L.length ? `<div class="mm-l">${L.map(m => `<div class="mm-r"><button type="button" class="mm-th${m.k === 'p' ? '' : ' auto'}" data-mmopen="${esc(m.id)}"${m.k === 'p' ? ` data-mmth="${esc(m.id)}"` : ''} aria-label="اعرض اللحظة">${sv(m.k === 'p' ? 'img' : m.k === 'b' ? 'baby' : m.k === 'e' ? 'cal' : 'news')}</button>
        <div class="mm-t"><b>${esc(momTitle(m))}</b><small><span class="mm-k${m.k === 'p' ? '' : ' auto'}">${m.k === 'p' ? 'صورة' : 'تلقائي'}</span>${momLeft(m)}</small></div>
        <button type="button" class="mm-vc" data-mmvcn="${esc(m.id)}" aria-label="من شاف اللحظة" disabled><b>…</b><span>شافها</span></button>
        <button type="button" class="mm-del" data-mmdel="${esc(m.id)}" aria-label="احذف اللحظة">${sv('trash')}</button></div>`).join('')}</div>
        <p class="mm-lock">${sv('lock')}الأسماء تطلع لك فقط لما تضغط على العدد</p>`
        : '<p class="ad-empty mm-none">ما فيه لحظات منشورة الحين. اضغط «أضف لحظة» وابدأ.</p>'}
      <h3 class="adp-sub">اللحظات التلقائية</h3><p class="mm-sub">تطلع لحالها من بيانات الأسرة</p>
      <div class="mm-sw">${MOM_AUTO.map(([k, ic, t]) => `<label>${sv(ic)}<span><b>${t}</b></span><input type="checkbox" data-mmsw="${k}"${I.auto[k] ? ' checked' : ''}><i aria-hidden="true"></i></label>`).join('')}</div>`;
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
    $$('[data-mmvcn]', box).forEach(b => b.onclick = () => momWho(b.dataset.mmvcn));
    const fill = () => $$('[data-mmvcn]', box).forEach(b => { const o = MOM.vc[b.dataset.mmvcn], n = o ? Object.keys(o).length : 0; $('b', b).textContent = ar(n); b.disabled = false; b.setAttribute('aria-label', `شافها ${ar(n)}، اعرض الأسماء`); });
    if ($('[data-mmvcn]', box)) momVcLoad(!MOM.vcAt || Date.now() - MOM.vcAt > 60000).then(fill).catch(() => $$('[data-mmvcn] b', box).forEach(b => { b.textContent = '؟'; }));
    const vt = $('[data-mmvc]', box); if (vt) vt.onchange = async () => {
      const on = vt.checked; vt.disabled = true;
      try { await JNDCloud.momPut('vcfg', { on: on ? '1' : '0' }); S.site.momVc = on; localStorage.setItem('jnd-site', JSON.stringify(S.site)); logIt('لحظات الأسرة', (on ? 'إظهار' : 'إخفاء') + ' عدد المشاهدات للأسرة'); toast('انحفظ'); }
      catch (e) { vt.checked = !on; toast('ما انحفظ، جرّب مرة ثانية'); }
      vt.disabled = false;
    };
    $$('[data-mmth]', box).forEach(async el => { try { const s = await momImg(el.dataset.mmth); if (document.body.contains(el)) el.innerHTML = `<img src="${s}" alt="">`; } catch (e) { } });
  }
  // نقرأ الفهرس من السحابة قبل الكتابة (مشرف ثاني يمكن عدّله)، ونطبّق التعديل، ونكتبه
  async function momIdxWrite(fn) {
    if (!momCloud()) throw new Error('cloud');
    const d = await JNDCloud.momGet('idx'); let o = {}; if (d && typeof d.v === 'string') try { o = JSON.parse(d.v); } catch (e) { }
    const I = momClean(o), now = Date.now(); fn(I); Object.keys(I.hid).forEach(k => { if (I.hid[k] < now) delete I.hid[k]; });
    const v = JSON.stringify(I); if (v.length > MOM_IDX_MAX) throw new Error('full');
    await JNDCloud.momPut('idx', { v }); MOM.idx = I; MOM.at = now; IDB.set('idx', I); momLogo(); return I;
  }
  async function momDelete(id, btn) {
    const m = momList().find(x => x.id === id); if (!m) { adminRender(); return; } if (btn) btn.disabled = true;
    try {
      if (m.k === 'p') { await JNDCloud.momDel(id); await momIdxWrite(I => { I.l = I.l.filter(x => x.id !== id); }); IDB.del('img:' + id); JNDCloud.momDel('v-' + id).catch(() => { }); }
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
      const I = momClean(o), old = I.l.filter(x => x.exp <= now).map(x => x.id);
      let orph = []; try { orph = (await JNDCloud.momList()).filter(x => {   // v59: مستندات المشاهدات v-… تنمسح مع لحظتها (والتلقائية بعد 10 أيام)، و vcfg يبقى
        if (x.id === 'idx' || x.id === 'vcfg') return false; const live = id => I.l.some(y => y.id === id && y.exp > now);
        if (x.id.startsWith('v-')) { const id = x.id.slice(2); return id.startsWith('m') ? !live(id) && now - x.ct > MOM_DAY : now - x.ct > 10 * MOM_DAY; }
        return !I.l.some(y => y.id === x.id) && now - x.ct > MOM_DAY; }).map(x => x.id); } catch (e) { }
      const staleHid = Object.keys(I.hid).some(k => I.hid[k] < now);
      if (!old.length && !orph.length && !staleHid) return;
      for (const id of old.concat(orph)) { try { await JNDCloud.momDel(id); } catch (e) { } IDB.del('img:' + id); }
      if (old.length || staleHid) await momIdxWrite(J => { J.l = J.l.filter(x => x.exp > now); });
      if (old.length) { toast(`انمسحت ${nCount(old.length, ['لحظة منتهية', 'لحظتان منتهيتان', 'لحظات منتهية', 'لحظة منتهية'])}`); logIt('لحظات الأسرة', 'مسح اللحظات المنتهية'); }
      if (S.view === 'admin' && AD.tab === 'mom') adminRender();
    } catch (e) { MOM.swept = 0; }
  }
  /* ── ضغط الصورة في الجوال: عرض 1080 بالكثير وحجم ≈120KB، والرسم على canvas يمسح بيانات الصورة (ومنها الموقع) ── */
  const momB64Size = s => Math.floor(s.length * 3 / 4);
  function momDecode(file) {
    return new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('decode')); }; im.src = u; });
  }
  async function momCompress(file) {
    const im = await momDecode(file), W0 = im.naturalWidth, H0 = im.naturalHeight; if (!W0 || !H0) throw new Error('decode');
    let s = Math.min(1, 1080 / W0, 1920 / H0), out = '';
    for (let round = 0; round < 4; round++) {
      const w = Math.max(1, Math.round(W0 * s)), h = Math.max(1, Math.round(H0 * s)), c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
      for (const q of [0.82, 0.74, 0.66, 0.58, 0.5]) { out = c.toDataURL('image/jpeg', q).split(',')[1] || ''; if (momB64Size(out) <= 125000) return { b: out, w, h, kb: Math.round(momB64Size(out) / 1024) }; }
      s *= 0.8; c.width = c.height = 0;
    }
    if (out && momB64Size(out) <= 200000) return { b: out, kb: Math.round(momB64Size(out) / 1024) };
    throw new Error('size');
  }
  function momAddOpen() {
    if (!momCloud() || !JNDCloud.hasTok()) { toast('سجّل دخول الإدارة عشان تنشر لحظة'); return; }
    const old = $('#mom-add'); if (old) old.remove();
    const MA = { b: '' }, ret = document.activeElement;
    const d = document.createElement('div'); d.className = 'sh'; d.id = 'mom-add'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'ma-h');
    d.innerHTML = `<div class="sh-c"><div class="sh-grip"></div>
      <div class="sh-h"><h3 id="ma-h">أضف لحظة</h3><button class="sh-x" type="button" aria-label="إغلاق">${sv('xmark')}</button></div>
      <div id="ma-ph"></div><input type="file" id="ma-file" accept="image/*" hidden>
      <label class="fld"><span>تعليق قصير (اختياري)<small id="ma-n">${ar(0)} من ${ar(MOM_CAP)}</small></span><input id="ma-cap" maxlength="${MOM_CAP}" placeholder="مثال: من اجتماع الأسرة في بريدة" autocomplete="off"></label>
      <div class="fld"><span id="ma-dl">تختفي بعد</span><div class="seg3" role="radiogroup" aria-labelledby="ma-dl">${[[1, 'يوم'], [3, '3 أيام'], [7, 'أسبوع']].map(([v, t]) => `<label><input type="radio" name="ma-d" value="${v}"${v === 3 ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></div>
      <p class="ma-err" id="ma-err" role="alert" hidden></p>
      <p class="note">${sv('info')}<span>المنصة مفتوحة لكل من عنده الرابط، فاختر الصور بعناية.</span></p>
      <div class="adrow2"><button type="button" class="abtn gold" id="ma-go">انشر اللحظة</button><button type="button" class="abtn line" id="ma-no">إلغاء</button></div></div>`;
    document.body.appendChild(d); document.body.classList.add('sh-open');
    const ph = $('#ma-ph', d), file = $('#ma-file', d), cap = $('#ma-cap', d), go = $('#ma-go', d), er = $('#ma-err', d);
    const err = t => { er.textContent = t; er.hidden = !t; };
    const pick = () => { file.value = ''; file.click(); };
    const draw = (t) => { ph.innerHTML = MA.b ? `<div class="ph-pick"><img src="data:image/jpeg;base64,${MA.b}" alt="معاينة الصورة"><button type="button" class="ph-chg" id="ma-chg">${sv('img')}غيّر الصورة</button></div>`
      : `<button type="button" class="ph-empty" id="ma-pick"${t ? ' disabled' : ''}>${sv('img')}${t || 'اختر صورة'}</button>`; const b = $('#ma-pick, #ma-chg', ph); if (b) b.onclick = pick; };
    draw();
    file.onchange = async () => {
      const f = file.files && file.files[0]; if (!f) return; err('');
      const heic = /hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name || '');
      if (!heic && !/^image\//.test(f.type || '')) { err('الملف مو صورة، اختر صورة JPG أو PNG'); return; }
      const keep = MA.b; MA.b = ''; draw('جاري تجهيز الصورة…'); go.disabled = true;
      try { const r = await momCompress(f); MA.b = r.b; MA.kb = r.kb; }
      catch (e) { MA.b = keep; err(heic ? 'صورة HEIC ما انفتحت في هالمتصفح، اختر صورة JPG أو PNG' : String(e && e.message) === 'decode' ? 'الملف مو صورة، اختر صورة JPG أو PNG' : 'ما تجهّزت الصورة، جرّب صورة ثانية'); }
      go.disabled = false; draw();
    };
    cap.oninput = () => { $('#ma-n', d).textContent = `${ar(cap.value.length)} من ${ar(MOM_CAP)}`; };
    const close = () => { d.remove(); document.body.classList.remove('sh-open'); document.removeEventListener('keydown', key, true); try { ret && ret.focus({ preventScroll: true }); } catch (e) { } };
    const key = e => { if (e.key === 'Escape' && !go.disabled) { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
    document.addEventListener('keydown', key, true);
    $('.sh-x', d).onclick = $('#ma-no', d).onclick = close;
    d.addEventListener('click', e => { if (e.target === d && !go.disabled) close(); });
    go.onclick = async () => {
      err(''); const c = cap.value.trim().replace(/\s+/g, ' ');
      if (!MA.b) { err('اختر صورة أول'); return; }
      if (c.length > MOM_CAP) { err('التعليق طويل، اختصره'); return; }
      if ((MOM.idx || momClean({})).l.filter(x => x.exp > Date.now()).length >= MOM_MAX) { err('مساحة اللحظات امتلأت، احذف لحظة أول'); return; }
      const dur = +(($('input[name=ma-d]:checked', d) || {}).value || 3), id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      go.disabled = true; go.textContent = 'جاري النشر…'; $('#ma-no', d).disabled = true;
      try {
        await JNDCloud.momPut(id, { b: MA.b });
        const now = Date.now();
        try { await momIdxWrite(I => { if (I.l.filter(x => x.exp > now).length >= MOM_MAX) throw new Error('full'); I.l.push({ id, at: now, exp: now + dur * MOM_DAY, cap: c }); }); }
        catch (e) { JNDCloud.momDel(id).catch(() => { }); throw e; }
        IDB.set('img:' + id, MA.b); logIt('لحظات الأسرة', 'نشر لحظة' + (c ? ': ' + c : '')); close(); if (window.JNDPush) JNDPush.notify({ kind: 'moment', title: 'لحظة جديدة من الأسرة', body: c ? c.slice(0, 90) : 'افتحوا المنصة وشوفوا اللحظة من الشعار', url: './#moments', to: 'all' }); toast('نُشرت اللحظة، وتطلع للأسرة في الشعار'); adminRender();
      } catch (e) { go.disabled = false; go.textContent = 'انشر اللحظة'; $('#ma-no', d).disabled = false; err(String(e && e.message) === 'full' ? 'مساحة اللحظات امتلأت، احذف لحظة أول' : 'ما تم النشر، جرّب مرة ثانية'); }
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
.mm-lock{display:flex;align-items:center;gap:6px;margin:10px 2px 0;font-size:12.5px;color:var(--muted)}
.mm-lock svg{width:16px;height:16px;flex:none}
/* v60 · صحة المنصة */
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
#admin .adt{grid-template-columns:repeat(5,minmax(0,1fr))}
@media (max-width:374px){#admin .adt button{font-size:12px;letter-spacing:-.3px}#admin .adt{gap:2px}}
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
`;
  // أنماط اللوحة نفسها: كانت في index.html، وانتقلت هنا عشان الزائر ما يحمّلها. ترجع لنفس مكانها بالضبط (وسوم style[data-adm] فاضية في index.html) فترتيب الأنماط ما يتغيّر
  const ADM_CSS_AT = [".ad-q{display:flex;align-items:center;gap:8px;height:44px;padding:0 12px;border-radius:14px;background:#F4F6F4;border:1.5px solid transparent}\n.ad-q:focus-within{border-color:var(--gold);background:#fff}\n.ad-q svg{width:17px;height:17px;fill:none;stroke:var(--muted);stroke-width:2} .ad-q input{flex:1;border:0;outline:0;background:none;font-family:inherit;font-size:14px}\n.ad-list{margin-top:6px}\n.ad-row{display:flex;align-items:center}\n.ad-row+.ad-row{border-top:1px solid #EEF1EE}\n.ad-av,.ad-d{flex-shrink:0;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;align-content:center;background:#E6EFEC;color:var(--g-dark);font-family:var(--display);font-size:18px;line-height:1}\n  .ad-d small{font-family:inherit} \n.ad-img{flex-shrink:0;width:40px;height:40px;border-radius:12px;object-fit:cover;object-position:top}\n.ad-rt{flex:1;min-width:0} .ad-rt b{display:block;font-size:14px;color:var(--ink)} .ad-rt small{display:block;font-size:12.5px;color:var(--muted);line-height:1.6}\n.ad-btns{display:flex;flex-shrink:0}\n.ad-btns button{width:32px;height:32px;border-radius:10px;border:1px solid var(--line);background:#fff;cursor:pointer;font-size:14px;color:var(--g-dark)}\n.ad-btns button.del{color:#B04A32} .ad-btns button.armed{width:auto;padding:0 10px;background:#C0533A;color:#fff;font-family:inherit;font-size:12px}\n.ad-empty{text-align:center;color:var(--muted);font-size:13px;padding:14px 0;margin:0}\n.ad-more{width:100%;margin-top:8px;height:38px;border-radius:12px;border:1px dashed var(--line);background:none;font-family:inherit;color:var(--g);cursor:pointer}", ".ad-date{display:flex;align-items:center;gap:6px;margin:2px 0 0;font-size:12.5px;color:#CFE0DA}\n.ad-date svg{width:15px;height:15px;flex:none;color:#E3C98E}\n\n/* 3) أرقام المنصة: شريط داكن واحد بفواصل رفيعة */\n.ad-k2{display:grid;grid-template-columns:1fr 1fr 1.35fr 1fr;margin:14px 0 0;padding:0;border-radius:16px;\n  background:rgba(10,30,32,.22);border:1px solid rgba(255,255,255,.09)}\n.ad-k2>div{position:relative;display:flex;flex-direction:column-reverse;align-items:center;justify-content:center;padding:10px 2px 9px;text-align:center}\n.ad-k2>div+div::before{content:'';position:absolute;inset-inline-start:0;top:24%;bottom:24%;width:1px;background:rgba(255,255,255,.14)}\n.ad-k2 dt{font-size:12px;line-height:1.4;color:#D6E4DF;white-space:nowrap}\n.ad-k2 dd{margin:0;font-family:var(--num,var(--font));font-weight:700;font-size:22px;line-height:1.2;color:#F1E0B8;font-variant-numeric:lining-nums tabular-nums}\n\n/* 4) حالة التأكيد: شريط نسبة + ثلاثة أزرار تفتح «الشجرة» مفلترة */\n.ad-st2{margin-top:12px}\n.ad-st2-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 2px 6px;font-size:12px;color:#CFE0DA}\n.ad-st2-h b{font-weight:700;color:#fff}\n.ad-bar{display:flex;gap:2px;height:6px;border-radius:99px;overflow:hidden;background:rgba(255,255,255,.12)}\n.ad-bar i{display:block;height:100%;min-width:3px}\n.ad-bar .ok,.ad-st2 .ast-ok i{background:#7BD0A8} .ad-bar .pr,.ad-st2 .ast-pr i{background:#E3C27A} .ad-bar .un,.ad-st2 .ast-un i{background:#F29A8C}\n.ad-st2-b{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}\n.ad-st2 button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:4px 6px;border-radius:12px;\n  border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#E3F0EB;font:inherit;cursor:pointer;transition:background .2s,transform .15s}\n.ad-st2 button:hover{background:rgba(255,255,255,.14)} .ad-st2 button:active{transform:scale(.97)}\n.ad-st2 button i{width:8px;height:8px;border-radius:50%;flex:none}\n.ad-st2 button b{font-family:var(--num,var(--font));font-size:16px;font-weight:700;color:#F1E0B8;font-variant-numeric:lining-nums tabular-nums}\n.ad-st2 button small{display:inline-flex;align-items:center;gap:5px;font-size:12px;white-space:nowrap}\n.ad-st2 button[aria-pressed=true]{background:#FFFEFA;border-color:#FFFEFA;color:var(--ink)} .ad-st2 button[aria-pressed=true] b{color:var(--g-dark)}\n\n/* 5) شريط «حالة اليوم» أسفل البطاقة: يفتح قسم «بانتظارك» */\n.ad-wait{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:8px 16px;border:0;border-top:1px solid rgba(227,201,142,.28);\n  background:linear-gradient(90deg,rgba(201,168,102,.10),rgba(201,168,102,.22));color:#FFFEFA;font:inherit;font-size:13.5px;font-weight:700;text-align:start;cursor:pointer}\n.ad-wait:hover{background:rgba(201,168,102,.28)}\n.ad-wait .w-ic{flex:none;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:#C9A866;color:#1C4448}\n.ad-wait .w-ic svg{width:17px;height:17px}\n.ad-wait span{flex:1;min-width:0} .ad-wait small{display:block;font-size:12px;font-weight:500;color:#E7D8B4;text-wrap:balance} .ad-wait small .nw{white-space:nowrap}\n.ad-wait .w-go{width:18px;height:18px;flex:none;color:#E3C98E}\n[dir=ltr] .ad-wait .w-go{transform:scaleX(-1)}\n.ad-wait.calm{cursor:default;background:rgba(255,255,255,.05);border-top-color:rgba(255,255,255,.10)}\n.ad-wait.calm .w-ic{background:rgba(123,208,168,.18);color:#7BD0A8}\n\n/* الشريط السفلي .adt يبقى كما هو؛ نقرّبه من البطاقة */\n.ad-hero+.adt{margin-top:-2px}", ".adt{position:sticky;top:env(safe-area-inset-top);z-index:20;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;\n  margin:0 -16px 14px;padding:8px 16px;background:rgba(251,249,243,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}\n.adt button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;padding:4px 2px;\n  border:0;border-radius:14px;background:none;font:inherit;font-size:13px;font-weight:600;color:var(--muted);cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}\n.adt button svg{width:20px;height:20px}\n.adt button[aria-selected=true]{background:var(--g-dark);color:#fff}\n.adt button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}\n.adt-n{position:absolute;top:2px;inset-inline-end:auto;inset-inline-start:calc(50% + 14px);min-width:20px;height:20px;padding:0 5px;border-radius:99px;background:#C0533A;color:#fff;\n  font-style:normal;font-size:12px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 0 0 2px var(--paper)}\n.adt button[aria-selected=true] .adt-n{box-shadow:0 0 0 2px var(--g-dark)}\n@media (max-width:340px){.adt button{font-size:12.5px}.adt-n{inset-inline-end:auto;inset-inline-start:calc(50% + 12px)}}\n/* عنوان القسم */\n.adp-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:4px 2px 10px}\n.adp-h h2{margin:0;font-size:17px;color:var(--ink)}\n.adp-h small{font-size:12.5px;color:var(--muted);text-align:end}\n.adp-sub{margin:22px 2px 8px;font-size:13px;font-weight:700;color:var(--gold-dark);display:flex;align-items:center;gap:8px}\n.adp-sub::after{content:'';flex:1;height:1px;background:var(--line)}\n.adp>.adp-sub:first-child{margin-top:4px}\n/* 3) بطاقة الطلب الموحدة */\n.rq2{scroll-margin-top:84px;background:#fff;border:1px solid var(--line);border-radius:18px;padding:14px 14px 12px;box-shadow:var(--shadow-s)}\n.rq2+.rq2{margin-top:10px}\n.rq2.dec{background:#FBFAF6}\n.rq2-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.rq2-k{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 12px;border-radius:99px;background:var(--gold-soft);color:var(--gold-dark);font-size:12.5px;font-weight:700}\n.rq2-k svg{width:15px;height:15px}\n.rq2-k.k-sug{background:#E8F2ED;color:#2F6B5F}\n.rq2-rv{font-size:12px;font-weight:700;color:#7E6332;border:1px dashed #E6D3A2;border-radius:99px;padding:3px 9px}\n.rq2-t{margin-inline-start:auto;font-size:12.5px;color:var(--muted);white-space:nowrap}\n.rq2 h4{margin:10px 0 4px;font-size:16px;line-height:1.6;color:var(--g-dark);overflow-wrap:anywhere}\n.rq2-d{margin:6px 0 0;display:grid;gap:4px}\n.rq2-d div{display:grid;grid-template-columns:20px 1fr;gap:6px;align-items:start;font-size:13.5px;line-height:1.7;color:var(--ink);overflow-wrap:anywhere}\n.rq2-d svg{width:16px;height:16px;margin-top:4px;color:var(--gold)}\n.rq2-d .nw{white-space:nowrap}\n.rq2-q{margin:8px 0 0;padding:10px 12px;border-radius:12px;background:var(--paper);font-size:13.5px;line-height:1.8;color:var(--ink);overflow-wrap:anywhere;white-space:pre-line}\n.rq2-by{display:flex;align-items:center;gap:6px;margin:10px 0 0;font-size:13px;color:var(--muted);line-height:1.6}\n.rq2-by span{min-width:0;overflow-wrap:anywhere}\n.rq2-by b{color:var(--ink);font-weight:600}\n.rq2-by svg{width:16px;height:16px;flex:none}\n.rq2 .rq-cf{margin:10px 0 0}\n.rq2-wa{display:flex;align-items:center;gap:8px;margin-top:10px;padding:6px 6px 6px 12px;border-radius:14px;background:#EEF5F1;border:1px solid #D3E6DC}\n.rq2-wa>svg{width:18px;height:18px;color:#2F6B5F;flex:none;margin-inline-start:4px}\n.rq2-wa>span{flex:1;min-width:0;font-size:13px;font-weight:600;color:#2F6B5F;line-height:1.5}\n.rq2-wa>span small{display:block;font-weight:400;color:#4E6B62;text-align:start}\n.rq2-wa>span small a{color:#1F5A4E}\n.rq2-wa .rq-wa{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:11px;background:#fff;border:1.5px solid #BFDCCD;color:#1F5A4E;font-size:13.5px;font-weight:700;text-decoration:none;white-space:normal;text-align:center;line-height:1.3}\n.rq2-wa .rq-wa[hidden]{display:none}\n.rq2-res{display:flex;align-items:center;gap:8px;margin:10px 0 0;padding:10px 12px;border-radius:12px;font-size:13.5px;font-weight:600;line-height:1.6}\n.rq2-res svg{width:18px;height:18px;flex:none}\n.rq2-res.ok{background:#EEF5F1;color:#2F6B5F}.rq2-res.no{background:#FBEDEA;color:#8F3A26}\n.rq2-a{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:8px;margin-top:12px}\n.rq2-a.one{grid-template-columns:1fr}\n.rq2-a button{min-height:44px;border-radius:12px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 6px;line-height:1.25}\n.rq2-a button svg{width:17px;height:17px;flex:none}\n.rq2-a .ok{border:0;background:var(--g-dark);color:#fff}\n.rq2-a .no{border:1.5px solid #EFCFC6;background:#FBEDEA;color:#A8432C}\n.rq2-a .no[aria-expanded=true]{background:#A8432C;border-color:#A8432C;color:#fff}\n.rq2-a .more{border:1.5px solid var(--line);background:#fff;color:var(--g-dark)}\n.rq2-a .more[aria-expanded=true]{background:#E6EFEC;border-color:#BFD3CE;color:var(--g-dark)}", ".rq2-a button:disabled{opacity:.6;cursor:default}\n/* «التفاصيل» */\n.rq2-x{margin-top:10px;padding:12px;border-radius:14px;background:var(--paper);border:1px solid var(--line);display:grid;gap:10px}\n.rq2-x dl{margin:0;display:grid;gap:6px}\n.rq2-x dl div{display:flex;gap:10px;font-size:13px;line-height:1.6}\n.rq2-x dt{flex:none;min-width:84px;color:var(--muted)}\n.rq2-x dd{margin:0;min-width:0;color:var(--ink);overflow-wrap:anywhere}\n.rq2-x dd a{color:var(--g-dark);font-weight:700}\n.rq2-cc{display:grid;place-items:center;min-height:120px;border-radius:12px;background:#fff;border:1px dashed var(--line);color:var(--muted);font-size:13px;overflow:hidden}\n.rq2-cc img{display:block;width:100%;max-width:340px;height:auto;border-radius:10px}\n.rq2-rvh{display:block;margin-top:-4px;font-size:12.5px;color:var(--muted);text-align:center}\n.rq2-rvn{margin:0;font-size:13px;color:#7E6332;font-weight:600}\n/* أسباب الرفض الثابتة: قائمة عمودية، كل سبب سطر 44px */\n.rj.rj2{scroll-margin-bottom:calc(var(--bnav,68px) + 28px + env(safe-area-inset-bottom));scroll-margin-top:84px;margin-top:10px;padding:12px;border-radius:14px;background:#FFF8F6;border:1.5px solid #F0D5CD}\n.rj2 legend{float:right;width:100%;margin:0 0 8px;padding:0;font-size:13.5px;font-weight:700;color:#8F3A26}\n.rj2 legend small{display:block;font-weight:400;font-size:12.5px;color:#7A5A52}\n.rj2-l{clear:both;display:grid;gap:6px}\n.rj2-l label{display:flex;align-items:center;gap:10px;min-height:44px;padding:4px 12px;border-radius:12px;background:#fff;border:1.5px solid #F0DDD7;font-size:14px;line-height:1.45;cursor:pointer}\n.rj2-l input{width:20px;height:20px;accent-color:#A8432C;flex:none;margin:0}\n.rj2-l label:has(input:checked){border-color:#A8432C;background:#FDF1EE;font-weight:700}\n.rj2 .rj-o{margin-top:8px}\n.rj2-ol{display:block;font-size:13px;font-weight:700;color:#8F3A26}\n.rj2-ol input{display:block;width:100%;min-height:48px;margin-top:6px;padding:0 12px;border:1.5px solid #F0DDD7;border-radius:12px;font:inherit;font-size:16px;background:#fff}\n.rj2 .rj-e{margin:6px 0 0;font-size:12.5px;color:#8F3A26}\n.rj2-a{display:grid;grid-template-columns:1.35fr 1fr;gap:8px;margin-top:10px}\n.rj2-a button{min-height:44px;border-radius:12px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}\n.rj2-a .go{border:0;background:#A8432C;color:#fff}\n.rj2-a .go:disabled{background:#E9D3CD;color:#6E4F47;cursor:not-allowed}\n.rj2-a .bk{border:1.5px solid var(--line);background:#fff;color:var(--ink)}\n/* الصف القابل للفتح (موحد في كل الأقسام) */\n.adf{scroll-margin-top:84px}", ".al.al-col{flex-wrap:wrap;padding:12px}\n.al.al-col>span{flex:1 1 calc(100% - 40px)}\n.al-col .ph-row{flex:1 1 100%;display:flex;gap:8px;margin:2px 0 0}\n.al-col .ph-row input{flex:1;min-width:0;min-height:48px;border:1.5px solid #EFCFC6;border-radius:12px;padding:0 12px;font:inherit;font-size:16px;background:#fff}\n.al-col .ph-row button{flex:none;min-height:48px;padding:0 16px;border-radius:12px;border:0;background:#A8432C;color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer}\n.al-col .ph-err{flex:1 1 100%;margin:0}\n.al-col .ph-reset{flex:1 1 100%;min-height:44px;margin:0;text-align:start;color:#8F3A26}\n/* 5) الشجرة: البحث والقائمة (مرشّح الحالة من رقائق البطاقة فوق) */\n.ad-q2{display:flex;align-items:center;gap:8px;min-height:48px;margin-top:10px;padding:0 14px;border-radius:14px;background:#fff;border:1.5px solid var(--line)}\n.ad-q2:focus-within{border-color:var(--g-dark);box-shadow:0 0 0 4px rgba(45,99,105,.1)}\n.ad-q2 svg{width:18px;height:18px;color:var(--muted);flex:none}\n.ad-q2 input{flex:1;min-width:0;min-height:46px;border:0;outline:0;background:none;font:inherit;font-size:16px;padding:0}\n#ad-list .ad-empty{padding:18px 4px;font-size:13.5px}\n#ad-list .ad-count{margin:12px 2px 0;font-size:12.5px}\n.pl{background:#fff;border:1px solid var(--line);border-radius:18px;margin-top:10px;padding:0 12px}\n.pl-r{display:flex;flex-wrap:wrap;align-items:flex-start;gap:10px;padding:12px 0}\n.pl-r>.ad-seg-w{flex:1 1 100%;padding:0 0 2px}\n.pl-r .ad-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}\n.pl-r .ad-seg button{min-height:44px;white-space:nowrap}\n.pl-r+.pl-r{border-top:1px solid #EEF1EE}\n.pl-av{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#E6EFEC;color:var(--g-dark);font-family:var(--display);font-size:18px}\n.pl-t{flex:1;min-width:0}\n.pl-t>b{font-size:14.5px;line-height:1.6;color:var(--ink);overflow-wrap:anywhere}\n.pl-t>small{display:block;font-size:12.5px;line-height:1.7;color:var(--muted);overflow-wrap:anywhere}\n.pl-st{position:relative;display:inline-flex;align-items:center;gap:6px;margin-top:6px;min-height:32px;padding:0 10px;border-radius:99px;border:1.3px solid var(--c);color:var(--c);background:#fff;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}\n.pl-st i{width:7px;height:7px;border-radius:50%;background:var(--c)}\n.pl-st.ast-pr{border-style:dashed}.pl-st.ast-un{border-style:dotted}\n.pl-st::after{content:\"\";position:absolute;inset:-6px -2px}\n.pl-b{flex:none;display:flex;gap:6px}\n.pl-b button{width:44px;height:44px;display:grid;place-items:center;border-radius:12px;border:1px solid #E4E9E6;background:#fff;color:var(--g-dark);cursor:pointer}\n.pl-b button svg{width:19px;height:19px}\n#admin .ad-more{min-height:44px;height:auto;margin-top:10px}\n/* الأزرار العريضة */\n.abtn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 14px;border-radius:14px;border:0;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer;text-decoration:none;line-height:1.3;text-align:center}\n.abtn svg{width:19px;height:19px;flex:none}\n.abtn.pri{background:var(--g-dark);color:#fff}\n.abtn.gold{background:linear-gradient(135deg,#8A6B33,#6F5427);color:#fff}\n.abtn.line{background:#fff;color:var(--g-dark);border:1.5px solid var(--line)}\n.abtn.full{width:100%}\n.adrow2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}\n.adp>.adrow2:first-of-type{margin-top:0}\n.adrow2.one{grid-template-columns:1fr}\n/* 6) الأدوات: بطاقة لكل أداة */\n.atl{scroll-margin-top:84px;background:#fff;border:1px solid var(--line);border-radius:20px;padding:16px;margin-top:10px}\n.atl-h{display:flex;align-items:flex-start;gap:12px}\n.atl-h>span:last-child{flex:1;min-width:0}\n.atl-ic{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:#E6EFEC;color:var(--g-dark)}\n.atl-ic svg{width:22px;height:22px}\n.atl-ic.gold{background:var(--gold-soft);color:var(--gold-dark)}\n.atl-h b{display:block;font-size:15.5px;color:var(--ink)}\n.atl-h small{display:block;font-size:13px;line-height:1.7;color:var(--muted)}\n.atl-last{display:flex;align-items:center;gap:8px;margin:12px 0 0;padding:10px 12px;border-radius:12px;font-size:13.5px;font-weight:600;line-height:1.5}\n.atl-last i{width:10px;height:10px;border-radius:50%;flex:none;background:currentColor}\n.atl-last.ok{background:#EEF5F1;color:#2F6B5F}.atl-last.warn{background:#FBF4E2;color:#6B5228}.atl-last.bad{background:#FBEDEA;color:#8F3A26}\n.atl-last small{font-weight:400;font-size:12.5px;opacity:.95}\n.atl-cols{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}\n.atl-cols span{font-size:12.5px;padding:4px 10px;border-radius:99px;background:var(--paper);border:1px solid var(--line);color:var(--ink)}\n.atl-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px;counter-reset:s}\n.atl-steps span{font-size:12.5px;line-height:1.5;color:var(--muted);text-align:center;padding:8px 4px;border-radius:12px;background:var(--paper)}\n.atl-steps span::before{counter-increment:s;content:counter(s);display:block;width:22px;height:22px;margin:0 auto 4px;border-radius:50%;background:#fff;border:1.5px solid var(--gold);color:var(--gold-dark);font-weight:700;line-height:19px}\n.atl .bk-conf .as-act .btn{min-height:44px}\n/* مكونات قديمة داخل اللوحة: كانت مكبّرة عشان التصغير، والحين المقاسات حقيقية */\n@media (max-width:860px){\n  #admin .as-bk .btn,#admin .as-act .btn,#admin .gr-acts .btn,#admin .dp-row button,#admin .rq-wa{min-height:44px}\n  #admin .ad-sub{min-height:48px}\n}\n#admin .as-f input{font-size:16px;min-height:48px}\n#admin .ad-btns button{min-width:44px;min-height:44px}\n#admin .ad-row .ad-rt{min-width:0}\n#admin .ad-rt b,#admin .ad-rt small{overflow-wrap:anywhere}", ".mm-l{background:#fff;border:1px solid var(--line);border-radius:18px;padding:0 12px;margin-top:10px}\n.mm-r{display:flex;align-items:center;gap:12px;padding:12px 0}\n.mm-r+.mm-r{border-top:1px solid #EEF1EE}\n.mm-th{flex:none;width:56px;height:56px;border-radius:14px;object-fit:cover;background:#E6EFEC;display:grid;place-items:center;color:#fff}\n.mm-th.auto{background:radial-gradient(130% 150% at 100% 0%,#4A8A75,#2D6369 55%,#173A3E)}\n.mm-th svg{width:24px;height:24px}\n.mm-t{flex:1;min-width:0}\n.mm-t b{display:block;font-size:14px;line-height:1.6;color:var(--ink);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}\n.mm-t small{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12.5px;color:var(--muted);margin-top:2px}\n.mm-k{font-weight:700;padding:1px 8px;border-radius:99px;background:var(--gold-soft);color:var(--gold-dark)}\n.mm-k.auto{background:#E8F2ED;color:#2F6B5F}\n.mm-del{flex:none;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;border:1px solid #F0D9D2;background:#FDF5F2;color:#A8432C;cursor:pointer}\n.mm-del svg{width:19px;height:19px}\n.mm-sw{background:#fff;border:1px solid var(--line);border-radius:18px;padding:2px 14px;margin-top:10px}\n.mm-sw label{display:flex;align-items:center;gap:12px;min-height:60px;cursor:pointer;position:relative}\n.mm-sw label+label{border-top:1px dashed #EFE6D3}\n.mm-sw label>svg{width:20px;height:20px;color:var(--gold);flex:none}\n.mm-sw span{flex:1} .mm-sw b{display:block;font-size:14px;color:var(--ink)} .mm-sw small{font-size:12.5px;color:var(--muted)}\n.mm-sw input{position:absolute;opacity:0;pointer-events:none}\n.mm-sw i{flex:none;width:48px;height:28px;border-radius:99px;background:#CFC9BB;position:relative;transition:background .2s}\n.mm-sw i::after{content:'';position:absolute;top:3px;inset-inline-start:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.2);transition:transform .2s}\n.mm-sw input:checked+i{background:var(--g-dark)} .mm-sw input:checked+i::after{transform:translateX(-20px)}\n.mm-sw input:focus-visible+i{outline:3px solid var(--gold);outline-offset:2px}", ".sh-c{width:min(560px,100%);max-height:calc(100dvh - 24px - env(safe-area-inset-top));overflow:auto;background:var(--ivory);border-radius:24px 24px 0 0;\n  padding:8px 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.25)}\n.sh-grip{width:40px;height:4px;border-radius:4px;background:#D9D4C7;margin:4px auto 10px}\n.sh-h{display:flex;align-items:center;gap:10px;margin-bottom:12px}\n.sh-h h3{flex:1;margin:0;font-size:17px;color:var(--g-dark)}\n.sh-x{width:44px;height:44px;border-radius:14px;border:1px solid var(--line);background:#fff;display:grid;place-items:center;color:var(--ink);cursor:pointer}\n.sh-x svg{width:20px;height:20px}\n.ph-pick{position:relative;border-radius:18px;overflow:hidden;background:#1C2B2A;aspect-ratio:4/5;max-height:46dvh;width:100%}\n.ph-pick img{width:100%;height:100%;object-fit:contain;display:block}\n.ph-chg{position:absolute;bottom:10px;inset-inline-start:10px;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:12px;border:0;background:rgba(255,255,255,.94);color:var(--g-dark);font:inherit;font-size:13.5px;font-weight:700}\n.ph-chg svg{width:17px;height:17px}\n.ph-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:180px;border:2px dashed #D9CCAE;border-radius:18px;background:#FFFDF7;color:var(--gold-dark);font-weight:700;font-size:14.5px}\n.ph-empty svg{width:32px;height:32px}\n.fld{display:block;margin-top:14px}\n.fld>span{display:flex;justify-content:space-between;font-size:13.5px;font-weight:700;color:var(--g-dark);margin-bottom:6px}\n.fld>span small{font-weight:400;color:var(--muted)}\n.fld input{width:100%;min-height:48px;border:1.5px solid #E5DBC6;border-radius:14px;padding:0 14px;font:inherit;font-size:16px;background:#fff;outline:0}\n.fld input:focus{border-color:var(--g-dark);box-shadow:0 0 0 4px rgba(45,99,105,.1)}\n.seg3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:4px;border-radius:14px;background:#EFEBE1}\n.seg3 label{position:relative} .seg3 input{position:absolute;opacity:0}\n.seg3 span{display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:11px;font-size:14px;font-weight:600;color:var(--muted);cursor:pointer}\n.seg3 input:checked+span{background:#fff;color:var(--g-dark);font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,.08)}\n.seg3 input:focus-visible+span{outline:3px solid var(--gold)}"];
  ADM_CSS_AT.forEach((c, i) => { const e = document.querySelector(`style[data-adm="${i}"]`); if (e && !e.textContent) e.textContent = c; });
  if (!document.getElementById('adm-css')) { const st = document.createElement('style'); st.id = 'adm-css'; st.textContent = ADM_CSS; document.head.appendChild(st); }
  bindEdit(); bindAdd();
  return { decideReq, ccAdminPreview, exportLog, exportChanges, openEdit, openAdd, adminRender, momSweep, newsAsk };
};
