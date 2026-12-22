/* ورقة الامتحان الكاملة: أسئلة مع الإجابات والشرح الممل، أسئلة بدون إجابات، ملخص شامل للكتاب */
(function(){
"use strict";
var SUBJ=document.body.dataset.subject;
var CFG={
 math:{name:"الرياضيات",game:"مغامرة الأرقام",href:"../math/",acc:"#2563eb",title:"ورقـــة امتحـــان الرياضيـــات"},
 lughati:{name:"لغتي الجميلة",game:"مملكة لغتي",href:"../lughati/",acc:"#7c3aed",title:"ورقـــة امتحـــان لغتـــي"},
 science:{name:"العلوم",game:"مختبر البطل",href:"../science/",acc:"#059669",title:"ورقـــة امتحـــان العلـــوم"}
}[SUBJ];
document.documentElement.style.setProperty("--acc",CFG.acc);
document.documentElement.style.setProperty("--accSoft",CFG.acc+"1a");
var ARD="٠١٢٣٤٥٦٧٨٩";
function ar(n){return String(n).replace(/[0-9]/g,function(d){return ARD[+d];});}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function strip(h){var d=document.createElement("div");d.innerHTML=h||"";return d.textContent||"";}
var app=document.getElementById("app");
var manifest=null, cache={}, mode="solved", curChapter=null, marks={};
try{marks=JSON.parse(localStorage.getItem("exam-marks-"+SUBJ)||"{}");}catch(e){marks={};}

function fetchJSON(u){if(cache[u])return Promise.resolve(cache[u]);
 return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.json();}).then(function(j){cache[u]=j;return j;});}

function headHTML(){
 return '<div class="topbar no-print"><a class="btn" href="../">🏠 ألعاب البطل</a>'+
 '<a class="btn" href="'+CFG.href+'">🎮 العب '+CFG.game+'</a>'+
 '<a class="btn" href="'+CFG.href+'">📚 ذاكر أولًا</a></div>'+
 '<div class="paper"><div class="exam-head"><div class="kingdom">المملكة العربية السعودية — وزارة التعليم</div>'+
 '<h1>🧾 '+CFG.title+'</h1><div class="exam-meta"><span>المادة: '+CFG.name+'</span><span>الصف: السادس الابتدائي</span>'+
 '<span>الفصل الدراسي الأول</span><span>اسم الطالب: <span class="fill"></span></span><span>الدرجة: <span class="fill" style="min-width:70px"></span></span></div>'+
 '<img class="hero-img" src="img/hero-'+SUBJ+'.webp" alt="وسيلة شرح بصرية للمادة">'+
 '<div class="instructions"><b>تعليمات الورقة:</b> ذاكر أولًا من «رحلة البطل المعرفية»، ثم حلّ في قسم «بدون إجابات» كما في الاختبار الحقيقي، وبعدها راجع نفسك في قسم «مع الإجابات والشرح الممل جدًا». الملخص الشامل للكتاب في القسم الثالث.</div>'+
 '<div id="grades"></div></div>'+
 '<div class="tabs no-print" role="tablist">'+
 '<button class="tab" data-mode="solved">✅ الأسئلة مع الإجابات والشرح الممل جدًا</button>'+
 '<button class="tab" data-mode="blank">📝 الأسئلة بدون إجابات</button>'+
 '<button class="tab" data-mode="summary">📖 ملخص شامل للكتاب</button></div>'+
 '<div id="body"><div class="loading">جارٍ تجهيز الورقة…</div></div></div>';
}

function chapterChips(active){
 var m=manifest[SUBJ],h='<div class="chips no-print">';
 m.chapters.forEach(function(c){h+='<button class="chip'+(active===c.n?" on":"")+'" data-ch="'+c.n+'">'+(c.emoji||"")+" "+esc(c.title)+" ("+ar(c.count)+")</button>";});
 if(m.central)h+='<button class="chip'+(active==="central"?" on":"")+'" data-ch="central">🏆 الاختبارات المركزية ('+ar(m.central.count)+')</button>';
 return h+"</div>";
}
function toolbarHTML(){
 return '<div class="toolbar no-print"><input type="search" id="q" placeholder="ابحث برقم صفحة الكتاب أو بكلمة من السؤال…">'+
 '<button class="btn" id="searchBtn">🔎 ابحث</button>'+
 '<button class="btn" onclick="window.print()">🖨 اطبع هذا القسم</button></div>';
}

function explainHTML(q,chapterTrap){
 var h='<div class="explain">';
 if(q.idea)h+="<h4>💡 الفكرة</h4><p>"+q.idea.replace(/^<b>الفكرة:<\/b>\s*/,"")+"</p>";
 h+="<h4>🎒 وش أعطانا السؤال؟</h4><p>المعطيات كلها في نص السؤال وشكله أعلاه؛ اقرأها ببطء وحدّد الأعداد والكلمات المفتاحية قبل أن تحسب أو تختار.</p>";
 if(q.want)h+="<h4>🎯 وش يطلب بالضبط؟</h4><p>"+q.want.replace(/^<b>وش المطلوب؟<\/b>\s*/,"")+"</p>";
 if(q.steps&&q.steps.length){h+="<h4>🪜 خطوات الحل بالتفصيل الممل</h4><ol>";
  q.steps.forEach(function(s){h+="<li>"+s+"</li>";});h+="</ol>";}
 if(q.answer)h+='<div class="ans">✅ '+q.answer+"</div>";
 if(q.check)h+="<h4>🔁 التحقق</h4><p>"+q.check.replace(/^<b>نتحقق:<\/b>\s*/,"")+"</p>";
 if(chapterTrap)h+='<div class="trap"><b>⚠️ فخ شائع في هذا الفصل:</b> '+esc(chapterTrap)+"</div>";
 return h+"</div>";
}

function questionHTML(q,i,chapterTrap,blank){
 var id=SUBJ+"-"+q.page+"-"+q.n+"-"+i;
 var h='<article class="q" id="'+id+'"><div class="q-head"><h3>'+esc(q.title||("السؤال "+ar(i+1)))+'</h3>'+
 '<span class="meta">صفحة '+ar(q.page)+(q.lesson?" • "+esc(q.lesson):"")+"</span></div>";
 h+='<div class="question">'+q.question+"</div>";
 (q.figs||[]).forEach(function(f){h+=f;});
 if(!blank){h+=explainHTML(q,chapterTrap);}
 else{
  h+='<div class="lines"><i></i><i></i><i></i></div>';
  h+='<div class="selfmark no-print"><span>صحّح لنفسك:</span>'+
   '<button class="ok'+(marks[id]==="ok"?" on":"")+'" data-mark="ok" data-id="'+id+'">✅ أصبت</button>'+
   '<button class="no'+(marks[id]==="no"?" on":"")+'" data-mark="no" data-id="'+id+'">❌ أخطأت</button>'+
   '<button data-reveal="'+id+'">👁 اكشف الإجابة والشرح</button></div>';
  h+='<div class="hidden-ans" id="ans-'+id+'">'+explainHTML(q,chapterTrap)+"</div>";
 }
 return h+"</article>";
}

function centralHTML(item,i,blank){
 var id="central-"+item.exam_id+"-"+i;
 var h='<article class="q" id="'+id+'"><div class="q-head"><h3>'+esc(item.section)+" — فقرة "+esc(item.qnum)+'</h3>'+
 '<span class="meta">'+esc(item.type)+" • "+esc(item.skill||"")+"</span></div>";
 h+='<div class="question">'+esc(item.question)+"</div>";
 if(item.figure)h+='<p class="note">🖼 الشكل الموصوف في الورقة: '+esc(item.figure)+"</p>";
 if(item.options){h+='<div class="opts">';
  Object.keys(item.options).forEach(function(k){
   h+='<div class="opt'+(!blank&&k===item.answer_letter?" right":"")+'">'+k+" ) "+esc(item.options[k])+"</div>";});
  h+="</div>";}
 var ex='<div class="explain">';
 if(item.idea)ex+="<h4>💡 الفكرة</h4><p>"+esc(item.idea)+"</p>";
 if(item.given)ex+="<h4>🎒 وش أعطانا السؤال؟</h4><p>"+esc(item.given)+"</p>";
 if(item.wanted)ex+="<h4>🎯 وش يطلب بالضبط؟</h4><p>"+esc(item.wanted)+"</p>";
 if(item.rule)ex+="<h4>📌 القاعدة</h4><p>"+esc(item.rule)+"</p>";
 if(item.detailed_steps&&item.detailed_steps.length){ex+="<h4>🪜 خطوات الحل بالتفصيل الممل</h4><ol>";
  item.detailed_steps.forEach(function(s){ex+="<li>"+esc(s)+"</li>";});ex+="</ol>";}
 ex+='<div class="ans">✅ الإجابة: '+(item.answer_letter?"("+esc(item.answer_letter)+") ":"")+esc(item.answer_text)+"</div>";
 if(item.check)ex+="<h4>🔁 التحقق</h4><p>"+esc(item.check)+"</p>";
 if(item.why_others_wrong)ex+="<h4>🚫 ليش الخيارات الثانية غلط؟</h4><p>"+esc(item.why_others_wrong)+"</p>";
 if(item.common_mistake_detailed||item.common_mistake)ex+='<div class="trap"><b>⚠️ الغلطة الشائعة:</b> '+esc(item.common_mistake_detailed||item.common_mistake)+"</div>";
 if(item.similar_example)ex+="<h4>🧪 مثال مشابه محلول</h4><p>"+esc(item.similar_example)+"</p>";
 ex+="</div>";
 if(!blank)h+=ex;
 else{
  h+='<div class="lines"><i></i><i></i><i></i></div>';
  h+='<div class="selfmark no-print"><span>صحّح لنفسك:</span>'+
   '<button class="ok'+(marks[id]==="ok"?" on":"")+'" data-mark="ok" data-id="'+id+'">✅ أصبت</button>'+
   '<button class="no'+(marks[id]==="no"?" on":"")+'" data-mark="no" data-id="'+id+'">❌ أخطأت</button>'+
   '<button data-reveal="'+id+'">👁 اكشف الإجابة والشرح</button></div>';
  h+='<div class="hidden-ans" id="ans-'+id+'">'+ex+"</div>";
 }
 return h+"</article>";
}

function scoreHTML(){
 var ok=0,no=0;Object.keys(marks).forEach(function(k){if(marks[k]==="ok")ok++;else if(marks[k]==="no")no++;});
 var tot=ok+no;
 return '<div class="scorebar no-print"><span>📝 صحّحت لنفسك: '+ar(tot)+" سؤالًا</span><span>✅ أصبت: "+ar(ok)+
 "</span><span>❌ أخطأت: "+ar(no)+"</span><span>🏅 درجتك: "+(tot?ar(Math.round(ok/tot*100))+"٪":"—")+"</span></div>";
}

function trapFor(chapterN){
 var L=(cache["summary"]&&cache["summary"].lessons)||[];
 for(var i=0;i<L.length;i++){var l=L[i];
  if(chapterN>=1&&l.from!=null){var c=manifest[SUBJ].chapters.filter(function(x){return x.n===chapterN;})[0];
   if(c&&l.from<=c.to&&l.to>=c.from&&l.mistake)return l.mistake;}}
 return "";
}

function renderChapter(n){
 curChapter=n;
 var body=document.getElementById("body");
 body.innerHTML=toolbarHTML()+chapterChips(n)+'<div class="loading">جارٍ تحميل أسئلة الفصل…</div>';
 bindCommon();
 var blank=(mode==="blank");
 if(n==="central"){
  fetchJSON(manifest[SUBJ].central.file).then(function(d){
   var h=toolbarHTML()+chapterChips(n);
   h+='<div class="chapter-head"><h2>🏆 الاختبارات المركزية السابقة</h2><p>ستة اختبارات كاملة، كل فقرة بشرحها المفصل جدًا.</p></div>';
   d.exams.forEach(function(ex){
    h+='<div class="chapter-head"><h2>'+esc(ex.title)+'</h2><p>'+ar(ex.count)+' فقرة</p></div>';
    ex.items.forEach(function(it,i){h+=centralHTML(it,i,blank);});
   });
   if(blank)h+=scoreHTML();
   body.innerHTML=h;bindCommon();
  });
  return;
 }
 var c=manifest[SUBJ].chapters.filter(function(x){return x.n===n;})[0];
 Promise.all([fetchJSON(c.file),fetchJSON(manifest[SUBJ].summary).then(function(s){cache["summary"]=s;})])
 .then(function(res){
  var d=res[0],trap=trapFor(n);
  var h=toolbarHTML()+chapterChips(n);
  h+='<div class="chapter-head"><h2>'+(c.emoji||"")+" "+esc(c.title)+'</h2><p>صفحات الكتاب '+ar(c.from)+"–"+ar(c.to)+" • "+ar(d.questions.length)+' سؤالًا'+(c.desc?" • "+esc(c.desc):"")+'</p>'+
   '<div class="chapter-links no-print"><a class="btn" href="'+CFG.href+'">📚 ذاكر هذا الفصل في اللعبة</a>'+
   '<a class="btn" href="'+CFG.href+'">🎮 حلّ أسئلته في اللعبة</a>'+
   '<button class="btn" onclick="window.print()">🖨 اطبع هذا الفصل</button></div></div>';
  d.questions.forEach(function(q,i){h+=questionHTML(q,i,trap,blank);});
  if(blank)h+=scoreHTML();
  body.innerHTML=h;bindCommon();
 });
}

function nightHTML(nd){
 var h='<div class="chapter-head"><h2>🌙 بطاقات ليلة الاختبار — مراجعة مركزة</h2><p>'+esc(nd.intro)+'</p>'+
 '<p class="note">✍️ '+esc(nd.attribution)+'</p></div>';
 nd.cards.forEach(function(c){
  h+='<article class="q night-card"><div class="q-head"><h3>'+esc(c.title)+'</h3><span class="meta">صفحة الكتاب '+esc(c.page)+'</span></div>';
  h+='<p><b>📌 القاعدة في سطر:</b> '+esc(c.rule)+'</p>';
  if(c.table&&c.table.length){h+='<div style="overflow-x:auto"><table class="night-table">';
   c.table.forEach(function(r,ri){h+="<tr>";r.forEach(function(cell){h+=(ri===0?"<th>":"<td>")+esc(cell)+(ri===0?"</th>":"</td>");});h+="</tr>";});
   h+="</table></div>";}
  if(c.examples&&c.examples.length){h+="<h4>✍️ أمثلة</h4><ul>";
   c.examples.forEach(function(e){h+="<li>"+esc(e)+"</li>";});h+="</ul>";}
  if(c.alert)h+='<div class="trap"><b>⚠️ تنبيه اختبار:</b> '+esc(c.alert)+"</div>";
  h+='<div class="chapter-links no-print"><button class="btn" data-night-ch="'+c.ch+'">📝 أسئلة هذا الدرس في الورقة</button>'+
     '<a class="btn" href="'+CFG.href+'">📚 ذاكره في اللعبة</a>'+
     '<a class="btn" href="'+CFG.href+'">🎮 حلّ في مملكة لغتي</a></div></article>';
 });
 return h;
}

function renderSummary(){
 var body=document.getElementById("body");
 body.innerHTML='<div class="loading">جارٍ تجهيز ملخص الكتاب…</div>';
 var nightP=(SUBJ==="lughati")?fetchJSON("data/night-lughati.json").catch(function(){return null;}):Promise.resolve(null);
 Promise.all([fetchJSON(manifest[SUBJ].summary),nightP]).then(function(res){
  var d=res[0],nd=res[1];
  cache["summary"]=d;
  var h='<div class="summary">'+toolbarHTML();
  h+='<div class="chapter-head"><h2>📖 ملخص شامل لكتاب '+CFG.name+'</h2><p>المفاهيم والقواعد والمفردات والفخاخ وأنماط أسئلة الاختبار وبطاقات الجيب، فصلًا فصلًا.</p></div>';
  if(nd)h+=nightHTML(nd);
  d.lessons.forEach(function(L){
   h+="<h2>"+esc(L.chapter||L.title)+"</h2>";
   if(L.image)h+='<img class="hero" loading="lazy" src="../'+esc(L.image)+'" alt="">';
   if(L.hook)h+="<p><b>🎣 بداية الدرس:</b> "+esc(L.hook)+"</p>";
   if(L.goals&&L.goals.length){h+="<h4>🎯 أهداف أقدر أحققها</h4><ul>";
    L.goals.forEach(function(g){h+="<li>"+esc(g)+"</li>";});h+="</ul>";}
   if(L.rule)h+="<h4>📌 القاعدة في سطر</h4><p>"+esc(L.rule)+"</p>";
   if(L.analogy)h+="<h4>🖼 الفكرة في صورة</h4><p>"+esc(L.analogy)+"</p>";
   if(L.vocab&&L.vocab.length){h+="<h4>📚 مفردات الدرس</h4><div class='vocab-grid'>";
    L.vocab.forEach(function(v){h+='<div class="vocab"><b>'+esc(v.term)+"</b>: "+esc(v.meaning)+
     (v.example?"<br><span class='note'>مثال: "+esc(v.example)+"</span>":"")+"</div>";});
    h+="</div>";}
   if(L.concepts&&L.concepts.length){h+="<h3>🧩 المفاهيم بالتفصيل</h3>";
    L.concepts.forEach(function(cn){
     h+="<h4>"+esc(cn.title)+"</h4>";
     if(cn.explain)h+="<p>"+esc(cn.explain)+"</p>";
     if(cn.analogy2)h+="<p><b>تشبيه ثانٍ:</b> "+esc(cn.analogy2)+"</p>";
     if(cn.rule)h+="<p><b>القاعدة:</b> "+esc(cn.rule)+"</p>";
    });}
   if(L.examples&&L.examples.length){h+="<h3>✍️ أمثلة محلولة كما تأتي في الاختبار</h3>";
    L.examples.forEach(function(ex){
     h+="<h4>"+esc(ex.level||"مثال")+" — "+esc(ex.q||"")+"</h4><ol>";
     (ex.steps||[]).forEach(function(s){h+="<li>"+esc(s.do||s)+(s.why?" <span class='note'>(ليش؟ "+esc(s.why)+")</span>":"")+"</li>";});
     h+="</ol>";
     if(ex.answer)h+='<div class="ans">✅ '+esc(ex.answer)+"</div>";
     if(ex.check)h+="<p><b>🔁 التحقق:</b> "+esc(ex.check)+"</p>";});}
   if(L.errorClinic&&L.errorClinic.length){h+="<h3>🩹 عيادة الأخطاء — فخاخ الاختبار</h3>";
    L.errorClinic.forEach(function(e){
     h+='<div class="trap"><b>الغلطة:</b> '+esc(e.error)+"<br><b>كيف تكتشفها؟</b> "+esc(e.detect)+"<br><b>الإصلاح:</b> "+esc(e.fix)+"</div>";});}
   if(L.mistake)h+='<div class="trap"><b>⚠️ تنبيه:</b> '+esc(L.mistake)+"</div>";
   if(L.pocket){var pk=Array.isArray(L.pocket)?L.pocket:[L.pocket];
    h+='<div class="pocket"><b>🃏 بطاقة الجيب</b><ul>';
    pk.forEach(function(p){h+="<li>"+esc(p)+"</li>";});h+="</ul></div>";}
   h+='<div class="chapter-links no-print"><a class="btn" href="'+CFG.href+'">📚 ذاكر هذا الدرس في اللعبة</a>'+
      '<a class="btn" href="'+CFG.href+'">🎮 حلّ أسئلته في اللعبة</a></div>';
  });
  h+="</div>";
  body.innerHTML=h;bindCommon();
 });
}

function doSearch(){
 var inp=document.getElementById("q");if(!inp)return;
 var term=inp.value.trim();if(!term)return;
 var western=term.replace(/[٠-٩]/g,function(d){return ARD.indexOf(d);});
 var pageNum=/^\d+$/.test(western)?+western:null;
 var body=document.getElementById("body");
 body.innerHTML=toolbarHTML()+chapterChips(curChapter)+'<div class="loading">جارٍ البحث في كل الأسئلة…</div>';
 bindCommon();document.getElementById("q").value=term;
 var m=manifest[SUBJ];
 Promise.all(m.chapters.map(function(c){return fetchJSON(c.file);})).then(function(all){
  var blank=(mode==="blank"),hits=[];
  all.forEach(function(d,ci){d.questions.forEach(function(q,i){
   var text=strip(q.title+" "+q.question+" "+q.lesson);
   if(pageNum!=null?q.page===pageNum:text.indexOf(term)>=0)hits.push({q:q,i:i,ch:m.chapters[ci]});});});
  var h=toolbarHTML()+chapterChips(curChapter);
  h+='<div class="chapter-head"><h2>🔎 نتائج البحث عن «'+esc(term)+'»</h2><p>'+ar(hits.length)+' سؤالًا</p></div>';
  if(!hits.length)h+='<p class="note">لا نتائج. جرّب رقم صفحة من الكتاب أو كلمة أقصر.</p>';
  hits.slice(0,200).forEach(function(hit){h+=questionHTML(hit.q,hit.i,"",blank);});
  if(hits.length>200)h+='<p class="note">عُرضت أول ٢٠٠ نتيجة؛ ضيّق البحث بكلمة أدق.</p>';
  if(blank)h+=scoreHTML();
  body.innerHTML=h;bindCommon();document.getElementById("q").value=term;
 });
}

function bindCommon(){
 document.querySelectorAll("[data-ch]").forEach(function(b){
  b.onclick=function(){var v=b.dataset.ch;renderChapter(v==="central"?"central":+v);};});
 document.querySelectorAll("[data-night-ch]").forEach(function(b){
  b.onclick=function(){mode="solved";document.querySelectorAll(".tab").forEach(function(t){t.classList.toggle("on",t.dataset.mode==="solved");});renderChapter(+b.dataset.nightCh);window.scrollTo(0,0);};});
 var sb=document.getElementById("searchBtn");
 if(sb)sb.onclick=doSearch;
 var inp=document.getElementById("q");
 if(inp)inp.onkeydown=function(e){if(e.key==="Enter")doSearch();};
 document.querySelectorAll("[data-reveal]").forEach(function(b){
  b.onclick=function(){var el=document.getElementById("ans-"+b.dataset.reveal);
   if(el){el.classList.toggle("hidden-ans");b.textContent=el.classList.contains("hidden-ans")?"👁 اكشف الإجابة والشرح":"🙈 أخفِ الإجابة";}};});
 document.querySelectorAll("[data-mark]").forEach(function(b){
  b.onclick=function(){var id=b.dataset.id;
   if(marks[id]===b.dataset.mark)delete marks[id];else marks[id]=b.dataset.mark;
   try{localStorage.setItem("exam-marks-"+SUBJ,JSON.stringify(marks));}catch(e){}
   document.querySelectorAll('[data-id="'+id+'"]').forEach(function(x){
    x.classList.toggle("on",marks[id]===x.dataset.mark);});
   var sb2=document.querySelector(".scorebar");
   if(sb2){var t=document.createElement("div");t.innerHTML=scoreHTML();sb2.replaceWith(t.firstChild);}
  };});
}

function setMode(m){
 mode=m;
 document.querySelectorAll(".tab").forEach(function(t){t.classList.toggle("on",t.dataset.mode===m);});
 if(m==="summary")renderSummary();
 else renderChapter(curChapter==null?manifest[SUBJ].chapters[0].n:curChapter);
}

app.innerHTML=headHTML();
fetchJSON("data/manifest.json").then(function(m){
 manifest=m;
 var g='<table class="grades"><tr><th>القسم</th><th>عدد الأسئلة</th><th>الدرجة</th></tr>';
 m[SUBJ].chapters.forEach(function(c){g+="<tr><td>"+esc(c.title)+"</td><td>"+ar(c.count)+"</td><td></td></tr>";});
 if(m[SUBJ].central)g+="<tr><td>الاختبارات المركزية السابقة</td><td>"+ar(m[SUBJ].central.count)+"</td><td></td></tr>";
 g+='<tr class="total"><td>المجموع</td><td>'+ar(m[SUBJ].total)+'</td><td></td></tr></table>';
 var gel=document.getElementById("grades"); if(gel)gel.innerHTML=g;
 document.querySelectorAll(".tab").forEach(function(t){t.onclick=function(){setMode(t.dataset.mode);};});
 setMode("solved");
}).catch(function(e){
 document.getElementById("body").innerHTML='<p class="note">تعذّر تحميل بيانات الورقة. حدّث الصفحة وحاول مرة أخرى.</p>';
});
})();
