/* BMS depth engine v31 — real double-entry and module checks in the browser.
   Every invoice, expense, approved payroll run and manual journal is turned
   into balanced debit/credit lines; trial balance, profit & loss and balance
   sheet are calculated from those lines, never typed by hand. Sample rows are
   used only when no real rows exist and are labelled as sample. FBR, bank
   feeds and hardware stay Coming Soon: this file only checks the invoice
   shape and reconciles a pasted bank statement, it submits nothing. */
(function (root) {
  "use strict";
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function r2(v) { return Math.round((num(v) + Number.EPSILON) * 100) / 100; }
  function pct(part, whole) { return whole ? r2(part / whole * 100) : 0; }

  /* ---------- accounting core ---------- */
  var ACCOUNT_TYPES = {
    "Cash": "asset", "Bank": "asset", "Receivables": "asset", "Inventory": "asset",
    "Sales tax payable": "liability", "Salary payable": "liability",
    "Deductions payable": "liability", "Payables": "liability",
    "Owner capital": "equity", "Opening balances": "equity",
    "Sales": "income", "Cost of sales": "expense", "Salary expense": "expense"
  };
  function accountType(name) {
    if (ACCOUNT_TYPES[name]) return ACCOUNT_TYPES[name];
    var s = String(name || "").toLowerCase();
    if (/cash|bank|receivable|inventory|stock|asset|equipment|vehicle|deposit/.test(s)) return "asset";
    if (/payable|loan|tax due|liabilit|creditor/.test(s)) return "liability";
    if (/capital|equity|drawing|opening/.test(s)) return "equity";
    if (/sales|income|revenue|service charge/.test(s)) return "income";
    return "expense";
  }
  function line(account, debit, credit) {
    return { account: account, debit: r2(debit), credit: r2(credit) };
  }
  function cleanLines(lines) {
    return lines.filter(function (l) { return l.debit > 0 || l.credit > 0; });
  }
  function validateJournal(lines) {
    var d = 0, c = 0, bad = 0;
    (lines || []).forEach(function (l) {
      d += num(l.debit); c += num(l.credit);
      if (!l.account || num(l.debit) < 0 || num(l.credit) < 0 ||
          (num(l.debit) > 0 && num(l.credit) > 0)) bad++;
    });
    return { debit: r2(d), credit: r2(c), difference: r2(d - c),
             balanced: Math.abs(d - c) < 0.005 && d > 0 && bad === 0, badLines: bad };
  }
  function invoiceNet(inv) {
    if (inv.subtotal !== undefined && inv.subtotal !== null && inv.subtotal !== "")
      return r2(Math.max(0, num(inv.subtotal) - num(inv.discount)));
    return r2(Math.max(0, num(inv.total) - num(inv.tax)));
  }
  function journalForInvoice(inv) {
    var total = r2(inv.total), paid = Math.min(Math.max(0, num(inv.paid_amount)), total);
    var net = invoiceNet(inv), tax = r2(inv.tax);
    var cashAccount = /bank|card|transfer/i.test(inv.payment_method || "") ? "Bank" : "Cash";
    var lines = cleanLines([
      line(cashAccount, paid, 0),
      line("Receivables", r2(total - paid), 0),
      line("Sales", 0, net),
      line("Sales tax payable", 0, tax)
    ]);
    var v = validateJournal(lines);
    return { source: "invoice", ref: inv.invoice_no || "", date: inv.sale_date || "",
             lines: lines, balanced: v.balanced, difference: v.difference };
  }
  function journalForExpense(exp) {
    var amt = r2(exp.amount);
    var from = String(exp.paid_from || "cash").toLowerCase();
    var creditAccount = /bank|card|transfer/.test(from) ? "Bank"
      : (/credit|payable|udhaar/.test(from) ? "Payables" : "Cash");
    var lines = cleanLines([
      line(exp.category || "Expenses", amt, 0), line(creditAccount, 0, amt)]);
    return { source: "expense", ref: exp.description || exp.category || "",
             date: exp.expense_date || "", lines: lines,
             balanced: validateJournal(lines).balanced, difference: 0 };
  }
  function payrollCost(row) {
    /* gross_pay in older rows excluded bonus; net + deductions is the true cost */
    var byGross = num(row.gross_pay) + (row.gross_includes_bonus ? 0 : num(row.bonus));
    var byNet = num(row.net_pay) + num(row.deductions);
    return r2(Math.max(byGross, byNet));
  }
  function journalForPayroll(row) {
    var cost = payrollCost(row), net = r2(row.net_pay);
    var deductions = r2(Math.max(0, cost - net));
    var paid = /paid/i.test(row.status || "");
    var lines = cleanLines([
      line("Salary expense", cost, 0),
      line(paid ? "Bank" : "Salary payable", 0, net),
      line("Deductions payable", 0, deductions)]);
    return { source: "payroll", ref: (row.member_name || "") + " " + (row.month || ""),
             date: (row.month || "") + "-01", lines: lines,
             balanced: validateJournal(lines).balanced, difference: 0 };
  }
  function journalForManual(row) {
    var amt = r2(row.amount);
    var lines = cleanLines([line(row.debit_account, amt, 0), line(row.credit_account, 0, amt)]);
    return { source: "journal", ref: row.narration || "", date: row.entry_date || "",
             lines: lines, balanced: validateJournal(lines).balanced &&
             row.debit_account !== row.credit_account, difference: 0 };
  }
  function costOfSales(invoices, products) {
    var byName = {};
    (products || []).forEach(function (p) { byName[String(p.name || "").toLowerCase()] = p; });
    var cogs = 0, matched = 0, unmatched = 0;
    (invoices || []).forEach(function (inv) {
      var items = [];
      try { items = JSON.parse(inv.items_json || "[]"); } catch (e) { items = []; }
      items.forEach(function (it) {
        var p = byName[String(it.name || "").toLowerCase()];
        var cost = it.cost !== undefined ? num(it.cost) : (p ? num(p.cost_price) : null);
        if (cost === null || (p && p.is_service)) { if (!p || !p.is_service) unmatched++; return; }
        cogs += cost * num(it.qty); matched++;
      });
    });
    return { cogs: r2(cogs), matchedLines: matched, unmatchedLines: unmatched };
  }
  function buildLedger(data) {
    data = data || {};
    var invoices = data.invoices || [], expenses = data.expenses || [],
        payroll = (data.payroll || []).filter(function (r) {
          return /approved|paid/i.test(r.status || ""); }),
        manual = data.journal || [], products = data.products || [];
    var entries = [];
    invoices.forEach(function (r) { entries.push(journalForInvoice(r)); });
    expenses.forEach(function (r) { entries.push(journalForExpense(r)); });
    payroll.forEach(function (r) { entries.push(journalForPayroll(r)); });
    manual.forEach(function (r) { entries.push(journalForManual(r)); });
    var cs = costOfSales(invoices, products);
    var stockValue = r2(products.filter(function (p) { return !p.is_service; })
      .reduce(function (a, p) { return a + num(p.cost_price) * num(p.stock_qty); }, 0));
    if (cs.cogs > 0) entries.push({ source: "cogs", ref: "Cost of sales", date: "",
      lines: [line("Cost of sales", cs.cogs, 0), line("Inventory", 0, cs.cogs)],
      balanced: true, difference: 0 });
    if (stockValue + cs.cogs > 0) entries.push({ source: "opening", ref: "Opening stock",
      date: "", lines: [line("Inventory", r2(stockValue + cs.cogs), 0),
      line("Opening balances", 0, r2(stockValue + cs.cogs))], balanced: true, difference: 0 });
    var openingCash = r2(data.openingCash), openingCapital = r2(data.openingCapital);
    if (openingCash > 0 || openingCapital > 0) {
      var oc = Math.max(openingCash, openingCapital);
      entries.push({ source: "opening", ref: "Opening cash / capital", date: "",
        lines: cleanLines([line("Cash", openingCash, 0),
          line("Opening balances", Math.max(0, openingCapital - openingCash), 0),
          line("Owner capital", 0, oc)]), balanced: true, difference: 0 });
    }
    var accounts = {};
    entries.forEach(function (e) {
      e.lines.forEach(function (l) {
        var a = accounts[l.account] || (accounts[l.account] =
          { name: l.account, type: accountType(l.account), debit: 0, credit: 0 });
        a.debit = r2(a.debit + l.debit); a.credit = r2(a.credit + l.credit);
      });
    });
    Object.keys(accounts).forEach(function (k) {
      var a = accounts[k]; a.balance = r2(a.debit - a.credit);
    });
    return { entries: entries, accounts: accounts, cogs: cs, stockValue: stockValue,
             unbalanced: entries.filter(function (e) { return !e.balanced; }) };
  }
  function trialBalance(ledger) {
    var rows = Object.keys(ledger.accounts).sort().map(function (k) {
      var a = ledger.accounts[k];
      return { name: a.name, type: a.type,
               debit: a.balance > 0 ? a.balance : 0,
               credit: a.balance < 0 ? r2(-a.balance) : 0 };
    });
    var td = r2(rows.reduce(function (a, r) { return a + r.debit; }, 0));
    var tc = r2(rows.reduce(function (a, r) { return a + r.credit; }, 0));
    return { rows: rows, totalDebit: td, totalCredit: tc,
             balanced: Math.abs(td - tc) < 0.005 };
  }
  function profitLoss(data, ledger) {
    /* Ledger-based: manual journals count too, sales tax never counts as income,
       payroll counts at full cost (gross + bonus), not only net pay. */
    var sales = 0, expenses = 0, salary = 0, otherIncome = 0;
    Object.keys(ledger.accounts).forEach(function (k) {
      var a = ledger.accounts[k];
      if (a.name === "Sales") sales += -a.balance;
      else if (a.type === "income") otherIncome += -a.balance;
      else if (a.name === "Salary expense") salary += a.balance;
      else if (a.type === "expense" && a.name !== "Cost of sales") expenses += a.balance;
    });
    sales = r2(sales); expenses = r2(expenses); salary = r2(salary);
    otherIncome = r2(otherIncome);
    var cogs = ledger.cogs.cogs;
    var gross = r2(sales - cogs);
    var net = r2(gross - expenses - salary + otherIncome);
    return { sales: sales, cogs: cogs, grossProfit: gross,
             grossMargin: pct(gross, sales), expenses: expenses, salary: salary,
             otherNet: otherIncome, netProfit: net, netMargin: pct(net, sales),
             taxCollected: r2((data.invoices || []).reduce(function (a, r) {
               return a + num(r.tax); }, 0)) };
  }
  function balanceSheet(ledger, pl) {
    var assets = 0, liabilities = 0, equity = 0, detail = { asset: [], liability: [], equity: [] };
    Object.keys(ledger.accounts).forEach(function (k) {
      var a = ledger.accounts[k];
      if (a.type === "asset") { assets += a.balance; detail.asset.push(a); }
      if (a.type === "liability") { liabilities += -a.balance; detail.liability.push(a); }
      if (a.type === "equity") { equity += -a.balance; detail.equity.push(a); }
    });
    assets = r2(assets); liabilities = r2(liabilities); equity = r2(equity);
    var right = r2(liabilities + equity + pl.netProfit);
    return { assets: assets, liabilities: liabilities, equity: equity,
             retainedProfit: pl.netProfit, liabilitiesEquityProfit: right,
             balanced: Math.abs(assets - right) < 0.01,
             difference: r2(assets - right), detail: detail };
  }
  function ageBuckets(rows, today, dateOf, amountOf) {
    var out = { current: 0, d31_60: 0, d61_90: 0, over90: 0, total: 0, count: 0 };
    var t = new Date(today + "T00:00:00").getTime();
    (rows || []).forEach(function (r) {
      var amt = r2(amountOf(r)); if (amt <= 0) return;
      var d = new Date((dateOf(r) || today) + "T00:00:00").getTime();
      var days = isFinite(d) ? Math.floor((t - d) / 86400000) : 0;
      if (days <= 30) out.current += amt;
      else if (days <= 60) out.d31_60 += amt;
      else if (days <= 90) out.d61_90 += amt;
      else out.over90 += amt;
      out.total += amt; out.count++;
    });
    Object.keys(out).forEach(function (k) { if (k !== "count") out[k] = r2(out[k]); });
    return out;
  }
  function agedReceivables(invoices, today) {
    return ageBuckets(invoices, today,
      function (r) { return r.due_date || r.sale_date; },
      function (r) { return num(r.total) - num(r.paid_amount); });
  }
  function agedPayables(purchases, today) {
    return ageBuckets(purchases, today,
      function (r) { return r.due_date || r.purchase_date; },
      function (r) { return num(r.total) - num(r.paid_amount); });
  }
  function reconcileBank(statement, book) {
    /* statement: [{date, description, amount}] signed; book: same shape.
       Greedy unique match on exact amount within 3 days. */
    var used = {}, matched = [], unmatchedStatement = [];
    (statement || []).forEach(function (s) {
      var best = -1, bestDiff = 99;
      (book || []).forEach(function (b, i) {
        if (used[i] || Math.abs(num(b.amount) - num(s.amount)) > 0.005) return;
        var dd = Math.abs((new Date(b.date) - new Date(s.date)) / 86400000);
        if (isFinite(dd) && dd <= 3 && dd < bestDiff) { best = i; bestDiff = dd; }
      });
      if (best >= 0) { used[best] = 1; matched.push({ statement: s, book: book[best] }); }
      else unmatchedStatement.push(s);
    });
    var unmatchedBook = (book || []).filter(function (b, i) { return !used[i]; });
    function sum(rows, f) { return r2(rows.reduce(function (a, r) { return a + f(r); }, 0)); }
    return { matched: matched, unmatchedStatement: unmatchedStatement,
             unmatchedBook: unmatchedBook,
             statementTotal: sum(statement || [], function (r) { return num(r.amount); }),
             bookTotal: sum(book || [], function (r) { return num(r.amount); }),
             matchedTotal: sum(matched, function (m) { return num(m.statement.amount); }) };
  }
  function parseStatement(text) {
    return String(text || "").split(/\r?\n/).map(function (l) { return l.trim(); })
      .filter(Boolean).map(function (l) {
        var parts = l.split(/[,\t;]/).map(function (p) { return p.trim(); });
        var amount = num(String(parts[parts.length - 1]).replace(/[^0-9.\-]/g, ""));
        return { date: parts[0], description: parts.slice(1, -1).join(" "),
                 amount: amount };
      }).filter(function (r) { return r.amount !== 0; });
  }

  /* ---------- FBR invoice shape (check only, nothing is submitted) ---------- */
  function fbrCheck(inv, seller, buyer) {
    seller = seller || {}; buyer = buyer || {};
    var net = invoiceNet(inv), tax = r2(inv.tax), total = r2(inv.total);
    var rate = num(buyer.taxRate);
    var expectedTax = rate > 0 ? r2(net * rate / 100) : tax;
    var checks = [
      { key: "seller_ntn", ok: /^\d{7}-?\d$/.test(String(seller.ntn || "").replace(/\s/g, "")) },
      { key: "seller_strn", ok: /^\d{13}$/.test(String(seller.strn || "").replace(/[\s-]/g, "")) },
      { key: "buyer_id", ok: buyer.type === "unregistered" ||
          /^\d{7}-?\d$|^\d{13}$/.test(String(buyer.id || "").replace(/[\s-]/g, "")) },
      { key: "hs_code", ok: /^\d{4}\.\d{4}$|^\d{8}$/.test(String(buyer.hsCode || "").trim()) },
      { key: "invoice_no", ok: !!inv.invoice_no },
      { key: "date", ok: /^\d{4}-\d{2}-\d{2}$/.test(inv.sale_date || "") },
      { key: "tax_math", ok: Math.abs(expectedTax - tax) <= 1 },
      { key: "total_math", ok: Math.abs(r2(net + tax) - total) <= 1 }
    ];
    var payload = {
      invoiceType: "Sale Invoice", invoiceDate: inv.sale_date || "",
      sellerNTNCNIC: seller.ntn || "", sellerBusinessName: seller.name || "",
      sellerProvince: seller.province || "", sellerAddress: seller.address || "",
      buyerNTNCNIC: buyer.id || "", buyerBusinessName: inv.customer_name || "",
      buyerRegistrationType: buyer.type === "registered" ? "Registered" : "Unregistered",
      invoiceRefNo: inv.invoice_no || "",
      items: [{ hsCode: buyer.hsCode || "", productDescription: buyer.description || "Goods / services",
        rate: rate ? rate + "%" : "", uoM: buyer.uom || "Numbers, pieces, units",
        quantity: 1, totalValues: total, valueSalesExcludingST: net,
        fixedNotifiedValueOrRetailPrice: 0, salesTaxApplicable: tax,
        salesTaxWithheldAtSource: 0, extraTax: "", furtherTax: 0,
        sroScheduleNo: "", fedPayable: 0, discount: r2(inv.discount),
        saleType: "Goods at standard rate (default)", sroItemSerialNo: "" }]
    };
    return { checks: checks, ready: checks.every(function (c) { return c.ok; }),
             net: net, tax: tax, total: total, expectedTax: expectedTax, payload: payload };
  }

  /* ---------- payroll gross-to-net (Pakistan, settings editable) ---------- */
  var PK_SLABS = [ /* annual salaried slabs, editable in the panel */
    { upTo: 600000, rate: 0 }, { upTo: 1200000, rate: 1 },
    { upTo: 2200000, rate: 11 }, { upTo: 3200000, rate: 23 },
    { upTo: 4100000, rate: 30 }, { upTo: Infinity, rate: 35 }];
  function annualTax(annualIncome, slabs) {
    var tax = 0, prev = 0;
    (slabs || PK_SLABS).forEach(function (s) {
      var taxable = Math.max(0, Math.min(annualIncome, s.upTo) - prev);
      tax += taxable * num(s.rate) / 100; prev = s.upTo;
    });
    return r2(tax);
  }
  function payrollCalc(o) {
    o = o || {};
    var working = Math.max(1, num(o.workingDays) || 26);
    var present = Math.min(working, Math.max(0, num(o.presentDays)));
    var basic = r2(num(o.basic) * present / working);
    var allowances = r2(num(o.allowances) * present / working);
    var overtime = r2(num(o.overtimeHours) * num(o.overtimeRate));
    var bonus = r2(o.bonus);
    var gross = r2(basic + allowances + overtime + bonus);
    var tax = r2(annualTax(gross * 12, o.slabs) / 12);
    var minWage = num(o.minimumWage);
    var eobiEmployee = r2(minWage * num(o.eobiEmployeeRate == null ? 1 : o.eobiEmployeeRate) / 100);
    var eobiEmployer = r2(minWage * num(o.eobiEmployerRate == null ? 5 : o.eobiEmployerRate) / 100);
    var pfEmployee = r2(basic * num(o.pfRate) / 100);
    var pfEmployer = r2(basic * num(o.pfEmployerRate == null ? o.pfRate : o.pfEmployerRate) / 100);
    var advance = r2(o.advance), other = r2(o.otherDeductions);
    var deductions = r2(tax + eobiEmployee + pfEmployee + advance + other);
    var net = r2(Math.max(0, gross - deductions));
    var employerCost = r2(gross + eobiEmployer + pfEmployer);
    return { basic: basic, allowances: allowances, overtime: overtime, bonus: bonus,
             gross: gross, incomeTax: tax, eobiEmployee: eobiEmployee,
             eobiEmployer: eobiEmployer, pfEmployee: pfEmployee, pfEmployer: pfEmployer,
             advance: advance, otherDeductions: other, deductions: deductions,
             net: net, employerCost: employerCost,
             journal: { lines: cleanLines([
               line("Salary expense", employerCost, 0),
               line("Salary payable", 0, net),
               line("Income tax payable", 0, tax),
               line("EOBI payable", 0, r2(eobiEmployee + eobiEmployer)),
               line("Provident fund payable", 0, r2(pfEmployee + pfEmployer)),
               line("Advance recoverable", 0, advance),
               line("Deductions payable", 0, other)]) } };
  }

  /* ---------- inventory / POS ---------- */
  function weightedAverage(lots) {
    var qty = 0, value = 0;
    (lots || []).forEach(function (l) { qty += num(l.qty); value += num(l.qty) * num(l.cost); });
    return { qty: qty, value: r2(value), averageCost: qty ? r2(value / qty) : 0 };
  }
  function fifoValuation(lots, soldQty) {
    var remaining = num(soldQty), cogs = 0, left = [];
    (lots || []).forEach(function (l) {
      var q = num(l.qty), take = Math.min(q, Math.max(0, remaining));
      cogs += take * num(l.cost); remaining -= take;
      if (q - take > 0) left.push({ qty: q - take, cost: num(l.cost) });
    });
    var closing = weightedAverage(left);
    return { cogs: r2(cogs), closingQty: closing.qty, closingValue: closing.value,
             shortfall: r2(Math.max(0, remaining)) };
  }
  function reorderPoint(o) {
    o = o || {};
    var rop = Math.ceil(num(o.dailySales) * num(o.leadDays) + num(o.safetyStock));
    return { reorderPoint: rop, daysOfStock: num(o.dailySales) ?
               r2(num(o.stockOnHand) / num(o.dailySales)) : 0,
             orderQty: Math.max(0, Math.ceil(rop + num(o.dailySales) * num(o.coverDays || 0) -
               num(o.stockOnHand))),
             reorderNow: num(o.stockOnHand) <= rop };
  }
  function stockReconciliation(o) {
    o = o || {};
    var expected = r2(num(o.opening) + num(o.purchases) - num(o.sales) - num(o.damage));
    var variance = r2(num(o.counted) - expected);
    return { expected: expected, counted: num(o.counted), varianceQty: variance,
             varianceValue: r2(variance * num(o.unitCost)),
             variancePct: expected ? pct(Math.abs(variance), expected) : 0 };
  }
  function posDayClose(o) {
    o = o || {};
    var expectedCash = r2(num(o.openingFloat) + num(o.cashSales) -
      num(o.cashRefunds) - num(o.payouts));
    var totalSales = r2(num(o.cashSales) + num(o.cardSales) + num(o.creditSales));
    return { totalSales: totalSales, expectedCash: expectedCash,
             countedCash: r2(o.countedCash),
             variance: r2(num(o.countedCash) - expectedCash),
             receivable: r2(o.creditSales),
             cashShare: pct(num(o.cashSales), totalSales) };
  }
  function posSplitFromInvoices(invoices, date) {
    var out = { cashSales: 0, cardSales: 0, creditSales: 0, count: 0 };
    (invoices || []).filter(function (r) {
      return r.channel === "pos" && (!date || r.sale_date === date);
    }).forEach(function (r) {
      out.count++;
      if (/card|bank|transfer/i.test(r.payment_method || "")) out.cardSales += num(r.total);
      else if (/credit/i.test(r.payment_method || "")) out.creditSales += num(r.total);
      else out.cashSales += num(r.total);
    });
    Object.keys(out).forEach(function (k) { if (k !== "count") out[k] = r2(out[k]); });
    return out;
  }

  /* ---------- HRMS / booking / support / reports / branches ---------- */
  function leaveBalance(entitlement, leaveRows, memberId, year) {
    var used = 0;
    (leaveRows || []).filter(function (l) {
      return l.member_id === memberId && l.status === "approved";
    }).forEach(function (l) {
      var d = new Date((l.from_date || "") + "T00:00:00");
      var end = new Date((l.to_date || l.from_date || "") + "T00:00:00");
      while (isFinite(d) && d <= end) {
        if (!year || d.getFullYear() === year) used++;
        d.setDate(d.getDate() + 1);
      }
    });
    return { entitlement: num(entitlement), used: used,
             balance: r2(num(entitlement) - used) };
  }
  function attendanceRate(rows, memberId, month) {
    var mine = (rows || []).filter(function (a) {
      return a.member_id === memberId && (a.att_date || "").slice(0, 7) === month; });
    var present = mine.filter(function (a) {
      return a.status === "present" || a.status === "late"; }).length;
    var late = mine.filter(function (a) { return a.status === "late"; }).length;
    var absent = mine.filter(function (a) { return a.status === "absent"; }).length;
    return { marked: mine.length, present: present, late: late, absent: absent,
             rate: pct(present, mine.length) };
  }
  function bookingCheck(bookings, date, slotsPerDay, durationMin) {
    var day = (bookings || []).filter(function (b) { return b.appt_date === date; });
    var active = day.filter(function (b) { return b.status === "booked"; });
    var conflicts = [];
    active.forEach(function (a, i) {
      active.slice(i + 1).forEach(function (b) {
        if (!a.staff_name || a.staff_name !== b.staff_name) return;
        var ta = minutes(a.appt_time), tb = minutes(b.appt_time);
        if (ta !== null && tb !== null && Math.abs(ta - tb) < (durationMin || 60))
          conflicts.push({ staff: a.staff_name, a: a.customer_name, b: b.customer_name,
                           time: a.appt_time + " / " + b.appt_time });
      });
    });
    var finished = (bookings || []).filter(function (b) {
      return /completed|no_show|cancelled/.test(b.status || ""); });
    var noShows = finished.filter(function (b) { return b.status === "no_show"; }).length;
    return { bookedToday: active.length, conflicts: conflicts,
             utilisation: pct(active.length, num(slotsPerDay)),
             expectedRevenue: r2(active.reduce(function (a, b) {
               return a + num(b.price); }, 0)),
             noShowRate: pct(noShows, finished.length), finished: finished.length };
  }
  function minutes(t) {
    var m = /^(\d{1,2}):(\d{2})/.exec(t || "");
    return m ? (+m[1]) * 60 + (+m[2]) : null;
  }
  var SLA_HOURS = { urgent: 4, high: 8, normal: 24, low: 72 };
  function supportCheck(tickets, nowIso) {
    var now = nowIso ? new Date(nowIso).getTime() : Date.now();
    var open = (tickets || []).filter(function (t) {
      return t.status === "open" || t.status === "pending"; });
    var breached = open.filter(function (t) {
      var created = t.created_at ? new Date(t.created_at).getTime() : NaN;
      if (!isFinite(created)) return false;
      return (now - created) / 3600000 > (SLA_HOURS[t.priority] || 24);
    });
    var byPriority = {};
    open.forEach(function (t) {
      byPriority[t.priority || "normal"] = (byPriority[t.priority || "normal"] || 0) + 1; });
    var resolved = (tickets || []).filter(function (t) {
      return t.status === "resolved" || t.status === "closed"; }).length;
    return { open: open.length, breached: breached.length, byPriority: byPriority,
             resolved: resolved,
             resolutionRate: pct(resolved, (tickets || []).length) };
  }
  function ratios(o) {
    o = o || {};
    return { grossMargin: pct(num(o.grossProfit), num(o.sales)),
             netMargin: pct(num(o.netProfit), num(o.sales)),
             currentRatio: num(o.currentLiabilities) ?
               r2(num(o.currentAssets) / num(o.currentLiabilities)) : 0,
             debtorDays: num(o.sales) ? r2(num(o.receivables) / num(o.sales) * 365) : 0,
             stockTurnover: num(o.stockValue) ? r2(num(o.cogs) / num(o.stockValue)) : 0,
             breakEvenSales: num(o.grossMarginPct) ?
               r2(num(o.fixedCosts) / (num(o.grossMarginPct) / 100)) : 0 };
  }
  function branchStockMoves(moves) {
    var by = {};
    (moves || []).forEach(function (m) {
      var b = m.branch || "Main";
      by[b] = by[b] || { branch: b, inQty: 0, outQty: 0, moves: 0 };
      if (m.move_type === "in") by[b].inQty += num(m.qty); else by[b].outQty += num(m.qty);
      by[b].moves++;
    });
    return Object.keys(by).map(function (k) {
      by[k].net = r2(by[k].inQty - by[k].outQty); return by[k]; });
  }


  /* ---------- v31: remaining modules ---------- */
  function customerCheck(invoices, leads, deals, today) {
    var by = {}, sales = 0;
    (invoices || []).forEach(function (r) {
      var k = String(r.customer_name || "").trim().toLowerCase() || "walk-in";
      by[k] = by[k] || { name: r.customer_name || "Walk-in", invoices: 0, sales: 0, owing: 0 };
      by[k].invoices++; by[k].sales = r2(by[k].sales + num(r.total));
      by[k].owing = r2(by[k].owing + Math.max(0, num(r.total) - num(r.paid_amount)));
      sales += num(r.total);
    });
    var list = Object.keys(by).map(function (k) { return by[k]; })
      .sort(function (a, b) { return b.sales - a.sales; });
    var open = (deals || []).filter(function (d) {
      return !/won|lost|closed/i.test(d.stage || ""); });
    var won = (deals || []).filter(function (d) { return /won/i.test(d.stage || ""); });
    var due = (leads || []).concat(deals || []).filter(function (r) {
      return r.followup_date && today && r.followup_date <= today &&
        !/won|lost|closed|done/i.test(r.stage || r.status || ""); });
    return { customers: list.length,
      repeat: list.filter(function (c) { return c.invoices > 1; }).length,
      top: list[0] || null,
      avgInvoice: (invoices || []).length ? r2(sales / invoices.length) : 0,
      owing: r2(list.reduce(function (a, c) { return a + c.owing; }, 0)),
      leads: (leads || []).length, pipeline: r2(open.reduce(function (a, d) {
        return a + num(d.value); }, 0)),
      openDeals: open.length, followupsDue: due.length,
      conversion: pct(won.length, (deals || []).length) };
  }
  function supplierCheck(purchases, today) {
    var by = {}, billed = 0, paid = 0;
    (purchases || []).forEach(function (r) {
      var k = String(r.supplier_name || "").trim() || "—";
      by[k] = by[k] || { name: k, bills: 0, billed: 0, owing: 0 };
      by[k].bills++; by[k].billed = r2(by[k].billed + num(r.total));
      by[k].owing = r2(by[k].owing + Math.max(0, num(r.total) - num(r.paid_amount)));
      billed += num(r.total); paid += num(r.paid_amount);
    });
    var list = Object.keys(by).map(function (k) { return by[k]; })
      .sort(function (a, b) { return b.owing - a.owing; });
    var ap = agedPayables(purchases || [], today);
    return { suppliers: list.length, bills: (purchases || []).length,
      billed: r2(billed), paid: r2(paid), owing: ap.total,
      over90: ap.over90, paidPct: pct(paid, billed), topOwing: list[0] || null };
  }
  function teamCheck(employees, attendance, leave, payroll, today) {
    var active = (employees || []).filter(function (e) {
      return !/inactive|left|resigned/i.test(e.status || ""); });
    var dept = {};
    active.forEach(function (e) {
      var d = e.department || "—"; dept[d] = (dept[d] || 0) + 1; });
    var todayAtt = (attendance || []).filter(function (a) { return a.att_date === today; });
    var present = todayAtt.filter(function (a) { return /present|late/i.test(a.status || ""); });
    var months = {};
    (payroll || []).forEach(function (p) {
      if (p.month) months[p.month] = r2((months[p.month] || 0) + payrollCost(p)); });
    var latest = Object.keys(months).sort().pop() || "";
    return { staff: active.length, departments: dept,
      salaryBill: r2(active.reduce(function (a, e) {
        return a + num(e.monthly_salary); }, 0)),
      presentToday: present.length, markedToday: todayAtt.length,
      attendancePct: pct(present.length, todayAtt.length),
      leavePending: (leave || []).filter(function (l) {
        return /pending/i.test(l.status || ""); }).length,
      latestPayrollMonth: latest, latestPayrollCost: latest ? months[latest] : 0 };
  }
  function approvalCheck(reminders, leave, payroll) {
    var unpaid = (payroll || []).filter(function (p) { return !/paid/i.test(p.status || ""); });
    return {
      remindersPending: (reminders || []).filter(function (r) {
        return r.status === "pending"; }).length,
      remindersApproved: (reminders || []).filter(function (r) {
        return r.status === "approved"; }).length,
      remindersSent: (reminders || []).filter(function (r) {
        return r.status === "sent"; }).length,
      leavePending: (leave || []).filter(function (l) {
        return /pending/i.test(l.status || ""); }).length,
      payrollUnpaid: unpaid.length,
      payrollUnpaidAmount: r2(unpaid.reduce(function (a, p) {
        return a + num(p.net_pay); }, 0)) };
  }
  function dashboardCheck(o) {
    o = o || {};
    var attention = [];
    if (num(o.overdueReceivables) > 0) attention.push("receivables");
    if (num(o.lowStock) > 0) attention.push("low-stock");
    if (num(o.openTickets) > 0) attention.push("tickets");
    if (num(o.leavePending) > 0) attention.push("leave");
    if (num(o.netProfit) < 0) attention.push("loss");
    return { attention: attention, attentionCount: attention.length,
      netMargin: pct(num(o.netProfit), num(o.sales)),
      collectionPct: pct(num(o.collected), num(o.billed)) };
  }

  var API = { num: num, r2: r2, pct: pct, accountType: accountType,
    validateJournal: validateJournal, invoiceNet: invoiceNet,
    journalForInvoice: journalForInvoice, journalForExpense: journalForExpense,
    journalForPayroll: journalForPayroll, journalForManual: journalForManual,
    payrollCost: payrollCost, costOfSales: costOfSales, buildLedger: buildLedger,
    trialBalance: trialBalance, profitLoss: profitLoss, balanceSheet: balanceSheet,
    agedReceivables: agedReceivables, agedPayables: agedPayables,
    reconcileBank: reconcileBank, parseStatement: parseStatement, fbrCheck: fbrCheck,
    PK_SLABS: PK_SLABS, annualTax: annualTax, payrollCalc: payrollCalc,
    weightedAverage: weightedAverage, fifoValuation: fifoValuation,
    reorderPoint: reorderPoint, stockReconciliation: stockReconciliation,
    posDayClose: posDayClose, posSplitFromInvoices: posSplitFromInvoices,
    leaveBalance: leaveBalance, attendanceRate: attendanceRate,
    bookingCheck: bookingCheck, supportCheck: supportCheck, SLA_HOURS: SLA_HOURS,
    ratios: ratios, branchStockMoves: branchStockMoves,
    customerCheck: customerCheck, supplierCheck: supplierCheck,
    teamCheck: teamCheck, approvalCheck: approvalCheck,
    dashboardCheck: dashboardCheck };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.BMSDepth = API;

  /* ================= browser UI ================= */
  if (typeof window === "undefined" || !window.document || !window.BMS) return;
  var BMS = window.BMS;
  function esc(s) { return BMS.esc(s); }
  function M(n) { return BMS.money(n); }
  function T(k, f) { return BMS.t(k, f); }
  function rows(col) {
    var all = BMS.all(col) || [];
    var real = all.filter(function (r) { return !r.sample; });
    return { rows: real.length ? real : all, sample: !real.length && all.length > 0 };
  }
  function purchases() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && /_bms_purchases$/.test(k)) {
          var arr = JSON.parse(localStorage.getItem(k) || "[]");
          if (Array.isArray(arr)) out = out.concat(arr);
        }
      }
    } catch (e) {}
    var seen = {};
    return out.filter(function (r) {
      var key = (r.invoice_no || "") + "|" + (r.supplier_name || "");
      if (seen[key]) return false; seen[key] = 1; return true;
    });
  }
  function localRows(suffix) {
    var out = [], seen = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.slice(-(suffix.length + 1)) === "_" + suffix) {
          var arr = JSON.parse(localStorage.getItem(k) || "[]");
          if (Array.isArray(arr)) arr.forEach(function (r) {
            var key = String((r && r.id) || JSON.stringify(r));
            if (!seen[key]) { seen[key] = 1; out.push(r); }
          });
        }
      }
    } catch (e) {}
    return out;
  }
  function sampleTag(isSample) {
    return isSample ? ' <span class="soon">' + esc(T("bms_sample_label", "Sample data")) + "</span>" : "";
  }
  function kv(label, value) {
    return '<div style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid #e6efe9"><span>' +
      label + "</span><b>" + value + "</b></div>";
  }
  function panel(titleKey, title, bodyHtml) {
    var sec = document.createElement("section");
    sec.className = "panel"; sec.id = "bms-depth";
    sec.innerHTML = '<h3><span data-i18n="' + titleKey + '">' + esc(title) + "</span></h3>" + bodyHtml;
    var main = document.querySelector(".main,main") || document.body;
    var anchor = main.querySelector("#kpis,.stats");
    if (anchor && anchor.parentNode === main) main.insertBefore(sec, anchor.nextSibling);
    else {
      var first = main.querySelector(".panel");
      if (first) main.insertBefore(sec, first); else main.appendChild(sec);
    }
    BMS.applyLang();
    return sec;
  }
  function input(id, labelKey, label, value, type) {
    return '<label style="flex:1 1 150px;font-size:13px;color:#555"><span data-i18n="' +
      labelKey + '">' + esc(label) + '</span><input id="' + id + '" type="' + (type || "number") +
      '" step="any" value="' + esc(value) +
      '" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;margin-top:4px"></label>';
  }
  function val(id) { var e = document.getElementById(id); return e ? e.value : ""; }
  function nval(id) { return num(val(id)); }
  function books() {
    var inv = rows("invoices"), exp = rows("expenses"), pay = rows("payroll"),
        jr = rows("journal"), pr = rows("products");
    var opening = {};
    try { opening = JSON.parse(localStorage.getItem("bms_depth_opening") || "{}"); } catch (e) {}
    var data = { invoices: inv.rows, expenses: exp.rows, payroll: pay.rows,
                 journal: jr.rows, products: pr.rows,
                 openingCash: num(opening.cash), openingCapital: num(opening.capital) };
    var ledger = buildLedger(data);
    var pl = profitLoss(data, ledger);
    return { data: data, ledger: ledger, pl: pl, tb: trialBalance(ledger),
             bs: balanceSheet(ledger, pl),
             sample: inv.sample || exp.sample || pay.sample || pr.sample };
  }

  function accountingPanel() {
    var b = books();
    var ar = agedReceivables(b.data.invoices, BMS.today());
    var ap = agedPayables(purchases(), BMS.today());
    var tbRows = b.tb.rows.map(function (r) {
      return "<tr><td>" + esc(r.name) + "</td><td>" + esc(r.type) + "</td><td>" +
        (r.debit ? M(r.debit) : "—") + "</td><td>" + (r.credit ? M(r.credit) : "—") +
        "</td></tr>";
    }).join("");
    var html = '<p class="meta">' + esc(T("bms_depth_note",
      "Calculated from your invoices, expenses, approved payroll and journal — every entry is balanced debit and credit.")) +
      sampleTag(b.sample) + "</p>"
      + kv(esc(T("bms_income", "Income")) + " (" + esc(T("bms_tax", "Tax")) + " −)",
           M(b.pl.sales))
      + kv(esc(T("bms_cost_of_sales", "Cost of sales")), M(b.pl.cogs))
      + kv(esc(T("bms_gross_profit", "Gross profit")) + " · " + b.pl.grossMargin + "%",
           M(b.pl.grossProfit))
      + kv(esc(T("bms_expenses", "Expenses")), M(b.pl.expenses))
      + kv(esc(T("bms_payroll", "Payroll")), M(b.pl.salary))
      + kv("<b>" + esc(T("bms_net_profit", "Net profit")) + " · " + b.pl.netMargin + "%</b>",
           M(b.pl.netProfit))
      + kv(esc(T("bms_tax", "Tax")) + " · " + esc(T("bms_to_pay", "Money to pay")),
           M(b.pl.taxCollected))
      + "<h4>" + esc(T("bms_trial_balance", "Trial balance")) + " — " +
        esc(b.tb.balanced ? T("bms_balanced", "Balanced") : T("bms_not_balanced", "Not balanced")) +
        " · " + M(b.tb.totalDebit) + " = " + M(b.tb.totalCredit) + "</h4>"
      + '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>' +
        esc(T("bms_name", "Name")) + "</th><th>" + esc(T("bms_category", "Category")) +
        "</th><th>Debit</th><th>Credit</th></tr></thead><tbody>" + tbRows + "</tbody></table></div>"
      + "<h4>" + esc(T("bms_balance_sheet", "Balance sheet")) + " — " +
        esc(b.bs.balanced ? T("bms_balanced", "Balanced") : T("bms_not_balanced", "Not balanced")) + "</h4>"
      + kv(esc(T("bms_assets", "Assets")), M(b.bs.assets))
      + kv(esc(T("bms_liabilities", "Liabilities")), M(b.bs.liabilities))
      + kv(esc(T("bms_equity", "Owner equity / opening")), M(b.bs.equity))
      + kv(esc(T("bms_net_profit", "Net profit")), M(b.bs.retainedProfit))
      + "<h4>" + esc(T("bms_ageing", "Ageing")) + " · " + esc(T("bms_to_receive", "Money to receive")) +
        " " + M(ar.total) + " · " + esc(T("bms_to_pay", "Money to pay")) + " " + M(ap.total) + "</h4>"
      + kv("0–30 / 31–60 / 61–90 / 90+", M(ar.current) + " / " + M(ar.d31_60) +
           " / " + M(ar.d61_90) + " / " + M(ar.over90))
      + (b.ledger.unbalanced.length ? '<p class="meta">⚠️ ' + b.ledger.unbalanced.length +
          " × " + esc(T("bms_not_balanced", "Not balanced")) + ": " +
          esc(b.ledger.unbalanced.map(function (e) { return e.ref; }).join(", ")) + "</p>" : "")
      + '<div class="addrow">' +
        input("dpOpenCash", "bms_opening_cash", "Opening cash / bank", b.data.openingCash) +
        input("dpOpenCap", "bms_equity", "Owner equity / opening", b.data.openingCapital) +
        '<button type="button" class="mainbtn" id="dpOpenSave">' +
        esc(T("bms_save", "Save")) + "</button></div>"
      + '<h4>' + esc(T("bms_bank_reconciliation", "Bank reconciliation (paste statement)")) +
        ' · <span class="soon">' + esc(T("bms_bank_feeds", "Bank feeds")) + " · " +
        esc(T("bms_coming_soon", "Coming Soon")) + "</span></h4>"
      + '<p class="meta">2026-12-01, Customer payment, 22420<br>2026-12-02, Rent, -45000</p>'
      + '<textarea id="dpStmt" rows="4" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:8px"></textarea>'
      + '<p><button type="button" class="mainbtn" id="dpRec">' +
        esc(T("bms_calculation", "Calculation")) + '</button></p><div id="dpRecOut"></div>'
      + fbrHtml(b.data.invoices[0]);
    var sec = panel("bms_depth_check", "Professional check — double entry", html);
    sec.querySelector("#dpOpenSave").onclick = function () {
      localStorage.setItem("bms_depth_opening", JSON.stringify(
        { cash: nval("dpOpenCash"), capital: nval("dpOpenCap") }));
      location.reload();
    };
    sec.querySelector("#dpRec").onclick = function () {
      var bookRows = [];
      b.data.invoices.forEach(function (r) {
        if (num(r.paid_amount) > 0) bookRows.push({ date: r.sale_date,
          description: r.invoice_no || "", amount: num(r.paid_amount) });
      });
      b.data.expenses.forEach(function (r) {
        bookRows.push({ date: r.expense_date, description: r.category || "",
                        amount: -num(r.amount) });
      });
      var rec = reconcileBank(parseStatement(val("dpStmt")), bookRows);
      sec.querySelector("#dpRecOut").innerHTML =
        kv(esc(T("bms_matched", "Matched")), rec.matched.length + " · " + M(rec.matchedTotal)) +
        kv(esc(T("bms_unmatched", "Unmatched")) + " · Bank", rec.unmatchedStatement.length) +
        kv(esc(T("bms_unmatched", "Unmatched")) + " · BMS", rec.unmatchedBook.length) +
        kv(esc(T("bms_variance", "Variance")), M(r2(rec.statementTotal - rec.bookTotal)));
    };
    wireFbr(sec, b.data.invoices[0]);
  }
  function fbrHtml(inv) {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem("bms_depth_fbr") || "{}"); } catch (e) {}
    return "<h4>" + esc(T("bms_fbr", "FBR e-invoicing (Pakistan)")) +
      ' · <span class="soon">' + esc(T("bms_coming_soon", "Coming Soon")) + "</span></h4>"
      + '<p class="meta">' + esc(T("bms_fbr_shape_note",
        "Invoice shape check only — nothing is submitted to FBR until the connection is live. No IRN is created here.")) +
        (inv && inv.sample ? sampleTag(true) : "") + "</p>"
      + '<div class="addrow">' +
        input("dpNtn", "bms_seller_ntn", "Seller NTN", saved.ntn || "", "text") +
        input("dpStrn", "bms_seller_strn", "Seller STRN (13 digits)", saved.strn || "", "text") +
        input("dpBuyerId", "bms_buyer_id", "Buyer NTN / CNIC", saved.buyerId || "", "text") +
        input("dpHs", "bms_hs_code", "HS code", saved.hsCode || "", "text") +
        input("dpRate", "bms_tax_rate", "Tax %", saved.rate == null ? 18 : saved.rate) +
        "</div>"
      + '<p><button type="button" class="mainbtn" id="dpFbr">' +
        esc(T("bms_calculation", "Calculation")) + '</button></p><div id="dpFbrOut"></div>';
  }
  function wireFbr(sec, inv) {
    var btn = sec.querySelector("#dpFbr");
    if (!btn) return;
    btn.onclick = function () {
      var seller = { ntn: val("dpNtn"), strn: val("dpStrn") };
      var buyer = { id: val("dpBuyerId"), hsCode: val("dpHs"),
                    type: val("dpBuyerId") ? "registered" : "unregistered",
                    taxRate: nval("dpRate") };
      localStorage.setItem("bms_depth_fbr", JSON.stringify(
        { ntn: seller.ntn, strn: seller.strn, buyerId: buyer.id,
          hsCode: buyer.hsCode, rate: buyer.taxRate }));
      var invoice = inv || { invoice_no: "INV-1", sale_date: BMS.today(),
        customer_name: "Walk-in customer", subtotal: 10000, discount: 0,
        tax: r2(10000 * buyer.taxRate / 100),
        total: r2(10000 + 10000 * buyer.taxRate / 100), sample: true };
      var res = fbrCheck(invoice, seller, buyer);
      var labels = { seller_ntn: "Seller NTN", seller_strn: "Seller STRN",
        buyer_id: "Buyer NTN / CNIC", hs_code: "HS code", invoice_no: "Invoice no.",
        date: "Date", tax_math: "Tax maths", total_math: "Total maths" };
      sec.querySelector("#dpFbrOut").innerHTML =
        kv(esc(T("bms_fbr", "FBR e-invoicing (Pakistan)")),
           esc(res.ready ? T("bms_fbr_ready", "Shape ready — connection Coming Soon")
                         : T("bms_fbr_not_ready", "Shape not ready yet"))) +
        res.checks.map(function (c) {
          return kv(esc(labels[c.key] || c.key), c.ok ? "✓" : "✗");
        }).join("") +
        '<details><summary>JSON</summary><pre style="overflow:auto;font-size:12px">' +
        esc(JSON.stringify(res.payload, null, 2)) + "</pre></details>";
    };
  }

  function payrollPanel() {
    var pay = rows("payroll");
    var approved = pay.rows.filter(function (r) { return /approved|paid/i.test(r.status || ""); });
    var cost = approved.reduce(function (a, r) { return a + payrollCost(r); }, 0);
    var net = approved.reduce(function (a, r) { return a + num(r.net_pay); }, 0);
    var html = '<p class="meta">' + esc(T("bms_depth_note",
      "Gross to net with income tax, EOBI and provident fund. Rates are your settings — check the current FBR slabs and your province minimum wage.")) +
      sampleTag(pay.sample) + "</p>"
      + kv(esc(T("bms_payroll", "Payroll")) + " · " + approved.length,
           M(cost) + " → " + M(net))
      + '<div class="addrow">' +
        input("dpBasic", "bms_salary", "Monthly salary", 150000) +
        input("dpAllow", "bms_allowances", "Allowances", 20000) +
        input("dpOtH", "bms_overtime", "Overtime hours", 10) +
        input("dpOtR", "bms_overtime_rate", "Overtime rate / hour", 800) +
        input("dpBonus", "bms_bonus", "Bonus", 0) +
        input("dpPresent", "bms_present_days", "Present days", 26) +
        input("dpWorking", "bms_working_days", "Working days", 26) +
        input("dpMinWage", "bms_minimum_wage", "Minimum wage (your setting)", 37000) +
        input("dpPf", "bms_provident_fund", "Provident fund %", 0) +
        input("dpAdvance", "bms_advance", "Advance / loan", 0) +
        "</div><div id=\"dpPayOut\"></div>";
    var sec = panel("bms_depth_check", "Professional check — gross to net", html);
    function run() {
      var r = payrollCalc({ basic: nval("dpBasic"), allowances: nval("dpAllow"),
        overtimeHours: nval("dpOtH"), overtimeRate: nval("dpOtR"), bonus: nval("dpBonus"),
        presentDays: nval("dpPresent"), workingDays: nval("dpWorking"),
        minimumWage: nval("dpMinWage"), pfRate: nval("dpPf"), advance: nval("dpAdvance") });
      var v = validateJournal(r.journal.lines);
      sec.querySelector("#dpPayOut").innerHTML =
        kv(esc(T("bms_gross_pay", "Gross pay")), M(r.gross)) +
        kv(esc(T("bms_income_tax", "Income tax")), "− " + M(r.incomeTax)) +
        kv("EOBI", "− " + M(r.eobiEmployee)) +
        kv(esc(T("bms_provident_fund", "Provident fund")), "− " + M(r.pfEmployee)) +
        kv(esc(T("bms_advance", "Advance / loan")), "− " + M(r.advance)) +
        kv("<b>" + esc(T("bms_net_pay", "Net pay")) + "</b>", M(r.net)) +
        kv(esc(T("bms_employer_cost", "Total employer cost")), M(r.employerCost)) +
        kv(esc(T("bms_journal", "Journal entries")) + " · " +
           esc(v.balanced ? T("bms_balanced", "Balanced") : T("bms_not_balanced", "Not balanced")),
           M(v.debit) + " = " + M(v.credit));
    }
    sec.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", run); });
    run();
  }

  function inventoryPanel() {
    var pr = rows("products");
    var items = pr.rows.filter(function (p) { return !p.is_service; });
    var value = items.reduce(function (a, p) {
      return a + num(p.cost_price) * num(p.stock_qty); }, 0);
    var retail = items.reduce(function (a, p) {
      return a + num(p.sale_price) * num(p.stock_qty); }, 0);
    var low = items.filter(function (p) { return num(p.stock_qty) <= num(p.reorder_level); });
    var html = '<p class="meta">' + esc(T("bms_depth_note",
      "Stock value at cost, margin locked in stock, reorder point and count variance.")) +
      sampleTag(pr.sample) + "</p>"
      + kv(esc(T("bms_stock_value", "Stock value")), M(value))
      + kv(esc(T("bms_sale_price", "Sale price")) + " · " + esc(T("bms_total", "Total")), M(retail))
      + kv(esc(T("bms_gross_profit", "Gross profit")) + " · " + pct(retail - value, retail) + "%",
           M(retail - value))
      + kv(esc(T("bms_low_stock", "Low stock items")), String(low.length))
      + '<div class="addrow">' +
        input("dpDaily", "bms_daily_sales", "Average daily sales (units)", 20) +
        input("dpLead", "bms_lead_days", "Supplier lead time (days)", 5) +
        input("dpSafety", "bms_safety_stock", "Safety stock (units)", 50) +
        input("dpOnHand", "bms_stock_qty", "Stock", 120) +
        input("dpCover", "bms_cover_days", "Cover days to order for", 14) +
        "</div><div id=\"dpInvOut\"></div>"
      + '<div class="addrow">' +
        input("dpOpenQty", "bms_opening_qty", "Opening qty", 100) +
        input("dpPurchQty", "bms_purchases", "Purchases", 50) +
        input("dpSoldQty", "bms_sales_qty", "Sold qty", 70) +
        input("dpDamageQty", "bms_damage_qty", "Damage / expiry qty", 2) +
        input("dpCountQty", "bms_counted_qty", "Counted qty", 76) +
        input("dpUnitCost", "bms_cost_price", "Cost price", 250) +
        "</div><div id=\"dpRecOut2\"></div>";
    var sec = panel("bms_depth_check", "Professional check — stock", html);
    function run() {
      var r = reorderPoint({ dailySales: nval("dpDaily"), leadDays: nval("dpLead"),
        safetyStock: nval("dpSafety"), stockOnHand: nval("dpOnHand"),
        coverDays: nval("dpCover") });
      sec.querySelector("#dpInvOut").innerHTML =
        kv(esc(T("bms_reorder_point", "Reorder point")), String(r.reorderPoint)) +
        kv(esc(T("bms_days_of_stock", "Days of stock left")), String(r.daysOfStock)) +
        kv(esc(T("bms_order_qty", "Suggested order qty")), String(r.orderQty)) +
        kv(esc(T("bms_low_stock", "Low stock items")),
           r.reorderNow ? "⚠️ " + esc(T("bms_reorder_now", "Reorder now")) : "✓");
      var s = stockReconciliation({ opening: nval("dpOpenQty"),
        purchases: nval("dpPurchQty"), sales: nval("dpSoldQty"),
        damage: nval("dpDamageQty"), counted: nval("dpCountQty"),
        unitCost: nval("dpUnitCost") });
      sec.querySelector("#dpRecOut2").innerHTML =
        kv(esc(T("bms_expected_qty", "Expected qty")), String(s.expected)) +
        kv(esc(T("bms_variance", "Variance")), s.varianceQty + " · " + M(s.varianceValue) +
           " · " + s.variancePct + "%");
    }
    sec.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", run); });
    run();
  }

  function posPanel() {
    var inv = rows("invoices");
    var split = posSplitFromInvoices(inv.rows, BMS.today());
    var html = '<p class="meta">' + esc(T("bms_depth_note",
      "Day close: expected cash must match counted cash. Card terminal hardware is Coming Soon.")) +
      sampleTag(inv.sample) + "</p>"
      + kv(esc(T("bms_today_sales", "Today's sales")) + " · POS " + split.count,
           M(split.cashSales + split.cardSales + split.creditSales))
      + '<div class="addrow">' +
        input("dpFloat", "bms_opening_cash", "Opening cash / bank", 10000) +
        input("dpCashSales", "bms_cash", "Cash", split.cashSales) +
        input("dpCardSales", "bms_card", "Card", split.cardSales) +
        input("dpCreditSales", "bms_credit", "Credit", split.creditSales) +
        input("dpRefunds", "bms_refunds", "Cash refunds", 0) +
        input("dpPayouts", "bms_payouts", "Cash paid out of till", 0) +
        input("dpCounted", "bms_counted_cash", "Counted cash", 0) +
        "</div><div id=\"dpPosOut\"></div>";
    var sec = panel("bms_depth_check", "Professional check — day close", html);
    function run() {
      var r = posDayClose({ openingFloat: nval("dpFloat"), cashSales: nval("dpCashSales"),
        cardSales: nval("dpCardSales"), creditSales: nval("dpCreditSales"),
        cashRefunds: nval("dpRefunds"), payouts: nval("dpPayouts"),
        countedCash: nval("dpCounted") });
      sec.querySelector("#dpPosOut").innerHTML =
        kv(esc(T("bms_total", "Total")), M(r.totalSales)) +
        kv(esc(T("bms_expected_cash", "Expected cash in till")), M(r.expectedCash)) +
        kv(esc(T("bms_variance", "Variance")),
           (Math.abs(r.variance) < 0.01 ? "✓ " : "⚠️ ") + M(r.variance)) +
        kv(esc(T("bms_to_receive", "Money to receive")), M(r.receivable));
    }
    sec.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", run); });
    run();
  }

  function hrmsPanel() {
    var emp = rows("employees"), att = BMS.all("attendance") || [],
        leave = BMS.all("leave") || [];
    var month = BMS.today().slice(0, 7), year = +BMS.today().slice(0, 4);
    var body = emp.rows.map(function (e) {
      var a = attendanceRate(att, e.id, month);
      var l = leaveBalance(20, leave, e.id, year);
      return "<tr><td>" + esc(e.full_name) + "</td><td>" + esc(e.department || "") +
        "</td><td>" + a.present + "/" + a.marked + " · " + a.rate + "%</td><td>" +
        a.late + "</td><td>" + l.used + " / " + l.balance + "</td></tr>";
    }).join("");
    var salaryTotal = emp.rows.reduce(function (a, e) {
      return a + num(e.monthly_salary); }, 0);
    panel("bms_depth_check", "Professional check — people",
      '<p class="meta">' + esc(T("bms_depth_note",
        "Attendance rate and leave balance per employee (20 days entitlement — your setting). Biometric hardware is Coming Soon.")) +
        sampleTag(emp.sample) + "</p>" +
      kv(esc(T("bms_employees", "Employees")), String(emp.rows.length)) +
      kv(esc(T("bms_payroll", "Payroll")) + " / " + esc(T("bms_month", "Month")), M(salaryTotal)) +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>' +
      esc(T("bms_name", "Name")) + "</th><th>" + esc(T("bms_department", "Department")) +
      "</th><th>" + esc(T("bms_attendance", "Attendance")) + "</th><th>" +
      esc(T("bms_late", "Late")) + "</th><th>" + esc(T("bms_leave_balance", "Leave used / balance")) +
      "</th></tr></thead><tbody>" + body + "</tbody></table></div>");
  }

  function bookingPanel() {
    var bk = rows("bookings");
    var html = '<p class="meta">' + esc(T("bms_depth_note",
      "Same-staff clash check, slot utilisation and no-show rate from your bookings.")) +
      sampleTag(bk.sample) + "</p>"
      + '<div class="addrow">' +
        input("dpSlots", "bms_slots_per_day", "Slots per day", 16) +
        input("dpDuration", "bms_duration_min", "Appointment minutes", 60) +
        "</div><div id=\"dpBkOut\"></div>";
    var sec = panel("bms_depth_check", "Professional check — bookings", html);
    function run() {
      var r = bookingCheck(bk.rows, BMS.today(), nval("dpSlots"), nval("dpDuration"));
      sec.querySelector("#dpBkOut").innerHTML =
        kv(esc(T("bms_bookings_today", "Bookings today")), String(r.bookedToday)) +
        kv(esc(T("bms_utilisation", "Utilisation")), r.utilisation + "%") +
        kv(esc(T("bms_today_sales", "Today's sales")), M(r.expectedRevenue)) +
        kv(esc(T("bms_no_show", "No-show")) + " · " + r.finished, r.noShowRate + "%") +
        kv(esc(T("bms_conflicts", "Staff time clashes")),
           r.conflicts.length ? "⚠️ " + r.conflicts.map(function (c) {
             return esc(c.staff) + " " + esc(c.time); }).join("; ") : "✓ 0");
    }
    sec.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", run); });
    run();
  }

  function supportPanel() {
    var tk = rows("tickets");
    var r = supportCheck(tk.rows);
    panel("bms_depth_check", "Professional check — support queue",
      '<p class="meta">' + esc(T("bms_depth_note",
        "Response-time discipline: urgent 4h, high 8h, normal 24h, low 72h. Sending to the customer stays with channel connection — Coming Soon.")) +
        sampleTag(tk.sample) + "</p>" +
      kv(esc(T("bms_open", "Open")), String(r.open)) +
      kv(esc(T("bms_sla_breached", "Past response time")),
         (r.breached ? "⚠️ " : "✓ ") + r.breached) +
      kv(esc(T("bms_priority", "Priority")),
         Object.keys(r.byPriority).map(function (k) {
           return esc(k) + ": " + r.byPriority[k]; }).join(" · ") || "—") +
      kv(esc(T("bms_resolved", "Resolved")), r.resolved + " · " + r.resolutionRate + "%"));
  }

  function reportsPanel() {
    var b = books();
    var ar = agedReceivables(b.data.invoices, BMS.today());
    var currentAssets = 0, currentLiabilities = 0;
    Object.keys(b.ledger.accounts).forEach(function (k) {
      var a = b.ledger.accounts[k];
      if (a.type === "asset") currentAssets += a.balance;
      if (a.type === "liability") currentLiabilities += -a.balance;
    });
    var r = ratios({ grossProfit: b.pl.grossProfit, netProfit: b.pl.netProfit,
      sales: b.pl.sales, currentAssets: currentAssets,
      currentLiabilities: currentLiabilities, receivables: ar.total,
      cogs: b.pl.cogs, stockValue: b.ledger.stockValue,
      fixedCosts: b.pl.expenses + b.pl.salary, grossMarginPct: b.pl.grossMargin });
    panel("bms_depth_check", "Professional check — ratios",
      '<p class="meta">' + esc(T("bms_depth_note",
        "Ratios from the same double-entry books as Accounting — sales are shown without sales tax, payroll at full cost.")) +
        sampleTag(b.sample) + "</p>" +
      kv(esc(T("bms_income", "Income")), M(b.pl.sales)) +
      kv(esc(T("bms_gross_profit", "Gross profit")), M(b.pl.grossProfit) + " · " + r.grossMargin + "%") +
      kv(esc(T("bms_net_profit", "Net profit")), M(b.pl.netProfit) + " · " + r.netMargin + "%") +
      kv(esc(T("bms_current_ratio", "Current ratio")), String(r.currentRatio)) +
      kv(esc(T("bms_debtor_days", "Debtor days")), String(r.debtorDays)) +
      kv(esc(T("bms_stock_turnover", "Stock turnover")), String(r.stockTurnover)) +
      kv(esc(T("bms_break_even", "Break-even sales")), M(r.breakEvenSales)) +
      kv(esc(T("bms_to_receive", "Money to receive")), M(ar.total) +
         " · 90+ " + M(ar.over90)));
  }

  function branchesPanel() {
    var br = rows("branches"), mv = BMS.all("stock_moves") || [];
    var by = branchStockMoves(mv);
    panel("bms_depth_check", "Professional check — branches",
      '<p class="meta">' + esc(T("bms_depth_note",
        "Stock movement in and out per branch from your stock records.")) +
        sampleTag(br.sample) + "</p>" +
      kv(esc(T("bms_branches", "Multi-branch")), String(br.rows.length)) +
      (by.length ? by.map(function (x) {
        return kv(esc(x.branch), "+" + x.inQty + " / −" + x.outQty +
                  " = " + x.net + " · " + x.moves);
      }).join("") : '<p class="meta">' + esc(T("bms_no_records", "No records yet.")) + "</p>"));
  }

  function campaignsPanel() {
    var inv = rows("invoices");
    var sec = panel("bms_depth_check", "Professional check — invoice",
      '<p class="meta">' + esc(T("bms_depth_note",
        "Every invoice posts balanced debit and credit in Accounting.")) +
        sampleTag(inv.sample) + "</p>" +
      (inv.rows[0] ? kv(esc(inv.rows[0].invoice_no || ""),
        M(invoiceNet(inv.rows[0])) + " + " + M(inv.rows[0].tax) +
        " = " + M(inv.rows[0].total)) : "") +
      fbrHtml(inv.rows[0]));
    wireFbr(sec, inv.rows[0]);
  }


  function dashboardPanel() {
    var b = books(), today = BMS.today();
    var ar = agedReceivables(b.data.invoices, today);
    var pr = rows("products"), tk = rows("tickets"), bk = rows("bookings"),
        lv = rows("leave");
    var low = pr.rows.filter(function (p) {
      return !p.is_service && num(p.stock_qty) <= num(p.reorder_level); }).length;
    var sup = supportCheck(tk.rows);
    var billed = b.data.invoices.reduce(function (a, r) { return a + num(r.total); }, 0);
    var collected = b.data.invoices.reduce(function (a, r) {
      return a + num(r.paid_amount); }, 0);
    var chk = dashboardCheck({ overdueReceivables: ar.over90 + ar.d61_90,
      lowStock: low, openTickets: sup.open,
      leavePending: lv.rows.filter(function (l) {
        return /pending/i.test(l.status || ""); }).length,
      netProfit: b.pl.netProfit, sales: b.pl.sales,
      collected: collected, billed: billed });
    var todayBk = bk.rows.filter(function (x) { return x.appt_date === today; }).length;
    panel("bms_depth_check", "Professional check — today",
      '<p class="meta">' + esc(T("bms_depth_note",
        "From the same double-entry books as Accounting. Nothing here is typed by hand.")) +
        sampleTag(b.sample) + "</p>" +
      kv(esc(T("bms_net_profit", "Net profit")) + " · " + chk.netMargin + "%",
         M(b.pl.netProfit)) +
      kv(esc(T("bms_to_receive", "Money to receive")), M(ar.total) +
         " · 61+ " + M(r2(ar.d61_90 + ar.over90))) +
      kv(esc(T("bms_collection", "Collected")), chk.collectionPct + "%") +
      kv(esc(T("bms_low_stock", "Low stock")), String(low)) +
      kv(esc(T("bms_bookings_today", "Bookings today")), String(todayBk)) +
      kv(esc(T("bms_open_tickets", "Open tickets")), String(sup.open) +
         (sup.breached ? " · SLA " + sup.breached : "")) +
      kv(esc(T("bms_attention", "Needs attention")), String(chk.attentionCount)));
  }
  function teamPanel() {
    var emp = rows("employees"), att = rows("attendance"),
        lv = rows("leave"), pay = rows("payroll");
    var c = teamCheck(emp.rows, att.rows, lv.rows, pay.rows, BMS.today());
    var dept = Object.keys(c.departments).map(function (d) {
      return esc(d) + " " + c.departments[d]; }).join(" · ");
    panel("bms_depth_check", "Professional check — team",
      '<p class="meta">' + esc(T("bms_depth_note",
        "Staff, attendance and payroll cost from your own records.")) +
        sampleTag(emp.sample) + "</p>" +
      kv(esc(T("bms_staff", "Staff")), String(c.staff) + (dept ? " · " + dept : "")) +
      kv(esc(T("bms_salary_bill", "Monthly salary bill")), M(c.salaryBill)) +
      kv(esc(T("bms_attendance_today", "Present today")),
         c.presentToday + " / " + c.markedToday + " · " + c.attendancePct + "%") +
      kv(esc(T("bms_leave_pending", "Leave waiting")), String(c.leavePending)) +
      kv(esc(T("bms_payroll", "Payroll")) + (c.latestPayrollMonth ?
         " · " + esc(c.latestPayrollMonth) : ""), M(c.latestPayrollCost)));
  }
  function contactsPanel() {
    var pur = purchases(), inv = rows("invoices");
    var c = supplierCheck(pur, BMS.today());
    var cust = customerCheck(inv.rows, [], [], BMS.today());
    panel("bms_depth_check", "Professional check — suppliers & customers",
      '<p class="meta">' + esc(T("bms_depth_note",
        "Payables ageing from purchase bills; customer balance from invoices.")) +
        sampleTag(inv.sample) + "</p>" +
      kv(esc(T("bms_suppliers", "Suppliers")), String(c.suppliers) +
         " · " + c.bills) +
      kv(esc(T("bms_to_pay", "Money to pay")), M(c.owing) + " · 90+ " + M(c.over90)) +
      kv(esc(T("bms_paid", "Paid")), c.paidPct + "% · " + M(c.paid)) +
      (c.topOwing && c.topOwing.owing > 0 ?
        kv(esc(c.topOwing.name), M(c.topOwing.owing)) : "") +
      kv(esc(T("bms_to_receive", "Money to receive")), M(cust.owing)));
  }
  function customersPanel() {
    var inv = rows("invoices"), ld = rows("leads"), dl = rows("deals");
    var c = customerCheck(inv.rows, ld.rows, dl.rows, BMS.today());
    panel("bms_depth_check", "Professional check — customers",
      '<p class="meta">' + esc(T("bms_depth_note",
        "Repeat customers, pipeline and follow-ups from your records.")) +
        sampleTag(inv.sample) + "</p>" +
      kv(esc(T("bms_customers", "Customers")), String(c.customers) +
         " · " + esc(T("bms_repeat", "Repeat")) + " " + c.repeat) +
      (c.top ? kv(esc(c.top.name), M(c.top.sales)) : "") +
      kv(esc(T("bms_avg_invoice", "Average invoice")), M(c.avgInvoice)) +
      kv(esc(T("bms_to_receive", "Money to receive")), M(c.owing)) +
      kv(esc(T("bms_pipeline", "Open pipeline")), M(c.pipeline) +
         " · " + c.openDeals) +
      kv(esc(T("bms_followups_due", "Follow-ups due")), String(c.followupsDue)) +
      kv(esc(T("bms_conversion", "Deal conversion")), c.conversion + "%"));
  }
  function approvalsPanel() {
    var rem = localRows("bms_reminders"), lv = rows("leave"), pay = rows("payroll");
    var c = approvalCheck(rem, lv.rows, pay.rows);
    panel("bms_depth_check", "Professional check — approvals",
      '<p class="meta">' + esc(T("bms_depth_note",
        "Nothing is sent or paid without approval — this is what is waiting.")) +
        sampleTag(lv.sample || pay.sample) + "</p>" +
      kv(esc(T("bms_reminders_pending", "Reminders waiting")),
         String(c.remindersPending)) +
      kv(esc(T("bms_approved", "Approved")), String(c.remindersApproved) +
         " · " + esc(T("bms_sent", "Sent")) + " " + c.remindersSent) +
      kv(esc(T("bms_leave_pending", "Leave waiting")), String(c.leavePending)) +
      kv(esc(T("bms_payroll_unpaid", "Payroll not paid")),
         c.payrollUnpaid + " · " + M(c.payrollUnpaidAmount)));
  }

  var page = (location.pathname.split("/").pop() || "").toLowerCase();
  var builders = { "accounting.html": accountingPanel, "payroll.html": payrollPanel,
    "inventory.html": inventoryPanel, "pos.html": posPanel, "hrms.html": hrmsPanel,
    "booking.html": bookingPanel, "support-desk.html": supportPanel,
    "reports.html": reportsPanel, "branches.html": branchesPanel,
    "campaigns.html": campaignsPanel, "dashboard.html": dashboardPanel,
    "team.html": teamPanel, "contacts.html": contactsPanel,
    "post-crm.html": customersPanel, "approvals.html": approvalsPanel };
  function init() {
    if (!builders[page] || document.getElementById("bms-depth")) return;
    try { builders[page](); } catch (e) { if (window.console) console.warn(e); }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", function () { setTimeout(init, 450); });
  else setTimeout(init, 450);
})(typeof window !== "undefined" ? window : this);
