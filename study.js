/* 📚 رحلة البطل المعرفية — وضع المذاكرة قبل الحل
   وحدة مشتركة للألعاب الثلاث: درس مبهر لكل فصل/عالم ثم بوابة إتقان تفتح الأسئلة.
   تقرأ COACH_CFG وSTUDY_LESSONS (study-data.js)، ولا تعدّل تقدم اللعبة. */
(function () {
  "use strict";
  var CFG = window.COACH_CFG || {};
  var GAME = CFG.game || "math";
  var TITLE = CFG.title || "اللعبة";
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
  function lessonState(id) { var p = progress(); return p[id] || { step: 0, gate: 0, done: false, badge: false }; }
  function setLessonState(id, st) { var p = progress(); p[id] = st; saveProgress(p); }
  function summary() {
    var p = progress(), done = 0;
    LESSONS.forEach(function (l) { if (p[l.id] && p[l.id].done) done++; });
    return { done: done, total: LESSONS.length, pct: LESSONS.length ? Math.round(done / LESSONS.length * 100) : 0 };
  }

  /* ---------- التنقل لأسئلة الفصل ---------- */
  function closePanel() { var p = document.getElementById("studyPanel"); if (p) p.remove(); document.body.style.overflow = ""; }
  function goQuestions(lesson) {
    closePanel();
    try {
      if (GAME === "science" && typeof viewWorld === "function") return viewWorld(lesson.from);
      if (typeof renderPage === "function") return renderPage(lesson.from);
      if (typeof openWorld === "function") return openWorld(lesson.from);
    } catch (e) {}
    window.scrollTo(0, 0);
  }

  /* ---------- الرسم التفاعلي ---------- */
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
        if (idx < steps.length - 1) { idx++; amount *= factor; }
        else { idx = 0; amount = 1; }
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
          if (chip.classList.contains("ok")) return;
          if (selected === chip) return;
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

  /* ---------- شاشات الرحلة ---------- */
  var STAGES = ["الخطاف", "الفكرة في صورة", "بطاقات المفهوم", "استرجاع نشط", "بوابة الإتقان"];
  function stageDots(step) {
    return '<div class="study-dots">' + STAGES.map(function (s, i) {
      return '<span class="' + (i < step ? "done" : i === step ? "on" : "") + '" title="' + esc(s) + '">' + (i < step ? "✓" : ar(i + 1)) + "</span>";
    }).join("") + "</div><p class=\"study-stage\">" + esc(STAGES[step] || "") + "</p>";
  }
  function lessonHTML(lesson, step, extra) {
    var st = lessonState(lesson.id);
    var h = '<div class="study-head"><b>📚 رحلة البطل المعرفية — ' + esc(lesson.chapter) + '</b>' +
      '<button type="button" id="studyClose" aria-label="إغلاق">✕</button></div>' + stageDots(step);
    if (step === 0) {
      h += '<img class="study-hero" src="../' + esc(lesson.image) + '" alt="صورة ' + esc(lesson.chapter) + '" loading="lazy">' +
        "<h3>" + esc(lesson.title) + "</h3><p class=\"study-hook\">" + esc(lesson.hook) + "</p>" +
        '<div class="study-row"><button type="button" class="study-btn big" data-next="1">ابدأ الرحلة 🚀</button></div>';
    } else if (step === 1) {
      h += '<div class="study-card analogy"><b>💡 الفكرة في صورة</b><p>' + esc(lesson.analogy) + "</p></div>" +
        interactiveHTML(lesson.interactive) +
        '<div class="study-row"><button type="button" class="study-btn ghost" data-next="0">رجوع</button>' +
        '<button type="button" class="study-btn big" data-next="2">فهمتها! التالي ←</button></div>';
    } else if (step === 2) {
      h += '<div class="study-card rule"><b>📌 القاعدة في سطر</b><p>' + esc(lesson.rule) + "</p></div>" +
        '<div class="study-card"><b>✏️ مثال محلول خطوة خطوة</b><ol>' +
        (lesson.example || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></div>" +
        '<div class="study-card mistake"><b>⚠️ غلطة شائعة</b><p>' + esc(lesson.mistake) + "</p></div>" +
        '<div class="study-row"><button type="button" class="study-btn ghost" data-next="1">رجوع</button>' +
        '<button type="button" class="study-btn big" data-next="3">التالي: استرجاع نشط 🧠</button></div>';
    } else if (step === 3) {
      h += '<p class="study-sub">انقر كل بطاقة لتقلبها وتتحقق من جوابك، ثم اشرح بلسانك:</p><div class="study-flips">' +
        (lesson.cards || []).map(function (c, i) {
          return '<button type="button" class="study-flip" data-flip="' + i + '"><span class="fq">❓ ' + esc(c[0]) + '</span><span class="fa" hidden>✅ ' + esc(c[1]) + "</span></button>";
        }).join("") + "</div>";
      if (lesson.explain) {
        h += '<div class="study-card"><b>🗣️ اشرح بلسانك — أكمل الجملة</b><p>' + esc(lesson.explain.sentence) + '</p><div class="study-row" id="stExplain">' +
          lesson.explain.options.map(function (o, i) { return '<button type="button" class="study-btn ghost" data-exp="' + i + '">' + esc(o) + "</button>"; }).join("") +
          '</div><p class="study-val" id="stExplainMsg"></p></div>';
      }
      h += '<div class="study-row"><button type="button" class="study-btn ghost" data-next="2">رجوع</button>' +
        '<button type="button" class="study-btn big" data-next="4">إلى بوابة الإتقان 🏆</button></div>';
    } else if (step === 4) {
      var gi = extra && extra.gateIndex || 0;
      if (st.done && !(extra && extra.retry)) {
        h += '<div class="study-celebrate"><div class="study-medal">🏅</div><h3>وسام مذاكرة ' + esc(lesson.chapter) + " في جيبك!</h3>" +
          "<p>ذاكرت واجتزت بوابة الإتقان. الآن حلّ أسئلة الفصل وأنت واثق 💪</p>" +
          '<div class="study-row center"><button type="button" class="study-btn big" id="stGoQuestions">حلّ أسئلة الفصل الآن 🎮</button>' +
          '<button type="button" class="study-btn ghost" id="stAgain">أعد الرحلة</button></div></div>';
      } else {
        var q = (lesson.gate || [])[gi];
        if (!q) { h += "<p>لا أسئلة بوابة.</p>"; }
        else {
          h += '<p class="study-sub">سؤال البوابة ' + ar(gi + 1) + " من " + ar(lesson.gate.length) + " — أجب صح لتفتح أسئلة الفصل 🔓</p>" +
            '<div class="study-card gate"><b>' + esc(q.q) + '</b><div class="study-opts" id="stGate">' +
            q.options.map(function (o, i) { return '<button type="button" class="study-opt" data-gate="' + i + '">' + esc(o) + "</button>"; }).join("") +
            '</div><p class="study-val" id="stGateMsg"></p></div>';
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
    wrap.innerHTML = '<div class="study-box" role="dialog" aria-label="وضع المذاكرة">' + lessonHTML(lesson, step, extra) + "</div>";
    document.body.appendChild(wrap);
    document.body.style.overflow = "hidden";
    wrap.addEventListener("click", function (e) { if (e.target === wrap) closePanel(); });
    var close = wrap.querySelector("#studyClose"); if (close) close.onclick = closePanel;
    wrap.querySelectorAll("[data-next]").forEach(function (b) {
      b.onclick = function () { openLesson(lesson, +b.getAttribute("data-next")); };
    });
    if (step === 1) bindInteractive(lesson.interactive, wrap);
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
              setTimeout(function () { openLesson(lesson, 4, { gateIndex: gi + 1, retry: true }); }, 700);
            } else {
              var s2 = lessonState(lesson.id); s2.done = true; s2.badge = true; s2.step = 4; setLessonState(lesson.id, s2);
              try { navigator.vibrate && navigator.vibrate([80, 40, 80]); } catch (e) {}
              openLesson(lesson, 4);
            }
          } else {
            var back = (lesson.cards || [])[q.back || 0];
            msg.innerHTML = "مو مشكلة! تذكّر: <b>" + esc(back ? back[1] : lesson.rule) + "</b> — جرّب ثانية 💪";
            b.classList.add("badbtn");
          }
        };
      });
    }
    var go = wrap.querySelector("#stGoQuestions"); if (go) go.onclick = function () { goQuestions(lesson); };
    var again = wrap.querySelector("#stAgain"); if (again) again.onclick = function () { openLesson(lesson, 0, { retry: true }); };
  }
  function openStudy() {
    closePanel();
    var sum = summary(), p = progress();
    var wrap = document.createElement("div");
    wrap.id = "studyPanel";
    var cards = LESSONS.map(function (l) {
      var st = p[l.id] || {};
      return '<button type="button" class="study-lesson' + (st.done ? " done" : "") + '" data-lesson="' + esc(l.id) + '">' +
        '<img src="../' + esc(l.image) + '" alt="" loading="lazy"><span><b>' + esc(l.chapter) + "</b><small>" +
        esc(l.title) + "</small><small>" + (st.done ? "🏅 وسام المذاكرة محقق" : st.step ? "أكمل من حيث وقفت ←" : "ابدأ الرحلة ←") +
        "</small></span></button>";
    }).join("");
    wrap.innerHTML = '<div class="study-box" role="dialog" aria-label="وضع المذاكرة">' +
      '<div class="study-head"><b>📚 ذاكر أولًا — رحلة البطل المعرفية</b><button type="button" id="studyClose" aria-label="إغلاق">✕</button></div>' +
      '<p class="study-sub">ذاكر الفصل بقصة وصورة وتجربة بيدك، اجتز بوابة الإتقان، ثم حلّ أسئلته وأنت واثق. أنجزت <b>' +
      ar(sum.done) + " من " + ar(sum.total) + "</b> رحلات (" + ar(sum.pct) + "٪).</p>" +
      '<div class="study-lessons">' + cards + "</div></div>";
    document.body.appendChild(wrap);
    document.body.style.overflow = "hidden";
    wrap.addEventListener("click", function (e) { if (e.target === wrap) closePanel(); });
    wrap.querySelector("#studyClose").onclick = closePanel;
    wrap.querySelectorAll("[data-lesson]").forEach(function (b) {
      b.onclick = function () {
        var lesson = LESSONS.filter(function (l) { return l.id === b.getAttribute("data-lesson"); })[0];
        var st = lessonState(lesson.id);
        openLesson(lesson, st.done ? 4 : Math.min(st.step || 0, 4));
      };
    });
  }

  /* ---------- الأنماط وزر الدخول ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#studyFab{font-family:'Readex Pro','Thmanyah Sans',sans-serif;position:fixed;inset-inline-start:12px;bottom:142px;z-index:9998;background:#f59e0b;color:#fff;border:none;border-radius:999px;padding:12px 18px;font-size:17px;font-weight:800;cursor:pointer}" +
    "#studyPanel{position:fixed;inset:0;z-index:9999;background:rgba(20,30,50,.45);overflow:auto;padding:14px}" +
    ".study-box{font-family:'Thmanyah Sans','Readex Pro',sans-serif;max-width:640px;margin:10px auto;background:#fffdf7;color:#17304f;border:2px solid #eadfc6;border-radius:20px;padding:18px}" +
    ".study-head{display:flex;justify-content:space-between;align-items:center;font-size:20px;margin-bottom:8px}.study-head b{font-family:'Thmanyah Display','Thmanyah Sans',sans-serif;font-weight:900}" +
    "#studyClose{background:#f3ead2;border:none;border-radius:10px;width:38px;height:38px;font-size:17px;cursor:pointer;flex:none}" +
    ".study-sub{line-height:1.9;font-size:16px}.study-hook{font-size:18px;line-height:2}" +
    ".study-hero{width:100%;border-radius:16px;display:block;aspect-ratio:16/9;object-fit:cover;background:#f3ead2}" +
    ".study-box h3{font-family:'Thmanyah Display','Thmanyah Sans',sans-serif;font-size:24px;margin:12px 0 6px}" +
    ".study-dots{display:flex;gap:8px;justify-content:center;margin:6px 0 2px}.study-dots span{width:34px;height:34px;border-radius:50%;background:#f3ead2;display:flex;align-items:center;justify-content:center;font-weight:800}" +
    ".study-dots span.on{background:" + ACCENT + ";color:#fff}.study-dots span.done{background:#22c55e;color:#fff}" +
    ".study-stage{text-align:center;margin:2px 0 10px;color:#7a6a45;font-weight:700}" +
    ".study-card{border:2px solid #eee2c8;border-radius:16px;padding:14px;margin:10px 0;background:#fff;line-height:1.95}" +
    ".study-card.rule{background:#eef4ff;border-color:#c7dbff}.study-card.mistake{background:#fff1f2;border-color:#fecdd3}.study-card.analogy{background:#fff7dd}" +
    ".study-card ol{padding-inline-start:22px;line-height:2}" +
    ".study-play{border:2px dashed " + ACCENT + ";border-radius:16px;padding:14px;margin:10px 0;background:#fff}" +
    ".study-bars{display:flex;align-items:flex-end;gap:4px;height:90px;margin:12px 0}.study-bars i{flex:1;background:#e5e7eb;border-radius:6px 6px 0 0}.study-bars i.on{background:" + ACCENT + "}" +
    ".study-frac{display:flex;gap:4px;margin:14px 0}.study-frac i{flex:1;height:54px;background:#e5e7eb;border-radius:10px}.study-frac i.on{background:#f59e0b}" +
    "input[type=range]{width:100%;height:36px;accent-color:" + ACCENT + "}" +
    ".study-val{font-size:17px;line-height:1.9}.study-cap{color:#5b6b82;line-height:1.9}" +
    ".study-ladder{display:flex;flex-direction:column;gap:6px;margin:10px 0}.study-rung{background:#f3ead2;border-radius:12px;padding:10px 14px;font-weight:700}.study-rung.on{background:" + ACCENT + ";color:#fff}" +
    ".study-stepcard{background:#eef8f0;border:2px solid #bfe3c8;border-radius:14px;padding:12px;margin:8px 0;line-height:1.9}.study-stepcard b{background:#22c55e;color:#fff;border-radius:50%;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;margin-inline-end:6px}" +
    ".study-chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.study-chip{border:2px solid #eadfc6;background:#fff;border-radius:999px;padding:10px 14px;font-weight:700;cursor:pointer;font-family:inherit;font-size:15px}.study-chip.sel{border-color:" + ACCENT + ";background:#eef4ff}.study-chip.ok{background:#eef8f0;border-color:#22c55e}" +
    ".study-flips{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:10px 0}" +
    ".study-flip{border:2px solid #eadfc6;background:#fff;border-radius:16px;padding:16px;min-height:110px;cursor:pointer;font-family:inherit;font-size:16px;line-height:1.9;text-align:start}.study-flip.flipped{background:#eef8f0;border-color:#22c55e}.study-flip .fa{display:block;margin-top:8px}" +
    ".study-opts{display:grid;gap:8px;margin-top:10px}.study-opt{border:2px solid #eadfc6;background:#fff;border-radius:14px;padding:13px;font-weight:700;cursor:pointer;font-family:inherit;font-size:16px;text-align:start}" +
    ".study-opt.okbtn,.study-btn.okbtn{background:#22c55e!important;color:#fff!important}.study-opt.badbtn{background:#fff1f2;border-color:#f43f5e}" +
    ".study-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}.study-row.center{justify-content:center}" +
    ".study-btn{background:" + ACCENT + ";color:#fff;border:none;border-radius:12px;padding:11px 16px;font-weight:800;font-size:15px;cursor:pointer;font-family:inherit}" +
    ".study-btn.big{font-size:18px;padding:14px 22px}.study-btn.ghost{background:#f3ead2;color:#17304f}.study-btn.small{padding:8px 12px;font-size:14px}" +
    ".study-lessons{display:grid;gap:12px}.study-lesson{display:flex;gap:12px;align-items:center;text-align:start;border:2px solid #eee2c8;background:#fff;border-radius:18px;padding:10px;cursor:pointer;font-family:inherit;color:#17304f}" +
    ".study-lesson img{width:110px;height:70px;object-fit:cover;border-radius:12px;background:#f3ead2;flex:none}" +
    ".study-lesson span{display:flex;flex-direction:column;gap:2px}.study-lesson b{font-size:18px}.study-lesson small{color:#5b6b82;line-height:1.7}.study-lesson.done{border-color:#22c55e;background:#f4fbf5}" +
    ".study-celebrate{text-align:center;padding:18px 6px}.study-medal{font-size:74px}.study-celebrate p{line-height:2;font-size:17px}" +
    "@media(max-width:480px){.study-lesson img{width:84px;height:58px}#studyFab{bottom:140px;font-size:15px;padding:10px 14px}}";
  document.head.appendChild(css);
  var fab = document.createElement("button");
  fab.id = "studyFab"; fab.type = "button"; fab.textContent = "📚 ذاكر أولًا";
  fab.onclick = openStudy;
  document.body.appendChild(fab);
  window.StudyBatal = { open: openStudy, openLesson: function (id) { var l = LESSONS.filter(function (x) { return x.id === id; })[0]; if (l) openLesson(l, 0); }, summary: summary, lessons: LESSONS };
})();
