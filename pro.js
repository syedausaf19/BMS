window.__PRO_APP__={id:"bms",name:"BMS",brand:"Branleash",tagline:"BMS · Business Management",
skip:["login.html","reset-password.html","terms.html","index.html","cart.html","channels.html","composer.html","crm.html","inbox.html","planner.html","services.html","social_inbox.html"],
nav:[["dashboard.html","Dashboard"],["command.html","Command Center"],["modules.html","Modules"],["contacts.html","Suppliers & Billing"],["inventory.html","Inventory"],["pos.html","Point of Sale (POS)"],["accounting.html","Accounting"],["campaigns.html","Sales & Invoices"],["booking.html","Appointments & Bookings"],["hrms.html","HRMS"],["team.html","Staff & Team"],["payroll.html","Payroll"],["support-desk.html","Support Desk"],["branches.html","Multi-branch"],["qr-menu.html","QR Generator"],["loyalty.html","Loyalty"],["esign.html","E-Sign"],["approvals.html","Approvals"],["reports.html","Reports"],["data-analyst.html","Data Analyst"],["integrations.html","Integrations"],["subscription.html","Subscription"],["agency.html","Agency"],["reviews.html","Reviews"],["licence.html","Licence & White-Label"],["guide.html","User Guide"],["faq.html","FAQs"],["hub.html","Branleash Hub"]],
pages:{
"dashboard.html":{title:"Business command desk",sub:"Sales, stock, staff and cash in one accountable view — today's actions first, then the numbers.",
 calc:{title:"Today at a glance",fields:[["Sales today",50000],["Expenses today",18000],["Cash in hand / bank",120000],["Payments due this week",35000]],
  compute:function(v){return[["Net today",(v[0]-v[1]).toLocaleString()],["Expense ratio",v[0]?(v[1]/v[0]*100).toFixed(1)+"%":"—"],["Cash after dues",(v[2]-v[3]).toLocaleString()]];}},
 records:{title:"Today's priority actions",one:"Action",two:"Owner / module",ph1:"Reorder cooking oil",ph2:"Store · Inventory",status:["Planned","In progress","Done"]},
 steps:["Check cash, sales and dues","Clear low-stock and overdue items","Approve pending requests","Review bookings and support queue","Close the day with POS totals"],
 links:[["pos.html","POS"],["accounting.html","Accounting"],["inventory.html","Inventory"],["reports.html","Reports"]],
 note:"FBR e-invoicing, bank feeds, biometric attendance, barcode scan and card terminals are Coming Soon — labelled honestly until connected."},
"modules.html":{title:"Module control desk",sub:"All 16 BMS modules in one register: HRMS, Payroll, Accounting, Inventory, POS, Booking, Support, Reports, Multi-branch, Supplier, Quotation, Expense, Leave/Shift, QR Generator, Loyalty and E-Sign.",
 records:{title:"Module register",one:"Module",two:"Owner / note",ph1:"Inventory",ph2:"Store manager · on",status:["On","Off","Coming Soon"]},
 steps:["Turn on only modules your segment uses","Give each module one owner","Review usage monthly","Prices stay owner-adjustable on the Plans page"],
 links:[["subscription.html","Plans"],["dashboard.html","Dashboard"]]},
"hrms.html":{title:"HR operations desk",sub:"People records, attendance, leave and shifts managed like a professional HR office — every decision recorded.",
 records:{title:"Leave and shift register",one:"Employee",two:"Leave / shift detail",ph1:"Ali Raza",ph2:"Annual leave · 3 days",status:["Requested","Approved","Rejected","Shift assigned"]},
 calc:{title:"Staffing check",fields:[["Total employees",20],["On leave today",2],["Shifts per day",2]],
  compute:function(v){return[["Available today",v[0]-v[1]],["Per shift (approx)",v[2]?((v[0]-v[1])/v[2]).toFixed(1):"—"],["Absence rate",v[0]?(v[1]/v[0]*100).toFixed(1)+"%":"—"]];}},
 steps:["Keep one record per employee","Approve leave before payroll cut-off","Publish shifts a week ahead","Review absence patterns monthly"],
 links:[["payroll.html","Payroll"],["team.html","Staff & Team"]],
 note:"Biometric attendance hardware is Coming Soon. Manual attendance and leave/shift records work now."},
"team.html":{title:"Staff and shift desk",sub:"Who works where, on which shift, with what access — clear for every branch.",
 records:{title:"Shift roster notes",one:"Member",two:"Branch / shift",status:["Scheduled","On duty","Off","On leave"]},
 steps:["One roster per branch","Least access per role","Swap shifts with manager approval","Remove access the day someone leaves"],
 links:[["hrms.html","HRMS"],["payroll.html","Payroll"]]},
"payroll.html":{title:"Payroll control desk",sub:"Gross to net with every allowance and deduction visible before anyone is paid — no surprises on salary day.",
 calc:{title:"Salary calculator",fields:[["Basic salary",80000],["Allowances",10000],["Overtime hours",10],["Overtime rate per hour",500],["Deductions (advance, tax, other)",5000]],
  compute:function(v){var gross=v[0]+v[1]+v[2]*v[3];return[["Gross pay",gross.toLocaleString()],["Total deductions",v[4].toLocaleString()],["Net payable",(gross-v[4]).toLocaleString()]];},
  note:"Rates and deductions are your settings. Bank salary transfer connects with company banking — Coming Soon."},
 records:{title:"Payroll run register",one:"Month / employee",two:"Net / note",ph1:"December — all staff",ph2:"Checked against attendance",status:["Draft","Checked","Approved","Paid"]},
 steps:["Lock attendance and leave first","Check overtime and deductions","Owner approves the payroll run","Pay and record every transfer","Share payslips with staff"],
 links:[["hrms.html","HRMS"],["accounting.html","Accounting"]]},
"accounting.html":{title:"Accounts and expense desk",sub:"Income, expenses and profit with a clear audit trail — know your margin every week, not at year end.",
 calc:{title:"Profit and margin calculator",fields:[["Revenue (period)",500000],["Cost of goods / direct cost",320000],["Operating expenses",90000],["Tax provision %",5]],
  compute:function(v){var gross=v[0]-v[1],net=gross-v[2],tax=Math.max(net,0)*v[3]/100;return[["Gross profit",gross.toLocaleString()],["Gross margin",v[0]?(gross/v[0]*100).toFixed(1)+"%":"—"],["Net before tax",net.toLocaleString()],["Tax provision",tax.toLocaleString()],["Net after provision",(net-tax).toLocaleString()]];}},
 records:{title:"Expense register",one:"Expense",two:"Category / amount",ph1:"Shop rent",ph2:"Rent · 60,000",status:["Recorded","Receipt attached","Approved","Paid"]},
 steps:["Record every expense with a receipt","Reconcile cash and bank weekly","Review margin by product or service","Keep tax provision aside monthly"],
 links:[["reports.html","Reports"],["campaigns.html","Sales & Invoices"]],
 note:"FBR e-invoicing and bank feeds are Coming Soon after company registration. Manual books and exports work now."},
"inventory.html":{title:"Stock control desk",sub:"Reorder before you run out: lead time, safety stock and stock value in one professional check.",
 calc:{title:"Reorder point calculator",fields:[["Average daily sales (units)",20],["Supplier lead time (days)",5],["Safety stock (units)",50],["Stock on hand (units)",120],["Unit cost",250]],
  compute:function(v){var rop=v[0]*v[1]+v[2];return[["Reorder point",rop.toLocaleString()+" units"],["Days of stock left",v[0]?(v[3]/v[0]).toFixed(1):"—"],["Stock value",(v[3]*v[4]).toLocaleString()],["Action",v[3]<=rop?"Reorder now":"Stock healthy"]];}},
 records:{title:"Stock actions",one:"Item",two:"Action / supplier",ph1:"Cooking oil 5L",ph2:"Reorder 40 · Supplier A",status:["To order","Ordered","Received","Counted"]},
 steps:["Count fast-moving items weekly","Set reorder points per item","Record damage and expiry honestly","Match stock value with accounts monthly"],
 links:[["contacts.html","Suppliers"],["pos.html","POS"]],
 note:"Barcode scanning hardware is Coming Soon. Manual stock control works fully."},
"pos.html":{title:"POS day-close desk",sub:"Open, sell and close the till with cash, card and credit separated — the day always reconciles.",
 calc:{title:"Day-close reconciliation",fields:[["Cash sales",45000],["Card / transfer sales",30000],["Credit sales (udhaar)",5000],["Cash expenses from till",3000],["Opening cash float",10000]],
  compute:function(v){return[["Total sales",(v[0]+v[1]+v[2]).toLocaleString()],["Expected cash in till",(v[4]+v[0]-v[3]).toLocaleString()],["Receivable to collect",v[2].toLocaleString()]];}},
 records:{title:"Day-close log",one:"Date / cashier",two:"Total / variance note",status:["Open","Closed — matched","Closed — variance"]},
 steps:["Start with a counted cash float","Record every credit sale by name","Count cash before closing","Explain any variance in writing"],
 links:[["inventory.html","Inventory"],["accounting.html","Accounting"]],
 note:"Card terminal hardware is Coming Soon. Cash, transfer and credit sales record fully now."},
"booking.html":{title:"Booking and appointment desk",sub:"Slots, confirmations and no-shows managed professionally — every appointment owned and reminded.",
 records:{title:"Appointment register",one:"Customer",two:"Service · date/time",ph1:"Fatima Khan",ph2:"Haircut · Sat 4pm",status:["Booked","Confirmed","Completed","No-show","Cancelled"]},
 calc:{title:"Capacity check",fields:[["Slots per day",16],["Booked today",11],["Average ticket value",2500]],
  compute:function(v){return[["Utilisation",v[0]?(v[1]/v[0]*100).toFixed(0)+"%":"—"],["Open slots",v[0]-v[1]],["Expected revenue",(v[1]*v[2]).toLocaleString()]];}},
 steps:["Confirm every booking a day ahead","Keep buffer slots for walk-ins","Record no-shows and follow up","Review peak hours weekly"],
 links:[["support-desk.html","Support Desk"],["reports.html","Reports"]]},
"support-desk.html":{title:"Support desk",sub:"Tickets with priority, owner and response-time discipline — customers always know the next step.",
 records:{title:"Ticket queue",one:"Customer / issue",two:"Owner / next step",ph1:"Order delayed",ph2:"Support · call today",status:["New","In progress","Waiting on customer","Resolved"]},
 calc:{title:"Response capacity",fields:[["Open tickets",18],["Agents",2],["Minutes per ticket",15]],
  compute:function(v){return[["Tickets per agent",v[1]?(v[0]/v[1]).toFixed(1):"—"],["Hours to clear",v[1]?(v[0]*v[2]/v[1]/60).toFixed(1):"—"]];}},
 steps:["Acknowledge new tickets fast","One owner per ticket","Update the customer before they ask","Close with a summary note"],
 links:[["booking.html","Bookings"],["reports.html","Reports"]]},
"reports.html":{title:"Business report builder",sub:"Paste label,value lines (branch,sales / month,profit) for instant totals and a clean chart to share.",
 analyze:{title:"Instant report from your numbers",hint:"One label,value per line — for example Lahore branch,450000",ph:"Lahore,450000\nKarachi,380000\nIslamabad,210000"},
 records:{title:"Saved report notes",one:"Report",two:"Period / finding",status:["Draft","Shared","Archived"]},
 steps:["One question per report","Compare with last period","Act on the biggest gap first","Export CSV for your accountant"],
 links:[["accounting.html","Accounting"],["dashboard.html","Dashboard"]]},
"branches.html":{title:"Multi-branch control desk",sub:"Every branch compared on the same numbers — sales, expenses and stock — so weak spots show early.",
 analyze:{title:"Branch comparison",hint:"One branch,sales line per branch.",ph:"Main branch,850000\nNorth branch,620000"},
 records:{title:"Branch actions",one:"Branch",two:"Action / owner",status:["Watch","Action planned","Improving","Top performer"]},
 steps:["Same report format for every branch","Weekly branch review with managers","Move stock where it sells","Share what the best branch does"],
 links:[["reports.html","Reports"],["inventory.html","Inventory"]]},
"contacts.html":{title:"Supplier and billing desk",sub:"Suppliers, purchase terms and payables in one register — never miss a due date or a better rate.",
 records:{title:"Supplier register",one:"Supplier",two:"Terms / payable due",ph1:"Supplier A — packaging",ph2:"Net 15 · due Friday",status:["Active","Payment due","Paid","On hold"]},
 calc:{title:"Payables check",fields:[["Total payables",200000],["Due this week",60000],["Cash available",150000]],
  compute:function(v){return[["Cash after this week's dues",(v[2]-v[1]).toLocaleString()],["Due share of payables",v[0]?(v[1]/v[0]*100).toFixed(0)+"%":"—"]];}},
 steps:["Record terms for every supplier","Schedule payments before due dates","Compare rates quarterly","Match deliveries with invoices"],
 links:[["inventory.html","Inventory"],["accounting.html","Accounting"]]},
"campaigns.html":{title:"Sales, quotation and invoice desk",sub:"Quotations that convert, invoices that get paid — every document tracked from sent to settled.",
 calc:{title:"Quotation calculator",fields:[["Items subtotal",100000],["Discount %",5],["Tax % (your setting)",0],["Delivery / other charges",2000]],
  compute:function(v){var disc=v[0]*v[1]/100,tax=(v[0]-disc)*v[2]/100;return[["Discount",disc.toLocaleString()],["Tax",tax.toLocaleString()],["Quotation total",(v[0]-disc+tax+v[3]).toLocaleString()]];},
  note:"Tax and discount settings are yours. FBR e-invoicing is Coming Soon."},
 records:{title:"Quotation and invoice register",one:"Customer / document",two:"Amount / due date",ph1:"ABC Traders — Q-104",ph2:"95,000 · valid 7 days",status:["Quotation sent","Accepted","Invoiced","Paid","Overdue"]},
 steps:["Send quotations with validity dates","Follow up before expiry","Invoice on acceptance","Chase overdue politely, on record"],
 links:[["contacts.html","Suppliers & Billing"],["accounting.html","Accounting"]]},
"post-crm.html":{title:"Customer records desk",sub:"Purchase history, balances and follow-ups per customer — service that remembers.",
 records:{title:"Customer follow-ups",one:"Customer",two:"Balance / next step",status:["Active","Follow-up due","Credit clear","Credit overdue"]},
 steps:["Record every credit sale by name","Review overdue balances weekly","Note preferences for next visit"],
 links:[["pos.html","POS"],["loyalty.html","Loyalty"]]},
"qr-menu.html":{title:"QR menu studio",sub:"Build a clean digital menu customers open from the table — items, prices and categories kept current.",
 records:{title:"Menu items",one:"Item",two:"Category / price",ph1:"Chicken karahi (half)",ph2:"Mains · 1,450",status:["On menu","Seasonal","Sold out","Removed"]},
 steps:["Keep prices identical to the counter","Mark sold-out items the same day","Print the QR for every table","Review best sellers monthly"],
 links:[["pos.html","POS"],["loyalty.html","Loyalty"]],
 note:"Menu building and print work now. Online ordering payments connect with the payment processor — Coming Soon."},
"loyalty.html":{title:"Loyalty programme desk",sub:"Points customers understand and rewards you can afford — earn rate, redemption and liability always visible.",
 calc:{title:"Points liability calculator",fields:[["Points issued (total)",50000],["Points redeemed",18000],["Value per point (your setting)",1]],
  compute:function(v){var open=v[0]-v[1];return[["Points outstanding",open.toLocaleString()],["Redemption rate",v[0]?(v[1]/v[0]*100).toFixed(1)+"%":"—"],["Reward liability",(open*v[2]).toLocaleString()]];}},
 records:{title:"Loyalty members",one:"Customer",two:"Phone / points",status:["Member","Reward ready","Reward redeemed"]},
 steps:["Set an earn rate your margin allows","Tell customers their balance","Expire points with clear notice","Review liability monthly"],
 links:[["pos.html","POS"],["post-crm.html","Customer Records"]]},
"esign.html":{title:"E-Sign document desk",sub:"Sign, store and audit documents professionally — who signed what, and when, always on record.",
 records:{title:"Signed document register",one:"Document",two:"Signer / date",ph1:"Supplier agreement",ph2:"Owner · today",status:["Draft","Sent for signing","Signed","Archived"]},
 steps:["Confirm document text before signing","Record signer name and date","Store the signed copy safely","Take lawyer advice for legal documents"],
 links:[["contacts.html","Suppliers"],["guide.html","User Guide"]],
 note:"Simple e-sign records are saved on this device. For legally binding documents, take lawyer advice."},
"approvals.html":{title:"Approval queue",sub:"Purchases, leave, discounts and payments approved in one accountable queue.",
 records:{title:"Approval decisions",one:"Request",two:"Amount / requester",status:["Pending","Approved","Changes requested","Rejected"]},
 steps:["Check amount against budget","Approve or request changes with a note","Keep the decision record"],
 links:[["accounting.html","Accounting"],["hrms.html","HRMS"]]},
"integrations.html":{title:"Connection health centre",sub:"Channels, AI engines and business tools in one honest status board — connected, sandbox or Coming Soon.",
 records:{title:"Connection register",one:"Service",two:"Account / next step",status:["Connected","Sandbox / testing","Coming Soon","Needs attention"]},
 steps:["Connect once in Branleash AI where shared","Test small before real use","Watch limits and quality","Reconnect expired tokens immediately"],
 note:"FBR, bank feeds and hardware connections open after company registration and provider approval."},
"subscription.html":{title:"Plan and wallet desk",sub:"Owner-adjustable plans, prepaid wallet and clear totals — nothing charged without approval.",
 calc:{title:"Plan value check",fields:[["Monthly plan price (your setting)",72],["Team members using BMS",5],["Hours saved per member / month",10]],
  compute:function(v){return[["Cost per member",v[1]?(v[0]/v[1]).toFixed(2):"—"],["Hours saved monthly",(v[1]*v[2]).toLocaleString()]];},
  note:"Prices are owner-adjustable defaults. Card payment is Coming Soon with the payment processor."},
 records:{title:"Billing notes",one:"Entry",two:"Amount / reason",status:["Credit","Debit","Pending"]},
 steps:["Choose modules your segment needs","Recharge wallet before paid work","Approve every total first"],
 links:[["modules.html","Modules"],["checkout.html","Checkout"]]},
"checkout.html":{title:"Checkout review",sub:"Final plan, modules and total checked before any payment step.",
 records:{title:"Checkout checklist",one:"Item",two:"Detail",status:["Checked","Pending"]},
 steps:["Confirm modules and plan","Confirm billing details","Approve the exact total"],
 note:"Live card payment is Coming Soon until the processor connects."},
"command.html":{title:"Command desk",sub:"One command to Branleash AI, a clear plan and total bill back — execution only in open, subscribed modules.",
 records:{title:"Command log",one:"Command",two:"Result / next step",status:["Given","Plan ready","Awaiting approval","Done"]},
 steps:["State the goal in one line","Review plan and total bill","Approve paid work first","Read the completion report"],
 links:[["modules.html","Modules"],["approvals.html","Approvals"]]},
"agency.html":{title:"Agency and white-label desk",sub:"Give BMS to your clients under your brand with licences and renewals tracked professionally.",
 records:{title:"Client licences",one:"Client",two:"Plan / renewal",status:["Active","Trial","Renewal due","Paused"]},
 steps:["Set client pricing as the owner","Track renewals monthly","Support clients from one queue"],
 links:[["licence.html","Licence"],["subscription.html","Plans"]]},
"licence.html":{title:"Licence desk",sub:"Direct or white-label — terms, limits and renewals kept clear.",
 records:{title:"Licence records",one:"Licence / client",two:"Type / renewal",status:["Active","Pending","Renewal due"]},
 steps:["Choose direct or white-label","Confirm limits and branding","Track renewals monthly"],
 links:[["agency.html","Agency"],["subscription.html","Plans"]]}
}};

/* Branleash Professional Layer — sidebar guarantee, visual polish and a working
   professional workspace on every service page. Browser-local tools are labelled
   as saved on this device; nothing here sends, charges or claims a live
   connection. Prices/rates are owner-adjustable inputs, never fixed here. */
(function(){
"use strict";
var APP=window.__PRO_APP__||{}, NAV=APP.nav||[], PAGES=APP.pages||{}, SKIP=APP.skip||[];
var page=(location.pathname.split("/").pop()||"index.html").toLowerCase();
if(page==="")page="index.html";
/* v41: signed-out visitor ko app sidebar/workspace nahi dikhega public pages par */
var PUBLIC=["index.html","login.html","reset-password.html","subscription.html","checkout.html","licence.html","guide.html","faq.html","terms.html","partner.html","status.html","reviews.html","agency.html","hub.html","bio.html","services.html","cart.html"];
function signedIn(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||"";if(/^sb-.*-auth-token(\.\d+)?$/.test(k)){var v=localStorage.getItem(k)||"";if(v.length>20&&(v.indexOf("access_token")>-1||v.indexOf("refresh_token")>-1))return true;}}}catch(e){}return false;}
function publicSignedOut(){return PUBLIC.indexOf(page)>=0&&!signedIn();}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function money(n){n=+n||0;return n.toLocaleString(undefined,{maximumFractionDigits:2});}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}
var CSS=[
"body{font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif!important;-webkit-font-smoothing:antialiased}",
"h1,h2{letter-spacing:-.02em;line-height:1.15}h3{letter-spacing:-.01em}",
".panel,.card,.stat{border:1px solid #e2eae5!important;box-shadow:0 6px 24px rgba(10,60,40,.07)!important}",
"input,select,textarea{border-radius:10px!important}input:focus,select:focus,textarea:focus{outline:2px solid var(--brand,#0a7d4f);outline-offset:1px;border-color:transparent!important}",
"button,.btn{transition:filter .15s,transform .15s}button:hover,.btn:hover{filter:brightness(1.06)}button:focus-visible,a:focus-visible{outline:2px solid var(--brand,#0a7d4f);outline-offset:2px}",
"table{border-collapse:collapse;width:100%}th{text-align:left;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#52655a;padding:10px 8px;border-bottom:2px solid #e2eae5}td{padding:10px 8px;border-bottom:1px solid #edf2ef;vertical-align:top}",
".sidebar{background:linear-gradient(180deg,var(--brand,#0a7d4f),#063d29)!important;box-shadow:4px 0 24px rgba(6,61,41,.18)}",
".sidebar a{border-radius:10px!important;font-size:14.5px!important}.sidebar a.active{box-shadow:0 4px 14px rgba(0,0,0,.18)}",
".pro-rail{position:fixed;inset:0 auto 0 0;width:216px;z-index:60;background:linear-gradient(180deg,var(--brand,#0a7d4f),#063d29);color:#fff;padding:20px 14px;overflow-y:auto;box-shadow:4px 0 24px rgba(6,61,41,.18)}",
".pro-rail .pb{font-weight:900;font-size:18px;text-align:center}.pro-rail .ps{font-size:11.5px;text-align:center;opacity:.85;margin:3px 0 18px}",
".pro-rail a{display:block;color:#fff;text-decoration:none;padding:10px 12px;border-radius:10px;margin:3px 0;font-size:14.5px;font-weight:600}.pro-rail a:hover{background:rgba(255,255,255,.15)}.pro-rail a.on{background:#fff;color:var(--brand,#0a7d4f)}",
"body.pro-has-rail{padding-left:216px}",
"@media(max-width:820px){.pro-rail{inset:0 0 auto 0;width:auto;height:auto;display:flex;align-items:center;gap:4px;overflow-x:auto;padding:10px}.pro-rail .pb,.pro-rail .ps{display:none}.pro-rail a{white-space:nowrap;margin:0}body.pro-has-rail{padding-left:0;padding-top:58px}}",
".pro-panel{background:#fff;border:1px solid #e2eae5;border-radius:18px;box-shadow:0 10px 32px rgba(10,60,40,.09);padding:22px;margin:20px 0;text-align:left}",
".pro-panel h2{margin:0;color:var(--brand,#0a7d4f);font-size:21px}.pro-sub{color:#52655a;margin:6px 0 4px;line-height:1.55;font-size:14.5px}",
".pro-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap}",
".pro-badge{display:inline-block;background:#e8f6ef;color:#075c3a;border:1px solid #bfe3d2;padding:4px 11px;border-radius:999px;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase}",
".pro-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:16px;margin-top:16px}",
".pro-box{border:1px solid #e6eee9;border-radius:14px;padding:16px;background:#fbfdfc}.pro-box h3{margin:0 0 10px;color:#173b2b;font-size:16px}",
".pro-box label{display:block;font-weight:700;font-size:13px;margin:10px 0 4px;color:#33473c}",
".pro-box input,.pro-box select,.pro-box textarea{width:100%;padding:10px;border:1px solid #c9d8cf;font-size:15px;background:#fff;color:#17251e;box-sizing:border-box}",
".pro-btn{display:inline-block;background:var(--brand,#0a7d4f);color:#fff;border:0;padding:10px 16px;border-radius:10px;font-weight:700;cursor:pointer;margin:10px 6px 0 0;font-size:14.5px}",
".pro-btn.ghost{background:#fff;color:var(--brand,#0a7d4f);border:1.5px solid var(--brand,#0a7d4f)}",
".pro-out{margin-top:12px;font-size:14.5px;line-height:1.6}.pro-out .r{display:flex;justify-content:space-between;gap:10px;border-bottom:1px dashed #dfe9e3;padding:5px 0}.pro-out .r b{color:#075c3a}",
".pro-item{border:1px solid #e6eee9;border-radius:11px;padding:10px 12px;margin:8px 0;background:#fff}.pro-item b{color:#173b2b}.pro-item small{color:#66796e;display:block;margin-top:2px;line-height:1.45}",
".pro-tag{display:inline-block;background:#eef4f0;color:#075c3a;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:800;margin-left:6px}",
".pro-del{float:right;background:none;border:0;color:#b3261e;cursor:pointer;font-weight:800}",
".pro-bar{height:10px;background:#e8f0eb;border-radius:999px;overflow:hidden;margin:8px 0}.pro-bar i{display:block;height:100%;background:var(--brand,#0a7d4f);border-radius:999px;transition:width .3s}",
".pro-check{display:flex;gap:9px;align-items:flex-start;padding:7px 0;border-bottom:1px solid #f0f4f1;font-size:14.5px;line-height:1.45}.pro-check input{width:18px;height:18px;margin-top:2px;flex:none}",
".pro-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.pro-links a{text-decoration:none;font-weight:700;font-size:13.5px;color:#075c3a;background:#eef6f1;border:1px solid #d5e7dc;padding:8px 13px;border-radius:999px}.pro-links a:hover{background:#e0f0e7}",
".pro-note{margin-top:14px;background:#fff8e6;border:1px solid #f0dfae;color:#5c4a08;border-radius:12px;padding:11px 14px;font-size:13.5px;line-height:1.55}",
".pro-chart .r{display:grid;grid-template-columns:110px 1fr 70px;gap:8px;align-items:center;margin:6px 0;font-size:13.5px}.pro-chart .track{height:14px;background:#edf3ef;border-radius:6px}.pro-chart .fill{height:100%;background:var(--brand,#0a7d4f);border-radius:6px}",
"@media print{.pro-rail,.sidebar{display:none!important}body.pro-has-rail{padding:0}}"
].join("\n");
function addCSS(){var s=document.createElement("style");s.id="pro-layer-css";s.textContent=CSS;document.head.appendChild(s);}
function stripEmoji(){
  /* v37: do NOT strip. Sidebar/heading emoji are the icon source that
     audit-fix.js converts to consistent SVG; stripping them here (700ms
     timer) left every sidebar link label-only with no icon. */
  return;
}
function ensureRail(){
  if(SKIP.indexOf(page)>=0||publicSignedOut())return;
  if(document.querySelector(".sidebar,.pro-rail,.drawer"))return;
  var nav=document.createElement("nav");nav.className="pro-rail";nav.setAttribute("aria-label",APP.name+" menu");
  var ICON={"dashboard.html":"\u{1F3E0}","command.html":"\u{1F3AF}","modules.html":"\u{1F9E9}","contacts.html":"\u{1F91D}","inventory.html":"\u{1F4E6}","pos.html":"\u{1F6D2}","accounting.html":"\u{1F9EE}","campaigns.html":"\u{1F9FE}","booking.html":"\u{1F4C5}","hrms.html":"\u{1F465}","team.html":"\u{1F465}","payroll.html":"\u{1F4B5}","support-desk.html":"\u{1F3A7}","branches.html":"\u{1F3E2}","qr-menu.html":"\u{1F532}","loyalty.html":"\u2B50","esign.html":"\u270D\uFE0F","approvals.html":"\u2705","reports.html":"\u{1F4CA}","data-analyst.html":"\u{1F4C8}","integrations.html":"\u{1F50C}","subscription.html":"\u{1F4B3}","agency.html":"\u{1F3E2}","reviews.html":"\u2B50","licence.html":"\u{1F3AB}","guide.html":"\u{1F4D6}","faq.html":"\u2753","hub.html":"\u2B22"};
  nav.innerHTML='<div class="pb">'+esc(APP.brand)+'</div><div class="ps">'+esc(APP.tagline)+'</div>'+
    NAV.map(function(l){return '<a href="/'+l[0]+'"'+(l[0]===page?' class="on" aria-current="page"':'')+'><span aria-hidden="true">'+(ICON[l[0]]||"\u2B22")+'</span><span class="bl-nav-label">'+esc(l[1])+"</span></a>";}).join("");
  document.body.appendChild(nav);document.body.classList.add("pro-has-rail");
}
function download(name,text){
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/csv"}));a.download=name;a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
}
function csvCell(s){return '"'+String(s==null?"":s).replace(/"/g,'""')+'"';}
function buildPanel(cfg){
  var key="pro:"+APP.id+":"+page;
  var sec=document.createElement("section");sec.className="pro-panel";sec.id="pro-workspace";
  var toolHtml="";
  if(cfg.calc){
    toolHtml='<div class="pro-box"><h3>'+esc(cfg.calc.title)+'</h3>'+
      cfg.calc.fields.map(function(f,i){return '<label>'+esc(f[0])+'</label><input type="number" step="any" min="0" data-f="'+i+'" value="'+f[1]+'">';}).join("")+
      '<div class="pro-out" data-out></div>'+(cfg.calc.note?'<p class="pro-sub">'+esc(cfg.calc.note)+"</p>":"")+"</div>";
  }
  if(cfg.analyze){
    toolHtml='<div class="pro-box"><h3>'+esc(cfg.analyze.title)+'</h3><p class="pro-sub">'+esc(cfg.analyze.hint)+'</p>'+
      '<textarea rows="6" data-an placeholder="'+esc(cfg.analyze.ph)+'"></textarea>'+
      '<button class="pro-btn" data-anbtn>Analyse</button><button class="pro-btn ghost" data-anexp>Export clean CSV</button>'+
      '<div class="pro-out" data-anout></div></div>';
  }
  var rec=cfg.records||{title:"Work records",one:"Title",two:"Detail",status:["Open","In progress","Done"]};
  var recHtml='<div class="pro-box"><h3>'+esc(rec.title)+'</h3>'+
    '<label>'+esc(rec.one)+'</label><input data-r1 placeholder="'+esc(rec.ph1||"")+'">'+
    '<label>'+esc(rec.two)+'</label><input data-r2 placeholder="'+esc(rec.ph2||"")+'">'+
    '<label>Status</label><select data-rs>'+rec.status.map(function(s){return "<option>"+esc(s)+"</option>";}).join("")+"</select>"+
    '<button class="pro-btn" data-add>Add record</button><button class="pro-btn ghost" data-exp>Export CSV</button>'+
    '<label>Search records</label><input data-search placeholder="Type to filter…"><div data-list></div>'+
    '<p class="pro-sub">Saved on this device. Export CSV for your own backup or team.</p></div>';
  var steps=cfg.steps||["Review this service","Complete the main task","Check the result","Export or share the report"];
  var checkHtml='<div class="pro-box"><h3>Professional workflow</h3><div class="pro-bar"><i data-prog style="width:0%"></i></div><div data-progt class="pro-sub"></div>'+
    steps.map(function(s,i){return '<label class="pro-check"><input type="checkbox" data-step="'+i+'"><span>'+esc(s)+"</span></label>";}).join("")+"</div>";
  sec.innerHTML='<div class="pro-head"><div><span class="pro-badge">Professional workspace</span><h2 style="margin-top:8px">'+esc(cfg.title)+'</h2><p class="pro-sub">'+esc(cfg.sub)+'</p></div>'+
    '<button class="pro-btn ghost" data-toggle>Collapse</button></div>'+
    '<div data-body><div class="pro-grid">'+toolHtml+recHtml+checkHtml+"</div>"+
    (cfg.links?'<div class="pro-links">'+cfg.links.map(function(l){return '<a href="/'+l[0]+'">'+esc(l[1])+" →</a>";}).join("")+"</div>":"")+
    (cfg.note?'<div class="pro-note">'+esc(cfg.note)+"</div>":"")+"</div>";
  /* toggle */
  sec.querySelector("[data-toggle]").onclick=function(){var b=sec.querySelector("[data-body]");var open=b.style.display!=="none";b.style.display=open?"none":"";this.textContent=open?"Expand":"Collapse";};
  /* calculator */
  if(cfg.calc){
    var inputs=sec.querySelectorAll("[data-f]"),out=sec.querySelector("[data-out]");
    var run=function(){var v=[].map.call(inputs,function(i){return +i.value||0;});
      try{out.innerHTML=cfg.calc.compute(v).map(function(r){return '<div class="r"><span>'+esc(r[0])+"</span><b>"+esc(r[1])+"</b></div>";}).join("");}
      catch(e){out.textContent="Enter valid numbers.";}};
    inputs.forEach(function(i){i.addEventListener("input",run);});run();
  }
  /* analyser */
  if(cfg.analyze){
    var ta=sec.querySelector("[data-an]"),ao=sec.querySelector("[data-anout]"),clean=[];
    sec.querySelector("[data-anbtn]").onclick=function(){
      var lines=ta.value.split(/\r?\n/).map(function(s){return s.trim();}).filter(Boolean);
      var seen={},dup=0,phones=0,emails=0,chart=[];
      clean=[];
      lines.forEach(function(l){
        var k=l.toLowerCase();if(seen[k]){dup++;return;}seen[k]=1;clean.push(l);
        var digits=l.replace(/\D/g,"");if(digits.length>=10&&digits.length<=15)phones++;
        if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(l.split(",")[0].trim()))emails++;
        var m=l.match(/^(.+?)[,\t]\s*(-?[\d.]+)\s*$/);if(m&&Math.abs(+m[2])<1e9)chart.push([m[1].trim(),+m[2]]);
      });
      var html='<div class="r"><span>Total lines</span><b>'+lines.length+'</b></div>'+
        '<div class="r"><span>Unique records</span><b>'+clean.length+'</b></div>'+
        '<div class="r"><span>Duplicates removed</span><b>'+dup+'</b></div>'+
        '<div class="r"><span>Valid-looking phone numbers</span><b>'+phones+'</b></div>'+
        '<div class="r"><span>Valid-looking emails</span><b>'+emails+'</b></div>';
      if(chart.length>1){var mx=Math.max.apply(null,chart.map(function(c){return Math.abs(c[1]);}))||1;
        html+='<div class="pro-chart" style="margin-top:10px">'+chart.slice(0,12).map(function(c){
          return '<div class="r"><span>'+esc(c[0])+'</span><span class="track"><span class="fill" style="display:block;width:'+Math.round(Math.abs(c[1])/mx*100)+'%"></span></span><b>'+money(c[1])+"</b></div>";}).join("")+"</div>";}
      ao.innerHTML=html||"Paste data first.";
    };
    sec.querySelector("[data-anexp]").onclick=function(){
      if(!clean.length){ao.textContent="Analyse first, then export.";return;}
      download(APP.id+"-"+page.replace(".html","")+"-clean.csv",clean.map(csvCell).join("\n"));};
  }
  /* records */
  var rows=store(key+":rows")||[],list=sec.querySelector("[data-list]"),search=sec.querySelector("[data-search]");
  function render(){
    var q=(search.value||"").toLowerCase();
    var show=rows.filter(function(r){return !q||(r.a+" "+r.b+" "+r.s).toLowerCase().indexOf(q)>=0;});
    list.innerHTML=show.length?show.map(function(r){
      return '<div class="pro-item"><button class="pro-del" data-del="'+r.id+'" title="Delete">✕</button><b>'+esc(r.a)+'</b><span class="pro-tag">'+esc(r.s)+"</span><small>"+esc(r.b)+"<br>"+esc(r.d)+"</small></div>";
    }).join(""):'<p class="pro-sub">No records yet. Add your first one above.</p>';
    list.querySelectorAll("[data-del]").forEach(function(b){b.onclick=function(){
      rows=rows.filter(function(r){return String(r.id)!==b.getAttribute("data-del");});store(key+":rows",rows);render();};});
  }
  sec.querySelector("[data-add]").onclick=function(){
    var a=sec.querySelector("[data-r1]").value.trim(),b=sec.querySelector("[data-r2]").value.trim();
    if(!a){sec.querySelector("[data-r1]").focus();return;}
    rows.unshift({id:Date.now(),a:a,b:b,s:sec.querySelector("[data-rs]").value,d:new Date().toLocaleString()});
    store(key+":rows",rows);sec.querySelector("[data-r1]").value="";sec.querySelector("[data-r2]").value="";render();
  };
  sec.querySelector("[data-exp]").onclick=function(){
    download(APP.id+"-"+page.replace(".html","")+"-records.csv",
      [rec.one,rec.two,"Status","Saved"].map(csvCell).join(",")+"\n"+
      rows.map(function(r){return [r.a,r.b,r.s,r.d].map(csvCell).join(",");}).join("\n"));};
  search.addEventListener("input",render);render();
  /* checklist */
  var done=store(key+":steps")||{},boxes=sec.querySelectorAll("[data-step]");
  function prog(){var n=0;boxes.forEach(function(b){if(b.checked)n++;});
    sec.querySelector("[data-prog]").style.width=(boxes.length?Math.round(n/boxes.length*100):0)+"%";
    sec.querySelector("[data-progt]").textContent=n+" of "+boxes.length+" steps complete";}
  boxes.forEach(function(b){b.checked=!!done[b.getAttribute("data-step")];
    b.onchange=function(){done[b.getAttribute("data-step")]=b.checked;store(key+":steps",done);prog();};});
  prog();
  return sec;
}
function insertPanel(){
  if(SKIP.indexOf(page)>=0||publicSignedOut()||document.getElementById("pro-workspace"))return;
  var cfg=PAGES[page];
  if(!cfg){
    var h=document.querySelector("h1");
    cfg={title:(h?h.textContent.replace(/^[^A-Za-z]+/,"").trim():"Workspace")+" — professional workspace",
      sub:"Plan the work, keep records, follow the workflow and export a clean CSV report.",
      records:{title:"Work records",one:"Title",two:"Detail / owner",status:["Open","In progress","Done"]}};
  }
  var panel=buildPanel(cfg);
  var main=document.querySelector(".main,main,.wrap")||document.body;
  if(APP.id==="ai"||page==="dashboard.html"||page==="index.html"){main.appendChild(panel);return;}
  var anchor=main.querySelector(".topbar,.top");
  if(anchor&&anchor.parentNode===main)main.insertBefore(panel,anchor.nextSibling);
  else if(main.firstChild)main.insertBefore(panel,main.firstChild.nextSibling);
  else main.appendChild(panel);
}
function init(){addCSS();ensureRail();insertPanel();setTimeout(stripEmoji,700);setTimeout(ensureRail,1200);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(init,250);});
else setTimeout(init,250);
})();
