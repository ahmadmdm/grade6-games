/* 🏆 حلقة الإتقان الحقيقي — لا إتقان بالتدريب الموجّه وحده.
   ذاكر ← فهم ← يثبّت بسؤال حقيقي بلا تلميح ← أتقن فعلًا بسؤالين
   حقيقيين مختلفين أحدهما في جلسة أخرى. الخطأ المسجل في دفتر الأخطاء
   ينزّل الحالة درجة واحدة ويعرض زر إصلاح يفتح بطاقة المفهوم.
   الحالة تعيش داخل study-progress-<game> فتشملها النسخة الاحتياطية. */
(function () {
  "use strict";
  var CFG = window.COACH_CFG || {};
  var GAME = CFG.game || "math";
  var LESSONS = (window.STUDY_LESSONS || {})[GAME] || [];
  if (!LESSONS.length) return;
  var ARD = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return ARD[+d]; }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  var KEY = "study-progress-" + GAME;

  function sessionId() {
    try {
      var s = sessionStorage.getItem("mastery-session-" + GAME);
      if (!s) { s = today() + "-" + Math.random().toString(36).slice(2, 8); sessionStorage.setItem("mastery-session-" + GAME, s); }
      return s;
    } catch (e) { return today(); }
  }
  function progress() { return lsGet(KEY, {}); }
  function saveProgress(p) { lsSet(KEY, p); }
  function conceptRec(p, lesson, cid) {
    if (!p[lesson.id]) p[lesson.id] = { step: 0, gate: 0, done: false, badge: false, concepts: {} };
    if (!p[lesson.id].concepts) p[lesson.id].concepts = {};
    if (!p[lesson.id].concepts[cid]) p[lesson.id].concepts[cid] = {};
    return p[lesson.id].concepts[cid];
  }

  /* ---------- ترحيل صادق: أتقن القديمة تصير قيد التثبيت ---------- */
  function migrate() {
    var p = progress(), changed = false;
    LESSONS.forEach(function (lesson) {
      (lesson.concepts || []).forEach(function (c) {
        var rec = ((p[lesson.id] || {}).concepts || {})[c.id];
        if (rec && rec.mastered && !rec.migrated) {
          rec.legacyMastered = true; rec.understood = true; rec.studied = true;
          rec.mastered = false; rec.migrated = true; changed = true;
        }
      });
    });
    if (changed) saveProgress(p);
  }

  /* ---------- حالة المفهوم ---------- */
  function proofsOf(rec) { return (rec && Array.isArray(rec.proofs)) ? rec.proofs : []; }
  function stateOfRec(rec) {
    rec = rec || {};
    var proofs = proofsOf(rec);
    var sessions = {};
    proofs.forEach(function (pr) { sessions[pr.session || pr.date || "?"] = 1; });
    var masteredReal = proofs.length >= 2 && Object.keys(sessions).length >= 2;
    if (masteredReal) return { key: "mastered", label: "🏆 أتقن فعلًا", proofs: proofs.length };
    if (rec.repair) return { key: "repair", label: "🔁 يحتاج تثبيتًا", proofs: proofs.length };
    if (proofs.length >= 1) return { key: "fixing", label: "🎯 يثبّت", proofs: proofs.length };
    if (rec.legacyMastered) return { key: "pending", label: "🎯 قيد التثبيت", proofs: 0 };
    if (rec.understood) return { key: "understood", label: "💡 فهم", proofs: 0 };
    if (rec.studied) return { key: "studied", label: "👀 ذاكر", proofs: 0 };
    return { key: "new", label: "جديد", proofs: 0 };
  }
  function stateOf(lesson, c) {
    var rec = ((progress()[lesson.id] || {}).concepts || {})[c.id] || {};
    return stateOfRec(rec);
  }
  function allConcepts() {
    var out = [], p = progress();
    LESSONS.forEach(function (lesson) {
      (lesson.concepts || []).forEach(function (c) {
        var rec = ((p[lesson.id] || {}).concepts || {})[c.id] || {};
        out.push({ lesson: lesson, concept: c, rec: rec, state: stateOfRec(rec) });
      });
    });
    return out;
  }
  function summary() {
    var list = allConcepts(), s = { total: list.length, mastered: 0, fixing: 0, pending: 0, repair: 0, understood: 0, studied: 0,
      names: { mastered: [], fixing: [], pending: [], repair: [] }, lastDemotion: null };
    list.forEach(function (x) {
      var k = x.state.key;
      if (k === "mastered") { s.mastered++; s.names.mastered.push(x.concept.title); }
      else if (k === "fixing") { s.fixing++; s.names.fixing.push(x.concept.title); }
      else if (k === "pending") { s.pending++; s.names.pending.push(x.concept.title); }
      else if (k === "repair") { s.repair++; s.names.repair.push(x.concept.title); }
      else if (k === "understood") s.understood++;
      else if (k === "studied") s.studied++;
      var dem = x.rec.lastDemotion || x.rec.repair;
      if (dem && dem.date && (!s.lastDemotion || dem.date >= s.lastDemotion.date)) {
        s.lastDemotion = { title: x.concept.title, page: dem.page, date: dem.date };
      }
    });
    return s;
  }
  function weakest() {
    var list = allConcepts();
    var rank = { repair: 0, fixing: 1, pending: 2, understood: 3, studied: 4, new: 5, mastered: 9 };
    list.sort(function (a, b) { return rank[a.state.key] - rank[b.state.key]; });
    var x = list[0];
    return x && x.state.key !== "mastered" ? x : null;
  }
  function conceptsForPage(page) {
    var out = [];
    LESSONS.forEach(function (lesson) {
      (lesson.concepts || []).forEach(function (c) {
        if ((c.pages || []).indexOf(page) >= 0) out.push({ lesson: lesson, concept: c });
      });
    });
    return out;
  }

  /* ---------- قراءة نتائج الأسئلة الحقيقية من حفظ اللعبة ---------- */
  function pageOf(qid) {
    var m = String(qid).match(/^p(\d+)q\d+$/);
    if (m) return +m[1];
    var parts = String(qid).split(":");
    return +parts[0] || 0;
  }
  function snapshot() {
    var gold = {}, mistakes = {};
    try {
      if (GAME === "math") {
        var g = lsGet("math6-game", {});
        Object.keys(g.gold || {}).forEach(function (k) { gold[k] = 1; });
        Object.keys(g.mistakes || {}).forEach(function (k) { mistakes[k] = 1; });
      } else if (GAME === "lughati") {
        var g2 = lsGet("lughati6-kingdom-v1", {});
        Object.keys(g2.solved || {}).forEach(function (k) { if (g2.solved[k] && g2.solved[k].gold) gold[k] = 1; });
        Object.keys(g2.mistakes || {}).forEach(function (k) { mistakes[k] = 1; });
      } else {
        var s = lsGet("science6-hero-v1", {});
        Object.keys(s.done || {}).forEach(function (k) { if (s.done[k] && s.done[k].star === 3) gold[k] = 1; });
        Object.keys(s.notebook || {}).forEach(function (k) { mistakes[k] = 1; });
      }
    } catch (e) {}
    return { gold: gold, mistakes: mistakes };
  }

  /* ---------- رسالة للطفل ---------- */
  var toastTimer = null;
  function toast(html, repairTarget) {
    var old = document.getElementById("masteryToast");
    if (old) old.remove();
    var t = document.createElement("div");
    t.id = "masteryToast";
    t.innerHTML = "<div>" + html + "</div>" +
      (repairTarget ? '<button type="button" id="masteryRepairBtn">🩹 أصلح هذا المفهوم</button>' : "") +
      '<button type="button" id="masteryToastClose" aria-label="إغلاق">✕</button>';
    document.body.appendChild(t);
    var closeBtn = t.querySelector("#masteryToastClose") || document.getElementById("masteryToastClose");
    if (closeBtn) closeBtn.onclick = function () { t.remove(); };
    if (repairTarget) {
      var repairBtn = t.querySelector("#masteryRepairBtn") || document.getElementById("masteryRepairBtn");
      if (repairBtn) repairBtn.onclick = function () {
        t.remove();
        if (window.StudyBatal && window.StudyBatal.openConcept) window.StudyBatal.openConcept(repairTarget.lessonId, repairTarget.conceptId);
        else if (window.StudyBatal) window.StudyBatal.openLesson(repairTarget.lessonId);
      };
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (t.parentNode) t.remove(); }, 14000);
  }

  /* ---------- إثبات حقيقي ونزول درجة ---------- */
  function creditProof(qid) {
    var page = pageOf(qid);
    if (!page) return;
    var targets = conceptsForPage(page);
    if (!targets.length) return;
    var p = progress(), firstMsg = null;
    targets.forEach(function (x) {
      var rec = conceptRec(p, x.lesson, x.concept.id);
      if (!Array.isArray(rec.proofs)) rec.proofs = [];
      if (rec.proofs.some(function (pr) { return pr.q === qid; })) return;
      rec.proofs.push({ q: qid, page: page, session: sessionId(), date: today() });
      rec.studied = true; rec.understood = true; rec.repair = null; rec.legacyMastered = false;
      var st = stateOfRec(rec);
      if (!firstMsg) {
        if (st.key === "mastered") {
          firstMsg = "🏆 أتقنت «" + esc(x.concept.title) + "» فعلًا! سؤالان حقيقيان مختلفان بلا تلميح، أحدهما في جلسة ثانية. هذا إتقان الاختبار الحقيقي 🌟";
        } else {
          firstMsg = "🎯 هذا سؤال حقيقي من مفهوم «" + esc(x.concept.title) + "» حللته بلا تلميح! باقي لك سؤال حقيقي ثانٍ مختلف في جلسة ثانية وتصير أتقنته فعلًا 🏆";
        }
      }
    });
    saveProgress(p);
    if (firstMsg) toast(firstMsg, null);
  }
  function demote(qid) {
    var page = pageOf(qid);
    if (!page) return;
    var targets = conceptsForPage(page);
    if (!targets.length) return;
    var p = progress(), firstMsg = null, firstTarget = null;
    targets.forEach(function (x) {
      var rec = conceptRec(p, x.lesson, x.concept.id);
      var st = stateOfRec(rec);
      if (st.key === "mastered") {
        rec.proofs = proofsOf(rec).slice(0, 1); /* نزول درجة واحدة: أتقن فعلًا ← يثبّت */
      } else if (st.key === "fixing" || st.key === "repair") {
        rec.proofs = []; /* يثبّت ← فهم */
      } else if (st.key === "pending") {
        rec.legacyMastered = false; /* قيد التثبيت ← فهم */
      } else {
        return; /* لم يثبت بعد، لا نزول */
      }
      rec.repair = { page: page, date: today(), q: qid };
      rec.lastDemotion = { page: page, date: today(), q: qid };
      if (!firstMsg) {
        firstMsg = "🔁 مفهوم «" + esc(x.concept.title) + "» يحتاج تثبيتًا: أخطأت في سؤال حقيقي من صفحة " + ar(page) +
          " فنزلت حالته درجة واحدة فقط، ما راح تعبك. أصلحه بتشبيه ثانٍ ثم سؤال مشابه 💪";
        firstTarget = { lessonId: x.lesson.id, conceptId: x.concept.id };
      }
    });
    saveProgress(p);
    if (firstMsg) toast(firstMsg, firstTarget);
  }

  /* ---------- مراقبة تغيّر الحفظ ---------- */
  var last = null;
  function poll() {
    var now = snapshot();
    if (last) {
      Object.keys(now.gold).forEach(function (k) { if (!last.gold[k]) creditProof(k); });
      Object.keys(now.mistakes).forEach(function (k) { if (!last.mistakes[k]) demote(k); });
    }
    last = now;
  }

  var css = document.createElement("style");
  css.textContent =
    "#masteryToast{font-family:'Thmanyah Sans','Readex Pro',sans-serif;position:fixed;bottom:calc(214px + env(safe-area-inset-bottom,0px));inset-inline:12px;z-index:10001;max-width:560px;margin:0 auto;background:#17304f;color:#fff;border-radius:18px;padding:16px 18px;line-height:1.95;font-size:16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}" +
    "#masteryToast div{flex:1;min-width:220px}" +
    "#masteryRepairBtn{background:#b45309;color:#fff;border:none;border-radius:12px;min-height:48px;padding:11px 16px;font-weight:800;font-size:15px;cursor:pointer;font-family:inherit}" +
    "#masteryToastClose{background:rgba(255,255,255,.18);color:#fff;border:none;border-radius:12px;width:48px;height:48px;min-width:48px;font-size:16px;cursor:pointer;flex:none}" +
    ".study-tag.fixing{background:#fde68a}.study-tag.pending{background:#fde68a}.study-tag.repair{background:#fecdd3}" +
    "@media(max-width:480px){#masteryToast{bottom:calc(206px + env(safe-area-inset-bottom,0px));font-size:15px}}" + "@media print{#masteryToast{display:none!important}}";
  document.head.appendChild(css);

  migrate();
  last = snapshot(); /* خط أساس: نتائج قديمة لا تُحتسب إثباتًا جديدًا */
  setInterval(poll, 1200);
  window.addEventListener("storage", poll);

  window.MasteryBatal = {
    summary: summary, stateOf: stateOf, weakest: weakest, allConcepts: allConcepts,
    openWeakest: function () {
      var x = weakest();
      if (!x) return;
      if (window.StudyBatal && window.StudyBatal.openConcept) window.StudyBatal.openConcept(x.lesson.id, x.concept.id);
      else if (window.StudyBatal) window.StudyBatal.openLesson(x.lesson.id);
    },
    _poll: poll,
    _newSession: function () {
      try { sessionStorage.removeItem("mastery-session-" + GAME); } catch (e) {}
      return sessionId();
    },
    _resetBaseline: function () { last = snapshot(); }
  };
})();
