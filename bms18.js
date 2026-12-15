/* BMS v18 — maximum buildable-now international standard.
   Accounting depth, warehouse/FIFO, POS exchange/drawer, HR/payroll,
   booking calendar, branch compare, custom reports, imports, backup,
   licence warnings, Ctrl+K search, onboarding. Connection-phase items
   (payment, FBR, bank feed, hardware, server lock/cloud, ISO/SOC, pilot)
   stay honestly labelled Coming Soon — never faked. */
(function () {
  "use strict";
  function esc(s){return window.BMS?BMS.esc(s):String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
  function M(n){return window.BMS?BMS.money(n):"Rs "+(parseFloat(n)||0).toLocaleString();}
  function num(v){var n=parseFloat(v);return isNaN(n)?0:n;}
  function val(id){var e=document.getElementById(id);return e?e.value:"";}
  function today(){return window.BMS?BMS.today():new Date().toISOString().slice(0,10);}
  function rows(c){try{return (window.BMS?BMS.all(c):JSON.parse(localStorage.getItem("bms4_"+c)||"[]"))||[];}catch(e){return[];}}
  function real(c){return rows(c).filter(function(r){return r&&!r.sample;});}
  function get(k,f){try{var v=JSON.parse(localStorage.getItem(k)||"null");return v==null?f:v;}catch(e){return f;}}
  function set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function page(){return (location.pathname.split("/").pop()||"index.html").toLowerCase();}
  function lang(){try{return localStorage.getItem("lang")||"en";}catch(e){return"en";}}
  /* v18 headings translated Urdu/Hindi/Arabic/Persian; other languages use
     English fallback for new copy (honest list in v18 report). */
  function tr(en,ur,hi,ar){var l=lang();if(l==="ur"&&ur)return ur;if(l==="hi"&&hi)return hi;if((l==="ar"||l==="fa")&&ar)return ar;return en;}
  function audit(a,d){var log=get("bms17_audit",[]);log.unshift({at:new Date().toISOString(),action:a,detail:d,page:page()});set("bms17_audit",log.slice(0,1000));}
  function panel(id,html){if(document.getElementById(id))return null;var m=document.querySelector(".main")||document.querySelector(".wrap")||document.body;var d=document.createElement("section");d.className="panel";d.id=id;d.innerHTML=html;m.appendChild(d);return d;}
  function tbl(head,body,empty){return '<div style="overflow-x:auto"><table class="tbl"><thead><tr>'+head.map(function(h){return"<th>"+esc(h)+"</th>";}).join("")+"</tr></thead><tbody>"+(body||'<tr><td colspan="'+head.length+'">'+esc(empty)+"</td></tr>")+"</tbody></table></div>";}
  function opts(list,sel){return list.map(function(x){return '<option value="'+esc(x)+'"'+(x===sel?" selected":"")+">"+esc(x)+"</option>";}).join("");}
  function confirmCalc(title,html,label){return window.BMS&&BMS.confirmCalc?BMS.confirmCalc(title,html,label):Promise.resolve(confirm(title));}
  function parseCsv(text){var lines=String(text||"").replace(/^\ufeff/,"").split(/\r?\n/).filter(function(l){return l.trim();});if(!lines.length)return{head:[],rows:[]};
    function split(l){var out=[],cur="",q=false;for(var i=0;i<l.length;i++){var c=l[i];if(q){if(c==='"'){if(l[i+1]==='"'){cur+='"';i++;}else q=false;}else cur+=c;}else if(c==='"')q=true;else if(c===","||c===";"){out.push(cur.trim());cur="";}else cur+=c;}out.push(cur.trim());return out;}
    var head=split(lines[0]).map(function(h){return h.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");});
    return{head:head,rows:lines.slice(1).map(function(l){var cells=split(l),o={};head.forEach(function(h,i){o[h]=cells[i]||"";});return o;})};}
  function pick(o,names){for(var i=0;i<names.length;i++){if(o[names[i]]!==undefined&&o[names[i]]!=="")return o[names[i]];}return"";}

  /* ---------- Global: CSS, Ctrl+K search, shortcuts, licence warning, pagination ---------- */
  function global18(){
    var css=".panel{border-radius:14px}.tbl td,.tbl th{vertical-align:top}.sidebar a svg,.sidebar a img{width:20px;height:20px;vertical-align:-4px}"
      +"@media(max-width:760px){.addrow>*{flex:1 1 100%!important}.kpis{grid-template-columns:repeat(2,1fr)!important}h1{font-size:22px}}"
      +"#b18SearchWrap{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:10000;display:flex;align-items:flex-start;justify-content:center;padding:8vh 16px}"
      +"#b18SearchBox{background:var(--bms-card,#fff);color:inherit;border-radius:16px;max-width:560px;width:100%;padding:18px;max-height:80vh;overflow:auto}"
      +"#b18SearchBox a{display:block;padding:10px;border-radius:10px;color:inherit;text-decoration:none}#b18SearchBox a:hover{background:var(--bms-bg1,#e8f6ef)}"
      +"@media print{#b18LicBar,.branleash-hub{display:none!important}}";
    var st=document.createElement("style");st.id="bms18-css";st.textContent=css;document.head.appendChild(st);
    var PAGES=[["Dashboard","dashboard.html"],["Command Center","command.html"],["Modules","modules.html"],["Inventory","inventory.html"],["Point of Sale","pos.html"],["Accounting","accounting.html"],["Sales & Invoices","campaigns.html"],["Suppliers & Billing","contacts.html"],["HRMS","hrms.html"],["Payroll","payroll.html"],["Bookings","booking.html"],["Multi-branch","branches.html"],["Reports","reports.html"],["Licence & White-Label","licence.html"],["Subscription","subscription.html"],["Agency","agency.html"],["Team","team.html"],["Integrations","integrations.html"],["Approvals","approvals.html"],["Support Desk","support-desk.html"],["User Guide","guide.html"],["FAQs","faq.html"],["Hub","hub.html"]];
    function openSearch(){
      if(document.getElementById("b18SearchWrap"))return;
      var w=document.createElement("div");w.id="b18SearchWrap";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-label","Search BMS");
      w.innerHTML='<div id="b18SearchBox"><h3>🔎 '+esc(tr("Search BMS","BMS تلاش کریں","BMS खोजें","ابحث في BMS"))+'</h3>'
        +'<input id="b18Q" type="search" placeholder="Page, product, invoice, employee…" aria-label="Search" style="width:100%;padding:12px;border-radius:10px;border:1px solid #ccc;font-size:16px">'
        +'<div id="b18Res"></div><p class="meta">Esc = close · Ctrl+K = search · ? = shortcuts</p></div>';
      document.body.appendChild(w);
      var q=w.querySelector("#b18Q"),res=w.querySelector("#b18Res");q.focus();
      function render(){
        var s=q.value.trim().toLowerCase();var html="";
        PAGES.filter(function(p){return !s||p[0].toLowerCase().indexOf(s)>=0;}).slice(0,12).forEach(function(p){html+='<a href="/'+p[1]+'">📄 '+esc(p[0])+"</a>";});
        if(s.length>=2){
          real("products").filter(function(r){return String(r.name||"").toLowerCase().indexOf(s)>=0;}).slice(0,5).forEach(function(r){html+='<a href="/inventory.html">📦 '+esc(r.name)+" · stock "+num(r.stock_qty)+"</a>";});
          real("invoices").filter(function(r){return String((r.invoice_no||"")+" "+(r.customer_name||"")).toLowerCase().indexOf(s)>=0;}).slice(0,5).forEach(function(r){html+='<a href="/campaigns.html">🧾 '+esc(r.invoice_no||"Invoice")+" · "+esc(r.customer_name||"")+" · "+M(r.total)+"</a>";});
          real("employees").filter(function(r){return String(r.full_name||"").toLowerCase().indexOf(s)>=0;}).slice(0,5).forEach(function(r){html+='<a href="/hrms.html">🧑‍💼 '+esc(r.full_name)+"</a>";});
        }
        res.innerHTML=html||'<p class="meta">No match. Try a page name like POS, Payroll, Licence.</p>';
      }
      q.oninput=render;render();
      w.onclick=function(e){if(e.target===w)w.remove();};
      q.onkeydown=function(e){if(e.key==="Escape")w.remove();if(e.key==="Enter"){var a=res.querySelector("a");if(a)location.href=a.getAttribute("href");}};
    }
    document.addEventListener("keydown",function(e){
      var tag=(e.target&&e.target.tagName)||"";
      if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="k"){e.preventDefault();openSearch();}
      else if(e.key==="?"&&!/INPUT|TEXTAREA|SELECT/.test(tag)){alert("BMS shortcuts\nCtrl+K — Search every page/record\n? — This help\nEsc — Close search/dialog\nTab — Move through buttons and fields");}
    });
    /* Licence expiry warning on every page */
    var lic=get("bms15_licence",null);
    if(lic&&(lic.expiry||lic.expires||lic.end_date)){
      var exp=String(lic.expiry||lic.expires||lic.end_date).slice(0,10);
      var days=Math.ceil((new Date(exp+"T00:00:00")-new Date(today()+"T00:00:00"))/86400000);
      if(days<=14){
        var bar=document.createElement("div");bar.id="b18LicBar";bar.setAttribute("role","alert");
        bar.style.cssText="position:sticky;top:0;z-index:9998;background:"+(days<0?"#c62828":"#ef6c00")+";color:#fff;padding:10px 16px;font-weight:bold;text-align:center";
        bar.innerHTML=(days<0?"⛔ Licence expired on "+esc(exp)+". ":"⚠️ Licence expires in "+days+" day(s) on "+esc(exp)+". ")
          +'<a href="/licence.html" style="color:#fff;text-decoration:underline">Open Licence Centre →</a>';
        document.body.insertBefore(bar,document.body.firstChild);
      }
    }
    /* Large tables: show first 50 rows + Show more (no silent cut) */
    document.querySelectorAll("table.tbl tbody").forEach(function(tb){
      var trs=tb.querySelectorAll("tr");if(trs.length<=50)return;
      for(var i=50;i<trs.length;i++)trs[i].style.display="none";
      var btn=document.createElement("button");btn.type="button";btn.className="tab";
      btn.textContent="⬇️ Show all "+trs.length+" rows";
      btn.onclick=function(){trs.forEach(function(r){r.style.display="";});btn.remove();};
      tb.closest("table").parentNode.appendChild(btn);
    });
    document.querySelectorAll("input,select,textarea").forEach(function(el){
      if(!el.getAttribute("aria-label")&&el.type!=="hidden"){var t=el.getAttribute("placeholder")||(el.id||"").replace(/([a-z])([A-Z])/g,"$1 $2");if(t)el.setAttribute("aria-label",t);}
    });
  }

  /* ---------- Generic CSV import wizard (preview -> confirm) ---------- */
  function importWizard(mountId,title,mapRow,collection,requiredLabel){
    var mount=document.getElementById(mountId);if(!mount)return;
    mount.innerHTML="<h3>⬆️ "+esc(title)+'</h3><p class="meta">Step 1: choose CSV. Step 2: check preview. Step 3: approve import. Nothing is added before your approval. Required column: '+esc(requiredLabel)+'.</p>'
      +'<div class="addrow"><input type="file" accept=".csv,text/csv" aria-label="'+esc(title)+' CSV"></div><div class="b18Prev"></div><p class="meta b18Msg"></p>';
    var file=mount.querySelector("input[type=file]"),prev=mount.querySelector(".b18Prev"),msg=mount.querySelector(".b18Msg");
    file.onchange=function(){
      var f=file.files&&file.files[0];if(!f)return;
      var rd=new FileReader();
      rd.onload=function(){
        var parsed=parseCsv(rd.result);
        var mapped=parsed.rows.map(mapRow).filter(Boolean);
        var skipped=parsed.rows.length-mapped.length;
        prev.innerHTML="<p>Rows in file: <b>"+parsed.rows.length+"</b> · Ready to import: <b>"+mapped.length+"</b> · Skipped (missing required): <b>"+skipped+"</b></p>"
          +tbl(["Preview (first 10)"],mapped.slice(0,10).map(function(r){return"<tr><td>"+esc(Object.keys(r).map(function(k){return k+": "+r[k];}).join(" · "))+"</td></tr>";}).join(""),"No valid rows.")
          +(mapped.length?'<div class="addrow"><button type="button" class="mainbtn b18Go">✅ Approve &amp; import '+mapped.length+" rows</button></div>":"");
        var go=prev.querySelector(".b18Go");
        if(go)go.onclick=async function(){
          go.disabled=true;
          var ok=await confirmCalc("⬆️ Import — calculation","Import <b>"+mapped.length+"</b> rows into "+esc(collection)+"?<br>Skipped rows: "+skipped+". Existing records are not deleted.","Approve import");
          if(!ok){go.disabled=false;return;}
          mapped.forEach(function(r){if(window.BMS)BMS.store(collection).add(r);});
          audit("CSV import",collection+" +"+mapped.length);
          msg.textContent="✅ Imported "+mapped.length+" rows. Refresh the page to see them in the list above.";
          prev.innerHTML="";
        };
      };
      rd.readAsText(f);
    };
  }

  /* ---------- Accounting v18 ---------- */
  function accounting18(){
    var coa=get("bms18_coa",null);
    if(!coa){coa=[["1000","Cash/Bank","Asset"],["1100","Accounts Receivable","Asset"],["1200","Inventory","Asset"],["2000","Accounts Payable","Liability"],["2100","Tax Payable (GST/VAT/Sales Tax)","Liability"],["3000","Owner Capital","Equity"],["4000","Sales Revenue","Income"],["4100","Sales Returns","Income"],["5000","Cost of Goods Sold","Expense"],["5100","Salary Expense","Expense"],["5200","Rent","Expense"],["5300","Utilities","Expense"],["5400","Marketing","Expense"],["5900","General Expense","Expense"]].map(function(a){return{code:a[0],name:a[1],type:a[2]};});set("bms18_coa",coa);}
    var settings=get("bms18_acct",{fiscalStart:"07-01",taxCountry:"Pakistan — GST/Sales Tax",periodLock:""});
    var names=coa.map(function(a){return a.name;});
    panel("bms18Accounting",
      "<h3>🌍 "+esc(tr("International accounting controls","بین الاقوامی اکاؤنٹنگ کنٹرول","अंतरराष्ट्रीय लेखा नियंत्रण","ضوابط المحاسبة الدولية"))+"</h3>"
      +'<p class="meta">Chart of accounts, manual double-entry journal, period lock, fiscal year and country tax setting — the controls Zoho Books / QuickBooks / Xero / Tally / SAP Business One give. Derived from records on this device; not an audited statement.</p>'
      +"<h4>📚 Chart of accounts</h4>"
      +tbl(["Code","Account","Type"],coa.map(function(a){return"<tr><td>"+esc(a.code)+"</td><td>"+esc(a.name)+"</td><td>"+esc(a.type)+"</td></tr>";}).join(""),"No accounts.")
      +'<div class="addrow"><input id="b18CoaCode" placeholder="Code e.g. 5500"><input id="b18CoaName" placeholder="Account name">'
      +'<select id="b18CoaType">'+opts(["Asset","Liability","Equity","Income","Expense"])+'</select>'
      +'<button type="button" class="tab" id="b18CoaAdd">➕ Add account</button></div>'
      +"<h4>📒 Manual journal entry (debit = credit)</h4>"
      +'<div class="addrow"><input id="b18JDate" type="date" value="'+today()+'"><select id="b18JDebit">'+opts(names)+'</select><select id="b18JCredit">'+opts(names)+'</select>'
      +'<input id="b18JAmt" type="number" placeholder="Amount"><input id="b18JNar" placeholder="Narration">'
      +'<button type="button" class="mainbtn" id="b18JAdd">➕ Post journal</button></div><p class="meta" id="b18JMsg"></p>'
      +"<h4>🔒 Period lock, fiscal year &amp; tax country</h4>"
      +'<div class="addrow"><label class="meta">Lock entries on/before <input id="b18Lock" type="date" value="'+esc(settings.periodLock)+'"></label>'
      +'<label class="meta">Fiscal year starts (MM-DD) <input id="b18Fiscal" value="'+esc(settings.fiscalStart)+'" placeholder="07-01"></label>'
      +'<input id="b18TaxCountry" value="'+esc(settings.taxCountry)+'" placeholder="Country — tax name">'
      +'<button type="button" class="tab" id="b18AcctSave">💾 Save settings</button></div>'
      +"<h4>💱 Foreign currency gain / loss</h4>"
      +'<div class="addrow"><input id="b18FxForeign" type="number" placeholder="Foreign amount"><input id="b18FxBook" type="number" placeholder="Book rate"><input id="b18FxNow" type="number" placeholder="Rate now">'
      +'<button type="button" class="tab" id="b18FxGo">🧮 Calculate</button></div><p class="meta" id="b18FxMsg"></p>'
      +'<div class="addrow"><button type="button" class="tab" id="b18CoaCsv">⬇️ Export chart of accounts (CSV)</button>'
      +'<button type="button" class="tab" onclick="window.print()">🖨️ Print accounting</button></div>');
    document.getElementById("b18CoaAdd").onclick=function(){
      var code=val("b18CoaCode").trim(),name=val("b18CoaName").trim();
      if(!code||!name){alert("⚠️ Enter account code and name.");return;}
      if(coa.some(function(a){return a.code===code||a.name.toLowerCase()===name.toLowerCase();})){alert("⚠️ This code or account already exists.");return;}
      coa.push({code:code,name:name,type:val("b18CoaType")});set("bms18_coa",coa);audit("Account added",code+" "+name);location.reload();
    };
    document.getElementById("b18JAdd").onclick=async function(){
      var d=val("b18JDate"),amt=num(val("b18JAmt")),dr=val("b18JDebit"),cr=val("b18JCredit"),msg=document.getElementById("b18JMsg");
      if(!d||amt<=0){msg.textContent="⚠️ Enter date and amount above zero.";return;}
      if(dr===cr){msg.textContent="⚠️ Debit and credit account cannot be the same.";return;}
      if(settings.periodLock&&d<=settings.periodLock){msg.textContent="⛔ Period locked on/before "+settings.periodLock+". Entry refused.";return;}
      var ok=await confirmCalc("📒 Journal — calculation","Debit <b>"+esc(dr)+"</b> "+M(amt)+"<br>Credit <b>"+esc(cr)+"</b> "+M(amt)+"<br>Balanced ✅","Approve & post");
      if(!ok)return;
      if(window.BMS)BMS.store("journal").add({entry_date:d,narration:val("b18JNar")||"Manual journal v18",debit_account:dr,credit_account:cr,amount:amt});
      audit("Manual journal posted",dr+" / "+cr+" "+amt);msg.textContent="✅ Journal posted. Refresh to see it in journal + trial balance.";
    };
    document.getElementById("b18AcctSave").onclick=function(){
      settings={periodLock:val("b18Lock"),fiscalStart:val("b18Fiscal")||"07-01",taxCountry:val("b18TaxCountry")};
      set("bms18_acct",settings);audit("Accounting settings saved",JSON.stringify(settings));alert("✅ Saved. Period lock: "+(settings.periodLock||"off")+" · Fiscal year starts "+settings.fiscalStart+" · Tax: "+settings.taxCountry);
    };
    document.getElementById("b18FxGo").onclick=function(){
      var f=num(val("b18FxForeign")),b=num(val("b18FxBook")),n=num(val("b18FxNow")),msg=document.getElementById("b18FxMsg");
      if(f<=0||b<=0||n<=0){msg.textContent="⚠️ Enter foreign amount, book rate and rate now.";return;}
      var diff=f*(n-b);msg.textContent=(diff>=0?"✅ Gain ":"⚠️ Loss ")+M(Math.abs(diff))+" (book "+M(f*b)+" → now "+M(f*n)+"). Owner-entered rates; no live rate guessed.";
    };
    document.getElementById("b18CoaCsv").onclick=function(){if(window.BMS)BMS.csv("bms-chart-of-accounts.csv",["Code","Account","Type"],coa.map(function(a){return[a.code,a.name,a.type];}));};
  }

  /* ---------- Inventory v18: warehouse, transfer, FIFO, scan, adjustment, auto-PO ---------- */
  function inventory18(){
    var prods=real("products"),branches=real("branches").map(function(b){return b.name;});
    var whNames=["Main Warehouse"].concat(branches);
    var wh=get("bms18_warehouse",{});
    var whBody=prods.map(function(p){
      var map=wh[p.id]||{};var total=Object.keys(map).reduce(function(a,k){return a+num(map[k]);},0);
      return"<tr><td>"+esc(p.name)+"</td><td>"+num(p.stock_qty)+"</td><td>"+whNames.map(function(w){return esc(w)+": <b>"+num(map[w])+"</b>";}).join(" · ")+"</td><td>"+(total===num(p.stock_qty)?"✅":"⚠️ set warehouse qty")+"</td></tr>";
    }).join("");
    var layers=[];
    get("bms17_pos",[]).filter(function(p){return String(p.status||"").indexOf("Received")===0;}).forEach(function(p){layers.push({product:p.product,qty:num(p.qty),cost:num(p.cost),date:String(p.status).slice(9)});});
    var fifoBody=prods.map(function(p){
      var ls=layers.filter(function(l){return l.product===p.name;});
      var qty=num(p.stock_qty),remaining=qty,value=0;
      ls.slice().reverse().forEach(function(l){var take=Math.min(remaining,l.qty);value+=take*l.cost;remaining-=take;});
      if(remaining>0)value+=remaining*num(p.cost_price);
      return"<tr><td>"+esc(p.name)+"</td><td>"+qty+"</td><td>"+M(qty*num(p.cost_price))+"</td><td><b>"+M(value)+"</b></td><td>"+(ls.length?ls.length+" GRN layer(s)":"no GRN layer — avg cost used")+"</td></tr>";
    }).join("");
    var expBody=prods.filter(function(p){return p.expiry_date||p.batch_no;}).map(function(p){
      var soon=p.expiry_date&&p.expiry_date<=new Date(Date.now()+30*86400000).toISOString().slice(0,10);
      return"<tr><td>"+esc(p.name)+"</td><td>"+esc(p.batch_no||"—")+"</td><td>"+esc(p.expiry_date||"—")+"</td><td>"+(soon?"⚠️ Expiring in 30 days":"✅")+"</td></tr>";
    }).join("");
    panel("bms18Inventory",
      "<h3>🏭 "+esc(tr("Warehouse stock, FIFO &amp; transfers","گودام اسٹاک اور منتقلی","गोदाम स्टॉक और ट्रांसफर","مخزون المستودع والتحويلات"))+"</h3>"
      +'<p class="meta">Per-warehouse quantities on this device, branch transfer with calculation + approval, FIFO valuation view from received purchase orders (GRN layers), batch/expiry watch. Hardware barcode scanner: Coming Soon; camera scan works only if your browser supports it.</p>'
      +tbl(["Product","Total stock","Warehouse / branch qty","Check"],whBody,"No products yet.")
      +'<div class="addrow"><select id="b18WhProduct">'+prods.map(function(p){return'<option value="'+esc(p.id)+'">'+esc(p.name)+"</option>";}).join("")+'</select>'
      +'<select id="b18WhFrom">'+opts(whNames)+'</select><select id="b18WhTo">'+opts(whNames)+'</select>'
      +'<input id="b18WhQty" type="number" placeholder="Transfer qty"><button type="button" class="mainbtn" id="b18WhGo">🔁 Transfer stock</button></div>'
      +'<div class="addrow"><select id="b18WhSetProduct">'+prods.map(function(p){return'<option value="'+esc(p.id)+'">'+esc(p.name)+"</option>";}).join("")+'</select>'
      +'<select id="b18WhSetName">'+opts(whNames)+'</select><input id="b18WhSetQty" type="number" placeholder="Qty in this warehouse">'
      +'<button type="button" class="tab" id="b18WhSet">💾 Set warehouse qty</button></div><p class="meta" id="b18WhMsg"></p>'
      +"<h4>💎 FIFO vs average valuation</h4>"+tbl(["Product","Qty","Average value","FIFO value","Layers"],fifoBody,"No products yet.")
      +"<h4>🧪 Batch / expiry watch</h4>"+tbl(["Product","Batch","Expiry","Status"],expBody,"No batch/expiry recorded. Add batch_no / expiry_date by CSV import below.")
      +"<h4>📷 Barcode / SKU scan</h4>"
      +'<div class="addrow"><input id="b18ScanCode" placeholder="Scan or type barcode / SKU"><button type="button" class="tab" id="b18ScanGo">🔎 Find product</button>'
      +'<button type="button" class="tab" id="b18CamGo">📷 Camera scan</button></div><p class="meta" id="b18ScanMsg"></p>'
      +"<h4>🛠️ Stock adjustment (approval)</h4>"
      +'<div class="addrow"><select id="b18AdjProduct">'+prods.map(function(p){return'<option value="'+esc(p.id)+'">'+esc(p.name)+" (stock "+num(p.stock_qty)+")</option>";}).join("")+'</select>'
      +'<input id="b18AdjQty" type="number" placeholder="+ add / − remove"><input id="b18AdjReason" placeholder="Reason (damage, count, theft…)">'
      +'<button type="button" class="tab" id="b18AdjGo">✅ Approve adjustment</button></div>'
      +"<h4>🛒 Auto purchase orders from reorder level</h4>"
      +'<div class="addrow"><button type="button" class="tab" id="b18AutoPo">🧾 Create POs for low stock</button></div><p class="meta" id="b18PoMsg"></p>'
      +'<div id="b18ImportProducts"></div>');
    var msg=document.getElementById("b18WhMsg");
    document.getElementById("b18WhSet").onclick=function(){
      var id=val("b18WhSetProduct"),w=val("b18WhSetName"),q=num(val("b18WhSetQty"));
      if(!id||q<0){msg.textContent="⚠️ Choose product and qty zero or more.";return;}
      wh[id]=wh[id]||{};wh[id][w]=q;set("bms18_warehouse",wh);audit("Warehouse qty set",w+" "+q);msg.textContent="✅ Saved. Refresh to see warehouse check.";
    };
    document.getElementById("b18WhGo").onclick=async function(){
      var id=val("b18WhProduct"),from=val("b18WhFrom"),to=val("b18WhTo"),q=num(val("b18WhQty"));
      var p=prods.filter(function(x){return x.id===id;})[0];
      if(!p||q<=0||from===to){msg.textContent="⚠️ Choose product, different warehouses and qty above zero.";return;}
      wh[id]=wh[id]||{};if(num(wh[id][from])<q){msg.textContent="⚠️ Only "+num(wh[id][from])+" in "+from+". Set warehouse qty first.";return;}
      var ok=await confirmCalc("🔁 Transfer — calculation",esc(p.name)+": <b>"+q+"</b> from "+esc(from)+" → "+esc(to)+"<br>Total stock stays "+num(p.stock_qty)+".","Approve transfer");
      if(!ok)return;
      wh[id][from]=num(wh[id][from])-q;wh[id][to]=num(wh[id][to])+q;set("bms18_warehouse",wh);
      if(window.BMS)BMS.store("stock_moves").add({product_name:p.name,move_type:"transfer",qty:q,reason:from+" → "+to,branch:to});
      audit("Stock transfer",p.name+" "+q+" "+from+"→"+to);msg.textContent="✅ Transferred. Refresh to see new warehouse quantities.";
    };
    document.getElementById("b18ScanGo").onclick=function(){
      var code=val("b18ScanCode").trim().toLowerCase(),m=document.getElementById("b18ScanMsg");
      var hit=prods.filter(function(p){return String(p.barcode||"").toLowerCase()===code||String(p.name||"").toLowerCase()===code;})[0];
      m.textContent=hit?"✅ "+hit.name+" · stock "+num(hit.stock_qty)+" · sale "+M(hit.sale_price):"⚠️ No product with this barcode/SKU. Add it above or import CSV.";
    };
    document.getElementById("b18CamGo").onclick=async function(){
      var m=document.getElementById("b18ScanMsg");
      if(!("BarcodeDetector" in window)||!navigator.mediaDevices){m.textContent="⚠️ Camera barcode scan is not supported in this browser. Type/scan with a USB scanner into the box — hardware scanner connection: Coming Soon.";return;}
      try{
        var stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});
        var video=document.createElement("video");video.srcObject=stream;video.setAttribute("playsinline","");video.style.cssText="width:100%;max-width:420px;border-radius:12px";m.after(video);await video.play();
        var det=new BarcodeDetector();var tries=0;
        var timer=setInterval(async function(){
          tries++;try{var codes=await det.detect(video);if(codes&&codes[0]){document.getElementById("b18ScanCode").value=codes[0].rawValue;clearInterval(timer);stream.getTracks().forEach(function(t){t.stop();});video.remove();document.getElementById("b18ScanGo").click();}}catch(e){}
          if(tries>40){clearInterval(timer);stream.getTracks().forEach(function(t){t.stop();});video.remove();m.textContent="⚠️ No barcode seen. Try again or type the code.";}
        },300);
      }catch(e){m.textContent="⚠️ Camera permission refused. Type the barcode instead.";}
    };
    document.getElementById("b18AdjGo").onclick=async function(){
      var id=val("b18AdjProduct"),q=num(val("b18AdjQty")),reason=val("b18AdjReason").trim();
      var p=prods.filter(function(x){return x.id===id;})[0];
      if(!p||!q||!reason){msg.textContent="⚠️ Choose product, adjustment qty and reason.";return;}
      var next=num(p.stock_qty)+q;if(next<0){msg.textContent="⚠️ Stock cannot go below zero.";return;}
      var ok=await confirmCalc("🛠️ Stock adjustment — calculation",esc(p.name)+": "+num(p.stock_qty)+" → <b>"+next+"</b><br>Reason: "+esc(reason)+"<br>Value change: "+M(q*num(p.cost_price)),"Approve adjustment");
      if(!ok||!window.BMS)return;
      BMS.store("products").update(id,{stock_qty:next});
      BMS.store("stock_moves").add({product_name:p.name,move_type:q>0?"in":"out",qty:Math.abs(q),reason:"Adjustment: "+reason,branch:""});
      audit("Stock adjustment",p.name+" "+q+" "+reason);msg.textContent="✅ Adjustment saved. Refresh to see stock.";
    };
    document.getElementById("b18AutoPo").onclick=async function(){
      var low=prods.filter(function(p){return !p.is_service&&num(p.stock_qty)<=num(p.reorder_level);});
      var m=document.getElementById("b18PoMsg");
      if(!low.length){m.textContent="✅ No low-stock products. Nothing to order.";return;}
      var total=low.reduce(function(a,p){return a+Math.max(num(p.reorder_level)*2-num(p.stock_qty),1)*num(p.cost_price);},0);
      var ok=await confirmCalc("🛒 Auto PO — calculation","Create <b>"+low.length+"</b> purchase order(s)?<br>Estimated total: <b>"+M(total)+"</b><br>Stock changes only when you receive (GRN).","Approve & create POs");
      if(!ok)return;
      var pos=get("bms17_pos",[]);
      low.forEach(function(p,i){pos.unshift({no:"PO-"+Date.now().toString(36).toUpperCase()+"-"+i,supplier:"To confirm",product:p.name,product_id:p.id,qty:Math.max(num(p.reorder_level)*2-num(p.stock_qty),1),cost:num(p.cost_price),status:"Open"});});
      set("bms17_pos",pos);audit("Auto POs created",low.length+" POs "+M(total));
      m.textContent="✅ "+low.length+" purchase order(s) created. Refresh — receive them in Purchase order → GRN panel.";
    };
    importWizard("b18ImportProducts","Import products (CSV)",function(o){
      var name=pick(o,["name","product_name","product"]);if(!name)return null;
      return{name:name,category:pick(o,["category"]),barcode:pick(o,["barcode","sku"]),unit:pick(o,["unit"])||"pcs",
        cost_price:num(pick(o,["cost_price","cost"])),sale_price:num(pick(o,["sale_price","price","sale"])),
        stock_qty:num(pick(o,["stock_qty","stock","qty"])),reorder_level:num(pick(o,["reorder_level","reorder"])),
        batch_no:pick(o,["batch_no","batch"]),expiry_date:pick(o,["expiry_date","expiry"]),is_service:pick(o,["is_service"])==="1"?1:0};
    },"products","name");
  }

  /* ---------- POS v18 ---------- */
  function pos18(){
    var invs=real("invoices").filter(function(r){return String(r.sale_date||"").slice(0,10)===today();});
    var cash=invs.filter(function(r){return String(r.payment_method||"").toLowerCase()==="cash";});
    var cashIn=cash.filter(function(r){return num(r.total)>0;}).reduce(function(a,r){return a+num(r.paid_amount||r.total);},0);
    var cashOut=Math.abs(cash.filter(function(r){return num(r.total)<0;}).reduce(function(a,r){return a+num(r.total);},0));
    var limit=num(get("bms18_pos",{discountLimit:0}).discountLimit);
    panel("bms18Pos",
      "<h3>🧾 "+esc(tr("POS controls: exchange, drawer &amp; discount limit","POS کنٹرول","POS नियंत्रण","ضوابط نقطة البيع"))+"</h3>"
      +'<p class="meta">Fast billing is above. Card terminal: Coming Soon (connection phase). Offline: sales save on this device first and sync when signed in/online — check the sync note at top before closing the counter.</p>'
      +"<h4>💵 Cash drawer today</h4><p>Cash in: <b>"+M(cashIn)+"</b> · Cash returns out: <b>"+M(cashOut)+"</b> · Expected drawer: <b>"+M(cashIn-cashOut)+"</b> · Bills today: <b>"+invs.length+"</b></p>"
      +"<h4>🔁 Exchange calculation</h4>"
      +'<div class="addrow"><input id="b18ExOld" type="number" placeholder="Returned item value"><input id="b18ExNew" type="number" placeholder="New item value">'
      +'<button type="button" class="tab" id="b18ExGo">🧮 Calculate exchange</button></div><p class="meta" id="b18ExMsg"></p>'
      +"<h4>🏷️ Discount approval limit</h4>"
      +'<div class="addrow"><input id="b18DiscLimit" type="number" value="'+limit+'" placeholder="Max discount without approval">'
      +'<button type="button" class="tab" id="b18DiscSave">💾 Save limit</button></div>'
      +'<p class="meta">Discount above this limit asks for approval calculation before charging. 0 = no limit set.</p>');
    document.getElementById("b18ExGo").onclick=function(){
      var o=num(val("b18ExOld")),n=num(val("b18ExNew")),m=document.getElementById("b18ExMsg"),d=n-o;
      m.textContent=d>0?"✅ Customer pays extra "+M(d)+".":d<0?"✅ Refund / credit to customer "+M(Math.abs(d))+".":"✅ Equal exchange — nothing to pay.";
    };
    document.getElementById("b18DiscSave").onclick=function(){set("bms18_pos",{discountLimit:num(val("b18DiscLimit"))});audit("POS discount limit",val("b18DiscLimit"));alert("✅ Discount limit saved.");};
    var charge=document.getElementById("posCharge");
    if(charge)charge.addEventListener("click",function(e){
      var lim=num(get("bms18_pos",{discountLimit:0}).discountLimit),disc=num(val("posDisc"));
      if(lim>0&&disc>lim&&!charge.dataset.b18Approved){
        e.preventDefault();e.stopImmediatePropagation();
        confirmCalc("🏷️ Discount approval — calculation","Discount <b>"+M(disc)+"</b> is above your limit <b>"+M(lim)+"</b>.<br>Approve this discount before charging?","Approve discount").then(function(ok){
          if(ok){charge.dataset.b18Approved="1";charge.click();delete charge.dataset.b18Approved;}
        });
      }
    },true);
  }

  /* ---------- HRMS + Payroll v18 ---------- */
  function hrms18(){
    var emps=real("employees"),leave=real("leave"),att=real("attendance");
    var entitlement=num(get("bms18_hr",{leaveDays:24}).leaveDays);
    var balBody=emps.map(function(e){
      var used=leave.filter(function(l){return (l.member_name===e.full_name||l.member_id===e.id)&&String(l.status||"").toLowerCase()==="approved";})
        .reduce(function(a,l){var d=(new Date(l.to_date)-new Date(l.from_date))/86400000+1;return a+(isNaN(d)?0:Math.max(d,0));},0);
      var present=att.filter(function(a){return (a.member_name===e.full_name||a.member_id===e.id)&&String(a.status||"").toLowerCase()==="present";}).length;
      return"<tr><td>"+esc(e.full_name)+"</td><td>"+esc(e.department||"—")+"</td><td>"+present+"</td><td>"+used+"</td><td><b>"+Math.max(entitlement-used,0)+"</b></td></tr>";
    }).join("");
    var rec=get("bms18_recruitment",[]);
    panel("bms18Hrms",
      "<h3>🧑‍💼 "+esc(tr("Employee file, leave balance &amp; recruitment","ملازم فائل اور چھٹی بیلنس","कर्मचारी फ़ाइल और छुट्टी शेष","ملف الموظف ورصيد الإجازة"))+"</h3>"
      +'<p class="meta">Biometric attendance: Coming Soon (hardware connection). Manual + CSV attendance works today.</p>'
      +'<div class="addrow"><label class="meta">Yearly leave entitlement (days) <input id="b18LeaveDays" type="number" value="'+entitlement+'"></label>'
      +'<button type="button" class="tab" id="b18LeaveSave">💾 Save</button></div>'
      +tbl(["Employee","Department","Present days (records)","Approved leave used","Leave balance"],balBody,"No employees yet. Add or import employees below.")
      +"<h4>🎯 Recruitment &amp; appraisal notes</h4>"
      +'<div class="addrow"><input id="b18RecName" placeholder="Candidate / employee"><input id="b18RecRole" placeholder="Role"><select id="b18RecStage">'+opts(["Applied","Interview","Trial","Hired","Appraisal due","Appraised","Rejected"])+'</select>'
      +'<input id="b18RecNote" placeholder="Note"><button type="button" class="tab" id="b18RecAdd">➕ Add</button></div><div id="b18RecList"></div>'
      +'<div id="b18ImportEmployees"></div><div id="b18ImportAttendance"></div>');
    function recList(){
      document.getElementById("b18RecList").innerHTML=tbl(["Name","Role","Stage","Note"],get("bms18_recruitment",[]).map(function(r){
        return"<tr><td>"+esc(r.name)+"</td><td>"+esc(r.role)+"</td><td>"+esc(r.stage)+"</td><td>"+esc(r.note)+"</td></tr>";}).join(""),"No recruitment/appraisal records yet.");
    }
    recList();
    document.getElementById("b18LeaveSave").onclick=function(){set("bms18_hr",{leaveDays:num(val("b18LeaveDays"))});location.reload();};
    document.getElementById("b18RecAdd").onclick=function(){
      var name=val("b18RecName").trim();if(!name){alert("⚠️ Enter name.");return;}
      rec.unshift({name:name,role:val("b18RecRole"),stage:val("b18RecStage"),note:val("b18RecNote"),at:today()});
      set("bms18_recruitment",rec);audit("Recruitment/appraisal",name);recList();
    };
    importWizard("b18ImportEmployees","Import employees (CSV)",function(o){
      var name=pick(o,["full_name","name","employee"]);if(!name)return null;
      return{full_name:name,department:pick(o,["department","dept"]),job_title:pick(o,["job_title","title","role"]),
        phone:pick(o,["phone","mobile"]),monthly_salary:num(pick(o,["monthly_salary","salary"])),status:pick(o,["status"])||"active"};
    },"employees","full_name / name");
    importWizard("b18ImportAttendance","Import attendance (CSV)",function(o){
      var name=pick(o,["member_name","name","employee"]),date=pick(o,["att_date","date"]);if(!name||!date)return null;
      return{member_name:name,att_date:date,status:pick(o,["status"])||"present",check_in:pick(o,["check_in","in"]),check_out:pick(o,["check_out","out"])};
    },"attendance","name + date");
  }
  function payroll18(){
    var pays=real("payroll");
    panel("bms18Payroll",
      "<h3>🏦 "+esc(tr("Salary bank file &amp; country payroll fields","تنخواہ بینک فائل","वेतन बैंक फ़ाइल","ملف رواتب البنك"))+"</h3>"
      +'<p class="meta">Pakistan income tax / EOBI fields are in payroll above (owner-entered rates — BMS never guesses tax law). For another country, write its deduction names here and use the same calculation + approval flow. Bank auto-transfer: Coming Soon (bank connection).</p>'
      +'<div class="addrow"><input id="b18PayCountry" value="'+esc(get("bms18_payroll",{country:"Pakistan — Income Tax, EOBI"}).country)+'" placeholder="Country — deduction names">'
      +'<button type="button" class="tab" id="b18PaySave">💾 Save</button></div>'
      +'<div class="addrow"><button type="button" class="mainbtn" id="b18BankCsv">⬇️ Salary bank file (CSV)</button>'
      +'<button type="button" class="tab" onclick="window.print()">🖨️ Print payslips / payroll</button></div>'
      +"<p>Payroll records: <b>"+pays.length+"</b> · Approved net pay total: <b>"+M(pays.filter(function(p){return p.status==="approved";}).reduce(function(a,p){return a+num(p.net_pay);},0))+"</b></p>");
    document.getElementById("b18PaySave").onclick=function(){set("bms18_payroll",{country:val("b18PayCountry")});alert("✅ Saved.");};
    document.getElementById("b18BankCsv").onclick=function(){
      if(window.BMS)BMS.csv("bms-salary-bank-file.csv",["Employee","Month","Net pay","Status"],
        pays.map(function(p){return[p.member_name||"",p.month||"",num(p.net_pay),p.status||""];}).filter(function(r){return r[2]>0;}));
      audit("Salary bank file exported",pays.length+" records");
    };
  }

  /* ---------- Booking v18 ---------- */
  function booking18(){
    var books=real("bookings");
    var now=new Date(),y=now.getFullYear(),mo=now.getMonth();
    var first=new Date(y,mo,1),days=new Date(y,mo+1,0).getDate(),cells="";
    for(var i=0;i<first.getDay();i++)cells+="<td></td>";
    for(var d=1;d<=days;d++){
      var ds=y+"-"+String(mo+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
      var count=books.filter(function(b){return String(b.appt_date||"").slice(0,10)===ds;}).length;
      cells+='<td style="text-align:center;'+(ds===today()?"background:var(--bms-bg1,#e8f6ef);font-weight:bold":"")+'">'+d+(count?"<br><b>"+count+" 📅</b>":"")+"</td>";
      if((first.getDay()+d)%7===0)cells+="</tr><tr>";
    }
    var noShow=books.filter(function(b){return String(b.status||"").toLowerCase().indexOf("no")>=0;});
    panel("bms18Booking",
      "<h3>🗓️ "+esc(tr("Booking calendar &amp; no-show tracking","بکنگ کیلنڈر","बुकिंग कैलेंडर","تقويم الحجوزات"))+"</h3>"
      +'<p class="meta">This month at a glance. Public booking page + auto WhatsApp reminder via SCMS: Coming Soon (Meta/company connection). Reminder queue + copy-ready message is in the panel above.</p>'
      +'<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th></tr></thead><tbody><tr>'+cells+"</tr></tbody></table></div>"
      +"<p>Bookings: <b>"+books.length+"</b> · No-shows recorded: <b>"+noShow.length+"</b> · Today: <b>"+books.filter(function(b){return String(b.appt_date||"").slice(0,10)===today();}).length+"</b></p>"
      +'<div class="addrow"><select id="b18NoShowSel">'+books.map(function(b){return'<option value="'+esc(b.id)+'">'+esc((b.appt_date||"")+" "+(b.customer_name||"")+" — "+(b.service_name||""))+"</option>";}).join("")+'</select>'
      +'<input id="b18Resource" placeholder="Room / chair / resource"><button type="button" class="tab" id="b18NoShowGo">🚫 Mark no-show</button>'
      +'<button type="button" class="tab" id="b18ResourceGo">🏠 Assign resource</button></div><p class="meta" id="b18BookMsg"></p>');
    var msg=document.getElementById("b18BookMsg");
    document.getElementById("b18NoShowGo").onclick=function(){
      var id=val("b18NoShowSel");if(!id||!window.BMS){msg.textContent="⚠️ No booking to mark.";return;}
      BMS.store("bookings").update(id,{status:"no-show"});audit("Booking no-show",id);msg.textContent="✅ Marked no-show. Refresh to see count.";
    };
    document.getElementById("b18ResourceGo").onclick=function(){
      var id=val("b18NoShowSel"),r=val("b18Resource").trim();
      if(!id||!r){msg.textContent="⚠️ Choose booking and write room/resource.";return;}
      var map=get("bms18_resources",{});map[id]=r;set("bms18_resources",map);audit("Resource assigned",r);msg.textContent="✅ Resource assigned: "+r;
    };
  }

  /* ---------- Branches / Reports / Sales v18 ---------- */
  function branches18(){
    var branches=real("branches"),invs=real("invoices"),prods=real("products"),emps=real("employees");
    var names=branches.map(function(b){return b.name;});if(!names.length)names=["Main"];
    var body=names.map(function(n){
      var sales=invs.filter(function(r){return (r.branch||"Main")===n||(!r.branch&&n==="Main");}).reduce(function(a,r){return a+num(r.total);},0);
      var stock=prods.filter(function(p){return (p.branch||"Main")===n||(!p.branch&&n==="Main");}).reduce(function(a,p){return a+num(p.stock_qty)*num(p.cost_price);},0);
      var staff=emps.filter(function(e){return (e.branch||"Main")===n||(!e.branch&&n==="Main");}).length;
      return"<tr><td>"+esc(n)+"</td><td><b>"+M(sales)+"</b></td><td>"+M(stock)+"</td><td>"+staff+"</td></tr>";
    }).join("");
    panel("bms18Branches",
      "<h3>🏢 "+esc(tr("Branch compare: sales, stock value, staff","برانچ موازنہ","शाखा तुलना","مقارنة الفروع"))+"</h3>"
      +'<p class="meta">Records without a branch count under Main. Stock transfer between warehouses/branches: Inventory page → Warehouse panel (calculation + approval).</p>'
      +tbl(["Branch","Sales total","Stock value","Staff"],body,"No branches yet. Add branches above.")
      +'<div class="addrow"><a class="tab" href="/inventory.html" style="text-decoration:none">🔁 Transfer stock in Inventory</a></div>');
  }
  function reports18(){
    var invs=real("invoices"),exps=real("expenses"),prods=real("products");
    var sales=invs.reduce(function(a,r){return a+num(r.total);},0),exp=exps.reduce(function(a,r){return a+num(r.amount);},0);
    var recv=invs.reduce(function(a,r){return a+Math.max(num(r.total)-num(r.paid_amount),0);},0);
    var low=prods.filter(function(p){return !p.is_service&&num(p.stock_qty)<=num(p.reorder_level);}).length;
    panel("bms18Reports",
      "<h3>📊 "+esc(tr("KPI dashboard &amp; custom report builder","KPI اور کسٹم رپورٹ","KPI और कस्टम रिपोर्ट","مؤشرات وتقارير مخصصة"))+"</h3>"
      +'<div class="kpis">'
      +'<div class="panel"><b>'+M(sales)+'</b><br><span class="meta">Sales total</span></div>'
      +'<div class="panel"><b>'+M(exp)+'</b><br><span class="meta">Expenses total</span></div>'
      +'<div class="panel"><b>'+M(sales-exp)+'</b><br><span class="meta">Sales − expenses</span></div>'
      +'<div class="panel"><b>'+M(recv)+'</b><br><span class="meta">Money to receive</span></div>'
      +'<div class="panel"><b>'+low+'</b><br><span class="meta">Low-stock products</span></div></div>'
      +"<h4>🛠️ Custom report</h4>"
      +'<div class="addrow"><select id="b18RepCol">'+opts(["invoices","expenses","products","employees","bookings","payroll"])+'</select>'
      +'<input id="b18RepGroup" placeholder="Group by field e.g. payment_method / category / branch">'
      +'<input id="b18RepSum" placeholder="Sum field e.g. total / amount / stock_qty">'
      +'<button type="button" class="mainbtn" id="b18RepGo">📊 Build report</button></div><div id="b18RepBox"></div>'
      +'<div id="b18Backup"></div>');
    document.getElementById("b18RepGo").onclick=function(){
      var col=val("b18RepCol"),g=val("b18RepGroup").trim(),s=val("b18RepSum").trim(),box=document.getElementById("b18RepBox");
      if(!g||!s){box.innerHTML='<p class="meta">⚠️ Write group-by field and sum field. Examples: invoices → payment_method + total.</p>';return;}
      var groups={};real(col).forEach(function(r){var k=String(r[g]==null||r[g]===""?"(blank)":r[g]);groups[k]=groups[k]||{count:0,sum:0};groups[k].count++;groups[k].sum+=num(r[s]);});
      var keys=Object.keys(groups).sort();
      box.innerHTML=tbl([g,"Records","Sum of "+s],keys.map(function(k){return"<tr><td>"+esc(k)+"</td><td>"+groups[k].count+"</td><td><b>"+M(groups[k].sum)+"</b></td></tr>";}).join(""),"No records in "+col+".")
        +'<div class="addrow"><button type="button" class="tab" id="b18RepCsv">⬇️ Export this report (CSV)</button></div>';
      document.getElementById("b18RepCsv").onclick=function(){if(window.BMS)BMS.csv("bms-custom-report.csv",[g,"Records","Sum "+s],keys.map(function(k){return[k,groups[k].count,groups[k].sum];}));};
    };
    backupPanel("b18Backup");
  }
  function backupPanel(mountId){
    var mount=document.getElementById(mountId);if(!mount)return;
    mount.innerHTML="<h4>💾 Full backup / restore (this device)</h4>"
      +'<p class="meta">Export every BMS record + setting on this device as one JSON file. Restore shows a preview first and needs approval. Cloud backup: Coming Soon — keep this file safe; lost device without backup = lost local data.</p>'
      +'<div class="addrow"><button type="button" class="mainbtn" id="b18BackupGo">⬇️ Export full backup</button>'
      +'<input type="file" id="b18RestoreFile" accept=".json,application/json" aria-label="Restore backup JSON"></div><div id="b18RestoreBox"></div><p class="meta" id="b18BackupMsg"></p>';
    document.getElementById("b18BackupGo").onclick=function(){
      var data={app:"BMS",version:"bms-v22",exported_at:new Date().toISOString(),keys:{}};
      for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&/^(bms|lm_theme|lang)/.test(k))data.keys[k]=localStorage.getItem(k);}
      var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
      a.download="bms-backup-"+today()+".json";a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
      audit("Full backup exported",Object.keys(data.keys).length+" keys");
      document.getElementById("b18BackupMsg").textContent="✅ Backup exported ("+Object.keys(data.keys).length+" keys). Keep it in a safe place.";
    };
    document.getElementById("b18RestoreFile").onchange=function(){
      var f=this.files&&this.files[0];if(!f)return;var rd=new FileReader();
      rd.onload=function(){
        var box=document.getElementById("b18RestoreBox");
        try{
          var data=JSON.parse(rd.result);
          if(!data||data.app!=="BMS"||!data.keys)throw new Error("not BMS backup");
          var keys=Object.keys(data.keys);
          box.innerHTML="<p>Backup from <b>"+esc(data.exported_at||"")+"</b> · Keys: <b>"+keys.length+"</b></p>"
            +'<div class="addrow"><button type="button" class="mainbtn" id="b18RestoreGo">✅ Approve &amp; restore</button></div>';
          document.getElementById("b18RestoreGo").onclick=async function(){
            var ok=await confirmCalc("💾 Restore — calculation","Restore <b>"+keys.length+"</b> keys?<br>Current device data with the same keys will be replaced. Export a fresh backup first if unsure.","Approve restore");
            if(!ok)return;
            keys.forEach(function(k){try{localStorage.setItem(k,data.keys[k]);}catch(e){}});
            audit("Backup restored",keys.length+" keys");alert("✅ Restored. Page will reload.");location.reload();
          };
        }catch(e){box.innerHTML='<p class="meta">⚠️ This is not a valid BMS backup file.</p>';}
      };
      rd.readAsText(f);
    };
  }
  function sales18(){
    var quotes=get("bms18_quotes",[]),recurring=get("bms18_recurring",[]),credits=get("bms18_credits",[]);
    panel("bms18Sales",
      "<h3>🧾 "+esc(tr("Quotations, recurring invoices &amp; credit notes","کوٹیشن اور کریڈٹ نوٹ","कोटेशन और क्रेडिट नोट","عروض الأسعار وإشعارات الائتمان"))+"</h3>"
      +'<p class="meta">The sales documents Zoho Books / QuickBooks / Xero give. Convert a quotation only after calculation + approval; recurring templates remind you — auto-charge needs payment connection (Coming Soon).</p>'
      +"<h4>📄 Quotation</h4>"
      +'<div class="addrow"><input id="b18QCustomer" placeholder="Customer"><input id="b18QItem" placeholder="Item / service"><input id="b18QQty" type="number" placeholder="Qty"><input id="b18QPrice" type="number" placeholder="Price">'
      +'<button type="button" class="tab" id="b18QAdd">➕ Save quotation</button></div><div id="b18QList"></div>'
      +"<h4>🔁 Recurring invoice template</h4>"
      +'<div class="addrow"><input id="b18RCustomer" placeholder="Customer"><input id="b18RAmount" type="number" placeholder="Amount"><select id="b18RFreq">'+opts(["Monthly","Quarterly","Yearly"])+'</select><input id="b18RNext" type="date">'
      +'<button type="button" class="tab" id="b18RAdd">➕ Save template</button></div><div id="b18RList"></div>'
      +"<h4>↩️ Credit note</h4>"
      +'<div class="addrow"><input id="b18CCustomer" placeholder="Customer"><input id="b18CAmount" type="number" placeholder="Credit amount"><input id="b18CReason" placeholder="Reason">'
      +'<button type="button" class="tab" id="b18CAdd">➕ Save credit note</button></div><div id="b18CList"></div><p class="meta" id="b18SalesMsg"></p>');
    var msg=document.getElementById("b18SalesMsg");
    function lists(){
      document.getElementById("b18QList").innerHTML=tbl(["Quote","Customer","Item","Qty × Price","Total","Status",""],get("bms18_quotes",[]).map(function(q,i){
        return"<tr><td>"+esc(q.no)+"</td><td>"+esc(q.customer)+"</td><td>"+esc(q.item)+"</td><td>"+q.qty+" × "+M(q.price)+"</td><td><b>"+M(q.qty*q.price)+"</b></td><td>"+esc(q.status)+"</td><td>"
        +(q.status==="Open"?'<button type="button" class="tab" data-b18conv="'+i+'">🧾 Convert to invoice</button>':"✅")+"</td></tr>";}).join(""),"No quotations yet.");
      document.querySelectorAll("[data-b18conv]").forEach(function(b){b.onclick=async function(){
        var list=get("bms18_quotes",[]),q=list[parseInt(b.getAttribute("data-b18conv"),10)];if(!q||q.status!=="Open")return;
        var total=q.qty*q.price;
        var ok=await confirmCalc("🧾 Convert quotation — calculation",esc(q.customer)+" · "+esc(q.item)+"<br>"+q.qty+" × "+M(q.price)+" = <b>"+M(total)+"</b>","Approve & create invoice");
        if(!ok||!window.BMS)return;
        BMS.store("invoices").add({invoice_no:"INV-"+Date.now().toString(36).toUpperCase(),customer_name:q.customer,sale_date:today(),subtotal:total,discount:0,tax:0,total:total,paid_amount:0,payment_method:"credit",status:"unpaid",channel:"quotation",notes:"Converted from "+q.no,items_json:JSON.stringify([{name:q.item,qty:q.qty,price:q.price}])});
        q.status="Converted "+today();set("bms18_quotes",list);audit("Quotation converted",q.no+" "+M(total));msg.textContent="✅ Invoice created from "+q.no+".";lists();
      };});
      document.getElementById("b18RList").innerHTML=tbl(["Customer","Amount","Every","Next due"],get("bms18_recurring",[]).map(function(r){
        return"<tr><td>"+esc(r.customer)+"</td><td><b>"+M(r.amount)+"</b></td><td>"+esc(r.freq)+"</td><td>"+esc(r.next)+(r.next&&r.next<=today()?" ⚠️ due":"")+"</td></tr>";}).join(""),"No recurring templates yet.");
      document.getElementById("b18CList").innerHTML=tbl(["Credit note","Customer","Amount","Reason","Date"],get("bms18_credits",[]).map(function(c){
        return"<tr><td>"+esc(c.no)+"</td><td>"+esc(c.customer)+"</td><td><b>"+M(c.amount)+"</b></td><td>"+esc(c.reason)+"</td><td>"+esc(c.date)+"</td></tr>";}).join(""),"No credit notes yet.");
    }
    lists();
    document.getElementById("b18QAdd").onclick=function(){
      var c=val("b18QCustomer").trim(),item=val("b18QItem").trim(),qty=num(val("b18QQty")),price=num(val("b18QPrice"));
      if(!c||!item||qty<=0||price<0){msg.textContent="⚠️ Enter customer, item, qty and price.";return;}
      quotes=get("bms18_quotes",[]);quotes.unshift({no:"QT-"+Date.now().toString(36).toUpperCase(),customer:c,item:item,qty:qty,price:price,status:"Open",date:today()});
      set("bms18_quotes",quotes);audit("Quotation saved",c+" "+M(qty*price));lists();
    };
    document.getElementById("b18RAdd").onclick=function(){
      var c=val("b18RCustomer").trim(),amt=num(val("b18RAmount"));
      if(!c||amt<=0){msg.textContent="⚠️ Enter customer and amount.";return;}
      recurring=get("bms18_recurring",[]);recurring.unshift({customer:c,amount:amt,freq:val("b18RFreq"),next:val("b18RNext")});
      set("bms18_recurring",recurring);lists();
    };
    document.getElementById("b18CAdd").onclick=async function(){
      var c=val("b18CCustomer").trim(),amt=num(val("b18CAmount")),reason=val("b18CReason").trim();
      if(!c||amt<=0||!reason){msg.textContent="⚠️ Enter customer, credit amount and reason.";return;}
      var ok=await confirmCalc("↩️ Credit note — calculation","Credit <b>"+M(amt)+"</b> to "+esc(c)+"<br>Reason: "+esc(reason),"Approve credit note");
      if(!ok)return;
      credits=get("bms18_credits",[]);credits.unshift({no:"CN-"+Date.now().toString(36).toUpperCase(),customer:c,amount:amt,reason:reason,date:today()});
      set("bms18_credits",credits);audit("Credit note",c+" "+M(amt));lists();
    };
  }

  /* ---------- Dashboard onboarding + connection checklist; Licence agency switcher ---------- */
  function dashboard18(){
    var checks=[
      ["Choose your business type (Modules)",!!localStorage.getItem("bms4_segment"),"modules.html"],
      ["Add products / services",real("products").length>0,"inventory.html"],
      ["Add employees",real("employees").length>0,"hrms.html"],
      ["Make first sale / invoice",real("invoices").length>0,"pos.html"],
      ["Choose licence (Direct / Pack / White-Label)",!!get("bms15_licence",null),"licence.html"],
      ["Export a backup",get("bms17_audit",[]).some(function(a){return a.action.indexOf("backup")>=0;}),"reports.html"]
    ];
    var done=checks.filter(function(c){return c[1];}).length;
    panel("bms18Onboard",
      "<h3>🚀 "+esc(tr("Start here — setup checklist","یہاں سے شروع کریں","यहाँ से शुरू करें","ابدأ من هنا"))+" ("+done+"/"+checks.length+")</h3>"
      +checks.map(function(c){return'<p>'+(c[1]?"✅":"⬜")+' <a href="/'+c[2]+'">'+esc(c[0])+"</a></p>";}).join("")
      +'<p class="meta">Press <b>Ctrl+K</b> anywhere to search pages and records. Branleash AI is complementary with every licence — no separate AI subscription.</p>'
      +"<h4>🔌 Connection phase — exact owner steps</h4>"
      +"<p>1️⃣ Register company (HiFive Matrix) → 2️⃣ Open business bank account → 3️⃣ Connect payment processor (Visa/Mastercard) → 4️⃣ Meta business verification for WhatsApp/social sending via SCMS → 5️⃣ FBR / bank feed / barcode / card terminal / biometric hardware approvals → 6️⃣ Server licence lock + cloud sync + tested server backup → 7️⃣ One real shop pilot 2–4 weeks → 8️⃣ ISO 27001 / SOC 2 path. Until then checkout is test-mode and these stay labelled Coming Soon — nothing is faked as paid or live.</p>");
  }
  function licence18(){
    var clients=get("bms18_agency_clients",[]);
    panel("bms18Licence",
      "<h3>🏷️ "+esc(tr("Agency clients &amp; white-label switcher","ایجنسی کلائنٹس","एजेंसी ग्राहक","عملاء الوكالة"))+"</h3>"
      +'<p class="meta">Agency white-label: each client sees your name, logo and colour — not Branleash. Switch client here to preview their brand on this device. Custom domain/email + auto-billing: Coming Soon (company → bank → payment connection). Prices are owner-set in Owner Panel, never hard-coded.</p>'
      +'<div class="addrow"><input id="b18ClientName" placeholder="Client business name"><input id="b18ClientBrand" placeholder="Brand name they see">'
      +'<input id="b18ClientColor" type="color" value="#0a7d4f" aria-label="Client brand colour"><button type="button" class="tab" id="b18ClientAdd">➕ Add client</button></div>'
      +'<div id="b18ClientList"></div><p class="meta" id="b18ClientMsg"></p>');
    function list(){
      document.getElementById("b18ClientList").innerHTML=tbl(["Client","Brand they see","Colour",""],get("bms18_agency_clients",[]).map(function(c,i){
        return"<tr><td>"+esc(c.name)+"</td><td>"+esc(c.brand)+'</td><td><span style="display:inline-block;width:18px;height:18px;border-radius:50%;background:'+esc(c.color)+'"></span> '+esc(c.color)+'</td><td><button type="button" class="tab" data-b18switch="'+i+'">👁️ Preview brand</button></td></tr>';
      }).join(""),"No agency clients yet. Add your first client above.");
      document.querySelectorAll("[data-b18switch]").forEach(function(b){b.onclick=function(){
        var c=get("bms18_agency_clients",[])[parseInt(b.getAttribute("data-b18switch"),10)];if(!c)return;
        set("bms15_whitelabel",{brand:c.brand,color:c.color,client:c.name});
        document.documentElement.style.setProperty("--bms-button",c.color);
        document.documentElement.style.setProperty("--bms-heading",c.color);
        document.getElementById("b18ClientMsg").textContent="✅ Previewing "+c.brand+" brand for "+c.name+". Refresh any page — brand applies on every surface.";
        audit("Agency client preview",c.name+" / "+c.brand);
      };});
    }
    list();
    document.getElementById("b18ClientAdd").onclick=function(){
      var name=val("b18ClientName").trim(),brand=val("b18ClientBrand").trim()||name;
      if(!name){alert("⚠️ Enter client business name.");return;}
      clients=get("bms18_agency_clients",[]);clients.unshift({name:name,brand:brand,color:val("b18ClientColor")||"#0a7d4f"});
      set("bms18_agency_clients",clients);audit("Agency client added",name);list();
    };
  }
  function contacts18(){
    panel("bms18Contacts",'<div id="b18ImportContacts"></div>');
    importWizard("b18ImportContacts","Import customers / suppliers (CSV)",function(o){
      var name=pick(o,["name","customer_name","supplier_name","business"]);if(!name)return null;
      return{name:name,phone:pick(o,["phone","mobile"]),email:pick(o,["email"]),type:pick(o,["type"])||"customer",
        address:pick(o,["address"]),notes:pick(o,["notes"])};
    },"leads","name");
  }

  function init(){
    global18();
    var p=page();
    try{
      if(p==="accounting.html")accounting18();
      else if(p==="inventory.html"||p==="services.html")inventory18();
      else if(p==="pos.html")pos18();
      else if(p==="hrms.html")hrms18();
      else if(p==="payroll.html")payroll18();
      else if(p==="booking.html")booking18();
      else if(p==="branches.html")branches18();
      else if(p==="reports.html")reports18();
      else if(p==="campaigns.html")sales18();
      else if(p==="dashboard.html")dashboard18();
      else if(p==="licence.html")licence18();
      else if(p==="contacts.html")contacts18();
    }catch(e){if(window.console)console.warn("BMS v18 panel",e);}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();

/* Contrast fix: light-background banners/badges always carry dark text (dark
   mode used to inherit near-white body text onto pale yellow/green), muted
   text is readable in both themes, checklist links stay clearly visible. */
(function(){try{
  var dark=false; try{dark=localStorage.getItem("lm_dark")==="1";}catch(e){}
  var css=[
    '[style*="#fff3cd"],[style*="#fff8e1"]{color:#4a3800!important}',
    '[style*="#fff3cd"] a,[style*="#fff8e1"] a{color:#7a4d00!important;text-decoration:underline}',
    '[style*="#fdecea"]{color:#5f1a12!important}',
    '[style*="#fdecea"] a{color:#8f2418!important;text-decoration:underline}',
    '[style*="#e6f4ec"],[style*="#e8f6ef"],[style*="#eefaf3"]{color:#14352a!important}',
    '[style*="#e6f4ec"] a,[style*="#e8f6ef"] a,[style*="#eefaf3"] a{color:#0a5c3a!important;text-decoration:underline}',
    'html body .v16-strip,html body .v16-card{color:#14352a!important}',
    'html body .v16-strip span{color:#14352a!important}',
    '#setupList a{font-weight:700;text-decoration:underline}',
    dark ? 'html body .meta,html body .empty,html body .sub,html body .hint,html body .stat span{color:#c9d8cf!important}'
         : 'html body .meta,html body .empty,html body .sub,html body .hint,html body .stat span{color:#3f5047!important}',
    dark ? '::placeholder{color:#9fb3ae!important}' : '::placeholder{color:#5a6b62!important}'
  ].join("\n");
  var st=document.createElement("style"); st.id="bl-contrast-fix"; st.textContent=css;
  (document.head||document.documentElement).appendChild(st);
}catch(e){}})();
