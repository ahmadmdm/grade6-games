/* مدرب البطل: ليلة الاختبار + بصمة الضعف + مراجعة البرق + تقرير ولي الأمر
   وحدة مشتركة للألعاب الثلاث — تقرأ الحفظ فقط ولا تعدّل تقدم اللعبة. */
(function () {
  "use strict";
  var CFG = window.COACH_CFG || {};
  var GAME = CFG.game || "math";
  var TITLE = CFG.title || "اللعبة";
  var ACCENT = CFG.accent || "#2563eb";
  var TOTAL = CFG.total || 0;
  var CHAPTERS = CFG.chapters || []; // {name, from, to}
  var ARD = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return ARD[+d]; }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  /* ---------- قراءة حالة كل لعبة ---------- */
  function readState() {
    var st = { done: 0, mistakes: [], exams: [], xp: 0, gold: 0 };
    try {
      if (GAME === "math") {
        var g = lsGet("math6-game", {});
        st.xp = g.xp || 0; st.exams = g.exams || [];
        st.gold = Object.keys(g.gold || {}).length;
        st.done = (lsGet("math6-done", []) || []).length;
        st.mistakes = Object.keys(g.mistakes || {}).map(function (k) {
          var m = g.mistakes[k] || {};
          return { id: k, page: +m.page || 0, due: m.due || "", stage: m.stage || 0, label: "صفحة " + ar(m.page || "؟") };
        });
      } else if (GAME === "lughati") {
        var g2 = lsGet("lughati6-kingdom-v1", {});
        st.xp = g2.xp || 0; st.exams = g2.exams || [];
        st.done = Object.keys(g2.solved || {}).length;
        st.mistakes = Object.keys(g2.mistakes || {}).map(function (k) {
          var m = g2.mistakes[k] || {}, page = 0;
          try { var q = (typeof QINDEX !== "undefined") && QINDEX[k]; if (q) page = +(q.page || q.p || (q.q && q.q.page)) || 0; } catch (e) {}
          if (!page) { var mm = String(k).match(/(\d{2,3})/); if (mm) page = +mm[1]; }
          return { id: k, page: page, due: m.due || "", stage: m.stage || 0, label: page ? "صفحة " + ar(page) : "بطاقة لغتي" };
        });
      } else {
        var s = lsGet("science6-hero-v1", {});
        st.xp = s.xp || 0; st.exams = (s.mocks || []).concat(s.papers || []);
        st.done = Object.keys(s.done || {}).length;
        st.mistakes = Object.keys(s.notebook || {}).map(function (k) {
          var m = s.notebook[k] || {}, page = 0, label = "بطاقة علوم";
          try { var c = (typeof CARD_BY_ID !== "undefined") && CARD_BY_ID[k]; if (c) { page = +c.page || 0; label = c.title || label; } } catch (e) {}
          var due = m.due ? new Date(m.due).toISOString().slice(0, 10) : "";
          return { id: k, page: page, due: due, stage: m.stage || 0, label: label };
        });
      }
    } catch (e) {}
    st.due = st.mistakes.filter(function (m) { return !m.due || m.due <= today(); });
    return st;
  }
  function chapterOf(page) {
    for (var i = 0; i < CHAPTERS.length; i++) if (page >= CHAPTERS[i].from && page <= CHAPTERS[i].to) return CHAPTERS[i];
    return null;
  }
  function analysis(st) {
    var byCh = CHAPTERS.map(function (c) { return { name: c.name, from: c.from, to: c.to, errors: 0 }; });
    var byPage = {};
    st.mistakes.forEach(function (m) {
      var c = chapterOf(m.page);
      if (c) byCh[CHAPTERS.indexOf(c)].errors++;
      if (m.page) byPage[m.page] = (byPage[m.page] || 0) + 1;
    });
    var weakestPages = Object.keys(byPage).map(function (p) { return { page: +p, errors: byPage[p] }; })
      .sort(function (a, b) { return b.errors - a.errors || a.page - b.page; }).slice(0, 5);
    var coverage = TOTAL ? Math.min(100, Math.round(st.done / TOTAL * 100)) : 0;
    var recent = st.exams.slice(-3).map(function (e) { return +(e.pct != null ? e.pct : e.percent) || null; }).filter(function (v) { return v != null; });
    var examAvg = recent.length ? Math.round(recent.reduce(function (a, b) { return a + b; }, 0) / recent.length) : null;
    var duePenalty = Math.min(30, st.due.length * 3);
    var readiness = st.done === 0 ? 0 : Math.max(0, Math.min(97,
      Math.round(coverage * 0.55 + (examAvg == null ? coverage * 0.25 : examAvg * 0.3) + 15 - duePenalty)));
    return { byCh: byCh, weakestPages: weakestPages, coverage: coverage, examAvg: examAvg, readiness: readiness };
  }

  /* ---------- التنقل داخل اللعبة ---------- */
  var lastFocus = null;
  function closePanel() { var p = document.getElementById("coachPanel"); if (p) p.remove(); document.body.style.overflow = "";
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.getElementById("coachPanel")) closePanel();
  });
  function goNotebook() {
    closePanel();
    try {
      if (GAME === "science" && typeof viewNotebook === "function") return viewNotebook();
      if (typeof renderNotebook === "function") return renderNotebook();
    } catch (e) {}
  }
  function goExam() {
    closePanel();
    try {
      if (GAME === "science" && typeof viewExamSetup === "function") return viewExamSetup();
      if (typeof renderExamSetup === "function") return renderExamSetup();
    } catch (e) {}
  }
  function goPage(page, id) {
    closePanel();
    try {
      if (GAME === "science" && id && typeof openCard === "function") return openCard(id);
      if (GAME === "lughati" && typeof renderPage === "function") return renderPage(page, id || null, !!id);
      if (typeof renderPage === "function") return renderPage(page);
    } catch (e) {}
  }

  /* ---------- مراجعة البرق ⚡ ---------- */
  var bolt = null;
  function startBolt() {
    var st = readState();
    var queue = (st.due.length ? st.due : st.mistakes).slice(0, 12);
    if (!queue.length) { alert("ما عندك أخطاء مستحقة الآن 🎉 العب أسئلة جديدة وارجع."); return; }
    bolt = { queue: queue, i: 0, ok: 0, left: 180, timer: null };
    closePanel(); showBoltBar(); nextBolt();
    bolt.timer = setInterval(function () {
      bolt.left--;
      var t = document.getElementById("boltTime");
      if (t) t.textContent = ar(Math.floor(bolt.left / 60)) + ":" + ar(String(bolt.left % 60).padStart(2, "0"));
      if (bolt.left <= 0) finishBolt("انتهى الوقت ⏰");
    }, 1000);
  }
  function showBoltBar() {
    removeBoltBar();
    var bar = document.createElement("div");
    bar.id = "boltBar";
    bar.innerHTML = '<b>⚡ مراجعة البرق</b><span id="boltProg"></span><span id="boltTime">٣:٠٠</span>' +
      '<button id="boltOk" type="button">✅ أتقنتها</button><button id="boltNo" type="button">🔁 لسا أغلط</button>' +
      '<button id="boltStop" type="button">إنهاء</button>';
    document.body.appendChild(bar);
    document.getElementById("boltOk").onclick = function () { bolt.ok++; bolt.i++; nextBolt(); };
    document.getElementById("boltNo").onclick = function () { bolt.i++; nextBolt(); };
    document.getElementById("boltStop").onclick = function () { finishBolt("أنهيت الجولة"); };
  }
  function removeBoltBar() { var b = document.getElementById("boltBar"); if (b) b.remove(); }
  function nextBolt() {
    if (!bolt) return;
    if (bolt.i >= bolt.queue.length) return finishBolt("خلصت كل البطاقات 🎉");
    var p = document.getElementById("boltProg");
    if (p) p.textContent = ar(bolt.i + 1) + " من " + ar(bolt.queue.length);
    var m = bolt.queue[bolt.i];
    try {
      if (GAME === "science" && typeof openCard === "function") openCard(m.id);
      else if (GAME === "lughati" && typeof renderPage === "function") renderPage(m.page, m.id, true);
      else if (typeof renderPage === "function") renderPage(m.page);
    } catch (e) {}
    window.scrollTo(0, 0);
  }
  function finishBolt(msg) {
    if (!bolt) return;
    clearInterval(bolt.timer);
    var done = bolt.i, ok = bolt.ok;
    removeBoltBar(); bolt = null;
    alert(msg + "\nراجعت " + ar(done) + " بطاقة، أتقنت " + ar(ok) + " منها. " +
      (done && ok === done ? "ممتاز يا بطل 🏆" : "اللي لسا تغلط فيها بترجع لك في دفتر الأخطاء."));
  }

  /* ---------- خطة الليلة ---------- */
  function planKey() { return "coach-plan-" + GAME + "-" + today(); }
  function planState() { return lsGet(planKey(), {}); }
  function setPlan(k, v) { var p = planState(); p[k] = v; try { localStorage.setItem(planKey(), JSON.stringify(p)); } catch (e) {} }

  /* ---------- خطة ٧ أيام 🗓️ ---------- */
  function plan7State() { return lsGet("coach-plan7-" + GAME, { examDate: "", checks: {} }); }
  function savePlan7(p) { try { localStorage.setItem("coach-plan7-" + GAME, JSON.stringify(p)); } catch (e) {} }
  function plan7HTML(st, an, ms) {
    var p7 = plan7State();
    var h = '<p class="coach-sub">اختر موعد الاختبار، وسنبني لك خطة ٧ أيام من أضعف مفاهيمك ودفتر أخطائك وبطاقات ليلة الاختبار. علّم على كل مهمة تنجزها.</p>' +
      '<div class="coach-card"><label><b>📅 موعد الاختبار:</b> <input type="date" id="plan7Date" value="' + esc(p7.examDate || "") +
      '" style="font-family:inherit;font-size:16px;padding:8px;border:2px solid #eadfc6;border-radius:10px"></label> ' +
      '<span class="coach-mins" id="plan7Left"></span></div>';
    if (!p7.examDate) return h + '<p class="coach-note">بعد اختيار الموعد تظهر خطتك اليومية هنا.</p>';
    var exam = new Date(p7.examDate + "T00:00:00"), now = new Date(); now.setHours(0, 0, 0, 0);
    var left = Math.round((exam - now) / 86400000);
    var weakCh = an.byCh.slice().sort(function (a, b) { return b.errors - a.errors; });
    var weakNames = ms ? ms.names.repair.concat(ms.names.fixing, ms.names.pending) : [];
    var nightLink = GAME === "lughati" ? "../exam/lughati.html" : "../summary.html";
    var nightName = GAME === "lughati" ? "🌙 بطاقات ليلة الاختبار في ورقة امتحان لغتي" : "📚 دروس ملخص مفاهيم المنهج";
    function dayDate(offset) {
      var d = new Date(exam); d.setDate(d.getDate() - offset);
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }
    var days = [];
    for (var i = 6; i >= 2; i--) {
      var ch = weakCh[(6 - i) % Math.max(1, weakCh.length)] || { name: TITLE, errors: 0 };
      var tasks = [
        "📚 ذاكر درس «" + ch.name + "» من ملخص المفاهيم ثم حل أسئلته الحقيقية بلا تلميح",
        st.due.length ? "📕 راجع أخطاء دفترك المستحقة (" + ar(st.due.length) + ") وخصوصًا حول " +
          (an.weakestPages[0] ? "صفحة " + ar(an.weakestPages[0].page) : ch.name) : "📕 راجع دفتر أخطائك، وإن فرغ فحل أسئلة جديدة من " + ch.name,
        weakNames.length ? "🎯 ثبّت مفهومًا قريبًا من الإتقان: " + weakNames[(6 - i) % weakNames.length] : "🎯 اشرح مفهومًا بصوتك من صفحة أفكار البطل"
      ];
      days.push({ offset: i, title: "اليوم " + ar(7 - i) + " — بناء وتثبيت: " + ch.name, tasks: tasks });
    }
    days.push({ offset: 1, title: "اليوم ٦ — محاكاة كاملة", tasks: [
      "📝 محاكاة اختبار كاملة بوقت ودرجة، بلا تلميحات",
      "📕 صحّح أخطاء المحاكاة من دفتر الأخطاء وافهم سبب كل خطأ",
      nightName + " — مرّ عليها مرورًا سريعًا"] });
    days.push({ offset: 0, title: "اليوم ٧ — ليلة الاختبار / يومه", tasks: [
      nightName + " — قراءة هادئة فقط، بلا أسئلة جديدة صعبة",
      "🎒 راجع بطاقات الجيب والمفاهيم التي أخطأت فيها آخر مرة",
      "😴 نوم بدري وتجهيز الأدوات — وقّف وهو متحمس لا وهو تعبان"] });
    h += '<p class="coach-sub">' + (left > 0 ? "باقي <b>" + ar(left) + "</b> يوم على الاختبار." :
      left === 0 ? "<b>اليوم يوم الاختبار — بالتوفيق يا بطل 🏆</b>" : "الموعد المختار مضى، اختر موعدًا جديدًا.") + "</p>";
    days.forEach(function (d) {
      var isToday = left === d.offset;
      h += '<div class="coach-card"' + (isToday ? ' style="border-color:' + ACCENT + ';border-width:3px"' : "") + ">" +
        "<b>🗓️ " + esc(d.title) + "</b> <span class=\"coach-mins\">" + ar(dayDate(d.offset)) +
        (isToday ? " — اليوم ⭐" : "") + "</span>" +
        d.tasks.map(function (t, ti) {
          var id = "d" + d.offset + "-" + ti;
          return '<label class="coach-check" style="display:block;line-height:2"><input type="checkbox" data-plan7="' + id + '"' +
            (p7.checks[id] ? " checked" : "") + "> " + esc(t) + "</label>";
        }).join("") +
        '<div class="coach-row"><a class="coach-btn" style="text-decoration:none" href="../summary.html">📚 ملخص المفاهيم</a>' +
        '<a class="coach-btn ghost" style="text-decoration:none" href="' + nightLink + '">' + esc(nightName) + "</a></div></div>";
    });
    return h;
  }


  /* ---------- نسخة البطل الاحتياطية 💾 ---------- */
  var BACKUP_KEYS = {
    math: ["math6-game", "math6-done"],
    lughati: ["lughati6-kingdom-v1"],
    science: ["science6-hero-v1"]
  };
  function backupKeys() {
    var keys = (BACKUP_KEYS[GAME] || []).slice(), prefix = "coach-plan-" + GAME + "-";
    keys.push("study-progress-" + GAME); keys.push("coach-plan7-" + GAME);
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(prefix) === 0 && keys.indexOf(k) < 0) keys.push(k);
      }
    } catch (e) {}
    return keys;
  }
  function collectBackup() {
    var data = {};
    backupKeys().forEach(function (k) {
      try { var v = localStorage.getItem(k); if (v != null) data[k] = v; } catch (e) {}
    });
    return { app: "batal-backup", version: 1, game: GAME, title: TITLE, exportedAt: new Date().toISOString(), data: data };
  }
  function backupText() { return JSON.stringify(collectBackup()); }
  function lastBackupLabel() {
    var v = null;
    try { v = localStorage.getItem("coach-backup-last-" + GAME); } catch (e) {}
    if (!v) return "لم تُعمل نسخة احتياطية بعد — اعملها اليوم 💾";
    var days = Math.floor((Date.now() - new Date(v).getTime()) / 86400000);
    if (days <= 0) return "آخر نسخة احتياطية: اليوم ✅";
    if (days === 1) return "آخر نسخة احتياطية: أمس";
    return "آخر نسخة احتياطية: قبل " + ar(days) + " أيام";
  }
  function markBackup() { try { localStorage.setItem("coach-backup-last-" + GAME, new Date().toISOString()); } catch (e) {} }
  function downloadBackup(text, suffix) {
    var name = "نسخة-البطل-الاحتياطية-" + TITLE + "-" + today() + (suffix || "") + ".json";
    var blob = new Blob([text], { type: "application/json;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    return name;
  }
  function countDoneIn(data) {
    try {
      if (GAME === "math") return (JSON.parse(data["math6-done"] || "[]") || []).length;
      if (GAME === "lughati") return Object.keys((JSON.parse(data["lughati6-kingdom-v1"] || "{}") || {}).solved || {}).length;
      return Object.keys((JSON.parse(data["science6-hero-v1"] || "{}") || {}).done || {}).length;
    } catch (e) { return 0; }
  }
  function validateBackup(obj) {
    if (!obj || obj.app !== "batal-backup") return "هذا الملف ليس نسخة بطل احتياطية.";
    if (obj.version !== 1) return "إصدار النسخة غير مدعوم.";
    if (obj.game !== GAME) return "هذه نسخة مادة أخرى (" + (obj.title || obj.game || "؟") + ")، افتحها داخل لعبتها.";
    if (!obj.data || typeof obj.data !== "object" || Array.isArray(obj.data)) return "بنية النسخة تالفة.";
    var allowed = backupKeys(), ks = Object.keys(obj.data);
    if (!ks.length) return "النسخة فارغة.";
    for (var i = 0; i < ks.length; i++) {
      var k = ks[i];
      if (allowed.indexOf(k) < 0 && k.indexOf("coach-plan-" + GAME + "-") !== 0) return "النسخة فيها مفتاح غير معروف: " + k;
      if (typeof obj.data[k] !== "string") return "قيمة تالفة في النسخة.";
      try { JSON.parse(obj.data[k]); } catch (e) { return "قيمة تالفة في النسخة."; }
    }
    return null;
  }
  function importBackupText(text, msgEl) {
    var obj;
    try { obj = JSON.parse(text); } catch (e) { msgEl.textContent = "⚠️ ما قدرت أقرأ النسخة، تأكد أنها كاملة ثم حاول ثانية. تقدمك الحالي ما انمسّ."; return; }
    var err = validateBackup(obj);
    if (err) { msgEl.textContent = "⚠️ " + err + " تقدمك الحالي ما انمسّ."; return; }
    var doneN = countDoneIn(obj.data);
    var when = obj.exportedAt ? ar(String(obj.exportedAt).slice(0, 10)) : "؟";
    if (!confirm("استرجاع نسخة " + TITLE + " بتاريخ " + when + "؟\nفيها " + ar(doneN) + " سؤالًا منجزًا.\nسيُستبدل تقدم هذا الجهاز، وقبلها سننزّل نسخة تلقائية من تقدمك الحالي.")) {
      msgEl.textContent = "أُلغي الاسترجاع، تقدمك كما هو.";
      return;
    }
    try { localStorage.setItem("coach-preimport-" + GAME, backupText()); } catch (e) {}
    downloadBackup(backupText(), "-قبل-الاسترجاع");
    backupKeys().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    Object.keys(obj.data).forEach(function (k) { localStorage.setItem(k, obj.data[k]); });
    markBackup();
    msgEl.innerHTML = "🎉 تم الاسترجاع! رجع لك <b>" + ar(doneN) + " سؤالًا منجزًا</b> مع دفتر أخطائك ومحاكاتك. " +
      '<button type="button" class="coach-btn" onclick="location.reload()">حدّث الصفحة لتشاهد تقدمك</button>';
  }

  /* ---------- واجهة اللوحة ---------- */
  function heatColor(errors, max) {
    if (!errors) return "#e7f6ec";
    var r = max ? errors / max : 0;
    return r > 0.66 ? "#fbd5d5" : r > 0.33 ? "#fde8c8" : "#fff3c4";
  }
  function panelHTML(tab) {
    var st = readState(), an = analysis(st), plan = planState();
    var weak = an.weakestPages[0];
    var ms = window.MasteryBatal ? window.MasteryBatal.summary() : null;
    var blocks = [];
    if (ms && (ms.fixing + ms.pending + ms.repair) > 0) {
      blocks.push({ id: "mastery", icon: "🎯", title: "ثبّت مفهومًا قريبًا من الإتقان", mins: 10,
        desc: "عندك " + ar(ms.fixing + ms.pending) + " مفاهيم قيد التثبيت" + (ms.repair ? " و" + ar(ms.repair) + " تحتاج تثبيتًا" : "") +
          ". سؤال حقيقي واحد بلا تلميح قد يحوّلها لإتقان حقيقي 🏆",
        btn: "🎯 درّبني على أضعف مفهوم", act: "mastery" });
    }
    blocks = blocks.concat([
      { id: "errors", icon: "📕", title: "مراجعة الأخطاء المستحقة", mins: 15, desc: "عندك " + ar(st.due.length) + " خطأ مستحق اليوم. حلّها من دفتر الأخطاء دون تلميحات.", btn: "افتح دفتر الأخطاء", act: "notebook" },
      { id: "weak", icon: "🎯", title: "تدريب أضعف مهارة", mins: 15, desc: weak ? "أكثر أخطائك حول صفحة " + ar(weak.page) + " (" + ar(weak.errors) + " أخطاء). درّبها الآن." : "لا أخطاء مسجلة بعد؛ أكمل دروسًا جديدة.", btn: weak ? "درّبني على صفحة " + ar(weak.page) : "أكمل اللعب", act: "weak", page: weak ? weak.page : 0 },
      { id: "mock", icon: "📝", title: "محاكاة قصيرة", mins: 20, desc: "اختبار محاكاة بوقت ودرجة، مثل ورقة الاختبار الحقيقية.", btn: "ابدأ المحاكاة", act: "exam" },
      { id: "bolt", icon: "⚡", title: "مراجعة البرق", mins: 3, desc: "استرجاع سريع من أخطائك المستحقة في ٣ دقائق.", btn: "ابدأ البرق", act: "bolt" }
    ]);
    var h = '<div class="coach-head"><b>🌙 مدرب البطـــل — ' + esc(TITLE) + '</b><button type="button" id="coachClose" aria-label="إغلاق">✕</button></div>';
    h += '<div class="coach-tabs">' +
      [["coach", "🌙 ليلة الاختبار"], ["plan7", "🗓️ خطة ٧ أيام"], ["fingerprint", "🧬 بصمة الضعف"], ["report", "📋 تقرير ولي الأمر"], ["backup", "💾 النسخة الاحتياطية"]].map(function (t) {
        return '<button type="button" data-tab="' + t[0] + '"' + (tab === t[0] ? ' class="on"' : "") + ">" + t[1] + "</button>";
      }).join("") + "</div>";

    if (tab === "coach") {
      var doneCount = blocks.filter(function (b) { return plan[b.id]; }).length;
      h += '<p class="coach-sub">خطة الليلة مبنية من دفتر أخطائك وأضعف مهاراتك. أنجزت ' + ar(doneCount) + " من " + ar(blocks.length) + " كتل.</p>";
      blocks.forEach(function (b) {
        h += '<div class="coach-card' + (plan[b.id] ? " done" : "") + '">' +
          '<label class="coach-check"><input type="checkbox" data-plan="' + b.id + '"' + (plan[b.id] ? " checked" : "") + "> أنجزتها</label>" +
          "<b>" + b.icon + " " + b.title + "</b> <span class=\"coach-mins\">" + ar(b.mins) + " دقيقة</span>" +
          "<p>" + esc(b.desc) + "</p>" +
          '<div class="coach-row"><button type="button" class="coach-btn" data-act="' + b.act + '" data-page="' + (b.page || 0) + '">' + esc(b.btn) + "</button>" +
          '<button type="button" class="coach-btn ghost" data-timer="' + b.mins + '">⏱ مؤقت ' + ar(b.mins) + " د</button>" +
          '<span class="coach-clock" id="clock-' + b.id + '"></span></div></div>';
      });
      h += '<p class="coach-note">القاعدة الذهبية: وقّف وهو متحمس لا وهو تعبان، ونوم بدري أهم من ساعة إضافية.</p>';
    } else if (tab === "plan7") {
      h += plan7HTML(st, an, ms);
    } else if (tab === "fingerprint") {
      h += '<p class="coach-sub">جاهزيتك التقريبية <b>' + ar(an.readiness) + "٪</b> — محسوبة من تغطية المنهج (" + ar(an.coverage) + "٪)" +
        (an.examAvg == null ? "، وبلا محاكاة بعد فالنسبة متحفظة" : " ومتوسط آخر محاكاة (" + ar(an.examAvg) + "٪)") +
        " وأخطاء مستحقة (" + ar(st.due.length) + "). نسبة صادقة لا وعد بالدرجة.</p>";
      var maxE = Math.max.apply(null, an.byCh.map(function (c) { return c.errors; }).concat([0]));
      h += '<div class="coach-heat">' + an.byCh.map(function (c) {
        return '<div class="coach-cell" style="background:' + heatColor(c.errors, maxE) + '"><b>' + esc(c.name) + "</b><span>" +
          (c.errors ? ar(c.errors) + " أخطاء" : "لا أخطاء ✓") + "</span></div>";
      }).join("") + "</div>";
      if (ms) {
        h += '<div class="coach-card"><b>🏆 حلقة الإتقان الحقيقي</b>' +
          "<p>أتقن فعلًا <b>" + ar(ms.mastered) + " من " + ar(ms.total) + "</b> مفاهيم بسؤالين حقيقيين بلا تلميح أحدهما في جلسة ثانية. " +
          "قيد التثبيت: <b>" + ar(ms.fixing + ms.pending) + "</b>" + (ms.names.fixing.concat(ms.names.pending).length ? " (" + ms.names.fixing.concat(ms.names.pending).map(esc).join("، ") + ")" : "") +
          ". يحتاج تثبيتًا: <b>" + ar(ms.repair) + "</b>" + (ms.names.repair.length ? " (" + ms.names.repair.map(esc).join("، ") + ")" : "") + ".</p>" +
          (ms.lastDemotion ? "<p>آخر مفهوم نزلت حالته: <b>" + esc(ms.lastDemotion.title) + "</b> بعد خطأ في سؤال حقيقي من صفحة " + ar(ms.lastDemotion.page) + ".</p>" : "") +
          '<div class="coach-row"><button type="button" class="coach-btn" data-act="mastery">🎯 درّبني على أضعف مفهوم</button></div></div>';
      }
      h += "<h3>أضعف ٥ صفحات</h3>";
      if (!an.weakestPages.length) h += '<p class="coach-sub">لا أخطاء مسجلة بعد 🎉 العب وارجع.</p>';
      an.weakestPages.forEach(function (w, i) {
        var c = chapterOf(w.page);
        h += '<div class="coach-card"><b>' + ar(i + 1) + ". صفحة " + ar(w.page) + "</b> <span class=\"coach-mins\">" + ar(w.errors) + " أخطاء" + (c ? " — " + esc(c.name) : "") + "</span>" +
          '<div class="coach-row"><button type="button" class="coach-btn" data-act="weak" data-page="' + w.page + '">🎯 درّبني عليها الآن</button></div></div>';
      });
    } else if (tab === "backup") {
      h += '<p class="coach-sub">تقدمك محفوظ في هذا الجهاز فقط. اعمل نسخة احتياطية واحفظها عند ولي أمرك، ولو غيّرت الجهاز استرجعها هنا فيرجع تقدمك ودفتر أخطائك ومحاكاتك كاملة.</p>' +
        '<p class="coach-note">' + esc(lastBackupLabel()) + '</p>' +
        '<div class="coach-card"><b>💾 انسخ نسختي الاحتياطية</b>' +
        '<p>ينزّل ملفًا واحدًا فيه تقدم ' + esc(TITLE) + ' كاملًا. احفظه في ملفاتك أو أرسله لولي أمرك.</p>' +
        '<div class="coach-row"><button type="button" class="coach-btn" id="bkDownload">💾 تنزيل النسخة الاحتياطية</button>' +
        '<button type="button" class="coach-btn ghost" id="bkCopy">📋 نسخها كنص</button>' +
        '<button type="button" class="coach-btn ghost" id="bkShare">📤 مشاركتها</button></div>' +
        '<p class="coach-mins" id="bkMsg"></p></div>' +
        '<div class="coach-card"><b>♻️ استرجع تقدمي على هذا الجهاز</b>' +
        '<p>اختر ملف النسخة الاحتياطية أو الصق نصها. سنتحقق أنها لنفس المادة وسليمة، وننزّل نسخة من تقدمك الحالي قبل أي استبدال.</p>' +
        '<div class="coach-row"><label class="coach-btn" for="bkFile">📂 اختر ملف النسخة</label>' +
        '<input type="file" id="bkFile" accept=".json,application/json,text/plain" style="display:none"></div>' +
        '<textarea id="bkPaste" rows="4" placeholder="أو الصق نص النسخة الاحتياطية هنا…" style="width:100%;box-sizing:border-box;border:2px solid #eadfc6;border-radius:12px;padding:10px;font-family:inherit;font-size:14px"></textarea>' +
        '<div class="coach-row"><button type="button" class="coach-btn" id="bkImport">♻️ استرجع تقدمي</button></div>' +
        '<p class="coach-mins" id="bkImportMsg"></p></div>';
    } else {
      h += '<div id="coachReport" class="coach-report">' +
        "<h3>📋 تقرير ولي الأمر — " + esc(TITLE) + "</h3>" +
        "<p>التاريخ: " + ar(today()) + "</p><ul>" +
        "<li>أسئلة منجزة: <b>" + ar(st.done) + "</b> من " + ar(TOTAL) + " (" + ar(an.coverage) + "٪ من المنهج)</li>" +
        "<li>الجاهزية التقريبية: <b>" + ar(an.readiness) + "٪</b> (تقدير متحفظ، لا وعد بالدرجة)</li>" +
        "<li>متوسط آخر محاكاة: <b>" + (an.examAvg == null ? "لم تُجرَ بعد" : ar(an.examAvg) + "٪") + "</b></li>" +
        "<li>أخطاء في الدفتر: <b>" + ar(st.mistakes.length) + "</b>، مستحق منها اليوم: <b>" + ar(st.due.length) + "</b></li>" +
        "<li>أضعف الصفحات: <b>" + (an.weakestPages.length ? an.weakestPages.map(function (w) { return "صفحة " + ar(w.page); }).join("، ") : "لا أخطاء مسجلة") + "</b></li>" +
        "<li>رحلات المذاكرة المنجزة: <b>" + (window.StudyBatal ? ar(window.StudyBatal.summary().done) + " من " + ar(window.StudyBatal.summary().total) + " (" + ar(window.StudyBatal.summary().pct) + "٪)" : "—") + "</b></li>" +
        (ms ? "<li>مفاهيم متقنة فعلًا: <b>" + ar(ms.mastered) + " من " + ar(ms.total) + "</b>" + (ms.names.mastered.length ? " (" + ms.names.mastered.map(esc).join("، ") + ")" : "") + "</li>" +
          "<li>مفاهيم قيد التثبيت: <b>" + ar(ms.fixing + ms.pending) + "</b>" + (ms.names.fixing.concat(ms.names.pending).length ? " (" + ms.names.fixing.concat(ms.names.pending).map(esc).join("، ") + ")" : "") + "</li>" +
          "<li>مفاهيم تحتاج تثبيتًا: <b>" + ar(ms.repair) + "</b>" + (ms.names.repair.length ? " (" + ms.names.repair.map(esc).join("، ") + ")" : "") + "</li>" +
          (ms.lastDemotion ? "<li>آخر مفهوم نزلت حالته: <b>" + esc(ms.lastDemotion.title) + "</b> بعد خطأ في سؤال حقيقي من صفحة " + ar(ms.lastDemotion.page) + " بتاريخ " + ar(ms.lastDemotion.date) + "</li>" : "") : "") +
        "<li>" + esc(lastBackupLabel()) + "</li></ul>" +
        "<p><b>خطة الليلة المقترحة:</b> مراجعة الأخطاء المستحقة ١٥ دقيقة، تدريب أضعف صفحة ١٥ دقيقة، محاكاة قصيرة ٢٠ دقيقة، مراجعة برق ٣ دقائق، ثم نوم بدري.</p></div>" +
        '<div class="coach-row"><button type="button" class="coach-btn" id="coachPrint">🖨 طباعة / حفظ PDF</button>' +
        '<button type="button" class="coach-btn ghost" id="coachShare">📤 مشاركة نص التقرير</button></div>';
    }
    return h;
  }
  function openPanel(tab) {
    if (!document.getElementById("coachPanel")) lastFocus = document.activeElement;
    closePanel();
    var wrap = document.createElement("div");
    wrap.id = "coachPanel";
    wrap.innerHTML = '<div class="coach-box" role="dialog" aria-modal="true" aria-label="مدرب البطل">' + panelHTML(tab || "coach") + "</div>";
    document.body.appendChild(wrap);
    document.body.style.overflow = "hidden";
    bindPanel(tab || "coach");
  }
  var timers = {};
  function bindPanel(tab) {
    var panel = document.getElementById("coachPanel");
    if (!panel) return;
    panel.addEventListener("click", function (e) { if (e.target === panel) closePanel(); });
    var close = document.getElementById("coachClose");
    if (close) close.onclick = closePanel;
    panel.querySelectorAll("[data-tab]").forEach(function (b) { b.onclick = function () { openPanel(b.getAttribute("data-tab")); }; });
    panel.querySelectorAll("[data-plan]").forEach(function (c) {
      c.onchange = function () { setPlan(c.getAttribute("data-plan"), c.checked); openPanel(tab); };
    });
    panel.querySelectorAll("[data-act]").forEach(function (b) {
      b.onclick = function () {
        var act = b.getAttribute("data-act"), page = +b.getAttribute("data-page") || 0;
        if (act === "notebook") goNotebook();
        else if (act === "exam") goExam();
        else if (act === "bolt") startBolt();
        else if (act === "weak" && page) goPage(page);
        else if (act === "mastery") { closePanel(); if (window.MasteryBatal) window.MasteryBatal.openWeakest(); }
        else closePanel();
      };
    });
    panel.querySelectorAll("[data-timer]").forEach(function (b) {
      b.onclick = function () {
        var mins = +b.getAttribute("data-timer"), card = b.closest(".coach-card");
        var clock = card && card.querySelector(".coach-clock");
        if (!clock) return;
        var left = mins * 60, id = clock.id;
        clearInterval(timers[id]);
        clock.textContent = ar(mins) + ":٠٠";
        timers[id] = setInterval(function () {
          left--;
          clock.textContent = ar(Math.floor(left / 60)) + ":" + ar(String(left % 60).padStart(2, "0"));
          if (left <= 0) { clearInterval(timers[id]); clock.textContent = "انتهت الكتلة ✅"; try { navigator.vibrate && navigator.vibrate(200); } catch (e) {} }
        }, 1000);
      };
    });

    var p7d = document.getElementById("plan7Date");
    if (p7d) p7d.onchange = function () { var p = plan7State(); p.examDate = p7d.value; savePlan7(p); openPanel("plan7"); };
    panel.querySelectorAll("[data-plan7]").forEach(function (c) {
      c.onchange = function () { var p = plan7State(); p.checks[c.getAttribute("data-plan7")] = c.checked; savePlan7(p); };
    });
    var bkMsg = document.getElementById("bkMsg");
    var bkDl = document.getElementById("bkDownload");
    if (bkDl) bkDl.onclick = function () {
      var name = downloadBackup(backupText()); markBackup();
      if (bkMsg) bkMsg.textContent = "✅ نُزّلت نسختك: " + name + " — احفظها في مكان آمن.";
    };
    var bkCp = document.getElementById("bkCopy");
    if (bkCp) bkCp.onclick = function () {
      var t = backupText();
      function done() { markBackup(); if (bkMsg) bkMsg.textContent = "✅ نُسخت نسختك الاحتياطية، الصقها في ملاحظة آمنة عند ولي أمرك."; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { if (bkMsg) bkMsg.textContent = "تعذر النسخ التلقائي، استخدم تنزيل النسخة."; });
      else if (bkMsg) bkMsg.textContent = "تعذر النسخ التلقائي، استخدم تنزيل النسخة.";
    };
    var bkSh = document.getElementById("bkShare");
    if (bkSh) bkSh.onclick = function () {
      var t = backupText();
      try {
        var file = new File([t], "نسخة-البطل-الاحتياطية-" + TITLE + "-" + today() + ".json", { type: "application/json" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ title: "نسخة البطل الاحتياطية — " + TITLE, files: [file] }).then(function () { markBackup(); }).catch(function () {});
          return;
        }
      } catch (e) {}
      if (navigator.share) navigator.share({ title: "نسخة البطل الاحتياطية — " + TITLE, text: t }).then(function () { markBackup(); }).catch(function () {});
      else if (bkMsg) bkMsg.textContent = "المشاركة غير متاحة هنا، استخدم التنزيل أو النسخ.";
    };
    var bkImportMsg = document.getElementById("bkImportMsg");
    var bkFile = document.getElementById("bkFile");
    if (bkFile) bkFile.onchange = function () {
      var f = bkFile.files && bkFile.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () { importBackupText(String(r.result || ""), bkImportMsg); };
      r.onerror = function () { bkImportMsg.textContent = "⚠️ ما قدرت أقرأ الملف، حاول ثانية."; };
      r.readAsText(f);
    };
    var bkImp = document.getElementById("bkImport");
    if (bkImp) bkImp.onclick = function () {
      var t = (document.getElementById("bkPaste") || {}).value || "";
      if (!t.trim()) { bkImportMsg.textContent = "الصق نص النسخة أولًا أو اختر ملفها."; return; }
      importBackupText(t.trim(), bkImportMsg);
    };
    var pr = document.getElementById("coachPrint");
    if (pr) pr.onclick = function () { document.body.classList.add("coach-printing"); window.print(); setTimeout(function () { document.body.classList.remove("coach-printing"); }, 500); };
    var sh = document.getElementById("coachShare");
    if (sh) sh.onclick = function () {
      var txt = (document.getElementById("coachReport") || {}).innerText || "";
      if (navigator.share) navigator.share({ title: "تقرير ولي الأمر", text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { alert("نُسخ التقرير، الصقه أين تشاء 📋"); });
    };
  }

  /* ---------- الأنماط وزر الدخول ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#batalDock{position:fixed;inset-inline-start:10px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9998;display:flex;flex-wrap:wrap;gap:6px;max-width:min(430px,calc(100vw - 20px));background:rgba(255,255,255,.96);border:2px solid #d9e2ef;border-radius:18px;padding:6px}" +
    "#batalDock>*{font-family:'Readex Pro','Thmanyah Sans',sans-serif!important;min-height:48px;display:inline-flex;align-items:center;border-radius:999px;padding:10px 14px;font-size:15px;font-weight:800;cursor:pointer;text-decoration:none}" +
    "#coachFab{background:" + ACCENT + ";color:#fff;border:none}" +
    "#examFab{background:#fff;color:" + ACCENT + ";border:2.5px solid " + ACCENT + "}" +
    ":focus-visible{outline:3px solid #b45309!important;outline-offset:2px}" +
    "@media print{#batalDock,#coachFab,#examFab,#studyFab,#explainFab{display:none!important}}" +
    "#coachPanel{position:fixed;inset:0;z-index:9999;background:rgba(20,30,50,.45);overflow:auto;padding:14px}" +
    ".coach-box{font-family:'Thmanyah Sans','Readex Pro',sans-serif;max-width:640px;margin:10px auto;background:#fffdf7;color:#17304f;border:2px solid #eadfc6;border-radius:20px;padding:18px;font-family:inherit}" +
    ".coach-head{display:flex;justify-content:space-between;align-items:center;font-size:21px;margin-bottom:10px}" +
    "#coachClose{background:#f3ead2;border:none;border-radius:12px;width:48px;height:48px;min-width:48px;font-size:17px;cursor:pointer}" +
    ".coach-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}" +
    ".coach-tabs button{font-family:'Readex Pro','Thmanyah Sans',sans-serif;flex:1;min-width:140px;min-height:48px;padding:11px;border-radius:12px;border:2px solid #eadfc6;background:#fff;font-weight:800;font-size:15px;cursor:pointer;font-family:inherit}" +
    ".coach-tabs button.on{background:" + ACCENT + ";color:#fff;border-color:" + ACCENT + "}" +
    ".coach-sub{line-height:1.9;font-size:16px}" +
    ".coach-card{border:2px solid #eee2c8;border-radius:16px;padding:14px;margin:10px 0;background:#fff}" +
    ".coach-card.done{background:#eef8f0;border-color:#bfe3c8}" +
    ".coach-card p{line-height:1.9;margin:6px 0}" +
    ".coach-check{float:inline-end;font-weight:700}" +
    ".coach-mins{color:#7a6a45;font-size:14px}" +
    ".coach-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}" +
    ".coach-btn{background:" + ACCENT + ";color:#fff;border:none;border-radius:12px;min-height:48px;padding:11px 16px;font-weight:800;font-size:15px;cursor:pointer;font-family:inherit}" +
    ".coach-btn.ghost{background:#f3ead2;color:#17304f}" +
    ".coach-clock{font-weight:800;font-size:18px}" +
    ".coach-note{background:#fff7dd;border-radius:12px;padding:10px 14px;line-height:1.9}" +
    ".coach-heat{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:10px 0}" +
    ".coach-cell{border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:4px;border:1px solid #eee2c8}" +
    ".coach-report{line-height:2;font-size:16px}.coach-report ul{padding-inline-start:20px}" +
    "#boltBar{position:fixed;bottom:calc(150px + env(safe-area-inset-bottom,0px));inset-inline:10px;z-index:9998;background:#17304f;color:#fff;border-radius:16px;padding:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center;font-family:inherit}" +
    ".coach-head b,.coach-box h3{font-family:'Thmanyah Display','Thmanyah Sans',sans-serif;font-weight:900}" +
    "#boltBar button{border:none;border-radius:10px;min-height:48px;padding:10px 14px;font-weight:800;cursor:pointer;font-family:inherit;font-size:15px}" +
    "#boltOk{background:#15803d;color:#fff}#boltNo{background:#b45309;color:#fff}#boltStop{background:#e5e7eb}" +
    "@media print{body.coach-printing>*{display:none!important}body.coach-printing #coachPanel{display:block!important;position:static;background:#fff;padding:0}body.coach-printing .coach-tabs,body.coach-printing .coach-row,body.coach-printing #coachClose{display:none!important}}";
  document.head.appendChild(css);
  var dock = document.getElementById("batalDock");
  if (!dock) { dock = document.createElement("nav"); dock.id = "batalDock"; dock.setAttribute("aria-label", "أدوات البطل"); document.body.appendChild(dock); }
  var fab = document.createElement("button");
  fab.id = "coachFab"; fab.type = "button"; fab.textContent = "🌙 مدرب البطل";
  fab.onclick = function () { openPanel("coach"); };
  dock.appendChild(fab);
  var examFab = document.createElement("a");
  examFab.id = "examFab"; examFab.href = "../exam/" + GAME + ".html";
  examFab.textContent = "🧾 ورقة الامتحان";
  dock.appendChild(examFab);
  window.CoachBatal = { open: openPanel, bolt: startBolt, state: readState, backupText: backupText, importBackupText: importBackupText, validateBackup: validateBackup };
})();
