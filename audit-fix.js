/* Branleash audit fix (shared, every page): Hub landing links, emoji UI
   icons -> SVG, Urdu Nastaliq/RTL + common-string cleanup, contrast guard,
   pricing defaults ($72/$149/$199, owner-adjustable), bottom-bar/Hub stack.
   No data is sent anywhere; this only fixes presentation in the browser. */
(function () {
  "use strict";
  if (window.__afAuditFix) return;
  window.__afAuditFix = true;

  var APPS = {
    SCMS: "https://marketing-outreach-lac.vercel.app/",
    SCCMS: "https://sccms-one.vercel.app/",
    GADMS: "https://gadms.vercel.app/",
    BMS: "https://bms-one-delta.vercel.app/",
    CMS: "https://cms-sigma-indol.vercel.app/",
    "Branleash AI": "https://branleash-ai.vercel.app/"
  };
  var DOMAIN_APP = {
    "marketing-outreach-lac.vercel.app": "SCMS",
    "sccms-one.vercel.app": "SCCMS",
    "gadms.vercel.app": "GADMS",
    "bms-one-delta.vercel.app": "BMS",
    "bms-locmedic.vercel.app": "BMS",
    "cms-sigma-indol.vercel.app": "CMS",
    "cms-locmedic.vercel.app": "CMS",
    "branleash-ai.vercel.app": "Branleash AI"
  };
  var PRICE_DEFAULTS = { Base: 72, Advance: 149, Pro: 199 };

  function lang() {
    try { return window.__bmsLang || localStorage.getItem("lang") || document.documentElement.lang || "en"; }
    catch (e) { return document.documentElement.lang || "en"; }
  }

  /* ---- (3) Urdu / RTL ---- */
  var UR_COMMON = {
    "Dashboard": "ڈیش بورڈ", "Home": "مرکزی صفحہ", "Settings": "ترتیبات",
    "Sign In": "سائن ان کریں", "Sign in": "سائن ان کریں", "Sign Out": "سائن آؤٹ کریں",
    "Logout": "لاگ آؤٹ", "Log out": "لاگ آؤٹ", "Save": "محفوظ کریں",
    "Cancel": "منسوخ کریں", "Delete": "حذف کریں", "Edit": "ترمیم کریں",
    "Search": "تلاش کریں", "Pricing": "قیمتیں", "Plans": "پلانز",
    "Base": "بیس", "Advance": "ایڈوانس", "Pro": "پرو",
    "Subscribe": "سبسکرائب کریں", "Subscription": "سبسکرپشن",
    "Hub": "مرکز", "Branleash Hub": "بران لیش مرکز",
    "Branleash — One Window": "بران لیش — ایک ونڈو",
    "Open": "کھولیں", "Locked": "مقفل", "Locked — Subscribe": "مقفل — سبسکرائب کریں",
    "You are here": "آپ یہاں ہیں", "Here": "یہاں",
    "Game & App": "گیم اور ایپ", "Business Management": "کاروباری انتظام",
    "Social & Marketing": "سوشل اور مارکیٹنگ", "Content Creation": "مواد سازی",
    "Customer Management": "کسٹمر انتظام",
    "Included with every software": "ہر سافٹ ویئر کے ساتھ شامل",
    "Included with every software — works only on your open software":
      "ہر سافٹ ویئر کے ساتھ شامل — صرف آپ کے کھلے سافٹ ویئرز پر کام کرتا ہے",
    "Data flow & handoffs": "ڈیٹا کا بہاؤ اور حوالگی",
    "Prices are owner-adjustable and may change anytime.":
      "قیمتیں مالک کی مرضی سے کسی بھی وقت تبدیل ہو سکتی ہیں۔",
    "per month": "فی مہینہ", "/month": "/مہینہ", "/mo": "/مہینہ",
    "Free Trial": "مفت آزمائش", "14-Day Free Trial": "14 دن کی مفت آزمائش",
    "Guide": "رہنما", "User Guide": "صارف رہنما", "Support": "معاونت",
    "Reports": "رپورٹس", "Team": "ٹیم", "Contacts": "رابطے",
    "Campaigns": "مہمات", "Projects": "پروجیکٹس", "Apps": "ایپس",
    "Builder": "بلڈر", "Publishing": "اشاعت", "Monetisation": "کمائی",
    "Licence": "لائسنس", "Characters": "کردار", "Graphics": "گرافکس",
    "Inventory": "انوینٹری", "Accounting": "اکاؤنٹنگ", "Booking": "بکنگ",
    "Payroll": "تنخواہیں", "Branches": "شاخیں", "Modules": "ماڈیولز",
    "Menu": "مینو", "More": "مزید", "Create": "بنائیں", "Add": "شامل کریں",
    "Back": "واپس", "Next": "اگلا", "Close": "بند کریں", "Loading…": "لوڈ ہو رہا ہے…",
    "Coming Soon": "جلد آ رہا ہے", "Page Guide": "صفحہ رہنما", "Next step:": "اگلا مرحلہ:",
    "Modules": "ماڈیولز", "Features": "خصوصیات", "Services": "خدمات",
    "How it works": "یہ کیسے کام کرتا ہے", "See Modules": "ماڈیولز دیکھیں",
    "See How It Works": "دیکھیں یہ کیسے کام کرتا ہے",
    "Start Free Trial": "مفت آزمائش شروع کریں",
    "Main": "مرکزی", "Operations": "آپریشنز", "People": "عملہ",
    "Grow": "ترقی", "Account": "اکاؤنٹ",
    "Command Center": "کمانڈ سینٹر", "Suppliers & Billing": "سپلائرز اور بلنگ",
    "Point of Sale (POS)": "پوائنٹ آف سیل (POS)", "Accounting": "اکاؤنٹنگ",
    "Sales & Invoices": "فروخت اور رسیدیں",
    "Appointments & Bookings": "اپائنٹمنٹس اور بکنگز", "HRMS": "HRMS",
    "Staff & Team": "عملہ اور ٹیم", "Payroll": "تنخواہیں",
    "Support Desk": "معاونت ڈیسک", "Multi-branch": "کثیر شاخیں",
    "Approvals": "منظوریاں", "Integrations": "انٹیگریشنز",
    "Reviews": "جائزے", "Agency": "ایجنسی",
    "Licence & White-Label": "لائسنس اور وائٹ لیبل", "FAQs": "عام سوالات",
    "Logout": "لاگ آؤٹ", "Choose your module": "اپنا ماڈیول چنیں",
    "Business, On Your Command.": "کاروبار، آپ کے حکم پر۔",
    "BMS by Branleash": "BMS بذریعہ بران لیش",
    "Yearly billing saves 20%. Prices are owner-adjustable and may change anytime.":
      "سالانہ بلنگ پر 20٪ بچت۔ قیمتیں مالک کی مرضی سے کسی بھی وقت تبدیل ہو سکتی ہیں۔",
    "QR Generator": "QR مینو", "Loyalty": "وفاداری", "E-Sign": "ای دستخط",
    "Reviews": "جائزے", "Open menu": "مینو کھولیں",
    "Base — dashboard, inventory, sales & invoices, suppliers, reports":
      "بیس — ڈیش بورڈ، انوینٹری، فروخت اور رسیدیں، سپلائرز، رپورٹس",
    "Advance — everything in Base, plus POS, HRMS, payroll, bookings, support desk and multi-branch":
      "ایڈوانس — بیس کی ہر چیز، علاوہ POS، HRMS، تنخواہیں، بکنگز، معاونت ڈیسک اور کثیر شاخیں",
    "Pro — everything in Advance, plus full AI Command Center, advanced reports, accounting journal and API + Webhooks":
      "پرو — ایڈوانس کی ہر چیز، علاوہ مکمل AI کمانڈ سینٹر، جدید رپورٹس، اکاؤنٹنگ جرنل اور API + ویب ہکس",
    "Every plan: unlimited team users, 15 languages, and Branleash AI included on your open software":
      "ہر پلان: لامحدود ٹیم صارفین، 15 زبانیں، اور آپ کے کھلے سافٹ ویئر پر Branleash AI شامل"
  };
  function applyUrduChrome() {
    var l = lang();
    var rtl = (l === "ur" || l === "ar" || l === "fa");
    document.documentElement.lang = l;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    document.documentElement.classList.toggle("af-ur", l === "ur");
    if ((l === "ur" || l === "ar" || l === "fa") &&
        !document.getElementById("afNastaliq")) {
      var link = document.createElement("link");
      link.id = "afNastaliq"; link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&family=Noto+Naskh+Arabic:wght@400;600;700&display=swap";
      document.head.appendChild(link);
    }
    if (l !== "ur" || !document.body) return;
    /* Mixing saaf: common English UI leftovers in chrome -> asal Urdu script.
       Brand/product names (Branleash, GADMS, BMS, SCMS, SCCMS, CMS) stay. */
    var sel = ".sidebar a,.pro-rail a,.sidebar span,.pro-rail span,nav a,header a,button,button span,h1,h2,h3,h4,.card h3,.card p,#pricing li,#pricing li span,#pricing p,.af-nav-group,#bhBtn,#bhPanel a,#lmGuideBar a,#lmGuideBar span";
    document.querySelectorAll(sel).forEach(function (el) {
      el.childNodes.forEach(function (n) {
        if (n.nodeType !== 3) return;
        var t = n.nodeValue.trim();
        if (UR_COMMON[t]) n.nodeValue = n.nodeValue.replace(t, UR_COMMON[t]);
      });
    });
  }

  /* ---- (2) Hub links: sahi landing (root), stale domains saaf ---- */
  function fixHubLinks() {
    try {
      Object.keys(APPS).forEach(function (k) {
        var saved = localStorage.getItem("branleash_url_" + k);
        if (saved && saved.replace(/\/?$/, "/") !== APPS[k]) {
          localStorage.removeItem("branleash_url_" + k);
        }
      });
    } catch (e) {}
    if (!document.body) return;
    document.querySelectorAll("a[href]").forEach(function (a) {
      var href = a.getAttribute("href") || "";
      var m = href.match(/^https?:\/\/([a-z0-9.-]+\.vercel\.app)(\/[^?#]*)?/i);
      if (!m) return;
      var app = DOMAIN_APP[m[1].toLowerCase()];
      if (!app) return;
      var path = m[2] || "/";
      var isHub = a.hasAttribute("data-bh-app") ||
        /hub/i.test(a.className || "") ||
        !!a.closest("#bhPanel,.grid,.hub,.bl-public-bar");
      if (a.hasAttribute("data-bh-app") && !/subscription\.html$/i.test(path)) {
        a.setAttribute("href", APPS[app]); /* root landing, never /hub.html */
      } else if (isHub && (path === "/" || /hub\.html$/i.test(path))) {
        a.setAttribute("href", APPS[app]);
      } else if (/locmedic\.vercel\.app/i.test(m[1])) {
        a.setAttribute("href", APPS[app].replace(/\/$/, "") + (path === "/" ? "/" : path));
      }
    });
  }

  /* ---- (5) Emoji UI icons -> SVG ---- */
  var P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.3M18.5 15.4c1.6.7 2.6 2.2 3 4.6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.9-3.8 4-6 8-6s7.1 2.2 8 6"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.4"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5.5"/>',
    alert: '<path d="M12 3 2.5 20h19Z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r=".6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6 8.5-6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    box: '<path d="M12 3 21 7.5v9L12 21l-9-4.5v-9Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
    money: '<circle cx="12" cy="12" r="9"/><path d="M12 6.5v11M15 8.8c-.6-1-1.7-1.5-3-1.5-1.8 0-3 1-3 2.4 0 3.4 6 1.7 6 4.4 0 1.5-1.3 2.5-3 2.5-1.4 0-2.6-.6-3.2-1.7"/>',
    game: '<path d="M6 9h12a4.5 4.5 0 0 1 4.4 5.6l-.7 2.6a3 3 0 0 1-5.2 1.4L14.6 17H9.4l-1.9 1.6a3 3 0 0 1-5.2-1.4l-.7-2.6A4.5 4.5 0 0 1 6 9Z"/><path d="M7.5 12v4M5.5 14h4"/><circle cx="16" cy="12.5" r=".7"/><circle cx="18.2" cy="15" r=".7"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.6-4.6"/>',
    plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.6l5.9-.8Z"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
    file: '<path d="M6 2.5h8L19 7.5v14H6Z"/><path d="M14 2.5v5h5M9 13h6M9 17h6"/>',
    shield: '<path d="M12 3 5 5.5v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10v-5Z"/><path d="m9 12 2 2 4-4.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/>',
    cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M2.5 3.5h2l2.6 12h10.4l2-8H6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    heart: '<path d="M12 20.5S3.5 15.4 3.5 9.6A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.5 3.2c0 5.8-8.5 10.9-8.5 10.9Z"/>',
    bolt: '<path d="M13 2.5 4.5 13.5H11L9.5 21.5 18 10.5h-6.5Z"/>',
    book: '<path d="M5 3.5h13v17H5Z"/><path d="M5 3.5v17M9 8h5M9 12h5"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5Z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 3.5 3.5L16 13l4 4"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    send: '<path d="M21 3 10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8Z"/>',
    download: '<path d="M12 3v11M7.5 10 12 14.5 16.5 10"/><path d="M4 19.5h16"/>',
    upload: '<path d="M12 14V3M7.5 7 12 2.5 16.5 7"/><path d="M4 19.5h16"/>',
    edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17Z"/><path d="m13.5 6.5 3 3"/>',
    trash: '<path d="M4 7h16M9 7V3.5h6V7M6.5 7l1 13.5h9l1-13.5M10 11v6M14 11v6"/>',
    eye: '<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"/><circle cx="12" cy="12" r="3"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.5 1.5"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.5-1.5"/>',
    message: '<path d="M21 12a8 8 0 0 1-8 8H4l-1 1V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M8.5 11h7M8.5 14.5h4"/>',
    briefcase: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V8M3 13.5h18"/>',
    building: '<path d="M5 21V4h10v17M15 10h4v11M3 21h18"/><path d="M8.5 8h3M8.5 12h3M8.5 16h3"/>',
    layers: '<path d="m12 3 9 4.5-9 4.5-9-4.5Z"/><path d="m3.5 12.5 8.5 4.2 8.5-4.2M3.5 17l8.5 4.2L20.5 17"/>',
    rocket: '<path d="M12 15c5-3.5 7-8.5 7-12.5C15 2.5 10 4.5 6.5 9.5L4 10l1 4L9.5 13Z"/><circle cx="14.5" cy="9" r="1.8"/><path d="M6 15c-1.5.5-2.7 2-3.2 4.2C5 18.7 6.5 17.5 7 16M9.5 17.5c.2 1.6-.4 3-1.8 4.2"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 5H4a3 3 0 0 0 3.2 5M17 5h3a3 3 0 0 1-3.2 5M12 14v3M8.5 20.5h7M10 17h4l.7 3.5H9.3Z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-1.2-1-1.7-1-2.7 0-1 .8-1.7 2-1.7h1.8A4.2 4.2 0 0 0 21 10.6C20.7 6.4 16.8 3 12 3Z"/><circle cx="7.5" cy="10" r="1.1"/><circle cx="11" cy="7" r="1.1"/><circle cx="15.5" cy="9.5" r="1.1"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>',
    wrench: '<path d="M14.5 6.5a4 4 0 0 1 5.2-3.8l-2.9 2.9 1 2.4 2.4 1a4 4 0 0 1-5.2 4.2L7 21a2 2 0 0 1-2.8-2.8l7.8-8A4 4 0 0 1 14.5 6.5Z"/>',
    pause: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7M14 8.5v7"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 3.5v4h-4"/>',
    arrow: '<path d="M7 17 17 7M9 7h8v8"/>',
    x: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7"/>',
    wallet: '<path d="M3.5 7A2.5 2.5 0 0 1 6 4.5h12V7"/><path d="M3.5 7v10A2.5 2.5 0 0 0 6 19.5h14.5v-11H6A2.5 2.5 0 0 1 3.5 7Z"/><circle cx="16.5" cy="14" r="1.1"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
    store: '<path d="M4 10v10h16V10M3 6.5 5 3h14l2 3.5a3.2 3.2 0 0 1-6 1.8 3.4 3.4 0 0 1-6 0A3.2 3.2 0 0 1 3 6.5Z"/><path d="M9.5 20v-5h5v5"/>',
    music: '<path d="M9 18.5V5l11-2v13"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    camera: '<path d="M4 8h3l1.8-2.5h6.4L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>',
    pin: '<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4.5c4-2 7 2 12 0v8c-5 2-8-2-12 0"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4"/><path d="M5.5 12v8.5h13V12M12 8v12.5M12 8a3 3 0 1 1 3-3c0 2-3 3-3 3ZM12 8a3 3 0 1 0-3-3c0 2 3 3 3 3Z"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
    hex: '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4Z"/><circle cx="12" cy="12" r="2.4"/>',
    dot: '<circle cx="12" cy="12" r="4"/>',
    headset: '<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="7" rx="2"/><rect x="17" y="13" width="4" height="7" rx="2"/><path d="M19 20a3 3 0 0 1-3 2h-3"/>',
    qr: '<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><path d="M13.5 13.5h3v3h-3zM20.5 13.5v3M13.5 20.5h3M20.5 17.5v3h-3"/>'
  };
  var EMOJI_ICON = [
    [/[🏠🏡]/u, "home"], [/[📊📈📉]/u, "chart"], [/[👥👨‍👩‍👧‍👦🤝]/u, "users"],
    [/[👤🧑👨👩]/u, "user"], [/[⚙️🔧🛠️]/u, "gear"], [/[🔒🔐🗝️🔑]/u, "lock"],
    [/[✅✔️☑️]/u, "check"], [/[⚠️🚨❗]/u, "alert"], [/[✉️📧📩💌]/u, "mail"],
    [/[📅🗓️]/u, "calendar"], [/[📦🗃️📁📂]/u, "box"], [/[💰💵💸🪙]/u, "money"],
    [/[🎮🕹️👾🎲]/u, "game"], [/[📱📲☎️📞]/u, "phone"], [/[🔍🔎]/u, "search"],
    [/[➕]/u, "plus"], [/[⭐🌟]/u, "star"], [/[🔔]/u, "bell"],
    [/[📄📋📝🧾📃]/u, "file"], [/[🛡️]/u, "shield"], [/[🌐🌍🌎🌏]/u, "globe"],
    [/[🛒🛍️]/u, "cart"], [/[🕐🕒⏰⏳⌛]/u, "clock"], [/[❤️💚💙🧡💜🖤🤍]/u, "heart"],
    [/[⚡]/u, "bolt"], [/[📖📚📕]/u, "book"], [/[▶️🎬🎥📺]/u, "play"],
    [/[🖼️🖼🎨]/u, "image"], [/[🎤🎙️]/u, "mic"], [/[📤📨]/u, "send"],
    [/[⬇️📥]/u, "download"], [/[⬆️]/u, "upload"], [/[✏️✍️🖊️]/u, "edit"],
    [/[🗑️]/u, "trash"], [/[👀👁️]/u, "eye"], [/[🔗]/u, "link"],
    [/[💬💭]/u, "message"], [/[💼]/u, "briefcase"], [/[🏢🏭🏥🏫]/u, "building"],
    [/[🧩🧱]/u, "layers"], [/[🚀]/u, "rocket"], [/[🏆🥇]/u, "trophy"],
    [/[🎯]/u, "target"], [/[🎭]/u, "palette"], [/[💻⌨️]/u, "code"],
    [/[⏸️⏹️]/u, "pause"], [/[🔄♻️↩️↪️]/u, "refresh"], [/[↗️↗]/u, "arrow"],
    [/[❌✕✖️]/u, "x"], [/[ℹ️]/u, "info"], [/[👛]/u, "wallet"],
    [/[💳]/u, "card"], [/[🏪🏬]/u, "store"], [/[🎵🎶]/u, "music"], [/[🎧]/u, "headset"],
    [/[📷📸🤳]/u, "camera"], [/[📍📌]/u, "pin"], [/[🚩🏁]/u, "flag"],
    [/[🎁🎉🎊]/u, "gift"], [/[✨💫]/u, "spark"], [/[⬢⬣]/u, "hex"],
    [/[●⬤]/u, "dot"], [/[🤖]/u, "spark"], [/[🧑‍💼]/u, "users"], [/[🧮]/u, "chart"], [/[🍽️🔳▦]/u, "qr"], [/[💇]/u, "user"], [/[💊]/u, "shield"], [/[🏥]/u, "building"], [/[🚚]/u, "box"], [/[🏭]/u, "building"], [/[🧪]/u, "spark"], [/[🌿]/u, "layers"], [/[🏃⚽🥊🏟️🌆🌇👑🧍]/u, "trophy"]
  ];
  function iconFor(ch) {
    for (var i = 0; i < EMOJI_ICON.length; i++) {
      if (EMOJI_ICON[i][0].test(ch)) return EMOJI_ICON[i][1];
    }
    return "hex";
  }
  function svgIcon(name) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "af-ic");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    s.innerHTML = P[name] || P.hex;
    return s;
  }
  var EMOJI_RE = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*|[⬢⬣●↗️↗])/gu;
  var ICON_SEL = ".sidebar,.pro-rail,nav,header,button,a,h1,h2,h3,h4,.icon,.bms-seg-icon,.bms-seg-tab,.card,.panel h3,.badge,.pricebadge,#bhBtn,#bhPanel,#bhLock,#lmGuideBar,.bl-public-bar,.topbar,.brand,.brandsub";
  function replaceEmojiIcons(root) {
    if (!document.body) return;
    var scope = root && root.querySelectorAll ? root : document.body;
    var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || /^(SCRIPT|STYLE|TEXTAREA|OPTION|INPUT|CODE|PRE)$/.test(p.tagName)) {
          return NodeFilter.FILTER_REJECT;
        }
        if (p.closest("svg") || !p.closest(ICON_SEL)) return NodeFilter.FILTER_REJECT;
        EMOJI_RE.lastIndex = 0;
        return EMOJI_RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var text = node.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
      EMOJI_RE.lastIndex = 0;
      while ((m = EMOJI_RE.exec(text)) !== null) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        frag.appendChild(svgIcon(iconFor(m[0])));
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
    return nodes.length;
  }

  /* ---- (7) Pricing defaults, owner-adjustable ---- */
  function fixPricing() {
    if (!document.body) return;
    Object.keys(PRICE_DEFAULTS).forEach(function (tier) {
      ["price" + tier, "homePrice" + tier].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        var t = (el.textContent || "").trim();
        if (/^\$?\s*(—|–|-|NaN|undefined|null)?$/i.test(t)) {
          el.textContent = (t.indexOf("$") >= 0 || id.indexOf("home") === 0)
            ? "$" + PRICE_DEFAULTS[tier] : String(PRICE_DEFAULTS[tier]);
        }
      });
    });
    var order = [72, 149, 199], i = 0;
    document.querySelectorAll(".price,.bigprice,.plans,.pricing").forEach(function (el) {
      el.childNodes.forEach(function (n) {
        if (n.nodeType === 3 && /\$\s*(—|–|-|NaN)/.test(n.nodeValue)) {
          n.nodeValue = n.nodeValue.replace(/\$\s*(—|–|-|NaN)/g, function () {
            return "$" + order[Math.min(i++, 2)];
          });
        }
      });
    });
    var pricing = document.querySelector(".plans,.pricing,.price-grid");
    if (pricing && !document.querySelector(".af-price-note")) {
      var note = document.createElement("p");
      note.className = "af-price-note";
      note.textContent = lang() === "ur"
        ? UR_COMMON["Yearly billing saves 20%. Prices are owner-adjustable and may change anytime."]
        : "Yearly billing saves 20%. Prices are owner-adjustable and may change anytime.";
      pricing.insertAdjacentElement("afterend", note);
    }
  }

  /* ---- (4) Contrast guard: dark surface -> white text, light -> dark ----
     v30 root-cause fix: the sidebar/hero/topbar backgrounds are dark
     GRADIENTS, so backgroundColor reads transparent. The old guard walked
     up to the light page background, judged white sidebar links
     "white-on-light" and forced them black on dark green (invisible).
     Now every layer is read: gradient stops are the real background,
     translucent layers are composited over them, and text is only
     recoloured when its worst-case ratio against the actual surface
     fails WCAG 4.5:1. Elements over photos are left alone (unknown bg). */
  function parseRgba(s) {
    var m = String(s || "").match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(",").map(function (x) { return parseFloat(x); });
    if (p.length < 3 || p.slice(0, 3).some(isNaN)) return null;
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  }
  function lum(rgb) {
    var f = rgb.slice(0, 3).map(function (v) {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
  }
  function ratio(a, b) {
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  /* Real background candidates behind el, or null when unknowable (photo). */
  function bgCandidates(el, cache) {
    var layers = [], cur = el;
    while (cur && cur !== document.documentElement) {
      var cs = cache.get(cur);
      if (!cs) { cs = getComputedStyle(cur); cache.set(cur, cs); }
      var img = cs.backgroundImage || "none";
      if (/url\(/i.test(img)) return null; /* photo: never guess */
      if (/gradient/i.test(img)) {
        var stops = (img.match(/rgba?\([^)]+\)/g) || [])
          .map(parseRgba).filter(function (c) { return c && c[3] > 0; });
        if (stops.length) return composite(layers, stops);
      }
      var bg = parseRgba(cs.backgroundColor);
      if (bg && bg[3] >= 1) return composite(layers, [bg]);
      if (bg && bg[3] > 0) layers.push(bg);
      cur = cur.parentElement;
    }
    var dark = document.documentElement.dataset.theme === "dark";
    return composite(layers, [dark ? [18, 24, 26, 1] : [242, 247, 244, 1]]);
  }
  function composite(layers, bases) {
    return bases.map(function (base) {
      var out = base.slice(0, 3);
      for (var i = layers.length - 1; i >= 0; i--) {
        var a = layers[i][3];
        out = out.map(function (v, j) { return layers[i][j] * a + v * (1 - a); });
      }
      return out;
    });
  }
  function hasDirectText(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue.trim()) return true;
    }
    return false;
  }
  var TEXT_SEL = "h1,h2,h3,h4,h5,h6,p,li,a,span,small,label,td,th,dt,dd," +
    "button,.btn,summary,strong,b,em,.brand,.brandsub,div";
  function fixContrast() {
    if (!document.body) return;
    var cache = new Map(), count = 0;
    document.querySelectorAll(TEXT_SEL).forEach(function (el) {
      if (count > 4000) return;
      if (el.closest("svg,script,style,textarea,select,[hidden]")) return;
      /* v34: disabled buttons included — invisible login button fix */
      if (!hasDirectText(el)) return;
      /* Re-judge from the stylesheet colour, not our own earlier fix,
         so a theme change can undo a now-wrong forced colour. */
      if (el.dataset.afContrast) {
        el.style.removeProperty("color");
        delete el.dataset.afContrast;
      }
      var fg = parseRgba(getComputedStyle(el).color);
      if (!fg || fg[3] === 0) return;
      var bases = bgCandidates(el, cache);
      if (!bases || !bases.length) return;
      var worst = Math.min.apply(null, bases.map(function (b) { return ratio(fg, b); }));
      if (worst >= 4.5) return;
      var white = [255, 255, 255], ink = [20, 32, 26];
      var wWorst = Math.min.apply(null, bases.map(function (b) { return ratio(white, b); }));
      var iWorst = Math.min.apply(null, bases.map(function (b) { return ratio(ink, b); }));
      el.style.setProperty("color", wWorst >= iWorst ? "#ffffff" : "#14201a", "important");
      el.dataset.afContrast = "1";
      count++;
    });
  }


  /* ---- Sidebar groups: one pattern, icon+label, grouped ---- */
  var NAV_GROUPS = [
    ["/dashboard.html", "Main"], ["/contacts.html", "Operations"],
    ["/hrms.html", "People"], ["/reports.html", "Grow"],
    ["/subscription.html", "Account"]
  ];
  function groupSidebar() {
    if (!document.body) return;
    document.querySelectorAll(".sidebar,.pro-rail").forEach(function (bar) {
      if (bar.dataset.afGrouped) return;
      bar.dataset.afGrouped = "1";
      NAV_GROUPS.forEach(function (g) {
        var link = bar.querySelector('a[href="' + g[0] + '"]');
        if (!link || link.previousElementSibling &&
            link.previousElementSibling.className === "af-nav-group") return;
        var label = document.createElement("button");label.type="button";label.setAttribute("aria-expanded","true");label.style.cssText="width:100%;text-align:start;background:transparent;border:0;color:#fff;font-weight:800;padding:10px 12px;cursor:pointer";label.onclick=function(){var open=label.getAttribute("aria-expanded")!=="true";label.setAttribute("aria-expanded",open);var n=label.nextElementSibling;while(n&&n.className!=="af-nav-group"){if(n.tagName==="A")n.style.display=open?"":"none";n=n.nextElementSibling}};
        label.className = "af-nav-group";
        label.textContent = lang() === "ur" && UR_COMMON[g[1]] ? UR_COMMON[g[1]] : g[1];
        link.parentNode.insertBefore(label, link);
      });
    });
  }

  /* ---- Run + watch dynamically injected Hub/bottom bar ---- */
  var busy = false, timer = null;
  function run() {
    if (busy) return;
    busy = true;
    try {
      applyUrduChrome();
      groupSidebar();
      fixHubLinks();
      replaceEmojiIcons(document.body);
      fixPricing();
      fixContrast();
    } catch (e) { /* presentation only: never break the page */ }
    busy = false;
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(run, 180);
  }
  function start() {
    run();
    setTimeout(function () { run(); fixContrast(); }, 650);
    setTimeout(function () { run(); fixContrast(); }, 1900);
    if (document.body && window.MutationObserver) {
      new MutationObserver(function (muts) {
        if (busy) return;
        var relevant = muts.some(function (m) {
          return m.addedNodes && m.addedNodes.length;
        });
        if (relevant) schedule();
      }).observe(document.body, { childList: true, subtree: true });
    }
  }
  try {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onScheme = function () {
      var choice = null;
      try { choice = localStorage.getItem("lm_dark"); } catch (e) {}
      if (choice === "1" || choice === "0") return;
      document.documentElement.dataset.theme = mq.matches ? "dark" : "light";
      schedule();
    };
    if (mq.addEventListener) mq.addEventListener("change", onScheme);
    else if (mq.addListener) mq.addListener(onScheme);
  } catch (e) {}
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else { start(); }
})();
