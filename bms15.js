/* BMS v15 enhancements — Branleash (head brand) · HiFive Matrix.
   Licence & white-label helpers + professional gaps that work in the browser
   today on the same bms4_* records (no new SQL, no record breakage: new
   fields default empty). Prices are owner-set in the separate Owner Panel,
   never hard-coded here. Real payment, server licence enforcement, custom
   domain/email and server columns for new fields are connection-phase and
   labelled as such. Nothing spends/charges without calculation + approval.
   New copy is English; other languages may show English for these strings
   until dictionaries are refreshed (honest fallback). */
(function () {
  "use strict";
  function lsGet(k, f) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? f : v; } catch (e) { return f; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return window.BMS ? BMS.esc(s) : String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function M(n) { return window.BMS ? BMS.money(n) : "Rs " + (parseFloat(n) || 0).toLocaleString(); }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function val(id) { var e = document.getElementById(id); return e ? e.value : ""; }
  function today() { return window.BMS ? BMS.today() : new Date().toISOString().slice(0, 10); }
  function rows(col) { try { return (window.BMS ? BMS.all(col) : lsGet("bms4_" + col, [])) || []; } catch (e) { return []; } }
  function real(col) { return rows(col).filter(function (r) { return r && !r.sample; }); }
  function page() { return (location.pathname.split("/").pop() || "index.html").toLowerCase(); }
  function mainEl() { return document.querySelector(".main") || document.querySelector(".wrap") || document.body; }
  function panel(id, html) {
    if (document.getElementById(id)) return document.getElementById(id);
    var d = document.createElement("div"); d.className = "panel"; d.id = id; d.innerHTML = html;
    var m = mainEl(); m.appendChild(d); return d;
  }
  function branchNames() { return rows("branches").map(function (b) { return b.name; }).filter(Boolean); }
  function branchOptions(sel, allLabel) {
    var h = allLabel ? '<option value="">' + esc(allLabel) + "</option>" : '<option value="">— Branch (optional) —</option>';
    return h + branchNames().map(function (b) { return '<option' + (b === sel ? " selected" : "") + ">" + esc(b) + "</option>"; }).join("");
  }
  var SOURCES = ["Walk-in", "Social / CMS", "Phone / WhatsApp order", "Online store", "Referral", "Other"];
  function sourceOptions(sel) {
    return SOURCES.map(function (s) { return '<option' + (s === sel ? " selected" : "") + ">" + esc(s) + "</option>"; }).join("");
  }
  var SRC_NOTE = '<p class="meta">🤝 Social-media customer? Record the order and revenue here in BMS. ' +
    "The conversation and follow-up stay in <b>CMS</b>; sending messages stays in <b>SCMS</b>. No inbox or CRM is duplicated inside BMS.</p>";

  /* ---------- White-label apply (agency brand on this device) ---------- */
  function applyWhiteLabel() {
    var wl = lsGet("bms15_wl", null); if (!wl) return;
    var colour = /^#[0-9a-fA-F]{6}$/.test(wl.colour || "") ? wl.colour : "";
    if (colour && !document.getElementById("bms15-wl-css")) {
      var st = document.createElement("style"); st.id = "bms15-wl-css";
      st.textContent = ".sidebar{background:" + colour + "!important}h1,.panel h3{color:" + colour + "!important}" +
        ".mainbtn{background:" + colour + "!important}.tab{border-color:" + colour + "!important;color:" + colour + "!important}.tab.on{background:" + colour + "!important;color:#fff!important}";
      document.head.appendChild(st);
    }
    if (wl.hideBranding && wl.brandName) {
      document.querySelectorAll(".sidebar .brand").forEach(function (b) { b.textContent = wl.brandName; });
      document.querySelectorAll(".sidebar .brandsub").forEach(function (b) { b.innerHTML = esc(wl.tagline || "Business Management") + "<br>Powered by your agency licence"; });
      if (/Branleash|BMS/.test(document.title)) document.title = document.title.replace(/Branleash BMS|BMS/g, wl.brandName);
    }
  }

  /* ---------- Licence summary card (agency / subscription) ---------- */
  function licenceCard() {
    var lic = lsGet("bms15_licence", null);
    var line = lic && lic.id
      ? "🎫 <b>" + esc(lic.id) + "</b> · " + esc(lic.typeLabel || lic.type || "") + " · " + esc(lic.status || "") +
        (lic.expiry ? " · until " + esc(lic.expiry) : "") + " · 👥 Unlimited team"
      : "🎫 No licence chosen on this device yet. Direct Single Software, Branleash Pack (all 5), or Agency White-Label — prices are set by the owner in the Owner Panel.";
    panel("bms15LicenceCard",
      "<h3>🎫 Licence &amp; White-Label</h3><p>" + line + "</p>" +
      '<p class="meta">🤖 Branleash AI is complementary with every software — no separate AI subscription. ' +
      "Real payment + server enforcement: connection phase (company → bank → payment). Checkout is test mode; no card is charged.</p>" +
      '<p><a class="mainbtn" style="display:inline-block;text-decoration:none;padding:11px 20px" href="/licence.html">🎫 Open Licence &amp; White-Label centre</a></p>');
  }

  /* ---------- Watch for a newly saved invoice, then attach source/branch/ref ---------- */
  function watchNewInvoice(beforeNos, patch, msgId) {
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      var fresh = rows("invoices").filter(function (r) { return r.invoice_no && !beforeNos[r.invoice_no]; })[0];
      if (fresh) {
        clearInterval(iv);
        try { BMS.store("invoices").update(fresh.id, patch); } catch (e) {}
        var m = msgId && document.getElementById(msgId);
        if (m) m.textContent = "✅ " + fresh.invoice_no + " · Source: " + (patch.source || "—") + (patch.branch ? " · Branch: " + patch.branch : "") + (patch.cms_ref ? " · CMS ref: " + patch.cms_ref : "");
      } else if (tries > 60) clearInterval(iv);
    }, 500);
  }
  function invoiceNos() { var s = {}; rows("invoices").forEach(function (r) { if (r.invoice_no) s[r.invoice_no] = 1; }); return s; }

  /* ---------- Inventory: batch/expiry/branch, expiry warnings, CSV import ---------- */
  function parseCsv(text) {
    var out = [], row = [], cur = "", q = false;
    text = String(text || "").replace(/^\ufeff/, "");
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); cur = ""; if (row.join("").trim()) out.push(row); row = []; }
      else cur += c;
    }
    row.push(cur); if (row.join("").trim()) out.push(row);
    return out;
  }
  function inventory15() {
    var p = panel("bms15Inventory",
      "<h3>🏷️ Batch, expiry &amp; branch</h3>" +
      '<p class="meta">For pharmacy, food and dated stock. Saved on the product record on this device; server columns connect in the connection phase.</p>' +
      '<div class="addrow"><select id="b15PrSel" aria-label="Product"></select>' +
      '<input id="b15Batch" placeholder="Batch / lot no."><input id="b15Expiry" type="date" aria-label="Expiry date">' +
      '<select id="b15PrBranch" aria-label="Branch"></select>' +
      '<button type="button" class="mainbtn" id="b15BatchSave">💾 Save batch</button></div>' +
      '<p class="meta" id="b15BatchMsg"></p><div id="b15ExpiryList"></div>' +
      "<h3>⬆️ Import products (CSV)</h3>" +
      '<p class="meta">Columns: name, category, sku, unit, cost_price, sale_price, stock_qty, reorder_level, batch_no, expiry_date, branch. ' +
      "Existing SKU/name is updated, new rows are added. You see the calculation and approve before anything changes.</p>" +
      '<div class="addrow"><input id="b15CsvFile" type="file" accept=".csv,text/csv">' +
      '<button type="button" class="tab" id="b15CsvTpl">⬇️ CSV template</button></div>' +
      '<p class="meta" id="b15CsvMsg"></p>');
    function refresh() {
      var list = rows("products");
      document.getElementById("b15PrSel").innerHTML = list.map(function (r) {
        return '<option value="' + esc(r.id) + '">' + esc(r.name) + (r.batch_no ? " · " + esc(r.batch_no) : "") + (r.expiry_date ? " · exp " + esc(r.expiry_date) : "") + "</option>";
      }).join("") || '<option value="">No products yet</option>';
      document.getElementById("b15PrBranch").innerHTML = branchOptions("");
      var now = new Date(today() + "T00:00:00");
      var dated = list.filter(function (r) { return r.expiry_date; }).map(function (r) {
        var d = Math.round((new Date(r.expiry_date + "T00:00:00") - now) / 86400000);
        return { r: r, days: d };
      }).sort(function (a, b) { return a.days - b.days; });
      var warn = dated.filter(function (x) { return x.days <= 30; });
      document.getElementById("b15ExpiryList").innerHTML =
        "<h4>⏰ Expiry warnings (expired + next 30 days): " + warn.length + "</h4>" +
        (warn.length ? '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Product</th><th>Batch</th><th>Expiry</th><th>Days</th><th>Stock</th><th>Branch</th></tr></thead><tbody>' +
          warn.map(function (x) {
            return "<tr" + (x.days < 0 ? ' class="lowrow"' : "") + "><td>" + esc(x.r.name) + "</td><td>" + esc(x.r.batch_no || "—") + "</td><td>" + esc(x.r.expiry_date) +
              "</td><td>" + (x.days < 0 ? "⚠️ Expired " + Math.abs(x.days) + "d ago" : x.days + "d left") + "</td><td>" + esc(x.r.stock_qty) + "</td><td>" + esc(x.r.branch || "—") + "</td></tr>";
          }).join("") + "</tbody></table></div>"
          : '<p class="meta">✅ No product expires in the next 30 days (dated products: ' + dated.length + ").</p>");
    }
    document.getElementById("b15PrSel").onchange = function () {
      var r = rows("products").filter(function (x) { return x.id === val("b15PrSel"); })[0]; if (!r) return;
      document.getElementById("b15Batch").value = r.batch_no || "";
      document.getElementById("b15Expiry").value = r.expiry_date || "";
      document.getElementById("b15PrBranch").value = r.branch || "";
    };
    document.getElementById("b15BatchSave").onclick = function () {
      var id = val("b15PrSel"); if (!id) return;
      BMS.store("products").update(id, { batch_no: val("b15Batch").trim(), expiry_date: val("b15Expiry"), branch: val("b15PrBranch") });
      document.getElementById("b15BatchMsg").textContent = "✅ Batch / expiry / branch saved.";
      refresh(); if (window.render) try { render(); } catch (e) {}
    };
    document.getElementById("b15CsvTpl").onclick = function () {
      BMS.csv("products-template.csv",
        ["name", "category", "sku", "unit", "cost_price", "sale_price", "stock_qty", "reorder_level", "batch_no", "expiry_date", "branch"],
        [["Example Product", "General", "SKU-100", "pcs", 100, 150, 20, 5, "B-001", "2027-01-31", "Main Branch"]]);
    };
    document.getElementById("b15CsvFile").onchange = function () {
      var f = this.files && this.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = async function () {
        var grid = parseCsv(rd.result);
        if (grid.length < 2) { document.getElementById("b15CsvMsg").textContent = "⚠️ CSV has no product rows."; return; }
        var head = grid[0].map(function (h) { return String(h).trim().toLowerCase().replace(/\s+/g, "_"); });
        function idx(names) { for (var i = 0; i < names.length; i++) { var j = head.indexOf(names[i]); if (j >= 0) return j; } return -1; }
        var ix = { name: idx(["name", "product", "product_name"]), category: idx(["category"]), sku: idx(["sku", "barcode"]),
          unit: idx(["unit"]), cost: idx(["cost_price", "cost"]), sale: idx(["sale_price", "price", "sale"]),
          stock: idx(["stock_qty", "stock", "qty", "quantity"]), reorder: idx(["reorder_level", "reorder"]),
          batch: idx(["batch_no", "batch"]), expiry: idx(["expiry_date", "expiry"]), branch: idx(["branch"]) };
        if (ix.name < 0) { document.getElementById("b15CsvMsg").textContent = "⚠️ CSV needs a name column."; return; }
        var items = grid.slice(1).map(function (g) {
          function g_(i) { return i >= 0 ? String(g[i] == null ? "" : g[i]).trim() : ""; }
          return { name: g_(ix.name), category: g_(ix.category), barcode: g_(ix.sku), unit: g_(ix.unit) || "pcs",
            cost_price: Math.max(0, num(g_(ix.cost))), sale_price: Math.max(0, num(g_(ix.sale))),
            stock_qty: Math.max(0, num(g_(ix.stock))), reorder_level: Math.max(0, num(g_(ix.reorder))),
            batch_no: g_(ix.batch), expiry_date: g_(ix.expiry), branch: g_(ix.branch), is_service: false };
        }).filter(function (r) { return r.name; });
        var existing = rows("products");
        function match(r) { return existing.filter(function (x) {
          return (r.barcode && String(x.barcode || "").toLowerCase() === r.barcode.toLowerCase()) ||
                 String(x.name || "").toLowerCase() === r.name.toLowerCase(); })[0]; }
        var upd = items.filter(match).length;
        var ok = await BMS.confirmCalc("⬆️ Import products — calculation",
          "Rows in file: <b>" + items.length + "</b><br>New products: <b>" + (items.length - upd) + "</b><br>Existing updated: <b>" + upd + "</b>" +
          "<br>Stock value in file (cost × qty): <b>" + M(items.reduce(function (a, r) { return a + r.cost_price * r.stock_qty; }, 0)) + "</b>" +
          "<br>Nothing is deleted. Sample data stays until you clear it.", "Approve import");
        if (!ok) { document.getElementById("b15CsvMsg").textContent = "Import cancelled — nothing changed."; return; }
        var st = BMS.store("products");
        items.forEach(function (r) { var m = match(r); if (m) st.update(m.id, r); else st.add(r); existing = rows("products"); });
        document.getElementById("b15CsvMsg").textContent = "✅ Imported " + items.length + " product rows (" + upd + " updated).";
        refresh(); if (window.render) try { render(); } catch (e) {}
      };
      rd.readAsText(f);
    };
    refresh();
    return p;
  }

  /* ---------- POS: source/branch/ref, returns, day-close Z ---------- */
  function pos15() {
    var cust = document.getElementById("posCust");
    if (cust && !document.getElementById("b15PosSource")) {
      var row = document.createElement("div"); row.className = "addrow";
      row.innerHTML = '<select id="b15PosSource" aria-label="Sale source">' + sourceOptions("Walk-in") + "</select>" +
        '<select id="b15PosBranch" aria-label="Branch">' + branchOptions("") + "</select>" +
        '<input id="b15PosRef" placeholder="CMS customer ref (optional)">';
      cust.parentNode.parentNode.insertBefore(row, cust.parentNode.nextSibling);
      var note = document.createElement("div"); note.innerHTML = SRC_NOTE;
      row.parentNode.insertBefore(note, row.nextSibling);
    }
    var charge = document.getElementById("posCharge");
    if (charge && !charge.dataset.b15) {
      charge.dataset.b15 = "1";
      charge.addEventListener("click", function () {
        watchNewInvoice(invoiceNos(), { source: val("b15PosSource") || "Walk-in", branch: val("b15PosBranch"), cms_ref: val("b15PosRef").trim() }, "posMsg");
      }, true);
    }
    panel("bms15Pos",
      "<h3>↩️ Returns</h3>" +
      '<div class="addrow"><select id="b15RetInv" aria-label="Invoice"></select>' +
      '<input id="b15RetAmt" type="number" placeholder="Refund amount">' +
      '<select id="b15RetMethod"><option value="cash">Cash refund</option><option value="card">Card refund</option><option value="bank">Bank refund</option><option value="credit">Credit note</option></select>' +
      '<input id="b15RetReason" placeholder="Reason"></div>' +
      '<label class="meta"><input type="checkbox" id="b15RetRestock" checked> Restock returned items (proportional for part returns)</label>' +
      '<p><button type="button" class="mainbtn" id="b15RetGo">↩️ Calculation &amp; approve return</button></p>' +
      '<p class="meta" id="b15RetMsg"></p><div id="b15RetList"></div>' +
      "<h3>🌙 Day-close (Z report)</h3>" +
      '<div class="addrow"><input id="b15ZDate" type="date"><select id="b15ZBranch" aria-label="Branch">' + branchOptions("", "All branches") + "</select>" +
      '<input id="b15ZCounted" type="number" placeholder="Counted cash in drawer">' +
      '<button type="button" class="tab" id="b15ZShow">🧮 Show Z report</button>' +
      '<button type="button" class="mainbtn" id="b15ZClose">✅ Approve &amp; close day</button>' +
      '<button type="button" class="tab" onclick="window.print()">🖨️ Print</button></div>' +
      '<div id="b15ZBox" style="line-height:2"></div><p class="meta" id="b15ZMsg"></p><div id="b15ZList"></div>');
    function retOptions() {
      var list = real("invoices").filter(function (r) { return num(r.total) > 0; }).slice(0, 40);
      document.getElementById("b15RetInv").innerHTML = list.map(function (r) {
        var left = num(r.total) - num(r.returned_amount);
        return '<option value="' + esc(r.id) + '">' + esc(r.invoice_no) + " · " + esc(r.customer_name || "") + " · " + M(r.total) +
          (num(r.returned_amount) ? " · returned " + M(r.returned_amount) + " · left " + M(left) : "") + "</option>";
      }).join("") || '<option value="">No sales yet</option>';
    }
    function retList() {
      var list = rows("returns").slice(0, 10);
      document.getElementById("b15RetList").innerHTML = list.length
        ? "<h4>Recent returns</h4>" + list.map(function (r) {
            return '<p class="meta">↩️ ' + esc(r.return_no) + " · " + esc(r.invoice_no) + " · " + M(r.amount) + " · " + esc(r.method) + " · " + esc(r.reason || "") + " · " + esc(r.return_date) + "</p>";
          }).join("") : "";
    }
    document.getElementById("b15RetInv").onchange = function () {
      var r = rows("invoices").filter(function (x) { return x.id === val("b15RetInv"); })[0];
      if (r) document.getElementById("b15RetAmt").value = Math.max(0, num(r.total) - num(r.returned_amount));
    };
    document.getElementById("b15RetGo").onclick = async function () {
      var r = rows("invoices").filter(function (x) { return x.id === val("b15RetInv"); })[0];
      var msg = document.getElementById("b15RetMsg");
      if (!r) { msg.textContent = "⚠️ Choose a sale first."; return; }
      var left = num(r.total) - num(r.returned_amount);
      var amt = Math.max(0, Math.min(left, num(val("b15RetAmt")) || left));
      if (amt <= 0) { msg.textContent = "⚠️ Nothing left to return on this invoice."; return; }
      var restock = document.getElementById("b15RetRestock").checked;
      var ok = await BMS.confirmCalc("↩️ Return — calculation",
        "Invoice: <b>" + esc(r.invoice_no) + "</b> · " + esc(r.customer_name || "") + "<br>Invoice total: <b>" + M(r.total) + "</b>" +
        "<br>Already returned: <b>" + M(r.returned_amount) + "</b><br>Refund now: <b>" + M(amt) + "</b> via " + esc(val("b15RetMethod")) +
        "<br>Restock items: <b>" + (restock ? "Yes" : "No") + "</b><br>Net sale after return: <b>" + M(num(r.total) - num(r.returned_amount) - amt) + "</b>",
        "Approve return");
      if (!ok) return;
      var no = "RET-" + Date.now().toString(36).toUpperCase().slice(-6);
      BMS.store("returns").add({ return_no: no, invoice_no: r.invoice_no, invoice_id: r.id, customer_name: r.customer_name || "",
        amount: amt, method: val("b15RetMethod"), reason: val("b15RetReason").trim(), return_date: today(),
        branch: r.branch || "", source: r.source || "", restocked: restock });
      BMS.store("invoices").add({ invoice_no: no, customer_name: r.customer_name || "", sale_date: today(),
        subtotal: -amt, discount: 0, tax: 0, total: -amt, paid_amount: val("b15RetMethod") === "credit" ? 0 : -amt,
        payment_method: val("b15RetMethod"), status: "return", channel: "return",
        source: r.source || "", branch: r.branch || "", cms_ref: r.cms_ref || "", notes: "Return of " + r.invoice_no });
      BMS.store("invoices").update(r.id, { returned_amount: num(r.returned_amount) + amt });
      if (restock) {
        var items = []; try { items = JSON.parse(r.items_json || "[]"); } catch (e) {}
        var frac = num(r.total) > 0 ? amt / num(r.total) : 0;
        items.forEach(function (it) {
          var p = rows("products").filter(function (x) { return String(x.name).toLowerCase() === String(it.name).toLowerCase(); })[0];
          var q = Math.floor(num(it.qty) * frac);
          if (p && !p.is_service && q > 0) {
            BMS.store("products").update(p.id, { stock_qty: num(p.stock_qty) + q });
            BMS.store("stock_moves").add({ product_name: p.name, move_type: "in", qty: q, reason: no, branch: r.branch || "" });
          }
        });
      }
      msg.textContent = "✅ Return saved: " + no + " · " + M(amt);
      retOptions(); retList(); zShow();
      if (window.renderGrid) try { renderGrid(); } catch (e) {}
    };
    function zCalc() {
      var d = val("b15ZDate") || today(), br = val("b15ZBranch");
      var day = real("invoices").filter(function (r) { return r.sale_date === d && (!br || (r.branch || "") === br); });
      var sales = day.filter(function (r) { return num(r.total) > 0; });
      var rets = day.filter(function (r) { return num(r.total) < 0 || r.channel === "return"; });
      function byMethod(list, m) { return list.filter(function (r) { return (r.payment_method || "cash") === m; })
        .reduce(function (a, r) { return a + Math.abs(num(r.paid_amount)); }, 0); }
      var gross = sales.reduce(function (a, r) { return a + num(r.total); }, 0);
      var refunds = rets.reduce(function (a, r) { return a + Math.abs(num(r.total)); }, 0);
      var cashIn = byMethod(sales, "cash"), cashOut = byMethod(rets, "cash");
      var expected = cashIn - cashOut, counted = num(val("b15ZCounted"));
      return { date: d, branch: br, count: sales.length, gross: gross, refunds: refunds, net: gross - refunds,
        cash: cashIn, card: byMethod(sales, "card"), bank: byMethod(sales, "bank"),
        credit: sales.filter(function (r) { return r.payment_method === "credit"; }).reduce(function (a, r) { return a + num(r.total) - num(r.paid_amount); }, 0),
        expectedCash: expected, counted: counted, diff: counted - expected };
    }
    function zShow() {
      var z = zCalc();
      document.getElementById("b15ZBox").innerHTML =
        "📅 " + esc(z.date) + (z.branch ? " · 🏢 " + esc(z.branch) : " · All branches") +
        "<br>🧾 Sales: <b>" + z.count + "</b> · Gross: <b>" + M(z.gross) + "</b> · ↩️ Returns: <b>" + M(z.refunds) + "</b> · Net: <b>" + M(z.net) + "</b>" +
        "<br>💵 Cash received: <b>" + M(z.cash) + "</b> · 💳 Card: <b>" + M(z.card) + "</b> · 🏦 Bank: <b>" + M(z.bank) + "</b> · 📒 Credit due: <b>" + M(z.credit) + "</b>" +
        "<br>🗄️ Expected cash in drawer: <b>" + M(z.expectedCash) + "</b>" +
        (val("b15ZCounted") !== "" ? "<br>🔢 Counted: <b>" + M(z.counted) + "</b> · Difference: <b>" + M(z.diff) + "</b>" + (z.diff === 0 ? " ✅" : " ⚠️") : "");
      var list = rows("dayclose").slice(0, 7);
      document.getElementById("b15ZList").innerHTML = list.length ? "<h4>Closed days</h4>" + list.map(function (r) {
        return '<p class="meta">🌙 ' + esc(r.close_date) + (r.branch ? " · " + esc(r.branch) : "") + " · Net " + M(r.net) +
          " · Expected cash " + M(r.expected_cash) + " · Counted " + M(r.counted_cash) + " · Diff " + M(r.difference) + "</p>";
      }).join("") : "";
      return z;
    }
    document.getElementById("b15ZDate").value = today();
    document.getElementById("b15ZShow").onclick = zShow;
    document.getElementById("b15ZCounted").oninput = zShow;
    document.getElementById("b15ZClose").onclick = async function () {
      var z = zShow();
      var ok = await BMS.confirmCalc("🌙 Close day — Z report",
        "Date: <b>" + esc(z.date) + "</b><br>Net sales: <b>" + M(z.net) + "</b> (" + z.count + " sales, returns " + M(z.refunds) + ")" +
        "<br>Expected cash: <b>" + M(z.expectedCash) + "</b><br>Counted cash: <b>" + M(z.counted) + "</b><br>Difference: <b>" + M(z.diff) + "</b>",
        "Approve & close");
      if (!ok) return;
      var st = BMS.store("dayclose");
      var ex = rows("dayclose").filter(function (r) { return r.close_date === z.date && (r.branch || "") === z.branch; })[0];
      var rec = { close_date: z.date, branch: z.branch, sales_count: z.count, gross: z.gross, refunds: z.refunds, net: z.net,
        cash: z.cash, card: z.card, bank: z.bank, credit_due: z.credit,
        expected_cash: z.expectedCash, counted_cash: z.counted, difference: z.diff };
      if (ex) st.update(ex.id, rec); else st.add(rec);
      document.getElementById("b15ZMsg").textContent = "✅ Day closed: " + z.date + " · Net " + M(z.net);
      zShow();
    };
    retOptions(); retList(); zShow();
    document.getElementById("b15RetInv").dispatchEvent(new Event("change"));
  }

  /* ---------- Payroll Pakistan: income tax, EOBI, advance/loan ---------- */
  function payroll15() {
    panel("bms15Payroll",
      "<h3>🇵🇰 Pakistan payroll deductions</h3>" +
      '<p class="meta">Income tax, EOBI (employee + employer) and advance/loan recovery. Rates are <b>not guessed</b>: ' +
      "enter your currently applicable FBR tax % and notified EOBI amounts (defaults are 0). Employer EOBI is a company cost — it is shown, never deducted from the employee.</p>" +
      '<div class="addrow"><input id="b15TaxPct" type="number" placeholder="Income tax % of gross">' +
      '<input id="b15EobiEmp" type="number" placeholder="EOBI employee / month">' +
      '<input id="b15EobiEr" type="number" placeholder="EOBI employer / month">' +
      '<button type="button" class="tab" id="b15PkShow">🧮 Calculation</button>' +
      '<button type="button" class="mainbtn" id="b15PkApply">✅ Apply to payroll above</button></div>' +
      '<div id="b15PkAdv"></div><div id="b15PkBox"></div><p class="meta" id="b15PkMsg"></p>');
    function calcList() { return (window.calcRows && window.calcRows.length) ? window.calcRows : []; }
    function advInputs() {
      var list = calcList();
      document.getElementById("b15PkAdv").innerHTML = list.length
        ? '<p class="meta">Advance / loan recovery this month (per employee):</p><div class="addrow">' + list.map(function (r) {
            return '<label class="meta">' + esc(r.member_name) + '<br><input id="b15Adv_' + esc(r.member_id) + '" type="number" placeholder="Advance" style="width:130px"></label>';
          }).join("") + "</div>"
        : '<p class="meta">Press Calculation above first, then set advance/loan per employee here.</p>';
    }
    function compute() {
      var taxPct = Math.max(0, Math.min(100, num(val("b15TaxPct"))));
      var eEmp = Math.max(0, num(val("b15EobiEmp"))), eEr = Math.max(0, num(val("b15EobiEr")));
      return calcList().map(function (r) {
        var gross = num(r.gross_pay) + num(r.bonus);
        var tax = Math.round(gross * taxPct / 100);
        var adv = Math.max(0, num(val("b15Adv_" + r.member_id)));
        var ded = tax + eEmp + adv;
        return { member_id: r.member_id, member_name: r.member_name, month: r.month, gross: gross, bonus: num(r.bonus),
          tax: tax, tax_pct: taxPct, eobi_emp: eEmp, eobi_er: eEr, advance: adv, deductions_pk: ded,
          net: Math.max(0, gross - ded), company_cost: Math.max(0, gross - ded) + eEr };
      });
    }
    function show() {
      advInputs();
      var list = compute();
      if (!list.length) { document.getElementById("b15PkBox").innerHTML = '<p class="meta">No payroll calculation yet — press 🧮 Calculation above.</p>'; return list; }
      document.getElementById("b15PkBox").innerHTML =
        '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Employee</th><th>Gross + bonus</th><th>Income tax</th><th>EOBI (employee)</th><th>Advance/loan</th><th>Net pay</th><th>EOBI (employer)</th><th></th></tr></thead><tbody>' +
        list.map(function (r) {
          return "<tr><td>" + esc(r.member_name) + "</td><td>" + M(r.gross) + "</td><td>" + M(r.tax) + "</td><td>" + M(r.eobi_emp) +
            "</td><td>" + M(r.advance) + "</td><td><b>" + M(r.net) + "</b></td><td>" + M(r.eobi_er) +
            '</td><td><button type="button" class="tab" data-b15slip="' + esc(r.member_id) + '">🧾 Payslip</button></td></tr>';
        }).join("") + "</tbody></table></div>" +
        "<p><b>Total net pay: " + M(list.reduce(function (a, r) { return a + r.net; }, 0)) + "</b> · Employer EOBI total: " +
        M(list.reduce(function (a, r) { return a + r.eobi_er; }, 0)) + " · Total company cost: " +
        M(list.reduce(function (a, r) { return a + r.company_cost; }, 0)) + "</p>";
      document.querySelectorAll("[data-b15slip]").forEach(function (b) {
        b.onclick = function () {
          var r = compute().filter(function (x) { return x.member_id === b.getAttribute("data-b15slip"); })[0]; if (!r) return;
          var area = document.getElementById("slipArea") || document.getElementById("b15PkBox");
          area.innerHTML = '<div class="panel"><h3>🧾 Payslip — ' + esc(r.member_name) + "</h3><p>Month: " + esc(r.month) +
            "<br>Gross pay + bonus: " + M(r.gross) + "<br>Income tax (" + r.tax_pct + "%): − " + M(r.tax) +
            "<br>EOBI (employee): − " + M(r.eobi_emp) + "<br>Advance / loan recovery: − " + M(r.advance) +
            "<br><b>Net pay: " + M(r.net) + "</b><br><span class=\"meta\">EOBI (employer, company cost, not deducted): " + M(r.eobi_er) + "</span></p>" +
            '<button type="button" class="tab noprint" onclick="window.print()">🖨️ Print</button></div>';
          window.scrollTo(0, document.body.scrollHeight);
        };
      });
      return list;
    }
    document.getElementById("b15PkShow").onclick = show;
    document.getElementById("b15PkApply").onclick = async function () {
      var list = show(); if (!list.length) return;
      var ok = await BMS.confirmCalc("🇵🇰 Apply Pakistan deductions — calculation",
        list.map(function (r) { return esc(r.member_name) + ": " + M(r.gross) + " − tax " + M(r.tax) + " − EOBI " + M(r.eobi_emp) +
          " − advance " + M(r.advance) + " = <b>" + M(r.net) + "</b>"; }).join("<br>") +
        "<br><b>Total net: " + M(list.reduce(function (a, r) { return a + r.net; }, 0)) + "</b> · Employer EOBI (company cost): " +
        M(list.reduce(function (a, r) { return a + r.eobi_er; }, 0)), "Approve & apply");
      if (!ok) return;
      var saved = lsGet("bms15_payroll_pk", {});
      list.forEach(function (r) {
        var d = document.getElementById("ded_" + r.member_id);
        if (d) d.value = r.deductions_pk;
        saved[r.month] = saved[r.month] || {}; saved[r.month][r.member_id] = r;
      });
      lsSet("bms15_payroll_pk", saved);
      if (window.calc) try { calc(); } catch (e) {}
      /* calc() re-renders deduction inputs from values it reads; re-assert PK totals */
      list.forEach(function (r) { var d = document.getElementById("ded_" + r.member_id); if (d && num(d.value) !== r.deductions_pk) d.value = r.deductions_pk; });
      if (window.calc) try { calc(); } catch (e) {}
      document.getElementById("b15PkMsg").textContent = "✅ Pakistan deductions applied above. Now approve payroll — net pay includes tax, EOBI and advance.";
      show();
    };
    advInputs();
  }

  /* ---------- Branches: branch-wise numbers ---------- */
  function branchSummaryHtml() {
    var names = branchNames().concat([""]);
    var inv = real("invoices"), prods = real("products"), moves = rows("stock_moves");
    var body = names.map(function (name) {
      var label = name || "Unassigned / main";
      var sales = inv.filter(function (r) { return (r.branch || "") === name && num(r.total) > 0; });
      var rets = inv.filter(function (r) { return (r.branch || "") === name && num(r.total) < 0; });
      var stock = prods.filter(function (r) { return (r.branch || "") === name; });
      var mv = moves.filter(function (r) { return (r.branch || "") === name; });
      if (!name && !sales.length && !stock.length && !rets.length) return "";
      return "<tr><td>🏢 " + esc(label) + "</td><td>" + sales.length + "</td><td><b>" + M(sales.reduce(function (a, r) { return a + num(r.total); }, 0) -
        rets.reduce(function (a, r) { return a + Math.abs(num(r.total)); }, 0)) + "</b></td><td>" + stock.length + "</td><td>" +
        M(stock.reduce(function (a, r) { return a + num(r.cost_price) * num(r.stock_qty); }, 0)) + "</td><td>" +
        mv.filter(function (r) { return r.move_type === "in"; }).reduce(function (a, r) { return a + num(r.qty); }, 0) + " in / " +
        mv.filter(function (r) { return r.move_type === "out"; }).reduce(function (a, r) { return a + num(r.qty); }, 0) + " out</td></tr>";
    }).join("");
    return '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Branch</th><th>Sales</th><th>Net sales</th><th>Products</th><th>Stock value (cost)</th><th>Stock moves</th></tr></thead><tbody>' +
      (body || '<tr><td colspan="6">No branch numbers yet. Set branch on a sale (POS / invoice) and on products (Inventory → Batch, expiry &amp; branch).</td></tr>') +
      "</tbody></table></div>";
  }
  function branches15() {
    panel("bms15Branches", "<h3>📊 Branch-wise numbers</h3>" +
      '<p class="meta">From your real records: sales carry the branch chosen at POS/invoice; stock carries the branch set in Inventory. Unassigned = records with no branch chosen yet.</p>' +
      branchSummaryHtml());
  }

  /* ---------- Accounting: balance sheet + cash flow (derived, honest) ---------- */
  function accounting15() {
    var inv = real("invoices"), exp = real("expenses"), prods = real("products");
    var pay = real("payroll").filter(function (r) { return r.status === "approved"; });
    var income = inv.reduce(function (a, r) { return a + num(r.total); }, 0);
    var received = inv.reduce(function (a, r) { return a + num(r.paid_amount); }, 0);
    var expenses = exp.reduce(function (a, r) { return a + num(r.amount); }, 0);
    var payroll = pay.reduce(function (a, r) { return a + num(r.net_pay); }, 0);
    var tax = inv.reduce(function (a, r) { return a + num(r.tax); }, 0);
    var stockVal = prods.reduce(function (a, r) { return a + num(r.cost_price) * num(r.stock_qty); }, 0);
    var cash = received - expenses - payroll;
    var receivable = income - received;
    var assets = cash + receivable + stockVal;
    var retained = income - expenses - payroll;
    var balancing = assets - tax - retained;
    function line(label, v, bold) { return "<tr><td>" + (bold ? "<b>" : "") + esc(label) + (bold ? "</b>" : "") + "</td><td>" + (bold ? "<b>" : "") + M(v) + (bold ? "</b>" : "") + "</td></tr>"; }
    var months = [], now = new Date();
    for (var i = 5; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      var key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
      var cin = inv.filter(function (r) { return (r.sale_date || "").slice(0, 7) === key; }).reduce(function (a, r) { return a + num(r.paid_amount); }, 0);
      var cout = exp.filter(function (r) { return (r.expense_date || "").slice(0, 7) === key; }).reduce(function (a, r) { return a + num(r.amount); }, 0) +
        pay.filter(function (r) { return r.month === key; }).reduce(function (a, r) { return a + num(r.net_pay); }, 0);
      months.push("<tr><td>" + key + "</td><td>" + M(cin) + "</td><td>" + M(cout) + "</td><td><b>" + M(cin - cout) + "</b></td></tr>");
    }
    panel("bms15Accounting",
      "<h3>⚖️ Balance sheet (derived from your records)</h3>" +
      '<p class="meta">Honest derived view from invoices, expenses, payroll and stock on this device — not an audited statement. Bank reconciliation: Coming Soon (connection phase).</p>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px">' +
      '<div><h4>Assets</h4><table class="tbl"><tbody>' +
      line("💵 Cash & bank (received − expenses − payroll)", cash) + line("📒 Money to receive", receivable) +
      line("📦 Inventory at cost", stockVal) + line("Total assets", assets, true) + "</tbody></table></div>" +
      '<div><h4>Liabilities & equity</h4><table class="tbl"><tbody>' +
      line("🧾 Tax collected (payable)", tax) + line("📈 Retained profit (income − expenses − payroll)", retained) +
      line("🏦 Owner capital & other (balancing figure)", balancing) + line("Total liabilities & equity", tax + retained + balancing, true) +
      "</tbody></table></div></div>" +
      "<p>⚖️ Assets <b>" + M(assets) + "</b> = Liabilities &amp; equity <b>" + M(tax + retained + balancing) + "</b> ✅</p>" +
      "<h3>💧 Cash-flow summary</h3><p>Cash in (received): <b>" + M(received) + "</b> · Cash out (expenses + payroll): <b>" +
      M(expenses + payroll) + "</b> · <b>Net cash flow: " + M(cash) + "</b></p>" +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Month</th><th>Cash in</th><th>Cash out</th><th>Net</th></tr></thead><tbody>' +
      months.join("") + "</tbody></table></div>");
  }

  /* ---------- Reports: source report, branch mini, backup export/import ---------- */
  var BACKUP_OK = /^(bms4_|bms15_|bms_demo_|bms_[^_]+_bms_|lang$|lm_theme$|bms4_currency$)/;
  function reports15() {
    var inv = real("invoices");
    var bySrc = {};
    inv.forEach(function (r) {
      var s = r.source || (r.channel === "return" ? "Returns" : r.channel === "pos" ? "Walk-in (POS, older records)" : "Invoice (older records)");
      bySrc[s] = bySrc[s] || { n: 0, total: 0, paid: 0 };
      bySrc[s].n++; bySrc[s].total += num(r.total); bySrc[s].paid += num(r.paid_amount);
    });
    var srcRows = Object.keys(bySrc).sort(function (a, b) { return bySrc[b].total - bySrc[a].total; }).map(function (s) {
      return "<tr><td>" + esc(s) + "</td><td>" + bySrc[s].n + "</td><td><b>" + M(bySrc[s].total) + "</b></td><td>" + M(bySrc[s].paid) + "</td></tr>";
    }).join("");
    panel("bms15Reports",
      "<h3>🌐 Sales by source</h3>" + SRC_NOTE +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Source</th><th>Orders</th><th>Revenue</th><th>Received</th></tr></thead><tbody>' +
      (srcRows || '<tr><td colspan="4">No sales yet. Choose a source at POS or on a new invoice.</td></tr>') + "</tbody></table></div>" +
      "<h3>🏢 Branch-wise numbers</h3>" + branchSummaryHtml() +
      "<h3>💾 Full backup &amp; restore</h3>" +
      '<p class="meta">Export every BMS record on this device as one JSON file (products, invoices, payroll, licence, white-label and more). ' +
      "Sign-in tokens are never included. Restore replaces BMS records on this device only after you see the calculation and approve. " +
      "Cloud backup: Coming Soon (connection phase) — keep your backup file safe; lost file = lost backup.</p>" +
      '<div class="addrow"><button type="button" class="mainbtn" id="b15BkExport">⬇️ Export full backup (JSON)</button>' +
      '<input id="b15BkFile" type="file" accept=".json,application/json" aria-label="Restore backup file"></div>' +
      '<p class="meta" id="b15BkMsg"></p>');
    document.getElementById("b15BkExport").onclick = function () {
      var data = {}, count = 0;
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && BACKUP_OK.test(k)) { data[k] = localStorage.getItem(k); count++; }
      }
      var blob = new Blob([JSON.stringify({ app: "BMS", brand: "Branleash", version: 15, exported_at: new Date().toISOString(), data: data }, null, 2)], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = "bms-backup-" + today() + ".json"; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      document.getElementById("b15BkMsg").textContent = "✅ Backup exported (" + count + " record groups). Keep the file safe.";
    };
    document.getElementById("b15BkFile").onchange = function () {
      var f = this.files && this.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = async function () {
        var parsed;
        try { parsed = JSON.parse(rd.result); } catch (e) { document.getElementById("b15BkMsg").textContent = "⚠️ That file is not a BMS backup."; return; }
        if (!parsed || parsed.app !== "BMS" || !parsed.data || typeof parsed.data !== "object") {
          document.getElementById("b15BkMsg").textContent = "⚠️ That file is not a BMS backup."; return;
        }
        var keys = Object.keys(parsed.data).filter(function (k) { return BACKUP_OK.test(k); });
        var recs = 0;
        keys.forEach(function (k) { try { var v = JSON.parse(parsed.data[k]); if (Array.isArray(v)) recs += v.length; } catch (e) {} });
        var ok = await BMS.confirmCalc("💾 Restore backup — calculation",
          "Backup date: <b>" + esc(parsed.exported_at || "—") + "</b><br>Record groups: <b>" + keys.length + "</b> · Records: <b>" + recs + "</b>" +
          "<br>⚠️ Current BMS records on this device will be replaced by this backup. Export a fresh backup first if unsure.",
          "Approve restore");
        if (!ok) { document.getElementById("b15BkMsg").textContent = "Restore cancelled — nothing changed."; return; }
        keys.forEach(function (k) { try { localStorage.setItem(k, String(parsed.data[k])); } catch (e) {} });
        document.getElementById("b15BkMsg").textContent = "✅ Backup restored. Reloading…";
        setTimeout(function () { location.reload(); }, 800);
      };
      rd.readAsText(f);
    };
  }

  /* ---------- Sales & Invoices (campaigns.html): source/branch/CMS ref ---------- */
  function campaigns15() {
    var cust = document.getElementById("vCustomer");
    if (cust && !document.getElementById("b15InvSource")) {
      var row = document.createElement("div");
      row.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:8px";
      var selStyle = "padding:11px;border:1px solid #ccc;border-radius:8px";
      row.innerHTML = '<select id="b15InvSource" aria-label="Sale source" style="' + selStyle + '">' + sourceOptions("Walk-in") + "</select>" +
        '<select id="b15InvBranch" aria-label="Branch" style="' + selStyle + '">' + branchOptions("") + "</select>" +
        '<input id="b15InvRef" placeholder="CMS customer ref (optional)" style="' + selStyle + '">';
      var grid = cust.parentNode;
      grid.parentNode.insertBefore(row, grid.nextSibling);
      var note = document.createElement("div"); note.innerHTML = SRC_NOTE;
      row.parentNode.insertBefore(note, row.nextSibling);
    }
    document.querySelectorAll('button[onclick="saveInvoice()"]').forEach(function (b) {
      if (b.dataset.b15) return; b.dataset.b15 = "1";
      b.addEventListener("click", function () {
        watchNewInvoice(invoiceNos(), { source: val("b15InvSource") || "Walk-in", branch: val("b15InvBranch"), cms_ref: val("b15InvRef").trim() }, "msg");
      }, true);
    });
  }

  function init() {
    try { applyWhiteLabel(); } catch (e) {}
    var p = page();
    try {
      if (p === "inventory.html") inventory15();
      else if (p === "pos.html") pos15();
      else if (p === "payroll.html") payroll15();
      else if (p === "branches.html") branches15();
      else if (p === "accounting.html") accounting15();
      else if (p === "reports.html") reports15();
      else if (p === "campaigns.html") campaigns15();
      else if (p === "agency.html" || p === "subscription.html") licenceCard();
    } catch (e) { /* v15 panels must never break the existing page */ }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.BMS15 = { version: "bms15", lsGet: lsGet, lsSet: lsSet, applyWhiteLabel: applyWhiteLabel };
})();
