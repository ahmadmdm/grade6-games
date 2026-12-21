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
  function closePanel() { var p = document.getElementById("coachPanel"); if (p) p.remove(); document.body.style.overflow = ""; }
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

  /* ---------- واجهة اللوحة ---------- */
  function heatColor(errors, max) {
    if (!errors) return "#e7f6ec";
    var r = max ? errors / max : 0;
    return r > 0.66 ? "#fbd5d5" : r > 0.33 ? "#fde8c8" : "#fff3c4";
  }
  function panelHTML(tab) {
    var st = readState(), an = analysis(st), plan = planState();
    var weak = an.weakestPages[0];
    var blocks = [
      { id: "errors", icon: "📕", title: "مراجعة الأخطاء المستحقة", mins: 15, desc: "عندك " + ar(st.due.length) + " خطأ مستحق اليوم. حلّها من دفتر الأخطاء دون تلميحات.", btn: "افتح دفتر الأخطاء", act: "notebook" },
      { id: "weak", icon: "🎯", title: "تدريب أضعف مهارة", mins: 15, desc: weak ? "أكثر أخطائك حول صفحة " + ar(weak.page) + " (" + ar(weak.errors) + " أخطاء). درّبها الآن." : "لا أخطاء مسجلة بعد؛ أكمل دروسًا جديدة.", btn: weak ? "درّبني على صفحة " + ar(weak.page) : "أكمل اللعب", act: "weak", page: weak ? weak.page : 0 },
      { id: "mock", icon: "📝", title: "محاكاة قصيرة", mins: 20, desc: "اختبار محاكاة بوقت ودرجة، مثل ورقة الاختبار الحقيقية.", btn: "ابدأ المحاكاة", act: "exam" },
      { id: "bolt", icon: "⚡", title: "مراجعة البرق", mins: 3, desc: "استرجاع سريع من أخطائك المستحقة في ٣ دقائق.", btn: "ابدأ البرق", act: "bolt" }
    ];
    var h = '<div class="coach-head"><b>🌙 مدرب البطـــل — ' + esc(TITLE) + '</b><button type="button" id="coachClose" aria-label="إغلاق">✕</button></div>';
    h += '<div class="coach-tabs">' +
      [["coach", "🌙 ليلة الاختبار"], ["fingerprint", "🧬 بصمة الضعف"], ["report", "📋 تقرير ولي الأمر"]].map(function (t) {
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
    } else if (tab === "fingerprint") {
      h += '<p class="coach-sub">جاهزيتك التقريبية <b>' + ar(an.readiness) + "٪</b> — محسوبة من تغطية المنهج (" + ar(an.coverage) + "٪)" +
        (an.examAvg == null ? "، وبلا محاكاة بعد فالنسبة متحفظة" : " ومتوسط آخر محاكاة (" + ar(an.examAvg) + "٪)") +
        " وأخطاء مستحقة (" + ar(st.due.length) + "). نسبة صادقة لا وعد بالدرجة.</p>";
      var maxE = Math.max.apply(null, an.byCh.map(function (c) { return c.errors; }).concat([0]));
      h += '<div class="coach-heat">' + an.byCh.map(function (c) {
        return '<div class="coach-cell" style="background:' + heatColor(c.errors, maxE) + '"><b>' + esc(c.name) + "</b><span>" +
          (c.errors ? ar(c.errors) + " أخطاء" : "لا أخطاء ✓") + "</span></div>";
      }).join("") + "</div>";
      h += "<h3>أضعف ٥ صفحات</h3>";
      if (!an.weakestPages.length) h += '<p class="coach-sub">لا أخطاء مسجلة بعد 🎉 العب وارجع.</p>';
      an.weakestPages.forEach(function (w, i) {
        var c = chapterOf(w.page);
        h += '<div class="coach-card"><b>' + ar(i + 1) + ". صفحة " + ar(w.page) + "</b> <span class=\"coach-mins\">" + ar(w.errors) + " أخطاء" + (c ? " — " + esc(c.name) : "") + "</span>" +
          '<div class="coach-row"><button type="button" class="coach-btn" data-act="weak" data-page="' + w.page + '">🎯 درّبني عليها الآن</button></div></div>';
      });
    } else {
      h += '<div id="coachReport" class="coach-report">' +
        "<h3>📋 تقرير ولي الأمر — " + esc(TITLE) + "</h3>" +
        "<p>التاريخ: " + ar(today()) + "</p><ul>" +
        "<li>أسئلة منجزة: <b>" + ar(st.done) + "</b> من " + ar(TOTAL) + " (" + ar(an.coverage) + "٪ من المنهج)</li>" +
        "<li>الجاهزية التقريبية: <b>" + ar(an.readiness) + "٪</b> (تقدير متحفظ، لا وعد بالدرجة)</li>" +
        "<li>متوسط آخر محاكاة: <b>" + (an.examAvg == null ? "لم تُجرَ بعد" : ar(an.examAvg) + "٪") + "</b></li>" +
        "<li>أخطاء في الدفتر: <b>" + ar(st.mistakes.length) + "</b>، مستحق منها اليوم: <b>" + ar(st.due.length) + "</b></li>" +
        "<li>أضعف الصفحات: <b>" + (an.weakestPages.length ? an.weakestPages.map(function (w) { return "صفحة " + ar(w.page); }).join("، ") : "لا أخطاء مسجلة") + "</b></li></ul>" +
        "<p><b>خطة الليلة المقترحة:</b> مراجعة الأخطاء المستحقة ١٥ دقيقة، تدريب أضعف صفحة ١٥ دقيقة، محاكاة قصيرة ٢٠ دقيقة، مراجعة برق ٣ دقائق، ثم نوم بدري.</p></div>" +
        '<div class="coach-row"><button type="button" class="coach-btn" id="coachPrint">🖨 طباعة / حفظ PDF</button>' +
        '<button type="button" class="coach-btn ghost" id="coachShare">📤 مشاركة نص التقرير</button></div>';
    }
    return h;
  }
  function openPanel(tab) {
    closePanel();
    var wrap = document.createElement("div");
    wrap.id = "coachPanel";
    wrap.innerHTML = '<div class="coach-box" role="dialog" aria-label="مدرب البطل">' + panelHTML(tab || "coach") + "</div>";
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
    "#coachFab{font-family:'Readex Pro','Thmanyah Sans',sans-serif!important;position:fixed;inset-inline-start:12px;bottom:86px;z-index:9998;background:" + ACCENT + ";color:#fff;border:none;border-radius:999px;padding:12px 18px;font-size:17px;font-weight:800;cursor:pointer;font-family:inherit}" +
    "#coachPanel{position:fixed;inset:0;z-index:9999;background:rgba(20,30,50,.45);overflow:auto;padding:14px}" +
    ".coach-box{font-family:'Thmanyah Sans','Readex Pro',sans-serif;max-width:640px;margin:10px auto;background:#fffdf7;color:#17304f;border:2px solid #eadfc6;border-radius:20px;padding:18px;font-family:inherit}" +
    ".coach-head{display:flex;justify-content:space-between;align-items:center;font-size:21px;margin-bottom:10px}" +
    "#coachClose{background:#f3ead2;border:none;border-radius:10px;width:38px;height:38px;font-size:17px;cursor:pointer}" +
    ".coach-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}" +
    ".coach-tabs button{font-family:'Readex Pro','Thmanyah Sans',sans-serif;flex:1;min-width:140px;padding:11px;border-radius:12px;border:2px solid #eadfc6;background:#fff;font-weight:800;font-size:15px;cursor:pointer;font-family:inherit}" +
    ".coach-tabs button.on{background:" + ACCENT + ";color:#fff;border-color:" + ACCENT + "}" +
    ".coach-sub{line-height:1.9;font-size:16px}" +
    ".coach-card{border:2px solid #eee2c8;border-radius:16px;padding:14px;margin:10px 0;background:#fff}" +
    ".coach-card.done{background:#eef8f0;border-color:#bfe3c8}" +
    ".coach-card p{line-height:1.9;margin:6px 0}" +
    ".coach-check{float:inline-end;font-weight:700}" +
    ".coach-mins{color:#7a6a45;font-size:14px}" +
    ".coach-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}" +
    ".coach-btn{background:" + ACCENT + ";color:#fff;border:none;border-radius:12px;padding:11px 16px;font-weight:800;font-size:15px;cursor:pointer;font-family:inherit}" +
    ".coach-btn.ghost{background:#f3ead2;color:#17304f}" +
    ".coach-clock{font-weight:800;font-size:18px}" +
    ".coach-note{background:#fff7dd;border-radius:12px;padding:10px 14px;line-height:1.9}" +
    ".coach-heat{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:10px 0}" +
    ".coach-cell{border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:4px;border:1px solid #eee2c8}" +
    ".coach-report{line-height:2;font-size:16px}.coach-report ul{padding-inline-start:20px}" +
    "#boltBar{position:fixed;bottom:86px;inset-inline:10px;z-index:9998;background:#17304f;color:#fff;border-radius:16px;padding:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center;font-family:inherit}" +
    ".coach-head b,.coach-box h3{font-family:'Thmanyah Display','Thmanyah Sans',sans-serif;font-weight:900}" +
    "#boltBar button{border:none;border-radius:10px;padding:10px 14px;font-weight:800;cursor:pointer;font-family:inherit;font-size:15px}" +
    "#boltOk{background:#22c55e;color:#fff}#boltNo{background:#f59e0b;color:#fff}#boltStop{background:#e5e7eb}" +
    "@media print{body.coach-printing>*{display:none!important}body.coach-printing #coachPanel{display:block!important;position:static;background:#fff;padding:0}body.coach-printing .coach-tabs,body.coach-printing .coach-row,body.coach-printing #coachClose{display:none!important}}";
  document.head.appendChild(css);
  var fab = document.createElement("button");
  fab.id = "coachFab"; fab.type = "button"; fab.textContent = "🌙 مدرب البطـــل";
  fab.onclick = function () { openPanel("coach"); };
  document.body.appendChild(fab);
  window.CoachBatal = { open: openPanel, bolt: startBolt, state: readState };
})();
