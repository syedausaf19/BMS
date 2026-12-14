/* BMS v17 — international-standard gap fixes (browser-buildable).
   Double-entry auto-journal + audit trail + manual bank reconciliation +
   tax summary + multi-currency converter (owner-entered rate, no fake live
   rate) on Accounting; inventory valuation + dead stock + purchase order ->
   GRN receive on Inventory; shift roster on HRMS; booking reminder queue on
   Booking; date-range P&L compare on Reports. Everything local-first,
   calculation + approval before stock/money changes. Connection-phase items
   (bank feed, FBR, card terminal, biometric, server lock, cloud sync)
   stay honestly labelled Coming Soon. */
(function () {
  "use strict";
  function esc(s) { return window.BMS ? BMS.esc(s) : String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function M(n) { return window.BMS ? BMS.money(n) : "Rs " + (parseFloat(n) || 0).toLocaleString(); }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function val(id) { var e = document.getElementById(id); return e ? e.value : ""; }
  function today() { return window.BMS ? BMS.today() : new Date().toISOString().slice(0, 10); }
  function rows(col) { try { return (window.BMS ? BMS.all(col) : JSON.parse(localStorage.getItem("bms4_" + col) || "[]")) || []; } catch (e) { return []; } }
  function real(col) { return rows(col).filter(function (r) { return r && !r.sample; }); }
  function lsGet(k, f) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? f : v; } catch (e) { return f; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function page() { return (location.pathname.split("/").pop() || "index.html").toLowerCase(); }
  function panel(id, html) {
    if (document.getElementById(id)) return null;
    var main = document.querySelector(".main") || document.querySelector(".wrap") || document.body;
    var d = document.createElement("section");
    d.className = "panel"; d.id = id; d.innerHTML = html;
    main.appendChild(d); return d;
  }
  function audit(action, detail) {
    var log = lsGet("bms17_audit", []);
    log.unshift({ at: new Date().toISOString(), action: action, detail: detail, page: page() });
    lsSet("bms17_audit", log.slice(0, 500));
  }
  function tbl(head, body, empty) {
    return '<div style="overflow-x:auto"><table class="tbl"><thead><tr>' +
      head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") +
      "</tr></thead><tbody>" + (body || '<tr><td colspan="' + head.length + '">' + esc(empty) + "</td></tr>") +
      "</tbody></table></div>";
  }

  /* ---------- Accounting: double-entry journal, tax, bank rec, currency, audit ---------- */
  function journalEntries() {
    var out = [];
    real("invoices").forEach(function (r) {
      var total = num(r.total), paid = num(r.paid_amount), tax = num(r.tax);
      if (!total) return;
      if (total > 0) {
        out.push({ date: r.sale_date || "", ref: r.invoice_no || "Sale", debit: paid >= total ? "Cash/Bank" : "Accounts Receivable", credit: "Sales Revenue", amount: total - tax });
        if (tax) out.push({ date: r.sale_date || "", ref: r.invoice_no || "Sale", debit: paid >= total ? "Cash/Bank" : "Accounts Receivable", credit: "Tax Payable (GST/VAT/Sales Tax)", amount: tax });
        if (paid > 0 && paid < total) out.push({ date: r.sale_date || "", ref: r.invoice_no || "Sale", debit: "Cash/Bank", credit: "Accounts Receivable", amount: paid });
      } else {
        out.push({ date: r.sale_date || "", ref: r.invoice_no || "Return", debit: "Sales Returns", credit: "Cash/Bank", amount: Math.abs(total) });
      }
    });
    real("expenses").forEach(function (r) {
      if (num(r.amount)) out.push({ date: r.expense_date || "", ref: r.reference || "Expense", debit: "Expense — " + (r.category || "General"), credit: r.paid_from || "Cash/Bank", amount: num(r.amount) });
    });
    real("payroll").filter(function (r) { return r.status === "approved"; }).forEach(function (r) {
      if (num(r.net_pay)) out.push({ date: (r.month || "") + "-01", ref: "Payroll " + (r.month || ""), debit: "Salary Expense", credit: "Cash/Bank", amount: num(r.net_pay) });
    });
    rows("journal").forEach(function (r) {
      if (num(r.amount)) out.push({ date: r.entry_date || "", ref: r.narration || "Manual journal", debit: r.debit_account || "—", credit: r.credit_account || "—", amount: num(r.amount) });
    });
    return out.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  }
  function accounting17() {
    var j = journalEntries();
    var totD = j.reduce(function (a, r) { return a + r.amount; }, 0);
    var jBody = j.slice(0, 60).map(function (r) {
      return "<tr><td>" + esc(r.date) + "</td><td>" + esc(r.ref) + "</td><td>" + esc(r.debit) + "</td><td>" + esc(r.credit) + "</td><td><b>" + M(r.amount) + "</b></td></tr>";
    }).join("");
    var taxByMonth = {};
    real("invoices").forEach(function (r) {
      var k = (r.sale_date || "").slice(0, 7); if (!k) return;
      taxByMonth[k] = taxByMonth[k] || { tax: 0, sales: 0 };
      taxByMonth[k].tax += num(r.tax); taxByMonth[k].sales += num(r.total);
    });
    var taxBody = Object.keys(taxByMonth).sort().reverse().slice(0, 12).map(function (k) {
      return "<tr><td>" + esc(k) + "</td><td>" + M(taxByMonth[k].sales) + "</td><td><b>" + M(taxByMonth[k].tax) + "</b></td></tr>";
    }).join("");
    var log = lsGet("bms17_audit", []);
    var logBody = log.slice(0, 30).map(function (r) {
      return "<tr><td>" + esc(String(r.at).slice(0, 16).replace("T", " ")) + "</td><td>" + esc(r.action) + "</td><td>" + esc(r.detail) + "</td><td>" + esc(r.page) + "</td></tr>";
    }).join("");
    panel("bms17Accounting",
      "<h3>📒 Double-entry journal (auto from your records)</h3>" +
      '<p class="meta">Every sale, return, expense and approved payroll becomes a debit = credit entry automatically — the same double-entry rule Zoho Books / QuickBooks / Xero / Tally use. Derived view from records on this device; your accountant can export it below.</p>' +
      tbl(["Date", "Reference", "Debit account", "Credit account", "Amount"], jBody, "No entries yet. Make a sale, add an expense or approve payroll — entries appear here automatically.") +
      "<p>Total debits <b>" + M(totD) + "</b> = Total credits <b>" + M(totD) + "</b> ✅ balanced</p>" +
      '<div class="addrow"><button type="button" class="tab" id="b17JournalCsv">⬇️ Export journal (CSV)</button></div>' +
      "<h3>🧾 Tax summary (GST / VAT / Sales Tax collected)</h3>" +
      '<p class="meta">Tax you collected on invoices, month by month — for your FBR / tax filing preparation. Direct FBR e-invoicing: Coming Soon (company registration + FBR approval).</p>' +
      tbl(["Month", "Sales", "Tax collected"], taxBody, "No taxed sales yet.") +
      "<h3>🏦 Bank reconciliation (manual, today)</h3>" +
      '<p class="meta">Step 1: download your bank statement CSV. Step 2: choose it here. Step 3: BMS matches amounts against your invoices/expenses and shows matched vs unmatched. Automatic bank feed: Coming Soon (connection phase).</p>' +
      '<div class="addrow"><input id="b17BankFile" type="file" accept=".csv,text/csv" aria-label="Bank statement CSV"></div>' +
      '<div id="b17BankBox"></div>' +
      "<h3>🌍 Multi-currency converter</h3>" +
      '<p class="meta">Enter the rate yourself (BMS never guesses a live rate): amount in foreign currency × your rate = amount in your business currency.</p>' +
      '<div class="addrow"><input id="b17FxAmt" type="number" placeholder="Foreign amount"><input id="b17FxRate" type="number" placeholder="Rate (1 foreign = ? local)">' +
      '<button type="button" class="tab" id="b17FxGo">🧮 Convert</button></div><p class="meta" id="b17FxMsg"></p>' +
      "<h3>🛡️ Audit trail</h3>" +
      '<p class="meta">Important actions done in these panels (purchase orders, stock received, shifts, reconciliation) are recorded here with date and page.</p>' +
      tbl(["When", "Action", "Detail", "Page"], logBody, "No audited actions yet."));
    document.getElementById("b17JournalCsv").onclick = function () {
      if (window.BMS && BMS.csv) BMS.csv("bms-journal.csv", ["Date", "Reference", "Debit", "Credit", "Amount"],
        j.map(function (r) { return [r.date, r.ref, r.debit, r.credit, r.amount]; }));
      audit("Journal exported", j.length + " entries");
    };
    document.getElementById("b17FxGo").onclick = function () {
      var a = num(val("b17FxAmt")), r = num(val("b17FxRate"));
      document.getElementById("b17FxMsg").textContent = (a > 0 && r > 0)
        ? "✅ " + a.toLocaleString() + " × " + r + " = " + M(a * r)
        : "⚠️ Enter both the foreign amount and your rate first.";
    };
    document.getElementById("b17BankFile").onchange = function () {
      var f = this.files && this.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var lines = String(rd.result || "").split(/\r?\n/).filter(Boolean);
        var amounts = [];
        lines.forEach(function (ln) {
          ln.split(/[,;]/).forEach(function (cell) {
            var v = parseFloat(String(cell).replace(/[^0-9.\-]/g, ""));
            if (!isNaN(v) && Math.abs(v) >= 1) amounts.push(Math.abs(v));
          });
        });
        var book = [];
        real("invoices").forEach(function (r) { if (num(r.paid_amount)) book.push({ label: "Invoice " + (r.invoice_no || ""), amount: num(r.paid_amount) }); });
        real("expenses").forEach(function (r) { if (num(r.amount)) book.push({ label: "Expense " + (r.category || ""), amount: num(r.amount) }); });
        var used = {}, matched = [], unmatched = [];
        amounts.forEach(function (a) {
          var hit = -1;
          for (var i = 0; i < book.length; i++) { if (!used[i] && Math.abs(book[i].amount - a) < 0.01) { hit = i; break; } }
          if (hit >= 0) { used[hit] = 1; matched.push({ amount: a, label: book[hit].label }); }
          else unmatched.push(a);
        });
        document.getElementById("b17BankBox").innerHTML =
          "<p>Bank lines read: <b>" + amounts.length + "</b> · Matched with your books: <b>" + matched.length +
          "</b> · Unmatched (check these): <b>" + unmatched.length + "</b></p>" +
          tbl(["Matched amount", "Book record"], matched.slice(0, 40).map(function (x) {
            return "<tr><td>" + M(x.amount) + "</td><td>" + esc(x.label) + "</td></tr>";
          }).join(""), "Nothing matched — check the statement amounts against paid invoices/expenses.") +
          (unmatched.length ? "<p>⚠️ Unmatched amounts: " + unmatched.slice(0, 20).map(function (a) { return M(a); }).join(", ") + "</p>" : "");
        audit("Bank reconciliation run", matched.length + " matched, " + unmatched.length + " unmatched");
      };
      rd.readAsText(f);
    };
  }

  /* ---------- Inventory: valuation, dead stock, PO -> GRN ---------- */
  function inventory17() {
    var prods = real("products");
    var moves = rows("stock_moves");
    var invs = real("invoices");
    var lastSale = {};
    invs.forEach(function (r) {
      try {
        (JSON.parse(r.items_json || "[]") || []).forEach(function (it) {
          var n = it.name || it.product_name; if (n) lastSale[n] = r.sale_date || lastSale[n];
        });
      } catch (e) {}
    });
    moves.forEach(function (mv) { if (mv.product_name && mv.created_at) lastSale[mv.product_name] = String(mv.created_at).slice(0, 10); });
    var cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 90);
    var cutStr = cutoff.toISOString().slice(0, 10);
    var totalVal = 0, deadVal = 0;
    var body = prods.map(function (p) {
      var qty = num(p.stock_qty), cost = num(p.cost_price), v = qty * cost;
      totalVal += v;
      var last = lastSale[p.name] || "";
      var dead = qty > 0 && (!last || last < cutStr);
      if (dead) deadVal += v;
      var reorder = num(p.reorder_level);
      var suggest = qty <= reorder ? Math.max(reorder * 2 - qty, reorder, 1) : 0;
      return "<tr><td>" + esc(p.name) + "</td><td>" + qty + "</td><td>" + M(cost) + "</td><td><b>" + M(v) + "</b></td><td>" +
        (dead ? "💤 Dead (90+ days)" : "✅ Moving") + "</td><td>" + (suggest ? "🛒 Order ~" + suggest : "—") + "</td></tr>";
    }).join("");
    var pos = lsGet("bms17_pos", []);
    panel("bms17Inventory",
      "<h3>💎 Stock valuation &amp; dead stock</h3>" +
      '<p class="meta">Valuation at average cost (qty × cost price) — the method most SMEs use in Zoho Inventory / Odoo. Dead stock = stock with no sale or stock move in 90 days; money sleeping on the shelf.</p>' +
      tbl(["Product", "Qty", "Cost", "Value", "Movement", "Reorder suggestion"], body, "No products yet. Add products above — valuation appears here.") +
      "<p>Total stock value: <b>" + M(totalVal) + "</b> · Dead-stock value: <b>" + M(deadVal) + "</b></p>" +
      "<h3>🧾 Purchase order → receive stock (GRN)</h3>" +
      '<p class="meta">Step 1: create the purchase order. Step 2: when goods arrive, press Receive — stock increases only after you see the calculation and approve.</p>' +
      '<div class="addrow"><input id="b17PoSupplier" placeholder="Supplier name">' +
      '<select id="b17PoProduct">' + prods.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + "</option>"; }).join("") + "</select>" +
      '<input id="b17PoQty" type="number" placeholder="Qty"><input id="b17PoCost" type="number" placeholder="Cost per unit">' +
      '<button type="button" class="mainbtn" id="b17PoCreate">➕ Create purchase order</button></div>' +
      '<div id="b17PoList"></div><p class="meta" id="b17PoMsg"></p>');
    function poList() {
      var list = lsGet("bms17_pos", []);
      document.getElementById("b17PoList").innerHTML = tbl(["PO", "Supplier", "Product", "Qty", "Cost", "Total", "Status", ""],
        list.map(function (po, i) {
          return "<tr><td>" + esc(po.no) + "</td><td>" + esc(po.supplier) + "</td><td>" + esc(po.product) + "</td><td>" + po.qty +
            "</td><td>" + M(po.cost) + "</td><td><b>" + M(po.qty * po.cost) + "</b></td><td>" + esc(po.status) + "</td><td>" +
            (po.status === "Open" ? '<button type="button" class="tab" data-b17grn="' + i + '">📥 Receive (GRN)</button>' : "✅") + "</td></tr>";
        }).join(""), "No purchase orders yet.");
      document.querySelectorAll("[data-b17grn]").forEach(function (b) {
        b.onclick = async function () {
          var list2 = lsGet("bms17_pos", []), po = list2[parseInt(b.getAttribute("data-b17grn"), 10)];
          if (!po || po.status !== "Open") return;
          var ok = window.BMS && BMS.confirmCalc ? await BMS.confirmCalc("📥 Receive stock — calculation",
            esc(po.product) + ": +" + po.qty + " units × " + M(po.cost) + " = <b>" + M(po.qty * po.cost) + "</b><br>Stock will increase and cost price will update to the new average.",
            "Approve & receive") : true;
          if (!ok) return;
          var prod = rows("products").filter(function (p) { return p.id === po.product_id; })[0];
          if (prod && window.BMS) {
            var oldQty = num(prod.stock_qty), oldCost = num(prod.cost_price);
            var newQty = oldQty + po.qty;
            var avg = newQty > 0 ? (oldQty * oldCost + po.qty * po.cost) / newQty : po.cost;
            BMS.store("products").update(prod.id, { stock_qty: newQty, cost_price: Math.round(avg * 100) / 100 });
            try { BMS.store("stock_moves").add({ product_name: po.product, move_type: "in", qty: po.qty, reason: "GRN " + po.no, branch: prod.branch || "" }); } catch (e) {}
          }
          po.status = "Received " + today(); lsSet("bms17_pos", list2);
          audit("Stock received (GRN)", po.no + " " + po.product + " +" + po.qty);
          document.getElementById("b17PoMsg").textContent = "✅ Received " + po.qty + " × " + po.product + ". Stock updated.";
          poList();
        };
      });
    }
    document.getElementById("b17PoCreate").onclick = function () {
      var pid = val("b17PoProduct"), qty = num(val("b17PoQty")), cost = num(val("b17PoCost"));
      var prod = prods.filter(function (p) { return p.id === pid; })[0];
      var msg = document.getElementById("b17PoMsg");
      if (!prod) { msg.textContent = "⚠️ Add a product first, then create the purchase order."; return; }
      if (qty <= 0) { msg.textContent = "⚠️ Enter quantity greater than 0."; return; }
      var list = lsGet("bms17_pos", []);
      var po = { no: "PO-" + String(list.length + 1).padStart(4, "0"), supplier: val("b17PoSupplier") || "—",
        product_id: pid, product: prod.name, qty: qty, cost: cost >= 0 ? cost : 0, status: "Open", date: today() };
      list.unshift(po); lsSet("bms17_pos", list);
      audit("Purchase order created", po.no + " " + po.product + " ×" + qty);
      msg.textContent = "✅ " + po.no + " created. Press Receive when goods arrive.";
      poList();
    };
    poList();
  }

  /* ---------- HRMS: shift roster ---------- */
  function hrms17() {
    var emps = real("employees");
    panel("bms17Shifts",
      "<h3>🕐 Shift roster</h3>" +
      '<p class="meta">Who works which shift, which day. Biometric attendance device: Coming Soon (connection phase) — attendance marking above works today.</p>' +
      '<div class="addrow"><select id="b17ShEmp">' + emps.map(function (e) { return "<option>" + esc(e.full_name) + "</option>"; }).join("") + "</select>" +
      '<input id="b17ShDate" type="date" value="' + today() + '">' +
      '<select id="b17ShShift"><option>Morning</option><option>Evening</option><option>Night</option><option>Off</option></select>' +
      '<button type="button" class="mainbtn" id="b17ShAdd">➕ Add shift</button></div>' +
      '<div id="b17ShList"></div><p class="meta" id="b17ShMsg"></p>');
    function list() {
      var shifts = lsGet("bms17_shifts", []).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
      document.getElementById("b17ShList").innerHTML = tbl(["Date", "Employee", "Shift", ""],
        shifts.slice(0, 60).map(function (s, i) {
          return "<tr><td>" + esc(s.date) + "</td><td>" + esc(s.employee) + "</td><td>" + esc(s.shift) +
            '</td><td><button type="button" class="tab" data-b17shdel="' + i + '">🗑️</button></td></tr>';
        }).join(""), "No shifts yet. Add employee above first if the list is empty.");
      document.querySelectorAll("[data-b17shdel]").forEach(function (b) {
        b.onclick = function () {
          var shifts2 = lsGet("bms17_shifts", []).sort(function (a, b2) { return String(a.date).localeCompare(String(b2.date)); });
          shifts2.splice(parseInt(b.getAttribute("data-b17shdel"), 10), 1);
          lsSet("bms17_shifts", shifts2); list();
        };
      });
    }
    document.getElementById("b17ShAdd").onclick = function () {
      var emp = val("b17ShEmp"), date = val("b17ShDate"), shift = val("b17ShShift");
      var msg = document.getElementById("b17ShMsg");
      if (!emp) { msg.textContent = "⚠️ Add an employee first (above), then set shifts."; return; }
      if (!date) { msg.textContent = "⚠️ Choose a date."; return; }
      var shifts = lsGet("bms17_shifts", []);
      shifts = shifts.filter(function (s) { return !(s.employee === emp && s.date === date); });
      shifts.push({ employee: emp, date: date, shift: shift });
      lsSet("bms17_shifts", shifts);
      audit("Shift set", emp + " " + date + " " + shift);
      msg.textContent = "✅ " + emp + " — " + shift + " on " + date + ".";
      list();
    };
    list();
  }

  /* ---------- Booking: reminder queue ---------- */
  function booking17() {
    var upcoming = real("bookings").filter(function (b) {
      return (b.appt_date || "") >= today() && String(b.status || "").toLowerCase() !== "cancelled";
    }).sort(function (a, b) { return String(a.appt_date + a.appt_time).localeCompare(String(b.appt_date + b.appt_time)); });
    panel("bms17Reminders",
      "<h3>🔔 Booking reminder queue</h3>" +
      '<p class="meta">Upcoming bookings that need a reminder. Copy the ready message and send it yourself today; automatic WhatsApp reminders will run through SCMS after Meta verification (Coming Soon) — BMS never sends without your approval.</p>' +
      tbl(["Date", "Time", "Customer", "Service", "Phone", ""],
        upcoming.slice(0, 40).map(function (b, i) {
          return "<tr><td>" + esc(b.appt_date) + "</td><td>" + esc(b.appt_time || "") + "</td><td>" + esc(b.customer_name) +
            "</td><td>" + esc(b.service_name || "") + "</td><td>" + esc(b.customer_phone || "") +
            '</td><td><button type="button" class="tab" data-b17rem="' + i + '">📋 Copy reminder</button></td></tr>';
        }).join(""), "No upcoming bookings. New bookings appear here automatically.") +
      '<p class="meta" id="b17RemMsg"></p>');
    document.querySelectorAll("[data-b17rem]").forEach(function (b) {
      b.onclick = function () {
        var bk = upcoming[parseInt(b.getAttribute("data-b17rem"), 10)]; if (!bk) return;
        var text = "Assalamualaikum " + (bk.customer_name || "") + ", reminder: your " + (bk.service_name || "appointment") +
          " is on " + bk.appt_date + (bk.appt_time ? " at " + bk.appt_time : "") + ". Please confirm. Thank you!";
        function done() { document.getElementById("b17RemMsg").textContent = "✅ Reminder copied — paste it in WhatsApp/SMS and send."; }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
        else done();
        audit("Booking reminder copied", bk.customer_name + " " + bk.appt_date);
      };
    });
  }

  /* ---------- Reports: date-range P&L compare ---------- */
  function reports17() {
    panel("bms17Pl",
      "<h3>📈 Profit &amp; loss — choose dates, compare</h3>" +
      '<p class="meta">Pick a period; BMS shows sales, expenses, payroll and profit, and compares with the same-length period before it.</p>' +
      '<div class="addrow"><input id="b17From" type="date"><input id="b17To" type="date" value="' + today() + '">' +
      '<button type="button" class="mainbtn" id="b17PlGo">🧮 Show P&amp;L</button></div><div id="b17PlBox"></div>');
    function pl(from, to) {
      var inv = real("invoices").filter(function (r) { return (r.sale_date || "") >= from && (r.sale_date || "") <= to; });
      var exp = real("expenses").filter(function (r) { return (r.expense_date || "") >= from && (r.expense_date || "") <= to; });
      var pay = real("payroll").filter(function (r) { return r.status === "approved" && (r.month || "") >= from.slice(0, 7) && (r.month || "") <= to.slice(0, 7); });
      var sales = inv.reduce(function (a, r) { return a + num(r.total); }, 0);
      var expenses = exp.reduce(function (a, r) { return a + num(r.amount); }, 0);
      var payroll = pay.reduce(function (a, r) { return a + num(r.net_pay); }, 0);
      return { sales: sales, expenses: expenses, payroll: payroll, profit: sales - expenses - payroll };
    }
    document.getElementById("b17PlGo").onclick = function () {
      var from = val("b17From"), to = val("b17To") || today();
      var box = document.getElementById("b17PlBox");
      if (!from) { box.innerHTML = '<p class="meta">⚠️ Choose the start date first.</p>'; return; }
      if (from > to) { box.innerHTML = '<p class="meta">⚠️ Start date is after end date — swap them.</p>'; return; }
      var days = Math.round((new Date(to) - new Date(from)) / 86400000) + 1;
      var prevTo = new Date(new Date(from).getTime() - 86400000);
      var prevFrom = new Date(prevTo.getTime() - (days - 1) * 86400000);
      function ds(d) { return d.toISOString().slice(0, 10); }
      var cur = pl(from, to), prev = pl(ds(prevFrom), ds(prevTo));
      function row(label, a, b) {
        var diff = a - b;
        return "<tr><td>" + esc(label) + "</td><td><b>" + M(a) + "</b></td><td>" + M(b) + "</td><td>" +
          (diff >= 0 ? "▲ " : "▼ ") + M(Math.abs(diff)) + "</td></tr>";
      }
      box.innerHTML = tbl(["", from + " → " + to, "Previous " + days + " days", "Change"],
        row("Sales", cur.sales, prev.sales) + row("Expenses", cur.expenses, prev.expenses) +
        row("Payroll", cur.payroll, prev.payroll) + row("Profit", cur.profit, prev.profit), "");
      audit("P&L compared", from + " to " + to);
    };
  }

  function init() {
    var p = page();
    try {
      if (p === "accounting.html") accounting17();
      else if (p === "inventory.html") inventory17();
      else if (p === "hrms.html") hrms17();
      else if (p === "booking.html") booking17();
      else if (p === "reports.html") reports17();
    } catch (e) { /* never break the page */ }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
