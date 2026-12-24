/* BMS v17 — Branleash (head brand) · BMS Business Management, HiFive Matrix.
   Every module works in the browser today: data lives in localStorage on this
   device and syncs to Supabase (bms_* tables, RLS own-business) when the
   customer is signed in. Sample rows are labelled, never synced, and can be
   cleared. Nothing is sent or charged without calculation + customer approval.
   Prices come from the settings table (owner-adjustable in the separate Owner
   Panel) — never hard-coded here. Unconnected things say Coming Soon. */
(function () {
  var URL_ = "https://knobvpnvbvdgogkmldby.supabase.co";
  var KEY_ = "sb_publishable_X6wRW5Z4zvMg-bndKplOcA_s9CcRtIa"; /* publishable key — same as Branleash/SCCMS, safe in browser, RLS protects data */
  var MODULES = [
    { slug: "hrms", icon: "🧑‍💼", name: "HRMS", page: "/hrms.html", desc: "Employees, departments, attendance, leave" },
    { slug: "accounting", icon: "🧮", name: "Accounting & Billing", page: "/accounting.html", desc: "Invoices, ledger, journal, trial balance, tax summary" },
    { slug: "inventory", icon: "📦", name: "Inventory", page: "/inventory.html", desc: "Stock levels, low-stock alerts, adjustments" },
    { slug: "pos", icon: "🛒", name: "Point of Sale (POS)", page: "/pos.html", desc: "Tap-to-bill counter sale, cash/credit (card terminal: Coming Soon)" },
    { slug: "booking", icon: "📅", name: "Appointment & Booking", page: "/booking.html", desc: "Book by date, time, staff and service" },
    { slug: "support", icon: "🎧", name: "Support Desk", page: "/support-desk.html", desc: "Tickets, priority, replies with approval" },
    { slug: "sales", icon: "🧾", name: "Sales & Invoices", page: "/campaigns.html", desc: "Sales invoices, receivables, customer billing records" },
    { slug: "reports", icon: "📊", name: "Reports & Analytics", page: "/reports.html", desc: "Profit & loss, sales, stock and tax reports" },
    { slug: "payroll", icon: "💵", name: "Payroll", page: "/payroll.html", desc: "Monthly payroll from attendance and salary" },
    { slug: "branches", icon: "🏢", name: "Multi-branch", page: "/branches.html", desc: "Branches, per-branch + warehouse stock, transfers" }
  ];
  var SEGMENTS = {
    retail: ["accounting", "inventory", "pos", "sales", "reports", "payroll", "branches"],
    pharmacy: ["accounting", "inventory", "pos", "reports", "payroll", "branches"],
    restaurant: ["accounting", "inventory", "pos", "booking", "reports", "payroll", "branches"],
    salon: ["accounting", "pos", "booking", "sales", "reports", "payroll"],
    clinic: ["accounting", "booking", "support", "sales", "reports", "payroll", "hrms"],
    distribution: ["accounting", "inventory", "sales", "reports", "payroll", "branches", "hrms"],
    manufacturing: ["accounting", "inventory", "hrms", "payroll", "reports", "branches"],
    agency: ["accounting", "booking", "support", "sales", "reports", "payroll", "hrms"]
  };
  var TABLES = {
    employees: ["bms_employees", ["full_name", "department", "job_title", "phone", "monthly_salary", "status"]],
    attendance: ["bms_attendance", ["member_id", "member_name", "att_date", "status", "check_in", "check_out"]],
    leave: ["bms_leave", ["member_id", "member_name", "from_date", "to_date", "reason", "status"]],
    payroll: ["bms_payroll", ["member_id", "member_name", "month", "base_salary", "present_days", "working_days", "bonus", "deductions", "gross_pay", "net_pay", "status"]],
    products: ["bms_products", ["name", "category", "barcode", "unit", "cost_price", "sale_price", "tax_rate", "stock_qty", "reorder_level", "is_service"]],
    invoices: ["bms_invoices", ["invoice_no", "customer_name", "customer_phone", "sale_date", "due_date", "subtotal", "discount", "tax", "total", "paid_amount", "payment_method", "status", "channel", "staff_name", "notes", "items_json"]],
    expenses: ["bms_expenses", ["category", "description", "amount", "expense_date", "paid_from", "reference"]],
    journal: ["bms_journal_entries", ["entry_date", "narration", "debit_account", "credit_account", "amount"]],
    accounts: ["bms_accounts", ["code", "name", "account_type"]],
    bookings: ["bms_appointments", ["customer_name", "customer_phone", "service_name", "staff_name", "appt_date", "appt_time", "status", "notes", "price"]],
    tickets: ["bms_tickets", ["customer_name", "subject", "priority", "status", "assigned_to", "channel", "messages_json"]],
    leads: ["bms_leads", ["name", "phone", "source", "status", "notes", "followup_date"]],
    deals: ["bms_deals", ["title", "customer_name", "value", "stage", "followup_date"]],
    branches: ["bms_branches", ["name", "branch_type", "address", "city", "phone"]],
    stock_moves: ["bms_stock_moves", ["product_name", "move_type", "qty", "reason", "branch"]]
  };
  function sb() { return (window.supabase && KEY_) ? window.supabase.createClient(URL_, KEY_) : null; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function lsGet(k, f) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? f : v; } catch (e) { return f; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function uid() { return "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 9); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function money(n) {
    var cur = localStorage.getItem("bms4_currency") || "Rs";
    var v = Math.round((parseFloat(n) || 0) * 100) / 100;
    return cur + " " + v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }
  function t(key, fallback) {
    try {
      var l = window.__bmsLang || localStorage.getItem("lang") || "en";
      if (l !== "en" && window.LM_LANG && window.LM_LANG[l] && window.LM_LANG[l][key]) return window.LM_LANG[l][key];
    } catch (e) {}
    return fallback;
  }
  async function businessId(client) {
    try {
      if (!client) return null;
      var s = await client.auth.getSession();
      if (!s.data.session) return null;
      var sel = localStorage.getItem("lm_business_id");
      if (sel) {
        var own = await client.from("businesses").select("id").eq("id", sel).eq("auth_user_id", s.data.session.user.id).maybeSingle();
        if (own.data) return sel;
        var mem = await client.from("team_members").select("business_id").eq("business_id", sel).eq("auth_user_id", s.data.session.user.id).limit(1);
        if (mem.data && mem.data[0]) return sel;
        localStorage.removeItem("lm_business_id");
      }
      var r = await client.from("businesses").select("id").eq("auth_user_id", s.data.session.user.id).limit(1);
      if (r.data && r.data[0]) { localStorage.setItem("lm_business_id", r.data[0].id); return r.data[0].id; }
    } catch (e) {}
    return null;
  }
  async function settings(client) {
    var out = {};
    try { var r = await client.from("settings").select("key,value"); (r.data || []).forEach(function (x) { out[x.key] = x.value; }); } catch (e) {}
    return out;
  }
  var syncState = { live: false, checked: false };
  function key(col) { return "bms4_" + col; }
  /* v13 one-record fix: older BMS pages kept products/invoices in
     bms_<business>_bms_* keys while newer pages use bms4_*. Merge legacy
     rows into the one bms4_ record (dedupe by id / invoice no / SKU+name)
     and mirror products+invoices back, so POS, Inventory, Sales & Invoices
     and Accounting always show the same single record — never duplicates. */
  var LEGACY = { products: "bms_products", invoices: "bms_invoices", expenses: "bms_expenses",
    bookings: "bms_appointments", stock_moves: "bms_stock_moves", attendance: "bms_attendance",
    leave: "bms_leave", payroll: "bms_payroll" };
  function rowKey(col, r) {
    if (!r) return "";
    if (col === "invoices" && r.invoice_no) return "inv:" + String(r.invoice_no).toLowerCase();
    if (col === "products") return "prd:" + String(r.barcode || "").toLowerCase() + "|" + String(r.name || "").toLowerCase();
    return "id:" + String(r.id || "");
  }
  function legacyRows(col) {
    var tbl = LEGACY[col]; if (!tbl) return [];
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf("bms_") === 0 && k.slice(-(tbl.length + 1)) === "_" + tbl) {
          var arr = lsGet(k, []); if (Array.isArray(arr)) out = out.concat(arr);
        }
      }
    } catch (e) {}
    return out;
  }
  function all(col) {
    var rows = lsGet(key(col), null);
    if (rows === null) { rows = lsGet("bms3_" + col, null); if (rows !== null) lsSet(key(col), rows); }
    rows = rows || [];
    var legacy = legacyRows(col);
    if (legacy.length) {
      var seen = {}, merged = [];
      rows.forEach(function (r) { var k = rowKey(col, r); if (!seen[k]) { seen[k] = 1; merged.push(r); } });
      var added = 0;
      legacy.forEach(function (r) {
        if (!r || typeof r !== "object") return;
        var k = rowKey(col, r); if (seen[k]) return; seen[k] = 1;
        if (!r.id) r.id = uid();
        merged.push(r); added++;
      });
      if (added) { rows = merged; lsSet(key(col), rows); }
    }
    return rows;
  }
  function saveAll(col, rows) {
    lsSet(key(col), rows);
    if (col === "products" || col === "invoices") {
      var tbl = LEGACY[col];
      lsSet("bms_demo_" + tbl, rows);
      try { var biz = localStorage.getItem("lm_business_id"); if (biz) lsSet("bms_" + biz + "_" + tbl, rows); } catch (e) {}
    }
  }
  function seedIfEmpty(col, seed) {
    if (lsGet(key(col), null) === null && !legacyRows(col).length && lsGet("bms4_seeded_" + col, null) === null) {
      lsSet("bms4_seeded_" + col, 1);
      saveAll(col, seed.map(function (r) { r.id = r.id || uid(); r.sample = true; return r; }));
    }
    return all(col);
  }
  function clearSamples() { Object.keys(TABLES).forEach(function (col) { saveAll(col, all(col).filter(function (r) { return !r.sample; })); }); }
  function hasSamples() { return Object.keys(TABLES).some(function (col) { return all(col).some(function (r) { return r.sample; }); }); }
  async function pushRow(col, row) {
    if (row.sample) return;
    var cfg = TABLES[col]; if (!cfg) return;
    try {
      var client = sb(), biz = await businessId(client);
      if (!client || !biz) { setSync(false); return; }
      var payload = { business_id: biz, client_id: row.id };
      cfg[1].forEach(function (f) { if (row[f] !== undefined && row[f] !== "") payload[f] = row[f]; });
      var r = await client.from(cfg[0]).upsert(payload, { onConflict: "business_id,client_id" });
      setSync(!r.error);
    } catch (e) { setSync(false); }
  }
  async function deleteRow(col, row) {
    if (row.sample) return;
    var cfg = TABLES[col]; if (!cfg) return;
    try {
      var client = sb(), biz = await businessId(client);
      if (!client || !biz) return;
      await client.from(cfg[0]).delete().eq("business_id", biz).eq("client_id", row.id);
    } catch (e) {}
  }
  async function pull(col, cb) {
    var cfg = TABLES[col]; if (!cfg) { if (cb) cb(false); return; }
    try {
      var client = sb(), biz = await businessId(client);
      if (!client || !biz) { setSync(false); if (cb) cb(false); return; }
      var data = [], pageFrom = 0;
      while (pageFrom < 10000) {
        var r = await client.from(cfg[0]).select("*").eq("business_id", biz).range(pageFrom, pageFrom + 499);
        if (!r.data || !r.data.length) break;
        data = data.concat(r.data);
        if (r.data.length < 500) break;
        pageFrom += 500;
      }
      r = { data: data };
      if (r.error) { setSync(false); if (cb) cb(false); return; }
      var local = all(col), byId = {};
      local.forEach(function (x) { byId[x.id] = x; });
      (r.data || []).forEach(function (srv) {
        var id = String(srv.client_id || srv.id || "").replace(/[^A-Za-z0-9_-]/g, ""); if (!id) return; var merged = byId[id] || { id: id };
        cfg[1].forEach(function (f) { if (srv[f] !== null && srv[f] !== undefined) merged[f] = srv[f]; });
        delete merged.sample; byId[id] = merged;
      });
      saveAll(col, Object.keys(byId).map(function (k) { return byId[k]; }));
      setSync(true); if (cb) cb(true);
    } catch (e) { setSync(false); if (cb) cb(false); }
  }
  function setSync(live) {
    syncState.live = live; syncState.checked = true;
    document.querySelectorAll(".bms-sync").forEach(function (el) {
      el.innerHTML = live
        ? '<span class="conn">☁️ <span data-i18n="bms_connected">Connected</span> · Supabase</span>'
        : '<span class="soon">📱 <span data-i18n="bms_demo_note">Demo data on this device. Sign in to save to your business account.</span></span>';
    });
    applyLang();
  }
  function store(col) {
    return {
      all: function () { return all(col); },
      add: function (row) { row.id = String(row.id || uid()).replace(/[^A-Za-z0-9_-]/g, "") || uid(); row.created_at = row.created_at || new Date().toISOString(); var rows = all(col); rows.unshift(row); saveAll(col, rows); pushRow(col, row); return row; },
      update: function (id, patch) { var rows = all(col), found = null; rows.forEach(function (r) { if (r.id === id) { Object.assign(r, patch); found = r; } }); saveAll(col, rows); if (found) pushRow(col, found); return found; },
      remove: function (id) { var rows = all(col), gone = rows.filter(function (r) { return r.id === id; })[0]; saveAll(col, rows.filter(function (r) { return r.id !== id; })); if (gone) deleteRow(col, gone); },
      pull: function (cb) { pull(col, cb); }
    };
  }
  function confirmCalc(title, linesHtml, confirmLabel) {
    if (document.getElementById("bmsCalcWrap")) return Promise.resolve(false); /* one approval at a time: double-tap cannot create two charges */
    return new Promise(function (resolve) {
      var done = false; function finish(v) { if (done) return; done = true; wrap.remove(); resolve(v); }
      var wrap = document.createElement("div"); wrap.id = "bmsCalcWrap"; wrap.setAttribute("role","dialog"); wrap.setAttribute("aria-modal","true");
      wrap.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px";
      wrap.innerHTML = '<div style="background:var(--bms-card,#fff);color:inherit;border-radius:16px;max-width:480px;width:100%;padding:22px;max-height:90vh;overflow:auto">'
        + '<h3 style="margin:0 0 12px;color:var(--bms-heading,#0a7d4f)">' + esc(title) + '</h3>'
        + '<div style="font-size:15px;line-height:1.9">' + linesHtml + '</div>'
        + '<p class="meta" data-i18n="bms_approval_note">Nothing is sent or charged without your approval.</p>'
        + '<div style="display:flex;gap:10px;margin-top:14px">'
        + '<button type="button" id="bmsCalcYes" class="mainbtn" style="flex:1">✅ ' + esc(confirmLabel || t("bms_confirm", "Confirm")) + '</button>'
        + '<button type="button" id="bmsCalcNo" class="tab" style="flex:1"><span data-i18n="bms_cancel">Cancel</span></button></div></div>';
      document.body.appendChild(wrap); applyLang();
      wrap.querySelector("#bmsCalcYes").onclick = function () { this.disabled = true; finish(true); };
      wrap.querySelector("#bmsCalcNo").onclick = function () { finish(false); };
      wrap.onclick = function (e) { if (e.target === wrap) finish(false); };
    });
  }
  function csv(filename, headers, rows) {
    var q = function (v) { var t = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
    var text = headers.map(q).join(",") + "\n" + rows.map(function (r) { return r.map(q).join(","); }).join("\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv" }));
    a.download = filename; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function chart(canvas, labels, values, color) {
    if (!canvas) return;
    var dpr = window.devicePixelRatio || 1, W = canvas.clientWidth || 600, H = 220;
    canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.height = H + "px"; canvas.style.width = "100%";
    var ctx = canvas.getContext("2d"); ctx.scale(dpr, dpr);
    var max = Math.max.apply(null, values.concat([1]));
    var bw = W / Math.max(labels.length, 1);
    ctx.font = "12px Arial"; ctx.textAlign = "center";
    values.forEach(function (v, i) {
      var h = Math.max(2, (v / max) * (H - 55)), x = i * bw + bw * 0.18, w = bw * 0.64;
      ctx.fillStyle = color || (window.__bmsTheme && window.__bmsTheme.button) || "#0a7d4f";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, H - 32 - h, w, h, 6); else ctx.rect(x, H - 32 - h, w, h);
      ctx.fill();
      ctx.fillStyle = "#1c2b24"; ctx.fillText(String(Math.round(v)).slice(0, 9), x + w / 2, H - 38 - h);
      ctx.fillStyle = "#666"; ctx.fillText(String(labels[i] || "").slice(0, 10), x + w / 2, H - 12);
    });
  }
  function msg(el, text, ok) { if (!el) return; el.textContent = text; el.style.color = ok === false ? "#c62828" : "var(--bms-button,#0a7d4f)"; el.style.fontWeight = "bold"; }
  function applyLang() { if (window.lmApplyLang) try { window.lmApplyLang(); } catch (e) {} }
  function crud(el, cfg) {
    var col = cfg.collection, st = col ? store(col) : null;
    function render() {
      var rows = st ? st.all() : [];
      var head = cfg.fields.map(function (f) { return "<th>" + esc(f.label) + "</th>"; }).join("");
      var body = rows.map(function (r) {
        return "<tr>" + cfg.fields.map(function (f) { return "<td>" + esc(r[f.k]) + "</td>"; }).join("")
          + '<td><button type="button" class="tab" data-del="' + esc(r.id) + '">🗑️</button></td></tr>';
      }).join("") || '<tr><td colspan="' + (cfg.fields.length + 1) + '" style="color:#888"><span data-i18n="bms_no_records">No records yet. Add your first one above.</span></td></tr>';
      var form = cfg.fields.map(function (f) {
        if (f.type === "select") return '<select id="f_' + f.k + '">' + f.options.map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + "</select>";
        return '<input id="f_' + f.k + '" type="' + (f.type || "text") + '" placeholder="' + esc(f.label) + '">';
      }).join("");
      el.innerHTML = '<div class="addrow">' + form + '<button type="button" class="mainbtn" id="crudAdd">➕ <span data-i18n="bms_add">Add</span></button></div>'
        + '<p class="meta" id="crudMsg"></p>'
        + '<div style="overflow-x:auto"><table class="tbl"><thead><tr>' + head + "<th></th></tr></thead><tbody>" + body + "</tbody></table></div>";
      applyLang();
      el.querySelector("#crudAdd").onclick = function () {
        var row = {}; cfg.fields.forEach(function (f) { var v = el.querySelector("#f_" + f.k).value; row[f.k] = (f.type === "number") ? (parseFloat(v) || 0) : v; });
        if (cfg.compute) cfg.compute(row);
        if (st) st.add(row);
        render();
      };
      el.querySelectorAll("[data-del]").forEach(function (b) {
        b.onclick = function () { if (confirm(t("bms_confirm_delete", "Delete this record?"))) { if (st) st.remove(b.getAttribute("data-del")); render(); } };
      });
      if (cfg.onRows) cfg.onRows(rows);
    }
    if (cfg.seed && col) seedIfEmpty(col, cfg.seed);
    render();
    if (st) st.pull(render);
    return { reload: render };
  }
  function polish() {
    var css = ".sidebar a{padding:5px 10px!important;font-size:13px!important;margin:1px 0!important;line-height:1.35}" + "@media(min-width:761px){.sidebar{position:sticky;top:0;height:100vh;overflow-y:auto;scrollbar-width:thin}}a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #ffb300;outline-offset:2px}img{max-width:100%}button:disabled{opacity:.55;cursor:not-allowed}@media(max-width:760px){input,select,textarea{font-size:16px!important}}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}"
      + ".sidebar .brandsub{margin-bottom:12px!important;font-size:11px;line-height:1.5}"
      + ".tbl{width:100%;border-collapse:collapse;font-size:14px}.tbl th,.tbl td{padding:9px 8px;border-bottom:1px solid #e6efe9;text-align:start}"
      + ".tbl th{color:var(--bms-heading,#0a7d4f)}.addrow{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}"
      + ".addrow input,.addrow select,.addrow textarea{flex:1 1 140px;padding:11px;border:1px solid #ccc;border-radius:8px;font-size:15px}"
      + ".mainbtn{width:auto;padding:11px 18px;background:var(--bms-button,#0a7d4f);color:var(--bms-on-button,#fff);border:none;border-radius:10px;font-weight:bold;cursor:pointer}"
      + ".meta{color:#666;font-size:13px}.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}"
      + ".tab{padding:9px 14px;border:2px solid var(--bms-button,#0a7d4f);border-radius:20px;background:var(--bms-card,#fff);color:var(--bms-button,#0a7d4f);font-weight:bold;cursor:pointer}"
      + ".tab.on{background:var(--bms-button,#0a7d4f);color:var(--bms-on-button,#fff)}.soon{display:inline-block;background:#fff3e0;color:#e65100;border-radius:12px;padding:2px 10px;font-size:12px;font-weight:bold}"
      + ".conn{display:inline-block;background:var(--bms-bg1,#e8f6ef);color:var(--bms-button,#0a7d4f);border-radius:12px;padding:2px 10px;font-size:12px;font-weight:bold}"
      + ".pricebadge{display:inline-block;background:var(--bms-button,#0a7d4f);color:var(--bms-on-button,#fff);border-radius:12px;padding:2px 10px;font-size:12px;font-weight:bold}"
      + ".lowrow{background:#fff8e1}.badge{display:inline-block;border-radius:12px;padding:2px 10px;font-size:12px;font-weight:bold}.badge-free{background:var(--bms-bg1,#e8f6ef);color:var(--bms-button,#0a7d4f)}.badge-premium{background:var(--bms-button,#0a7d4f);color:var(--bms-on-button,#fff)}.badge-credits{background:#ede7f6;color:#5e35b1}.badge-soon{background:#fff3e0;color:#e65100}.kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:16px 0}"
      + "@media(max-width:760px){.tbl{display:block;overflow-x:auto;-webkit-overflow-scrolling:touch}.main{overflow-x:hidden}body{overflow-x:hidden}}"
      + "@media print{.sidebar,.topbar select,.noprint{display:none!important}.main{padding:0}}";
    var st = document.createElement("style"); st.id = "bms4-polish"; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
    try {
      var off = lsGet("bms4_modules_off", null);
      if (off === null) off = lsGet("bms3_modules_off", []);
      document.querySelectorAll(".sidebar a").forEach(function (a) {
        var m = MODULES.filter(function (x) { return x.page === a.getAttribute("href"); })[0];
        if (m && off.indexOf(m.slug) >= 0 && !/modules\.html$/.test(location.pathname)) a.style.display = "none"; /* select-first: sidebar shows only relevant modules; Modules page keeps every module visible to switch on */
      });
    } catch (e) {}

    /* Double-submit guard: money/send/auth buttons lock briefly after a click
       so a double-tap cannot create two invoices, charges or accounts. */
    if (!window.__bmsGuard) {
      window.__bmsGuard = true;
      document.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("button") : null;
        if (!b || b.disabled) return;
        var label = (b.id + " " + (b.textContent || "")).toLowerCase();
        if (!/(charge|pay now|checkout|confirm|send|submit|sign in|sign up|create account|save|book now|generate payroll|approve|place order|complete)/.test(label)) return;
        if (b.dataset.bmsLock) { e.preventDefault(); e.stopPropagation(); return; }
        b.dataset.bmsLock = "1"; b.disabled = true;
        setTimeout(function () { delete b.dataset.bmsLock; b.disabled = false; }, 4000);
      }, true);
      document.addEventListener("submit", function (e) {
        var f = e.target;
        if (f.dataset && f.dataset.bmsLock) { e.preventDefault(); return; }
        if (f.dataset) { f.dataset.bmsLock = "1"; setTimeout(function () { delete f.dataset.bmsLock; }, 2000); }
      }, true);
    }
    document.querySelectorAll("input,textarea,select").forEach(function (el) {
      if (el.getAttribute("aria-label") || el.type === "hidden") return;
      var lab = el.id ? document.querySelector('label[for="' + el.id + '"]') : null;
      var txt = (lab && lab.textContent.trim()) || el.getAttribute("placeholder") || (el.id ? el.id.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_/g, " ") : "");
      if (txt) el.setAttribute("aria-label", txt);
    });
    document.querySelectorAll("button").forEach(function (b) {
      if (!b.getAttribute("aria-label") && !b.title && (b.textContent || "").trim().length <= 3) b.setAttribute("aria-label", (b.textContent || "").trim() || "Button");
    });
    if (document.querySelector(".bms-sync")) businessId(sb()).then(function (biz) { setSync(!!biz); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", polish); else polish();
  window.resetTheme = function () { try { localStorage.removeItem("lm_theme"); } catch (e) {} location.reload(); };
  window.BMS = {
    version: "bms18", url: URL_, key: KEY_, modules: MODULES, segments: SEGMENTS, tables: TABLES,
    sb: sb, esc: esc, lsGet: lsGet, lsSet: lsSet, uid: uid, today: today, money: money, t: t,
    businessId: businessId, settings: settings, crud: crud, store: store, all: all,
    seedIfEmpty: seedIfEmpty, clearSamples: clearSamples, hasSamples: hasSamples,
    confirmCalc: confirmCalc, csv: csv, chart: chart, msg: msg, applyLang: applyLang,
    scmsUrl: "https://marketing-outreach-lac.vercel.app", bmsUrl: "https://bms-one-delta.vercel.app", cmsUrl: "https://cms-sigma-indol.vercel.app",
    honest: function (live) { return live ? "Connected" : "Coming Soon"; }
  };
})();
