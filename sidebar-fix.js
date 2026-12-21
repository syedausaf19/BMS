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
var NAV=[["dashboard.html", "Dashboard"], ["command.html", "Command Center"], ["modules.html", "Modules"], ["contacts.html", "Suppliers & Billing"], ["inventory.html", "Inventory"], ["pos.html", "Point of Sale (POS)"], ["accounting.html", "Accounting"], ["campaigns.html", "Sales & Invoices"], ["booking.html", "Appointments & Bookings"], ["hrms.html", "HRMS"], ["team.html", "Staff & Team"], ["payroll.html", "Payroll"], ["support-desk.html", "Support Desk"], ["branches.html", "Multi-branch"], ["qr-menu.html", "QR Menu"], ["loyalty.html", "Loyalty"], ["esign.html", "E-Sign"], ["approvals.html", "Approvals"], ["reports.html", "Reports"], ["data-analyst.html", "Data Analyst"], ["integrations.html", "Integrations"], ["subscription.html", "Subscription"], ["agency.html", "Agency"], ["reviews.html", "Reviews"], ["licence.html", "Licence & White-Label"], ["guide.html", "User Guide"], ["faq.html", "FAQs"], ["hub.html", "Branleash Hub"]];
var ICON={"dashboard.html":"\u{1F3E0}","command.html":"\u{1F3AF}","modules.html":"\u{1F9E9}","contacts.html":"\u{1F91D}","inventory.html":"\u{1F4E6}","pos.html":"\u{1F6D2}","accounting.html":"\u{1F9EE}","campaigns.html":"\u{1F9FE}","booking.html":"\u{1F4C5}","hrms.html":"\u{1F465}","team.html":"\u{1F465}","payroll.html":"\u{1F4B5}","support-desk.html":"\u{1F3A7}","branches.html":"\u{1F3E2}","qr-menu.html":"\u{1F37D}\uFE0F","loyalty.html":"\u2B50","esign.html":"\u270D\uFE0F","approvals.html":"\u2705","reports.html":"\u{1F4CA}","data-analyst.html":"\u{1F4C8}","integrations.html":"\u{1F50C}","subscription.html":"\u{1F4B3}","agency.html":"\u{1F3E2}","reviews.html":"\u2B50","licence.html":"\u{1F3AB}","guide.html":"\u{1F4D6}","faq.html":"\u2753","hub.html":"\u2B22"};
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
  /* v37: static sidebar me QR Menu/Loyalty/E-Sign/Hub nahi thay, pro-rail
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
function run(){
  try{css();if(!signedIn())document.querySelectorAll(".logout").forEach(function(e){e.remove()});visibility();dedupeSidebars();ensureNav();ensureLabels();dedupeMenu();ensureMenu();ensureLabels();applyContrast();}catch(e){}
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
