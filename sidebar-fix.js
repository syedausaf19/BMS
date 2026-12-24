/* Branleash sidebar guarantee (owner screenshots 2026-12-16):
   1) Sidebar kabhi gayab nahi: logged-out class ki wajah se app page ka
      sidebar hide nahi hoga. Sirf asal public pages par, jab signed-in
      na ho, sidebar chhupta hai.
   2) Menu button sirf AIK: alag alag layers (micro-fix / audit-fix /
      pro shell) apna apna Menu bana deti thi — do Menu aik saath aa
      jate thay. Ab pehla (sidebar wala) rehta hai, baaki hat jate hain.
   3) Jin app pages par sidebar tha hi nahi, wahan sidebar ban jata hai.
   Koi data, price ya sending logic nahi chhedta.
   4) Sidebar icon + NAAM: rail-label chhupana band, sidebar 248px,
      har link par label lazmi (na ho to aria-label/title se banta hai).
   5) Menu dedupe har fixed "Menu" button par, id jo bhi ho. */
(function(){"use strict";
var APP="bms", COLOR="#065f3c";
var PUBLIC_HIDE=["index.html","login.html","subscription.html","checkout.html","hub.html","guide.html","faq.html","terms.html","reset-password.html","partner.html","bio.html","status.html","licence.html","reviews.html","services.html"];
var BUILD_PAGES=["esign.html"];
var NAV=[["dashboard.html", "Dashboard"], ["command.html", "Command Center"], ["modules.html", "Modules"], ["contacts.html", "Suppliers & Billing"], ["inventory.html", "Inventory"], ["pos.html", "Point of Sale (POS)"], ["accounting.html", "Accounting"], ["campaigns.html", "Sales & Invoices"], ["booking.html", "Appointments & Bookings"], ["hrms.html", "HRMS"], ["team.html", "Staff & Team"], ["payroll.html", "Payroll"], ["support-desk.html", "Support Desk"], ["branches.html", "Multi-branch"], ["qr-menu.html", "QR Generator"], ["loyalty.html", "Loyalty"], ["esign.html", "E-Sign"], ["approvals.html", "Approvals"], ["reports.html", "Reports"], ["data-analyst.html", "Data Analyst"], ["integrations.html", "Integrations"], ["subscription.html", "Subscription"], ["agency.html", "Agency"], ["reviews.html", "Reviews"], ["licence.html", "Licence & White-Label"], ["guide.html", "User Guide"], ["faq.html", "FAQs"], ["hub.html", "Branleash Hub"]];
var ICON={"dashboard.html":"\u{1F3E0}","command.html":"\u{1F3AF}","modules.html":"\u{1F9E9}","contacts.html":"\u{1F91D}","inventory.html":"\u{1F4E6}","pos.html":"\u{1F6D2}","accounting.html":"\u{1F9EE}","campaigns.html":"\u{1F9FE}","booking.html":"\u{1F4C5}","hrms.html":"\u{1F465}","team.html":"\u{1F465}","payroll.html":"\u{1F4B5}","support-desk.html":"\u{1F3A7}","branches.html":"\u{1F3E2}","qr-menu.html":"\u{1F532}","loyalty.html":"\u2B50","esign.html":"\u270D\uFE0F","approvals.html":"\u2705","reports.html":"\u{1F4CA}","data-analyst.html":"\u{1F4C8}","integrations.html":"\u{1F50C}","subscription.html":"\u{1F4B3}","agency.html":"\u{1F3E2}","reviews.html":"\u2B50","licence.html":"\u{1F3AB}","guide.html":"\u{1F4D6}","faq.html":"\u2753","hub.html":"\u2B22"};
var REAL={};NAV.forEach(function(n){REAL[n[0]]=n[1];});
var page=(location.pathname.split("/").pop()||"index.html").toLowerCase();
function signedIn(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||"";
  if(/^sb-.*-auth-token(\.\d+)?$/.test(k)){var v=localStorage.getItem(k)||"";
    if(v.length>20&&(v.indexOf("access_token")>-1||v.indexOf("refresh_token")>-1))return true;}}}catch(e){}return false;}
function css(){
  if(document.getElementById("bl-sidebar-fix-css"))return;
  var s=document.createElement("style");s.id="bl-sidebar-fix-css";
  s.textContent=
   "html body .sidebar,html body .pro-rail{visibility:visible!important;opacity:1!important}"+
   /* Owner screenshot fix: sidebar sirf icons nahi — icon + naam har page */
   "html:root{--rail-w:248px!important}"+
   "html body .sidebar .rail-label,html body .pro-rail .rail-label,html body .side .rail-label,html body .sidebar .bl-nav-label,html body .pro-rail .bl-nav-label{position:static!important;width:auto!important;height:auto!important;clip:auto!important;clip-path:none!important;overflow:visible!important;opacity:1!important;visibility:visible!important;font-size:14.5px!important;line-height:1.3!important;max-width:none!important;text-align:start!important;white-space:normal!important;flex:1 1 auto!important;min-width:0!important}"+
   "html body .sidebar a,html body .sidebar .logout,html body .pro-rail a{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:11px!important;width:auto!important;height:auto!important;min-height:42px!important;padding:9px 12px!important;text-align:start!important;white-space:normal!important;border-radius:10px!important}"+
   "html body .sidebar a svg,html body .sidebar .logout svg,html body .pro-rail a svg{flex:0 0 auto!important;width:22px!important;height:22px!important}"+
   "html body .sidebar .brand{display:flex!important;align-items:center!important;gap:10px!important;text-align:start!important}"+
   "html body .sidebar .brandsub{display:block!important;visibility:visible!important;opacity:.9!important}"+
   "@media(min-width:901px){html body .sidebar,html body .pro-rail{width:248px!important;min-width:248px!important;flex:0 0 248px!important;align-items:stretch!important;overflow-y:auto!important;overflow-x:hidden!important;padding:16px 12px!important}"+
   "html body.pro-has-rail{padding-left:248px!important}"+
   "html[dir=rtl] body.pro-has-rail{padding-left:0!important;padding-right:248px!important}}"+
   "@media(max-width:900px){html body .sidebar,html body .pro-rail{width:min(300px,88vw)!important;min-width:0!important;max-width:88vw!important;align-items:stretch!important;overflow-y:auto!important;overflow-x:hidden!important;padding:16px 12px!important}}"+

   "html.bl-public-hide body .sidebar,html.bl-public-hide body .pro-rail{display:none!important}"+
   "#blMenuBtn{display:none}"+
   ".sidebar.bl-built{position:fixed!important;top:0;bottom:0;inset-inline-start:0;width:262px;z-index:99990;"+
   "background:"+COLOR+";color:#fff;padding:18px 14px;overflow-y:auto;box-shadow:4px 0 24px rgba(0,0,0,.22);"+
   "display:flex;flex-direction:column;gap:2px;font:600 14px system-ui,sans-serif}"+
   ".sidebar.bl-built .brand{font-size:19px;font-weight:900;text-align:center}"+
   ".sidebar.bl-built .brandsub{font-size:11.5px;text-align:center;opacity:.9;margin-bottom:12px}"+
   ".sidebar.bl-built a{color:#fff!important;text-decoration:none;padding:9px 12px;border-radius:9px;display:block}"+
   ".sidebar.bl-built a:hover{background:rgba(255,255,255,.16)}"+
   ".sidebar.bl-built a.active{background:#fff;color:"+COLOR+"!important;font-weight:800}"+
   "body.bl-has-built{padding-inline-start:262px}"+
   "@media(max-width:900px){"+
   "body.bl-has-built{padding-inline-start:0}"+
   ".sidebar.bl-built{transform:translateX(-110%);transition:transform .22s ease;width:min(284px,86vw)}"+
   "html[dir=rtl] .sidebar.bl-built{transform:translateX(110%)}"+
   ".sidebar.bl-built.bl-open{transform:translateX(0)!important}"+
   "html body .sidebar.bl-open{transform:translateX(0)!important}"+
   "#blMenuBtn{display:inline-flex!important;position:fixed;top:12px;inset-inline-start:12px;z-index:99997;"+
   "align-items:center;gap:8px;background:"+COLOR+";color:#fff;border:2px solid #fff;border-radius:11px;"+
   "min-height:46px;padding:9px 14px;font:800 14px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer}"+
   /* v37 mobile: sidebar/pro-rail is ONE off-canvas drawer opened by the
      single Menu button (was: full-width block on top AND a Menu button
      that toggled nothing visible). RTL drawer comes from the right. */
   "@media(max-width:900px){"+
   "html body .sidebar,html body .pro-rail{position:fixed!important;top:0;bottom:0;inset-inline-start:0;z-index:99990!important;height:100dvh!important;max-height:100dvh!important;transform:translateX(-110%);transition:transform .22s ease;box-shadow:4px 0 24px rgba(0,0,0,.28)}"+
   "html[dir=rtl] body .sidebar,html[dir=rtl] body .pro-rail{transform:translateX(110%);box-shadow:-4px 0 24px rgba(0,0,0,.28)}"+
   "html body .sidebar.bl-open,html body .sidebar.af-open,html body .sidebar.pro-open,html body .pro-rail.bl-open,html body .pro-rail.af-open,html body .pro-rail.pro-open{transform:translateX(0)!important}"+
   "html body.bl-has-menu{padding-top:66px!important}"+
   /* v55 mobile: sticky topbar (index) scroll par Menu ke neeche chipak
      jata tha aur fixed Menu brand ka agla hissa dhak deta tha
      ("ranleash" nazar aata tha). Brand ko Menu ki width jitna
      inline-start margin do — LTR mein left se, RTL mein right se
      khud hat jata hai, brand hamesha poora nazar aata hai. Sirf
      sticky topbar par lagta hai (bl-sticky-topbar run() me banta hai),
      app pages ka layout nahi badalta. */
   "html body.bl-has-menu.bl-sticky-topbar .topbar>:first-child{margin-inline-start:112px!important}"+
   "html body.bl-has-menu .topbar nav{display:none}"+
   "html body.bl-has-menu.bl-nav-open .topbar nav{display:flex;flex-wrap:wrap;width:100%}"+
   "}";
  (document.head||document.documentElement).appendChild(s);
}
function sidebars(){return Array.prototype.slice.call(document.querySelectorAll(".sidebar"));}
function dedupeSidebars(){
  /* v37: never sidebar + pro-rail together (two navs = two menus) */
  var sb=document.querySelector(".sidebar");
  if(sb)document.querySelectorAll(".pro-rail").forEach(function(el){el.remove();});
  var rails=document.querySelectorAll(".pro-rail");
  for(var i=1;i<rails.length;i++)rails[i].remove();
  var list=sidebars(); if(list.length<2)return;
  list.sort(function(a,b){
    var score=function(el){return el.querySelectorAll("a[href]").length-(el.classList.contains("bl-built")?100:0);};
    return score(b)-score(a);});
  list.slice(1).forEach(function(el){el.remove();});
  if(!document.querySelector(".sidebar.bl-built"))document.body.classList.remove("bl-has-built");
}
function buildSidebar(){
  if(document.querySelector(".sidebar,.pro-rail,.side"))return;
  if(BUILD_PAGES.indexOf(page)<0)return;
  var sb=document.createElement("div");sb.className="sidebar bl-built";
  sb.setAttribute("aria-label",APP.toUpperCase()+" menu");
  var html='<div class="brand">Branleash</div><div class="brandsub">'+APP.toUpperCase()+
    ' by Branleash<br>Business, On Your Command.</div>';
  NAV.forEach(function(n){html+='<a href="/'+n[0]+'"'+(n[0]===page?' class="active" aria-current="page"':'')+'><span aria-hidden="true">'+(ICON[n[0]]||"\u2B22")+'</span><span class="bl-nav-label">'+n[1]+'</span></a>';});
  html+='<button type="button" class="logout" style="margin-top:12px;background:transparent;color:#fff;'+
    'border:2px solid #fff;border-radius:10px;min-height:42px;font-weight:800;cursor:pointer" '+
    'onclick="try{logout()}catch(e){location.href=\'/login.html\'}">Logout</button>';
  sb.innerHTML=html;document.body.appendChild(sb);
  document.body.classList.add("bl-has-built");
}
function menuButtons(){
  var seen=[],out=[];
  ["#proMenuBtn","#afMenuBtn","#blMenuBtn",".pro-menu-btn","#burger",".v27-burger",".v28-burger"].forEach(function(sel){
    document.querySelectorAll(sel).forEach(function(b){if(seen.indexOf(b)<0){seen.push(b);out.push(b);}});});
  /* koi bhi fixed/top-level "Menu" button (id kuch bhi ho) duplicate hai */
  document.querySelectorAll("button,[role=button]").forEach(function(b){
    if(seen.indexOf(b)>=0)return;
    var txt=(b.textContent||"").replace(/\s+/g," ").trim().toLowerCase();
    var aria=(b.getAttribute("aria-label")||"").toLowerCase();
    if(txt!=="menu"&&txt!=="\u0645\u06CC\u0646\u0648"&&aria!=="open menu"&&aria.indexOf("\u0645\u06CC\u0646\u0648")<0)return;
    var fixed=false;
    try{var cs=getComputedStyle(b);fixed=(cs.position==="fixed"||cs.position==="sticky");}catch(e){}
    if(fixed||b.parentNode===document.body){seen.push(b);out.push(b);}
  });
  out.sort(function(a,b){return (a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING)?-1:1;});
  return out;
}

function ensureLabels(){
  document.querySelectorAll(".sidebar a,.pro-rail a,.sidebar .logout").forEach(function(el){
    var href=(el.getAttribute("href")||"").split("/").pop().split("#")[0].split("?")[0];
    var lab=el.querySelector(".rail-label,.bl-nav-label");
    var txt=(el.textContent||"").replace(/\s+/g," ").trim();
    /* strip leading emoji/icon chars to see if a real label remains */
    var bare=txt.replace(/^[\s\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D\u2192\u2190]+/u,"").trim();
    if(!bare||/^(menu|\u0645\u06CC\u0646\u0648)$/i.test(bare)){
      var name=REAL[href]||el.getAttribute("aria-label")||el.getAttribute("title")||"";
      if(!name){var h=href.replace(/\.html.*$/,"").replace(/[-_]/g," ");
        name=h?h.replace(/\b\w/g,function(c){return c.toUpperCase();}):"Dashboard";}
      if(!lab){lab=document.createElement("span");lab.className="bl-nav-label";el.appendChild(lab);}
      lab.textContent=name;
      if(!el.getAttribute("aria-label"))el.setAttribute("aria-label",name);
    }
    /* icon lazmi: SVG (audit-fix) ya emoji span; dono na hon to lagao */
    if(el.tagName==="A"&&!el.querySelector("svg")&&
       !/^[\s\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u.test(txt)){
      var ic=document.createElement("span");
      ic.setAttribute("aria-hidden","true");ic.className="bl-nav-icon";
      ic.textContent=ICON[href]||"\u2B22";
      el.insertBefore(ic,el.firstChild);
    }
  });
}
function ensureNav(){
  /* v37: static sidebar me QR Generator/Loyalty/E-Sign/Hub nahi thay, pro-rail
     me Reviews/Licence nahi thay — har nav me wohi asal naam+icon. */
  var want=["qr-menu.html","loyalty.html","esign.html","data-analyst.html","reviews.html","licence.html","hub.html"];
  document.querySelectorAll(".sidebar,.pro-rail").forEach(function(bar){
    want.forEach(function(h){
      if(bar.querySelector('a[href="/'+h+'"],a[href="'+h+'"]'))return;
      var a=document.createElement("a");a.href="/"+h;
      if(h===page){a.className=bar.classList.contains("pro-rail")?"on":"active";
        a.setAttribute("aria-current","page");}
      a.innerHTML='<span aria-hidden="true">'+(ICON[h]||"\u2B22")+
        '</span><span class="bl-nav-label">'+REAL[h]+"</span>";
      var before=bar.querySelector('a[href="/subscription.html"],a[href="subscription.html"]')||
                 bar.querySelector(".logout");
      if(before&&before.parentNode===bar)bar.insertBefore(a,before);
      else bar.appendChild(a);
    });
  });
}
function dedupeMenu(){
  var btns=menuButtons(); if(btns.length<2)return;
  var keep=document.getElementById("blMenuBtn")||btns[0];
  btns=btns.filter(function(b){return b!==keep;});
  btns.forEach(function(b){
    if(b.id==="afMenuBtn"){var c=document.getElementById("afDrawerClose");if(c)c.remove();}
    if(b.id==="proMenuBtn"){var sc=document.getElementById("proScrim");if(sc)sc.remove();}
    b.remove();});
  return keep;
}
function ensureMenu(){
  if(menuButtons().length){
    document.body.classList.add("bl-has-menu");return;}
  var sb=document.querySelector(".sidebar,.pro-rail");
  var topNav=document.querySelector(".topbar nav");
  if(!sb&&!topNav)return;
  if(document.documentElement.classList.contains("bl-public-hide"))return;
  var b=document.createElement("button");b.id="blMenuBtn";b.type="button";
  b.setAttribute("aria-label","Open menu");b.setAttribute("aria-expanded","false");
  b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" '+
    'stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>Menu</span>';
  function setOpen(open){
    if(sb){sb.classList.toggle("bl-open",open);
      sb.classList.toggle("af-open",open);sb.classList.toggle("pro-open",open);}
    document.body.classList.toggle("pro-nav-open",open);
    document.body.classList.toggle("bl-nav-open",open);
    b.setAttribute("aria-expanded",open?"true":"false");}
  b.addEventListener("click",function(){
    setOpen(!(sb?sb.classList.contains("bl-open")
                :document.body.classList.contains("bl-nav-open")));});
  if(sb)sb.addEventListener("click",function(e){
    if(e.target.closest&&e.target.closest("a"))setOpen(false);});
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape")setOpen(false);});
  document.body.appendChild(b);
  document.body.classList.add("bl-has-menu");
}
function visibility(){
  var sb=document.querySelector(".sidebar,.pro-rail");
  var hide=sb&&PUBLIC_HIDE.indexOf(page)>=0&&!signedIn();
  document.documentElement.classList.toggle("bl-public-hide",!!hide);
  if(sb&&!hide){
    /* app page: sidebar wapas, chahe kisi layer ne logged-out samjha ho */
    document.documentElement.classList.remove("bl-logged-out");
    if(document.body)document.body.classList.remove("bl-logged-out");
    if(sb.style.display==="none")sb.style.display="";
    if(sb.style.visibility==="hidden")sb.style.visibility="";
  }
}

/* 6) Sidebar text hamesha parha jaye (owner screenshot: green par kaale naam).
   Asal wajah: background aik layer pin karti thi (gehra green), text doosri
   layer owner colour se gintee thi — owner rang halka/teal ho to text kaala
   ban jata tha aur gehre background par ghayab. Ab yeh aakhri layer asal
   rendered background naapti hai: darmiyana rang ho to use gehra karke safed
   text, gehra ho to safed text, halka sidebar (Branleash AI) ho to kaala
   text. Inline !important hai, koi stylesheet layer ise ulta nahi sakti. */
function blParseRGB(s){s=String(s||"");
  var m=/color\((?:srgb|display-p3)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\)/.exec(s);
  if(m){if(m[4]!==undefined&&parseFloat(m[4])===0)return null;
    return [parseFloat(m[1])*255,parseFloat(m[2])*255,parseFloat(m[3])*255];}
  m=/rgba?\(([^)]+)\)/.exec(s);
  if(m){var p=m[1].replace(/\//g," ").split(/[,\s]+/).filter(Boolean).map(function(x){
      return x.indexOf("%")>-1?parseFloat(x)*2.55:parseFloat(x);});
    if(p.length>3&&p[3]===0)return null;return p.slice(0,3);}
  m=/hsla?\(([^)]+)\)/.exec(s);
  if(m){var q=m[1].replace(/\//g," ").split(/[,\s]+/).filter(Boolean);
    if(q.length>3&&parseFloat(q[3])===0)return null;
    var h=((parseFloat(q[0])%360)+360)%360/360,
        sat=parseFloat(q[1])/100,li=parseFloat(q[2])/100;
    function hue(p2,q2,t){if(t<0)t+=1;if(t>1)t-=1;
      if(t<1/6)return p2+(q2-p2)*6*t;if(t<1/2)return q2;
      if(t<2/3)return p2+(q2-p2)*(2/3-t)*6;return p2;}
    if(sat===0)return [li*255,li*255,li*255];
    var qv=li<0.5?li*(1+sat):li+sat-li*sat,pv=2*li-qv;
    return [hue(pv,qv,h+1/3)*255,hue(pv,qv,h)*255,hue(pv,qv,h-1/3)*255];}
  return null;}

var built=false;
function markStickyTopbar(){
  var tb=document.querySelector(".topbar");
  if(tb&&document.body){var sticky=false;
    try{sticky=getComputedStyle(tb).position==="sticky";}catch(e){}
    document.body.classList.toggle("bl-sticky-topbar",sticky);}
}
function run(){
  try{css();markStickyTopbar();if(!signedIn())document.querySelectorAll(".logout").forEach(function(e){e.remove()});visibility();dedupeSidebars();ensureNav();ensureLabels();dedupeMenu();ensureMenu();ensureLabels();applyContrast();}catch(e){}
}
function runBuild(){
  try{if(!built){buildSidebar();built=!!document.querySelector(".sidebar.bl-built");}run();}catch(e){}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
setTimeout(run,400);setTimeout(runBuild,900);setTimeout(run,1800);setTimeout(run,3500);setTimeout(run,6500);
window.addEventListener("storage",run);
try{var t=null;new MutationObserver(function(ms){if(ms&&ms.length&&ms.every(function(m){return m.type==="attributes"&&m.attributeName!=="style";}))return;clearTimeout(t);t=setTimeout(run,60);})
  .observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["style"]});}catch(e){}
})();

/* ===== BMS v49 Ask AI in every module + dashboard =====
   Plain-language help + command routing + formula/calculation answers.
   On-device only. Money/delete never executed here: approval first.
   Standing rule (owner, 2026-12-22): every software/module gets Ask AI
   like Data Analyst. Other softwares get it on their own turn, one at a
   time — this file only touches BMS. */
(function(){"use strict";
var PAGES={"dashboard.html":"dashboard","modules.html":"dashboard","hrms.html":"hrms","payroll.html":"payroll","accounting.html":"accounting","inventory.html":"inventory","pos.html":"pos","booking.html":"booking","support-desk.html":"support","reports.html":"reports","branches.html":"branches","campaigns.html":"quotation","qr-menu.html":"qrmenu","loyalty.html":"loyalty","esign.html":"esign"};
var page=(location.pathname.split("/").pop()||"dashboard.html").toLowerCase();
if(!PAGES[page])return; /* data-analyst.html already has its own stronger Ask AI */
var cur=PAGES[page];
var hash=(location.hash||"").toLowerCase();
if(page==="inventory.html"&&hash.indexOf("bms17")>-1)cur="supplier";
if(page==="accounting.html"&&hash.indexOf("expense")>-1)cur="expense";
if(page==="hrms.html"&&hash.indexOf("leave")>-1)cur="leave";
var LANGS=["en","ur","ar","fa","hi","bn","es","fr","pt","tr","id","zh","ru","de","ja"];
var lang="en";try{lang=window.__bmsLang||localStorage.getItem("lang")||"en";}catch(e){}
if(LANGS.indexOf(lang)<0)lang="en";
var RTL={ur:1,ar:1,fa:1};
/* UI strings, same order as LANGS. Written directly in the selected
   language — no English fallback, no mixing, no Roman Urdu. */
var T={
title:["Ask AI — help & command","AI سے پوچھیں — مدد اور حکم","اسأل الذكاء الاصطناعي — مساعدة وأوامر","از هوش مصنوعی بپرسید — راهنمایی و فرمان","AI से पूछें — मदद और आदेश","AI-কে জিজ্ঞাসা করুন — সাহায্য ও নির্দেশ","Pregunta a la IA — ayuda y comandos","Demandez à l'IA — aide et commandes","Pergunte à IA — ajuda e comandos","Yapay zekâya sor — yardım ve komut","Tanya AI — bantuan & perintah","问 AI — 帮助与指令","Спросите ИИ — помощь и команды","KI fragen — Hilfe & Befehle","AIに聞く — ヘルプと指示"],
sub:["Not sure? Ask in plain words, or give a command. I explain and take you to the right place.","سمجھ نہ آئے تو سادہ الفاظ میں پوچھیں یا حکم دیں۔ میں سمجھا کر صحیح جگہ لے جاؤں گا۔","غير متأكد؟ اسأل بكلمات بسيطة أو أعطِ أمراً. سأشرح وآخذك إلى المكان الصحيح.","مطمئن نیستید؟ با کلمات ساده بپرسید یا فرمان بدهید. توضیح می‌دهم و به جای درست می‌برم.","समझ न आए तो आसान शब्दों में पूछें या आदेश दें। मैं समझाकर सही जगह ले जाऊँगा।","বুঝতে না পারলে সহজ কথায় জিজ্ঞাসা করুন বা নির্দেশ দিন। আমি বুঝিয়ে সঠিক জায়গায় নিয়ে যাব।","¿No estás seguro? Pregunta con palabras simples o da un comando. Te explico y te llevo al lugar correcto.","Pas sûr ? Demandez simplement ou donnez un ordre. J'explique et je vous mène au bon endroit.","Não tem certeza? Pergunte com palavras simples ou dê um comando. Eu explico e levo você ao lugar certo.","Emin değil misin? Basit kelimelerle sor veya komut ver. Açıklarım ve doğru yere götürürüm.","Tidak yakin? Tanya dengan kata sederhana atau beri perintah. Saya jelaskan dan antar ke tempat yang tepat.","不确定？用简单的话提问，或下指令。我会解释并带您到正确的位置。","Не уверены? Спросите простыми словами или дайте команду. Объясню и отведу в нужное место.","Unsicher? Fragen Sie in einfachen Worten oder geben Sie einen Befehl. Ich erkläre und bringe Sie an den richtigen Ort.","分からないときは簡単な言葉で聞くか、指示してください。説明して正しい場所へ案内します。"],
ph:["Type here… e.g. open payroll, or 15% of 80000","یہاں لکھیں… مثلاً تنخواہ کھولیں، یا 80000 کا 15%","اكتب هنا… مثلاً افتح الرواتب، أو 15% من 80000","اینجا بنویسید… مثلاً حقوق را باز کن، یا 15٪ از 80000","यहाँ लिखें… जैसे वेतन खोलो, या 80000 का 15%","এখানে লিখুন… যেমন বেতন খুলুন, বা 80000-এর 15%","Escribe aquí… ej. abre nómina, o 15% de 80000","Écrivez ici… ex. ouvrir la paie, ou 15 % de 80000","Escreva aqui… ex. abrir folha, ou 15% de 80000","Buraya yaz… örn. bordroyu aç, veya 80000'in %15'i","Tulis di sini… mis. buka gaji, atau 15% dari 80000","在此输入…例如打开工资，或 80000 的 15%","Пишите здесь… напр. открой зарплату, или 15% от 80000","Hier schreiben… z. B. Lohn öffnen, oder 15 % von 80000","ここに入力…例：給与を開く、または80000の15%"],
ask:["Ask","پوچھیں","اسأل","بپرس","पूछें","জিজ্ঞাসা","Preguntar","Demander","Perguntar","Sor","Tanya","提问","Спросить","Fragen","聞く"],
voice:["Voice","آواز","صوت","صدا","आवाज़","ভয়েস","Voz","Voix","Voz","Ses","Suara","语音","Голос","Sprache","音声"],
listening:["Listening… speak now","سن رہا ہوں… اب بولیں","أستمع… تحدث الآن","گوش می‌دهم… حالا صحبت کنید","सुन रहा हूँ… अब बोलें","শুনছি… এখন বলুন","Escuchando… habla ahora","J'écoute… parlez","Ouvindo… fale agora","Dinliyorum… şimdi konuş","Mendengarkan… silakan bicara","正在听…请说话","Слушаю… говорите","Ich höre zu… sprechen Sie","聞いています…話してください"],
noVoice:["Voice is not available in this browser. Please type.","اس براؤزر میں آواز دستیاب نہیں۔ براہ کرم لکھیں۔","الصوت غير متاح في هذا المتصفح. يرجى الكتابة.","صدا در این مرورگر در دسترس نیست. لطفاً بنویسید.","इस ब्राउज़र में आवाज़ उपलब्ध नहीं है। कृपया लिखें।","এই ব্রাউজারে ভয়েস নেই। অনুগ্রহ করে লিখুন।","La voz no está disponible en este navegador. Escribe, por favor.","La voix n'est pas disponible dans ce navigateur. Veuillez écrire.","A voz não está disponível neste navegador. Escreva, por favor.","Bu tarayıcıda ses yok. Lütfen yazın.","Suara tidak tersedia di browser ini. Silakan ketik.","此浏览器不支持语音，请打字。","Голос недоступен в этом браузере. Пожалуйста, напишите.","Sprache ist in diesem Browser nicht verfügbar. Bitte schreiben.","このブラウザでは音声が使えません。入力してください。"],
how:["How do I use {m}?","{m} کیسے استعمال کروں؟","كيف أستخدم {m}؟","چطور از {m} استفاده کنم؟","{m} कैसे इस्तेमाल करूँ?","{m} কীভাবে ব্যবহার করব?","¿Cómo uso {m}?","Comment utiliser {m} ?","Como uso {m}?","{m} nasıl kullanılır?","Bagaimana cara memakai {m}?","如何使用{m}？","Как пользоваться: {m}?","Wie nutze ich {m}?","{m}の使い方は？"],
first:["What do I do first in {m}?","{m} میں سب سے پہلے کیا کروں؟","ما أول خطوة في {m}؟","در {m} اول چه کار کنم؟","{m} में सबसे पहले क्या करूँ?","{m}-এ প্রথমে কী করব?","¿Qué hago primero en {m}?","Par quoi commencer dans {m} ?","O que faço primeiro em {m}?","{m} içinde önce ne yapmalıyım?","Apa yang pertama di {m}?","在{m}中先做什么？","Что сделать первым: {m}?","Was mache ich zuerst in {m}?","{m}で最初に何をしますか？"],
calcChip:["What calculations can I ask?","کون سے حساب پوچھ سکتا ہوں؟","ما الحسابات التي يمكنني طلبها؟","چه محاسبه‌هایی می‌توانم بپرسم؟","कौन-सी गणना पूछ सकता हूँ?","কী কী হিসাব জিজ্ঞাসা করতে পারি?","¿Qué cálculos puedo pedir?","Quels calculs puis-je demander ?","Quais cálculos posso pedir?","Hangi hesapları sorabilirim?","Perhitungan apa yang bisa saya tanya?","我可以问哪些计算？","Какие расчёты можно спросить?","Welche Berechnungen kann ich fragen?","どんな計算を聞けますか？"],
tryEx:["Try: {x}","آزمائیں: {x}","جرّب: {x}","امتحان کنید: {x}","आज़माएँ: {x}","চেষ্টা করুন: {x}","Prueba: {x}","Essayez : {x}","Experimente: {x}","Dene: {x}","Coba: {x}","试试：{x}","Попробуйте: {x}","Versuch: {x}","試す：{x}"],
openBtn:["Open {m}","{m} کھولیں","افتح {m}","{m} را باز کن","{m} खोलें","{m} খুলুন","Abrir {m}","Ouvrir {m}","Abrir {m}","{m} aç","Buka {m}","打开{m}","Открыть: {m}","{m} öffnen","{m}を開く"],
steps:["Simple steps: 1) Open {m}. 2) Add your first record with the add button. 3) Check the list and totals. 4) Ask me anytime if a word is not clear.","آسان مراحل: 1) {m} کھولیں۔ 2) شامل کریں بٹن سے پہلا ریکارڈ ڈالیں۔ 3) فہرست اور مجموعے دیکھیں۔ 4) کوئی لفظ سمجھ نہ آئے تو مجھ سے پوچھیں۔","خطوات بسيطة: 1) افتح {m}. 2) أضف أول سجل بزر الإضافة. 3) تحقق من القائمة والمجاميع. 4) اسألني في أي وقت إذا لم تفهم كلمة.","گام‌های ساده: 1) {m} را باز کنید. 2) با دکمه افزودن اولین رکورد را وارد کنید. 3) فهرست و جمع‌ها را بررسی کنید. 4) هر وقت کلمه‌ای روشن نبود از من بپرسید.","आसान चरण: 1) {m} खोलें। 2) जोड़ें बटन से पहला रिकॉर्ड डालें। 3) सूची और कुल देखें। 4) कोई शब्द समझ न आए तो मुझसे पूछें।","সহজ ধাপ: 1) {m} খুলুন। 2) যোগ বোতামে প্রথম রেকর্ড দিন। 3) তালিকা ও মোট দেখুন। 4) কোনো শব্দ বুঝতে না পারলে আমাকে জিজ্ঞাসা করুন।","Pasos simples: 1) Abre {m}. 2) Añade tu primer registro con el botón de añadir. 3) Revisa la lista y los totales. 4) Pregúntame si una palabra no está clara.","Étapes simples : 1) Ouvrez {m}. 2) Ajoutez votre premier enregistrement avec le bouton d'ajout. 3) Vérifiez la liste et les totaux. 4) Demandez-moi si un mot n'est pas clair.","Passos simples: 1) Abra {m}. 2) Adicione o primeiro registo com o botão de adicionar. 3) Veja a lista e os totais. 4) Pergunte-me se alguma palavra não estiver clara.","Basit adımlar: 1) {m} aç. 2) Ekle düğmesiyle ilk kaydı gir. 3) Liste ve toplamları kontrol et. 4) Anlaşılmayan kelime olursa bana sor.","Langkah sederhana: 1) Buka {m}. 2) Tambah catatan pertama dengan tombol tambah. 3) Periksa daftar dan total. 4) Tanya saya jika ada kata yang tidak jelas.","简单步骤：1) 打开{m}。2) 用添加按钮录入第一条记录。3) 查看列表和总计。4) 有不懂的词随时问我。","Простые шаги: 1) Откройте {m}. 2) Добавьте первую запись кнопкой добавления. 3) Проверьте список и итоги. 4) Спрашивайте, если слово непонятно.","Einfache Schritte: 1) {m} öffnen. 2) Ersten Eintrag mit der Hinzufügen-Schaltfläche anlegen. 3) Liste und Summen prüfen. 4) Fragen Sie mich bei unklaren Worten.","簡単な手順：1) {m}を開く。2) 追加ボタンで最初の記録を入れる。3) 一覧と合計を確認。4) 分からない言葉は聞いてください。"],
routed:["This belongs to {m}. Tap the button and I will take you there.","یہ {m} کا کام ہے۔ بٹن دبائیں، میں وہاں لے جاتا ہوں۔","هذا يخص {m}. اضغط الزر وسآخذك إلى هناك.","این مربوط به {m} است. دکمه را بزنید تا شما را به آنجا ببرم.","यह {m} का काम है। बटन दबाएँ, मैं वहाँ ले चलता हूँ।","এটি {m}-এর কাজ। বোতাম টিপুন, আমি সেখানে নিয়ে যাব।","Esto pertenece a {m}. Toca el botón y te llevo allí.","Cela relève de {m}. Touchez le bouton et je vous y emmène.","Isto pertence a {m}. Toque no botão e levo você até lá.","Bu, {m} ile ilgili. Düğmeye dokun, seni oraya götüreyim.","Ini milik {m}. Ketuk tombolnya dan saya antar ke sana.","这属于{m}。点按钮，我带您过去。","Это относится к {m}. Нажмите кнопку, и я отведу вас туда.","Das gehört zu {m}. Tippen Sie auf die Schaltfläche, ich bringe Sie dorthin.","これは{m}の仕事です。ボタンを押すと案内します。"],
approval:["This changes money or deletes data, so I will not do it directly. Check it in Approvals and confirm there first.","اس سے پیسے بدلتے ہیں یا ڈیٹا مٹتا ہے، اس لیے میں براہ راست نہیں کروں گا۔ پہلے منظوریوں میں دیکھ کر تصدیق کریں۔","هذا يغيّر المال أو يحذف بيانات، لذا لن أنفذه مباشرة. تحقق في الموافقات وأكّد هناك أولاً.","این پول را تغییر می‌دهد یا داده را حذف می‌کند، پس مستقیم انجام نمی‌دهم. اول در تأییدها بررسی و تأیید کنید.","इससे पैसा बदलता है या डेटा मिटता है, इसलिए मैं सीधे नहीं करूँगा। पहले अनुमोदन में देखकर पुष्टि करें।","এতে টাকা বদলায় বা তথ্য মুছে যায়, তাই আমি সরাসরি করব না। আগে অনুমোদনে দেখে নিশ্চিত করুন।","Esto cambia dinero o borra datos, así que no lo haré directamente. Revísalo en Aprobaciones y confirma allí primero.","Cela modifie l'argent ou supprime des données, je ne le ferai donc pas directement. Vérifiez dans Approbations et confirmez d'abord.","Isto muda dinheiro ou apaga dados, por isso não farei diretamente. Verifique em Aprovações e confirme primeiro.","Bu para değiştirir veya veri siler, bu yüzden doğrudan yapmam. Önce Onaylar'da kontrol edip onaylayın.","Ini mengubah uang atau menghapus data, jadi tidak saya lakukan langsung. Periksa di Persetujuan dan konfirmasi dulu.","这会改变金额或删除数据，所以我不会直接执行。请先在审批中检查并确认。","Это меняет деньги или удаляет данные, поэтому напрямую не выполню. Сначала проверьте в согласованиях и подтвердите.","Das ändert Geld oder löscht Daten, daher mache ich es nicht direkt. Prüfen und bestätigen Sie zuerst unter Genehmigungen.","お金が変わるかデータが消えるため、直接は実行しません。まず承認で確認してください。"],
notFound:["I could not match that. Try a module name, like payroll or inventory, or a calculation, like 20% discount on 5000.","یہ سمجھ نہیں آیا۔ کسی ماڈیول کا نام لکھیں، جیسے تنخواہ یا انوینٹری، یا حساب لکھیں، جیسے 5000 پر 20% رعایت۔","لم أفهم ذلك. جرّب اسم وحدة، مثل الرواتب أو المخزون، أو حساباً مثل خصم 20% على 5000.","متوجه نشدم. نام یک بخش را بنویسید، مثل حقوق یا انبار، یا محاسبه‌ای مثل 20٪ تخفیف روی 5000.","यह समझ नहीं आया। किसी मॉड्यूल का नाम लिखें, जैसे वेतन या स्टॉक, या गणना लिखें, जैसे 5000 पर 20% छूट।","বুঝতে পারিনি। কোনো মডিউলের নাম লিখুন, যেমন বেতন বা স্টক, বা হিসাব লিখুন, যেমন 5000-এ 20% ছাড়।","No lo entendí. Prueba un módulo, como nómina o inventario, o un cálculo, como 20% de descuento en 5000.","Je n'ai pas compris. Essayez un module, comme paie ou stock, ou un calcul, comme 20 % de remise sur 5000.","Não entendi. Tente um módulo, como folha ou estoque, ou um cálculo, como 20% de desconto em 5000.","Anlayamadım. Bordro veya stok gibi bir modül adı, ya da 5000'e %20 indirim gibi bir hesap yazın.","Saya tidak paham. Coba nama modul, seperti gaji atau stok, atau perhitungan, seperti diskon 20% dari 5000.","我没理解。试试模块名称，如工资或库存，或计算，如 5000 打八折。","Не понял. Попробуйте название модуля, например зарплата или склад, или расчёт, например скидка 20% на 5000.","Nicht verstanden. Versuchen Sie einen Modulnamen wie Lohn oder Lager, oder eine Berechnung wie 20 % Rabatt auf 5000.","分かりませんでした。給与や在庫などのモジュール名、または5000の20%割引のような計算を試してください。"],
result:["Result: {r}","نتیجہ: {r}","النتيجة: {r}","نتیجه: {r}","परिणाम: {r}","ফলাফল: {r}","Resultado: {r}","Résultat : {r}","Resultado: {r}","Sonuç: {r}","Hasil: {r}","结果：{r}","Результат: {r}","Ergebnis: {r}","結果：{r}"],
howCalc:["How: {e}","طریقہ: {e}","الطريقة: {e}","روش: {e}","तरीका: {e}","পদ্ধতি: {e}","Cómo: {e}","Méthode : {e}","Como: {e}","Nasıl: {e}","Caranya: {e}","方法：{e}","Как: {e}","So geht's: {e}","方法：{e}"],
formulaHelp:["Ask calculations in plain words: percent, discount, tax, salary after tax, margin, ROI, average, growth, interest, break-even, commission, split a bill. Example: salary 80000 tax 15%.","سادہ الفاظ میں حساب پوچھیں: فیصد، رعایت، ٹیکس، ٹیکس کے بعد تنخواہ، منافع کی شرح، سرمایہ کاری پر منافع، اوسط، بڑھوتری، سود، بریک ایون، کمیشن، بل تقسیم۔ مثال: تنخواہ 80000 ٹیکس 15%۔","اسأل الحسابات بكلمات بسيطة: نسبة، خصم، ضريبة، الراتب بعد الضريبة، هامش، عائد الاستثمار، متوسط، نمو، فائدة، نقطة التعادل، عمولة، تقسيم فاتورة. مثال: راتب 80000 ضريبة 15%.","محاسبه را با کلمات ساده بپرسید: درصد، تخفیف، مالیات، حقوق پس از مالیات، حاشیه سود، بازده سرمایه، میانگین، رشد، بهره، نقطه سربه‌سر، کمیسیون، تقسیم صورت‌حساب. مثال: حقوق 80000 مالیات 15٪.","आसान शब्दों में गणना पूछें: प्रतिशत, छूट, कर, कर के बाद वेतन, मार्जिन, निवेश पर लाभ, औसत, वृद्धि, ब्याज, ब्रेक-ईवन, कमीशन, बिल बाँटना। उदाहरण: वेतन 80000 कर 15%।","সহজ কথায় হিসাব জিজ্ঞাসা করুন: শতাংশ, ছাড়, কর, করের পর বেতন, মার্জিন, বিনিয়োগে লাভ, গড়, বৃদ্ধি, সুদ, ব্রেক-ইভেন, কমিশন, বিল ভাগ। উদাহরণ: বেতন 80000 কর 15%।","Pide cálculos con palabras simples: porcentaje, descuento, impuesto, salario tras impuesto, margen, ROI, promedio, crecimiento, interés, punto de equilibrio, comisión, dividir una cuenta. Ejemplo: salario 80000 impuesto 15%.","Demandez des calculs simplement : pourcentage, remise, taxe, salaire après taxe, marge, ROI, moyenne, croissance, intérêt, seuil de rentabilité, commission, partager une addition. Exemple : salaire 80000 taxe 15 %.","Peça cálculos com palavras simples: percentagem, desconto, imposto, salário após imposto, margem, ROI, média, crescimento, juros, ponto de equilíbrio, comissão, dividir uma conta. Exemplo: salário 80000 imposto 15%.","Hesapları basit kelimelerle sor: yüzde, indirim, vergi, vergi sonrası maaş, marj, ROI, ortalama, büyüme, faiz, başabaş, komisyon, hesabı bölüşme. Örnek: maaş 80000 vergi %15.","Tanya perhitungan dengan kata sederhana: persen, diskon, pajak, gaji setelah pajak, margin, ROI, rata-rata, pertumbuhan, bunga, titik impas, komisi, bagi tagihan. Contoh: gaji 80000 pajak 15%.","用简单的话问计算：百分比、折扣、税、税后工资、利润率、投资回报、平均、增长、利息、盈亏平衡、佣金、分账。例如：工资 80000 税 15%。","Спрашивайте расчёты простыми словами: процент, скидка, налог, зарплата после налога, маржа, ROI, среднее, рост, проценты, безубыточность, комиссия, разделить счёт. Пример: зарплата 80000 налог 15%.","Fragen Sie Berechnungen in einfachen Worten: Prozent, Rabatt, Steuer, Gehalt nach Steuer, Marge, ROI, Durchschnitt, Wachstum, Zinsen, Gewinnschwelle, Provision, Rechnung teilen. Beispiel: Gehalt 80000 Steuer 15 %.","簡単な言葉で計算を聞けます：パーセント、割引、税、税引後給与、利益率、ROI、平均、成長、利息、損益分岐、手数料、割り勘。例：給与80000 税15%。"],
moduleLabel:["Module","ماڈیول","الوحدة","بخش","मॉड्यूल","মডিউল","Módulo","Module","Módulo","Modül","Modul","模块","Модуль","Modul","モジュール"],
dashName:["Dashboard","ڈیش بورڈ","لوحة المعلومات","داشبورد","डैशबोर्ड","ড্যাশবোর্ড","Panel","Tableau de bord","Painel","Panel","Dasbor","仪表盘","Панель","Übersicht","ダッシュボード"],
dashPurpose:["Your whole business at a glance","آپ کا پورا کاروبار ایک نظر میں","عملك كله في لمحة","همه کسب‌وکار شما در یک نگاه","आपका पूरा व्यवसाय एक नज़र में","এক নজরে আপনার পুরো ব্যবসা","Todo tu negocio de un vistazo","Toute votre entreprise en un coup d'œil","Todo o seu negócio num olhar","İşletmenizin tamamı tek bakışta","Seluruh bisnis Anda sekilas","您的整个业务一目了然","Весь ваш бизнес с первого взгляда","Ihr ganzes Geschäft auf einen Blick","ビジネス全体を一目で"],
safe:["Money and delete actions always need your approval first.","پیسے اور حذف کے کاموں کے لیے ہمیشہ پہلے آپ کی منظوری لازم ہے۔","إجراءات المال والحذف تحتاج دائماً موافقتك أولاً.","کارهای پولی و حذف همیشه اول به تأیید شما نیاز دارند.","पैसे और हटाने के कामों के लिए हमेशा पहले आपकी मंज़ूरी चाहिए।","টাকা ও মোছার কাজে সবসময় আগে আপনার অনুমোদন লাগবে।","Las acciones de dinero y borrado siempre necesitan tu aprobación primero.","Les actions d'argent et de suppression exigent toujours votre approbation d'abord.","Ações de dinheiro e exclusão sempre precisam da sua aprovação primeiro.","Para ve silme işlemleri her zaman önce onayınızı ister.","Tindakan uang dan hapus selalu butuh persetujuan Anda dulu.","金额和删除操作始终需要您先批准。","Действия с деньгами и удалением всегда требуют вашего одобрения.","Geld- und Löschaktionen brauchen immer zuerst Ihre Genehmigung.","お金と削除の操作は常に先に承認が必要です。"],
wTax:["tax","ٹیکس","ضريبة","مالیات","कर","কর","impuesto","taxe","imposto","vergi","pajak","税","налог","Steuer","税"],
wDiscount:["discount","رعایت","خصم","تخفیف","छूट","ছাড়","descuento","remise","desconto","indirim","diskon","折扣","скидка","Rabatt","割引"],
wProfit:["profit","منافع","ربح","سود","लाभ","লাভ","beneficio","profit","lucro","kâr","laba","利润","прибыль","Gewinn","利益"],
wMargin:["margin","منافع کی شرح","هامش","حاشیه سود","मार्जिन","মার্জিন","margen","marge","margem","marj","margin","利润率","маржа","Marge","利益率"],
wAverage:["average","اوسط","متوسط","میانگین","औसत","গড়","promedio","moyenne","média","ortalama","rata-rata","平均","среднее","Durchschnitt","平均"],
wGrowth:["growth","بڑھوتری","نمو","رشد","वृद्धि","বৃদ্ধি","crecimiento","croissance","crescimento","büyüme","pertumbuhan","增长","рост","Wachstum","成長"],
wInterest:["interest","سود","فائدة","بهره","ब्याज","সুদ","interés","intérêt","juros","faiz","bunga","利息","проценты","Zinsen","利息"],
wNet:["net salary","خالص تنخواہ","صافي الراتب","حقوق خالص","शुद्ध वेतन","নিট বেতন","salario neto","salaire net","salário líquido","net maaş","gaji bersih","净工资","чистая зарплата","Nettogehalt","手取り給与"],
wEach:["each person","ہر شخص","كل شخص","هر نفر","प्रति व्यक्ति","প্রতি জন","cada persona","par personne","cada pessoa","kişi başı","per orang","每人","на человека","pro Person","1人あたり"],
wBreakEven:["break-even units","بریک ایون اکائیاں","وحدات التعادل","واحد سربه‌سر","ब्रेक-ईवन इकाइयाँ","ব্রেক-ইভেন একক","unidades de equilibrio","unités au seuil","unidades de equilíbrio","başabaş adedi","unit titik impas","盈亏平衡数量","единиц безубыточности","Break-even-Stück","損益分岐数量"],
executed:["Done — action completed.","ہو گیا — کام مکمل۔","تم — اكتمل الإجراء.","انجام شد — اقدام کامل شد.","हो गया — कार्य पूरा।","হয়ে গেছে — কাজ সম্পন্ন।","Hecho — acción completada.","Fait — action terminée.","Feito — ação concluída.","Tamam — işlem tamamlandı.","Selesai — tindakan selesai.","完成 — 操作已完成。","Готово — действие выполнено.","Erledigt — Aktion abgeschlossen.","完了 — アクションが完了しました。"],
confirmBtn:["Confirm — do it","تصدیق — کر دیں","تأكيد — نفّذ","تأیید — انجام بده","पुष्टि — करें","নিশ্চিত — করুন","Confirmar — hacerlo","Confirmer — le faire","Confirmar — fazer","Onayla — yap","Konfirmasi — lakukan","确认 — 执行","Подтвердить — выполнить","Bestätigen — ausführen","確認 — 実行"],
cancelBtn:["Cancel","منسوخ","إلغاء","لغو","रद्द करें","বাতিল","Cancelar","Annuler","Cancelar","İptal","Batal","取消","Отмена","Abbrechen","キャンセル"],
approvalCard:["Approval needed first. Nothing has happened yet. Confirm only if this is exactly right:","پہلے منظوری لازم ہے۔ ابھی کچھ نہیں ہوا۔ صرف تب تصدیق کریں جب یہ بالکل درست ہو:","الموافقة مطلوبة أولاً. لم يحدث شيء بعد. أكّد فقط إن كان هذا صحيحاً تماماً:","ابتدا تأیید لازم است. هنوز چیزی نشده. فقط اگر دقیقاً درست است تأیید کنید:","पहले अनुमोदन ज़रूरी है। अभी कुछ नहीं हुआ। केवल तभी पुष्टि करें जब यह बिल्कुल सही हो:","আগে অনুমোদন দরকার। এখনো কিছু হয়নি। ঠিক হলেই নিশ্চিত করুন:","Se necesita aprobación primero. Aún no ha pasado nada. Confirme solo si es exacto:","Approbation d'abord. Rien ne s'est encore passé. Confirmez seulement si c'est exact :","Aprovação primeiro. Nada aconteceu ainda. Confirme só se estiver exato:","Önce onay gerekli. Henüz bir şey olmadı. Yalnızca tam doğruysa onaylayın:","Persetujuan dulu. Belum ada yang terjadi. Konfirmasi hanya jika tepat:","需要先批准。尚未发生任何事。仅当完全正确时才确认：","Сначала нужно подтверждение. Пока ничего не произошло. Подтверждайте, только если всё точно:","Zuerst Genehmigung nötig. Noch ist nichts geschehen. Nur bestätigen, wenn exakt richtig:","まず承認が必要です。まだ何も起きていません。正確な場合のみ確認してください："],
notExecuted:["Not executed — I could not find that record/button on this page. Nothing was changed.","نہیں ہوا — اس صفحے پر وہ ریکارڈ/بٹن نہیں ملا۔ کچھ نہیں بدلا۔","لم يُنفّذ — لم أجد ذلك السجل/الزر في هذه الصفحة. لم يتغير شيء.","اجرا نشد — آن رکورد/دکمه در این صفحه یافت نشد. چیزی تغییر نکرد.","नहीं हुआ — इस पृष्ठ पर वह रिकॉर्ड/बटन नहीं मिला। कुछ नहीं बदला।","হয়নি — এই পেজে সেই রেকর্ড/বোতাম পাওয়া যায়নি। কিছু বদলায়নি।","No ejecutado — no encontré ese registro/botón aquí. Nada cambió.","Non exécuté — enregistrement/bouton introuvable ici. Rien n'a changé.","Não executado — registro/botão não encontrado aqui. Nada mudou.","Çalıştırılmadı — bu sayfada o kayıt/düğme bulunamadı. Hiçbir şey değişmedi.","Tidak dijalankan — catatan/tombol itu tidak ditemukan di halaman ini. Tidak ada yang berubah.","未执行 — 在此页找不到该记录/按钮。没有任何改变。","Не выполнено — запись/кнопка не найдена на этой странице. Ничего не изменилось.","Nicht ausgeführt — Datensatz/Button hier nicht gefunden. Nichts geändert.","未実行 — このページにその記録/ボタンが見つかりません。何も変わっていません。"],
exported:["Exported the table on this page as CSV.","اس صفحے کی جدول CSV میں بھیج دی۔","تم تصدير جدول هذه الصفحة CSV.","جدول این صفحه CSV صادر شد.","इस पृष्ठ की तालिका CSV में भेजी।","এই পেজের টেবিল CSV রপ্তানি হয়েছে।","Tabla de esta página exportada como CSV.","Tableau de cette page exporté en CSV.","Tabela desta página exportada como CSV.","Bu sayfadaki tablo CSV olarak dışa aktarıldı.","Tabel halaman ini diekspor sebagai CSV.","已将此页表格导出为 CSV。","Таблица этой страницы экспортирована в CSV.","Tabelle dieser Seite als CSV exportiert.","このページの表をCSVに書き出しました。"],
opening:["Opening","کھول رہا ہوں","أفتح","باز می‌کنم","खोल रहा हूँ","খুলছি","Abriendo","Ouverture","Abrindo","Açılıyor","Membuka","正在打开","Открываю","Öffne","開いています"],
approvalsName:["Approvals","منظوریاں","الموافقات","تأییدها","अनुमोदन","অনুমোদন","Aprobaciones","Approbations","Aprovações","Onaylar","Persetujuan","审批","Согласования","Genehmigungen","承認"]
};
function t(k,m,x){var a=T[k]||[];var s=a[LANGS.indexOf(lang)]||a[0]||k;if(m)s=s.split("{m}").join(m);if(x!==undefined){s=s.split("{x}").join(x).split("{r}").join(x).split("{e}").join(x);}return s;}
/* id, page+hash, segtab key, icon, keywords (EN + Roman Urdu input only),
   formula example chip query + numeric label */
var MODS=[
["analyst","data-analyst.html","segtab_analyst","📊","data analysis analyst graph chart forecast","margin cost 700 price 1000","(1000−700)÷1000×100"],
["hrms","hrms.html","segtab_hrms","👥","hrms staff employee mulazim attendance hazri department","average 12000 15000 18000","(12000+15000+18000)÷3"],
["payroll","payroll.html","segtab_payroll","💵","payroll salary tankhwah wages pay slip","salary 80000 tax 15%","80000 − 15%"],
["accounting","accounting.html","segtab_accounting","🧾","accounting invoice ledger bill tax hisaab kitab","tax 17% on 10000","10000 + 17%"],
["inventory","inventory.html","segtab_inventory","📦","inventory stock godam product item","200 x 450","200 × 450"],
["pos","pos.html","segtab_pos","🛒","pos sale counter checkout dukaan","discount 20% on 5000","5000 − 20%"],
["booking","booking.html","segtab_booking","📅","booking appointment schedule time slot","12 x 500","12 × 500"],
["support","support-desk.html","segtab_support","🎧","support ticket complaint shikayat help desk","45 / 50 x 100","45 ÷ 50 × 100"],
["reports","reports.html","segtab_reports","📈","reports report profit sales summary","growth from 100000 to 145000","(145000−100000)÷100000×100"],
["branches","branches.html","segtab_branches","🏢","branch branches shakha warehouse transfer","3 x 25000","3 × 25000"],
["supplier","inventory.html#bms17Inventory","segtab_supplier","🚚","supplier purchase khareed grn vendor","commission 5% of 200000","200000 × 5%"],
["quotation","campaigns.html#bms18Sales","segtab_quotation","📄","quotation quote estimate rate","discount 5% on 15000","15000 − 5%"],
["expense","accounting.html#expenses","segtab_expense","💸","expense kharcha rent bill cost","total 45000 12000 8000","45000+12000+8000"],
["leave","hrms.html#leave","segtab_leave","🕐","leave chutti shift roster holiday","26 x 8","26 × 8"],
["qrmenu","qr-menu.html","segtab_qrmenu","🔲","qr code generator product link whatsapp payment wifi contact location text menu label barcode scan restaurant khana","split 3600 among 4","3600 ÷ 4"],
["loyalty","loyalty.html","segtab_loyalty","⭐","loyalty points reward customer","2% of 25000","25000 × 2%"],
["esign","esign.html","segtab_esign","✍️","esign sign signature dastakhat document","roi investment 50000 return 65000","(65000−50000)÷50000×100"]
];
function modName(id){if(id==="dashboard")return t("dashName");
 for(var i=0;i<MODS.length;i++)if(MODS[i][0]===id){var k=MODS[i][2];
  try{if(typeof LM_LANG!=="undefined"&&LM_LANG[lang]&&LM_LANG[lang][k])return LM_LANG[lang][k].replace(/^[^A-Za-z\u00C0-\uFFFF]+/,"");}catch(e){}
  return k.replace("segtab_","");}
 return id;}
function modPurpose(id){if(id==="dashboard")return t("dashPurpose");
 for(var i=0;i<MODS.length;i++)if(MODS[i][0]===id){var k=MODS[i][2]+"_p";
  try{if(typeof LM_LANG!=="undefined"&&LM_LANG[lang]&&LM_LANG[lang][k])return LM_LANG[lang][k];}catch(e){}
  return "";}
 return "";}
function modById(id){for(var i=0;i<MODS.length;i++)if(MODS[i][0]===id)return MODS[i];return null;}
function fmt(n){if(!isFinite(n))return "—";var r=Math.round(n*100)/100;
 return r.toLocaleString("en-US",{maximumFractionDigits:2});}
/* ---------- formula engine (plain language, safe, no eval of words) ---------- */
function nums(s){var m=s.replace(/,/g,"").match(/-?\d+(?:\.\d+)?/g);return m?m.map(Number):[];}
function has(s,words){for(var i=0;i<words.length;i++)if(s.indexOf(words[i])>-1)return true;return false;}
function calc(raw){
 var s=" "+raw.toLowerCase().replace(/,/g,"").replace(/rs\.?|pkr|\$|€|£/g," ")+" ";
 var n=nums(s),pct=null,pm=s.match(/(\d+(?:\.\d+)?)\s*(%|percent|pratishat|feesad)/);
 if(pm)pct=Number(pm[1]);
 var rest=n.filter(function(v){return pct===null||v!==pct;});
 function out(r,eq){return {r:r,eq:eq};}
 /* salary after tax / deductions */
 if(has(s,["salary","tankhwah","tankha","wages","net pay"])&&n.length>=2&&pct!==null){
   var sal=Math.max.apply(null,rest),ded=sal*pct/100,extra=rest.filter(function(v){return v!==sal;}).reduce(function(a,b){return a+b;},0);
   return out(sal-ded-extra,fmt(sal)+" − "+pct+"% ("+fmt(ded)+")"+(extra?" − "+fmt(extra):"")+" = "+fmt(sal-ded-extra)+" ("+t("wNet")+")");}
 /* discount */
 if(has(s,["discount","riayat","chhoot","off on","sale off"])&&pct!==null&&rest.length){
   var a=Math.max.apply(null,rest),d=a*pct/100;
   return out(a-d,fmt(a)+" − "+pct+"% "+t("wDiscount")+" ("+fmt(d)+") = "+fmt(a-d));}
 /* tax added */
 if(has(s,["tax","gst","vat","sales tax"])&&pct!==null&&rest.length){
   var a2=Math.max.apply(null,rest),tx=a2*pct/100;
   return out(a2+tx,fmt(a2)+" + "+pct+"% "+t("wTax")+" ("+fmt(tx)+") = "+fmt(a2+tx));}
 /* margin / markup */
 if(has(s,["margin","markup"])&&n.length>=2){
   var cost=n[0],price=n[1];if(price<=0)return null;
   var mg=(price-cost)/price*100;
   return out(mg,"("+fmt(price)+" − "+fmt(cost)+") ÷ "+fmt(price)+" × 100 = "+fmt(mg)+"% ("+t("wMargin")+", "+t("wProfit")+" "+fmt(price-cost)+")");}
 /* ROI */
 if(has(s,["roi","return on investment","investment"])&&n.length>=2){
   var inv=n[0],ret=n[1];if(inv<=0)return null;var roi=(ret-inv)/inv*100;
   return out(roi,"("+fmt(ret)+" − "+fmt(inv)+") ÷ "+fmt(inv)+" × 100 = "+fmt(roi)+"% (ROI, "+t("wProfit")+" "+fmt(ret-inv)+")");}
 /* growth / percent change */
 if(has(s,["growth","increase","decrease","change from","barha","kam hua"])&&n.length>=2){
   var f=n[0],to=n[1];if(f===0)return null;var g=(to-f)/Math.abs(f)*100;
   return out(g,"("+fmt(to)+" − "+fmt(f)+") ÷ "+fmt(f)+" × 100 = "+fmt(g)+"% ("+t("wGrowth")+")");}
 /* break-even */
 if(has(s,["break even","breakeven","break-even"])&&n.length>=3){
   var fixed=n[0],pr=n[1],co=n[2];if(pr-co<=0)return null;var be=fixed/(pr-co);
   return out(be,fmt(fixed)+" ÷ ("+fmt(pr)+" − "+fmt(co)+") = "+fmt(be)+" ("+t("wBreakEven")+")");}
 /* simple interest */
 if(has(s,["interest","sood","markup rate"])&&n.length>=2&&pct!==null){
   var prin=Math.max.apply(null,rest),yrs=rest.filter(function(v){return v!==prin;})[0]||1;
   var intr=prin*pct/100*yrs;
   return out(intr,fmt(prin)+" × "+pct+"% × "+yrs+" = "+fmt(intr)+" ("+t("wInterest")+")");}
 /* commission */
 if(has(s,["commission","kamishan"])&&pct!==null&&rest.length){
   var a3=Math.max.apply(null,rest),c=a3*pct/100;
   return out(c,fmt(a3)+" × "+pct+"% = "+fmt(c));}
 /* split bill */
 if(has(s,["split","divide among","among","bant","taqseem"])&&n.length>=2){
   var tot=n[0],ppl=n[1];if(ppl<=0)return null;
   return out(tot/ppl,fmt(tot)+" ÷ "+fmt(ppl)+" = "+fmt(tot/ppl)+" ("+t("wEach")+")");}
 /* average */
 if(has(s,["average","mean","ausat","avg"])&&n.length>=2){
   var sum=n.reduce(function(a,b){return a+b;},0);
   return out(sum/n.length,"("+n.map(fmt).join(" + ")+") ÷ "+n.length+" = "+fmt(sum/n.length)+" ("+t("wAverage")+")");}
 /* total / sum */
 if(has(s,["total","sum","jama","kul"])&&n.length>=2){
   var sum2=n.reduce(function(a,b){return a+b;},0);
   return out(sum2,n.map(fmt).join(" + ")+" = "+fmt(sum2));}
 /* percent of */
 if(pct!==null&&rest.length&&has(s,["of","ka","ki","percent","%"])){
   var a4=Math.max.apply(null,rest),r4=a4*pct/100;
   return out(r4,fmt(a4)+" × "+pct+"% = "+fmt(r4));}
 /* pure arithmetic expression */
 var expr=raw.replace(/,/g,"").replace(/[x×]/gi,"*").replace(/÷/g,"/").replace(/−/g,"-")
   .replace(/(\d+(?:\.\d+)?)\s*%/g,"($1/100)");
 if(/^[\d\s+\-*/().]+$/.test(expr)&&/\d/.test(expr)&&/[+\-*/]/.test(expr)){
   try{var val=Function('"use strict";return('+expr+')')();
     if(typeof val==="number"&&isFinite(val))
       return out(val,raw.trim()+" = "+fmt(val));}catch(e){}}
 return null;
}
/* ---------- routing ---------- */
var DANGER=["delete","remove","erase","pay now","make payment","send money","refund","approve and pay","hatao","mitao","delete karo","paisay bhejo","payment karo","ada karo","adaigi","tankhwah do","salary pay","wapas karo","منظور کر کے ادائیگی","حذف","ادائیگی کرو"];
function lev2(a,b){var m=a.length,n=b.length;if(!m)return n;if(!n)return m;
 var prev=[],cur=[],i,j;for(j=0;j<=n;j++)prev[j]=j;
 for(i=1;i<=m;i++){cur[0]=i;for(j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
  var tmp=prev;prev=cur;cur=tmp;}return prev[n];}
function findModule(s){
 var best=null,bestScore=0;
 var toks=s.split(/[^a-z]+/).filter(Boolean);
 MODS.forEach(function(m){var score=0;
   m[4].split(" ").forEach(function(w){if(w.length>2&&s.indexOf(w)>-1)score+=w.length;
     else if(w.length>=5&&toks.some(function(x){return Math.abs(x.length-w.length)<=1&&lev2(x,w)<=1;}))score+=w.length-1;});
   var nm=modName(m[0]).toLowerCase();if(nm.length>2&&s.indexOf(nm)>-1)score+=20;
   if(score>bestScore){bestScore=score;best=m;}});
 return bestScore>0?best:null;
}
/* ---------- panel ---------- */
function build(){
 if(document.getElementById("bmsAskAI"))return;
 var host=document.querySelector(".main")||document.querySelector("main.wrap")||document.querySelector("main");
 if(!host)return;
 var dir=RTL[lang]?"rtl":"ltr";
 var st=document.createElement("style");
 st.textContent="#bmsAskAI{background:#fff;border:2px solid var(--bms-button,#0a7d4f);border-radius:14px;padding:16px 18px;margin:0 0 18px;box-shadow:0 2px 10px rgba(0,0,0,.06)}"
 +"#bmsAskAI h3{margin:0 0 4px;font-size:19px;color:var(--bms-button,#065f3c)}"
 +"#bmsAskAI .ai-sub{margin:0 0 10px;font-size:14px;opacity:.85}"
 +"#bmsAskAI .ai-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}"
 +"#bmsAskAI select{padding:10px;border:1px solid #bbb;border-radius:10px;font-size:15px;max-width:100%}"
 +"#bmsAskAI input{flex:1;min-width:180px;padding:11px 12px;border:1px solid #bbb;border-radius:10px;font-size:16px}"
 +"#bmsAskAI button{padding:11px 16px;border:0;border-radius:10px;background:var(--bms-button,#0a7d4f);color:#fff;font-size:15px;font-weight:700;cursor:pointer}"
 +"#bmsAskAI button.ai-voice{background:#eef6f1;color:var(--bms-button,#065f3c);border:1px solid var(--bms-button,#0a7d4f)}"
 +"#bmsAskAI .ai-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}"
 +"#bmsAskAI .ai-chip{background:#eef6f1;color:#1c2b24;border:1px solid #cfe3d6;font-weight:600;padding:8px 12px;font-size:14px}"
 +"#bmsAskAI .ai-ans{margin-top:12px;font-size:15px;line-height:1.55;display:none;background:#f6faf7;border-radius:10px;padding:12px 14px}"
 +"#bmsAskAI .ai-ans a{display:inline-block;margin-top:8px;background:var(--bms-button,#0a7d4f);color:#fff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700}"
 +"#bmsAskAI .ai-safe{margin-top:10px;font-size:13px;opacity:.75}";
 document.head.appendChild(st);
 var box=document.createElement("section");box.id="bmsAskAI";box.setAttribute("dir",dir);
 box.setAttribute("aria-label",t("title"));
 var opts='<option value="dashboard">'+t("dashName")+"</option>"+MODS.map(function(m){
   return '<option value="'+m[0]+'">'+m[3]+" "+modName(m[0])+"</option>";}).join("");
 box.innerHTML="<h3>🤖 "+t("title")+"</h3><p class='ai-sub'>"+t("sub")+"</p>"
 +"<div class='ai-row'><label>"+t("moduleLabel")+" <select id='aiMod'>"+opts+"</select></label>"
 +"<input id='aiQ' type='text' placeholder='"+t("ph").replace(/'/g,"&#39;")+"' aria-label='"+t("title")+"'>"
 +"<button type='button' id='aiGo'>"+t("ask")+"</button>"
 +"<button type='button' class='ai-voice' id='aiVoice'>🎙 "+t("voice")+"</button></div>"
 +"<div class='ai-chips' id='aiChips'></div>"
 +"<div class='ai-ans' id='aiAns' aria-live='polite'></div>"
 +"<p class='ai-safe'>🛡 "+t("safe")+"</p>";
 host.insertBefore(box,host.firstChild);
 var sel=box.querySelector("#aiMod"),inp=box.querySelector("#aiQ"),
     ans=box.querySelector("#aiAns"),chips=box.querySelector("#aiChips");
 sel.value=cur;
 function show(html){ans.innerHTML=html;ans.style.display="block";}
 function openLink(m){return "<br><a href='/"+m[1]+"'>"+t("openBtn",modName(m[0]))+"</a>";}
 function renderChips(){
   var id=sel.value,m=modById(id),nm=modName(id);
   var list=[{label:t("how",nm),q:"how "+id},{label:t("first",nm),q:"first "+id},
             {label:t("calcChip"),q:"calculations"}];
   if(m)list.push({label:t("tryEx",null,m[6]),q:m[5]});else list.push({label:t("tryEx",null,"80000 − 15%"),q:"salary 80000 tax 15%"});
   chips.innerHTML="";
   list.forEach(function(c){var b=document.createElement("button");b.type="button";
     b.className="ai-chip";b.textContent=c.label;
     b.onclick=function(){inp.value=c.label;answer(c.q);};chips.appendChild(b);});
 }
 function esc2(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]});}
 function pageTable(){var tables=[].slice.call(document.querySelectorAll("table"))
   .filter(function(tb){return !tb.closest("#bmsAskAI")&&tb.querySelectorAll("tr").length>1;});
   tables.sort(function(a,b){return b.querySelectorAll("tr").length-a.querySelectorAll("tr").length;});
   return tables[0]||null;}
 function exportTable(){
   var tb=pageTable();if(!tb)return false;
   var rows=[].slice.call(tb.querySelectorAll("tr")).map(function(tr){
     return [].slice.call(tr.querySelectorAll("th,td")).map(function(c){
       var v=(c.innerText||c.textContent||"").trim().replace(/\s+/g," ");
       return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}).join(",");});
   var a=document.createElement("a");
   a.href=URL.createObjectURL(new Blob([rows.join("\n")],{type:"text/csv"}));
   a.download="bms-"+page.replace(".html","")+"-export.csv";a.click();
   return true;}
 function tableFormula(s){
   /* "total of amount column" / "average salary column" over the page table:
      choose the table whose header actually matches the command words */
   var tables=[].slice.call(document.querySelectorAll("table"))
     .filter(function(x){return !x.closest("#bmsAskAI")&&x.querySelectorAll("tr").length>1;});
   if(!tables.length)return null;
   var tb=null,bestScore=-1;
   tables.forEach(function(x){
     var h=[].slice.call(x.querySelectorAll("tr:first-child th"))
       .map(function(c){return (c.innerText||c.textContent||"").trim().toLowerCase();});
     var score=0;h.forEach(function(cell){cell.split(/[^a-z]+/).forEach(function(w){
       if(w.length>2&&s.indexOf(w)>-1)score++;});});
     if(score>bestScore){bestScore=score;tb=x;}});
   if(!tb)return null;
   var how=/average|mean|ausat/.test(s)?"avg":/count|kitnay|how many/.test(s)?"count":
     /maximum|max|sab se zyada/.test(s)?"max":/minimum|min|sab se kam/.test(s)?"min":
     /total|sum|kul|jama/.test(s)?"sum":null;
   if(!how||!/column|table|list|record/.test(s))return null;
   var head=[].slice.call(tb.querySelectorAll("tr:first-child th"))
     .map(function(c){return (c.innerText||c.textContent||"").trim().toLowerCase();});
   var col=-1,best=0;
   head.forEach(function(h,i){var words=h.split(/[^a-z]+/).filter(function(w){return w.length>2});
     var score=words.filter(function(w){return s.indexOf(w)>-1;}).length;
     if(score>best){best=score;col=i;}});
   if(col<0){ /* fall back: first mostly-numeric column */
     var trs=[].slice.call(tb.querySelectorAll("tr")).slice(1);
     for(var i=0;i<head.length;i++){var nums=trs.map(function(tr){
       var c=tr.children[i];return c?parseFloat((c.innerText||c.textContent||"").replace(/[^0-9.\-]/g,"")):NaN;})
       .filter(isFinite);if(nums.length>=Math.max(1,trs.length*0.6)){col=i;break;}}}
   if(col<0)return null;
   var vals=[].slice.call(tb.querySelectorAll("tr")).slice(1).map(function(tr){
     var c=tr.children[col];return c?parseFloat((c.innerText||c.textContent||"").replace(/[^0-9.\-]/g,"")):NaN;})
     .filter(isFinite);
   if(!vals.length)return null;
   var sum=vals.reduce(function(a,b){return a+b;},0);
   var r=how==="avg"?sum/vals.length:how==="count"?vals.length:
     how==="max"?Math.max.apply(null,vals):how==="min"?Math.min.apply(null,vals):sum;
   return {r:r,eq:(head[col]||"column")+" · "+vals.length+" rows · "+how+" = "+fmt(r)};}
 function findRowButton(kind,nameHint){
   var btns=[].slice.call(document.querySelectorAll("button,a"))
     .filter(function(b){return !b.closest("#bmsAskAI")&&getComputedStyle(b).display!=="none";});
   var words=kind==="delete"?["delete","remove","🗑","hatao","mitao","delemp","delleave","del(","delrecord"]:
     ["pay","payment","ada","record payment","mark paid","paid"];
   var cands=btns.filter(function(b){
     var txt=((b.innerText||b.textContent||"")+" "+(b.getAttribute("aria-label")||"")+" "+(b.title||"")+" "+(b.getAttribute("onclick")||"")).toLowerCase();
     return words.some(function(w){return txt.indexOf(w)>-1;});});
   if(nameHint){var named=cands.filter(function(b){
     var row=b.closest("tr,li,.card,.panel,div");
     return row&&((row.innerText||row.textContent||"").toLowerCase().indexOf(nameHint)>-1);});
     if(named.length)return named[0];}
   return cands.length===1?cands[0]:null;}
 function approvalGate(kind,q,m){
   var nameHint=null;
   var nm=q.toLowerCase().match(/(?:delete|remove|hatao|mitao|pay|ada karo)\s+([a-z][a-z ]{1,30}?)(?:\s+ko|\s+record|\s*$)/);
   if(nm)nameHint=nm[1].trim();
   show("⚠ "+t("approvalCard")+"<br><b>"+esc2(q)+"</b>"+
     "<br><button type='button' id='aiConfirm' style='margin:10px 8px 0 0;background:#b3261e'>"+t("confirmBtn")+"</button>"+
     "<button type='button' id='aiCancel' style='margin-top:10px;background:#5b6b62'>"+t("cancelBtn")+"</button>"+
     "<br><a href='/approvals.html'>"+t("openBtn",t("approvalsName"))+"</a>");
   var rec={kind:kind,command:q,page:page,at:new Date().toISOString(),status:"pending-approval"};
   try{var arr=JSON.parse(localStorage.getItem("bms_ai_approvals")||"[]");arr.unshift(rec);
     localStorage.setItem("bms_ai_approvals",JSON.stringify(arr.slice(0,50)));}catch(e){}
   ans.querySelector("#aiCancel").onclick=function(){rec.status="cancelled";
     try{var a2=JSON.parse(localStorage.getItem("bms_ai_approvals")||"[]");
       if(a2[0])a2[0].status="cancelled";localStorage.setItem("bms_ai_approvals",JSON.stringify(a2));}catch(e){}
     show(t("cancelBtn")+" ✓");};
   ans.querySelector("#aiConfirm").onclick=function(){
     var btn=findRowButton(kind,nameHint);
     if(!btn){rec.status="approved-not-found";
       show("⚠ "+t("notExecuted")+(m?openLink(m):""));return;}
     rec.status="approved-executed";
     try{var a3=JSON.parse(localStorage.getItem("bms_ai_approvals")||"[]");
       if(a3[0])a3[0].status=rec.status;localStorage.setItem("bms_ai_approvals",JSON.stringify(a3));}catch(e){}
     btn.click();
     show("✅ "+t("executed")+"<br>"+esc2(q));};
 }
 function answer(raw){
   var q=(raw||inp.value||"").trim();if(!q){show(t("formulaHelp"));inp.focus();return;}
   var s=" "+q.toLowerCase()+" ";
   if(q==="calculations"){show(t("formulaHelp"));return;}
   var danger=DANGER.some(function(w){return s.indexOf(w)>-1;});
   var m=findModule(s)||modById(sel.value);
   if(danger){approvalGate(/delete|remove|erase|hatao|mitao|حذف/.test(s)?"delete":"pay",q,m);return;}
   /* execute: export / print / search / add / open */
   if(/\b(export|download|csv|excel)\b/.test(s)&&exportTable()){show("✅ "+t("exported"));return;}
   if(/\b(print|print karo)\b/.test(s)){show("✅ "+t("executed"));window.print();return;}
   var tf=tableFormula(s);
   if(tf){show("<b>"+t("result",null,fmt(tf.r))+"</b><br>"+t("howCalc",null,tf.eq));return;}
   var c=calc(q);
   if(c){show("<b>"+t("result",null,fmt(c.r))+"</b><br>"+t("howCalc",null,c.eq));return;}
   if(/\b(search|find|dhundo|talash)\b/.test(s)){
     var term=q.replace(/.*\b(search|find|dhundo|talash)\b\s*(for\s*)?/i,"").trim();
     var inp2=document.querySelector("input[type=search],input[placeholder*=earch i],input[placeholder*=ilter i]");
     if(inp2&&term){inp2.value=term;inp2.dispatchEvent(new Event("input",{bubbles:true}));
       inp2.dispatchEvent(new Event("change",{bubbles:true}));inp2.focus();
       show("✅ "+t("executed")+" — "+esc2(term));return;}}
   if(/\b(add|new|naya|shamil)\b/.test(s)&&m&&m[1].split("#")[0]===page){
     var addBtn=[].slice.call(document.querySelectorAll("button,a"))
       .filter(function(b){return !b.closest("#bmsAskAI")&&
         /add|new|\+/.test((b.innerText||"").toLowerCase());})[0];
     if(addBtn){addBtn.click();show("✅ "+t("executed")+" — "+modName(m[0]));return;}}
   var helpMode=has(s,["how","help","explain","what is","samajh","kaisay","kaise","first","start","shuru","pehlay","pehle"]);
   if(m&&(helpMode||q.indexOf("how ")===0||q.indexOf("first ")===0)){
     show("<b>"+modName(m[0])+"</b> — "+modPurpose(m[0])+"<br>"+t("steps",modName(m[0]))+openLink(m));return;}
   if(m&&/\b(open|kholo|show|dikhao|go|le jao|chalao)\b/.test(s)){
     show(t("opening")+" "+modName(m[0])+"…");
     location.href="/"+m[1];return;}
   if(m){show(t("routed",modName(m[0]))+"<br>"+modPurpose(m[0])+openLink(m));return;}
   show(t("notFound"));
 }
 box.querySelector("#aiGo").onclick=function(){answer();};
 inp.addEventListener("keydown",function(e){if(e.key==="Enter")answer();});
 sel.onchange=renderChips;
 renderChips();
 var vbtn=box.querySelector("#aiVoice");
 vbtn.onclick=function(){
   var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!SR){show(t("noVoice"));return;}
   var rec=new SR();
   rec.lang={en:"en-US",ur:"ur-PK",ar:"ar-SA",fa:"fa-IR",hi:"hi-IN",bn:"bn-BD",es:"es-ES",fr:"fr-FR",pt:"pt-BR",tr:"tr-TR",id:"id-ID",zh:"zh-CN",ru:"ru-RU",de:"de-DE",ja:"ja-JP"}[lang]||"en-US";
   show("🎙 "+t("listening"));
   rec.onresult=function(ev){var txt=ev.results[0][0].transcript;inp.value=txt;answer(txt);};
   rec.onerror=function(){show(t("noVoice"));};
   try{rec.start();}catch(e){show(t("noVoice"));}
 };
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);
else build();
})();
