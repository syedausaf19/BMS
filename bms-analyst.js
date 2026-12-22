/* BMS Data Analyst Pro — browser analytics engine.
   Stats, charts, pivot, forecast, cohort, anomaly, RFM, ABC,
   accounts maths, SQL-ish query, Excel/Python/R-style formulas.
   No data leaves the device. Server/live connectors = Coming Soon. */
(function(){"use strict";
var $=function(id){return document.getElementById(id)};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var fmt=function(n){if(!isFinite(n))return"—";return (Math.round(n*100)/100).toLocaleString("en-US",{maximumFractionDigits:2})};
var pct=function(n){return isFinite(n)?fmt(n)+"%":"—"};
var num=function(v){if(typeof v==="number")return v;var n=parseFloat(String(v==null?"":v).replace(/[^0-9.\-]/g,""));return isNaN(n)?NaN:n};
function arrMax(a){var m=-Infinity;for(var i=0;i<a.length;i++)if(a[i]>m)m=a[i];return m}
function arrMin(a){var m=Infinity;for(var i=0;i<a.length;i++)if(a[i]<m)m=a[i];return m}
var state={rows:[],cols:[],numCols:[],catCols:[],dateCol:null,measure:null,expense:null,last:null,sheets:[],skippedSheets:[],areaMonth:null};
var LIMITS={fileMB:60,rows:200000,sheets:200,cols:300};

function parseCSV(t){
  t=String(t||"").trim(); if(!t)return[];
  if(t[0]==="{"||t[0]==="["){try{var j=JSON.parse(t);if(Array.isArray(j))return j;if(j.rows)return j.rows;}catch(e){}}
  var lines=t.split(/\r?\n/).filter(function(l){return l.trim()});
  if(lines.length<2)return[];
  var delim=lines[0].indexOf("\t")>-1?"\t":(lines[0].split(";").length>lines[0].split(",").length?";":",");
  function split(l){var out=[],cur="",q=false;for(var i=0;i<l.length;i++){var c=l[i];
    if(q){if(c==='"'){if(l[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
    else if(c==='"')q=true;else if(c===delim){out.push(cur);cur=""}else cur+=c}
    out.push(cur);return out.map(function(x){return x.trim()})}
  /* title/merged rows above the real header: choose the most header-like
     row in the first 15 lines (keywords + text cells + data below it) */
  var KW=/date|month|year|area|exchange|region|city|branch|zone|name|product|customer|sales|amount|total|revenue|qty|quantity|expense|income|net|gross/i;
  var hi=0,best=-1;
  for(var i=0;i<Math.min(15,lines.length-1);i++){var cells=split(lines[i]);
    var filled=cells.filter(function(c){return c}).length;if(filled<2)continue;
    var kw=cells.filter(function(c){return KW.test(c)}).length;
    var text=cells.filter(function(c){return c&&isNaN(num(c))}).length;
    var below=split(lines[i+1]||"").filter(function(c){return c&&!isNaN(num(c))}).length;
    var score=kw*5+text*2+Math.min(filled,20)+below-(i*0.25);
    if(score>best){best=score;hi=i}}
  var seenH={},h=split(lines[hi]).map(function(x,j){var k=x.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||("col"+(j+1));if(seenH[k])k=k+"_"+(j+1);seenH[k]=1;return k});
  return lines.slice(hi+1).filter(function(l){return split(l).some(function(c){return c})})
    .map(function(l){var c=split(l),o={};h.forEach(function(k,j){o[k]=c[j]==null?"":c[j]});return o});
}
function profile(rows){
  var cols=rows.length?Object.keys(rows[0]):[];
  var info=cols.map(function(c){
    var vals=rows.map(function(r){return r[c]}),missing=vals.filter(function(v){return v===""||v==null}).length;
    var nums=vals.map(num).filter(function(n){return !isNaN(n)});
    var uniq=new Set(vals.map(String)).size;
    var isDate=vals.some(function(v){return /^\d{4}-\d{2}/.test(String(v))});
    return {name:c,missing:missing,unique:uniq,isNum:nums.length>=Math.max(2,vals.length*0.6),isDate:isDate,nums:nums};
  });
  return {cols:cols,info:info,
    numCols:info.filter(function(i){return i.isNum&&!i.isDate}).map(function(i){return i.name}),
    catCols:info.filter(function(i){return !i.isNum&&!i.isDate}).map(function(i){return i.name}),
    dateCol:(info.filter(function(i){return i.isDate})[0]||{}).name||null};
}
function stats(a){
  a=a.filter(function(n){return isFinite(n)}).slice().sort(function(x,y){return x-y});
  if(!a.length)return{count:0};
  var sum=a.reduce(function(s,n){return s+n},0),mean=sum/a.length;
  var q=function(p){var i=(a.length-1)*p,lo=Math.floor(i),hi=Math.ceil(i);return a[lo]+(a[hi]-a[lo])*(i-lo)};
  var variance=a.reduce(function(s,n){return s+(n-mean)*(n-mean)},0)/a.length;
  var sd=Math.sqrt(variance);
  return {count:a.length,sum:sum,mean:mean,median:q(.5),min:a[0],max:a[a.length-1],
    q1:q(.25),q3:q(.75),sd:sd,cv:mean?sd/Math.abs(mean)*100:NaN,
    skew:sd?a.reduce(function(s,n){return s+Math.pow((n-mean)/sd,3)},0)/a.length:0};
}
function corr(x,y){var n=Math.min(x.length,y.length);if(n<3)return NaN;
  var mx=x.reduce(function(a,b){return a+b},0)/n,my=y.reduce(function(a,b){return a+b},0)/n;
  var numr=0,dx=0,dy=0;for(var i=0;i<n;i++){numr+=(x[i]-mx)*(y[i]-my);dx+=(x[i]-mx)*(x[i]-mx);dy+=(y[i]-my)*(y[i]-my)}
  return dx&&dy?numr/Math.sqrt(dx*dy):NaN}
function regress(x,y){var n=x.length,mx=x.reduce(function(a,b){return a+b},0)/n,my=y.reduce(function(a,b){return a+b},0)/n;
  var numr=0,den=0;for(var i=0;i<n;i++){numr+=(x[i]-mx)*(y[i]-my);den+=(x[i]-mx)*(x[i]-mx)}
  var slope=den?numr/den:0,inter=my-slope*mx;
  var ssT=0,ssR=0;for(var j=0;j<n;j++){ssT+=(y[j]-my)*(y[j]-my);var p=inter+slope*x[j];ssR+=(y[j]-p)*(y[j]-p)}
  return {slope:slope,intercept:inter,r2:ssT?1-ssR/ssT:0,predict:function(v){return inter+slope*v}}}
function groupSum(rows,dim,measure){var o={};rows.forEach(function(r){var k=String(r[dim]==null||r[dim]===""?"—":r[dim]);o[k]=(o[k]||0)+(num(r[measure])||0)});
  return Object.entries(o).sort(function(a,b){return b[1]-a[1]})}
function periodOf(r){var d=String(r[state.dateCol]||"");return d.slice(0,7)||"—"}

/* ---------- charts (canvas, no library) ---------- */
function setupCanvas(cv,h){var dpr=window.devicePixelRatio||1,w=cv.parentElement.clientWidth-8||320;
  cv.width=w*dpr;cv.height=h*dpr;cv.style.width=w+"px";cv.style.height=h+"px";
  var ctx=cv.getContext("2d");ctx.scale(dpr,dpr);return{ctx:ctx,w:w,h:h}}
function axes(ctx,w,h,max,min){var pad=44;ctx.strokeStyle="#cbd5d1";ctx.fillStyle="#5b6b62";ctx.font="11px Arial";
  for(var i=0;i<=4;i++){var y=14+(h-44)*i/4,v=max-(max-min)*i/4;
    ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(w-8,y);ctx.stroke();ctx.fillText(fmt(v),2,y+3)}
  return pad}
function lineChart(id,labels,vals,fc){
  var cv=$(id);if(!cv||!vals.length)return;var s=setupCanvas(cv,240),ctx=s.ctx;
  var all=vals.concat(fc||[]),max=arrMax(all.concat([1]))*1.1,min=Math.min(0,arrMin(all));
  var pad=axes(ctx,s.w,s.h,max,min),n=all.length;
  var X=function(i){return pad+(s.w-pad-14)*(n===1?.5:i/(n-1))},Y=function(v){return 14+(s.h-44)*(1-(v-min)/(max-min||1))};
  ctx.strokeStyle="#0a7d4f";ctx.lineWidth=2.5;ctx.beginPath();
  vals.forEach(function(v,i){i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v))});ctx.stroke();
  if(fc&&fc.length){ctx.strokeStyle="#e07b00";ctx.setLineDash([6,4]);ctx.beginPath();
    ctx.moveTo(X(vals.length-1),Y(vals[vals.length-1]));
    fc.forEach(function(v,i){ctx.lineTo(X(vals.length+i),Y(v))});ctx.stroke();ctx.setLineDash([])}
  ctx.fillStyle="#0a7d4f";vals.forEach(function(v,i){ctx.beginPath();ctx.arc(X(i),Y(v),3.5,0,7);ctx.fill()});
  ctx.fillStyle="#5b6b62";ctx.font="10px Arial";
  labels.forEach(function(l,i){if(n>10&&i%Math.ceil(n/8))return;ctx.fillText(String(l).slice(0,7),X(i)-14,s.h-8)});
}
function barChart(id,pairs){
  var cv=$(id);if(!cv||!pairs.length)return;pairs=pairs.slice(0,10);
  var s=setupCanvas(cv,240),ctx=s.ctx,max=arrMax(pairs.map(function(p){return p[1]}).concat([1]))*1.1;
  var pad=axes(ctx,s.w,s.h,max,0),bw=(s.w-pad-14)/pairs.length;
  pairs.forEach(function(p,i){var h=(s.h-44)*p[1]/max,x=pad+i*bw+4,y=14+(s.h-44)-h;
    ctx.fillStyle=i?"#37a06f":"#0a7d4f";ctx.fillRect(x,y,bw-8,h);
    ctx.fillStyle="#33413a";ctx.font="10px Arial";ctx.fillText(String(p[0]).slice(0,10),x,s.h-8);
    ctx.fillText(fmt(p[1]),x,y-3)});
}
function donut(id,pairs){
  var cv=$(id);if(!cv||!pairs.length)return;var s=setupCanvas(cv,240),ctx=s.ctx;
  var total=pairs.reduce(function(a,p){return a+Math.max(0,p[1])},0)||1;
  var colors=["#0a7d4f","#37a06f","#e07b00","#2563eb","#9333ea","#dc2626","#0891b2","#65a30d"];
  var cx=110,cy=115,r=88,start=-Math.PI/2;
  pairs.slice(0,8).forEach(function(p,i){var ang=Math.max(0,p[1])/total*Math.PI*2;
    ctx.fillStyle=colors[i%8];ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,start,start+ang);ctx.closePath();ctx.fill();start+=ang});
  ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(cx,cy,48,0,7);ctx.fill();
  ctx.font="12px Arial";pairs.slice(0,8).forEach(function(p,i){
    ctx.fillStyle=colors[i%8];ctx.fillRect(218,26+i*24,12,12);
    ctx.fillStyle="#33413a";ctx.fillText(String(p[0]).slice(0,16)+" "+pct(p[1]/total*100),236,36+i*24)});
}
function scatter(id,xs,ys){
  var cv=$(id);if(!cv||xs.length<2)return;var s=setupCanvas(cv,240),ctx=s.ctx;
  var xmax=arrMax(xs.concat([1]))*1.1,ymax=arrMax(ys.concat([1]))*1.1;
  var pad=axes(ctx,s.w,s.h,ymax,0);
  var X=function(v){return pad+(s.w-pad-14)*v/xmax},Y=function(v){return 14+(s.h-44)*(1-v/ymax)};
  var reg=regress(xs,ys);ctx.strokeStyle="#e07b00";ctx.lineWidth=2;ctx.beginPath();
  ctx.moveTo(X(0),Y(reg.predict(0)));ctx.lineTo(X(xmax/1.1),Y(reg.predict(xmax/1.1)));ctx.stroke();
  ctx.fillStyle="#0a7d4f";xs.forEach(function(v,i){ctx.beginPath();ctx.arc(X(v),Y(ys[i]),4,0,7);ctx.fill()});
}
function hist(id,vals){
  if(!vals.length)return;var st=stats(vals),bins=8,w=(st.max-st.min)/bins||1,counts=new Array(bins).fill(0);
  vals.forEach(function(v){var i=Math.min(bins-1,Math.floor((v-st.min)/w));counts[i]++});
  barChart(id,counts.map(function(c,i){return[fmt(st.min+i*w),c]}));
}

/* ---------- main analyse ---------- */
function pickMeasure(cols){var pats=[/net.*(sale|revenue)/,/^(sales|revenue|amount|income)$/,/gross.*sale/,/sale/,/revenue/,/amount/,/income/,/total/,/value/,/qty|quantity|count/,/price/];
  for(var i=0;i<pats.length;i++){var hit=cols.filter(function(c){return pats[i].test(c)&&!/percent|pct|rate|growth|churn/.test(c)})[0];if(hit)return hit}
  return cols.filter(function(c){return !/percent|pct|rate|growth|year|month/.test(c)})[0]||cols[0]}
function analyse(opts){
  if(opts&&opts.sheetInfo){state.sheets=opts.sheetInfo.sheets||[];state.skippedSheets=opts.sheetInfo.skipped||[]}
  else if(opts&&opts.clearSheets){state.sheets=[];state.skippedSheets=[]}
  var rows=cleanRows(opts&&opts.rows?opts.rows:parseCSV($("csv").value));
  if(!rows.length){$("insight").innerHTML="<p>No data yet. Upload a file or use sample data.</p>";return}
  var prof=profile(rows);state.rows=rows;state.cols=prof.cols;state.numCols=prof.numCols;
  state.catCols=prof.catCols;state.dateCol=prof.dateCol;
  state.measure=pickMeasure(prof.numCols);
  state.expense=prof.numCols.filter(function(c){return /expense|cost/.test(c)})[0]||null;
  var M=state.measure,vals=rows.map(function(r){return num(r[M])}).filter(isFinite);
  var st=stats(vals);
  var expVals=state.expense?rows.map(function(r){return num(r[state.expense])}).filter(isFinite):[];
  var expTotal=expVals.reduce(function(a,b){return a+b},0),profit=st.sum-expTotal;
  var byP=state.dateCol?groupSum(rows.map(function(r){var o={};o._p=periodOf(r);o[M]=r[M];return o}),"_p",M)
        .sort(function(a,b){return a[0]<b[0]?-1:1}):[];
  var periods=byP.map(function(p){return p[0]}),pvals=byP.map(function(p){return p[1]});
  var growth=pvals.length>1&&pvals[0]?(pvals[pvals.length-1]-pvals[0])/Math.abs(pvals[0])*100:0;
  var reg=pvals.length>2?regress(pvals.map(function(_,i){return i}),pvals):null;
  var fc=reg?[0,1,2].map(function(i){return Math.max(0,reg.predict(pvals.length+i))}):[];
  var dim=state.catCols[0]||null,byDim=dim?groupSum(rows,dim,M):[];
  var custCol=state.catCols.filter(function(c){return /customer|client/.test(c)})[0];
  var prodCol=state.catCols.filter(function(c){return /product|item|category/.test(c)})[0];
  var byCust=custCol?groupSum(rows,custCol,M):[],byProd=prodCol?groupSum(rows,prodCol,M):byDim;
  var dup=rows.length-new Set(rows.map(function(r){return JSON.stringify(r)})).size;
  var missing=prof.info.reduce(function(a,i){return a+i.missing},0);
  var quality=Math.max(0,100-Math.round(missing/(rows.length*prof.cols.length||1)*100)-Math.min(20,dup*2));
  state.last={segment:$("seg").value,rows:rows.length,measure:M,total:st.sum,mean:st.mean,median:st.median,
    sd:st.sd,profit:profit,margin:st.sum?profit/st.sum*100:0,growth:growth,forecast:fc,
    best:byDim[0]||null,quality:quality,periods:periods,pvals:pvals,r2:reg?reg.r2:null};

  state.csvLength=$("csv").value.length;
  var cards=[["Total sales",fmt(st.sum)],["Average sale",fmt(st.mean)],["Median",fmt(st.median)],
    ["Profit",fmt(profit)],["Net margin",pct(state.last.margin)],["Growth",pct(growth)],
    ["Forecast next period",fc.length?fmt(fc[0]):"—"],["Rows analysed",rows.length],
    ["Data quality score",quality+"/100"],["Standard deviation",fmt(st.sd)],
    ["Best product",byProd[0]?byProd[0][0]:"—"],["Best customer",byCust[0]?byCust[0][0]:"—"]];
  $("stats").innerHTML=cards.map(function(c){return '<div class="stat"><b>'+esc(c[1])+"</b><span>"+esc(c[0])+"</span></div>"}).join("");

  /* accounts maths */
  $("accounts").innerHTML="<table class='da-table'><tr><th>Item</th><th>Amount</th></tr>"+
    [["Revenue",st.sum],["Expenses",expTotal],["Profit",profit],
     ["Expense ratio",st.sum?pct(expTotal/st.sum*100):"—"],
     ["Break-even sales",expTotal?fmt(expTotal/Math.max(.01,(st.sum-expTotal)/ (st.sum||1))):"—"],
     ["Average order value",fmt(st.mean)],
     ["Top 20% share (Pareto)",byCust.length?pct(byCust.slice(0,Math.max(1,Math.ceil(byCust.length*.2))).reduce(function(a,p){return a+p[1]},0)/(st.sum||1)*100):"—"]
    ].map(function(r){return "<tr><td>"+esc(r[0])+"</td><td>"+esc(typeof r[1]==="number"?fmt(r[1]):r[1])+"</td></tr>"}).join("")+"</table>";

  /* column profile */
  $("profile").innerHTML="<table class='da-table'><tr><th>Column</th><th>Type</th><th>Missing</th><th>Unique</th><th>Mean</th><th>Median</th><th>Min</th><th>Max</th></tr>"+
    prof.info.map(function(i){var s=i.isNum?stats(i.nums):null;
      return "<tr><td>"+esc(i.name)+"</td><td>"+(i.isDate?"Date":i.isNum?"Number":"Text")+"</td><td>"+i.missing+"</td><td>"+i.unique+"</td><td>"+(s?fmt(s.mean):"—")+"</td><td>"+(s?fmt(s.median):"—")+"</td><td>"+(s?fmt(s.min):"—")+"</td><td>"+(s?fmt(s.max):"—")+"</td></tr>"}).join("")+"</table>";

  /* statistics */
  var corrTxt="—";
  if(state.expense){var pairs=rows.map(function(r){return[num(r[M]),num(r[state.expense])]}).filter(function(p){return isFinite(p[0])&&isFinite(p[1])});
    corrTxt=fmt(corr(pairs.map(function(p){return p[0]}),pairs.map(function(p){return p[1]})))}
  $("statistics").innerHTML="<table class='da-table'>"+
    [["Mean",fmt(st.mean)],["Median",fmt(st.median)],["Standard deviation",fmt(st.sd)],
     ["Coefficient of variation",pct(st.cv)],["First quartile (Q1)",fmt(st.q1)],["Third quartile (Q3)",fmt(st.q3)],
     ["Skewness",fmt(st.skew)],["Correlation sales vs expense",corrTxt],
     ["Trend strength (R²)",reg?fmt(reg.r2):"—"],["Duplicates",dup],["Missing cells",missing]
    ].map(function(r){return "<tr><td>"+esc(r[0])+"</td><td>"+esc(r[1])+"</td></tr>"}).join("")+"</table>";

  lineChart("trendChart",periods.concat(["+1","+2","+3"]),pvals,fc);
  barChart("barChart",byProd);
  donut("donutChart",byProd);
  hist("histChart",vals);
  if(state.expense){var pp=rows.map(function(r){return[num(r[state.expense]),num(r[M])]}).filter(function(p){return isFinite(p[0])&&isFinite(p[1])});
    scatter("scatterChart",pp.map(function(p){return p[0]}),pp.map(function(p){return p[1]}))}

  $("products").innerHTML=byProd.slice(0,5).map(function(x){return "<p>"+esc(x[0])+": "+fmt(x[1])+" ("+pct(x[1]/(st.sum||1)*100)+")</p>"}).join("");
  $("customers").innerHTML=byCust.slice(0,5).map(function(x){return "<p>"+esc(x[0])+": "+fmt(x[1])+" ("+pct(x[1]/(st.sum||1)*100)+")</p>"}).join("");

  /* ABC */
  var cum=0;$("abc").innerHTML="<table class='da-table'><tr><th>Item</th><th>Sales</th><th>Share</th><th>Class</th></tr>"+
    byProd.slice(0,12).map(function(p){cum+=p[1];var share=cum/(st.sum||1)*100;
      return "<tr><td>"+esc(p[0])+"</td><td>"+fmt(p[1])+"</td><td>"+pct(p[1]/(st.sum||1)*100)+"</td><td>"+(share<=80?"A":share<=95?"B":"C")+"</td></tr>"}).join("")+"</table>";

  /* anomaly IQR */
  var iqr=st.q3-st.q1,lo=st.q1-1.5*iqr,hi=st.q3+1.5*iqr;
  var anoms=rows.map(function(r,i){return{i:i+1,v:num(r[M]),r:r}}).filter(function(x){return isFinite(x.v)&&(x.v<lo||x.v>hi)});
  $("anomaly").innerHTML=anoms.length?"<table class='da-table'><tr><th>Row</th><th>Value</th><th>Reason</th></tr>"+
    anoms.slice(0,15).map(function(a){return "<tr><td>"+a.i+"</td><td>"+fmt(a.v)+"</td><td>"+(a.v>hi?"Unusually high":"Unusually low")+"</td></tr>"}).join("")+"</table>"
    :"<p>No anomaly found.</p>";

  /* cohort retention */
  if(custCol&&state.dateCol){
    var first={},seen={};
    rows.forEach(function(r){var c=r[custCol],p=periodOf(r);if(!first[c]||p<first[c])first[c]=p;(seen[c]=seen[c]||{})[p]=1});
    var cohorts={};Object.keys(first).forEach(function(c){(cohorts[first[c]]=cohorts[first[c]]||[]).push(c)});
    $("cohort").innerHTML="<table class='da-table'><tr><th>Cohort</th><th>Customers</th>"+periods.map(function(p){return "<th>"+esc(p)+"</th>"}).join("")+"</tr>"+
      Object.keys(cohorts).sort().map(function(cp){var cs=cohorts[cp];
        return "<tr><td>"+esc(cp)+"</td><td>"+cs.length+"</td>"+periods.map(function(p){
          var n=cs.filter(function(c){return seen[c][p]}).length;
          return "<td>"+(p<cp?"—":pct(n/cs.length*100))+"</td>"}).join("")+"</tr>"}).join("")+"</table>";
    /* RFM */
    var lastP=periods[periods.length-1];
    var rfm={};rows.forEach(function(r){var c=r[custCol];rfm[c]=rfm[c]||{f:0,m:0,last:""};rfm[c].f++;rfm[c].m+=num(r[M])||0;
      if(periodOf(r)>rfm[c].last)rfm[c].last=periodOf(r)});
    $("rfm").innerHTML="<table class='da-table'><tr><th>Customer</th><th>Orders</th><th>Spent</th><th>Segment</th></tr>"+
      Object.entries(rfm).sort(function(a,b){return b[1].m-a[1].m}).slice(0,10).map(function(e){
        var seg=e[1].last===lastP&&e[1].f>=3?"Champion":e[1].last===lastP?"Active":e[1].f>=3?"At risk":"Lost";
        return "<tr><td>"+esc(e[0])+"</td><td>"+e[1].f+"</td><td>"+fmt(e[1].m)+"</td><td>"+seg+"</td></tr>"}).join("")+"</table>";
  }

  /* insights with numbers */
  var ins=[];
  ins.push(growth>2?"Sales are growing.":growth<-2?"Sales are falling.":"Sales are steady.");
  if(byProd[0])ins.push("Best product "+byProd[0][0]+" gives "+pct(byProd[0][1]/(st.sum||1)*100)+" of sales.");
  if(anoms.length)ins.push(anoms.length+" anomaly rows need checking.");
  if(state.last.margin<10)ins.push("Check rising expenses before they eat profit.");
  ins.push("Focus on your best product and best customer first.");
  $("insight").innerHTML=ins.map(function(t){return "<p>"+esc(t)+"</p>"}).join("");

  buildPivotControls();runPivot();
  var rs=$("resultSummary");
  if(rs)rs.textContent="✅ "+rows.length+" rows analysed · "+M+": "+fmt(st.sum)+" · "+pct(growth)+" growth"+(state.sheets.length?" · "+state.sheets.length+" sheets combined ("+state.sheets.map(function(x){return x.name}).join(", ")+")":"")+(state.skippedSheets.length?" · summary sheets not double-counted: "+state.skippedSheets.join(", "):"")+(opts&&opts.fileName?" · "+opts.fileName:"")+" — dashboard, graphs and download are below.";
  if(opts&&opts.fromUpload){
    var raw=$("rawDataWrap");if(raw)raw.removeAttribute("open");
    var res=$("analysisResult");
    if(res)setTimeout(function(){res.scrollIntoView({behavior:"smooth",block:"start"})},60);
  }
  try{if($("csv").value.length<2000000)localStorage.setItem("bms-analyst-csv",$("csv").value)}catch(e){}
}

/* ---------- pivot ---------- */
function buildPivotControls(){
  var fill=function(id,opts,val){var el=$(id);if(!el)return;var cur=el.value;
    el.innerHTML=opts.map(function(o){return '<option'+(o===(cur||val)?" selected":"")+">"+esc(o)+"</option>"}).join("")};
  fill("pivotRow",state.catCols.length?state.catCols:state.cols,state.catCols[0]);
  fill("pivotCol",["(none)"].concat(state.catCols),"(none)");
  fill("pivotMeasure",state.numCols,state.measure);
}
function agg(vals,how){var s=stats(vals);return how==="avg"?s.mean:how==="count"?vals.length:how==="min"?s.min:how==="max"?s.max:s.sum}
function runPivot(){
  if(!state.rows.length)return;
  var rd=$("pivotRow").value,cd=$("pivotCol").value,ms=$("pivotMeasure").value,how=$("pivotAgg").value;
  var rowKeys=[...new Set(state.rows.map(function(r){return String(r[rd]||"—")}))].slice(0,30);
  var colKeys=cd==="(none)"?["Total"]:[...new Set(state.rows.map(function(r){return String(r[cd]||"—")}))].slice(0,12);
  var cell={};state.rows.forEach(function(r){var k=String(r[rd]||"—")+"|"+(cd==="(none)"?"Total":String(r[cd]||"—"));
    (cell[k]=cell[k]||[]).push(num(r[ms])||0)});
  var max=0;Object.values(cell).forEach(function(v){max=Math.max(max,agg(v,how))});
  $("pivotOut").innerHTML="<table class='da-table'><tr><th>"+esc(rd)+"</th>"+colKeys.map(function(c){return "<th>"+esc(c)+"</th>"}).join("")+"</tr>"+
    rowKeys.map(function(rk){return "<tr><td>"+esc(rk)+"</td>"+colKeys.map(function(ck){
      var v=cell[rk+"|"+ck]?agg(cell[rk+"|"+ck],how):0;
      return "<td style='background:rgba(10,125,79,"+(max?(v/max*.35).toFixed(2):0)+")'>"+fmt(v)+"</td>"}).join("")+"</tr>"}).join("")+"</table>";
}

/* ---------- SQL-ish query (read-only, safe parser) ---------- */
function runQuery(){
  var q=$("query").value.trim(),out=$("queryOut");
  var m=q.match(/^select\s+(.+?)\s+from\s+data(?:\s+where\s+(\w+)\s*(>=|<=|<>|>|<|=)\s*('[^']*'|[\w.\-]+))?(?:\s+group\s+by\s+(\w+))?(?:\s+order\s+by\s+(\w+)(?:\s+(desc|asc))?)?(?:\s+limit\s+(\d+))?\s*;?$/i);
  if(!m){out.innerHTML="<p>Query not understood. Example: SELECT product, SUM(sales) FROM data GROUP BY product ORDER BY sales DESC LIMIT 5</p>";return}
  var rows=state.rows.slice();
  if(m[2]){rows=rows.filter(function(r){var v=r[m[2]],t=m[4].replace(/^'|'$/g,""),nv=num(v),nt=num(t);
    var a=isNaN(nv)||isNaN(nt)?String(v):nv,b=isNaN(nv)||isNaN(nt)?t:nt;
    return m[3]==="="?a==b:m[3]==="<>"?a!=b:m[3]===">"?a>b:m[3]==="<"?a<b:m[3]===">="?a>=b:a<=b})}
  var fields=m[1].split(",").map(function(s){return s.trim()});
  var result;
  if(m[5]){var groups={};rows.forEach(function(r){(groups[r[m[5]]]=groups[r[m[5]]]||[]).push(r)});
    result=Object.entries(groups).map(function(e){var o={};o[m[5]]=e[0];
      fields.forEach(function(f){var fm=f.match(/^(sum|avg|count|min|max)\((\w+|\*)\)$/i);
        if(fm)o[f]=agg(e[1].map(function(r){return num(r[fm[2]])||0}),fm[1].toLowerCase()==="avg"?"avg":fm[1].toLowerCase());
        else if(f!==m[5])o[f]=e[1][0][f]});return o});
  }else{result=rows.map(function(r){var o={};fields.forEach(function(f){
      var fm=f.match(/^(sum|avg|count|min|max)\((\w+|\*)\)$/i);
      o[f]=fm?agg(rows.map(function(x){return num(x[fm[2]])||0}),fm[1].toLowerCase()):r[f]});return o});
    if(fields.some(function(f){return /\(/.test(f)}))result=result.slice(0,1)}
  if(m[6]){var key=Object.keys(result[0]||{}).filter(function(k){return k.toLowerCase().indexOf(m[6].toLowerCase())>-1})[0]||m[6];
    result.sort(function(a,b){var d=(num(a[key])||0)-(num(b[key])||0);return (m[7]||"").toLowerCase()==="desc"?-d:d})}
  if(m[8])result=result.slice(0,+m[8]);
  if(!result.length){out.innerHTML="<p>No rows matched.</p>";return}
  var keys=Object.keys(result[0]);
  out.innerHTML="<table class='da-table'><tr>"+keys.map(function(k){return "<th>"+esc(k)+"</th>"}).join("")+"</tr>"+
    result.slice(0,50).map(function(r){return "<tr>"+keys.map(function(k){return "<td>"+esc(typeof r[k]==="number"?fmt(r[k]):r[k])+"</td>"}).join("")+"</tr>"}).join("")+"</table>";
}

/* ---------- formula bar: Excel / Python / R style ---------- */
function runFormula(){
  var f=$("formula").value.trim().replace(/^=/,""),out=$("formulaOut");
  var col=function(name){return state.rows.map(function(r){return num(r[name.toLowerCase()])}).filter(isFinite)};
  var m;
  if(m=f.match(/^(sum|average|mean|median|min|max|count|stdev|sd)\((\w+)\)$/i)){
    var s=stats(col(m[2]));var v={sum:s.sum,average:s.mean,mean:s.mean,median:s.median,min:s.min,max:s.max,count:s.count,stdev:s.sd,sd:s.sd}[m[1].toLowerCase()];
    out.innerHTML="<p><b>"+esc(f)+"</b> = "+fmt(v)+"</p>";return}
  if(m=f.match(/^(correl|cor)\((\w+)\s*,\s*(\w+)\)$/i)){
    out.innerHTML="<p><b>"+esc(f)+"</b> = "+fmt(corr(col(m[2]),col(m[3])))+"</p>";return}
  if(m=f.match(/^summary\((\w+)\)$/i)){var s2=stats(col(m[1]));
    out.innerHTML="<p>Min "+fmt(s2.min)+" · Q1 "+fmt(s2.q1)+" · Median "+fmt(s2.median)+" · Mean "+fmt(s2.mean)+" · Q3 "+fmt(s2.q3)+" · Max "+fmt(s2.max)+"</p>";return}
  if(m=f.match(/^lm\((\w+)\s*~\s*(\w+)\)$/i)){var r=regress(col(m[2]),col(m[1]));
    out.innerHTML="<p>"+esc(m[1])+" = "+fmt(r.intercept)+" + "+fmt(r.slope)+" × "+esc(m[2])+" · R² "+fmt(r.r2)+"</p>";return}
  if(m=f.match(/^growth\((\w+)\)$/i)){out.innerHTML="<p>Growth = "+pct(state.last?state.last.growth:0)+"</p>";return}
  out.innerHTML="<p>Formula not understood. Try SUM(sales), mean(sales), summary(sales), CORREL(sales,expense), lm(sales~expense)</p>";
}

/* ---------- sample / export / file ---------- */
function sample(){
  var prods=[["Tea",1200],["Coffee",2100],["Rice",3400],["Sugar",900],["Oil",2600]];
  var custs=["Ali","Sara","Ahmed","Fatima","Bilal","Ayesha"];
  var lines=["date,product,customer,sales,expense,quantity"];
  for(var mo=1;mo<=12;mo++)for(var i=0;i<prods.length;i++){
    var base=prods[i][1]*(1+mo*0.04)+((mo*i*37)%300);
    lines.push("2026-"+String(mo).padStart(2,"0")+"-01,"+prods[i][0]+","+custs[(mo+i)%custs.length]+","+
      Math.round(base)+","+Math.round(base*0.62)+","+Math.round(base/120));}
  $("csv").value=lines.join("\n");analyse({clearSheets:true});
}
function download(name,content,type){var a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([content],{type:type}));a.download=name;a.click()}
function downloadReport(){if(!state.last)analyse();
  download("bms-data-analyst-report.json",JSON.stringify(state.last,null,2),"application/json")}
function downloadCSV(){download("bms-data-analyst-data.csv",$("csv").value,"text/csv")}
function printReport(){window.print()}


/* ---------- Excel: every sheet read + combined (chunked, with progress) ---------- */
function yieldFrame(){return new Promise(function(r){setTimeout(r,0)})}
function setProgress(txt,pct){var el=$("uploadProgress");if(!el)return;el.style.display="block";
  el.innerHTML="<b>"+esc(txt)+"</b>"+(pct!=null?'<div style="height:10px;background:#e2eee6;border-radius:99px;margin-top:6px"><div style="height:10px;width:'+Math.max(0,Math.min(100,pct))+'%;background:var(--bms-button,#0a7d4f);border-radius:99px"></div></div>':"")}
function csvCell(v){var t=String(v==null?"":v);return /[",\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t}
function rowsToCSV(rows,cols){cols=cols||(rows.length?Object.keys(rows[0]):[]);
  return cols.join(",")+"\n"+rows.map(function(r){return cols.map(function(c){return csvCell(r[c])}).join(",")}).join("\n")}
function isMonthName(v){return !!monthKey(v)}
async function combineWorkbook(wb,onProgress){
  var names=wb.SheetNames||[];
  if(names.length>LIMITS.sheets)throw new Error("This workbook has "+names.length+" sheets. The browser version can combine up to "+LIMITS.sheets+" sheets at once — please split the file, or use cloud analysis when it opens (Coming Soon). Nothing was analysed, so no wrong result is shown.");
  var all=[],sheets=[],skipped=[],totalRows=0;
  var aggregate=/^(summary|total|totals|overall|grand[ _-]?total|dashboard|index|contents?|cover)$/i;
  for(var si=0;si<names.length;si++){
    var name=names[si];
    if(onProgress)onProgress("Reading sheet "+(si+1)+" of "+names.length+": "+name,Math.round(si/names.length*80));
    await yieldFrame();
    var ws=wb.Sheets[name];if(!ws)continue;
    var aoa=XLSX.utils.sheet_to_json(ws,{header:1,defval:"",raw:false});
    /* merged cells: fill the whole merged range with the top-left value */
    (ws["!merges"]||[]).forEach(function(mg){var v=(aoa[mg.s.r]||[])[mg.s.c];
      for(var r=mg.s.r;r<=mg.e.r;r++){aoa[r]=aoa[r]||[];for(var c=mg.s.c;c<=mg.e.c;c++)if(aoa[r][c]===""||aoa[r][c]==null)aoa[r][c]=v}});
    aoa=aoa.filter(function(r){return r.some(function(c){return String(c).trim()!==""})});
    if(aoa.length<2){skipped.push(name+" (empty)");continue}
    if(aggregate.test(name.trim())&&names.length>1){skipped.push(name);continue}
    var width=0;aoa.forEach(function(r){if(r.length>width)width=r.length});width=Math.min(LIMITS.cols,width);
    var lines=[];
    for(var ri=0;ri<aoa.length;ri+=4000){
      aoa.slice(ri,ri+4000).forEach(function(r){lines.push(r.slice(0,width).map(csvCell).join(","))});
      if(onProgress&&aoa.length>4000)onProgress("Reading sheet "+(si+1)+" of "+names.length+": "+name+" — "+Math.min(aoa.length,ri+4000)+" / "+aoa.length+" rows",Math.round((si+(ri/aoa.length))/names.length*80));
      await yieldFrame();
    }
    var rows=parseCSV(lines.join("\n"));
    /* drop repeated header rows inside the data */
    if(rows.length){var cols0=Object.keys(rows[0]);
      rows=rows.filter(function(r){var hits=cols0.filter(function(c){return String(r[c]).trim().toLowerCase().replace(/[^a-z0-9]+/g,"_")===c}).length;
        return hits<Math.max(2,cols0.length*0.6)})}
    if(!rows.length){skipped.push(name+" (no data rows)");continue}
    totalRows+=rows.length;
    if(totalRows>LIMITS.rows)throw new Error("This workbook has more than "+LIMITS.rows.toLocaleString()+" data rows across its sheets. That is beyond safe browser analysis — please split it by year/region, or use cloud analysis when it opens (Coming Soon). Nothing was analysed, so no wrong result is shown.");
    var cols=Object.keys(rows[0]);
    var hasArea=cols.some(function(c){return /area|exchange|region|city|branch|zone/.test(c)});
    var hasMonth=cols.some(function(c){return /month|period|date|year/.test(c)});
    var wideMonths=cols.filter(function(c){return isMonthName(c)}).length>=2;
    var sheetMonth=!hasMonth&&!wideMonths?monthKey(name):null;
    rows.forEach(function(r){
      if(!hasArea)r.region=name;                 /* sheet name = region */
      if(sheetMonth)r.month=sheetMonth;          /* sheet name = month */
      r.sheet=name;
      all.push(r);
    });
    sheets.push({name:name,rows:rows.length});
  }
  if(onProgress)onProgress("Combining "+sheets.length+" sheets — "+all.length.toLocaleString()+" rows…",88);
  await yieldFrame();
  var union=[];all.forEach(function(r){Object.keys(r).forEach(function(k){if(union.indexOf(k)<0)union.push(k)})});
  var first=["region","month","sheet"].filter(function(k){return union.indexOf(k)>-1});
  union=first.concat(union.filter(function(k){return first.indexOf(k)<0}));
  all=all.map(function(r){var o={};union.forEach(function(k){o[k]=r[k]==null?"":r[k]});return o});
  return {rows:all,cols:union,sheets:sheets,skipped:skipped};
}
window.__bmsCombineWorkbook=combineWorkbook;window.__bmsRowsToCSV=rowsToCSV;window.__bmsParseCSV=parseCSV;

document.addEventListener("DOMContentLoaded",function(){
  var saved=null;try{saved=localStorage.getItem("bms-analyst-csv")}catch(e){}
  if(saved)$("csv").value=saved;
  $("file").addEventListener("change",function(e){var f=e.target.files[0];if(!f)return;
    (async function(){
      try{
        if(f.size>LIMITS.fileMB*1024*1024)throw new Error("This file is "+(f.size/1048576).toFixed(1)+" MB. The browser version can analyse up to "+LIMITS.fileMB+" MB safely — please split the file, or use cloud analysis when it opens (Coming Soon). Nothing was analysed, so no wrong result is shown.");
        if(/\.xlsx?$/i.test(f.name)){
          if(!window.XLSX){alert("Excel reader loading. Try again in a moment, or save as CSV.");return}
          setProgress("Opening Excel file…",2);await yieldFrame();
          var buf=await f.arrayBuffer();
          var wb=XLSX.read(buf,{type:"array",cellDates:true});
          var combined=await combineWorkbook(wb,setProgress);
          if(!combined.rows.length)throw new Error("No data rows were found in any sheet of this Excel file.");
          setProgress("Analysing "+combined.rows.length.toLocaleString()+" rows from "+combined.sheets.length+" sheets…",94);
          await yieldFrame();
          $("csv").value=rowsToCSV(combined.rows,combined.cols);
          analyse({fromUpload:true,fileName:f.name,rows:combined.rows,sheetInfo:combined});
          var ans=areaMonth();
          if(ans&&ans.indexOf("not found")<0&&ans.indexOf("could be read")<0){
            $("aiAnswer").innerHTML=ans;
            var ap=$("areaMonthPanel");if(ap)setTimeout(function(){ap.scrollIntoView({behavior:"smooth",block:"start"})},120);
          }
          setProgress("✅ Done — "+combined.sheets.length+" sheets combined, "+combined.rows.length.toLocaleString()+" rows analysed.",100);
          return;
        }
        setProgress("Reading file…",10);await yieldFrame();
        var t=await f.text();$("csv").value=t;
        analyse({fromUpload:true,fileName:f.name,clearSheets:true});
        setProgress("✅ Done — file analysed.",100);
      }catch(err){
        setProgress("⚠️ "+(err&&err.message?err.message:"This file could not be read. Please check the file and try again."),null);
        var out=$("aiAnswer");if(out)out.innerHTML="<p>"+esc(err&&err.message?err.message:"This file could not be read.")+"</p>";
      }
    })();});
  ["pivotRow","pivotCol","pivotMeasure","pivotAgg"].forEach(function(id){
    var el=$(id);if(el)el.addEventListener("change",runPivot)});
  analyse();
});
window.analyse=analyse;window.sample=sample;window.downloadReport=downloadReport;
window.downloadCSV=downloadCSV;window.printReport=printReport;
window.runPivot=runPivot;window.runQuery=runQuery;window.runFormula=runFormula;


/* messy-data cleaning: trim, dedupe, date normalise, currency numbers */
function cleanRows(rows){
  var seen={},out=[],dup=0,trimmed=0;
  rows.forEach(function(r){var o={};Object.keys(r).forEach(function(k){
    var nk=String(k).trim().toLowerCase().replace(/\s+/g,"_"),v=r[k];
    if(typeof v==="string"){var tv=v.trim();if(tv!==v)trimmed++;v=tv;
      var m=v.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      if(m)v=m[3]+"-"+String(m[2]).padStart(2,"0")+"-"+String(m[1]).padStart(2,"0");
      if(/^(rs\.?|pkr|\$|€|£)\s*[\d,]+(\.\d+)?$/i.test(v))v=v.replace(/[^0-9.\-]/g,"");
      else if(/^[\d,]+(\.\d+)?$/.test(v)&&v.indexOf(",")>-1)v=v.replace(/,/g,"");
    }
    o[nk]=v;});
    var key=JSON.stringify(o);if(seen[key]){dup++;return}seen[key]=1;out.push(o);});
  state.cleaned={dup:dup,trimmed:trimmed,rows:out.length};
  var cn=document.getElementById("cleanNote");
  if(cn)cn.textContent="Auto-cleaned: "+out.length+" rows ready"+(dup?", "+dup+" duplicate rows removed":"")+" · columns auto-detected: "+(out.length?Object.keys(out[0]).join(", "):"—");
  return out;
}
var TEMPLATES={
sales:"date,product,customer,sales,expense\n2026-01-01,Tea,Ali,1200,300\n2026-02-01,Tea,Ali,1500,320\n2026-03-01,Coffee,Sara,2100,450\n2026-04-01,Tea,Sara,2600,500\n2026-05-01,Coffee,Ali,2900,520",
marketing:"date,channel,campaign,clicks,leads,cost\n2026-01-01,Facebook,Eid Sale,5200,310,45000\n2026-02-01,Google,Eid Sale,4100,390,52000\n2026-03-01,TikTok,Launch,9800,620,38000\n2026-04-01,Facebook,Launch,6100,455,47000",
finance:"date,account,category,income,expense\n2026-01-01,Sales,Revenue,850000,0\n2026-01-15,Rent,Operations,0,120000\n2026-02-01,Sales,Revenue,920000,0\n2026-02-15,Salaries,Operations,0,310000\n2026-03-01,Sales,Revenue,1040000,0",
ecommerce:"date,product,customer,orders,sales,returns\n2026-01-01,Shoes,Ali,42,126000,3\n2026-02-01,Shirt,Sara,65,97500,5\n2026-03-01,Shoes,Sara,58,174000,2\n2026-04-01,Watch,Ali,21,189000,1",
hr:"date,department,employee,salary,attendance\n2026-01-01,Sales,Ali,85000,96\n2026-01-01,Support,Sara,72000,98\n2026-02-01,Sales,Ali,85000,94\n2026-02-01,Support,Sara,75000,99\n2026-02-01,Tech,Omar,140000,97",
inventory:"date,product,warehouse,stock,sales\n2026-01-01,Tea,Lahore,420,180\n2026-02-01,Tea,Lahore,240,210\n2026-03-01,Coffee,Karachi,150,95\n2026-04-01,Coffee,Karachi,55,88",
survey:"date,question,segment,score,responses\n2026-01-01,Quality,Retail,4.2,320\n2026-02-01,Price,Retail,3.6,290\n2026-03-01,Quality,Online,4.6,410\n2026-04-01,Support,Online,4.4,380",
health:"date,clinic,doctor,patients,revenue\n2026-01-01,City Clinic,Dr A,340,510000\n2026-02-01,City Clinic,Dr A,390,585000\n2026-03-01,North Clinic,Dr B,280,420000\n2026-04-01,North Clinic,Dr B,330,495000"};
function loadTemplate(name){if(!TEMPLATES[name])return;$("csv").value=TEMPLATES[name];analyse({clearSheets:true});askAI("summary");}
window.loadTemplate=loadTemplate;

/* ---------- Ask AI (plain language, no coding) ---------- */
var AI_T={
en:{top:"Top seller",share:"of total",profit:"Profit",sales:"Sales",expense:"Expenses",growth:"Growth first to last period",fc:"Forecast next period",leave:"Customers not seen in the latest period",none:"None found — every customer appears in the latest period.",report:"Full report is ready below and downloading now.",nodata:"Add data first — upload Excel/CSV or tap Use sample data, then ask me again.",unknown:"Here is the full picture from your data",margin:"Margin"},
ur:{top:"سب سے زیادہ بکنے والی پروڈکٹ",share:"کل کا حصہ",profit:"منافع",sales:"فروخت",expense:"اخراجات",growth:"پہلے سے آخری دور تک بڑھوتری",fc:"اگلے دور کی پیش گوئی",leave:"تازہ دور میں نظر نہ آنے والے گاہک",none:"کوئی نہیں — ہر گاہک تازہ دور میں موجود ہے۔",report:"مکمل رپورٹ نیچے تیار ہے اور ڈاؤن لوڈ ہو رہی ہے۔",nodata:"پہلے ڈیٹا شامل کریں — Excel/CSV اپ لوڈ کریں یا نمونہ ڈیٹا استعمال کریں، پھر دوبارہ پوچھیں۔",unknown:"آپ کے ڈیٹا کی مکمل تصویر یہ ہے",margin:"مارجن"},
ar:{top:"الأكثر مبيعاً",share:"من الإجمالي",profit:"الربح",sales:"المبيعات",expense:"المصروفات",growth:"النمو من أول فترة لآخرها",fc:"توقّع الفترة القادمة",leave:"عملاء لم يظهروا في أحدث فترة",none:"لا أحد — كل عميل موجود في أحدث فترة.",report:"التقرير الكامل جاهز بالأسفل ويتم تنزيله الآن.",nodata:"أضف البيانات أولاً — ارفع Excel/CSV أو استخدم البيانات التجريبية ثم اسأل مجدداً.",unknown:"هذه هي الصورة الكاملة من بياناتك",margin:"الهامش"}};
function aiLang(){try{return localStorage.getItem("lang")||"en"}catch(e){return "en"}}
function aiT(){return AI_T[aiLang()]||AI_T.en}
function askAI(intent){
  var q=($("aiQ")?$("aiQ").value:"").toLowerCase(),t=aiT(),out=$("aiAnswer");
  if(!intent){
    if(/area|exchange|region|branch|zone|sheet|علاق|شیٹ|تمام|سب/.test(q)&&/month|growth|mahin|wise|measure|calculate|بڑھ|ماہ/.test(q))intent="areamonth";
    else if(/month.?wise|mahina.*growth|growth.*mahina|regions?.*growth|growth.*regions?|sheets?.*growth|growth.*sheets?|sab.*growth|tamam.*growth|har.*region/.test(q))intent="areamonth";
    else if(/product|sell|top|bik|پروڈکٹ|منتج/.test(q))intent="top";
    else if(/profit|munafa|منافع|ربح|margin/.test(q))intent="profit";
    else if(/forecast|next|aglay|اگلے|توق/.test(q))intent="forecast";
    else if(/customer|leaving|gahak|گاہک|عميل|عملاء/.test(q))intent="leaving";
    else if(/report|رپورٹ|تقرير/.test(q))intent="report";
    else if(/growth|barh|بڑھ/.test(q))intent="growth";
    else if(/unusual|anomaly|ajeeb/.test(q))intent="anomaly";
    else if(/best customer|top customer/.test(q))intent="bestcust";
    else intent="summary";
  }
  if(state.sheets.length&&state.rows.length&&$("csv").value.length===state.csvLength)analyse({rows:state.rows});
  else analyse();
  if(!state.rows.length){out.innerHTML="<p>"+esc(t.nodata)+"</p>";return}
  var M=state.measure,vals=state.rows.map(function(r){return num(r[M])}).filter(isFinite),st=stats(vals);
  var exp=state.expense?state.rows.reduce(function(a,r){return a+(num(r[state.expense])||0)},0):0;
  var profit=st.sum-exp,dim=state.catCols.filter(function(c){return /product|item/.test(c)})[0]||state.catCols[0];
  var cust=state.catCols.filter(function(c){return /customer|client/.test(c)})[0];
  var byP=state.dateCol?groupSum(state.rows.map(function(r){var o={};o._p=periodOf(r);o[M]=r[M];return o}),"_p",M).sort(function(a,b){return a[0]<b[0]?-1:1}):[];
  var pvals=byP.map(function(p){return p[1]}),growth=pvals.length>1&&pvals[0]?(pvals[pvals.length-1]-pvals[0])/Math.abs(pvals[0])*100:0;
  var html="";
  if(intent==="top"&&dim){var g=groupSum(state.rows,dim,M);html="<p><b>"+esc(t.top)+": "+esc(g[0][0])+"</b> — "+fmt(g[0][1])+" ("+pct(st.sum?g[0][1]/st.sum*100:0)+" "+esc(t.share)+")</p>";barChart("barChart",g);}
  else if(intent==="profit"){html="<p><b>"+esc(t.profit)+": "+fmt(profit)+"</b> · "+esc(t.sales)+": "+fmt(st.sum)+" · "+esc(t.expense)+": "+fmt(exp)+" · "+esc(t.margin)+": "+pct(st.sum?profit/st.sum*100:0)+"<br>"+esc(t.growth)+": "+pct(growth)+"</p>";}
  else if(intent==="forecast"){var reg=pvals.length>2?regress(pvals.map(function(_,i){return i}),pvals):null;var fc=reg?reg.predict(pvals.length):(pvals[pvals.length-1]||st.mean);
    html="<p><b>"+esc(t.fc)+": "+fmt(fc)+"</b> · "+esc(t.growth)+": "+pct(growth)+"</p>";
    if(byP.length)lineChart("trendChart",byP.map(function(p){return p[0]}),pvals,[fc]);}
  else if(intent==="leaving"&&cust&&byP.length){var last=byP[byP.length-1][0],seen={},all={};
    state.rows.forEach(function(r){all[r[cust]]=1;if(periodOf(r)===last)seen[r[cust]]=1});
    var gone=Object.keys(all).filter(function(c){return !seen[c]});
    html="<p><b>"+esc(t.leave)+":</b> "+(gone.length?esc(gone.join(", ")):esc(t.none))+"</p>";}
  else if(intent==="growth"){html="<p><b>"+esc(t.growth)+": "+pct(growth)+"</b> · "+esc(t.sales)+" "+fmt(st.sum)+"</p>";if(byP.length)lineChart("trendChart",byP.map(function(p){return p[0]}),pvals,[]);}
  else if(intent==="bestcust"&&cust){var gc=groupSum(state.rows,cust,M);html="<p><b>"+esc(gc[0][0])+"</b> — "+fmt(gc[0][1])+" ("+pct(st.sum?gc[0][1]/st.sum*100:0)+" "+esc(t.share)+")</p>";barChart("barChart",gc);}
  else if(intent==="anomaly"){var sd=stats(vals).sd,mean=st.mean;var odd=state.rows.filter(function(r){return Math.abs(num(r[M])-mean)>2*sd});
    html="<p><b>"+odd.length+"</b> unusual rows (far from average "+fmt(mean)+")"+(odd.length?": "+esc(odd.slice(0,5).map(function(r){return fmt(num(r[M]))}).join(", ")):"")+"</p>";}
  else if(intent==="areamonth"){html=areaMonth();}
  else if(intent==="report"){html="<p>"+esc(t.report)+"</p>";out.innerHTML=html;downloadReport();return}
  else{var g2=dim?groupSum(state.rows,dim,M):[];html="<p><b>"+esc(t.unknown)+":</b> "+esc(t.sales)+" "+fmt(st.sum)+" · "+esc(t.profit)+" "+fmt(profit)+" · "+esc(t.growth)+" "+pct(growth)+(g2.length?" · "+esc(t.top)+": "+esc(g2[0][0]):"")+"</p>";}
  out.innerHTML=html;
  var panel=$("analysisResult")||$("stats");if(panel)panel.scrollIntoView({behavior:"smooth",block:"start"});
}
function aiVoice(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition,out=$("aiAnswer");
  if(!SR){out.innerHTML="<p>Voice is not available in this browser — type your question instead.</p>";return}
  var map={ur:"ur-PK",ar:"ar-SA",fa:"fa-IR",hi:"hi-IN",bn:"bn-BD",es:"es-ES",fr:"fr-FR",pt:"pt-BR",tr:"tr-TR",id:"id-ID",zh:"zh-CN",ru:"ru-RU",de:"de-DE",ja:"ja-JP",en:"en-US"};
  var rec=new SR();rec.lang=map[aiLang()]||"en-US";rec.interimResults=false;
  rec.onresult=function(e){var txt=e.results[0][0].transcript;$("aiQ").value=txt;askAI();};
  rec.onerror=function(){out.innerHTML="<p>Voice did not work — type your question instead.</p>"};
  out.innerHTML="<p>🎤 Listening… speak now.</p>";try{rec.start()}catch(e){out.innerHTML="<p>Voice did not work — type your question instead.</p>"}
}
window.askAI=askAI;window.aiVoice=aiVoice;
function downloadExcel(){
  if(!state.rows.length)analyse();
  if(window.XLSX&&state.rows.length){
    var wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(state.rows),"Data");
    var sum=[{metric:"Rows",value:state.rows.length}];
    if(state.last)Object.keys(state.last).forEach(function(k){var v=state.last[k];if(typeof v==="number"||typeof v==="string")sum.push({metric:k,value:v})});
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(sum),"Summary");
    if(state.sheets&&state.sheets.length)XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(state.sheets),"Sheets Combined");
    if(state.areaMonth&&state.areaMonth.rows.length)XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(state.areaMonth.rows),"Area Month Growth");
    XLSX.writeFile(wb,"bms-data-analysis.xlsx");return;
  }
  downloadCSV();
}
function downloadPDF(){if(!state.rows.length)analyse();window.print();}
window.downloadExcel=downloadExcel;window.downloadPDF=downloadPDF;


/* ---------- area month-wise growth ---------- */
var MONTHS={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12,
 january:1,february:2,march:3,april:4,june:6,july:7,august:8,september:9,october:10,november:11,december:12};
function monthKey(v){
  var s=String(v==null?"":v).trim().toLowerCase();if(!s)return null;
  var m=s.match(/^(\d{4})[-\/](\d{1,2})/);if(m)return m[1]+"-"+String(+m[2]).padStart(2,"0");
  m=s.match(/^(\d{1,2})[-\/](\d{4})$/);if(m)return m[2]+"-"+String(+m[1]).padStart(2,"0");
  m=s.match(/^([a-z]+)[-\s]?(\d{2,4})?$/);
  if(m&&MONTHS[m[1]]){var y=m[2]?(+m[2]<100?2000+ +m[2]:+m[2]):2026;
    return y+"-"+String(MONTHS[m[1]]).padStart(2,"0")}
  m=s.match(/^(\d{4})$/);if(m)return m[1]+"-01";
  return null;
}
function areaMonth(){
  var rows=state.rows,M=state.measure;
  var areaCol=state.cols.filter(function(c){return /^(region|area|exchange|city|branch|zone)$/.test(c)})[0]
    ||state.cols.filter(function(c){return /region|area|exchange|city|branch|zone/.test(c)})[0]
    ||state.catCols.filter(function(c){return /name/.test(c)})[0]||state.catCols[0];
  var monthCol=state.cols.filter(function(c){return /month|period/.test(c)})[0]||state.dateCol
    ||state.cols.filter(function(c){return /year/.test(c)&&rows.some(function(r){return monthKey(r[c])})})[0];
  var wideCols=state.cols.filter(function(c){return monthKey(c)});
  var areaCols=state.cols.filter(function(c){return /region|area|exchange|city|branch|zone/.test(c)});
  if(!areaCols.length&&areaCol)areaCols=[areaCol];
  var areaOf=function(r){for(var i=0;i<areaCols.length;i++){var v=r[areaCols[i]];
    if(v!=null&&String(v).trim()!=="")return String(v).trim()}return "—"};
  var matrix={},monthsSet={},usedWide=false,usedLong=false;
  rows.forEach(function(r){
    var a=areaOf(r),didWide=false;
    if(wideCols.length>=2){wideCols.forEach(function(c){
      if(r[c]!=null&&String(r[c]).trim()!==""){var mk=monthKey(c);monthsSet[mk]=1;didWide=true;
        (matrix[a]=matrix[a]||{})[mk]=(matrix[a][mk]||0)+(num(r[c])||0)}})}
    if(didWide)usedWide=true;
    if(monthCol){var mk2=null;var mCols=state.cols.filter(function(c){return /month|period|date|year/.test(c)});
      for(var mi=0;mi<mCols.length&&!mk2;mi++)mk2=monthKey(r[mCols[mi]]);
      if(mk2&&r[M]!=null&&String(r[M]).trim()!==""){monthsSet[mk2]=1;usedLong=true;
        (matrix[a]=matrix[a]||{})[mk2]=(matrix[a][mk2]||0)+(num(r[M])||0)}}
  });
  if(usedWide&&!usedLong)M="value";
  if(!Object.keys(matrix).length)return "<p>Region + month columns not found. Your file needs a region/area/exchange column (or one sheet per region) and a month/date column (or one sheet per month).</p>";
  var months=Object.keys(monthsSet).sort();
  if(!months.length)return "<p>No month values could be read from the "+esc(monthCol||"month")+" column.</p>";
  var areas=Object.keys(matrix).sort(function(a,b){
    var ta=months.reduce(function(s,m){return s+(matrix[a][m]||0)},0);
    var tb=months.reduce(function(s,m){return s+(matrix[b][m]||0)},0);return tb-ta});
  var flat=[];
  var body=areas.map(function(a){
    var total=months.reduce(function(s,m){return s+(matrix[a][m]||0)},0);
    var first=matrix[a][months[0]]||0,last=matrix[a][months[months.length-1]]||0;
    var totGrowth=first?(last-first)/Math.abs(first)*100:NaN;
    var rec={Area:a};months.forEach(function(m){rec[m]=matrix[a][m]||0});
    rec.Total=total;rec["Growth %"]=isFinite(totGrowth)?Math.round(totGrowth*100)/100:"—";flat.push(rec);
    var cells=months.map(function(m,i){var v=matrix[a][m]||0;
      var g=i&&matrix[a][months[i-1]]?(v-matrix[a][months[i-1]])/Math.abs(matrix[a][months[i-1]])*100:NaN;
      return "<td>"+fmt(v)+(isFinite(g)?"<br><small style='color:"+(g>=0?"#0a7d4f":"#c0392b")+"'>"+(g>=0?"▲":"▼")+" "+pct(Math.abs(g))+"</small>":"")+"</td>"}).join("");
    return "<tr><td><b>"+esc(a)+"</b></td>"+cells+"<td><b>"+fmt(total)+"</b></td><td><b>"+pct(totGrowth)+"</b></td></tr>";
  }).join("");
  var monthTotals=months.map(function(m){return areas.reduce(function(s,a){return s+(matrix[a][m]||0)},0)});
  var grand=monthTotals.reduce(function(a,b){return a+b},0);
  var gFirst=monthTotals[0],gLast=monthTotals[monthTotals.length-1];
  var gGrowth=gFirst?(gLast-gFirst)/Math.abs(gFirst)*100:NaN;
  state.areaMonth={rows:flat,months:months,areas:areas,measure:M};
  var panel=$("areaMonthPanel"),out=$("areaMonthOut");
  if(panel&&out){panel.style.display="block";
    out.innerHTML="<table class='da-table'><tr><th>Area</th>"+months.map(function(m){return "<th>"+esc(m)+"</th>"}).join("")+"<th>Total</th><th>Growth</th></tr>"+body+
      "<tr><td><b>Total</b></td>"+monthTotals.map(function(v){return "<td><b>"+fmt(v)+"</b></td>"}).join("")+"<td><b>"+fmt(grand)+"</b></td><td><b>"+pct(gGrowth)+"</b></td></tr></table>";
    barChart("areaChart",months.map(function(m,i){return[m,monthTotals[i]]}));
  }
  var best=areas[0];
  return "<p><b>Regions month-wise growth ("+esc(M)+"):</b> "+areas.length+" regions × "+months.length+" months ("+esc(months[0])+" → "+esc(months[months.length-1])+")"+(state.sheets.length?" · all "+state.sheets.length+" sheets measured":"")+" · Total "+fmt(grand)+" · Growth "+pct(gGrowth)+(best?" · Top region: "+esc(best):"")+". Table, graph and download are below.</p>";
}
function downloadAreaMonth(){
  if(!state.areaMonth)areaMonth();
  if(window.XLSX&&state.areaMonth&&state.areaMonth.rows.length){
    var wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(state.areaMonth.rows),"Area Month Growth");
    XLSX.writeFile(wb,"bms-area-month-growth.xlsx");return;
  }
  if(state.areaMonth){var cols=Object.keys(state.areaMonth.rows[0]||{});
    download("bms-area-month-growth.csv",cols.join(",")+"\n"+state.areaMonth.rows.map(function(r){
      return cols.map(function(c){return r[c]}).join(",")}).join("\n"),"text/csv");}
}
window.areaMonth=areaMonth;window.downloadAreaMonth=downloadAreaMonth;

})();
