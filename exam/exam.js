/* ورقة الامتحان الكاملة: أسئلة مع الإجابات والشرح الممل، أسئلة بدون إجابات، ملخص مفاهيم الكتاب */
(function(){
"use strict";
var SUBJ=document.body.dataset.subject;
var CFG={
 math:{name:"الرياضيات",game:"مغامرة الأرقام",href:"../math/",acc:"#2563eb",title:"ورقـــة امتحـــان الرياضيـــات"},
 lughati:{name:"لغتي الجميلة",game:"مملكة لغتي",href:"../lughati/",acc:"#7c3aed",title:"ورقـــة امتحـــان لغتـــي"},
 science:{name:"العلوم",game:"مختبر البطل",href:"../science/",acc:"#047857",title:"ورقـــة امتحـــان العلـــوم"}
}[SUBJ];
document.documentElement.style.setProperty("--acc",CFG.acc);
document.documentElement.style.setProperty("--accSoft",CFG.acc+"1a");
var ARD="٠١٢٣٤٥٦٧٨٩";
function ar(n){return String(n).replace(/[0-9]/g,function(d){return ARD[+d];});}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function strip(h){var d=document.createElement("div");d.innerHTML=h||"";return d.textContent||"";}

function plain(html){return strip(html).replace(/\s+/g," ").trim();}
function shortText(html,max){var t=plain(html);return t.length>max?t.slice(0,max-1).trim()+"…":t;}
function cleanLead(html){return String(html||"").replace(/^<b>[^<]*<\/b>\s*/,"");}

/* رسم الطريق: خطوات الحل مرسومة عقدًا متصلة بالترتيب، تُولّد عند العرض */
function stepFlowSVG(steps){
 if(!steps||!steps.length)return "";
 var n=steps.length,w=Math.max(320,n*104),h=104,out=[];
 out.push('<figure class="stepflow"><figcaption>🎨 رسم الطريق — خطوات الحل بالترتيب من اليمين</figcaption>');
 out.push('<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="رسم خطوات الحل بالترتيب" font-family="inherit">');
 for(var i=0;i<n;i++){
  var x=w-52-i*104;
  if(i<n-1)out.push('<line x1="'+(x-22)+'" y1="30" x2="'+(x-82)+'" y2="30" stroke="var(--acc)" stroke-width="3" stroke-linecap="round"/><path d="M '+(x-82)+' 30 l 10 -6 v 12 z" fill="var(--acc)"/>');
  out.push('<circle cx="'+x+'" cy="30" r="21" fill="var(--accSoft)" stroke="var(--acc)" stroke-width="2.5"/>');
  out.push('<text x="'+x+'" y="38" text-anchor="middle" font-size="19" font-weight="900" fill="var(--acc)">'+ar(i+1)+"</text>");
  var label=shortText(steps[i],30),words=label.split(" "),l1="",l2="";
  words.forEach(function(wd){if((l1+" "+wd).trim().length<=15)l1=(l1+" "+wd).trim();else if((l2+" "+wd).trim().length<=15)l2=(l2+" "+wd).trim();});
  out.push('<text x="'+x+'" y="70" text-anchor="middle" font-size="12.5" fill="var(--ink)">'+esc(l1)+"</text>");
  if(l2)out.push('<text x="'+x+'" y="88" text-anchor="middle" font-size="12.5" fill="var(--ink)">'+esc(l2)+"</text>");
 }
 out.push("</svg></figure>");
 return out.join("");
}

/* مخطط ذهني مصغر يُولّد عند العرض: المفهوم وطريقه ونتيجته وفخه */
function mindmapHTML(center,branches,big,title){
 var bs=branches.filter(function(b){return b&&b.text;});
 if(!bs.length)return "";
 var h='<section class="mindmap'+(big?" big":"")+'" aria-label="مخطط ذهني: '+esc(plain(center))+'">';
 h+='<div class="mm-title">🧠 '+(title||"المخطط الذهني للسؤال")+"</div>";
 h+='<div class="mm-center">'+esc(shortText(center,70))+'</div><ul class="mm-branches" style="list-style:none;margin:14px 0 0;padding:0">';
 bs.forEach(function(b){h+='<li class="mm-branch '+(b.cls||"")+'"><b>'+b.icon+" "+esc(b.label)+"</b><span>"+esc(b.text)+"</span></li>";});
 return h+"</ul></section>";
}

var app=document.getElementById("app");
var BATCH=30, pager=null;
function errorHTML(retryId){
 return '<div class="load-error" role="alert"><b>⚠️ تعذّر تحميل هذا القسم.</b><br>تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى.<br>'+
 '<button class="btn" id="'+retryId+'">🔁 إعادة المحاولة</button></div>';
}
function renderBatch(container,items,renderItem,blank){
 pager={items:items,shown:0,renderItem:renderItem,blank:blank,container:container};
 var more=document.createElement("div");more.className="more-wrap no-print";more.id="moreWrap";
 container.appendChild(more);
 showMore();
}
function showMore(){
 if(!pager)return;
 var slice=pager.items.slice(pager.shown,pager.shown+BATCH);
 var html=pager.renderItem(slice,pager.shown);
 var more=document.getElementById("moreWrap");
 if(more)more.insertAdjacentHTML("beforebegin",html);
 pager.shown+=slice.length;
 bindCommon();
 if(more){
  if(pager.shown<pager.items.length){
   more.innerHTML='<button class="more-btn" id="moreBtn">اعرض المزيد — ظهر '+ar(pager.shown)+' من '+ar(pager.items.length)+'</button>';
   document.getElementById("moreBtn").onclick=showMore;
  }else more.innerHTML='<p class="note">🏁 ظهرت كل الأسئلة ('+ar(pager.items.length)+')</p>';
 }
}
function showAllForPrint(){while(pager&&pager.shown<pager.items.length)showMore();}
window.addEventListener("beforeprint",showAllForPrint);
function syncURL(){
 try{var u=new URL(location.href);u.searchParams.set("mode",mode);
  if(curChapter!=null)u.searchParams.set("ch",curChapter);else u.searchParams.delete("ch");
  history.replaceState(null,"",u);}catch(e){}
}
var manifest=null, cache={}, mode="solved", curChapter=null, marks={};
try{marks=JSON.parse(localStorage.getItem("exam-marks-"+SUBJ)||"{}");}catch(e){marks={};}

function fetchJSON(u){if(cache[u])return Promise.resolve(cache[u]);
 return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.json();}).then(function(j){cache[u]=j;return j;});}

function headHTML(){
 return '<div class="topbar no-print"><a class="btn" href="../">🏠 ألعاب البطل</a>'+
 '<a class="btn" href="'+CFG.href+'">🎮 العب '+CFG.game+'</a>'+
 '<a class="btn" href="'+CFG.href+'?study=1">📚 ذاكر أولًا</a></div>'+
 '<div class="paper"><div class="exam-head"><div class="kingdom">المملكة العربية السعودية — وزارة التعليم</div>'+
 '<h1>🧾 '+CFG.title+'</h1><div class="exam-meta"><span>المادة: '+CFG.name+'</span><span>الصف: السادس الابتدائي</span>'+
 '<span>الفصل الدراسي الأول</span><span>اسم الطالب: <span class="fill"></span></span><span>الدرجة: <span class="fill" style="min-width:70px"></span></span></div>'+
 '<img class="hero-img" src="img/hero-'+SUBJ+'.webp" width="1100" height="825" decoding="async" alt="وسيلة شرح بصرية للمادة">'+
 '<div class="instructions"><b>تعليمات الورقة:</b> ذاكر أولًا من «رحلة البطل المعرفية»، ثم حلّ في قسم «بدون إجابات» كما في الاختبار الحقيقي، وبعدها راجع نفسك في قسم «مع الإجابات والشرح الممل جدًا». ملخص مفاهيم الكتاب في القسم الثالث.</div>'+
 '<div id="grades"></div></div>'+
 '<div class="tabs no-print" role="tablist" aria-label="أقسام ورقة الامتحان">'+
 '<button class="tab" role="tab" id="tab-solved" aria-controls="body" aria-selected="true" data-mode="solved">✅ الأسئلة مع الإجابات والشرح الممل جدًا</button>'+
 '<button class="tab" role="tab" id="tab-blank" aria-controls="body" aria-selected="false" tabindex="-1" data-mode="blank">📝 الأسئلة بدون إجابات</button>'+
 '<button class="tab" role="tab" id="tab-summary" aria-controls="body" aria-selected="false" tabindex="-1" data-mode="summary">📖 ملخص مفاهيم الكتاب</button></div>'+
 '<div id="body" role="tabpanel" aria-labelledby="tab-solved"><div class="loading">جارٍ تجهيز الورقة…</div></div></div>';
}

function chapterChips(active){
 var m=manifest[SUBJ],h='<div class="chips no-print">';
 m.chapters.forEach(function(c){h+='<button class="chip'+(active===c.n?" on":"")+'" data-ch="'+c.n+'">'+(c.emoji||"")+" "+esc(c.title)+" ("+ar(c.count)+")</button>";});
 if(m.central)h+='<button class="chip'+(active==="central"?" on":"")+'" data-ch="central">🏆 الاختبارات المركزية ('+ar(m.central.count)+')</button>';
 return h+"</div>";
}
function toolbarHTML(){
 return '<div class="toolbar no-print"><label class="sr-only" for="q">ابحث برقم صفحة الكتاب أو بكلمة من السؤال</label><input type="search" id="q" placeholder="ابحث برقم صفحة الكتاب أو بكلمة من السؤال…">'+
 '<button class="btn" id="searchBtn">🔎 ابحث</button>'+
 '<button class="btn" onclick="window.print()">🖨 اطبع هذا القسم</button></div>';
}

function explainHTML(q,chapterTrap){
 var h="";
 if(q.answer)h+='<div class="ans ans-direct"><span class="ans-label">✅ الإجابة مباشرة</span>'+cleanLead(q.answer)+"</div>";
 h+='<div class="explain"><h4>🪜 الشرح التفصيلي الممل خطوة خطوة</h4>';
 h+=mindmapHTML(q.lesson||q.title||"هذا السؤال",[
  {icon:"🎯",label:"المفهوم",text:shortText(q.lesson||q.title||"",80)},
  {icon:"🪜",label:"الطريق",text:(q.steps&&q.steps.length?ar(q.steps.length)+" خطوات تبدأ بـ: "+shortText(q.steps[0],70):"")},
  {icon:"✅",label:"النتيجة",text:shortText(cleanLead(q.answer||""),90),cls:"good"},
  {icon:"⚠️",label:"انتبه",text:shortText(chapterTrap||cleanLead(q.check||""),90),cls:"warn"}
 ]);
 h+=stepFlowSVG(q.steps);
 if(q.idea)h+='<p class="fold">'+cleanLead(q.idea)+"</p>";
 if(q.want)h+='<p class="fold">'+cleanLead(q.want)+"</p>";
 if(q.steps&&q.steps.length){h+="<ol>";
  q.steps.forEach(function(st){h+="<li>"+st+"</li>";});h+="</ol>";}
 if(q.check)h+="<h4>🔁 التحقق</h4><p>"+cleanLead(q.check)+"</p>";
 if(chapterTrap)h+='<div class="trap"><b>⚠️ فخ شائع في هذا الفصل:</b> '+esc(chapterTrap)+"</div>";
 return h+"</div>";
}

/* مجموعات بتعليمة مشتركة: إطار واحد يعرض التعليمة مرة، وكل بطاقة موسومة برقمها داخل المجموعة */
function toNum(s){return +String(s).replace(/[٠-٩]/g,function(d){return ARD.indexOf(d);});}
function bookNum(q){var m=plain(q.title||"").match(/(?:السؤال|مسألة|تراكمية)\s*([٠-٩0-9]+)/);return m?toNum(m[1]):null;}
function cardId(q,i){return SUBJ+"-"+q.page+"-"+q.n+"-"+i;}
function explicitRange(q){
 var t=plain(q.question),m=t.match(/(?:المسائل|الأسئلة)\s*\(?\s*([٠-٩0-9]+)\s*[–—-]\s*([٠-٩0-9]+)/)
  ||t.match(/الأسئلة من\s*([٠-٩0-9]+)\s*إلى\s*([٠-٩0-9]+)/)
  ||t.match(/السؤالين\s*([٠-٩0-9]+)\s*[،,]\s*([٠-٩0-9]+)/);
 if(!m)return null;
 var a=toNum(m[1]),b=toNum(m[2]);
 if(!(a<b)||bookNum(q)!==a)return null;
 var rest=t.slice(m.index+m[0].length),sep=rest.search(/[.。:：]/);
 var instr=t.slice(0,sep>=0?m.index+m[0].length+sep+1:t.length).trim();
 return {from:a,to:b,instruction:instr,stripFirst:(sep>=0&&rest[sep]===".")?instr:null};
}
function commonPrefix(a,b){var i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return a.slice(0,i);}
function prefixGroup(items,start){
 var first=items[start],pref=plain(first.q.question),j=start+1;
 while(j<items.length&&items[j].i===items[j-1].i+1&&items[j].ch===first.ch&&
       items[j].q.page===first.q.page&&items[j].q.lesson===first.q.lesson){
  var p=commonPrefix(pref,plain(items[j].q.question));
  if(p.length<28)break;
  pref=p;j++;
 }
 if(j-start<2)return null;
 var cut=Math.max(pref.lastIndexOf(":"),pref.lastIndexOf("："),pref.lastIndexOf("؟"));
 if(cut<20)return null;
 var instr=pref.slice(0,cut+1).trim();
 var tails=items.slice(start,j).map(function(it){return plain(it.q.question).slice(instr.length).trim();});
 if(tails.some(function(t){return t.length<1;}))return null;
 if(new Set(tails).size<2)return null;
 return {end:j,instruction:instr,strip:instr};
}
function groupHTML(items,grp,trap,blank){
 var first=items[0],headId="grp-"+cardId(first.q,first.i);
 var word=(SUBJ==="math"?"مسألة":"سؤال");
 var h='<section class="qgroup"><div class="qgroup-head" id="'+headId+'">'+
  '<h3>🧩 '+esc(grp.label)+' — تعليمة مشتركة</h3>'+
  '<span class="meta">صفحة '+ar(first.q.page)+(first.q.lesson?" • "+esc(first.q.lesson):"")+
  ' • '+ar(items.length)+' '+(SUBJ==="math"?"مسائل":"أسئلة")+' تحت هذه التعليمة</span>'+
  '<p class="qgroup-instr">'+esc(grp.instruction)+'</p>'+
  '<div class="qgroup-list no-print">';
 items.forEach(function(it,k){
  var tail=plain(it.q.question);
  if(grp.strip&&tail.indexOf(grp.strip)===0)tail=tail.slice(grp.strip.length).trim();
  if(k===0&&grp.stripFirst&&tail.indexOf(grp.stripFirst)===0)tail=tail.slice(grp.stripFirst.length).trim();
  h+='<a class="qgroup-chip" href="#'+cardId(it.q,it.i)+'">'+word+' '+ar(k+1)+' من '+ar(items.length)+
     (tail?' — '+esc(shortText(tail,34)):'')+'</a>';
 });
 h+='</div></div>';
 items.forEach(function(it,k){
  h+=questionHTML(it.q,it.i,trap,blank,{
   k:k+1,total:items.length,word:word,headId:headId,
   strip:(k===0&&grp.stripFirst)?grp.stripFirst:grp.strip,
   prevId:k>0?cardId(items[k-1].q,items[k-1].i):null,
   nextId:k<items.length-1?cardId(items[k+1].q,items[k+1].i):null
  });
 });
 return h+"</section>";
}
function renderQuestions(items,trap,blank){
 var h="",i=0;
 while(i<items.length){
  var grp=null,ex=explicitRange(items[i].q);
  if(ex){
   var j=i+1;
   while(j<items.length&&items[j].i===items[j-1].i+1&&items[j].ch===items[i].ch){
    var bn=bookNum(items[j].q);
    if(bn==null||bn<ex.from||bn>ex.to)break;
    j++;
   }
   if(j-i>=2)grp={end:j,instruction:ex.instruction,stripFirst:ex.stripFirst,strip:ex.stripFirst,
    label:(SUBJ==="math"?"المسائل ":"الأسئلة ")+ar(ex.from)+"–"+ar(ex.to)};
  }
  if(!grp){
   var pg=prefixGroup(items,i);
   if(pg){
    var a=bookNum(items[i].q),b=bookNum(items[pg.end-1].q);
    grp={end:pg.end,instruction:pg.instruction,strip:pg.strip,
     label:(a&&b&&a<b)?((SUBJ==="math"?"المسائل ":"الأسئلة ")+ar(a)+"–"+ar(b)):"مجموعة أسئلة"};
   }
  }
  if(!grp){h+=questionHTML(items[i].q,items[i].i,trap,blank);i++;continue;}
  h+=groupHTML(items.slice(i,grp.end),grp,trap,blank);
  i=grp.end;
 }
 return h;
}

function questionHTML(q,i,chapterTrap,blank,g){
 var id=cardId(q,i);
 var h='<article class="q" id="'+id+'"><div class="q-head"><h3>'+esc(q.title||("السؤال "+ar(i+1)))+'</h3>'+
 (g?'<span class="group-badge">🧩 '+g.word+' '+ar(g.k)+' من '+ar(g.total)+' في المجموعة</span>':'')+
 '<span class="meta">صفحة '+ar(q.page)+(q.lesson?" • "+esc(q.lesson):"")+"</span></div>";
 var qtext=q.question;
 if(g&&g.strip){
  if(qtext.indexOf(g.strip)===0)qtext=qtext.slice(g.strip.length).trim();
  else if(qtext.indexOf("<")<0&&plain(qtext).indexOf(g.strip)===0)qtext=plain(qtext).slice(g.strip.length).trim();
  if(!qtext)qtext=q.question;
 }
 h+='<div class="question">'+qtext+"</div>";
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
 if(g){
  h+='<nav class="group-nav no-print"><a href="#'+g.headId+'">⬆ تعليمة المجموعة</a>'+
   (g.prevId?'<a href="#'+g.prevId+'">➡ '+g.word+' '+ar(g.k-1)+'</a>':'<span></span>')+
   (g.nextId?'<a href="#'+g.nextId+'">'+g.word+' '+ar(g.k+1)+' ⬅</a>':'<span>🏁 آخر '+g.word+' في المجموعة</span>')+
   '</nav>';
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
 var ex='<div class="ans ans-direct"><span class="ans-label">✅ الإجابة مباشرة</span>'+(item.answer_letter?"("+esc(item.answer_letter)+") ":"")+esc(item.answer_text)+"</div>";
 ex+='<div class="explain"><h4>🪜 الشرح التفصيلي الممل خطوة خطوة</h4>';
 ex+=mindmapHTML(item.skill||item.chapter||"هذا السؤال",[
  {icon:"🎯",label:"المفهوم",text:shortText((item.chapter?item.chapter+" — ":"")+(item.skill||""),80)},
  {icon:"🪜",label:"الطريق",text:(item.detailed_steps&&item.detailed_steps.length?ar(item.detailed_steps.length)+" خطوات تبدأ بـ: "+shortText(item.detailed_steps[0],70):"")},
  {icon:"✅",label:"النتيجة",text:shortText(item.answer_text||"",90),cls:"good"},
  {icon:"⚠️",label:"انتبه",text:shortText(item.common_mistake||"",90),cls:"warn"}
 ]);
 ex+=stepFlowSVG(item.detailed_steps);
 if(item.idea)ex+='<p class="fold">'+esc(item.idea)+"</p>";
 if(item.given)ex+='<p class="fold">'+esc(String(item.given).replace(/^أعطانا السؤال[:：]?\s*/,""))+"</p>";
 if(item.wanted)ex+='<p class="fold">'+esc(String(item.wanted).replace(/^يطلب السؤال[:：]?\s*/,""))+"</p>";
 if(item.rule)ex+="<h4>📌 القاعدة</h4><p>"+esc(item.rule)+"</p>";
 if(item.detailed_steps&&item.detailed_steps.length){ex+="<ol>";
  item.detailed_steps.forEach(function(st){ex+="<li>"+esc(st)+"</li>";});ex+="</ol>";}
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
 curChapter=n;syncURL();
 var body=document.getElementById("body");
 body.innerHTML=toolbarHTML()+chapterChips(n)+'<div class="loading">جارٍ تحميل أسئلة الفصل…</div>';
 bindCommon();
 var blank=(mode==="blank");
 if(n==="central"){
  fetchJSON(manifest[SUBJ].central.file).then(function(d){
   var h=toolbarHTML()+chapterChips(n);
   h+='<div class="chapter-head"><h2>🏆 الاختبارات المركزية السابقة</h2><p>ستة اختبارات كاملة، كل فقرة بشرحها المفصل جدًا.</p></div><div id="qlist"></div>';
   if(blank)h+=scoreHTML();
   body.innerHTML=h;bindCommon();
   var flat=[];
   d.exams.forEach(function(ex){ex.items.forEach(function(it,i){flat.push({it:it,i:i,exam:ex});});});
   var lastExam=null;
   renderBatch(document.getElementById("qlist"),flat,function(slice){
    var out="";
    slice.forEach(function(x){
     if(x.exam!==lastExam){lastExam=x.exam;out+='<div class="chapter-head"><h2>'+esc(x.exam.title)+'</h2><p>'+ar(x.exam.count)+' فقرة</p></div>';}
     out+=centralHTML(x.it,x.i,blank);});
    return out;},blank);
  }).catch(function(){
   body.innerHTML=toolbarHTML()+chapterChips(n)+errorHTML("retryChapter");bindCommon();
   document.getElementById("retryChapter").onclick=function(){delete cache[manifest[SUBJ].central.file];renderChapter("central");};
  });
  return;
 }
 var c=manifest[SUBJ].chapters.filter(function(x){return x.n===n;})[0];
 Promise.all([fetchJSON(c.file),fetchJSON(manifest[SUBJ].summary).then(function(s){cache["summary"]=s;})])
 .then(function(res){
  var d=res[0],trap=trapFor(n);
  var h=toolbarHTML()+chapterChips(n);
  h+='<div class="chapter-head"><h2>'+(c.emoji||"")+" "+esc(c.title)+'</h2><p>صفحات الكتاب '+ar(c.from)+"–"+ar(c.to)+" • "+ar(d.questions.length)+' سؤالًا'+(c.desc?" • "+esc(c.desc):"")+'</p>'+
   '<div class="chapter-links no-print"><a class="btn" href="'+CFG.href+'?study=page:'+c.from+'">📚 ذاكر هذا الفصل في اللعبة</a>'+
   '<a class="btn" href="'+CFG.href+'">🎮 حلّ أسئلته في اللعبة</a>'+
   '<button class="btn" onclick="window.print()">🖨 اطبع هذا الفصل</button></div></div><div id="qlist"></div>';
  if(blank)h+=scoreHTML();
  body.innerHTML=h;bindCommon();
  renderBatch(document.getElementById("qlist"),
   d.questions.map(function(q,i){return {q:q,i:i,ch:n};}),
   function(slice){return renderQuestions(slice,trap,blank);},blank);
 }).catch(function(){
  body.innerHTML=toolbarHTML()+chapterChips(n)+errorHTML("retryChapter");bindCommon();
  document.getElementById("retryChapter").onclick=function(){delete cache[c.file];renderChapter(n);};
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
     '<a class="btn" href="'+CFG.href+'?study=page:'+esc(c.page)+'">📚 ذاكره في اللعبة</a>'+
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
  h+='<div class="chapter-head"><h2>📖 ملخص مفاهيم كتاب '+CFG.name+'</h2><p>المفاهيم والقواعد والمفردات والفخاخ وأنماط أسئلة الاختبار وبطاقات الجيب، فصلًا فصلًا.</p></div>';
  if(nd)h+=nightHTML(nd);
  d.lessons.forEach(function(L){
   h+="<h2>"+esc(L.chapter||L.title)+"</h2>";
   if(L.image)h+='<img class="hero" loading="lazy" width="800" height="450" src="../'+esc(L.image)+'" alt="">';
   h+=mindmapHTML(L.chapter||L.title,
    (L.concepts||[]).map(function(cn,i){return {icon:ar(i+1),label:"مفهوم",text:shortText(cn.title,70)};})
    .concat([{icon:"📌",label:"القاعدة في سطر",text:shortText(L.rule||"",90),cls:"good"},
             {icon:"⚠️",label:"فخ الفصل",text:shortText(L.mistake||"",90),cls:"warn"}]),
    true,"المخطط الذهني للفصل");
   if(L.hook)h+="<p><b>🎣 بداية الدرس:</b> "+esc(L.hook)+"</p>";
   if(L.goals&&L.goals.length){h+="<h4>🎯 أهداف أقدر أحققها</h4><ul>";
    L.goals.forEach(function(g){h+="<li>"+esc(g)+"</li>";});h+="</ul>";}
   if(L.rule)h+="<h4>📌 القاعدة في سطر</h4><p>"+esc(L.rule)+"</p>";
   if(L.analogy)h+="<h4>🖼 تشبيه يقرّب المعنى</h4><p>"+esc(L.analogy)+"</p>";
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
   h+='<div class="chapter-links no-print"><a class="btn" href="'+CFG.href+'?study='+esc(L.id||"1")+'">📚 ذاكر هذا الدرس في اللعبة</a>'+
      '<a class="btn" href="'+CFG.href+'">🎮 حلّ أسئلته في اللعبة</a></div>';
  });
  h+="</div>";
  body.innerHTML=h;bindCommon();
 }).catch(function(){
  body.innerHTML=errorHTML("retrySummary");
  document.getElementById("retrySummary").onclick=function(){delete cache[manifest[SUBJ].summary];renderSummary();};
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
  h+='<div id="qlist"></div>';
  if(blank)h+=scoreHTML();
  body.innerHTML=h;bindCommon();document.getElementById("q").value=term;
  renderBatch(document.getElementById("qlist"),
   hits.map(function(hit){return {q:hit.q,i:hit.i,ch:hit.ch.n};}),
   function(slice){return renderQuestions(slice,"",blank);},blank);
 }).catch(function(){
  body.innerHTML=toolbarHTML()+chapterChips(curChapter)+errorHTML("retrySearch");bindCommon();
  document.getElementById("q").value=term;
  document.getElementById("retrySearch").onclick=doSearch;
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
 mode=m;syncURL();
 document.querySelectorAll(".tab").forEach(function(t){
  var on=t.dataset.mode===m;t.classList.toggle("on",on);
  t.setAttribute("aria-selected",on?"true":"false");t.tabIndex=on?0:-1;});
 var body=document.getElementById("body");
 if(body)body.setAttribute("aria-labelledby","tab-"+m);
 if(m==="summary")renderSummary();
 else renderChapter(curChapter==null?manifest[SUBJ].chapters[0].n:curChapter);
}

app.innerHTML=headHTML();
window.__exam={renderChapter:renderChapter,setMode:setMode,explainHTML:explainHTML,centralHTML:centralHTML,mindmapHTML:mindmapHTML,stepFlowSVG:stepFlowSVG,renderQuestions:renderQuestions,questionHTML:questionHTML,getManifest:function(){return manifest;}};
fetchJSON("data/manifest.json").then(function(m){
 manifest=m;
 var g='<div class="grades-wrap"><table class="grades"><tr><th>القسم</th><th>عدد الأسئلة</th><th>الدرجة</th></tr>';
 m[SUBJ].chapters.forEach(function(c){g+="<tr><td>"+esc(c.title)+"</td><td>"+ar(c.count)+"</td><td></td></tr>";});
 if(m[SUBJ].central)g+="<tr><td>الاختبارات المركزية السابقة</td><td>"+ar(m[SUBJ].central.count)+"</td><td></td></tr>";
 g+='<tr class="total"><td>المجموع</td><td>'+ar(m[SUBJ].total)+'</td><td></td></tr></table></div>';
 var gel=document.getElementById("grades"); if(gel)gel.innerHTML=g;
 var tabs=Array.prototype.slice.call(document.querySelectorAll(".tab"));
 tabs.forEach(function(t,i){
  t.onclick=function(){setMode(t.dataset.mode);};
  t.onkeydown=function(e){
   var j=null;
   if(e.key==="ArrowLeft")j=(i+1)%tabs.length;
   else if(e.key==="ArrowRight")j=(i-1+tabs.length)%tabs.length;
   else if(e.key==="Home")j=0;
   else if(e.key==="End")j=tabs.length-1;
   if(j!=null){e.preventDefault();tabs[j].focus();setMode(tabs[j].dataset.mode);}
  };
 });
 var params=new URLSearchParams(location.search);
 var chParam=params.get("ch"),modeParam=params.get("mode");
 if(chParam==="central")curChapter="central";
 else if(chParam&&manifest[SUBJ].chapters.some(function(c){return c.n===+chParam;}))curChapter=+chParam;
 setMode(["solved","blank","summary"].indexOf(modeParam)>=0?modeParam:"solved");
}).catch(function(e){
 document.getElementById("body").innerHTML=errorHTML("retryManifest");
 document.getElementById("retryManifest").onclick=function(){location.reload();};
});
})();
