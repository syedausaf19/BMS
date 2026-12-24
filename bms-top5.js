/* BMS top-5 controls v32 — business-size parameters for every module plus the
   professional checks the top-5 (Zoho / Odoo / QuickBooks / Xero / Tally,
   SAP / ERPNext for large) are judged on, calculated live in the browser:
   reconciled cash flow, purchase 3-way match with withholding tax, quotation
   conversion, expense control, leave + gratuity liability, expiry value at
   risk, split payment, booking deposit, support quality, branch P&L with
   head-office allocation, loyalty points liability, menu engineering,
   e-sign register check, health score, accountant pack, backup / restore.
   Limits are owner settings, never prices. FBR submission, bank feeds,
   hardware and server role enforcement stay Coming Soon — nothing here
   submits, sends or charges anything. */
(function (root) {
  "use strict";
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function r2(v) { return Math.round((num(v) + Number.EPSILON) * 100) / 100; }
  function pct(part, whole) { return whole ? r2(part / whole * 100) : 0; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* ---------- business size: small / medium / large parameters ---------- */
  var SIZE_PROFILES = {
    small:  { employees: "1–10", branches: "1", users: "1–3",
              approvalLimit: 25000, closeFreq: "monthly", countFreq: "monthly" },
    medium: { employees: "11–50", branches: "2–5", users: "4–15",
              approvalLimit: 100000, closeFreq: "monthly", countFreq: "weekly" },
    large:  { employees: "51+", branches: "6+", users: "16+",
              approvalLimit: 500000, closeFreq: "weekly", countFreq: "daily" }
  };
  function classifyBusiness(o) {
    o = o || {};
    var score = 0;
    if (num(o.employees) > 50) score += 2; else if (num(o.employees) > 10) score += 1;
    if (num(o.branches) > 5) score += 2; else if (num(o.branches) > 1) score += 1;
    if (num(o.monthlyTxns) > 5000) score += 2; else if (num(o.monthlyTxns) > 500) score += 1;
    return score >= 4 ? "large" : (score >= 2 ? "medium" : "small");
  }
  /* Per module, per size: [approval limit small, medium, large,
     review frequency small, medium, large] — d/w/m/q = daily/weekly/monthly/quarterly.
     These are control defaults the owner can change; they are not prices. */
  var MODULE_PARAMS = {
    hrms:       [10000, 50000, 250000, "m", "w", "w"],
    payroll:    [25000, 100000, 500000, "m", "m", "w"],
    accounting: [25000, 100000, 500000, "m", "w", "d"],
    inventory:  [20000, 75000, 300000, "m", "w", "d"],
    pos:        [5000, 25000, 100000, "d", "d", "d"],
    booking:    [5000, 20000, 75000, "w", "d", "d"],
    support:    [5000, 20000, 75000, "w", "d", "d"],
    reports:    [0, 0, 0, "m", "w", "d"],
    branches:   [25000, 100000, 500000, "m", "w", "d"],
    supplier:   [20000, 100000, 500000, "m", "w", "d"],
    quotation:  [25000, 100000, 500000, "w", "w", "d"],
    expense:    [10000, 50000, 250000, "w", "w", "d"],
    leave:      [0, 0, 0, "m", "w", "w"],
    qr:         [5000, 20000, 75000, "m", "w", "w"],
    loyalty:    [5000, 25000, 100000, "m", "m", "w"],
    esign:      [25000, 100000, 500000, "m", "w", "w"]
  };
  var MODULES16 = Object.keys(MODULE_PARAMS);
  function moduleParams(module, size) {
    var p = MODULE_PARAMS[module] || MODULE_PARAMS.accounting;
    var i = size === "large" ? 2 : (size === "medium" ? 1 : 0);
    return { module: module, size: size || "small",
             approvalLimit: p[i], reviewFreq: p[3 + i],
             profile: SIZE_PROFILES[size] || SIZE_PROFILES.small };
  }
  /* Who can do what. Display + local discipline today; server enforcement is
     connection-phase (Coming Soon) and is labelled as such in the panel. */
  function roleMatrix(size) {
    var roles = {
      owner:      { pos: 1, books: 1, payroll: 1, approve: 1, reports: 1, settings: 1 },
      manager:    { pos: 1, books: size === "small" ? 1 : 0, payroll: 0,
                    approve: 1, reports: 1, settings: 0 },
      accountant: { pos: 0, books: 1, payroll: 1, approve: 0, reports: 1, settings: 0 },
      cashier:    { pos: 1, books: 0, payroll: 0, approve: 0, reports: 0, settings: 0 }
    };
    return roles;
  }

  /* ---------- cash flow, reconciled to the ledger cash + bank ---------- */
  function cashFlow(data) {
    data = data || {};
    var opIn = 0, opOut = 0, invIn = 0, invOut = 0, finIn = 0, finOut = 0;
    (data.invoices || []).forEach(function (r) { opIn += num(r.paid_amount); });
    (data.expenses || []).forEach(function (r) {
      if (!/credit|payable|udhaar/i.test(r.paid_from || "cash")) opOut += num(r.amount);
    });
    (data.payroll || []).filter(function (r) { return /paid/i.test(r.status || ""); })
      .forEach(function (r) { opOut += num(r.net_pay); });
    (data.journal || []).forEach(function (r) {
      var amt = num(r.amount), d = String(r.debit_account || ""), c = String(r.credit_account || "");
      var dCash = /^(cash|bank)$/i.test(d.trim()), cCash = /^(cash|bank)$/i.test(c.trim());
      if (dCash && !cCash) {
        if (/capital|equity|loan|drawing|opening/i.test(c)) finIn += amt;
        else if (/equipment|vehicle|asset|deposit|inventory|stock/i.test(c)) invIn += amt;
        else opIn += amt;
      } else if (cCash && !dCash) {
        if (/capital|equity|loan|drawing|opening/i.test(d)) finOut += amt;
        else if (/equipment|vehicle|asset|deposit/i.test(d)) invOut += amt;
        else opOut += amt;
      }
    });
    var operating = r2(opIn - opOut), investing = r2(invIn - invOut),
        financing = r2(finIn - finOut);
    var opening = r2(data.openingCash);
    var net = r2(operating + investing + financing);
    return { operatingIn: r2(opIn), operatingOut: r2(opOut), operating: operating,
             investing: investing, financing: financing, netChange: net,
             opening: opening, closing: r2(opening + net) };
  }

  /* ---------- purchase 3-way match + withholding tax ---------- */
  function threeWayMatch(o) {
    o = o || {};
    var ordered = num(o.orderedQty), received = num(o.receivedQty),
        billed = num(o.billedQty), price = num(o.unitPrice),
        billPrice = o.billPrice == null ? price : num(o.billPrice);
    var payableQty = Math.min(received, billed);
    var gross = r2(payableQty * price);
    var wht = r2(gross * clamp(num(o.whtRate), 0, 100) / 100);
    var already = num(o.alreadyPaid);
    return { payableQty: payableQty, grossPayable: gross, wht: wht,
             netPayable: r2(gross - wht),
             safeToPayNow: r2(Math.max(0, gross - wht - already)),
             shortReceived: r2(Math.max(0, ordered - received)),
             overBilled: r2(Math.max(0, billed - received)),
             priceVariance: r2((billPrice - price) * billed),
             matched: received >= billed && Math.abs(billPrice - price) < 0.005 };
  }

  /* ---------- quotation conversion + margin ---------- */
  function quoteCheck(quotes, today, validDays) {
    var open = 0, converted = 0, expired = 0, openValue = 0, convValue = 0;
    var vd = num(validDays) || 15;
    (quotes || []).forEach(function (q) {
      var total = num(q.qty) * num(q.price);
      if (/converted/i.test(q.status || "")) { converted++; convValue += total; }
      else {
        var age = q.date && today
          ? (new Date(today) - new Date(q.date)) / 86400000 : 0;
        if (age > vd) expired++; else { open++; openValue += total; }
      }
    });
    var decided = converted + expired;
    return { open: open, converted: converted, expired: expired,
             openValue: r2(openValue), convertedValue: r2(convValue),
             conversionPct: pct(converted, decided) };
  }
  function marginCheck(price, cost) {
    var p = num(price), c = num(cost);
    return { margin: r2(p - c), marginPct: pct(p - c, p),
             markupPct: pct(p - c, c) };
  }

  /* ---------- expense control ---------- */
  function expenseControl(expenses, sales, approvalLimit) {
    var total = 0, above = 0, aboveValue = 0, byCat = {};
    (expenses || []).forEach(function (e) {
      var a = num(e.amount); total += a;
      byCat[e.category || "Other"] = (byCat[e.category || "Other"] || 0) + a;
      if (approvalLimit > 0 && a > approvalLimit) { above++; aboveValue += a; }
    });
    var top = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; })[0];
    return { total: r2(total), pctOfSales: pct(total, num(sales)),
             aboveLimit: above, aboveLimitValue: r2(aboveValue),
             topCategory: top || "", topSharePct: top ? pct(byCat[top], total) : 0 };
  }

  /* ---------- leave liability, gratuity, final settlement ---------- */
  function leaveLiability(balanceDays, dailySalary, employees) {
    return r2(num(balanceDays) * num(dailySalary) * Math.max(1, num(employees) || 1));
  }
  function gratuity(years, lastSalary, daysPerYear) {
    /* Default shape: one month per completed year — owner setting, check law. */
    var dpy = num(daysPerYear) || 30;
    return r2(Math.floor(Math.max(0, num(years))) * num(lastSalary) * dpy / 30);
  }
  function finalSettlement(o) {
    o = o || {};
    var g = gratuity(o.years, o.lastSalary, o.daysPerYear);
    var leave = leaveLiability(o.leaveDays, num(o.lastSalary) / 30, 1);
    var net = r2(g + leave + num(o.unpaidSalary) - num(o.advance));
    return { gratuity: g, leaveEncashment: leave,
             unpaidSalary: r2(o.unpaidSalary), advance: r2(o.advance), net: net };
  }

  /* ---------- inventory expiry value at risk ---------- */
  function expiryRisk(batches, today) {
    var out = { expired: 0, d30: 0, d60: 0, d90: 0, total90: 0, count: 0 };
    (batches || []).forEach(function (b) {
      if (!b.expiry_date || !today) return;
      var days = Math.round((new Date(b.expiry_date) - new Date(today)) / 86400000);
      var value = num(b.qty != null ? b.qty : b.stock_qty) * num(b.cost != null ? b.cost : b.cost_price);
      if (days < 0) out.expired += value;
      else if (days <= 30) out.d30 += value;
      else if (days <= 60) out.d60 += value;
      else if (days <= 90) out.d90 += value;
      else return;
      out.count++;
    });
    ["expired", "d30", "d60", "d90"].forEach(function (k) { out[k] = r2(out[k]); });
    out.total90 = r2(out.expired + out.d30 + out.d60 + out.d90);
    return out;
  }

  /* ---------- POS split payment ---------- */
  function splitPayment(total, cash, card, credit) {
    var t = r2(total), paid = r2(num(cash) + num(card) + num(credit));
    var over = r2(paid - t);
    return { total: t, paid: paid,
             change: over > 0 ? r2(Math.min(over, num(cash))) : 0,
             stillDue: over < 0 ? r2(-over) : 0,
             settled: Math.abs(over) < 0.005 || over > 0 };
  }

  /* ---------- booking deposit / no-show ---------- */
  function bookingDeposit(price, depositPct, noShowFeePct) {
    var p = num(price);
    var deposit = r2(p * clamp(num(depositPct), 0, 100) / 100);
    return { price: r2(p), deposit: deposit, balanceOnDay: r2(p - deposit),
             noShowFee: r2(p * clamp(num(noShowFeePct), 0, 100) / 100) };
  }

  /* ---------- support quality ---------- */
  function supportQuality(tickets) {
    var list = tickets || [], reopened = 0, csatSum = 0, csatN = 0, resolved = 0;
    list.forEach(function (t) {
      if (/reopen/i.test(t.status || "") || t.reopened) reopened++;
      if (/resolved|closed/i.test(t.status || "")) resolved++;
      if (num(t.csat) > 0) { csatSum += num(t.csat); csatN++; }
    });
    return { total: list.length, resolved: resolved, reopened: reopened,
             reopenRatePct: pct(reopened, resolved),
             csatAvg: csatN ? r2(csatSum / csatN) : 0, csatCount: csatN };
  }

  /* ---------- branch P&L with head-office cost allocation ---------- */
  function branchPL(rows, headOfficeCost) {
    var totalSales = (rows || []).reduce(function (a, r) { return a + num(r.sales); }, 0);
    var ho = num(headOfficeCost);
    var out = (rows || []).map(function (r) {
      var sales = num(r.sales), exp = num(r.expenses);
      var alloc = totalSales ? r2(ho * sales / totalSales) : 0;
      return { name: r.name || "", sales: r2(sales), expenses: r2(exp),
               profit: r2(sales - exp), marginPct: pct(sales - exp, sales),
               salesSharePct: pct(sales, totalSales),
               headOfficeShare: alloc, netAfterHO: r2(sales - exp - alloc) };
    });
    return { branches: out, totalSales: r2(totalSales),
             totalProfit: r2(out.reduce(function (a, b) { return a + b.profit; }, 0)),
             totalNetAfterHO: r2(out.reduce(function (a, b) { return a + b.netAfterHO; }, 0)) };
  }

  /* ---------- loyalty points liability ---------- */
  function loyaltyLiability(customers, pointValue, redeemRatePct) {
    var points = (customers || []).reduce(function (a, c) { return a + num(c.points); }, 0);
    var gross = r2(points * num(pointValue));
    var rate = clamp(num(redeemRatePct) || 100, 0, 100);
    return { customers: (customers || []).length, points: points,
             grossLiability: gross, expectedLiability: r2(gross * rate / 100) };
  }

  /* ---------- menu engineering + tax-inclusive split ---------- */
  function menuEngineering(items) {
    var list = (items || []).filter(function (i) { return num(i.price) > 0; });
    if (!list.length) return { items: [], avgMargin: 0, avgSold: 0 };
    var avgMargin = list.reduce(function (a, i) { return a + (num(i.price) - num(i.cost)); }, 0) / list.length;
    var avgSold = list.reduce(function (a, i) { return a + num(i.sold); }, 0) / list.length;
    return { avgMargin: r2(avgMargin), avgSold: r2(avgSold),
      items: list.map(function (i) {
        var margin = num(i.price) - num(i.cost), popular = num(i.sold) >= avgSold,
            profitable = margin >= avgMargin;
        return { name: i.name || "", margin: r2(margin),
                 marginPct: pct(margin, num(i.price)), sold: num(i.sold),
                 klass: popular && profitable ? "star"
                      : popular ? "plowhorse" : profitable ? "puzzle" : "dog" };
      }) };
  }
  function taxInclusiveSplit(priceInclTax, taxRatePct) {
    var p = num(priceInclTax), rate = clamp(num(taxRatePct), 0, 100);
    var net = r2(p / (1 + rate / 100));
    return { net: net, tax: r2(p - net), total: r2(p) };
  }

  /* ---------- e-sign register ---------- */
  function esignCheck(docs, today) {
    var signed = 0, pending = 0, expired = 0, expiring30 = 0;
    (docs || []).forEach(function (d) {
      if (/signed|complete/i.test(d.status || "")) signed++;
      else if (/expired/i.test(d.status || "")) expired++;
      else {
        pending++;
        if (d.expiry_date && today) {
          var days = (new Date(d.expiry_date) - new Date(today)) / 86400000;
          if (days < 0) { pending--; expired++; }
          else if (days <= 30) expiring30++;
        }
      }
    });
    var total = (docs || []).length;
    return { total: total, signed: signed, pending: pending, expired: expired,
             expiring30: expiring30, completionPct: pct(signed, total) };
  }

  /* ---------- health score (owner dashboard, 0–100) ---------- */
  function healthScore(o) {
    o = o || {};
    var parts = {
      margin: clamp(50 + num(o.netMargin) * 2.5, 0, 100),
      collection: clamp(num(o.collectionPct), 0, 100),
      stock: clamp(100 - num(o.lowStockPct) * 2, 0, 100),
      overdue: clamp(100 - num(o.overduePct) * 2, 0, 100),
      support: clamp(100 - num(o.ticketBreachPct) * 2, 0, 100)
    };
    var score = Math.round(parts.margin * 0.3 + parts.collection * 0.25 +
      parts.stock * 0.15 + parts.overdue * 0.2 + parts.support * 0.1);
    return { score: score, parts: parts };
  }

  var API = { num: num, r2: r2, pct: pct, SIZE_PROFILES: SIZE_PROFILES,
    MODULES16: MODULES16, classifyBusiness: classifyBusiness,
    moduleParams: moduleParams, roleMatrix: roleMatrix, cashFlow: cashFlow,
    threeWayMatch: threeWayMatch, quoteCheck: quoteCheck, marginCheck: marginCheck,
    expenseControl: expenseControl, leaveLiability: leaveLiability,
    gratuity: gratuity, finalSettlement: finalSettlement, expiryRisk: expiryRisk,
    splitPayment: splitPayment, bookingDeposit: bookingDeposit,
    supportQuality: supportQuality, branchPL: branchPL,
    loyaltyLiability: loyaltyLiability, menuEngineering: menuEngineering,
    taxInclusiveSplit: taxInclusiveSplit, esignCheck: esignCheck,
    healthScore: healthScore };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.BMSTop5 = API;

  /* ================= browser UI ================= */
  if (typeof window === "undefined" || !window.document) return;
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;")
    .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function lang() { try { return window.__bmsLang || localStorage.getItem("lang") || "en"; } catch (e) { return "en"; } }
  function T(k, f) {
    var l = lang();
    if (l !== "en" && window.LM_LANG && window.LM_LANG[l] && window.LM_LANG[l][k])
      return window.LM_LANG[l][k];
    if (window.LM_LANG && window.LM_LANG.en && window.LM_LANG.en[k]) return window.LM_LANG.en[k];
    return f;
  }
  function M(n) {
    if (window.BMS && BMS.money) return BMS.money(n);
    var cur = "Rs"; try { cur = localStorage.getItem("bms4_currency") || "Rs"; } catch (e) {}
    return cur + " " + (Math.round(num(n) * 100) / 100)
      .toLocaleString("en-US", { maximumFractionDigits: 2 });
  }
  function today() {
    if (window.BMS && BMS.today) return BMS.today();
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") +
      "-" + String(d.getDate()).padStart(2, "0");
  }
  function rows(col) {
    var all = [];
    try { all = (window.BMS && BMS.all) ? (BMS.all(col) || []) : []; } catch (e) {}
    var real = all.filter(function (r) { return r && !r.sample; });
    return { rows: real.length ? real : all, sample: !real.length && all.length > 0 };
  }
  function localJson(k, f) {
    try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? f : v; }
    catch (e) { return f; }
  }
  function audit(action, detail) {
    var log = localJson("bms17_audit", []);
    log.unshift({ at: new Date().toISOString(), action: action, detail: detail,
                  page: location.pathname.split("/").pop() });
    try { localStorage.setItem("bms17_audit", JSON.stringify(log.slice(0, 1000))); } catch (e) {}
  }
  function kv(label, value) {
    return '<div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;' +
      'border-bottom:1px solid var(--bms-card,#e6efe9)"><span>' + label +
      "</span><b>" + value + "</b></div>";
  }
  function input(id, labelKey, label, value, type) {
    return '<label style="flex:1 1 140px;font-size:13px"><span data-i18n="' + labelKey +
      '">' + esc(T(labelKey, label)) + '</span><input id="' + id + '" type="' +
      (type || "number") + '" step="any" value="' + esc(value) +
      '" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;margin-top:4px"></label>';
  }
  function val(id) { var e = document.getElementById(id); return e ? e.value : ""; }
  function nval(id) { return num(val(id)); }
  function sampleTag(s) {
    return s ? ' <span class="soon">' + esc(T("bms_sample_label", "Sample data")) + "</span>" : "";
  }
  function booksData() {
    var opening = localJson("bms_depth_opening", {});
    return { invoices: rows("invoices").rows, expenses: rows("expenses").rows,
             payroll: rows("payroll").rows, journal: rows("journal").rows,
             products: rows("products").rows,
             openingCash: num(opening.cash), openingCapital: num(opening.capital) };
  }
  function size() {
    var s = null; try { s = localStorage.getItem("bms4_biz_size"); } catch (e) {}
    return SIZE_PROFILES[s] ? s : "small";
  }
  function freqLabel(f) {
    return T("bms_freq_" + f, { d: "Daily", w: "Weekly", m: "Monthly", q: "Quarterly" }[f] || f);
  }
  var PAGE_MODULE = { "hrms.html": "hrms", "payroll.html": "payroll",
    "accounting.html": "accounting", "inventory.html": "inventory",
    "pos.html": "pos", "booking.html": "booking", "support-desk.html": "support",
    "reports.html": "reports", "branches.html": "branches",
    "contacts.html": "supplier", "campaigns.html": "quotation",
    "qr-menu.html": "qr", "loyalty.html": "loyalty", "esign.html": "esign",
    "dashboard.html": "reports", "modules.html": "accounting" };

  function sizeHtml(module) {
    var s = size(), p = moduleParams(module, s);
    var btns = ["small", "medium", "large"].map(function (k) {
      return '<button type="button" class="tab' + (k === s ? " on" : "") +
        '" data-t5size="' + k + '">' +
        esc(T("bms_size_" + k, k)) + "</button>";
    }).join(" ");
    return '<p class="meta">' + esc(T("bms_size_note",
      "Controls change with your business size. Limits are your settings — change them anytime; they are not prices.")) +
      "</p><p>" + btns + "</p>" +
      kv(esc(T("bms_employees", "Employees")) + " · " + esc(T("bms_branches", "Branches")),
         p.profile.employees + " · " + p.profile.branches) +
      (p.approvalLimit ? kv(esc(T("bms_approval_above", "Approval needed above")),
         M(p.approvalLimit)) : "") +
      kv(esc(T("bms_review_cycle", "Review cycle")), esc(freqLabel(p.reviewFreq))) +
      kv(esc(T("bms_close_books", "Close books")), esc(freqLabel(
         p.profile.closeFreq === "weekly" ? "w" : "m")));
  }

  function extraHtml(page) {
    if (page === "accounting.html" || page === "reports.html") {
      var d = booksData(), cf = cashFlow(d), rec = "";
      if (window.BMSDepth) {
        var ledger = window.BMSDepth.buildLedger(d);
        var cashBank = r2(((ledger.accounts.Cash || {}).balance || 0) +
                          ((ledger.accounts.Bank || {}).balance || 0));
        rec = kv(esc(T("bms_balanced", "Balanced")) + " · Cash+Bank",
                 M(cf.closing) + " = " + M(cashBank) +
                 (Math.abs(cf.closing - cashBank) < 0.01 ? " ✓" : " ⚠️"));
      }
      return "<h4>" + esc(T("bms_cash_flow", "Cash flow")) + "</h4>" +
        kv(esc(T("bms_operating", "Operating")), M(cf.operating)) +
        kv(esc(T("bms_investing", "Investing")), M(cf.investing)) +
        kv(esc(T("bms_financing", "Financing")), M(cf.financing)) +
        kv(esc(T("bms_opening_cash", "Opening cash / bank")), M(cf.opening)) +
        kv("<b>" + esc(T("bms_closing_cash", "Closing cash / bank")) + "</b>", M(cf.closing)) +
        rec +
        '<p><button type="button" class="mainbtn" id="t5Pack">' +
        esc(T("bms_accountant_pack", "Accountant pack (CSV)")) + "</button></p>";
    }
    if (page === "contacts.html") {
      return "<h4>" + esc(T("bms_three_way", "Purchase 3-way match (order / received / bill)")) + "</h4>" +
        '<div class="addrow">' +
        input("t5Ord", "bms_po_qty", "Ordered qty", 100) +
        input("t5Rec", "bms_grn_qty", "Received qty", 95) +
        input("t5Bill", "bms_bill_qty", "Billed qty", 100) +
        input("t5Price", "bms_unit_price", "Unit price", 1000) +
        input("t5Wht", "bms_wht", "Withholding tax %", 0) +
        '</div><div id="t5Out"></div>';
    }
    if (page === "campaigns.html") {
      var q = quoteCheck(localJson("bms18_quotes", []), today(), 15);
      return "<h4>" + esc(T("bms_quote_check", "Quotation check")) + "</h4>" +
        kv(esc(T("bms_open", "Open")) + " · " + q.open, M(q.openValue)) +
        kv(esc(T("bms_completed", "Completed")) + " · " + q.converted, M(q.convertedValue)) +
        kv(esc(T("bms_expired", "Expired")), String(q.expired)) +
        kv(esc(T("bms_conversion", "Conversion rate")), q.conversionPct + "%") +
        '<div class="addrow">' +
        input("t5QPrice", "bms_sale_price", "Sale price", 10000) +
        input("t5QCost", "bms_cost_price", "Cost price", 7000) +
        '</div><div id="t5Out"></div>';
    }
    if (page === "hrms.html" || page === "payroll.html") {
      return "<h4>" + esc(T("bms_final_settlement", "Final settlement (gratuity + leave)")) + "</h4>" +
        '<p class="meta">' + esc(T("bms_gratuity_note",
          "Gratuity shape is your setting — confirm the current law for your province.")) + "</p>" +
        '<div class="addrow">' +
        input("t5Years", "bms_years_service", "Years of service", 5) +
        input("t5LastSal", "bms_salary", "Monthly salary", 100000) +
        input("t5LeaveDays", "bms_leave_balance", "Leave balance", 12) +
        input("t5Advance", "bms_advance", "Advance / loan", 0) +
        '</div><div id="t5Out"></div>';
    }
    if (page === "inventory.html") {
      var pr = rows("products");
      var risk = expiryRisk(pr.rows, today());
      return "<h4>" + esc(T("bms_expiry_risk", "Expiry value at risk (90 days)")) +
        sampleTag(pr.sample) + "</h4>" +
        kv(esc(T("bms_expired", "Expired")), M(risk.expired)) +
        kv("0–30 / 31–60 / 61–90", M(risk.d30) + " / " + M(risk.d60) + " / " + M(risk.d90)) +
        kv("<b>" + esc(T("bms_total", "Total")) + "</b>", M(risk.total90));
    }
    if (page === "pos.html") {
      return "<h4>" + esc(T("bms_split_payment", "Split payment")) + "</h4>" +
        '<div class="addrow">' +
        input("t5Total", "bms_total", "Total", 22420) +
        input("t5Cash", "bms_cash", "Cash", 15000) +
        input("t5Card", "bms_card", "Card", 7420) +
        input("t5Credit", "bms_credit", "Credit", 0) +
        '</div><div id="t5Out"></div>';
    }
    if (page === "booking.html") {
      return "<h4>" + esc(T("bms_deposit", "Advance / deposit")) + "</h4>" +
        '<div class="addrow">' +
        input("t5BPrice", "bms_sale_price", "Sale price", 5000) +
        input("t5DepPct", "bms_deposit_pct", "Deposit %", 20) +
        input("t5NoShowPct", "bms_no_show_fee", "No-show fee %", 10) +
        '</div><div id="t5Out"></div>';
    }
    if (page === "support-desk.html") {
      var tk = rows("tickets"), q2 = supportQuality(tk.rows);
      return "<h4>" + esc(T("bms_support_quality", "Support quality")) + sampleTag(tk.sample) + "</h4>" +
        kv(esc(T("bms_resolved", "Resolved")), String(q2.resolved) + " / " + q2.total) +
        kv(esc(T("bms_reopen_rate", "Reopened tickets")), q2.reopened + " · " + q2.reopenRatePct + "%") +
        kv("CSAT", q2.csatCount ? q2.csatAvg + " / 5" : "—");
    }
    if (page === "branches.html") {
      return "<h4>" + esc(T("bms_branch_pl", "Branch profit check")) + "</h4>" +
        '<div class="addrow">' +
        input("t5BrSales", "bms_sales_invoices", "Sales & Invoices", 1000000) +
        input("t5BrExp", "bms_expenses", "Expenses", 700000) +
        input("t5Ho", "bms_head_office_cost", "Head-office cost to share", 100000) +
        '</div><div id="t5Out"></div>';
    }
    if (page === "loyalty.html") {
      var cust = localJson("bms_loyalty", []);
      return "<h4>" + esc(T("bms_loyalty_liability", "Points liability")) + "</h4>" +
        '<div class="addrow">' +
        input("t5PointVal", "bms_point_value", "Value of 1 point", 1) +
        input("t5Redeem", "bms_redeem_rate", "Redemption rate %", 70) +
        '</div><div id="t5Out" data-customers="' + cust.length + '"></div>';
    }
    if (page === "qr-menu.html") {
      return "<h4>" + esc(T("bms_menu_engineering", "Menu margin check")) + "</h4>" +
        '<div class="addrow">' +
        input("t5MenuPrice", "bms_sale_price", "Sale price", 1180) +
        input("t5MenuCost", "bms_cost_price", "Cost price", 600) +
        input("t5MenuTax", "bms_tax_rate", "Tax %", 18) +
        '</div><div id="t5Out"></div>';
    }
    if (page === "esign.html") {
      var docs = localJson("bl_esign", localJson("bms_esign", []));
      var chk = esignCheck(Array.isArray(docs) ? docs : [], today());
      return "<h4>" + esc(T("bms_esign_check", "Signature register check")) + "</h4>" +
        kv(esc(T("bms_completed", "Completed")), chk.signed + " / " + chk.total +
           " · " + chk.completionPct + "%") +
        kv(esc(T("bms_pending", "Pending")), String(chk.pending)) +
        kv(esc(T("bms_expiring", "Expiring in 30 days")), String(chk.expiring30)) +
        kv(esc(T("bms_expired", "Expired")), String(chk.expired));
    }
    if (page === "dashboard.html" || page === "modules.html") {
      var d2 = booksData(), inv = d2.invoices;
      var billed = inv.reduce(function (a, r) { return a + num(r.total); }, 0);
      var collected = inv.reduce(function (a, r) { return a + num(r.paid_amount); }, 0);
      var overdue = inv.filter(function (r) {
        return num(r.total) - num(r.paid_amount) > 0 && r.due_date && r.due_date < today();
      }).reduce(function (a, r) { return a + num(r.total) - num(r.paid_amount); }, 0);
      var items = d2.products.filter(function (p) { return !p.is_service; });
      var low = items.filter(function (p) { return num(p.stock_qty) <= num(p.reorder_level); });
      var margin = 0;
      if (window.BMSDepth) margin = window.BMSDepth.profitLoss(d2, window.BMSDepth.buildLedger(d2)).netMargin;
      var hs = healthScore({ netMargin: margin, collectionPct: pct(collected, billed),
        lowStockPct: pct(low.length, items.length), overduePct: pct(overdue, billed),
        ticketBreachPct: 0 });
      var log = localJson("bms17_audit", []).slice(0, 5);
      return "<h4>" + esc(T("bms_health_score", "Business health score")) + "</h4>" +
        kv("<b>" + hs.score + " / 100</b>", esc(T("bms_net_profit", "Net profit")) +
           " " + margin + "% · " + esc(T("bms_to_receive", "Money to receive")) + " " + M(overdue)) +
        "<h4>" + esc(T("bms_backup", "Backup / restore (this device)")) + "</h4>" +
        '<p><button type="button" class="mainbtn" id="t5Backup">' +
        esc(T("bms_export_backup", "Download backup")) + '</button> ' +
        '<label class="tab" style="display:inline-block;cursor:pointer">' +
        esc(T("bms_import_backup", "Restore backup")) +
        '<input type="file" id="t5Restore" accept=".json,application/json" style="display:none"></label></p>' +
        '<p class="meta" id="t5BackupMsg"></p>' +
        "<h4>" + esc(T("bms_audit_trail", "Audit trail (this device)")) + "</h4>" +
        (log.length ? log.map(function (l) {
            return kv(esc(String(l.at || "").slice(0, 16).replace("T", " ")),
                      esc(l.action || "") + " · " + esc(l.detail || ""));
          }).join("") : '<p class="meta">—</p>') +
        '<p class="meta">' + esc(T("bms_server_roles", "Server role enforcement")) +
        ' · <span class="soon">' + esc(T("bms_coming_soon", "Coming Soon")) + "</span></p>";
    }
    return "";
  }

  function wire(page, sec) {
    sec.querySelectorAll("[data-t5size]").forEach(function (b) {
      b.onclick = function () {
        try { localStorage.setItem("bms4_biz_size", b.getAttribute("data-t5size")); } catch (e) {}
        audit("Business size", b.getAttribute("data-t5size"));
        location.reload();
      };
    });
    function live(fn) {
      var out = sec.querySelector("#t5Out"); if (!out) return;
      function run() { out.innerHTML = fn(); }
      sec.querySelectorAll("input").forEach(function (i) {
        if (i.type !== "file") i.addEventListener("input", run);
      });
      run();
    }
    if (page === "contacts.html") live(function () {
      var r = threeWayMatch({ orderedQty: nval("t5Ord"), receivedQty: nval("t5Rec"),
        billedQty: nval("t5Bill"), unitPrice: nval("t5Price"), whtRate: nval("t5Wht") });
      return kv(esc(T("bms_matched", "Matched")), r.matched ? "✓" : "⚠️") +
        kv(esc(T("bms_pay_supplier", "Safe to pay supplier")), M(r.safeToPayNow)) +
        kv(esc(T("bms_wht", "Withholding tax %")), M(r.wht)) +
        kv(esc(T("bms_variance", "Variance")), M(r.overBilled * nval("t5Price")));
    });
    if (page === "campaigns.html") live(function () {
      var r = marginCheck(nval("t5QPrice"), nval("t5QCost"));
      return kv(esc(T("bms_margin", "Margin")), M(r.margin) + " · " + r.marginPct + "%");
    });
    if (page === "hrms.html" || page === "payroll.html") live(function () {
      var r = finalSettlement({ years: nval("t5Years"), lastSalary: nval("t5LastSal"),
        leaveDays: nval("t5LeaveDays"), advance: nval("t5Advance") });
      return kv(esc(T("bms_gratuity", "Gratuity")), M(r.gratuity)) +
        kv(esc(T("bms_leave_liability", "Leave encashment liability")), M(r.leaveEncashment)) +
        kv("<b>" + esc(T("bms_net_pay", "Net pay")) + "</b>", M(r.net));
    });
    if (page === "pos.html") live(function () {
      var r = splitPayment(nval("t5Total"), nval("t5Cash"), nval("t5Card"), nval("t5Credit"));
      return kv(esc(T("bms_change_due", "Change to return")), M(r.change)) +
        kv(esc(T("bms_still_due", "Still to pay")), M(r.stillDue));
    });
    if (page === "booking.html") live(function () {
      var r = bookingDeposit(nval("t5BPrice"), nval("t5DepPct"), nval("t5NoShowPct"));
      return kv(esc(T("bms_deposit", "Advance / deposit")), M(r.deposit)) +
        kv(esc(T("bms_balance", "Balance")), M(r.balanceOnDay)) +
        kv(esc(T("bms_no_show_fee", "No-show fee %")), M(r.noShowFee));
    });
    if (page === "branches.html") live(function () {
      var r = branchPL([{ name: "Branch", sales: nval("t5BrSales"),
        expenses: nval("t5BrExp") }], nval("t5Ho"));
      var b = r.branches[0] || {};
      return kv(esc(T("bms_net_profit", "Net profit")), M(b.profit) + " · " + b.marginPct + "%") +
        kv(esc(T("bms_head_office_cost", "Head-office cost to share")), M(b.headOfficeShare)) +
        kv("<b>" + esc(T("bms_balance", "Balance")) + "</b>", M(b.netAfterHO));
    });
    if (page === "loyalty.html") live(function () {
      var r = loyaltyLiability(localJson("bms_loyalty", []),
        nval("t5PointVal"), nval("t5Redeem"));
      return kv(esc(T("bms_points", "Points")), String(r.points)) +
        kv(esc(T("bms_loyalty_liability", "Points liability")), M(r.expectedLiability) +
           " / " + M(r.grossLiability));
    });
    if (page === "qr-menu.html") live(function () {
      var m = marginCheck(nval("t5MenuPrice"), nval("t5MenuCost"));
      var split = taxInclusiveSplit(nval("t5MenuPrice"), nval("t5MenuTax"));
      return kv(esc(T("bms_margin", "Margin")), M(m.margin) + " · " + m.marginPct + "%") +
        kv(esc(T("bms_subtotal", "Subtotal")) + " / " + esc(T("bms_tax", "Tax")),
           M(split.net) + " / " + M(split.tax));
    });
    var pack = sec.querySelector("#t5Pack");
    if (pack) pack.onclick = function () {
      var d = booksData(), lines = ["Branleash BMS accountant pack," + today()];
      if (window.BMSDepth) {
        var ledger = window.BMSDepth.buildLedger(d), tb = window.BMSDepth.trialBalance(ledger),
            pl = window.BMSDepth.profitLoss(d, ledger), bs = window.BMSDepth.balanceSheet(ledger, pl);
        lines.push("Trial balance,Debit,Credit");
        tb.rows.forEach(function (r) {
          lines.push([r.name, r.debit, r.credit].join(","));
        });
        lines.push("Total," + tb.totalDebit + "," + tb.totalCredit);
        lines.push("Profit and loss,Sales," + pl.sales + ",COGS," + pl.cogs +
          ",Gross," + pl.grossProfit + ",Expenses," + pl.expenses +
          ",Payroll," + pl.salary + ",Net," + pl.netProfit);
        lines.push("Balance sheet,Assets," + bs.assets + ",Liabilities," +
          bs.liabilities + ",Equity," + bs.equity + ",Retained," + bs.retainedProfit);
      }
      var cf = cashFlow(d);
      lines.push("Cash flow,Operating," + cf.operating + ",Investing," + cf.investing +
        ",Financing," + cf.financing + ",Opening," + cf.opening + ",Closing," + cf.closing);
      download("bms-accountant-pack.csv", lines.join("\n"), "text/csv");
      audit("Accountant pack", "CSV");
    };
    var backup = sec.querySelector("#t5Backup");
    if (backup) backup.onclick = function () {
      var data = {};
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && /^(bms|lm_|lang)/.test(k)) data[k] = localStorage.getItem(k);
      }
      download("bms-backup-" + today() + ".json", JSON.stringify(
        { app: "branleash-bms-backup", version: 32, at: new Date().toISOString(),
          data: data }, null, 2), "application/json");
      audit("Backup downloaded", Object.keys(data).length + " keys");
    };
    var restore = sec.querySelector("#t5Restore");
    if (restore) restore.onchange = function () {
      var f = restore.files && restore.files[0]; if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var msg = sec.querySelector("#t5BackupMsg");
        try {
          var parsed = JSON.parse(String(reader.result || ""));
          if (!parsed || parsed.app !== "branleash-bms-backup" || !parsed.data)
            throw new Error("bad backup");
          if (!confirm(T("bms_restore_confirm",
              "Restore this backup on this device? Current device data will be replaced.")))
            return;
          Object.keys(parsed.data).forEach(function (k) {
            if (/^(bms|lm_|lang)/.test(k)) localStorage.setItem(k, parsed.data[k]);
          });
          audit("Backup restored", f.name);
          location.reload();
        } catch (e) { if (msg) msg.textContent = "⚠️ " + f.name; }
      };
      reader.readAsText(f);
    };
  }
  function download(name, text, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  }

  function init() {
    var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    var module = PAGE_MODULE[page];
    if (!module || document.getElementById("bms-top5")) return;
    var sec = document.createElement("section");
    sec.className = "panel"; sec.id = "bms-top5";
    sec.innerHTML = "<h3>" + esc(T("bms_top5_title", "Top-5 professional controls")) +
      " · " + esc(T("bms_biz_size", "Business size")) + "</h3>" +
      sizeHtml(module) + extraHtml(page);
    var main = document.querySelector(".main,main,.wrap") || document.body;
    var depth = document.getElementById("bms-depth");
    if (depth && depth.parentNode) depth.parentNode.insertBefore(sec, depth.nextSibling);
    else main.appendChild(sec);
    wire(page, sec);
    if (window.BMS && BMS.applyLang) BMS.applyLang();
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof window !== "undefined" ? window : this);
