(function(){if(window.supabase)return;function chain(){var p=Promise.resolve({data:[],error:null});var o={select:function(){return o},insert:function(){return o},update:function(){return o},upsert:function(){return o},delete:function(){return o},eq:function(){return o},neq:function(){return o},in:function(){return o},order:function(){return o},limit:function(){return o},range:function(){return o},single:function(){return Promise.resolve({data:null,error:null})},maybeSingle:function(){return Promise.resolve({data:null,error:null})},then:function(a,b){return p.then(a,b)},catch:function(a){return p.catch(a)}};return o}
window.supabase={createClient:function(){return{auth:{getSession:function(){return Promise.resolve({data:{session:null},error:null})},getUser:function(){return Promise.resolve({data:{user:null},error:null})},onAuthStateChange:function(){return{data:{subscription:{unsubscribe:function(){}}}}},signInWithPassword:function(){return Promise.resolve({data:{},error:{message:"Connection unavailable. Check internet and try again."}})},signUp:function(){return Promise.resolve({data:{},error:{message:"Connection unavailable. Check internet and try again."}})},signOut:function(){return Promise.resolve({error:null})},resetPasswordForEmail:function(){return Promise.resolve({data:{},error:null})},updateUser:function(){return Promise.resolve({data:{},error:null})},signInWithOAuth:function(){return Promise.resolve({data:{},error:{message:"Connection unavailable."}})}},from:function(){return chain()},rpc:function(){return Promise.resolve({data:null,error:null})},functions:{invoke:function(){return Promise.resolve({data:null,error:null})}},storage:{from:function(){return{upload:function(){return Promise.resolve({data:null,error:null})},getPublicUrl:function(){return{data:{publicUrl:""}}}}}}}}};})();
(function(){try{var q=new URLSearchParams(location.search).get("lang");var ok=["en","ur","ar","fa","hi","bn","es","fr","pt","tr","id","zh","ru","de","ja"];if(q&&ok.indexOf(q)>-1)localStorage.setItem("lang",q);}catch(e){}})();
/* Branleash BMS v31 — ONE shared theme for EVERY page.
   Loaded synchronously as the first script in <head> on all 42 pages, so the
   owner-selected theme is applied before first paint (no flash, no page left
   on the old colours). Source of truth: localStorage "lm_theme" (same key as
   before), refreshed from the settings table when it is reachable.
   Default (no saved theme): clean green #0a7d4f on light green-grey #f2f7f4.
   Text on any coloured surface is chosen by luminance: light-on-dark and
   dark-on-light, never hard-fixed. */
(function () {
  "use strict";
  /* v30 contrast: adopt the theme on EVERY page before first paint.
     Explicit choice wins (lm_dark 1=dark, 0=light); with no choice the
     device light/dark preference is adopted. audit-fix.css keys its
     dark surfaces off html[data-theme="dark"]; dark surface = white
     text, light surface = dark text, never mixed. */
  try {
    var __lmDark = localStorage.getItem("lm_dark");
    var __dark = __lmDark === "1" ? true : __lmDark === "0" ? false
      : !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = __dark ? "dark" : "light";
    document.documentElement.classList.toggle("bms-dark", __dark);
  } catch (e) { document.documentElement.dataset.theme = "light"; }
  var DEF = { color: "#0a7d4f", sidebar: "#0a7d4f", button: "#0a7d4f", heading: "#0a7d4f", bg1: "#f2f7f4", bg2: "#f2f7f4", card: "#ffffff", style: "matte" };
  function lum(h) {
    try {
      h = String(h).replace("#", "");
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var r = parseInt(h.substr(0, 2), 16) / 255, g = parseInt(h.substr(2, 2), 16) / 255, b = parseInt(h.substr(4, 2), 16) / 255;
      function f(v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    } catch (e) { return 0; }
  }
  function rgb(h) {
    h = String(h).replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.substr(0, 2), 16) || 0, parseInt(h.substr(2, 2), 16) || 0,
            parseInt(h.substr(4, 2), 16) || 0];
  }
  function hex(c) {
    return "#" + c.map(function (v) {
      return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
    }).join("");
  }
  function shade(h, f) { return hex(rgb(h).map(function (v) { return v * (1 - f); })); }
  function tint(h, f) { return hex(rgb(h).map(function (v) { return v + (255 - v) * f; })); }
  /* Gradient ends that keep the picked text colour at 4.5:1 on BOTH ends:
     white text -> darken both ends; dark text -> lighten the deep end. */
  /* v34 root-cause fix (owner screenshot: black text on teal/green):
     a mid-tone owner colour used to pick near-black text, then the
     gradient deepened under it and the text vanished. Coloured surfaces
     are now ALWAYS deepened until white text passes 5:1 on both
     gradient ends, and text on them is always white. */
  function deepForWhite(h, target) {
    var c = h, i = 0;
    while (contrast(c, "#ffffff") < (target || 5) && i < 24) { c = shade(c, 0.12); i++; }
    return c;
  }
  function grad(h) {
    return { deep: deepForWhite(shade(h, 0.30), 7), end: deepForWhite(h, 5) };
  }
  function contrast(a, b) {
    var la = lum(a), lb = lum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  /* v31: text ON an owner colour is whichever of white / near-black gives
     the higher WCAG contrast — a light owner colour gets dark text, a dark
     one white text, never a fixed guess. */
  function on(h) { return "#ffffff"; } /* surfaces are deepened first (grad/deepForWhite) */
  /* v31: owner colour as text on a light surface keeps its own hue and is
     darkened only until it reaches 4.5:1 on white (no green fallback). */
  function ink(h) {
    var c = h, i = 0;
    while (contrast(c, "#ffffff") < 4.5 && i < 16) { c = shade(c, 0.14); i++; }
    return c;
  }
  function valid(h) { return /^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(String(h || "")); }
  function pick(t, k) { return valid(t && t[k]) ? t[k] : DEF[k]; }

  function css(t) {
    var c = pick(t, "color"), side = pick(t, "sidebar"), btnRaw = pick(t, "button"), btn = deepForWhite(btnRaw, 5), head = pick(t, "heading");
    var bg1 = pick(t, "bg1"), bg2 = pick(t, "bg2"), card = pick(t, "card");
    var bodyInk = lum(bg1) > 0.25 ? "#1c2b24" : "#f2f7f4";
    var cardInk = lum(card) > 0.25 ? "#1c2b24" : "#f2f7f4";
    var muted = lum(card) > 0.25 ? "#5a6b62" : "#c9d8cf";
    var s = ":root{--bms-color:" + c + ";--bms-sidebar:" + side + ";--bms-button:" + btn + ";--bms-heading:" + head + ";--bms-bg1:" + bg1 + ";--bms-bg2:" + bg2 + ";--bms-card:" + card + ";--bms-on-button:" + on(btn) + ";--bms-on-sidebar:" + on(side)
      + ";--bms-sidebar-deep:" + grad(side).deep + ";--bms-sidebar-end:" + grad(side).end
      + ";--bms-color-deep:" + grad(c).deep + ";--bms-color-end:" + grad(c).end
      + ";--bms-on-color:" + on(c) + ";--bms-heading-ink:" + ink(head)
      + ";--bms-button-ink:" + ink(btn) + ";--bms-sidebar-ink:" + ink(side)
      + ";--bms-card-ink:" + cardInk + ";--bms-body-ink:" + bodyInk
      + ";--bms-muted-ink:" + muted + "}"
      /* page background + base text, every page incl. stubs/hub/bio/status/terms */
      + "body{background:linear-gradient(135deg," + bg1 + "," + bg2 + " 60%," + bg1 + ")!important;color:" + bodyInk + "!important}"
      /* sidebar */
      + ".sidebar{background:linear-gradient(180deg," + grad(side).deep + "," + grad(side).end + ")!important;color:" + on(side) + "!important}"
      + ".sidebar a,.sidebar .brand,.sidebar .brandsub{color:" + on(side) + "!important}"
      + ".sidebar a:hover{background:rgba(127,127,127,.25)!important}"
      + ".sidebar a.active,.sidebar a.on{background:" + card + "!important;color:" + ink(side) + "!important}"
      + ".logout{background:transparent!important;color:" + on(side) + "!important;border-color:" + on(side) + "!important}"
      /* topbar: public pages keep their coloured bar; app pages (inside .layout) stay transparent like Licence */
      + ".topbar{background:" + grad(side).end + "!important;color:" + on(side) + "!important}"
      + ".topbar a,.topbar h1,.topbar h2,.topbar h3{color:" + on(side) + "!important}"
      + ".layout .topbar{background:transparent!important;color:" + bodyInk + "!important}"
      + ".layout .topbar a{color:" + ink(btn) + "!important}"
      + ".layout .topbar h1,.layout .topbar h2,.layout .topbar h3{color:" + ink(head) + "!important}"
      /* headings + links */
      + "h1,h2,h3,h4,summary,.campaign b,.row b,.cell b{color:" + ink(head) + "!important}"
      + "a{color:" + ink(btn) + "}"
      + ".sidebar a,.topbar a,.hero a,.cta a,.actions a,.card a{text-decoration:none}"
      /* cards / panels / stats / modal / hub panel / support panel */
      + ".card,.panel,.stat,.campaign,.modal,.logo-card,#bhPanel,.sb-panel,#bhLock>div,#bmsCalcWrap>div{background:" + card + "!important;color:" + cardInk + "!important}"
      + ".card h1,.card h2,.card h3,.card h4,.panel h1,.panel h2,.panel h3,.modal h3{color:" + ink(head) + "!important}"
      + ".stat{border-top:4px solid " + btn + "!important}.stat b{color:" + ink(btn) + "!important}.stat span,.meta,small{color:" + muted + "!important}"
      + ".hero,.cta{background:linear-gradient(135deg," + grad(c).deep + "," + grad(c).end + ")!important;color:" + on(c) + "!important}"
      + ".hero h1,.hero h2,.hero h3,.cta h1,.cta h2,.cta h3,.hero p,.cta p{color:" + on(c) + "!important}"
      /* primary buttons (blanket, then secondary/semantic overrides below) */
      + "button,.btn,.mainbtn,.cmdbtn,.actions a,.linkbtn,.svc a.btn,.btn.green,.stepnum,#bhBtn,.sb-btn,.sb-head,.sb-user{background:" + btn + "!important;color:" + on(btn) + "!important;border-color:" + btn + "!important}"
      + ".btn.white{background:" + card + "!important;color:" + ink(btn) + "!important}"
      + ".btn.outline{background:transparent!important;color:" + on(c) + "!important;border-color:" + on(c) + "!important}"
      /* secondary / ghost / tabs / chips: light surface, themed ink */
      + ".tab,.tabs button,.toggle button,.styleBtn,.btn.ghost,.cmdbtn.ghost,.varbtn,.refreshbtn,.toolbtn,.ghost,.tab-off,button[onclick=\"resetTheme()\"],.sb-chips button{background:" + card + "!important;color:" + ink(btn) + "!important;border-color:" + btn + "!important}"
      + ".tab.on,.tabs button.active,.toggle button.on,.styleBtn.on{background:" + btn + "!important;color:" + on(btn) + "!important;border-color:" + btn + "!important}"
      + "button[id^=\"tab_\"]:not(.tab-off),button[id^=\"reptab_\"]:not(.tab-off){background:" + btn + "!important;color:" + on(btn) + "!important}"
      + ".chip{background:" + bg1 + "!important;color:" + (lum(bg1) > 0.25 ? ink(btn) : "#ffffff") + "!important;border-color:" + btn + "!important}"
      /* semantic buttons/badges keep their meaning colours */
      + ".danger,.rejectbtn,.pausebtn,.cancelbtn,.cmdbtn.danger{background:" + card + "!important;color:#c62828!important;border-color:#c62828!important}"
      + ".resumebtn{background:" + card + "!important;color:#1565c0!important;border-color:#1565c0!important}"
      + ".badge.live,.badge.sent,.badge.optin,.badge-free{background:" + bg1 + "!important;color:" + ink(btn) + "!important;border-color:" + btn + "!important}"
      + ".badge-premium,.pricebadge{background:" + btn + "!important;color:" + on(btn) + "!important}"
      + ".conn{background:" + bg1 + "!important;color:" + ink(btn) + "!important}"
      /* inputs */
      + "input,select,textarea{background:" + card + "!important;color:" + cardInk + "!important;border-color:" + btn + "}"
      + "input:focus,select:focus,textarea:focus{outline-color:" + btn + "!important;border-color:" + btn + "!important}"
      + "input[type=checkbox],input[type=radio]{accent-color:" + btn + "}"
      /* tables */
      + "table th,.tbl th{color:" + ink(head) + "!important}"
      + "table th,table td,.tbl th,.tbl td{border-bottom-color:" + bg1 + "}"
      /* misc themed accents */
      + ".barfill,.mu-bar{background:" + btn + "!important}"
      + ".prevnext a,.link{color:" + ink(btn) + "!important;border-color:" + btn + "!important}"
      + ".sb-head a,.sb-head button{background:transparent!important;color:" + on(btn) + "!important}"
      + ".sb-msgs{background:" + bg1 + "!important}.sb-bot{background:" + card + "!important;color:" + cardInk + "!important}"
      + "#bhPanel a{color:" + cardInk + "}";
    if (t && (t.style === "shine" || t.style === "mix")) {
      s += "button,.mainbtn,.btn.green{background:linear-gradient(180deg," + btn + "," + btn + "dd)!important;box-shadow:0 4px 14px rgba(0,0,0,.20)!important}"
        + ".stat,.card,.panel{box-shadow:0 6px 18px rgba(0,0,0,.08)!important}";
    }
    return s;
  }

  function apply(t) {
    var st = document.getElementById("bms-theme");
    if (!st) { st = document.createElement("style"); st.id = "bms-theme"; (document.head || document.documentElement).appendChild(st); }
    st.textContent = css(t || {});
    try {
      var m = document.querySelector('meta[name="theme-color"]');
      if (m) m.content = pick(t, "color");
    } catch (e) {}
    window.__bmsTheme = t || {};
  }

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem("lm_theme") || "{}") || {}; } catch (e) { saved = {}; }
  apply(saved); /* before paint: this script is parser-blocking in <head> */
  window.BMSTheme = { apply: apply, defaults: DEF };

  /* Refresh from owner settings (same keys as before) on EVERY page, not just
     some. Only overwrites the cache when the owner actually set colours, so
     the clean default is never replaced by a forced gradient. Silent on
     offline / signed-out / RLS refusal: the cached theme simply stays. */
  function refresh(tries) {
    try {
      var sb = (window.BMS && window.BMS.sb) ? window.BMS.sb() : null;
      if (!sb) { if (tries > 0) setTimeout(function () { refresh(tries - 1); }, 800); return; }
      sb.from("settings").select("key,value").then(function (r) {
        try {
          var s = {}; ((r && r.data) || []).forEach(function (row) { s[row.key] = row.value; });
          var keys = ["brand_color", "color_sidebar", "color_button", "color_heading", "color_bg1", "color_bg2", "color_card", "theme_style"];
          if (!keys.some(function (k) { return s[k]; })) return;
          var c = s.brand_color || DEF.color;
          var t = {
            color: c, sidebar: s.color_sidebar || c, button: s.color_button || c, heading: s.color_heading || c,
            bg1: s.color_bg1 || "#e8f5ee", bg2: s.color_bg2 || "#ffffff", card: s.color_card || "#ffffff",
            style: s.theme_style || "matte"
          };
          var cur = ""; try { cur = localStorage.getItem("lm_theme") || ""; } catch (e) {}
          if (JSON.stringify(t) !== cur) {
            try { localStorage.setItem("lm_theme", JSON.stringify(t)); } catch (e) {}
            apply(t);
          }
        } catch (e) {}
      }, function () {});
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { refresh(6); });
  else refresh(6);
})();

/* BMS v16 shared shell — features that used to exist on only 19/42 pages now
   run identically on every page: dark mode (lm_dark), Ctrl+K search,
   owner announcement / maintenance / suspension, and a language selector on
   sidebar pages that were missing one. */
(function () {
  "use strict";
  try {
    if (document.documentElement.dataset.theme === "dark") {
      var dst = document.createElement("style"); dst.id = "bms-dark";
      dst.textContent = "body{background:#12181a!important;color:#e8ecec!important}.panel,.card,.stat,.svc,.plan,.biz,.order,.cartrow,.review,.modal,.logo-card{background:#1c2426!important;color:#e8ecec!important;border-color:#33403f!important}input,select,textarea{background:#232d2f!important;color:#e8ecec!important;border-color:#3a4744!important}p,span,li,td,th,label{color:inherit}.empty,.meta{color:#9fb3ae!important}.tab,.tabs button,.styleBtn{background:#1c2426!important}";
      (document.head || document.documentElement).appendChild(dst);
    }
  } catch (e) {}

  var TABS = [["Dashboard","dashboard"],["Command Center","command"],["Modules","modules"],["Suppliers & Billing","contacts"],["Sales & Invoices","campaigns"],["Purchases & Expenses","post-crm"],["Invoice Preview","preview"],["Point of Sale (POS)","pos"],["Inventory","inventory"],["HRMS","hrms"],["Payroll","payroll"],["Accounting","accounting"],["Appointments & Bookings","booking"],["Multi-branch","branches"],["Approvals","approvals"],["Reports","reports"],["Support Desk","support-desk"],["Staff & Team","team"],["Agency","agency"],["Licence & White-Label","licence"],["Subscription","subscription"],["Checkout","checkout"],["Integrations","integrations"],["Reviews","reviews"],["Partner","partner"],["Branleash Hub","hub"],["User Guide","guide"],["FAQs","faq"],["Business Profile","bio"],["Service Status","status"],["Terms","terms"]];
  document.addEventListener("keydown", function (e) {
    if (!((e.ctrlKey || e.metaKey) && e.key && e.key.toLowerCase() === "k")) return;
    e.preventDefault();
    if (document.getElementById("lmSearch")) return;
    var ov = document.createElement("div"); ov.id = "lmSearch";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:10000;display:flex;align-items:flex-start;justify-content:center;padding:60px 16px";
    ov.innerHTML = '<div style="background:var(--bms-card,#fff);border-radius:14px;max-width:480px;width:100%;padding:16px;color:inherit"><input id="lmSearchIn" placeholder="Search a tab or feature..." style="width:100%;padding:12px;border:1px solid #ccc;border-radius:10px;font-size:16px;box-sizing:border-box"><div id="lmSearchList" style="margin-top:10px;max-height:320px;overflow:auto"></div></div>';
    document.body.appendChild(ov);
    function render(q) {
      document.getElementById("lmSearchList").innerHTML = TABS.filter(function (t) { return t[0].toLowerCase().indexOf(q.toLowerCase()) >= 0; })
        .map(function (t) { return '<a href="/' + t[1] + '.html" style="display:block;padding:11px 12px;border-radius:8px;color:inherit;text-decoration:none;font-weight:600">' + t[0] + "</a>"; }).join("")
        || '<p style="color:#888;padding:10px">Nothing found.</p>';
    }
    render("");
    var inp = document.getElementById("lmSearchIn"); inp.focus();
    inp.addEventListener("input", function () { render(inp.value); });
    ov.addEventListener("click", function (ev) { if (ev.target === ov) ov.remove(); });
    document.addEventListener("keydown", function esc(ev) { if (ev.key === "Escape") { ov.remove(); document.removeEventListener("keydown", esc); } });
  });

  function shell() {
    /* Language selector on sidebar pages that had none (12 pages): same
       15 languages, same "lang" key, reload applies dictionaries. */
    try {
      if (document.querySelector(".sidebar") && !document.getElementById("langSelect")) {
        var host = document.querySelector(".layout .topbar") || document.querySelector(".topbar") || document.querySelector(".main");
        if (host) {
          var sel = document.createElement("select");
          sel.id = "langSelect"; sel.setAttribute("aria-label", "Language");
          sel.style.cssText = "padding:10px;border:1px solid #ccc;border-radius:8px;font-size:15px";
          sel.innerHTML = '<option value="en">English</option><option value="ur">اردو (Urdu)</option><option value="ar">العربية (Arabic)</option><option value="fa">فارسی (Persian)</option><option value="hi">हिन्दी (Hindi)</option><option value="bn">বাংলা (Bengali)</option><option value="es">Español</option><option value="fr">Français</option><option value="pt">Português</option><option value="tr">Türkçe</option><option value="id">Bahasa Indonesia</option><option value="zh">中文 (Mandarin)</option><option value="ru">Русский</option><option value="de">Deutsch</option><option value="ja">日本語</option>';
          sel.value = window.__bmsLang || localStorage.getItem("lang") || "en";
          sel.onchange = function () {
            if (typeof window.setLang === "function") window.setLang(sel.value);
            else { try { localStorage.setItem("lang", sel.value); } catch (e) {} var u=new URL(location.href); u.searchParams.set("lang", sel.value); location.href=u.toString(); }
          };
          host.appendChild(sel);
        }
      }
    } catch (e) {}

    /* Owner announcement / maintenance / suspension — same settings keys and
       behaviour as before, now on every page. Silent when signed out/offline. */
    (async function () {
      try {
        var sb = (window.BMS && window.BMS.sb) ? window.BMS.sb() : (typeof window.sb !== "undefined" ? window.sb : null);
        if (!sb) return;
        var page = (location.pathname.split("/").pop() || "index.html").replace(".html", "");
        var r = await sb.from("settings").select("key,value");
        var map = {}; ((r && r.data) || []).forEach(function (row) { map[row.key] = row.value; });
        if (map["announcement_active"] === "on" && (map["announcement_text"] || map["announcement_image"])) {
          var bar = document.createElement("div");
          bar.style.cssText = "background:var(--bms-sidebar,#0a7d4f);color:var(--bms-on-sidebar,#fff);text-align:center;padding:10px 16px;font-weight:700;font-size:14px;position:relative;z-index:9000";
          if (map["announcement_image"]) {
            bar.style.padding = "0";
            var img = document.createElement("img");
            img.src = map["announcement_image"]; img.alt = map["announcement_text"] || ((window.LM_DICT&&window.LM_DICT[window.__bmsLang||localStorage.getItem("lang")||"en"]||{}).Announcement||"Announcement");
            img.style.cssText = "display:block;width:100%;max-height:220px;object-fit:cover";
            if (map["announcement_link"]) { var a = document.createElement("a"); a.href = map["announcement_link"]; a.appendChild(img); bar.appendChild(a); }
            else bar.appendChild(img);
            if (map["announcement_text"]) { var cap = document.createElement("div"); cap.style.cssText = "padding:8px 16px"; cap.textContent = "📢 " + map["announcement_text"]; bar.appendChild(cap); }
          } else bar.textContent = "📢 " + map["announcement_text"];
          document.body.insertBefore(bar, document.body.firstChild);
        }
        var u = await sb.auth.getUser(); var user = u && u.data && u.data.user;
        if (!user || user.email === "syedausaf1991@gmail.com") return;
        var maint = []; try { maint = JSON.parse(map["maintenance_tabs"] || "[]"); } catch (e) {}
        var suspended = false;
        try {
          var b = await sb.from("businesses").select("suspended").eq("auth_user_id", user.id);
          suspended = ((b && b.data) || []).some(function (x) { return x.suspended; });
        } catch (e) {}
        function block(icon, title, text) {
          var ov = document.createElement("div");
          ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:10001;display:flex;align-items:center;justify-content:center;padding:20px";
          ov.innerHTML = '<div style="background:var(--bms-card,#fff);border-radius:16px;max-width:440px;width:100%;padding:30px;text-align:center;color:inherit"><div style="font-size:44px">' + icon + '</div><h2 style="margin:10px 0">' + title + '</h2><p style="line-height:1.6">' + text + '</p><a href="/dashboard.html" style="display:inline-block;margin-top:14px;padding:13px 26px;border-radius:10px;background:var(--bms-button,#0a7d4f);color:var(--bms-on-button,#fff);font-weight:bold;text-decoration:none">Dashboard</a></div>';
          document.body.appendChild(ov);
        }
        if (suspended && page !== "dashboard") block("⏸️", "Account Paused", "Your account is temporarily paused by the owner. Please contact support to reactivate.");
        else if (maint.indexOf(page) >= 0) block("🛠️", "Coming Soon", "This section is under maintenance and will be back shortly. Thank you for your patience.");
      } catch (e) {}
    })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", shell);
  else shell();
})();

/* New services nav (added): links into sidebar, no duplicate. */
(function(){function add(){var bar=document.querySelector('.sidebar');if(!bar)return;
[["qr-menu.html", "\ud83c\udf7d QR Generator"], ["loyalty.html", "\u2b50 Loyalty"], ["esign.html", "\u270d E-Sign"]].forEach(function(l){if(bar.querySelector('a[href="/'+l[0]+'"]'))return;
var a=document.createElement('a');a.href='/'+l[0];a.textContent=l[1];
var sp=bar.querySelector('.spacer');if(sp)bar.insertBefore(a,sp);else bar.appendChild(a);});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})();

/* Re-test fix layer: contrast headings, logged-out app pages gated to
   sign-in (dashboard never exposed), floating stack never overlaps the
   bottom bar / Hub / support / guide bar. */
(function(){try{var p=(location.pathname.split("/").pop()||"").replace(/\.html$/i,"").toLowerCase();var PUB={"":1,"index":1,"login":1,"subscription":1,"checkout":1,"hub":1,"guide":1,"faq":1,"terms":1,"reset-password":1,"partner":1,"bio":1,"status":1,"licence":1,"reviews":1,"services":1};if(PUB[p])return;var ok=false;for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&/^sb-.*-auth-token$/.test(k)&&(localStorage.getItem(k)||"").indexOf("access_token")>-1){ok=true;break;}}if(!ok){document.documentElement.style.visibility="hidden";location.replace("/login.html?lang="+(window.__bmsLang||localStorage.getItem("lang")||"en")+"&next="+encodeURIComponent(p+".html"));}}catch(e){}})();
(function(){
"use strict";
var LANGS=[["en","English"],["ur","اردو (Urdu)"],["ar","العربية (Arabic)"],["fa","فارسی (Persian)"],["hi","हिन्दी (Hindi)"],["bn","বাংলা (Bengali)"],["es","Español"],["fr","Français"],["pt","Português"],["tr","Türkçe"],["id","Bahasa Indonesia"],["zh","中文 (Mandarin)"],["ru","Русский"],["de","Deutsch"],["ja","日本語"]];
if(typeof window.setLang!=="function"){window.setLang=function(l){try{localStorage.setItem("lang",l);}catch(e){}var u=new URL(location.href);u.searchParams.set("lang",l);location.href=u.toString();};}
function signedIn(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&/^sb-.*-auth-token$/.test(k)){var v=localStorage.getItem(k)||"";if(v.indexOf("access_token")>-1)return true;}}}catch(e){}return false;}
function css(){
 if(document.getElementById("bl-click-fix"))return;
 var dark=document.documentElement.dataset.theme==="dark";
 var ink=dark?"#eef4f0":"#14201a",muted=dark?"#c9d8cf":"#43564c",card=dark?"#1c2426":"#ffffff";
 var s=document.createElement("style");s.id="bl-click-fix";
 s.textContent=[
 "html{scroll-padding-top:110px} [id]{scroll-margin-top:110px}",
 "html,body{overflow-x:clip} body{padding-bottom:104px}",
  (dark?"body{background:#12181a!important;color:#eef4f0!important}":"body{color:#14201a!important}"),
  ".wrap,.box{color:"+ink+"!important}",
 /* public header: dark bar, white text, wraps instead of overflowing */
 "body>.topbar{background:linear-gradient(90deg,var(--bms-sidebar-deep,#043d27),var(--bms-sidebar-end,#065f3c))!important;color:var(--bms-on-sidebar,#fff)!important;flex-wrap:wrap!important;max-width:100vw;box-sizing:border-box}",
 "body>.topbar a,body>.topbar .logo,body>.topbar>div:first-child{color:var(--bms-on-sidebar,#fff)!important}",
 "body>.topbar nav{display:flex;flex-wrap:wrap;gap:2px 4px;justify-content:center;min-width:0}",
 "body>.topbar select{background:#fff!important;color:#14201a!important;max-width:170px}",
 /* inner header: transparent, dark heading (never white-on-white) */
 ".layout .topbar,.main>.topbar{background:transparent!important;color:"+ink+"!important;box-shadow:none!important;flex-wrap:wrap!important}",
 ".layout .topbar h1,.layout .topbar h2,.layout .topbar h3,.main>h1,.main h1{color:"+(dark?"#eef4f0":"var(--bms-heading-ink,#065f3c)")+"!important}",
 ".layout .topbar select,.main select{background:"+card+"!important;color:"+ink+"!important}",
 /* main column + cards: readable text on their own surface */
 ".main{background:transparent!important;color:"+ink+"!important;min-width:0}",
 ".panel,.card,.stat,.campaign,.review,.pricebox,.svc,.plan,.details,details{background:"+card+"!important;color:"+ink+"!important}",
 ".panel p,.panel li,.card p,.card li,.stat span,.meta,.sub,.empty{color:"+muted+"!important}",
 "h1,h2,h3,h4,summary{color:"+(dark?"#eef4f0":"var(--bms-heading-ink,#065f3c)")+"!important}",
  "body>.topbar h1,body>.topbar h2,body>.topbar h3,.sidebar h1,.sidebar h2,.sidebar h3,.bl-public-bar h1,.bl-public-bar h2{color:var(--bms-on-sidebar,#fff)!important}",
  ".hero,.cta{background:linear-gradient(135deg,var(--bms-color-deep,#043d27),var(--bms-color-end,#065f3c))!important;color:var(--bms-on-color,#fff)!important}",
  ".price,.bigprice,.plan-price,.stat b{color:"+(dark?"#7ee2b8":"var(--bms-heading-ink,#065f3c)")+"!important}",
 ".hero h1,.hero h2,.hero p,.cta h1,.cta h2,.cta p,.video h3,.video p{color:var(--bms-on-color,#fff)!important}",
 /* v31 sidebar: owner colour surface, contrast-picked text (never hard green) */
 ".sidebar{background:linear-gradient(180deg,var(--bms-sidebar-deep,#043d27),var(--bms-sidebar-end,#065f3c))!important;color:var(--bms-on-sidebar,#fff)!important}",
 ".sidebar a,.sidebar .brand,.sidebar .brandsub,.sidebar .logout{color:var(--bms-on-sidebar,#fff)!important}",
 ".sidebar a.active,.sidebar a.on{background:var(--bms-card,#fff)!important;color:var(--bms-sidebar-ink,#065f3c)!important}",
 /* floating stack: support 18, hub 76, guide bar clear of both */
 "#bhBtn{bottom:76px!important;right:14px!important;z-index:99998!important}",
 "#bhPanel{bottom:126px!important;right:14px!important;max-height:calc(100dvh - 150px);overflow:auto}",
 ".sb-btn{bottom:18px!important;right:18px!important;z-index:99997!important}",
 ".sb-panel{bottom:126px!important;right:18px!important;z-index:99999!important;max-height:calc(100dvh - 146px)}",
 "#lmGuideBar{position:relative!important;left:auto!important;right:auto!important;bottom:auto!important;transform:none!important;max-width:680px!important;flex-wrap:wrap;margin:18px auto!important}",
 "html[dir=rtl] #bhBtn,html[dir=rtl] #bhPanel{right:14px!important;left:auto!important}",
  "html[dir=rtl] .sb-btn,html[dir=rtl] .sb-panel{right:18px!important;left:auto!important}",
  "html[dir=rtl] #lmGuideBar{left:auto!important;right:auto!important}",
 "@media(max-width:760px){body{padding-bottom:300px!important}.sb-btn{bottom:92px!important}.sb-panel{bottom:208px!important;max-height:calc(100dvh - 228px)}#bhBtn{bottom:158px!important}#bhPanel{bottom:208px!important;max-height:calc(100dvh - 228px)}#lmGuideBar{position:relative!important;bottom:auto!important;left:auto!important;right:auto!important;max-width:94vw!important;justify-content:center;margin:14px auto!important}#blTranslateBtn{bottom:92px!important;left:14px!important;right:auto!important;max-width:calc(100vw - 110px)!important}body>.topbar{padding:12px!important}body>.topbar nav{order:3;flex:1 1 100%;flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;scrollbar-width:none}body>.topbar nav a{flex:0 0 auto}}",
 "@media(max-width:760px){#bhBtn,.sb-btn,#bmsAskAI{transition:transform .25s ease,opacity .25s ease}html.bl-stack-hide #bhBtn,html.bl-stack-hide .sb-btn,html.bl-stack-hide #bmsAskAI{transform:translateY(240px)!important;opacity:0!important;pointer-events:none!important}}",
 ".bl-public-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;background:linear-gradient(90deg,var(--bms-sidebar-deep,#043d27),var(--bms-sidebar-end,#065f3c));color:var(--bms-on-sidebar,#fff);padding:12px 16px;border-radius:14px;margin:0 0 18px}",
 ".bl-public-bar a{color:var(--bms-on-sidebar,#fff)!important;text-decoration:none;font-weight:700;padding:8px 10px}",
 ".bl-public-bar select{background:#fff!important;color:#14201a!important;padding:9px;border-radius:8px;border:0;max-width:170px}"
 ].join("\n");
 (document.head||document.documentElement).appendChild(s);
}
function makeSelect(){
 var sel=document.createElement("select");sel.id="langSelect";sel.setAttribute("aria-label","Language");
 sel.style.cssText="padding:10px;border:1px solid #c9dcd1;border-radius:8px;font-size:15px;background:#fff;color:#14201a;max-width:180px";
 sel.innerHTML=LANGS.map(function(x){return '<option value="'+x[0]+'">'+x[1]+"</option>";}).join("");
 try{sel.value=window.__bmsLang||localStorage.getItem("lang")||"en";}catch(e){}
 sel.onchange=function(){window.setLang(sel.value);};
 return sel;
}
function run(){
 css();
 var logged=signedIn();
 var page=(location.pathname.split("/").pop()||"").replace(/\.html$/i,"").toLowerCase();
 var PUBLIC={"":1,"index":1,"login":1,"subscription":1,"checkout":1,"hub":1,"guide":1,"faq":1,"terms":1,"reset-password":1,"partner":1,"bio":1,"status":1,"licence":1,"reviews":1,"services":1};
 if(!logged&&!PUBLIC[page]){document.documentElement.style.visibility="hidden";location.replace("/login.html?lang="+(window.__bmsLang||localStorage.getItem("lang")||"en")+"&next="+encodeURIComponent(page+".html"));return;}
 var sidebar=document.querySelector(".sidebar");
 var main=document.querySelector(".main");
 if(sidebar&&!logged){
   sidebar.style.display="none";
   if(main&&!document.querySelector(".bl-public-bar")){
     var bar=document.createElement("div");bar.className="bl-public-bar";
     bar.innerHTML='<a href="/index.html" style="font-size:18px">Branleash</a><span><a href="/index.html">Home</a><a href="/subscription.html">Pricing</a><a href="/guide.html">User Guide</a><a href="/faq.html">FAQs</a><a href="/login.html">Sign In</a><a href="/login.html">Start Free Trial</a></span>';
     main.insertBefore(bar,main.firstChild);
   }
 }
 /* language selector: sync existing, inject where missing */
 var existing=document.getElementById("langSelect")||document.getElementById("homeLang")||document.getElementById("lang");
 if(existing){try{existing.value=window.__bmsLang||localStorage.getItem("lang")||"en";}catch(e){}}
 else{
   var host=document.querySelector(".bl-public-bar")||document.querySelector(".layout .topbar")||document.querySelector("body>.topbar")||document.querySelector(".main")||document.body;
   if(host)host.appendChild(makeSelect());
 }
 /* empty reviews/video placeholders never show as fake content */
 document.querySelectorAll("#reviews,.section#reviews").forEach(function(sec){
   if(/will appear here soon/i.test(sec.textContent))sec.style.display="none";
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
})();

/* v54 mobile: fixed Ask AI/Hub/Support stack must not cover the hero or
   its buttons on the first screen. On phones the stack stays hidden until
   the customer scrolls a little, then slides in on the physical right. */
(function(){try{
  function upd(){var hide=window.innerWidth<=760&&window.scrollY<220;
    document.documentElement.classList.toggle("bl-stack-hide",hide);}
  upd();
  window.addEventListener("scroll",upd,{passive:true});
  window.addEventListener("resize",upd);
  document.addEventListener("DOMContentLoaded",upd);
}catch(e){}})();
