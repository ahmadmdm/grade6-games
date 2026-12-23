/* 📚 رحلة البطل المعرفية — وضع المذاكرة المرتبط بالحل (ترقية التفصيل)
   يذاكر الطفل المفهوم، يتدرب موجهًا بتلميحات، يجرّب سؤالًا حقيقيًا من اللعبة،
   وإن أخطأ يدخل حلقة إصلاح بتشبيه ثانٍ وسؤال مشابه قبل المتابعة. */
(function () {
  "use strict";
  var CFG = window.COACH_CFG || {};
  var GAME = CFG.game || "math";
  var ACCENT = CFG.accent || "#2563eb";
  var LESSONS = (window.STUDY_LESSONS || {})[GAME] || [];
  if (!LESSONS.length) return;
  var ARD = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return ARD[+d]; }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>\"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var KEY = "study-progress-" + GAME;
  function progress() { return lsGet(KEY, {}); }
  function saveProgress(p) { lsSet(KEY, p); }
  function lessonState(id) { var p = progress(); var st = p[id] || { step: 0, gate: 0, done: false, badge: false, concepts: {} }; if (!st.concepts) st.concepts = {}; return st; }
  function setLessonState(id, st) { var p = progress(); p[id] = st; saveProgress(p); }
  function conceptState(lesson, cid) { var st = lessonState(lesson.id); return st.concepts[cid] || {}; }
  function setConcept(lesson, cid, patch) {
    var st = lessonState(lesson.id); var c = st.concepts[cid] || {};
    Object.keys(patch).forEach(function (k) { c[k] = patch[k]; });
    st.concepts[cid] = c; setLessonState(lesson.id, st); return c;
  }
  function conceptCounts(lesson) {
    var out = { total: (lesson.concepts || []).length, studied: 0, understood: 0, mastered: 0, fixing: 0, pending: 0, repair: 0 };
    (lesson.concepts || []).forEach(function (c) {
      var key = window.MasteryBatal ? window.MasteryBatal.stateOf(lesson, c).key : "new";
      if (key === "mastered") out.mastered++;
      else if (key === "fixing") out.fixing++;
      else if (key === "pending") out.pending++;
      else if (key === "repair") out.repair++;
      else if (key === "understood") out.understood++;
      else if (key === "studied") out.studied++;
    });
    out.studied += out.understood + out.fixing + out.pending + out.repair + out.mastered;
    out.understood += out.fixing + out.pending + out.repair + out.mastered;
    return out;
  }
  function countsLine(cc) {
    return "👀 ذاكر " + ar(cc.studied) + " • 💡 فهم " + ar(cc.understood) +
      " • 🎯 يثبّت/قيد التثبيت " + ar(cc.fixing + cc.pending) +
      (cc.repair ? " • 🔁 يحتاج تثبيتًا " + ar(cc.repair) : "") +
      " • 🏆 أتقن فعلًا " + ar(cc.mastered) + " من " + ar(cc.total) + " مفاهيم";
  }
  function summary() {
    var p = progress(), done = 0, mastered = 0, totalC = 0;
    LESSONS.forEach(function (l) {
      if (p[l.id] && p[l.id].done) done++;
      var cc = conceptCounts(l); mastered += cc.mastered; totalC += cc.total;
    });
    var ms = window.MasteryBatal ? window.MasteryBatal.summary() : null;
    return { done: done, total: LESSONS.length, pct: LESSONS.length ? Math.round(done / LESSONS.length * 100) : 0,
      mastered: ms ? ms.mastered : mastered, fixing: ms ? ms.fixing + ms.pending : 0, repair: ms ? ms.repair : 0, totalConcepts: totalC };
  }

  /* ---------- التنقل لأسئلة حقيقية في اللعبة ---------- */
  var lastFocus = null;
  function closePanel() { var p = document.getElementById("studyPanel"); if (p) p.remove(); document.body.style.overflow = "";
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.getElementById("studyPanel")) closePanel();
  });
  function markFocus() { if (!document.getElementById("studyPanel")) lastFocus = document.activeElement; }
  function goPage(page) {
    closePanel();
    try {
      if (GAME === "science" && typeof viewPage === "function") return viewPage(page);
      if (typeof renderPage === "function") return renderPage(page);
      if (typeof viewWorld === "function") return viewWorld(page);
      if (typeof openWorld === "function") return openWorld(page);
    } catch (e) {}
    window.scrollTo(0, 0);
  }
  function goQuestions(lesson) { goPage(lesson.from); }
  function orderedPages(lesson) {
    var set = {};
    (lesson.concepts || []).forEach(function (c) { (c.pages || []).forEach(function (p) { set[p] = 1; }); });
    var pages = Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
    if (!pages.length) pages = [lesson.from];
    return pages;
  }

  /* ---------- الرسم التفاعلي (من النسخة الأولى) ---------- */
  function interactiveHTML(it) {
    if (!it) return "";
    var h = '<div class="study-play"><b>🎮 جرّب بيدك: ' + esc(it.label || "حرّك ولاحظ") + "</b>";
    if (it.type === "slider") {
      var min = it.min || 0, max = it.max || 10;
      h += '<div class="study-bars" id="stBars"></div>' +
        '<input type="range" id="stRange" min="' + min + '" max="' + max + '" step="1" value="' + min + '" aria-label="منزلق تفاعلي">' +
        '<p class="study-val" id="stVal"></p><p class="study-cap">' + esc(it.caption || "") + "</p>";
    } else if (it.type === "fraction") {
      var den = it.denominator || 4;
      h += '<div class="study-frac" id="stFrac"></div>' +
        '<input type="range" id="stRange" min="0" max="' + den + '" step="1" value="1" aria-label="منزلق الكسر">' +
        '<p class="study-val" id="stVal"></p><p class="study-cap">' + esc(it.caption || "حرّك المنزلق: كلما زاد البسط كبر الجزء المظلل.") + "</p>";
    } else if (it.type === "ladder") {
      h += '<div class="study-ladder" id="stLadder"></div>' +
        '<div class="study-row"><button type="button" class="study-btn" id="stLadderBtn">انزل درجة ⬇</button></div>' +
        '<p class="study-val" id="stVal"></p><p class="study-cap">' + esc(it.caption || "كل درجة ننزلها نضرب، وكل درجة نصعدها نقسم.") + "</p>";
    } else if (it.type === "sequence") {
      h += '<div class="study-seq" id="stSeq"></div>' +
        '<div class="study-row"><button type="button" class="study-btn" id="stSeqBtn">اكشف الخطوة التالية 👆</button></div>';
    } else if (it.type === "classify") {
      h += '<p class="study-cap">انقر كل عنصر لتصنيفه في مجموعته الصحيحة:</p><div class="study-chips" id="stChips"></div>' +
        '<p class="study-val" id="stVal"></p>';
    }
    return h + "</div>";
  }
  function bindInteractive(it, root) {
    if (!it) return;
    var range = root.querySelector("#stRange"), val = root.querySelector("#stVal");
    if (it.type === "slider" && range) {
      var bars = root.querySelector("#stBars");
      var draw = function () {
        var v = +range.value, max = it.max || 10, html = "";
        for (var i = 0; i < max; i++) html += '<i style="height:' + (18 + i * 7) + 'px" class="' + (i < v ? "on" : "") + '"></i>';
        bars.innerHTML = html;
        val.innerHTML = "القيمة الآن: <b>" + ar(v) + " " + esc(it.unit || "") + "</b>" + (it.relation ? " — " + esc(it.relation).replace("{v}", ar(v)) : "");
      };
      range.oninput = draw; draw();
    } else if (it.type === "fraction" && range) {
      var frac = root.querySelector("#stFrac"), den = it.denominator || 4;
      var drawF = function () {
        var v = +range.value, html = "";
        for (var i = 0; i < den; i++) html += '<i class="' + (i < v ? "on" : "") + '"></i>';
        frac.innerHTML = html;
        val.innerHTML = "المظلل: <b>" + ar(v) + " من " + ar(den) + "</b> أجزاء متساوية";
      };
      range.oninput = drawF; drawF();
    } else if (it.type === "ladder") {
      var steps = it.steps || [], factor = it.factor || 10, idx = 0, amount = 1;
      var lad = root.querySelector("#stLadder");
      var drawL = function () {
        lad.innerHTML = steps.map(function (s, i) {
          return '<div class="study-rung' + (i === idx ? " on" : "") + '">' + esc(s) + (i === idx ? " ← أنت هنا: " + ar(amount) : "") + "</div>";
        }).join("");
        val.innerHTML = "<b>" + ar(amount) + " " + esc(steps[idx]) + "</b> — الكمية نفسها، قطعة العدّ تغيّرت فقط!";
      };
      root.querySelector("#stLadderBtn").onclick = function () {
        if (idx < steps.length - 1) { idx++; amount *= factor; } else { idx = 0; amount = 1; }
        drawL();
      };
      drawL();
    } else if (it.type === "sequence") {
      var seq = root.querySelector("#stSeq"), shown = 0, steps2 = it.steps || [];
      var btn = root.querySelector("#stSeqBtn");
      btn.onclick = function () {
        if (shown < steps2.length) {
          var d = document.createElement("div");
          d.className = "study-stepcard";
          d.innerHTML = "<b>" + ar(shown + 1) + "</b> " + esc(steps2[shown]);
          seq.appendChild(d); shown++;
          if (shown >= steps2.length) btn.textContent = "أحسنت! كشفتها كلها 🎉";
        }
      };
    } else if (it.type === "classify") {
      var chips = root.querySelector("#stChips"), groups = it.groups || [], items = it.items || [], solved = 0;
      chips.innerHTML = items.map(function (item, i) {
        return '<button type="button" class="study-chip" data-i="' + i + '">' + esc(item[0]) + "</button>";
      }).join("");
      val.innerHTML = "صنّفها: " + groups.map(esc).join(" أم ") + "؟ انقر العنصر ثم اختر مجموعته.";
      var selected = null;
      chips.querySelectorAll(".study-chip").forEach(function (chip) {
        chip.onclick = function () {
          if (chip.classList.contains("ok") || selected === chip) return;
          if (!selected) {
            selected = chip; chip.classList.add("sel");
            val.innerHTML = "«" + esc(items[+chip.getAttribute("data-i")][0]) + "» تنتمي إلى: " +
              groups.map(function (g, gi) { return '<button type="button" class="study-btn small" data-g="' + gi + '">' + esc(g) + "</button>"; }).join(" ");
            val.querySelectorAll("[data-g]").forEach(function (gb) {
              gb.onclick = function () {
                var item = items[+selected.getAttribute("data-i")];
                if (+gb.getAttribute("data-g") === item[1]) {
                  selected.classList.remove("sel"); selected.classList.add("ok");
                  selected.textContent = "✅ " + item[0] + " ← " + groups[item[1]];
                  solved++; selected = null;
                  val.innerHTML = solved >= items.length ? "🎉 صنّفتها كلها صح! أنت جاهز للبوابة." : "أحسنت! باقي " + ar(items.length - solved) + " عناصر.";
                } else {
                  val.innerHTML = "قريب! فكّر في القاعدة ثم جرّب مجموعة أخرى 💪";
                  selected.classList.remove("sel"); selected = null;
                }
              };
            });
          }
        };
      });
    }
  }

  /* ---------- مكوّنات التفصيل ---------- */
  function stepsHTML(steps) {
    return '<ol class="study-steps">' + (steps || []).map(function (s) {
      if (typeof s === "string") return "<li>" + esc(s) + "</li>";
      return "<li><b>وش سوينا؟</b> " + esc(s.do || "") + (s.why ? "<br><span class=\"study-why\">ليش؟ " + esc(s.why) + "</span>" : "") + "</li>";
    }).join("") + "</ol>";
  }
  function conceptBadge(lesson, c) {
    if (window.MasteryBatal) {
      var st = window.MasteryBatal.stateOf(lesson, c);
      return '<span class="study-tag ' + st.key + '">' + st.label + "</span>";
    }
    var s = conceptState(lesson, c.id);
    if (s.understood) return '<span class="study-tag understood">💡 فهم</span>';
    if (s.studied) return '<span class="study-tag studied">👀 ذاكر</span>';
    return '<span class="study-tag">جديد</span>';
  }
  function conceptHTML(lesson, c, ci) {
    var h = '<div class="study-card concept" id="concept-' + esc(c.id) + '">' +
      '<div class="study-concept-head"><b>' + ar(ci + 1) + ". " + esc(c.title) + "</b>" + conceptBadge(lesson, c) + "</div>" +
      "<p>" + esc(c.explain || "") + "</p>";
    if (c.types && c.types.length) h += '<p class="study-cap">أنواع أسئلته في اللعبة: ' + c.types.map(esc).join("، ") + "</p>";
    h += '<div class="study-row">' +
      '<button type="button" class="study-btn" data-guided="' + ci + '">🎯 تدريب موجه خطوة خطوة</button>' +
      (c.pages || []).map(function (p) {
        return '<button type="button" class="study-btn ghost" data-realpage="' + p + '">جرّب سؤالًا حقيقيًا: صفحة ' + ar(p) + " 🎮</button>";
      }).join("") + "</div>" +
      '<div class="study-guided" id="guided-' + ci + '" hidden></div></div>';
    return h;
  }
  function guidedHTML(lesson, c, mode) {
    var item = mode === "similar" ? c.similar : c.guided;
    if (!item) return "";
    var h = '<div class="study-card gate"><b>' + (mode === "similar" ? "🔁 سؤال مشابه للتحقق" : "🎯 تدريب موجه") + "</b><p>" + esc(item.q) + '</p><div class="study-opts">' +
      (item.options || []).map(function (o, i) { return '<button type="button" class="study-opt" data-ans="' + i + '">' + esc(o) + "</button>"; }).join("") +
      '</div><p class="study-val" data-msg></p>';
    if (mode !== "similar" && item.hints && item.hints.length) {
      h += '<div class="study-row"><button type="button" class="study-btn ghost small" data-hint>💡 تلميح</button></div><p class="study-cap" data-hintbox></p>';
    }
    return h + "</div>";
  }
  function bindGuided(lesson, c, ci, box) {
    var hintIdx = 0, usedHint = false;
    function render(mode) {
      box.hidden = false;
      box.innerHTML = guidedHTML(lesson, c, mode);
      var item = mode === "similar" ? c.similar : c.guided;
      var msg = box.querySelector("[data-msg]");
      var hintBtn = box.querySelector("[data-hint]");
      if (hintBtn) hintBtn.onclick = function () {
        usedHint = true;
        var hints = item.hints || [];
        if (hintIdx < hints.length) {
          box.querySelector("[data-hintbox]").innerHTML = "💡 تلميح " + ar(hintIdx + 1) + ": " + esc(hints[hintIdx]);
          hintIdx++;
          if (hintIdx >= hints.length) hintBtn.textContent = "خلصت التلميحات، جرّب الآن 💪";
        }
      };
      box.querySelectorAll("[data-ans]").forEach(function (b) {
        b.onclick = function () {
          if (+b.getAttribute("data-ans") === item.answer) {
            b.classList.add("okbtn");
            if (mode === "similar") {
              setConcept(lesson, c.id, { studied: true, understood: true });
              msg.innerHTML = "💡 أحسنت! فهمت «" + esc(c.title) + "». " + esc(item.why || "") +
                '<div class="study-row">' + (c.pages || []).map(function (p) {
                  return '<button type="button" class="study-btn" data-realpage="' + p + '">الآن سؤال حقيقي: صفحة ' + ar(p) + " 🎮</button>";
                }).join("") + "</div>";
              bindRealPages(box);
            } else {
              setConcept(lesson, c.id, { studied: true, understood: true });
              msg.innerHTML = "✅ صح يا بطل! هكذا حللناها:" + stepsHTML(item.steps) +
                '<div class="study-row"><button type="button" class="study-btn" data-similar>🔁 جرّب سؤالًا مشابهًا وحدك</button>' +
                (c.pages || []).slice(0, 1).map(function (p) {
                  return '<button type="button" class="study-btn ghost" data-realpage="' + p + '">سؤال حقيقي: صفحة ' + ar(p) + "</button>";
                }).join("") + "</div>";
              var sim = box.querySelector("[data-similar]");
              if (sim) sim.onclick = function () { render("similar"); };
              bindRealPages(box);
            }
            refreshBadges(lesson);
          } else {
            b.classList.add("badbtn");
            if (mode === "similar") {
              msg.innerHTML = "مو مشكلة، نرجع للفكرة بتشبيه ثانٍ: <b>" + esc(c.analogy2 || c.explain || "") + "</b><br>جرّب ثانية 💪";
            } else {
              /* حلقة إصلاح: تشبيه ثانٍ + شرح، ثم سؤال مشابه */
              msg.innerHTML = "🩹 حلقة إصلاح: لا بأس، الخطأ يعلّمنا. فكّر فيها هكذا: <b>" + esc(c.analogy2 || "") + "</b><br>" + esc(c.explain || "") +
                '<div class="study-row"><button type="button" class="study-btn" data-similar>فهمتها، جرّب سؤالًا مشابهًا 🔁</button></div>';
              var sim2 = box.querySelector("[data-similar]");
              if (sim2) sim2.onclick = function () { render("similar"); };
            }
          }
        };
      });
    }
    render("guided");
  }
  function bindRealPages(root) {
    root.querySelectorAll("[data-realpage]").forEach(function (b) {
      b.onclick = function () { goPage(+b.getAttribute("data-realpage")); };
    });
  }
  function refreshBadges(lesson) {
    (lesson.concepts || []).forEach(function (c) {
      var el = document.getElementById("concept-" + c.id);
      if (!el) return;
      var tag = el.querySelector(".study-tag");
      if (tag) tag.outerHTML = conceptBadge(lesson, c);
    });
  }

  /* ---------- شاشات الرحلة ---------- */
  var STAGES = ["الخطاف والأهداف", "الفكرة في صورة", "مفاهيم وتدريب موجه", "أمثلة وعيادة أخطاء", "استرجاع نشط", "بوابة وأسئلة مرتبة"];
  function stageDots(step) {
    return '<div class="study-dots">' + STAGES.map(function (s, i) {
      return '<span class="' + (i < step ? "done" : i === step ? "on" : "") + '" title="' + esc(s) + '">' + (i < step ? "✓" : ar(i + 1)) + "</span>";
    }).join("") + "</div><p class=\"study-stage\">" + esc(STAGES[step] || "") + "</p>";
  }
  function navRow(step, nextLabel) {
    var h = '<div class="study-row">';
    if (step > 0) h += '<button type="button" class="study-btn ghost" data-next="' + (step - 1) + '">رجوع</button>';
    if (nextLabel) h += '<button type="button" class="study-btn big" data-next="' + (step + 1) + '">' + nextLabel + "</button>";
    return h + "</div>";
  }
  function lessonHTML(lesson, step, extra) {
    var st = lessonState(lesson.id), cc = conceptCounts(lesson);
    var h = '<div class="study-head"><b>📚 رحلة البطل المعرفية — ' + esc(lesson.chapter) + '</b>' +
      '<button type="button" id="studyClose" aria-label="إغلاق">✕</button></div>' + stageDots(step) +
      '<p class="study-cap study-progress-line">مفاهيم هذا الدرس: ' + countsLine(cc) + "</p>";
    if (step === 0) {
      h += '<img class="study-hero" src="../' + esc(lesson.image) + '" alt="صورة ' + esc(lesson.chapter) + '" loading="lazy">' +
        "<h3>" + esc(lesson.title) + "</h3><p class=\"study-hook\">" + esc(lesson.hook) + "</p>";
      if (lesson.goals && lesson.goals.length) {
        h += '<div class="study-card rule"><b>🎯 بعد هذا الدرس أقدر:</b><ul class="study-list">' +
          lesson.goals.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul></div>";
      }
      if (lesson.vocab && lesson.vocab.length) {
        h += '<div class="study-card"><b>🔤 كلمات المفهوم</b>' + lesson.vocab.map(function (v) {
          return '<p><b>' + esc(v.term) + ":</b> " + esc(v.meaning) + (v.example ? '<br><span class="study-cap">مثال: ' + esc(v.example) + "</span>" : "") + "</p>";
        }).join("") + "</div>";
      }
      h += navRow(0, "ابدأ الرحلة 🚀");
    } else if (step === 1) {
      h += '<div class="study-card analogy"><b>💡 الفكرة في صورة</b><p>' + esc(lesson.analogy) + "</p></div>" +
        interactiveHTML(lesson.interactive) + navRow(1, "فهمتها! إلى المفاهيم ←");
    } else if (step === 2) {
      h += '<p class="study-sub">كل مفهوم مرتبط بأسئلة حقيقية من اللعبة: تدرّب موجهًا أولًا، ثم جرّب سؤالًا حقيقيًا من صفحته.</p>' +
        (lesson.concepts || []).map(function (c, ci) { return conceptHTML(lesson, c, ci); }).join("") +
        navRow(2, "التالي: أمثلة وعيادة أخطاء 🩺");
    } else if (step === 3) {
      h += '<div class="study-card rule"><b>📌 القاعدة في سطر</b><p>' + esc(lesson.rule) + "</p></div>";
      (lesson.examples || []).forEach(function (ex) {
        h += '<div class="study-card"><b>✏️ مثال ' + esc(ex.level || "") + "</b><p>" + esc(ex.q || "") + "</p>" +
          stepsHTML(ex.steps) +
          (ex.answer ? '<p class="study-answer">✅ الإجابة: <b>' + esc(ex.answer) + "</b></p>" : "") +
          (ex.check ? '<p class="study-cap">نتحقق: ' + esc(ex.check) + "</p>" : "") + "</div>";
      });
      if (!(lesson.examples || []).length && lesson.example) {
        h += '<div class="study-card"><b>✏️ مثال محلول خطوة خطوة</b>' + stepsHTML(lesson.example) + "</div>";
      }
      if (lesson.errorClinic && lesson.errorClinic.length) {
        h += '<div class="study-card mistake"><b>🩺 عيادة الأخطاء — أخطاء حقيقية وكيف تكتشفها بنفسك</b>' +
          lesson.errorClinic.map(function (e) {
            return '<p><b>الغلطة:</b> ' + esc(e.error) + "<br><b>كيف أكتشفها؟</b> " + esc(e.detect) + "<br><b>الإصلاح:</b> " + esc(e.fix) + "</p>";
          }).join("") + "</div>";
      } else if (lesson.mistake) {
        h += '<div class="study-card mistake"><b>⚠️ غلطة شائعة</b><p>' + esc(lesson.mistake) + "</p></div>";
      }
      if (lesson.pocket) h += '<div class="study-card pocket"><b>🃏 بطاقة جيبك</b><p>' + esc([].concat(lesson.pocket).join(" ")) + "</p></div>";
      if (lesson.night) h += '<div class="study-card pocket"><b>🌙 بطاقة ليلة الاختبار</b><p>' + esc(lesson.night) + '</p><p><a href="../exam/lughati.html">🧾 افتح بطاقات ليلة الاختبار في ورقة الامتحان</a></p><p class="study-sub">مستفاد من ملخص الأستاذ ذاكر الشمري — مدارس الجامعة، مدقق على الكتاب.</p></div>';
      h += navRow(3, "التالي: استرجاع نشط 🧠");
    } else if (step === 4) {
      h += '<p class="study-sub">انقر كل بطاقة لتقلبها وتتحقق من جوابك، ثم اشرح بلسانك:</p><div class="study-flips">' +
        (lesson.cards || []).map(function (c, i) {
          return '<button type="button" class="study-flip" data-flip="' + i + '"><span class="fq">❓ ' + esc(c[0]) + '</span><span class="fa" hidden>✅ ' + esc(c[1]) + "</span></button>";
        }).join("") + "</div>";
      if (lesson.explain) {
        h += '<div class="study-card"><b>🗣️ اشرح بلسانك — أكمل الجملة</b><p>' + esc(lesson.explain.sentence) + '</p><div class="study-row" id="stExplain">' +
          lesson.explain.options.map(function (o, i) { return '<button type="button" class="study-btn ghost" data-exp="' + i + '">' + esc(o) + "</button>"; }).join("") +
          '</div><p class="study-val" id="stExplainMsg"></p></div>';
      }
      h += navRow(4, "إلى بوابة الإتقان 🏆");
    } else if (step === 5) {
      var gi = extra && extra.gateIndex || 0;
      if (st.done && !(extra && extra.retry)) {
        var pages = orderedPages(lesson);
        h += '<div class="study-celebrate"><div class="study-medal">🏅</div><h3>وسام مذاكرة ' + esc(lesson.chapter) + " في جيبك!</h3>" +
          "<p>ذاكرت وتدربت واجتزت البوابة. الآن حلّ أسئلة الفصل مرتبة من الأسهل للأصعب، وكل سؤال يرجعك لمفهومه إن احتجت 💪</p>" +
          '<div class="study-row center">' + pages.map(function (p, i) {
            return '<button type="button" class="study-btn" data-realpage="' + p + '">' + ar(i + 1) + ". صفحة " + ar(p) + " 🎮</button>";
          }).join("") + "</div>" +
          '<div class="study-row center"><button type="button" class="study-btn ghost" id="stAgain">أعد الرحلة</button></div></div>';
      } else {
        var q = (lesson.gate || [])[gi];
        if (!q) { h += "<p>لا أسئلة بوابة.</p>"; }
        else {
          h += '<p class="study-sub">سؤال البوابة ' + ar(gi + 1) + " من " + ar(lesson.gate.length) + " — أجب صح لتفتح أسئلة الفصل 🔓</p>" +
            '<div class="study-card gate"><b>' + esc(q.q) + '</b><div class="study-opts" id="stGate">' +
            q.options.map(function (o, i) { return '<button type="button" class="study-opt" data-gate="' + i + '">' + esc(o) + "</button>"; }).join("") +
            '</div><p class="study-val" id="stGateMsg"></p><div id="stRepair"></div></div>';
        }
      }
    }
    return h;
  }
  function openLesson(lesson, step, extra) {
    closePanel();
    var st = lessonState(lesson.id);
    st.step = Math.max(st.step || 0, step); setLessonState(lesson.id, st);
    var wrap = document.createElement("div");
    wrap.id = "studyPanel";
    wrap.innerHTML = '<div class="study-box" role="dialog" aria-modal="true" aria-label="وضع المذاكرة">' + lessonHTML(lesson, step, extra) + "</div>";
    document.body.appendChild(wrap);
    document.body.style.overflow = "hidden";
    wrap.scrollTop = 0;
    wrap.addEventListener("click", function (e) { if (e.target === wrap) closePanel(); });
    var close = wrap.querySelector("#studyClose"); if (close) close.onclick = closePanel;
    wrap.querySelectorAll("[data-next]").forEach(function (b) {
      b.onclick = function () { openLesson(lesson, +b.getAttribute("data-next")); };
    });
    if (step === 1) bindInteractive(lesson.interactive, wrap);
    if (step === 2) {
      (lesson.concepts || []).forEach(function (c, ci) { setConcept(lesson, c.id, { studied: true }); });
      wrap.querySelectorAll("[data-guided]").forEach(function (b) {
        b.onclick = function () {
          var ci = +b.getAttribute("data-guided");
          bindGuided(lesson, lesson.concepts[ci], ci, wrap.querySelector("#guided-" + ci));
        };
      });
      bindRealPages(wrap);
    }
    if (step === 5) bindRealPages(wrap);
    wrap.querySelectorAll("[data-flip]").forEach(function (f) {
      f.onclick = function () {
        var a = f.querySelector(".fa"); a.hidden = !a.hidden; f.classList.toggle("flipped", !a.hidden);
      };
    });
    var expBox = wrap.querySelector("#stExplain");
    if (expBox && lesson.explain) {
      expBox.querySelectorAll("[data-exp]").forEach(function (b) {
        b.onclick = function () {
          var msg = wrap.querySelector("#stExplainMsg");
          if (+b.getAttribute("data-exp") === lesson.explain.answer) { msg.innerHTML = "🎉 شرحك صحيح يا بطل!"; b.classList.add("okbtn"); }
          else msg.innerHTML = "قريب! ارجع للقاعدة في سطر وحاول ثانية 💪";
        };
      });
    }
    var gateBox = wrap.querySelector("#stGate");
    if (gateBox) {
      var gi = extra && extra.gateIndex || 0, q = lesson.gate[gi];
      gateBox.querySelectorAll("[data-gate]").forEach(function (b) {
        b.onclick = function () {
          var msg = wrap.querySelector("#stGateMsg");
          if (+b.getAttribute("data-gate") === q.answer) {
            b.classList.add("okbtn");
            if (gi + 1 < lesson.gate.length) {
              msg.innerHTML = "✅ صح! السؤال التالي…";
              setTimeout(function () { openLesson(lesson, 5, { gateIndex: gi + 1, retry: true }); }, 700);
            } else {
              var s2 = lessonState(lesson.id); s2.done = true; s2.badge = true; s2.step = 5; setLessonState(lesson.id, s2);
              try { navigator.vibrate && navigator.vibrate([80, 40, 80]); } catch (e) {}
              openLesson(lesson, 5);
            }
          } else {
            b.classList.add("badbtn");
            /* حلقة إصلاح من البوابة: المفهوم الدقيق بتشبيه ثانٍ ثم سؤال مشابه */
            var concept = (lesson.concepts || [])[q.back || 0] || (lesson.concepts || [])[0];
            var card = (lesson.cards || [])[q.back || 0];
            msg.innerHTML = "🩹 حلقة إصلاح: نرجع للمفهوم نفسه بأسلوب ثانٍ، ثم سؤال مشابه، وبعدها تكمل البوابة.";
            var repair = wrap.querySelector("#stRepair");
            if (concept) {
              repair.innerHTML = '<div class="study-card analogy"><b>💡 ' + esc(concept.title) + " بتشبيه ثانٍ</b><p>" +
                esc(concept.analogy2 || concept.explain || "") + "</p><p>" + esc(concept.explain || "") + "</p>" +
                (card ? "<p><b>تذكّر:</b> " + esc(card[1]) + "</p>" : "") + '</div><div id="stRepairSim"></div>';
              var simBox = repair.querySelector("#stRepairSim");
              if (concept.similar) {
                simBox.innerHTML = guidedHTML(lesson, concept, "similar");
                var item = concept.similar;
                simBox.querySelectorAll("[data-ans]").forEach(function (sb) {
                  sb.onclick = function () {
                    var smsg = simBox.querySelector("[data-msg]");
                    if (+sb.getAttribute("data-ans") === item.answer) {
                      sb.classList.add("okbtn");
                      setConcept(lesson, concept.id, { studied: true, understood: true });
                      smsg.innerHTML = "💡 ممتاز! أصلحت الفكرة وفهمتها. الآن أعد سؤال البوابة في الأعلى 💪";
                    } else {
                      sb.classList.add("badbtn");
                      smsg.innerHTML = "قريب! " + esc(concept.analogy2 || "") + " جرّب ثانية 💪";
                    }
                  };
                });
              }
            } else {
              msg.innerHTML += " تذكّر: <b>" + esc(card ? card[1] : lesson.rule) + "</b>";
            }
          }
        };
      });
    }
    var again = wrap.querySelector("#stAgain"); if (again) again.onclick = function () { openLesson(lesson, 0, { retry: true }); };
  }
  function openStudy() {
    markFocus(); closePanel();
    var sum = summary(), p = progress();
    var wrap = document.createElement("div");
    wrap.id = "studyPanel";
    var cards = LESSONS.map(function (l) {
      var st = p[l.id] || {}, cc = conceptCounts(l);
      return '<button type="button" class="study-lesson' + (st.done ? " done" : "") + '" data-lesson="' + esc(l.id) + '">' +
        '<img src="../' + esc(l.image) + '" alt="" loading="lazy"><span><b>' + esc(l.chapter) + "</b><small>" +
        esc(l.title) + "</small><small>" + countsLine(cc) + "</small><small>" +
        (st.done ? "🏅 وسام المذاكرة محقق — حلّ الأسئلة المرتبة" : st.step ? "أكمل من حيث وقفت ←" : "ابدأ الرحلة ←") +
        "</small></span></button>";
    }).join("");
    wrap.innerHTML = '<div class="study-box" role="dialog" aria-modal="true" aria-label="وضع المذاكرة">' +
      '<div class="study-head"><b>📚 ذاكر أولًا — رحلة البطل المعرفية</b><button type="button" id="studyClose" aria-label="إغلاق">✕</button></div>' +
      '<p class="study-sub">ذاكر المفهوم، تدرّب موجهًا بتلميحات، جرّب سؤالًا حقيقيًا من اللعبة، وإن أخطأت تصلحك حلقة الإصلاح. أنجزت <b>' +
      ar(sum.done) + " من " + ar(sum.total) + "</b> رحلات.</p>" +
      '<div class="study-card pocket"><b>🏆 أتقنت فعلًا: ' + ar(sum.mastered) + " من " + ar(sum.totalConcepts) + " مفاهيم</b>" +
      "<p>الإتقان الحقيقي لا يأتي من التدريب الموجّه وحده: يحتاج سؤالين حقيقيين مختلفين بلا تلميح، أحدهما في جلسة ثانية. قيد التثبيت الآن: <b>" + ar(sum.fixing) + "</b>" +
      (sum.repair ? "، ويحتاج تثبيتًا: <b>" + ar(sum.repair) + "</b>" : "") + ".</p>" +
      '<div class="study-row"><button type="button" class="study-btn" id="stWeakest">🎯 درّبني على أضعف مفهوم</button></div></div>' +
      '<div class="study-lessons">' + cards + "</div></div>";
    document.body.appendChild(wrap);
    document.body.style.overflow = "hidden";
    wrap.addEventListener("click", function (e) { if (e.target === wrap) closePanel(); });
    wrap.querySelector("#studyClose").onclick = closePanel;
    var wk = wrap.querySelector("#stWeakest");
    if (wk) wk.onclick = function () { if (window.MasteryBatal) window.MasteryBatal.openWeakest(); };
    wrap.querySelectorAll("[data-lesson]").forEach(function (b) {
      b.onclick = function () {
        var lesson = LESSONS.filter(function (l) { return l.id === b.getAttribute("data-lesson"); })[0];
        var st = lessonState(lesson.id);
        openLesson(lesson, st.done ? 5 : Math.min(st.step || 0, 5));
      };
    });
  }

  /* ---------- فهّمني أكثر: من بطاقة الحل رجوعًا للدرس ---------- */
  function currentPageGuess() {
    var text = (document.body && document.body.innerText || document.body.textContent || "").slice(0, 4000);
    var m = text.match(/صفحة\s*([٠-٩0-9]{1,3})/);
    if (!m) return null;
    var digits = m[1].replace(/[٠-٩]/g, function (d) { return ARD.indexOf(d); });
    return +digits || null;
  }
  function openExplainMore() {
    var page = currentPageGuess();
    var lesson = null;
    if (page) lesson = LESSONS.filter(function (l) { return page >= l.from && page <= l.to; })[0] ||
      LESSONS.slice().sort(function (x, y) {
        return Math.min(Math.abs(page - x.from), Math.abs(page - x.to)) -
               Math.min(Math.abs(page - y.from), Math.abs(page - y.to));
      })[0];
    if (!lesson) return openStudy();
    markFocus(); closePanel();
    var wrap = document.createElement("div");
    wrap.id = "studyPanel";
    var concept = (lesson.concepts || []).filter(function (c) { return (c.pages || []).indexOf(page) >= 0; })[0];
    var h = '<div class="study-box" role="dialog" aria-modal="true" aria-label="فهمني أكثر">' +
      '<div class="study-head"><b>🧠 فهّمني أكثر — ' + esc(lesson.chapter) + '</b><button type="button" id="studyClose" aria-label="إغلاق">✕</button></div>' +
      '<p class="study-sub">أنت في صفحة ' + ar(page) + ". هذي الفكرة اللي وراء أسئلتها، وبعدها ارجع وحلّ بنفسك.</p>" +
      '<div class="study-card analogy"><b>💡 الفكرة في صورة</b><p>' + esc(lesson.analogy) + "</p></div>" +
      '<div class="study-card rule"><b>📌 القاعدة في سطر</b><p>' + esc(lesson.rule) + "</p></div>";
    if (concept) {
      h += '<div class="study-card concept"><b>🎯 مفهوم هذه الصفحة: ' + esc(concept.title) + "</b><p>" + esc(concept.explain || "") +
        "</p><p><b>بتشبيه ثانٍ:</b> " + esc(concept.analogy2 || "") + "</p></div>";
    }
    (lesson.examples || []).slice(0, 2).forEach(function (ex) {
      h += '<div class="study-card"><b>✏️ مثال ' + esc(ex.level || "") + "</b><p>" + esc(ex.q || "") + "</p>" + stepsHTML(ex.steps) +
        (ex.answer ? '<p class="study-answer">✅ الإجابة: <b>' + esc(ex.answer) + "</b></p>" : "") +
        (ex.check ? '<p class="study-cap">نتحقق: ' + esc(ex.check) + "</p>" : "") + "</div>";
    });
    if (lesson.errorClinic && lesson.errorClinic.length) {
      h += '<div class="study-card mistake"><b>🩺 انتبه لهذه الأخطاء</b>' + lesson.errorClinic.map(function (e) {
        return "<p><b>الغلطة:</b> " + esc(e.error) + "<br><b>اكتشفها:</b> " + esc(e.detect) + "</p>";
      }).join("") + "</div>";
    }
    if (lesson.pocket) h += '<div class="study-card pocket"><b>🃏 بطاقة جيبك</b><p>' + esc([].concat(lesson.pocket).join(" ")) + "</p></div>";
    h += '<div class="study-row"><button type="button" class="study-btn big" id="stBackSolve">رجوع للحل 🎮</button>' +
      '<button type="button" class="study-btn ghost" id="stFullLesson">📚 درس المذاكرة كاملًا</button></div></div>';
    wrap.innerHTML = h;
    document.body.appendChild(wrap);
    document.body.style.overflow = "hidden";
    wrap.addEventListener("click", function (e) { if (e.target === wrap) closePanel(); });
    wrap.querySelector("#studyClose").onclick = closePanel;
    wrap.querySelector("#stBackSolve").onclick = closePanel;
    wrap.querySelector("#stFullLesson").onclick = function () { openLesson(lesson, 2); };
  }

  /* ---------- الأنماط وأزرار الدخول ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#studyFab{background:#b45309;color:#fff;border:none}" +
    "#explainFab{background:#fff;color:#17304f;border:2px solid #b45309}" +
    ":focus-visible{outline:3px solid #b45309!important;outline-offset:2px}" +
    "@media print{#batalDock,#studyFab,#explainFab{display:none!important}}" +
    "#studyPanel{position:fixed;inset:0;z-index:9999;background:rgba(20,30,50,.45);overflow:auto;padding:14px}" +
    ".study-box{font-family:'Thmanyah Sans','Readex Pro',sans-serif;max-width:640px;margin:10px auto;background:#fffdf7;color:#17304f;border:2px solid #eadfc6;border-radius:20px;padding:18px}" +
    ".study-head{display:flex;justify-content:space-between;align-items:center;font-size:20px;margin-bottom:8px}.study-head b{font-family:'Thmanyah Display','Thmanyah Sans',sans-serif;font-weight:900}" +
    "#studyClose{background:#f3ead2;border:none;border-radius:12px;width:48px;height:48px;min-width:48px;font-size:17px;cursor:pointer;flex:none}" +
    ".study-sub{line-height:1.9;font-size:16px}.study-hook{font-size:18px;line-height:2}.study-progress-line{text-align:center;font-weight:700}" +
    ".study-hero{width:100%;border-radius:16px;display:block;aspect-ratio:16/9;object-fit:cover;background:#f3ead2}" +
    ".study-box h3{font-family:'Thmanyah Display','Thmanyah Sans',sans-serif;font-size:24px;margin:12px 0 6px}" +
    ".study-dots{display:flex;gap:8px;justify-content:center;margin:6px 0 2px}.study-dots span{width:34px;height:34px;border-radius:50%;background:#f3ead2;display:flex;align-items:center;justify-content:center;font-weight:800}" +
    ".study-dots span.on{background:" + ACCENT + ";color:#fff}.study-dots span.done{background:#15803d;color:#fff}" +
    ".study-stage{text-align:center;margin:2px 0 10px;color:#7a6a45;font-weight:700}" +
    ".study-card{border:2px solid #eee2c8;border-radius:16px;padding:14px;margin:10px 0;background:#fff;line-height:1.95}" +
    ".study-card.rule{background:#eef4ff;border-color:#c7dbff}.study-card.mistake{background:#fff1f2;border-color:#fecdd3}.study-card.analogy{background:#fff7dd}.study-card.pocket{background:#eef8f0;border-color:#15803d}.study-card.concept{border-color:#d9c8ff}" +
    ".study-list{padding-inline-start:22px;line-height:2;margin:6px 0}.study-steps{padding-inline-start:22px;line-height:2}.study-why{color:#5b6b82}.study-answer{font-size:17px}" +
    ".study-concept-head{display:flex;justify-content:space-between;align-items:center;gap:8px}.study-tag{background:#f3ead2;border-radius:999px;padding:3px 10px;font-size:13px;font-weight:800;flex:none}.study-tag.studied{background:#fef3c7}.study-tag.understood{background:#dbeafe}.study-tag.mastered{background:#15803d;color:#fff}" +
    ".study-play{border:2px dashed " + ACCENT + ";border-radius:16px;padding:14px;margin:10px 0;background:#fff}" +
    ".study-bars{display:flex;align-items:flex-end;gap:4px;height:90px;margin:12px 0}.study-bars i{flex:1;background:#e5e7eb;border-radius:6px 6px 0 0}.study-bars i.on{background:" + ACCENT + "}" +
    ".study-frac{display:flex;gap:4px;margin:14px 0}.study-frac i{flex:1;height:54px;background:#e5e7eb;border-radius:10px}.study-frac i.on{background:#b45309}" +
    "input[type=range]{width:100%;height:36px;accent-color:" + ACCENT + "}" +
    ".study-val{font-size:17px;line-height:1.9}.study-cap{color:#5b6b82;line-height:1.9}" +
    ".study-ladder{display:flex;flex-direction:column;gap:6px;margin:10px 0}.study-rung{background:#f3ead2;border-radius:12px;padding:10px 14px;font-weight:700}.study-rung.on{background:" + ACCENT + ";color:#fff}" +
    ".study-stepcard{background:#eef8f0;border:2px solid #bfe3c8;border-radius:14px;padding:12px;margin:8px 0;line-height:1.9}.study-stepcard b{background:#15803d;color:#fff;border-radius:50%;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;margin-inline-end:6px}" +
    ".study-chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.study-chip{border:2px solid #eadfc6;background:#fff;border-radius:999px;padding:10px 14px;font-weight:700;cursor:pointer;font-family:inherit;font-size:15px}.study-chip.sel{border-color:" + ACCENT + ";background:#eef4ff}.study-chip.ok{background:#eef8f0;border-color:#15803d}" +
    ".study-flips{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:10px 0}" +
    ".study-flip{border:2px solid #eadfc6;background:#fff;border-radius:16px;padding:16px;min-height:110px;cursor:pointer;font-family:inherit;font-size:16px;line-height:1.9;text-align:start}.study-flip.flipped{background:#eef8f0;border-color:#15803d}.study-flip .fa{display:block;margin-top:8px}" +
    ".study-opts{display:grid;gap:8px;margin-top:10px}.study-opt{border:2px solid #eadfc6;background:#fff;border-radius:14px;padding:13px;font-weight:700;cursor:pointer;font-family:inherit;font-size:16px;text-align:start}" +
    ".study-opt.okbtn,.study-btn.okbtn{background:#15803d!important;color:#fff!important}.study-opt.badbtn{background:#fff1f2;border-color:#f43f5e}" +
    ".study-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}.study-row.center{justify-content:center}" +
    ".study-btn{background:" + ACCENT + ";color:#fff;border:none;border-radius:12px;min-height:48px;padding:11px 16px;font-weight:800;font-size:15px;cursor:pointer;font-family:inherit}" +
    ".study-btn.big{font-size:18px;padding:14px 22px}.study-btn.ghost{background:#f3ead2;color:#17304f}.study-btn.small{padding:8px 12px;font-size:14px}" +
    ".study-lessons{display:grid;gap:12px}.study-lesson{display:flex;gap:12px;align-items:center;text-align:start;border:2px solid #eee2c8;background:#fff;border-radius:18px;padding:10px;cursor:pointer;font-family:inherit;color:#17304f}" +
    ".study-lesson img{width:110px;height:70px;object-fit:cover;border-radius:12px;background:#f3ead2;flex:none}" +
    ".study-lesson span{display:flex;flex-direction:column;gap:2px}.study-lesson b{font-size:18px}.study-lesson small{color:#5b6b82;line-height:1.7}.study-lesson.done{border-color:#15803d;background:#f4fbf5}" +
    ".study-celebrate{text-align:center;padding:18px 6px}.study-medal{font-size:74px}.study-celebrate p{line-height:2;font-size:17px}" +
    "@media(max-width:480px){.study-lesson img{width:84px;height:58px}#batalDock>*{font-size:14px;padding:8px 10px}}";
  document.head.appendChild(css);
  var fab = document.createElement("button");
  fab.id = "studyFab"; fab.type = "button"; fab.textContent = "📚 ذاكر أولًا";
  fab.onclick = openStudy;
  var dock = document.getElementById("batalDock");
  if (!dock) { dock = document.createElement("nav"); dock.id = "batalDock"; dock.setAttribute("aria-label", "أدوات البطل"); document.body.appendChild(dock); }
  dock.insertBefore(fab, dock.children[1] || null);
  var efab = document.createElement("button");
  efab.id = "explainFab"; efab.type = "button"; efab.textContent = "🧠 فهّمني أكثر";
  efab.onclick = openExplainMore;
  dock.insertBefore(efab, dock.children[2] || null);
  /* رابط عميق من ورقة الامتحان: ?study=1 أو ?study=<lessonId> أو ?study=page:<رقم> */
  try {
    var studyParam = new URLSearchParams(location.search).get("study");
    if (studyParam) {
      setTimeout(function () {
        if (studyParam === "1") return openStudy();
        var byId = LESSONS.filter(function (l) { return l.id === studyParam; })[0];
        if (byId) return openLesson(byId, 0);
        var pm = studyParam.match(/^page:(.+)$/);
        if (pm) {
          var pg = +pm[1].replace(/[٠-٩]/g, function (d) { return ARD.indexOf(d); });
          var byPage = LESSONS.filter(function (l) { return pg >= l.from && pg <= l.to; })[0];
          if (byPage) return openLesson(byPage, 0);
        }
        openStudy();
      }, 350);
    }
  } catch (e) {}
  window.StudyBatal = { open: openStudy, explainMore: openExplainMore,
    openLesson: function (id) { var l = LESSONS.filter(function (x) { return x.id === id; })[0]; if (l) openLesson(l, 0); },
    openConcept: function (id, cid) {
      var l = LESSONS.filter(function (x) { return x.id === id; })[0];
      if (!l) return;
      openLesson(l, 2);
      setTimeout(function () {
        var el = document.getElementById("concept-" + cid);
        if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.style.outline = "3px solid #b45309"; }
      }, 60);
    },
    summary: summary, lessons: LESSONS };
})();
