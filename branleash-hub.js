
/* Branleash One-Window Hub — links SCMS, SCCMS, GADMS, BMS, CMS.
   Per-software subscription gating: jis software ki subscription, wahi khulega.
   One account: same Supabase login + same business in every app.
   Browser security: sign in once per app the first time; no token is ever put in a URL. */
(function(){
"use strict";
var APPS={"SCMS": {"name": "SCMS \u2014 Social & Marketing", "url": "https://marketing-outreach-lac.vercel.app"}, "SCCMS": {"name": "SCCMS \u2014 Content Creation", "url": "https://sccms-one.vercel.app"}, "GADMS": {"name": "GADMS \u2014 Game & App", "url": "https://gadms.vercel.app"}, "BMS": {"name": "BMS \u2014 Business Management", "url": "https://bms-one-delta.vercel.app"}, "CMS": {"name": "CMS \u2014 Customer Management", "url": "https://cms-sigma-indol.vercel.app"}};
var SB_URL="https://knobvpnvbvdgogkmldby.supabase.co";
var SB_KEY="sb_publishable_X6wRW5Z4zvMg-bndKplOcA_s9CcRtIa";
var THIS_APP="BMS";
function curApp(){return THIS_APP;}
function tr(t){try{var l=window.__bmsLang||localStorage.getItem("lang")||"en";var d=window.LM_DICT&&window.LM_DICT[l];return (d&&d[t])||t;}catch(e){return t;}}

var STALE={"https://bms-locmedic.vercel.app":1,"https://cms-locmedic.vercel.app":1};
function appUrl(k){try{var u=localStorage.getItem("branleash_url_"+k);if(u){var clean=u.replace(/\/$/,"");var other=Object.keys(APPS).some(function(x){return x!==k&&APPS[x].url===clean;});if(STALE[clean]||other||!/^https:\/\//i.test(clean)){localStorage.removeItem("branleash_url_"+k);u=null;}}var base=u?u.replace(/\/$/,""):APPS[k].url;var lg="en";try{lg=window.__bmsLang||localStorage.getItem("lang")||"en";}catch(e){}return base+"/?lang="+encodeURIComponent(lg);}catch(e){return APPS[k].url+"/?lang=en";}}
window.BranleashHub={apps:APPS,current:curApp,url:appUrl,
 setUrl:function(k,u){if(!/^https:\/\//i.test(u||""))throw new Error("Address must start with https://");localStorage.setItem("branleash_url_"+k,u.replace(/\/$/,""));},
 flows:[
  ["SCCMS","SCMS","Finished post / video / design -> publish on chosen channels & dates (approval first)"],
  ["SCCMS","GADMS","Graphics, characters, trailer & screenshots -> use inside game / app"],
  ["GADMS","SCCMS","Gameplay, screenshots & icon -> make trailer, ads & store graphics"],
  ["GADMS","SCMS","Game / app launch -> campaign to opt-in audience (approval first)"],
  ["BMS","CMS","Customer, order & invoice -> follow-up, support & repeat sale"],
  ["CMS","BMS","Qualified lead / confirmed order -> invoice, stock & delivery"],
  ["CMS","SCMS","Opt-in customer segment -> campaign (calculation + approval first)"],
  ["SCMS","CMS","Replies & new leads -> customer timeline & pipeline"],
  ["SCMS","BMS","Campaign sales & results -> revenue & reports"],
  ["BMS","SCMS","Product / offer / price -> campaign creative & sending"],
  ["BMS","SCCMS","Product & price list -> catalogue, flyer & product video"],
  ["CMS","SCCMS","Customer reviews & FAQs -> testimonial content (consent first)"]
 ]};
async function client(){
 if(window.__bhSb) return window.__bhSb;
 if(!window.supabase){await new Promise(function(res,rej){var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
 window.__bhSb=window.supabase.createClient(SB_URL,SB_KEY); return window.__bhSb;
}
window.BranleashHub.client=client;
window.BranleashHub.myBusinessId=async function(){
 var sb=await client(); var u=await sb.auth.getUser(); if(!u.data||!u.data.user) return null;
 var biz=await myBusinessRow(sb,u.data.user); return biz?biz.id:null;
};
window.BranleashHub.send=async function(toApp,title,detail,kind){
 var sb=await client(); var bid=await window.BranleashHub.myBusinessId();
 if(!bid) throw new Error("Sign in first (same Branleash account), then send.");
 var row={business_id:bid,from_app:curApp(),to_app:toApp,title:title,detail:detail||"",kind:kind||"handoff",status:"waiting"};
 var r=await sb.from("branleash_handoffs").insert(row).select().single();
 if(r.error) throw new Error(r.error.message+".");
 return r.data;
};
window.BranleashHub.inbox=async function(){
 var sb=await client(); var bid=await window.BranleashHub.myBusinessId(); if(!bid) return [];
 var r=await sb.from("branleash_handoffs").select("*").eq("business_id",bid).order("created_at",{ascending:false}).limit(100);
 if(r.error) throw new Error(r.error.message); return r.data||[];
};
window.BranleashHub.setStatus=async function(id,status){
 var sb=await client(); var r=await sb.from("branleash_handoffs").update({status:status,updated_at:new Date().toISOString()}).eq("id",id);
 if(r.error) throw new Error(r.error.message); return true;
};

/* ---- Per-software subscription gating ----
   Jis software ki subscription, wahi khulega. Hub/panel me baaki software
   lock + Subscribe button dikhenge. Owner account par sab open.
   Legacy: purani businesses.plan/trial wali business ka SCMS open mana jata
   hai jab tak koi software_subscriptions row na ho; baaki chaar lock.
   Fail-open: SQL/table na ho ya network error ho to koi lock nahi lagta
   (console warn) — SQL run hone se pehle koi bahar lock nahi hoga. */
var OWNER_EMAIL="syedausaf1991@gmail.com";
var PUBLIC_PAGES={"":1,"index":1,"login":1,"subscription":1,"checkout":1,"hub":1,"guide":1,"faq":1,"terms":1,"reset-password":1,"partner":1,"bio":1};
function pageName(){var p=(location.pathname.split("/").pop()||"");return p.replace(/\.html$/i,"").toLowerCase();}
function isPublicPage(){return !!PUBLIC_PAGES[pageName()];}
function allApps(value){var o={};Object.keys(APPS).forEach(function(k){o[k]=value;});return o;}
async function myBusinessRow(sb,user){
 var fields="id,plan,trial_started_at";
 var saved=null; try{saved=localStorage.getItem("lm_business_id");}catch(e){}
 if(saved){var r=await sb.from("businesses").select(fields).eq("id",saved).maybeSingle(); if(r.error)throw r.error; if(r.data)return r.data;}
 var o=await sb.from("businesses").select(fields).eq("auth_user_id",user.id).limit(1);
 if(o.error)throw o.error; if(o.data&&o.data[0])return o.data[0];
 var m=await sb.from("team_members").select("business_id").eq("auth_user_id",user.id).limit(1);
 if(m.error)throw m.error;
 if(m.data&&m.data[0]){var b=await sb.from("businesses").select(fields).eq("id",m.data[0].business_id).maybeSingle(); if(b.error)throw b.error; return b.data||null;}
 return null;
}
var _subPromise=null;
function subscriptionState(){
 if(_subPromise)return _subPromise;
 var work=(async function(){
  var sb=await client();
  var u=await sb.auth.getUser();
  if(u.error)throw u.error;
  var user=u.data&&u.data.user;
  if(!user)return{ok:true,signedIn:false,owner:false,business:null,rows:[],subscribed:allApps(false),legacy:false,noBusiness:false};
  if(String(user.email||"").toLowerCase()===OWNER_EMAIL)
    return{ok:true,signedIn:true,owner:true,business:null,rows:[],subscribed:allApps(true),legacy:false,noBusiness:false};
  var biz=await myBusinessRow(sb,user);
  if(!biz)return{ok:true,signedIn:true,owner:false,business:null,rows:[],subscribed:allApps(false),legacy:false,noBusiness:true};
  var r=await sb.from("software_subscriptions").select("app,plan,status,started_at,expires_at").eq("business_id",biz.id);
  if(r.error)throw r.error;
  var rows=r.data||[], sub=allApps(false), now=Date.now();
  rows.forEach(function(row){
    if((row.status==="trial"||row.status==="active")&&(!row.expires_at||new Date(row.expires_at).getTime()>now))sub[row.app]=true;
  });
  var legacy=false;
  if(!rows.length&&biz.trial_started_at&&(Date.now()-new Date(biz.trial_started_at).getTime())<14*24*60*60*1000){sub.SCMS=true;legacy=true;}
  return{ok:true,signedIn:true,owner:false,business:biz,rows:rows,subscribed:sub,legacy:legacy,noBusiness:false};
 })();
 _subPromise=Promise.race([work,new Promise(function(_,rej){setTimeout(function(){rej(new Error("subscription check timed out"));},8000);})])
  .catch(function(e){
    console.warn("[Branleash] Subscription check unavailable — leaving software open (fail-open).",e);
    return{ok:false,signedIn:false,owner:false,business:null,rows:[],subscribed:allApps(true),legacy:false,noBusiness:false,error:String((e&&e.message)||e)};
  });
 return _subPromise;
}
function applyGating(state){
 var cur=curApp();
 document.querySelectorAll("[data-bh-app]").forEach(function(a){
  var k=a.getAttribute("data-bh-app"); if(!APPS[k])return;
  var here=k===cur, open=!!state.subscribed[k];
  var label=a.querySelector("[data-bh-state]")||a.querySelector("em");
  if(open){
    a.href=appUrl(k)+"/"; /* root landing, never /hub.html */
    if(label)label.textContent=here?"● "+tr("Here"):tr("Open")+" ↗";
    a.removeAttribute("title"); a.style.opacity="";
  }else{
    a.href=here?"/subscription.html":appUrl(k)+"/subscription.html";
    if(label)label.textContent=here?"● "+tr("Here")+" · "+tr("Locked — Subscribe"):tr("Locked — Subscribe");
    a.title=k+" subscription needed — Subscribe to open this software";
    a.style.opacity="0.85";
  }
  if(here){a.removeAttribute("target");a.removeAttribute("rel");}
  else{a.target="_blank";a.rel="noopener";}
 });
 var note=document.getElementById("bhGateNote");
 if(note){
  if(!state.ok)note.textContent="Subscription check is not available right now, so nothing is locked.";
  else if(state.owner)note.textContent="All five software products are open for you.";
  else if(!state.signedIn)note.textContent="Sign in with your Branleash account to see your software. The software you subscribed to opens; the others stay locked with a Subscribe button.";
  else if(state.legacy)note.textContent="Your existing SCMS subscription is recognised. Other software need their own subscription — tap Subscribe on a locked card.";
  else note.textContent="The software you subscribed to opens. Other software are locked — tap Subscribe on their card to subscribe to that software.";
 }
}
function showLockOverlay(){
 if(document.getElementById("bhLock"))return;
 var cur=curApp();
 var o=document.createElement("div"); o.id="bhLock"; o.setAttribute("role","dialog"); o.setAttribute("aria-modal","true");
 o.setAttribute("aria-label",cur+" subscription needed");
 o.style.cssText="position:fixed;inset:0;z-index:100000;background:rgba(10,30,20,.72);display:flex;align-items:center;justify-content:center;padding:18px;font:15px system-ui";
 o.innerHTML='<div style="background:var(--bms-card,#fff);color:inherit;max-width:460px;width:100%;border-radius:18px;padding:26px;box-shadow:0 24px 60px rgba(0,0,0,.35);text-align:center">'
  +'<div style="font-size:42px">🔒</div>'
  +'<h2 style="margin:8px 0">'+cur+' subscription needed</h2>'
  +'<p style="color:#5a6b62;line-height:1.55">This software is not in your subscription yet. The software you subscribed to opens — subscribe to '+cur+' to open it. Your other subscribed software stay open from the Hub.</p>'
  +'<a href="/subscription.html" style="display:block;background:var(--bms-button,#0a7d4f);color:var(--bms-on-button,#fff);padding:13px;border-radius:12px;text-decoration:none;font-weight:800;margin:14px 0 10px">Subscribe to '+cur+'</a>'
  +'<a href="/hub.html" style="display:block;border:1px solid #cbd8d0;color:#14201a;padding:12px;border-radius:12px;text-decoration:none;font-weight:700">Open Hub — my software</a>'
  +'</div>';
 document.body.appendChild(o);
}
async function gate(){
 var state=await subscriptionState();
 try{applyGating(state);}catch(e){console.warn("[Branleash] Hub gating display failed (fail-open).",e);}
 /* App guard: signed-in, non-owner, current software not subscribed,
    non-public page. Signed-out visitors are left to the login flow,
    a business that does not exist yet (KYC pending) is never locked,
    and any error/missing table leaves everything open. */
 if(!state.ok||!state.signedIn||state.owner||state.noBusiness)return state;
 if(isPublicPage())return state;
 if(!state.subscribed[curApp()])showLockOverlay();
 return state;
}
window.BranleashHub.subscriptionState=subscriptionState;
window.BranleashHub.applyGating=applyGating;
window.BranleashHub.gate=gate;
window.BranleashHub.isPublicPage=isPublicPage;

/* Floating one-window switcher on every page */
function mount(){
 if(document.getElementById("bhBtn"))return;
 var cur=curApp();
 var b=document.createElement("button"); b.id="bhBtn"; b.type="button"; b.textContent="⬢ Branleash Hub";
 b.setAttribute("aria-label","Open Branleash Hub — all software products");
 b.style.cssText="position:fixed;right:14px;bottom:76px;z-index:99998;background:var(--bms-button,#0a7d4f);color:var(--bms-on-button,#fff);border:0;border-radius:999px;padding:11px 16px;font:700 14px system-ui;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer";
 var p=document.createElement("div"); p.id="bhPanel"; p.style.cssText="display:none;position:fixed;right:14px;bottom:126px;z-index:99999;width:min(340px,92vw);background:var(--bms-card,#fff);color:inherit;border:1px solid #d8e2dc;border-radius:16px;box-shadow:0 16px 44px rgba(0,0,0,.28);padding:14px;font:14px system-ui";
 var html='<div style="font-weight:800;font-size:16px">Branleash — One Window</div><div style="color:#5a6b62;margin:4px 0 10px">One account, same business, all software linked. You are in <b>'+cur+'</b>.</div>';
 Object.keys(APPS).forEach(function(k){
   var here=k===cur;
   html+='<a data-bh-app="'+k+'" href="'+appUrl(k)+"/"+'" '+(here?'':'target="_blank" rel="noopener"')+' style="display:flex;justify-content:space-between;gap:8px;padding:10px 12px;margin:6px 0;border:1px solid '+(here?'#0a7d4f':'#e2eae5')+';border-radius:12px;text-decoration:none;color:#14201a;background:'+(here?'#eaf6f0':'#fff')+'"><span><b>'+k+'</b><br><small style="color:#5a6b62">'+APPS[k].name.split("—")[1]+'</small></span><span data-bh-state>'+(here?'● '+tr('Here'):tr('Open')+' ↗')+'</span></a>';
 });
 html+='<a href="https://branleash-ai.vercel.app/?lang="+(window.__bmsLang||localStorage.getItem("lang")||"en")+" target="_blank" rel="noopener" style="display:flex;justify-content:space-between;gap:8px;padding:10px 12px;margin:6px 0;border:1px solid var(--bms-button,#0a7d4f);border-radius:12px;text-decoration:none;color:inherit;background:var(--bms-bg1,#eaf6f0)"><span><b>Branleash AI</b><br><small style="color:#5a6b62">Included with every software</small></span><span>Open \u2197</span></a>';
 html+='<a href="/hub.html" style="display:block;text-align:center;margin-top:10px;background:var(--bms-button,#0a7d4f);color:var(--bms-on-button,#fff);padding:11px;border-radius:12px;text-decoration:none;font-weight:700">'+tr("Branleash Hub")+' — '+tr("Data flow & handoffs")+'</a>';
 p.innerHTML=html;
 b.onclick=function(){p.style.display=p.style.display==="none"?"block":"none";};
 document.body.appendChild(p); document.body.appendChild(b);
 gate();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount); else mount();
})();
