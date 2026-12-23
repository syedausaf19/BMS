/* BMS Data Analyst Pro — browser analytics engine.
   Stats, charts, pivot, forecast, cohort, anomaly, RFM, ABC,
   accounts maths, SQL-ish query, Excel/Python/R-style formulas.
   No data leaves the device. Server/live connectors = Coming Soon. */
(function(){"use strict";
var $=function(id){return document.getElementById(id)};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var fmt=function(n){if(!isFinite(n))return"—";return (Math.round(n*100)/100).toLocaleString("en-US",{maximumFractionDigits:2})};
var pct=function(n){return isFinite(n)?fmt(n)+"%":"—"};
var num=function(v){if(typeof v==="number")return v;var s=String(v==null?"":v).trim();if(!s)return NaN;
  var neg=/^\(.*\)$/.test(s);if(neg)s=s.slice(1,-1);
  var mult=1;var sm=s.match(/(lakh|lac|crore|cr|million|thousand|k|m)\s*$/i);
  if(sm){var u=sm[1].toLowerCase();mult=(u==="lakh"||u==="lac")?100000:(u==="crore"||u==="cr")?10000000:(u==="million"||u==="m")?1000000:1000;
    s=s.slice(0,sm.index);}
  var n=parseFloat(s.replace(/[^0-9.\-]/g,""));if(isNaN(n))return NaN;
  return (neg?-Math.abs(n):n)*mult;};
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
  var rawH=split(lines[hi]);
  /* two-row header (merged group row + sub-header): combine when the row
     above has text and the header row alone has blanks/duplicates */
  if(hi>0){var above=split(lines[hi-1]);
    var aboveText=above.filter(function(c){return c&&isNaN(num(c))}).length;
    var blanks=rawH.filter(function(c){return !c}).length;
    var dupH=rawH.length-new Set(rawH.map(function(c){return c.toLowerCase()})).size;
    if(aboveText>=2&&(blanks>0||dupH>0)){
      var lastGroup="";
      rawH=rawH.map(function(c,j){var g=(above[j]||"").trim();if(g)lastGroup=g;
        return (lastGroup&&c&&lastGroup.toLowerCase()!==c.toLowerCase())?lastGroup+" "+c:(c||lastGroup);});
    }}
  var seenH={},h=rawH.map(function(x,j){var k=x.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")||("col"+(j+1));if(seenH[k])k=k+"_"+(j+1);seenH[k]=1;return k});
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
function pickMeasure(cols){var pats=[/net.*add/,/net.*(sale|revenue)/,/^net/,/add/,/^(sales|revenue|amount|income)$/,/gross.*sale/,/sale/,/revenue/,/amount/,/income/,/total/,/value/,/qty|quantity|count/,/price/];
  for(var i=0;i<pats.length;i++){var hit=cols.filter(function(c){return pats[i].test(c)&&!/percent|pct|rate|growth|churn/.test(c)})[0];if(hit)return hit}
  return cols.filter(function(c){return !/percent|pct|rate|growth|year|month/.test(c)})[0]||cols[0]}
function analyse(opts){
  if(opts&&opts.sheetInfo){state.sheets=opts.sheetInfo.sheets||[];state.skippedSheets=opts.sheetInfo.skipped||[]}
  else if(opts&&opts.clearSheets){state.sheets=[];state.skippedSheets=[]}
  var rows=cleanRows(opts&&opts.rows&&opts.rows.length?opts.rows:
    (state.bigFile&&state.rows&&state.rows.length&&!(opts&&opts.fromUpload)?state.rows:parseCSV($("csv").value)));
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

  }
  try{proRender()}catch(e){}
  try{renderWarnings()}catch(e){}
  try{autoChartRender()}catch(e){}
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



/* ---------- Own Excel (.xlsx) reader + writer: no CDN, works offline ----------
   Root fix v54: the SheetJS CDN script could fail to load (slow/blocked
   network) and the upload then silently left the old sample result on
   screen. Reading and writing Excel now happens on-device with this code,
   so a customer's sheet is analysed even with no internet after login. */
function _xmlUnesc(s){return String(s==null?"":s).replace(/&lt;/g,"<").replace(/&gt;/g,">")
  .replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,function(m,n){return String.fromCharCode(+n)})
  .replace(/&#x([0-9a-fA-F]+);/g,function(m,n){return String.fromCharCode(parseInt(n,16))}).replace(/&amp;/g,"&");}
function _xmlEsc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function _colToNum(letters){var n=0;for(var i=0;i<letters.length;i++)n=n*26+(letters.charCodeAt(i)-64);return n-1;}
function _numToCol(n){var s="";n++;while(n>0){var m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26);}return s;}
function _decodeCell(ref){var m=String(ref).replace(/\$/g,"").match(/^([A-Z]+)(\d+)$/i);
  return m?{c:_colToNum(m[1].toUpperCase()),r:+m[2]-1}:{c:0,r:0};}
async function _unzip(buf){
  var dv=new DataView(buf),u8=new Uint8Array(buf),files={},eocd=-1;
  for(var i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-66000);i--){
    if(dv.getUint32(i,true)===0x06054b50){eocd=i;break;}}
  if(eocd<0)throw new Error("This is not a readable .xlsx file. Please save it as .xlsx or CSV and try again.");
  var count=dv.getUint16(eocd+10,true),off=dv.getUint32(eocd+16,true);
  for(var n=0;n<count;n++){
    if(dv.getUint32(off,true)!==0x02014b50)break;
    var method=dv.getUint16(off+10,true),csize=dv.getUint32(off+20,true);
    var nlen=dv.getUint16(off+28,true),elen=dv.getUint16(off+30,true),clen=dv.getUint16(off+32,true);
    var lho=dv.getUint32(off+42,true);
    var name=new TextDecoder().decode(u8.subarray(off+46,off+46+nlen));
    var lnlen=dv.getUint16(lho+26,true),lelen=dv.getUint16(lho+28,true);
    var start=lho+30+lnlen+lelen,comp=u8.subarray(start,start+csize);
    if(method===0)files[name]=comp.slice();
    else if(method===8){
      if(typeof DecompressionStream==="undefined")throw new Error("This browser cannot open .xlsx files. Please save the sheet as CSV and upload that.");
      var stream=new Blob([comp]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      files[name]=new Uint8Array(await new Response(stream).arrayBuffer());
    }
    off+=46+nlen+elen+clen;
  }
  return files;
}
function _zipStore(entries){ /* entries: [{name,text}] stored (no compression) */
  var enc=new TextEncoder(),parts=[],central=[],offset=0;
  function crc32(bytes){var table=crc32.t;if(!table){table=crc32.t=[];for(var i=0;i<256;i++){var c=i;
    for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;table[i]=c>>>0;}}
    var crc=0xFFFFFFFF;for(var j=0;j<bytes.length;j++)crc=table[(crc^bytes[j])&0xFF]^(crc>>>8);
    return (crc^0xFFFFFFFF)>>>0;}
  entries.forEach(function(e){
    var name=enc.encode(e.name),data=enc.encode(e.text),crc=crc32(data);
    var lh=new DataView(new ArrayBuffer(30));
    lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);
    lh.setUint32(14,crc,true);lh.setUint32(18,data.length,true);lh.setUint32(22,data.length,true);
    lh.setUint16(26,name.length,true);
    parts.push(new Uint8Array(lh.buffer),name,data);
    var ch=new DataView(new ArrayBuffer(46));
    ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);
    ch.setUint16(8,0x0800,true);ch.setUint32(16,crc,true);
    ch.setUint32(20,data.length,true);ch.setUint32(24,data.length,true);
    ch.setUint16(28,name.length,true);ch.setUint32(42,offset,true);
    central.push(new Uint8Array(ch.buffer),name);
    offset+=30+name.length+data.length;
  });
  var centralSize=central.reduce(function(s,p){return s+p.length},0);
  var eo=new DataView(new ArrayBuffer(22));
  eo.setUint32(0,0x06054b50,true);eo.setUint16(8,entries.length,true);eo.setUint16(10,entries.length,true);
  eo.setUint32(12,centralSize,true);eo.setUint32(16,offset,true);
  return new Blob(parts.concat(central,[new Uint8Array(eo.buffer)]),
    {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
function _sheetXml(rows){ /* rows: array of objects or arrays */
  var cols=[];
  rows.forEach(function(r){if(Array.isArray(r)){for(var i=0;i<r.length;i++)if(cols.indexOf(i)<0)cols.push(i);}
    else Object.keys(r).forEach(function(k){if(cols.indexOf(k)<0)cols.push(k);});});
  var aoa=[];
  if(rows.length&&!Array.isArray(rows[0]))aoa.push(cols.slice());
  rows.forEach(function(r){aoa.push(cols.map(function(c){return Array.isArray(r)?r[c]:r[c];}));});
  var out=['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'];
  aoa.forEach(function(row,ri){
    out.push('<row r="'+(ri+1)+'">');
    row.forEach(function(v,ci){
      if(v==null||v==="")return;
      var ref=_numToCol(ci)+(ri+1);
      if(typeof v==="number"&&isFinite(v))out.push('<c r="'+ref+'"><v>'+v+'</v></c>');
      else out.push('<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+_xmlEsc(String(v).slice(0,32000))+'</t></is></c>');
    });
    out.push('</row>');
  });
  out.push('</sheetData></worksheet>');
  return out.join("");
}
function writeXlsx(sheets,fileName){ /* sheets: [{name,rows}] */
  var used={},names=sheets.map(function(s,i){
    var n=String(s.name||("Sheet"+(i+1))).replace(/[\\\/\?\*\[\]:]/g," ").slice(0,31)||("Sheet"+(i+1));
    var base=n,k=2;while(used[n.toLowerCase()])n=base.slice(0,28)+" "+(k++);used[n.toLowerCase()]=1;return n;});
  var entries=[
    {name:"[Content_Types].xml",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+
      names.map(function(_,i){return '<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';}).join("")+'</Types>'},
    {name:"_rels/.rels",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
    {name:"xl/workbook.xml",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+
      names.map(function(n,i){return '<sheet name="'+_xmlEsc(n)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>';}).join("")+'</sheets></workbook>'},
    {name:"xl/_rels/workbook.xml.rels",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
      names.map(function(_,i){return '<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>';}).join("")+'</Relationships>'}
  ];
  sheets.forEach(function(s,i){entries.push({name:"xl/worksheets/sheet"+(i+1)+".xml",text:_sheetXml(s.rows||[])});});
  var a=document.createElement("a");a.href=URL.createObjectURL(_zipStore(entries));a.download=fileName;a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
}
async function readXlsx(buf){
  var files=await _unzip(buf),dec=new TextDecoder();
  function txt(name){return files[name]?dec.decode(files[name]):"";}
  var shared=[];
  var ss=txt("xl/sharedStrings.xml");
  if(ss){var siRe=/<si>([\s\S]*?)<\/si>/g,m;
    while((m=siRe.exec(ss))){var parts=[],tRe=/<t[^>]*>([\s\S]*?)<\/t>/g,t;
      while((t=tRe.exec(m[1])))parts.push(_xmlUnesc(t[1]));
      shared.push(parts.join(""));}}
  /* date styles: built-in date format ids + custom formats containing y/m/d */
  var dateStyles={};
  var styles=txt("xl/styles.xml");
  if(styles){
    var custom={};var nfRe=/<numFmt[^>]*numFmtId="(\d+)"[^>]*formatCode="([^"]*)"/g,nf;
    while((nf=nfRe.exec(styles)))custom[nf[1]]=_xmlUnesc(nf[2]);
    var xfs=(styles.match(/<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/)||[])[1]||"";
    var xfRe=/<xf[^>]*numFmtId="(\d+)"[^>]*>/g,xf,idx=0;
    while((xf=xfRe.exec(xfRe.lastIndex===0?xfs:xfs))){
      var id=+xf[1];
      if((id>=14&&id<=22)||(custom[id]&&/[ymd]/i.test(custom[id].replace(/"[^"]*"/g,""))))dateStyles[idx]=1;
      idx++;if(idx>500)break;}
  }
  var wb=txt("xl/workbook.xml"),rels=txt("xl/_rels/workbook.xml.rels"),relMap={};
  /* attribute order differs between Excel/LibreOffice/openpyxl — parse
     each tag's attributes separately instead of assuming an order */
  (rels.match(/<Relationship\b[^>]*>/g)||[]).forEach(function(tag){
    var id=(tag.match(/\bId="([^"]+)"/)||[])[1],tg=(tag.match(/\bTarget="([^"]+)"/)||[])[1];
    if(id&&tg)relMap[id]=tg;});
  var sheets=[];
  (wb.match(/<sheet\b[^>]*>/g)||[]).forEach(function(tag){
    var nm=(tag.match(/\bname="([^"]*)"/)||[])[1]||"Sheet";
    var rid=(tag.match(/r:id="([^"]+)"/)||[])[1]||"";
    var target=relMap[rid]||"";
    var path=target.charAt(0)==="/"?target.slice(1):("xl/"+target.replace(/^\.\//,""));
    sheets.push({name:_xmlUnesc(nm),path:path});
  });
  if(!sheets.length)throw new Error("No sheets were found in this Excel file.");
  sheets.forEach(function(sh){
    var xml=txt(sh.path),aoa=[],formulas={},merges=[];
    var mgRe=/<mergeCell[^>]*ref="([A-Z]+\d+):([A-Z]+\d+)"/g,mg;
    while((mg=mgRe.exec(xml)))merges.push({s:_decodeCell(mg[1]),e:_decodeCell(mg[2])});
    var rowRe=/<row[^>]*>([\s\S]*?)<\/row>|<row[^>]*\/>/g,rowM;
    while((rowM=rowRe.exec(xml))){
      var inner=rowM[1]||"";
      var cRe=/<c\s+([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,cm;
      while((cm=cRe.exec(inner))){
        var attrs=cm[1],body=cm[2]||"";
        var ref=(attrs.match(/r="([A-Z]+\d+)"/)||[])[1];if(!ref)continue;
        var pos=_decodeCell(ref);
        var type=(attrs.match(/t="([^"]+)"/)||[])[1]||"n";
        var styleIdx=(attrs.match(/s="(\d+)"/)||[])[1];
        var f=(body.match(/<f[^>]*>([\s\S]*?)<\/f>/)||[])[1];
        var v=(body.match(/<v>([\s\S]*?)<\/v>/)||[])[1];
        var val="";
        if(type==="s"&&v!=null)val=shared[+v]||"";
        else if(type==="inlineStr"){var ps=[],tRe2=/<t[^>]*>([\s\S]*?)<\/t>/g,t2;
          while((t2=tRe2.exec(body)))ps.push(_xmlUnesc(t2[1]));val=ps.join("");}
        else if(type==="str")val=_xmlUnesc(v||"");
        else if(type==="b")val=(v==="1"||v==="true")?"TRUE":"FALSE";
        else if(type==="e")val=_xmlUnesc(v||"#ERROR");
        else if(v!=null&&v!==""){
          var numv=parseFloat(v);
          if(styleIdx!=null&&dateStyles[+styleIdx]&&isFinite(numv)&&numv>20000&&numv<80000){
            var d=new Date(Math.round((numv-25569)*86400000));
            val=d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0")+"-"+String(d.getUTCDate()).padStart(2,"0");
          }else val=isFinite(numv)?String(numv):_xmlUnesc(v);
        }
        aoa[pos.r]=aoa[pos.r]||[];aoa[pos.r][pos.c]=val;
        if(f)formulas[ref]=_xmlUnesc(f);
      }
    }
    for(var r=0;r<aoa.length;r++){aoa[r]=aoa[r]||[];
      for(var c=0;c<aoa[r].length;c++)if(aoa[r][c]==null)aoa[r][c]="";}
    sh.aoa=aoa;sh.formulas=formulas;sh.merges=merges;delete sh.path;
  });
  return sheets;
}
/* Real PDF download (no print dialog needed): plain text report, multi-page. */
function downloadPdfReport(title,lines,fileName){
  var wrapped=[];
  lines.forEach(function(line){
    var s=String(line==null?"":line).replace(/[^\x20-\x7E]/g," ");
    while(s.length>96){var cut=s.lastIndexOf(" ",96);if(cut<40)cut=96;
      wrapped.push(s.slice(0,cut));s=s.slice(cut).replace(/^\s+/,"");}
    wrapped.push(s);
  });
  var pages=[];for(var i=0;i<wrapped.length;i+=46)pages.push(wrapped.slice(i,i+46));
  if(!pages.length)pages=[[]];
  function escPdf(s){return s.replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)");}
  var objects=[],offsets=[];
  function addObj(body){objects.push(body);return objects.length;}
  var fontId=addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  var boldId=addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  var pageIds=[],contentIds=[];
  pages.forEach(function(pageLines,pi){
    var stream="BT /F2 16 Tf 48 792 Td ("+escPdf(pi===0?title:title+" (continued)")+") Tj ET\n";
    stream+="BT /F1 10.5 Tf 48 762 Td 14 TL\n";
    pageLines.forEach(function(l){stream+="("+escPdf(l)+") Tj T*\n";});
    stream+="ET\nBT /F1 8 Tf 48 30 Td (BMS by Branleash - Data Analyst report - page "+(pi+1)+" of "+pages.length+") Tj ET";
    contentIds.push(addObj("<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream"));
    pageIds.push(null);
  });
  var pagesId=objects.length+pages.length+1;
  pages.forEach(function(_,pi){
    pageIds[pi]=addObj("<< /Type /Page /Parent "+pagesId+" 0 R /MediaBox [0 0 595 842] "+
      "/Resources << /Font << /F1 "+fontId+" 0 R /F2 "+boldId+" 0 R >> >> /Contents "+contentIds[pi]+" 0 R >>");
  });
  addObj("<< /Type /Pages /Kids ["+pageIds.map(function(id){return id+" 0 R";}).join(" ")+"] /Count "+pages.length+" >>");
  var catalogId=addObj("<< /Type /Catalog /Pages "+pagesId+" 0 R >>");
  var pdf="%PDF-1.4\n";
  objects.forEach(function(body,i){offsets[i]=pdf.length;pdf+=(i+1)+" 0 obj\n"+body+"\nendobj\n";});
  var xref=pdf.length;
  pdf+="xref\n0 "+(objects.length+1)+"\n0000000000 65535 f \n";
  offsets.forEach(function(o){pdf+=String(o).padStart(10,"0")+" 00000 n \n";});
  pdf+="trailer\n<< /Size "+(objects.length+1)+" /Root "+catalogId+" 0 R >>\nstartxref\n"+xref+"\n%%EOF";
  var a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([pdf],{type:"application/pdf"}));a.download=fileName;a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
}

/* ---------- Excel: every sheet read + combined (chunked, with progress) ---------- */
function yieldFrame(){return new Promise(function(r){setTimeout(r,0)})}
function setProgress(txt,pct){var el=$("uploadProgress");if(!el)return;el.style.display="block";
  el.innerHTML="<b>"+esc(txt)+"</b>"+(pct!=null?'<div style="height:10px;background:#e2eee6;border-radius:99px;margin-top:6px"><div style="height:10px;width:'+Math.max(0,Math.min(100,pct))+'%;background:var(--bms-button,#0a7d4f);border-radius:99px"></div></div>':"")}
function csvCell(v){var t=String(v==null?"":v);return /[",\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t}
function rowsToCSV(rows,cols){cols=cols||(rows.length?Object.keys(rows[0]):[]);
  return cols.join(",")+"\n"+rows.map(function(r){return cols.map(function(c){return csvCell(r[c])}).join(",")}).join("\n")}
function isMonthName(v){return !!monthKey(v)}
function evalSheetFormula(f,aoa,ws){
  /* safe evaluator for simple sheet formulas: =SUM(A2:A9), =AVERAGE(..),
     =A2+B2, =A2*1.17, =COUNT(..), =MIN/MAX(..). No eval of arbitrary text. */
  try{
    var expr=String(f||"").replace(/^=/,"").trim();
    function cellVal(ref){var rc=_decodeCell(ref);
      var row=aoa[rc.r]||[];var v=num(row[rc.c]);return isFinite(v)?v:0;}
    function rangeVals(a,b){var ra=_decodeCell(a),rb=_decodeCell(b),out=[];
      for(var r=Math.min(ra.r,rb.r);r<=Math.max(ra.r,rb.r);r++)
        for(var c=Math.min(ra.c,rb.c);c<=Math.max(ra.c,rb.c);c++){
          var v=num((aoa[r]||[])[c]);if(isFinite(v))out.push(v);}
      return out;}
    expr=expr.replace(/(SUM|AVERAGE|AVG|COUNT|MIN|MAX)\(\s*([A-Z]+\$?\d+)\s*:\s*([A-Z]+\$?\d+)\s*\)/gi,
      function(m,fn,a,b){var vals=rangeVals(a,b);if(!vals.length)return "0";
        var s=vals.reduce(function(x,y){return x+y},0);
        fn=fn.toUpperCase();
        return String(fn==="SUM"?s:fn==="COUNT"?vals.length:fn==="MIN"?Math.min.apply(null,vals):
          fn==="MAX"?Math.max.apply(null,vals):s/vals.length);});
    expr=expr.replace(/\$?[A-Z]+\$?\d+/g,function(ref){return String(cellVal(ref));});
    expr=expr.replace(/%/g,"/100");
    if(!/^[\d\s+\-*/().]+$/.test(expr))return null;
    var val=Function('"use strict";return('+expr+')')();
    return (typeof val==="number"&&isFinite(val))?val:null;
  }catch(e){return null;}
}
async function combineWorkbook(sheetList,onProgress){
  var names=sheetList.map(function(s){return s.name});
  if(names.length>LIMITS.sheets)throw new Error("This workbook has "+names.length+" sheets. The browser version can combine up to "+LIMITS.sheets+" sheets at once — please split the file, or use cloud analysis when it opens (Coming Soon). Nothing was analysed, so no wrong result is shown.");
  var all=[],sheets=[],skipped=[],totalRows=0;
  var aggregate=/^(summary|total|totals|overall|grand[ _-]?total|dashboard|index|contents?|cover)$/i;
  for(var si=0;si<names.length;si++){
    var name=names[si];
    if(onProgress)onProgress("Reading sheet "+(si+1)+" of "+names.length+": "+name,Math.round(si/names.length*80));
    await yieldFrame();
    var sh=sheetList[si];if(!sh)continue;
    var aoa=sh.aoa.map(function(r){return r.slice()});
    /* formula cells without a cached value + error cells (#DIV/0! etc):
       evaluate simple formulas ourselves, blank errors and count them */
    aoa.forEach(function(row,ri){row.forEach(function(v,ci){
      if(/^#(DIV|VALUE|REF|NAME|N\/A|NUM|NULL|ERROR)/.test(String(v||""))){
        aoa[ri][ci]="";state.messy=state.messy||{};state.messy.formulaErrors=(state.messy.formulaErrors||0)+1;}});});
    Object.keys(sh.formulas||{}).forEach(function(addr){
      var rc=_decodeCell(addr);aoa[rc.r]=aoa[rc.r]||[];
      if(aoa[rc.r][rc.c]==null||aoa[rc.r][rc.c]===""){
        var fv=evalSheetFormula(sh.formulas[addr],aoa,null);
        if(fv!=null&&isFinite(fv))aoa[rc.r][rc.c]=String(fv);}});
    /* merged cells: a merge spanning most of the width in the top rows is a
       title, not data — clear it; other merges fill the whole range */
    var sheetWidth=0;aoa.forEach(function(r){if(r.length>sheetWidth)sheetWidth=r.length});
    (sh.merges||[]).forEach(function(mg){var v=(aoa[mg.s.r]||[])[mg.s.c];
      var isTitle=mg.s.r<3&&(mg.e.c-mg.s.c+1)>=Math.max(3,sheetWidth*0.6);
      for(var r=mg.s.r;r<=mg.e.r;r++){aoa[r]=aoa[r]||[];
        for(var c=mg.s.c;c<=mg.e.c;c++){
          if(isTitle){aoa[r][c]="";}
          else if(aoa[r][c]===""||aoa[r][c]==null)aoa[r][c]=v;}}});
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
  if(saved)$("csv").value=saved;else $("csv").value=""; /* v54: no sample result shown as if it were the customer's data */
  $("file").addEventListener("change",function(e){var f=e.target.files[0];if(!f)return;
    (async function(){
      try{
        if(f.size>LIMITS.fileMB*1024*1024)throw new Error("This file is "+(f.size/1048576).toFixed(1)+" MB. The browser version can analyse up to "+LIMITS.fileMB+" MB safely — please split the file, or use cloud analysis when it opens (Coming Soon). Nothing was analysed, so no wrong result is shown.");
        if(/\.(xls|xlsb|ods)$/i.test(f.name)){
          throw new Error("This older Excel format ("+f.name.split(".").pop()+") cannot be read on this device. In Excel use Save As and choose .xlsx or CSV, then upload again. Nothing was analysed, so no wrong result is shown.");
        }
        if(/\.xlsx$/i.test(f.name)){
          setProgress("Opening Excel file on this device…",2);await yieldFrame();
          var buf=await f.arrayBuffer();
          var sheetList=await readXlsx(buf);
          var combined=await combineWorkbook(sheetList,setProgress);
          if(!combined.rows.length)throw new Error("No data rows were found in any sheet of this Excel file.");
          setProgress("Analysing "+combined.rows.length.toLocaleString()+" rows from "+combined.sheets.length+" sheets…",94);
          await yieldFrame();
          state.bigFile=combined.rows.length>20000;
          if(!state.bigFile)$("csv").value=rowsToCSV(combined.rows,combined.cols);
          else $("csv").value=""; /* large file: rows stay in memory, textarea stays light */
          analyse({fromUpload:true,fileName:f.name,rows:combined.rows,sheetInfo:combined});
          setProgress("✅ Done — "+combined.sheets.length+" sheets combined, "+combined.rows.length.toLocaleString()+" rows ready. Now write your command in Step 2 and press Run.",100);
          gotoCommand();
          return;
        }
        setProgress("Reading file…",10);await yieldFrame();
        var t=await f.text();
        state.bigFile=t.length>4000000;
        if(!state.bigFile)$("csv").value=t;else $("csv").value="";
        analyse({fromUpload:true,fileName:f.name,clearSheets:true,rows:state.bigFile?parseCSV(t):null});
        setProgress("✅ Done — file ready. Now write your command in Step 2 and press Run.",100);
        gotoCommand();
      }catch(err){
        /* v54: never leave an old/sample result looking like this file's
           result — clear the result area and say plainly what happened. */
        state.rows=[];state.last=null;state.areaMonth=null;
        var msg=err&&err.message?err.message:"This file could not be read. Please check the file and try again.";
        setProgress("⚠️ "+msg,null);
        var rs=$("resultSummary");if(rs)rs.textContent="⚠️ "+msg;
        var out=$("aiAnswer");if(out)out.innerHTML="<p>"+esc(msg)+"</p>";
        var amp=$("areaMonthPanel");if(amp)amp.style.display="none";
      }
    })();});
  ["pivotRow","pivotCol","pivotMeasure","pivotAgg"].forEach(function(id){
    var el=$(id);if(el)el.addEventListener("change",runPivot)});
  if(saved)analyse(); /* only the customer's own saved data auto-runs */
});
window.analyse=analyse;window.sample=sample;window.downloadReport=downloadReport;
window.downloadCSV=downloadCSV;window.printReport=printReport;
window.runPivot=runPivot;window.runQuery=runQuery;window.runFormula=runFormula;


/* messy-data cleaning: trim, dedupe, date normalise, currency numbers */
function cleanRows(rows){
  var seen={},out=[],dup=0,trimmed=0,totalRows=0;
  rows.forEach(function(r){var o={};Object.keys(r).forEach(function(k){
    var nk=String(k).trim().toLowerCase().replace(/\s+/g,"_"),v=r[k];
    if(typeof v==="string"){var tv=v.trim();if(tv!==v)trimmed++;v=tv;
      var m=v.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      if(m)v=m[3]+"-"+String(m[2]).padStart(2,"0")+"-"+String(m[1]).padStart(2,"0");
      if(/^(rs\.?|pkr|\$|€|£)\s*[\d,]+(\.\d+)?$/i.test(v))v=v.replace(/[^0-9.\-]/g,"");
      else if(/^[\d,]+(\.\d+)?$/.test(v)&&v.indexOf(",")>-1)v=v.replace(/,/g,"");
    }
    o[nk]=v;});
    /* total/subtotal rows inside data would double-count — exclude + warn */
    var labelCells=Object.keys(o).slice(0,4).map(function(k){return String(o[k]||"").trim().toLowerCase()});
    if(labelCells.some(function(v){return /^(grand\s*)?(sub\s*)?total:?$/.test(v)||v==="subtotal";})){totalRows++;return}
    var key=Object.keys(o).map(function(k){return o[k]}).join("\u0001");
    if(seen[key]){dup++;return}seen[key]=1;out.push(o);});
  state.cleaned={dup:dup,trimmed:trimmed,rows:out.length,totalRows:totalRows};
  state.messyTotals=state.messyTotals||{dup:0,totalRows:0};
  if(dup>state.messyTotals.dup)state.messyTotals.dup=dup;
  if(totalRows>state.messyTotals.totalRows)state.messyTotals.totalRows=totalRows;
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
function gotoCommand(){var st=$("step2"),q=$("aiQ");
  if(st)setTimeout(function(){st.scrollIntoView({behavior:"smooth",block:"start"});if(q)q.focus()},80)}
function skeleton(w){return String(w).toLowerCase().replace(/[^a-z]/g,"").replace(/[aeiou]/g,"")}
function commandSheet(q){
  var names=(state.sheets||[]).map(function(x){return x.name});
  state.rows.forEach(function(r){["sheet","region","area","exchange"].forEach(function(c){
    if(r[c]&&names.indexOf(String(r[c]))<0)names.push(String(r[c]))})});
  var words=q.split(/[^a-z]+/).filter(function(w){return w.length>=4});
  for(var i=0;i<names.length;i++){var n=String(names[i]).toLowerCase();
    if(q.indexOf(n)>-1)return names[i];
    var sk=skeleton(n);
    for(var j=0;j<words.length;j++)if(sk&&skeleton(words[j])===sk)return names[i];}
  return null}
function commandMeasure(q){
  var cols=state.numCols||[];
  var find=function(re){return cols.filter(function(c){return re.test(c)})[0]};
  if(/net\s*add/.test(q))return find(/net.*add/)||find(/add/);
  if(/\badd(s|ition)?\b/.test(q))return find(/add/);
  if(/profit|munafa/.test(q))return find(/profit/);
  if(/revenue|sale/.test(q))return find(/revenue|sale/);
  if(/customer|subscriber/.test(q))return find(/customer|subscriber/);
  return null}
function askAI(intent){
  var rawQ=($("aiQ")?$("aiQ").value:"");
  var q=normalizeCommand(rawQ),t=aiT(),out=$("aiAnswer");
  state.lastCommandRaw=rawQ;
  /* follow-up context: "aur Lahore ka bhi", "usi ka forecast", "why?" inherit
     sheet/measure/intent from the previous command */
  var isFollow=/\b(also|that|this|same|why|chart|download)\b/.test(q)&&
    q.split(" ").length<=8&&state.ctx;
  if(!intent&&/\b(save|repeat)\b/.test(q)&&/command|this|that/.test(q)&&rawQ.length<60){
    if(state.ctx&&state.ctx.command){$("aiQ").value=state.ctx.command;saveCurrentCommand();return;}}
  if(!intent){
    if(/target|actual|achievement|goal/.test(q))intent="target";
    else if(/why|root|cause|reason|fall|decrease/.test(q)&&!/growth|month wise/.test(q))intent="rootcause";
    else if(/\bchart\b/.test(q)&&q.split(" ").length<=6)intent="chart";
    else if(/\bdownload\b/.test(q)&&q.split(" ").length<=6)intent="download";
  }
  if(!intent){
    if(isFollow&&state.ctx.intent&&!/month|area|region|sheet|top|profit|forecast|report|growth|summary/.test(q))intent=state.ctx.intent;
    else if(/month|mahin|wise/.test(q)&&/improv|growth|net\s*add|sheet|area|region|exchange|behtar/.test(q))intent="areamonth";
    else if(/area|exchange|region|branch|zone|sheet|علاق|شیٹ|تمام|سب/.test(q)&&/month|growth|mahin|wise|measure|calculate|improv|بڑھ|ماہ/.test(q))intent="areamonth";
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
  if(state.bigFile&&state.rows.length)analyse({rows:state.rows});
  else if(state.sheets.length&&state.rows.length&&$("csv").value.length===state.csvLength)analyse({rows:state.rows});
  else analyse();
  var _cm=commandMeasureFuzzy(q);if(_cm)state.measure=_cm;
  else if(isFollow&&state.ctx.measure&&(state.numCols||[]).indexOf(state.ctx.measure)>-1)state.measure=state.ctx.measure;
  var _sheet=commandSheetFuzzy(q)||(isFollow&&state.ctx?state.ctx.sheet:null);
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
  else if(intent==="areamonth"){html=areaMonth({only:_sheet});}
  else if(intent==="target"){html=targetActual(q,_sheet);}
  else if(intent==="rootcause"){html=rootCause(_sheet);}
  else if(intent==="chart"){autoChartRender();
    html="<p>📊 "+esc(rl("autoChart"))+" — "+esc(state.measure)+"</p>";
    var _aw=$("autoChartWrap");if(_aw)_aw.scrollIntoView({behavior:"smooth",block:"start"});}
  else if(intent==="download"){html="<p>⬇ Downloading Excel report…</p>";out.innerHTML=html;downloadExcel();return;}
  else if(intent==="report"){html="<p>"+esc(t.report)+"</p>";out.innerHTML=html;downloadReport();return}
  else{var g2=dim?groupSum(state.rows,dim,M):[];html="<p><b>"+esc(t.unknown)+":</b> "+esc(t.sales)+" "+fmt(st.sum)+" · "+esc(t.profit)+" "+fmt(profit)+" · "+esc(t.growth)+" "+pct(growth)+(g2.length?" · "+esc(t.top)+": "+esc(g2[0][0]):"")+"</p>";}
  if(isFollow&&state.ctx)html="<p style='color:#555'>🧭 "+esc(rl("context"))+": "+
    esc([state.ctx.sheet,state.ctx.measure].filter(Boolean).join(" · "))+"</p>"+html;
  out.innerHTML=html;
  state.lastCommand=rawQ||q;state.lastAnswer=out.textContent;
  state.ctx={sheet:_sheet||(state.ctx&&isFollow?state.ctx.sheet:null),measure:state.measure,
    intent:intent,command:rawQ||(state.ctx?state.ctx.command:"")};
  if(rawQ)pushHistory(rawQ);
  try{proRender();renderWarnings();autoChartRender();}catch(e){}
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
  if(!state.rows.length){alert("Upload your sheet first, then download the Excel report.");return;}
  var sheets=[{name:"Data",rows:state.rows}];
  var sum=[{metric:"Rows",value:state.rows.length}];
  if(state.lastCommand)sum.push({metric:"Your command",value:state.lastCommand});
  if(state.lastAnswer)sum.push({metric:"Result",value:state.lastAnswer});
  if(state.last)Object.keys(state.last).forEach(function(k){var v=state.last[k];
    if(typeof v==="number"||typeof v==="string")sum.push({metric:k,value:v});});
  sheets.push({name:"Summary",rows:sum});
  if(state.sheets&&state.sheets.length)sheets.push({name:"Sheets Combined",rows:state.sheets});
  if(state.areaMonth&&state.areaMonth.rows.length)sheets.push({name:"Area Month Growth",rows:state.areaMonth.rows});
  var pr=state.pro||proAnalyse();
  if(pr){
    sheets.push({name:"Executive Summary",rows:[{headline:pr.headline,measure:pr.measure,rows:pr.rows,
      quality_score:pr.quality.score,total:pr.kpi.total,growth_pct:pr.kpi.growth,
      forecast_next:pr.forecast.length?pr.forecast[0].forecast:""}]});
    sheets.push({name:"Data Quality",rows:[pr.quality]});
    if(pr.trend.length)sheets.push({name:"Trend MoM YoY",rows:pr.trend});
    if(pr.segments.length)sheets.push({name:"Segments",rows:pr.segments});
    if(pr.forecast.length)sheets.push({name:"Forecast",rows:pr.forecast});
    if(pr.correlations.length)sheets.push({name:"Correlations",rows:pr.correlations});
    if(pr.anomalies.length)sheets.push({name:"Anomalies",rows:pr.anomalies});
    sheets.push({name:"Recommendations",rows:pr.recommendations.map(function(r,i){return{n:i+1,recommendation:r};})});
  }
  if(state.targetActual&&state.targetActual.rows.length)
    sheets.push({name:"Target vs Actual",rows:state.targetActual.rows});
  if(state.rootCause&&state.rootCause.drivers.length)
    sheets.push({name:"Root Cause",rows:state.rootCause.drivers});
  var _w=state.warnings||computeWarnings();
  if(_w.length)sheets.push({name:"Data Warnings",
    rows:_w.map(function(x){return{level:x.level,warning:x.text};})});
  writeXlsx(sheets,"bms-data-analysis.xlsx");
}
function downloadPDF(){
  if(!state.rows.length)analyse();
  if(!state.rows.length){alert("Upload your sheet first, then download the PDF report.");return;}
  var lines=[];
  var rs=$("resultSummary");if(rs&&rs.innerText)lines.push(rs.innerText,"");
  if(state.lastCommand)lines.push("Your command: "+state.lastCommand,"");
  var ans=$("aiAnswer");if(ans&&ans.innerText)lines.push.apply(lines,ans.innerText.split("\n"));
  var area=$("areaMonthOut");
  if(area&&area.innerText&&$("areaMonthPanel")&&$("areaMonthPanel").style.display!=="none"){
    lines.push("","Area month-wise growth:");
    area.querySelectorAll("tr").forEach(function(tr){
      lines.push([].map.call(tr.children,function(td){return td.innerText;}).join("  |  "));});
  }
  var pro=$("proOut");
  if(pro&&pro.innerText)lines.push("","Professional analysis:",pro.innerText.slice(0,6000));
  lines.push("","Rows analysed: "+state.rows.length+
    (state.sheets&&state.sheets.length?"  |  Sheets combined: "+state.sheets.length:""));
  downloadPdfReport("BMS Data Analyst Report",lines,"bms-data-analysis.pdf");
}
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
function areaMonth(opts){
  var rows=state.rows,M=state.measure;
  if(opts&&opts.only){var only=String(opts.only).toLowerCase();
    var f=rows.filter(function(r){return ["sheet","region","area","exchange"].some(function(c){
      return r[c]!=null&&String(r[c]).toLowerCase()===only})});
    if(f.length)rows=f;}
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
  if(state.areaMonth&&state.areaMonth.rows.length)
    writeXlsx([{name:"Area Month Growth",rows:state.areaMonth.rows}],"bms-area-month-growth.xlsx");
}
window.areaMonth=areaMonth;window.downloadAreaMonth=downloadAreaMonth;


/* ===== v51 PRO ENGINE — JD-level analyst underneath the 3-step flow =====
   SQL joins/window thinking (multi-sheet combine = join, MoM/YoY/MA = window),
   Excel pivot/XLOOKUP/SUMIFS/PowerQuery cleaning, stats CI/hypothesis/regression/outliers,
   PowerBI storytelling, pandas-style automation, business recommendation. */
function normCdf(z){var t=1/(1+0.2316419*Math.abs(z));var d=0.3989423*Math.exp(-z*z/2);
  var p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));
  return z>0?1-p:p}
function proAnalyse(){
  var rows=state.rows;if(!rows.length)return null;
  var M=state.measure,vals=rows.map(function(r){return num(r[M])}).filter(isFinite);
  var st=stats(vals);if(!st.count)return null;
  var prof=profile(rows);
  var missing=prof.info.reduce(function(a,i){return a+i.missing},0);
  var cells=rows.length*prof.cols.length||1;
  var dup=state.cleaned?state.cleaned.dup:0;
  var iqr=st.q3-st.q1,lo=st.q1-1.5*iqr,hi=st.q3+1.5*iqr;
  var anoms=rows.map(function(r,i){return{row:i+1,value:num(r[M]),
      label:String(r[state.catCols[0]]||r.sheet||r.region||"")}})
    .filter(function(x){return isFinite(x.value)&&(x.value<lo||x.value>hi)});
  var quality=Math.max(0,Math.round(100-(missing/cells*100)*1.5-Math.min(15,anoms.length/Math.max(1,rows.length)*100)));
  var se=st.count>1?st.sd/Math.sqrt(st.count):0;
  var ci={low:st.mean-1.96*se,high:st.mean+1.96*se};
  /* trend series: month col / date col / wide month cols */
  var series={};
  var mCols=state.cols.filter(function(c){return /month|period|date/.test(c)});
  var wide=state.cols.filter(function(c){return monthKey(c)});
  rows.forEach(function(r){
    if(wide.length>=2){wide.forEach(function(c){var mk=monthKey(c);
      if(r[c]!=null&&String(r[c]).trim()!=="")series[mk]=(series[mk]||0)+(num(r[c])||0)})}
    else{var mk=null;for(var i=0;i<mCols.length&&!mk;i++)mk=monthKey(r[mCols[i]]);
      if(mk&&isFinite(num(r[M])))series[mk]=(series[mk]||0)+num(r[M])}
  });
  var months=Object.keys(series).sort();
  var trend=months.map(function(m,i){var v=series[m],prev=i?series[months[i-1]]:null;
    var yoy=i>=12?series[months[i-12]]:null;
    var ma=i>=2?(series[months[i]]+series[months[i-1]]+series[months[i-2]])/3:null;
    return{month:m,value:Math.round(v*100)/100,
      mom:prev?(v-prev)/Math.abs(prev)*100:null,
      yoy:yoy?(v-yoy)/Math.abs(yoy)*100:null,
      ma3:ma!=null?Math.round(ma*100)/100:null}});
  var tvals=trend.map(function(t){return t.value});
  var reg=tvals.length>2?regress(tvals.map(function(_,i){return i}),tvals):null;
  var residSd=0;
  if(reg){residSd=Math.sqrt(tvals.reduce(function(s,v,i){var e=v-reg.predict(i);return s+e*e},0)/Math.max(1,tvals.length-2))}
  var forecast=reg?[0,1,2].map(function(i){var p=reg.predict(tvals.length+i);
    return{period:"+"+(i+1),forecast:Math.round(p*100)/100,
      low:Math.round((p-1.96*residSd)*100)/100,high:Math.round((p+1.96*residSd)*100)/100}}):[];
  var growth=tvals.length>1&&tvals[0]?(tvals[tvals.length-1]-tvals[0])/Math.abs(tvals[0])*100:null;
  var cagr=tvals.length>1&&tvals[0]>0&&tvals[tvals.length-1]>0?
    (Math.pow(tvals[tvals.length-1]/tvals[0],12/(tvals.length-1))-1)*100:null;
  /* segments (SUMIFS / pivot thinking) */
  var dim=state.catCols.filter(function(c){return !/sheet/.test(c)})[0]||state.catCols[0];
  var segs=dim?groupSum(rows,dim,M):[];
  var segTotal=segs.reduce(function(a,p){return a+p[1]},0)||st.sum||1;
  var segments=segs.slice(0,15).map(function(p){return{segment:p[0],value:Math.round(p[1]*100)/100,
    share:Math.round(p[1]/segTotal*10000)/100}});
  var top3=segments.slice(0,3).reduce(function(a,s){return a+s.share},0);
  /* correlation + best regression vs other numeric columns */
  var corrs=[];
  state.numCols.filter(function(c){return c!==M}).forEach(function(c){
    var pairs=rows.map(function(r){return[num(r[M]),num(r[c])]})
      .filter(function(p){return isFinite(p[0])&&isFinite(p[1])});
    if(pairs.length>=4){var r=corr(pairs.map(function(p){return p[0]}),pairs.map(function(p){return p[1]}));
      if(isFinite(r))corrs.push({column:c,correlation:Math.round(r*1000)/1000,r2:Math.round(r*r*1000)/1000,n:pairs.length})}
  });
  corrs.sort(function(a,b){return Math.abs(b.correlation)-Math.abs(a.correlation)});
  /* hypothesis: first half vs second half (Welch) */
  var hyp=null;
  if(tvals.length>=4){var h=Math.floor(tvals.length/2),a=stats(tvals.slice(0,h)),b=stats(tvals.slice(h));
    var sed=Math.sqrt(a.sd*a.sd/a.count+b.sd*b.sd/b.count);
    if(sed>0){var z=(b.mean-a.mean)/sed,p=2*(1-normCdf(Math.abs(z)));
      hyp={firstMean:Math.round(a.mean*100)/100,secondMean:Math.round(b.mean*100)/100,
        change:a.mean?(b.mean-a.mean)/Math.abs(a.mean)*100:null,
        pValue:Math.round(p*10000)/10000,significant:p<0.05}}}
  /* recommendations */
  var recs=[],recKeys=[];
  if(quality<80)recs.push("Data quality is "+quality+"/100 — fix missing/duplicate values before trusting decisions.");
  if(growth!=null&&growth<-5)recs.push("Trend is falling ("+pct(growth)+") — investigate the weakest segment/month first, do not wait.");
  if(growth!=null&&growth>5)recs.push("Trend is growing ("+pct(growth)+") — protect what is working and repeat it in weaker segments.");
  if(segments.length&&segments[0].share>50)recs.push("Risk: '"+segments[0].segment+"' alone is "+pct(segments[0].share)+" — one segment carries the result; diversify.");
  if(segments.length>2)recs.push("Focus first on '"+segments[0].segment+"' (top, "+pct(segments[0].share)+"); review '"+segments[segments.length-1].segment+"' (bottom) — improve or stop it.");
  if(anoms.length)recs.push(anoms.length+" outlier rows found — verify them; one wrong entry can bend the whole report.");
  if(corrs.length&&Math.abs(corrs[0].correlation)>=0.5)recs.push("'"+corrs[0].column+"' moves strongly with "+M+" (r="+corrs[0].correlation+") — use it as an early-warning indicator. Correlation is not proof of cause.");
  if(hyp)recs.push(hyp.significant?"The change between first and second half is statistically real (p="+hyp.pValue+"), not just noise.":
    "The change between first and second half may be noise (p="+hyp.pValue+") — collect more periods before a big decision.");
  if(forecast.length)recs.push("Plan next period around "+fmt(forecast[0].forecast)+" (likely range "+fmt(forecast[0].low)+" – "+fmt(forecast[0].high)+"), not a single exact number.");
  var headline=(growth==null?"":growth>5?"Growing":growth<-5?"Falling":"Steady")+
    " — "+M+" total "+fmt(st.sum)+(months.length?" over "+months.length+" months ("+months[0]+" → "+months[months.length-1]+")":"")+
    (growth!=null?", "+pct(growth)+" first→last":"")+
    (segments.length?", led by "+segments[0].segment+" ("+pct(segments[0].share)+")":"")+".";
  /* recommendation keys for report-language rendering */
  if(quality<80)recKeys.push({k:"quality",x:quality});
  if(growth!=null&&growth<-5)recKeys.push({k:"falling",x:pct(growth)});
  if(growth!=null&&growth>5)recKeys.push({k:"growing",x:pct(growth)});
  if(segments.length&&segments[0].share>50)recKeys.push({k:"concentration",x:segments[0].segment});
  if(segments.length>2)recKeys.push({k:"focus"});
  if(anoms.length)recKeys.push({k:"outliers",x:anoms.length});
  if(corrs.length&&Math.abs(corrs[0].correlation)>=0.5)recKeys.push({k:"correlation",x:corrs[0].column});
  if(hyp)recKeys.push({k:hyp.significant?"hypReal":"hypNoise"});
  if(forecast.length)recKeys.push({k:"forecastPlan"});
  var pro={measure:M,rows:rows.length,sheets:(state.sheets||[]).length,headline:headline,
    quality:{score:quality,missingCells:missing,missingPct:Math.round(missing/cells*10000)/100,
      duplicatesRemoved:dup,outliers:anoms.length,columns:prof.cols.length},
    kpi:{total:st.sum,mean:st.mean,median:st.median,min:st.min,max:st.max,sd:st.sd,cv:st.cv,
      ci95Low:ci.low,ci95High:ci.high,growth:growth,cagr:cagr,top3Share:top3},
    trend:trend,forecast:forecast,segments:segments,correlations:corrs.slice(0,8),
    hypothesis:hyp,anomalies:anoms.slice(0,20),recommendations:recs,recKeys:recKeys,
    regressionR2:reg?Math.round(reg.r2*1000)/1000:null};
  state.pro=pro;return pro;
}
function proRender(){
  var el=$("proOut");if(!el)return;
  var p=proAnalyse();if(!p){el.innerHTML="";return}
  var tbl=function(head,rowsHtml){return "<div style='overflow-x:auto'><table class='da-table'><tr>"+
    head.map(function(h){return "<th>"+esc(h)+"</th>"}).join("")+"</tr>"+rowsHtml+"</table></div>"};
  var headline=(p.kpi.growth==null?"":p.kpi.growth>5?rl("growing"):p.kpi.growth<-5?rl("falling"):rl("steady"))+
    " — "+p.measure+" "+rl("total")+" "+fmt(p.kpi.total)+
    (p.trend.length?" "+rl("over")+" "+p.trend.length+" "+rl("months")+" ("+p.trend[0].month+" → "+p.trend[p.trend.length-1].month+")":"")+
    (p.kpi.growth!=null?", "+pct(p.kpi.growth)+" "+rl("firstToLast"):"")+
    (p.segments.length?", "+rl("ledBy")+" "+p.segments[0].segment+" ("+pct(p.segments[0].share)+")":"")+".";
  var h="<p style='font-size:17px'><b>📌 "+esc(headline)+"</b></p>";
  h+="<div class='stats'>"+
    [[rl("total")+" "+p.measure,fmt(p.kpi.total)],[rl("average"),fmt(p.kpi.mean)],[rl("median"),fmt(p.kpi.median)],
     [rl("growth"),p.kpi.growth!=null?pct(p.kpi.growth):"—"],[rl("dataQuality"),p.quality.score+"/100"],
     [rl("forecastNext"),p.forecast.length?fmt(p.forecast[0].forecast):"—"]]
    .map(function(c){return "<div class='stat'><b>"+esc(c[1])+"</b><span>"+esc(c[0])+"</span></div>"}).join("")+"</div>";
  h+="<h4>✅ "+esc(rl("quality"))+"</h4><p>"+esc(rl("score"))+" <b>"+p.quality.score+"/100</b> · "+p.rows+" "+esc(rl("rows"))+" · "+
    p.quality.columns+" "+esc(rl("columns"))+(p.sheets?" · "+p.sheets+" "+esc(rl("sheetsCombined")):"")+
    " · "+esc(rl("missingCells"))+" "+p.quality.missingCells+" ("+pct(p.quality.missingPct)+") · "+esc(rl("duplicatesRemoved"))+" "+
    p.quality.duplicatesRemoved+" · "+esc(rl("outliers"))+" "+p.quality.outliers+"</p>";
  if(p.trend.length)h+="<h4>📈 "+esc(rl("trend"))+"</h4>"+tbl(
    [rl("month"),p.measure,"MoM %","YoY %","3-mo avg"],
    p.trend.map(function(t){return "<tr><td>"+esc(t.month)+"</td><td>"+fmt(t.value)+"</td><td>"+
      (t.mom!=null?pct(t.mom):"—")+"</td><td>"+(t.yoy!=null?pct(t.yoy):"—")+"</td><td>"+
      (t.ma3!=null?fmt(t.ma3):"—")+"</td></tr>"}).join(""));
  if(p.forecast.length)h+="<h4>🔮 "+esc(rl("forecast"))+"</h4>"+tbl(["Period","Forecast","Low","High"],
    p.forecast.map(function(f){return "<tr><td>"+esc(f.period)+"</td><td>"+fmt(f.forecast)+"</td><td>"+
      fmt(f.low)+"</td><td>"+fmt(f.high)+"</td></tr>"}).join(""))+
    (p.regressionR2!=null?"<p>Trend fit R² = "+p.regressionR2+" (closer to 1 = steadier trend).</p>":"");
  if(p.segments.length)h+="<h4>🏆 "+esc(rl("segments"))+"</h4>"+tbl([rl("segment"),p.measure,rl("share")+" %"],
    p.segments.map(function(s){return "<tr><td>"+esc(s.segment)+"</td><td>"+fmt(s.value)+"</td><td>"+pct(s.share)+"</td></tr>"}).join(""));
  h+="<h4>🧪 "+esc(rl("stats"))+"</h4><p>"+esc(rl("average"))+" "+fmt(p.kpi.mean)+" (95% confidence "+fmt(p.kpi.ci95Low)+" – "+fmt(p.kpi.ci95High)+
    ") · Median "+fmt(p.kpi.median)+" · SD "+fmt(p.kpi.sd)+" · Variation (CV) "+pct(p.kpi.cv)+
    (p.kpi.cagr!=null?" · Annualised growth (CAGR) "+pct(p.kpi.cagr):"")+"</p>";
  if(p.hypothesis)h+="<p>First half average "+fmt(p.hypothesis.firstMean)+" → second half "+fmt(p.hypothesis.secondMean)+
    " ("+pct(p.hypothesis.change)+") · p-value "+p.hypothesis.pValue+" → <b>"+
    (p.hypothesis.significant?"real change, not noise":"may be noise")+"</b></p>";
  if(p.correlations.length)h+="<h4>🔗 What moves with "+esc(p.measure)+"</h4>"+tbl(["Column","Correlation","R²","Rows"],
    p.correlations.map(function(c){return "<tr><td>"+esc(c.column)+"</td><td>"+c.correlation+"</td><td>"+c.r2+"</td><td>"+c.n+"</td></tr>"}).join(""));
  if(p.anomalies.length)h+="<h4>⚠️ "+esc(rl("outliers"))+"</h4>"+tbl(["Row","Value","Label"],
    p.anomalies.slice(0,10).map(function(a){return "<tr><td>"+a.row+"</td><td>"+fmt(a.value)+"</td><td>"+esc(a.label)+"</td></tr>"}).join(""));
  h+="<h4>🎯 "+esc(rl("recommendation"))+"</h4><ol>"+
    (p.recKeys&&p.recKeys.length?p.recKeys.map(function(r){return "<li>"+esc(recText(r.k,r.x))+"</li>"}).join(""):
     p.recommendations.map(function(r){return "<li>"+esc(r)+"</li>"}).join(""))+"</ol>";
  el.innerHTML=h;
}
window.proAnalyse=proAnalyse;window.proRender=proRender;


/* ===== v54: fuzzy Roman Urdu/English commands, messy sheets, follow-up
   context, auto chart, target vs actual, root-cause drilldown, report
   language (15), large files, saved/repeat commands, wrong-data warnings.
   Still simple 3 steps on top; all of this is underneath. ===== */
var RL_LANGS=["en","ur","ar","fa","hi","bn","es","fr","pt","tr","id","zh","ru","de","ja"];
var RL={
quality:["Data quality report","ڈیٹا کے معیار کی رپورٹ","تقرير جودة البيانات","گزارش کیفیت داده","डेटा गुणवत्ता रिपोर्ट","ডেটার মানের রিপোর্ট","Informe de calidad de datos","Rapport de qualité des données","Relatório de qualidade dos dados","Veri kalitesi raporu","Laporan kualitas data","数据质量报告","Отчёт о качестве данных","Datenqualitätsbericht","データ品質レポート"],
trend:["Trend — month, MoM %, YoY %, 3-month average","رجحان — مہینہ، ماہانہ %، سالانہ %، 3 ماہ اوسط","الاتجاه — الشهر، شهري %، سنوي %، متوسط 3 أشهر","روند — ماه، ماهانه ٪، سالانه ٪، میانگین ۳ ماه","रुझान — महीना, मासिक %, वार्षिक %, 3-माह औसत","প্রবণতা — মাস, মাসিক %, বার্ষিক %, ৩-মাসের গড়","Tendencia — mes, mensual %, anual %, media de 3 meses","Tendance — mois, mensuel %, annuel %, moyenne 3 mois","Tendência — mês, mensal %, anual %, média de 3 meses","Eğilim — ay, aylık %, yıllık %, 3 aylık ortalama","Tren — bulan, bulanan %, tahunan %, rata-rata 3 bulan","趋势 — 月份、环比%、同比%、3个月平均","Тренд — месяц, мес. %, год. %, среднее за 3 мес.","Trend — Monat, MoM %, YoY %, 3-Monats-Schnitt","推移 — 月、前月比%、前年比%、3か月平均"],
forecast:["Forecast (with likely range)","پیش گوئی (ممکنہ حد کے ساتھ)","التوقع (مع النطاق المحتمل)","پیش‌بینی (با بازه محتمل)","पूर्वानुमान (संभावित सीमा सहित)","পূর্বাভাস (সম্ভাব্য পরিসরসহ)","Pronóstico (con rango probable)","Prévision (avec fourchette probable)","Previsão (com faixa provável)","Tahmin (olası aralıkla)","Prakiraan (dengan rentang kemungkinan)","预测（含可能范围）","Прогноз (с вероятным диапазоном)","Prognose (mit wahrscheinlicher Spanne)","予測（可能性の範囲付き）"],
segments:["Segments — who carries the result","حصے — نتیجہ کس کے سہارے ہے","الشرائح — من يحمل النتيجة","بخش‌ها — نتیجه بر دوش کیست","खंड — परिणाम किस पर टिका है","খণ্ড — ফলাফল কার ওপর নির্ভরশীল","Segmentos — quién sostiene el resultado","Segments — qui porte le résultat","Segmentos — quem sustenta o resultado","Segmentler — sonucu kim taşıyor","Segmen — siapa yang menopang hasil","分部 — 谁支撑着结果","Сегменты — кто несёт результат","Segmente — wer trägt das Ergebnis","セグメント — 結果を支えるのは誰か"],
stats:["Statistics","شماریات","الإحصاءات","آمار","सांख्यिकी","পরিসংখ্যান","Estadísticas","Statistiques","Estatísticas","İstatistik","Statistik","统计","Статистика","Statistik","統計"],
outliers:["Outliers to verify","جانچنے والے غیر معمولی اعداد","القيم الشاذة للتحقق","مقادیر پرت برای بررسی","जाँचने योग्य असामान्य मान","যাচাই করার মতো অস্বাভাবিক মান","Valores atípicos por verificar","Valeurs aberrantes à vérifier","Valores atípicos a verificar","Doğrulanacak aykırı değerler","Nilai pencilan untuk diverifikasi","待核实的异常值","Выбросы для проверки","Ausreißer zur Prüfung","確認すべき外れ値"],
recommendation:["Recommendation — what to do next","سفارش — آگے کیا کرنا ہے","التوصية — ما الخطوة التالية","پیشنهاد — گام بعدی چیست","सिफ़ारिश — आगे क्या करें","সুপারিশ — এরপর কী করবেন","Recomendación — qué hacer ahora","Recommandation — que faire ensuite","Recomendação — o que fazer a seguir","Öneri — sıradaki adım","Rekomendasi — langkah berikutnya","建议 — 下一步做什么","Рекомендация — что делать дальше","Empfehlung — nächster Schritt","推奨 — 次にすべきこと"],
targetActual:["Target vs actual","ہدف بمقابلہ اصل","الهدف مقابل الفعلي","هدف در برابر واقعی","लक्ष्य बनाम वास्तविक","লক্ষ্য বনাম প্রকৃত","Objetivo vs real","Objectif vs réel","Meta vs real","Hedef ve gerçekleşen","Target vs aktual","目标与实际","Цель и факт","Ziel und Ist","目標と実績"],
rootCause:["Root cause — what moved the result","اصل وجہ — نتیجہ کس نے بدلا","السبب الجذري — ما الذي حرّك النتيجة","علت ریشه‌ای — چه چیزی نتیجه را جابه‌جا کرد","मूल कारण — परिणाम किसने बदला","মূল কারণ — ফলাফল কী বদলেছে","Causa raíz — qué movió el resultado","Cause racine — ce qui a fait bouger le résultat","Causa raiz — o que moveu o resultado","Kök neden — sonucu ne değiştirdi","Akar masalah — apa yang menggerakkan hasil","根本原因 — 什么改变了结果","Корневая причина — что изменило результат","Ursache — was das Ergebnis bewegt hat","根本原因 — 結果を動かしたもの"],
warnings:["Check this data — possible problems","یہ ڈیٹا جانچیں — ممکنہ مسائل","تحقق من هذه البيانات — مشاكل محتملة","این داده را بررسی کنید — مشکلات احتمالی","यह डेटा जाँचें — संभावित समस्याएँ","এই ডেটা যাচাই করুন — সম্ভাব্য সমস্যা","Revise estos datos — posibles problemas","Vérifiez ces données — problèmes possibles","Verifique estes dados — possíveis problemas","Bu veriyi kontrol edin — olası sorunlar","Periksa data ini — kemungkinan masalah","检查此数据 — 可能的问题","Проверьте данные — возможные проблемы","Daten prüfen — mögliche Probleme","データ確認 — 考えられる問題"],
autoChart:["Auto chart","خودکار گراف","رسم تلقائي","نمودار خودکار","स्वचालित चार्ट","স্বয়ংক্রিয় চার্ট","Gráfico automático","Graphique automatique","Gráfico automático","Otomatik grafik","Grafik otomatis","自动图表","Автографик","Automatisches Diagramm","自動グラフ"],
total:["Total","کل","الإجمالي","مجموع","कुल","মোট","Total","Total","Total","Toplam","Total","总计","Итого","Gesamt","合計"],
average:["Average","اوسط","المتوسط","میانگین","औसत","গড়","Promedio","Moyenne","Média","Ortalama","Rata-rata","平均","Среднее","Durchschnitt","平均"],
median:["Median","درمیانی قدر","الوسيط","میانه","माध्यिका","মধ্যমা","Mediana","Médiane","Mediana","Medyan","Median","中位数","Медиана","Median","中央値"],
growth:["Growth","بڑھوتری","النمو","رشد","वृद्धि","বৃদ্ধি","Crecimiento","Croissance","Crescimento","Büyüme","Pertumbuhan","增长","Рост","Wachstum","成長"],
growing:["Growing","بڑھ رہا ہے","ينمو","در حال رشد","बढ़ रहा है","বাড়ছে","Creciendo","En croissance","Crescendo","Büyüyor","Bertumbuh","增长中","Растёт","Wachsend","成長中"],
falling:["Falling","گر رہا ہے","يتراجع","در حال کاهش","गिर रहा है","কমছে","Cayendo","En baisse","Caindo","Düşüyor","Menurun","下降中","Падает","Fallend","下落中"],
steady:["Steady","مستحکم","مستقر","ثابت","स्थिर","স্থির","Estable","Stable","Estável","Dengeli","Stabil","稳定","Стабильно","Stabil","安定"],
month:["Month","مہینہ","الشهر","ماه","महीना","মাস","Mes","Mois","Mês","Ay","Bulan","月份","Месяц","Monat","月"],
actual:["Actual","اصل","الفعلي","واقعی","वास्तविक","প্রকৃত","Real","Réel","Real","Gerçekleşen","Aktual","实际","Факт","Ist","実績"],
target:["Target","ہدف","الهدف","هدف","लक्ष्य","লক্ষ্য","Objetivo","Objectif","Meta","Hedef","Target","目标","Цель","Ziel","目標"],
variance:["Difference","فرق","الفرق","تفاوت","अंतर","পার্থক্য","Diferencia","Écart","Diferença","Fark","Selisih","差异","Разница","Differenz","差異"],
achievement:["Achievement","حصول","الإنجاز","دستیابی","उपलब्धि","অর্জন","Logro","Réalisation","Alcance","Başarı","Pencapaian","达成率","Выполнение","Erreichung","達成率"],
segment:["Segment","حصہ","الشريحة","بخش","खंड","খণ্ড","Segmento","Segment","Segmento","Segment","Segmen","分部","Сегмент","Segment","セグメント"],
driver:["Driver","وجہ","المحرك","عامل","कारक","কারণ","Factor","Facteur","Fator","Etken","Pendorong","驱动因素","Драйвер","Treiber","要因"],
change:["Change","تبدیلی","التغير","تغییر","बदलाव","পরিবর্তন","Cambio","Changement","Mudança","Değişim","Perubahan","变化","Изменение","Änderung","変化"],
share:["Share","حصہ","الحصة","سهم","हिस्सा","অংশ","Participación","Part","Participação","Pay","Pangsa","份额","Доля","Anteil","割合"],
context:["Context from your previous command","پچھلے حکم کا سیاق","سياق من أمرك السابق","زمینه از فرمان قبلی شما","पिछले आदेश का संदर्भ","আগের কমান্ডের প্রসঙ্গ","Contexto de su comando anterior","Contexte de votre commande précédente","Contexto do comando anterior","Önceki komutunuzdan bağlam","Konteks dari perintah sebelumnya","来自上一条命令的上下文","Контекст предыдущей команды","Kontext Ihres vorherigen Befehls","前回のコマンドの文脈"],
rows:["rows","قطاریں","صفوف","ردیف","पंक्तियाँ","সারি","filas","lignes","linhas","satır","baris","行","строк","Zeilen","行"],
columns:["columns","کالم","أعمدة","ستون","कॉलम","কলাম","columnas","colonnes","colunas","sütun","kolom","列","столбцов","Spalten","列"],
score:["Score","اسکور","النقاط","امتیاز","स्कोर","স্কোর","Puntuación","Score","Pontuação","Skor","Skor","分数","Оценка","Wert","スコア"],
missingCells:["missing cells","خالی خانے","خلايا مفقودة","خانه‌های خالی","खाली सेल","খালি ঘর","celdas vacías","cellules vides","células vazias","boş hücre","sel kosong","缺失单元格","пропущенных ячеек","fehlende Zellen","欠損セル"],
duplicatesRemoved:["duplicates removed","نقلیں ہٹائی گئیں","تكرارات أزيلت","تکراری‌ها حذف شد","डुप्लिकेट हटाए गए","ডুপ্লিকেট সরানো হয়েছে","duplicados eliminados","doublons supprimés","duplicados removidos","yinelenenler kaldırıldı","duplikat dihapus","已删除重复项","дубликатов удалено","Duplikate entfernt","重複を削除"],
sheetsCombined:["sheets combined","شیٹس ملائی گئیں","أوراق دُمجت","برگه‌ها ترکیب شد","शीटें जोड़ी गईं","শিট একত্রিত","hojas combinadas","feuilles combinées","planilhas combinadas","sayfa birleştirildi","lembar digabung","个工作表已合并","листов объединено","Blätter kombiniert","シートを結合"],
forecastNext:["Forecast next","اگلی پیش گوئی","توقع التالي","پیش‌بینی بعدی","अगला पूर्वानुमान","পরবর্তী পূর্বাভাস","Próximo pronóstico","Prochaine prévision","Próxima previsão","Sonraki tahmin","Prakiraan berikutnya","下一期预测","Прогноз далее","Prognose nächste","次期予測"],
dataQuality:["Data quality","ڈیٹا کا معیار","جودة البيانات","کیفیت داده","डेटा गुणवत्ता","ডেটার মান","Calidad de datos","Qualité des données","Qualidade dos dados","Veri kalitesi","Kualitas data","数据质量","Качество данных","Datenqualität","データ品質"],
over:["over","پر","على مدى","در","में","জুড়ে","en","sur","em","boyunca","selama","共","за","über","にわたり"],
months:["months","مہینے","أشهر","ماه","महीने","মাস","meses","mois","meses","ay","bulan","个月","месяцев","Monate","か月"],
ledBy:["led by","سب سے آگے","بقيادة","پیشتاز","अग्रणी","শীর্ষে","liderado por","mené par","liderado por","önde","dipimpin","领先","лидирует","angeführt von","主導"],
firstToLast:["first to last","پہلے سے آخر تک","من الأول للأخير","اول تا آخر","पहले से अंतिम","প্রথম থেকে শেষ","primero a último","premier à dernier","primeiro ao último","ilk-son","awal ke akhir","首末","первый к последнему","erster bis letzter","最初から最後"],
noTarget:["No target found. Add a target column in the sheet, or write the target in your command — for example: target 200 every month.","ہدف نہیں ملا۔ شیٹ میں ہدف کا کالم شامل کریں، یا حکم میں ہدف لکھیں — مثلاً: ہر مہینے ہدف 200۔","لم يُعثر على هدف. أضف عمود هدف في الورقة أو اكتب الهدف في أمرك — مثال: الهدف 200 كل شهر.","هدفی یافت نشد. ستون هدف در برگه اضافه کنید یا هدف را در فرمان بنویسید — مثال: هدف ۲۰۰ هر ماه.","लक्ष्य नहीं मिला। शीट में लक्ष्य कॉलम जोड़ें या आदेश में लक्ष्य लिखें — उदाहरण: हर महीने लक्ष्य 200।","লক্ষ্য পাওয়া যায়নি। শিটে লক্ষ্যের কলাম যোগ করুন বা কমান্ডে লক্ষ্য লিখুন — যেমন: প্রতি মাসে লক্ষ্য 200।","No se encontró objetivo. Añada una columna de objetivo o escríbalo en su comando — ejemplo: objetivo 200 cada mes.","Aucun objectif trouvé. Ajoutez une colonne objectif ou écrivez-le dans votre commande — exemple : objectif 200 chaque mois.","Nenhuma meta encontrada. Adicione uma coluna de meta ou escreva-a no comando — exemplo: meta 200 por mês.","Hedef bulunamadı. Sayfaya hedef sütunu ekleyin veya komutunuza yazın — örnek: her ay hedef 200.","Target tidak ditemukan. Tambahkan kolom target di lembar, atau tulis target dalam perintah — contoh: target 200 setiap bulan.","未找到目标。在表格中添加目标列，或在命令中写明目标 — 例如：每月目标 200。","Цель не найдена. Добавьте столбец цели или укажите цель в команде — например: цель 200 каждый месяц.","Kein Ziel gefunden. Zielspalte hinzufügen oder Ziel im Befehl nennen — Beispiel: Ziel 200 pro Monat.","目標が見つかりません。シートに目標列を追加するか、コマンドに目標を書いてください — 例：毎月目標200。"],
savedDone:["Command saved. Next time, one tap runs it again on the new file.","حکم محفوظ ہو گیا۔ اگلی بار ایک ٹیپ سے نئی فائل پر دوبارہ چلے گا۔","تم حفظ الأمر. في المرة القادمة، نقرة واحدة تشغّله على الملف الجديد.","فرمان ذخیره شد. دفعه بعد با یک ضربه روی فایل جدید اجرا می‌شود.","आदेश सहेजा गया। अगली बार एक टैप से नई फ़ाइल पर चलेगा।","কমান্ড সংরক্ষিত। পরেরবার এক ট্যাপে নতুন ফাইলে চলবে।","Comando guardado. La próxima vez, un toque lo ejecuta en el archivo nuevo.","Commande enregistrée. La prochaine fois, un appui la relance sur le nouveau fichier.","Comando salvo. Da próxima vez, um toque o executa no novo arquivo.","Komut kaydedildi. Bir dahaki sefere tek dokunuşla yeni dosyada çalışır.","Perintah disimpan. Lain kali, satu ketukan menjalankannya di file baru.","命令已保存。下次一键即可在新文件上运行。","Команда сохранена. В следующий раз один тап запустит её на новом файле.","Befehl gespeichert. Nächstes Mal startet ein Tipp ihn auf der neuen Datei.","コマンドを保存しました。次回はワンタップで新しいファイルに実行できます。"]
};
function rl(k){var a=RL[k]||[];var i=RL_LANGS.indexOf(aiLang());return a[i>-1?i:0]||a[0]||k;}
var REC={
quality:["Data quality is {x}/100 — fix missing/duplicate values before trusting decisions.","ڈیٹا کا معیار {x}/100 ہے — فیصلوں پر بھروسے سے پہلے خالی/نقلی اقدار درست کریں۔","جودة البيانات {x}/100 — أصلح القيم المفقودة/المكررة قبل الوثوق بالقرارات.","کیفیت داده {x}/100 است — پیش از اعتماد به تصمیم‌ها مقادیر خالی/تکراری را اصلاح کنید.","डेटा गुणवत्ता {x}/100 है — निर्णयों पर भरोसे से पहले खाली/डुप्लिकेट मान ठीक करें।","ডেটার মান {x}/100 — সিদ্ধান্তে ভরসার আগে খালি/ডুপ্লিকেট মান ঠিক করুন।","La calidad de datos es {x}/100 — corrija valores vacíos/duplicados antes de decidir.","Qualité des données {x}/100 — corrigez les valeurs vides/doublons avant de décider.","Qualidade dos dados {x}/100 — corrija valores vazios/duplicados antes de decidir.","Veri kalitesi {x}/100 — kararlara güvenmeden önce boş/yinelenen değerleri düzeltin.","Kualitas data {x}/100 — perbaiki nilai kosong/duplikat sebelum percaya keputusan.","数据质量 {x}/100 — 在信任决策前先修复缺失/重复值。","Качество данных {x}/100 — исправьте пропуски/дубликаты перед решениями.","Datenqualität {x}/100 — fehlende/Duplikate vor Entscheidungen korrigieren.","データ品質は{x}/100です — 判断を信頼する前に欠損・重複を修正してください。"],
falling:["Trend is falling ({x}) — investigate the weakest segment/month first, do not wait.","رجحان گر رہا ہے ({x}) — سب سے کمزور حصے/مہینے کی پہلے جانچ کریں، انتظار نہ کریں۔","الاتجاه يتراجع ({x}) — حقّق في أضعف شريحة/شهر أولاً، لا تنتظر.","روند در حال کاهش است ({x}) — ابتدا ضعیف‌ترین بخش/ماه را بررسی کنید، منتظر نمانید.","रुझान गिर रहा है ({x}) — सबसे कमज़ोर खंड/महीने की पहले जाँच करें, प्रतीक्षा न करें।","প্রবণতা কমছে ({x}) — সবচেয়ে দুর্বল খণ্ড/মাস আগে যাচাই করুন, অপেক্ষা করবেন না।","La tendencia cae ({x}) — investigue primero el segmento/mes más débil, no espere.","La tendance baisse ({x}) — examinez d'abord le segment/mois le plus faible, n'attendez pas.","A tendência cai ({x}) — investigue primeiro o segmento/mês mais fraco, não espere.","Eğilim düşüyor ({x}) — önce en zayıf segment/ayı inceleyin, beklemeyin.","Tren menurun ({x}) — selidiki segmen/bulan terlemah dulu, jangan menunggu.","趋势下降（{x}）— 先调查最弱的分部/月份，不要等待。","Тренд падает ({x}) — сначала проверьте самый слабый сегмент/месяц, не ждите.","Trend fällt ({x}) — schwächstes Segment/Monat zuerst prüfen, nicht warten.","傾向は下落中（{x}）— 最も弱いセグメント/月を先に調べ、待たないでください。"],
growing:["Trend is growing ({x}) — protect what is working and repeat it in weaker segments.","رجحان بڑھ رہا ہے ({x}) — جو چل رہا ہے اسے بچائیں اور کمزور حصوں میں دہرائیں۔","الاتجاه ينمو ({x}) — حافظ على ما يعمل وكرّره في الشرائح الأضعف.","روند در حال رشد است ({x}) — آنچه کار می‌کند حفظ و در بخش‌های ضعیف‌تر تکرار کنید.","रुझान बढ़ रहा है ({x}) — जो चल रहा है उसे बचाएँ और कमज़ोर खंडों में दोहराएँ।","প্রবণতা বাড়ছে ({x}) — যা কাজ করছে তা রক্ষা করুন ও দুর্বল খণ্ডে পুনরাবৃত্তি করুন।","La tendencia crece ({x}) — proteja lo que funciona y repítalo en segmentos débiles.","La tendance croît ({x}) — protégez ce qui marche et répétez-le dans les segments faibles.","A tendência cresce ({x}) — proteja o que funciona e repita nos segmentos fracos.","Eğilim büyüyor ({x}) — işe yarayanı koruyun ve zayıf segmentlerde tekrarlayın.","Tren bertumbuh ({x}) — jaga yang berhasil dan ulangi di segmen lemah.","趋势增长（{x}）— 保护有效做法并在弱分部重复。","Тренд растёт ({x}) — сохраняйте работающее и повторяйте в слабых сегментах.","Trend wächst ({x}) — Funktionierendes schützen und in schwachen Segmenten wiederholen.","傾向は成長中（{x}）— うまくいっていることを守り、弱いセグメントでも繰り返してください。"],
concentration:["Risk: '{x}' alone carries most of the result — one segment carries it; diversify.","خطرہ: '{x}' اکیلا نتیجے کا بڑا حصہ اٹھائے ہوئے ہے — ایک حصے پر انحصار ہے؛ پھیلائیں۔","خطر: '{x}' وحده يحمل معظم النتيجة — شريحة واحدة تحملها؛ نوّع.","ریسک: «{x}» به‌تنهایی بیشتر نتیجه را حمل می‌کند — یک بخش وابسته است؛ متنوع کنید.","जोखिम: '{x}' अकेला परिणाम का बड़ा हिस्सा उठाए है — एक खंड पर निर्भरता; विविधता लाएँ।","ঝুঁকি: '{x}' একাই ফলাফলের বড় অংশ বহন করছে — এক খণ্ডের ওপর নির্ভরতা; ছড়িয়ে দিন।","Riesgo: '{x}' solo sostiene la mayor parte — un segmento lo carga; diversifique.","Risque : '{x}' porte seul l'essentiel — un segment le porte ; diversifiez.","Risco: '{x}' sozinho sustenta a maior parte — um segmento carrega; diversifique.","Risk: '{x}' tek başına sonucun çoğunu taşıyor — tek segmente bağımlılık; çeşitlendirin.","Risiko: '{x}' sendiri menopang sebagian besar hasil — satu segmen; diversifikasi.","风险：'{x}' 独自承担大部分结果 — 依赖单一分部；请多元化。","Риск: '{x}' один несёт большую часть результата — зависимость от сегмента; диверсифицируйте.","Risiko: '{x}' trägt allein den Großteil — ein Segment trägt es; diversifizieren.","リスク：「{x}」だけで結果の大半を担っています — 1セグメント依存です。分散してください。"],
focus:["Focus first on the top segment; review the bottom one — improve it or stop it.","پہلے سب سے اوپر والے حصے پر توجہ دیں؛ سب سے نیچے والے کا جائزہ لیں — بہتر کریں یا بند کریں۔","ركّز أولاً على الشريحة الأعلى؛ راجع الأدنى — حسّنها أو أوقفها.","ابتدا بر بخش برتر تمرکز کنید؛ بخش پایینی را بررسی کنید — بهبود یا توقف.","पहले शीर्ष खंड पर ध्यान दें; निचले की समीक्षा करें — सुधारें या बंद करें।","আগে শীর্ষ খণ্ডে মনোযোগ দিন; নিচেরটি পর্যালোচনা করুন — উন্নত করুন বা বন্ধ করুন।","Concéntrese primero en el segmento superior; revise el inferior — mejórelo o deténgalo.","Concentrez-vous d'abord sur le segment supérieur ; revoyez le plus bas — améliorez-le ou arrêtez-le.","Foque primeiro no segmento superior; revise o inferior — melhore ou pare.","Önce üst segmente odaklanın; alt segmenti gözden geçirin — iyileştirin veya durdurun.","Fokus dulu pada segmen teratas; tinjau yang terbawah — perbaiki atau hentikan.","先关注顶部分部；审查底部分部 — 改进或停止。","Сначала верхний сегмент; нижний проверьте — улучшить или остановить.","Zuerst Top-Segment; unteres prüfen — verbessern oder stoppen.","まず上位セグメントに集中し、下位を見直してください — 改善するか止めるか。"],
outliers:["{x} outlier rows found — verify them; one wrong entry can bend the whole report.","{x} غیر معمولی قطاریں ملیں — جانچیں؛ ایک غلط اندراج پوری رپورٹ بگاڑ سکتا ہے۔","وُجدت {x} صفوف شاذة — تحقق منها؛ إدخال خاطئ واحد قد يحرّف التقرير كله.","{x} ردیف پرت یافت شد — بررسی کنید؛ یک ورودی اشتباه کل گزارش را منحرف می‌کند.","{x} असामान्य पंक्तियाँ मिलीं — जाँचें; एक गलत प्रविष्टि पूरी रिपोर्ट बिगाड़ सकती है।","{x}টি অস্বাভাবিক সারি পাওয়া গেছে — যাচাই করুন; একটি ভুল এন্ট্রি পুরো রিপোর্ট বদলে দিতে পারে।","{x} filas atípicas — verifíquelas; un dato erróneo puede torcer todo el informe.","{x} lignes aberrantes — vérifiez-les ; une erreur peut fausser tout le rapport.","{x} linhas atípicas — verifique; um erro pode distorcer todo o relatório.","{x} aykırı satır bulundu — doğrulayın; tek yanlış giriş tüm raporu bozabilir.","{x} baris pencilan — verifikasi; satu entri salah bisa membelokkan laporan.","发现 {x} 行异常值 — 请核实；一条错误记录可能扭曲整个报告。","Найдено выбросов: {x} — проверьте; одна ошибка может исказить весь отчёт.","{x} Ausreißer-Zeilen — prüfen; ein Fehler kann den Bericht verzerren.","外れ値が{x}行あります — 確認してください。1件の誤りで全体が歪みます。"],
correlation:["'{x}' moves strongly with the measure — use it as an early-warning indicator. Correlation is not proof of cause.","'{x}' پیمانے کے ساتھ مضبوطی سے چلتا ہے — اسے پیشگی انتباہ کے طور پر استعمال کریں۔ تعلق وجہ کا ثبوت نہیں۔","'{x}' يتحرك بقوة مع المقياس — استخدمه مؤشر إنذار مبكر. الارتباط ليس دليل سبب.","«{x}» با شاخص به‌شدت حرکت می‌کند — هشدار زودهنگام. همبستگی دلیل علت نیست.","'{x}' माप के साथ मज़बूती से चलता है — पूर्व चेतावनी संकेत बनाएँ। सहसंबंध कारण का प्रमाण नहीं।","'{x}' পরিমাপের সঙ্গে জোরালোভাবে চলে — আগাম সতর্কতা হিসেবে ব্যবহার করুন। সম্পর্ক কারণের প্রমাণ নয়।","'{x}' se mueve fuerte con la medida — úselo como alerta temprana. Correlación no es causa.","'{x}' bouge fortement avec la mesure — alerte précoce. Corrélation n'est pas cause.","'{x}' move-se fortemente com a medida — alerta precoce. Correlação não é causa.","'{x}' ölçüyle güçlü hareket ediyor — erken uyarı olarak kullanın. Korelasyon neden kanıtı değildir.","'{x}' bergerak kuat dengan ukuran — peringatan dini. Korelasi bukan bukti sebab.","'{x}' 与指标强相关 — 可作预警。相关不等于因果。","'{x}' сильно движется с показателем — ранний сигнал. Корреляция не доказывает причину.","'{x}' bewegt sich stark mit der Kennzahl — Frühwarnung. Korrelation ist kein Ursachenbeweis.","「{x}」は指標と強く連動します — 早期警告に。相関は原因の証明ではありません。"],
hypReal:["The change between first and second half is statistically real, not just noise.","پہلے اور دوسرے نصف کے درمیان تبدیلی شماریاتی طور پر اصل ہے، صرف شور نہیں۔","التغير بين النصفين حقيقي إحصائياً، ليس مجرد ضجيج.","تغییر میان نیمه اول و دوم از نظر آماری واقعی است، نه فقط نویز.","पहले और दूसरे आधे के बीच बदलाव सांख्यिकीय रूप से वास्तविक है, केवल शोर नहीं।","প্রথম ও দ্বিতীয়ার্ধের পরিবর্তন পরিসংখ্যানগতভাবে বাস্তব, শুধু নয়েজ নয়।","El cambio entre mitades es estadísticamente real, no solo ruido.","Le changement entre les deux moitiés est statistiquement réel, pas du bruit.","A mudança entre as metades é estatisticamente real, não só ruído.","İlk ve ikinci yarı arasındaki değişim istatistiksel olarak gerçek, sadece gürültü değil.","Perubahan antara paruh pertama dan kedua nyata secara statistik, bukan sekadar noise.","前后半段的变化在统计上真实存在，不只是噪声。","Изменение между половинами статистически реально, не просто шум.","Änderung zwischen den Hälften ist statistisch real, nicht nur Rauschen.","前半と後半の変化は統計的に実在し、単なるノイズではありません。"],
hypNoise:["The change between first and second half may be noise — collect more periods before a big decision.","پہلے اور دوسرے نصف کی تبدیلی شور ہو سکتی ہے — بڑے فیصلے سے پہلے مزید ادوار جمع کریں۔","قد يكون التغير بين النصفين ضجيجاً — اجمع فترات أكثر قبل قرار كبير.","تغییر میان دو نیمه ممکن است نویز باشد — پیش از تصمیم بزرگ دوره‌های بیشتری جمع کنید.","पहले-दूसरे आधे का बदलाव शोर हो सकता है — बड़े निर्णय से पहले और अवधि जुटाएँ।","দুই অর্ধের পরিবর্তন নয়েজ হতে পারে — বড় সিদ্ধান্তের আগে আরও সময়ের ডেটা নিন।","El cambio entre mitades puede ser ruido — reúna más periodos antes de decidir.","Le changement entre moitiés peut être du bruit — plus de périodes avant une grande décision.","A mudança entre metades pode ser ruído — mais períodos antes de decidir.","Yarılar arası değişim gürültü olabilir — büyük karardan önce daha çok dönem toplayın.","Perubahan antarparuh mungkin noise — kumpulkan periode lebih banyak sebelum keputusan besar.","前后半段变化可能是噪声 — 重大决策前先收集更多期数据。","Изменение между половинами может быть шумом — соберите больше периодов.","Änderung zwischen Hälften kann Rauschen sein — mehr Perioden vor großer Entscheidung.","前半・後半の変化はノイズかもしれません — 大きな判断前に期間を増やしてください。"],
forecastPlan:["Plan next period around the forecast range, not a single exact number.","اگلے دور کی منصوبہ بندی پیش گوئی کی حد کے گرد کریں، ایک exact عدد پر نہیں۔","خطط للفترة القادمة حول نطاق التوقع، لا رقم واحد دقيق.","برای دوره بعد حول بازه پیش‌بینی برنامه‌ریزی کنید، نه یک عدد دقیق.","अगली अवधि की योजना पूर्वानुमान सीमा के आसपास बनाएँ, एक सटीक संख्या पर नहीं।","পরবর্তী সময়ের পরিকল্পনা পূর্বাভাসের পরিসর ঘিরে করুন, একক সংখ্যায় নয়।","Planifique el próximo periodo con el rango, no un número exacto.","Planifiez la prochaine période avec la fourchette, pas un chiffre exact.","Planeje o próximo período pela faixa, não um número exato.","Sonraki dönemi tahmin aralığına göre planlayın, tek kesin sayıya göre değil.","Rencanakan periode berikutnya di sekitar rentang prakiraan, bukan satu angka pasti.","按预测范围规划下一期，不要用单一精确数字。","Планируйте следующий период по диапазону прогноза, не по одному числу.","Nächste Periode um Prognosespanne planen, nicht um eine exakte Zahl.","次期は予測範囲で計画し、単一の正確な数値にしないでください。"]
};
function recText(k,x){var a=REC[k]||[];var i=RL_LANGS.indexOf(aiLang());var s=a[i>-1?i:0]||a[0]||k;
  return x!==undefined?s.split("{x}").join(x):s;}
var WARN={
missing:["{x} missing cells — totals may be lower than reality.","{x} خالی خانے — کل اصل سے کم ہو سکتا ہے۔","{x} خلايا مفقودة — قد تكون المجاميع أقل من الواقع.","{x} خانه خالی — مجموع‌ها ممکن است کمتر از واقعیت باشد.","{x} खाली सेल — कुल वास्तविक से कम हो सकता है।","{x}টি খালি ঘর — মোট বাস্তবের চেয়ে কম হতে পারে।","{x} celdas vacías — los totales pueden ser menores que la realidad.","{x} cellules vides — les totaux peuvent être sous la réalité.","{x} células vazias — totais podem ficar abaixo da realidade.","{x} boş hücre — toplamlar gerçeğin altında olabilir.","{x} sel kosong — total bisa lebih rendah dari kenyataan.","{x} 个缺失单元格 — 总计可能低于实际。","Пропущено ячеек: {x} — итоги могут быть ниже реальности.","{x} fehlende Zellen — Summen können unter der Realität liegen.","欠損セル{x}件 — 合計が実態より小さい可能性があります。"],
duplicates:["{x} duplicate rows were removed so they are not counted twice.","{x} نقلی قطاریں ہٹائی گئیں تاکہ دو بار نہ گنی جائیں۔","أزيلت {x} صفوف مكررة حتى لا تُحسب مرتين.","{x} ردیف تکراری حذف شد تا دو بار شمرده نشود.","{x} डुप्लिकेट पंक्तियाँ हटाई गईं ताकि दो बार न गिनी जाएँ।","{x}টি ডুপ্লিকেট সারি সরানো হয়েছে যাতে দুবার না গোনা হয়।","Se eliminaron {x} filas duplicadas para no contarlas dos veces.","{x} lignes en double supprimées pour ne pas compter deux fois.","{x} linhas duplicadas removidas para não contar duas vezes.","{x} yinelenen satır iki kez sayılmaması için kaldırıldı.","{x} baris duplikat dihapus agar tidak dihitung dua kali.","已删除 {x} 行重复数据，避免重复计算。","Удалено дубликатов: {x}, чтобы не считать дважды.","{x} Duplikat-Zeilen entfernt, damit sie nicht doppelt zählen.","重複{x}行を削除し、二重計上を防ぎました。"],
totalRows:["{x} total/subtotal rows inside the data were excluded — counting them would double the result.","ڈیٹا کے اندر {x} کل/ذیلی کل قطاریں خارج کی گئیں — گننے سے نتیجہ دوگنا ہو جاتا۔","استُبعدت {x} صفوف مجموع/مجموع فرعي — عدّها يضاعف النتيجة.","{x} ردیف مجموع/زیرمجموع کنار گذاشته شد — شمردن آن‌ها نتیجه را دو برابر می‌کرد.","{x} कुल/उप-कुल पंक्तियाँ बाहर रखी गईं — गिनने से परिणाम दोगुना होता।","{x}টি মোট/উপমোট সারি বাদ দেওয়া হয়েছে — গুনলে ফল দ্বিগুণ হতো।","Se excluyeron {x} filas de total/subtotal — contarlas duplicaría el resultado.","{x} lignes total/sous-total exclues — les compter doublerait le résultat.","{x} linhas de total/subtotal excluídas — contá-las dobraria o resultado.","{x} toplam/ara toplam satırı hariç tutuldu — saymak sonucu ikiye katlardı.","{x} baris total/subtotal dikecualikan — menghitungnya menggandakan hasil.","已排除 {x} 行总计/小计 — 计入会使结果翻倍。","Исключено строк итого/подитога: {x} — иначе результат удвоился бы.","{x} Gesamt-/Zwischensummen-Zeilen ausgeschlossen — sonst doppelt.","合計/小計{x}行を除外しました — 数えると結果が倍になります。"],
formulaErrors:["{x} formula cells had errors (like #DIV/0!) and were left blank — check those cells in Excel.","{x} فارمولا خانوں میں خرابی تھی (جیسے #DIV/0!) اور خالی چھوڑے گئے — Excel میں جانچیں۔","{x} خلايا صيغ بها أخطاء (مثل #DIV/0!) وتُركت فارغة — تحقق منها في Excel.","{x} خانه فرمول خطا داشت (مانند #DIV/0!) و خالی ماند — در Excel بررسی کنید.","{x} फ़ॉर्मूला सेल में त्रुटि थी (जैसे #DIV/0!) और खाली छोड़े गए — Excel में जाँचें।","{x}টি ফর্মুলা ঘরে ত্রুটি ছিল (যেমন #DIV/0!) ও খালি রাখা হয়েছে — Excel-এ যাচাই করুন।","{x} celdas con fórmula tenían errores (como #DIV/0!) y quedaron vacías — revíselas en Excel.","{x} cellules de formule en erreur (ex. #DIV/0!) laissées vides — vérifiez dans Excel.","{x} células de fórmula com erros (ex. #DIV/0!) ficaram vazias — verifique no Excel.","{x} formül hücresinde hata vardı (#DIV/0! gibi) ve boş bırakıldı — Excel'de kontrol edin.","{x} sel rumus error (seperti #DIV/0!) dan dikosongkan — periksa di Excel.","{x} 个公式单元格有错误（如 #DIV/0!）已留空 — 请在 Excel 中检查。","Ячеек с ошибками формул: {x} (например #DIV/0!) — оставлены пустыми, проверьте в Excel.","{x} Formelzellen mit Fehlern (z. B. #DIV/0!) leer gelassen — in Excel prüfen.","数式エラー（#DIV/0!など）が{x}件あり空白にしました — Excelで確認してください。"],
monthGaps:["Some months are missing in the series ({x}) — growth may look bigger than it is.","سلسلے میں کچھ مہینے غائب ہیں ({x}) — بڑھوتری اصل سے بڑی لگ سکتی ہے۔","بعض الأشهر مفقودة في السلسلة ({x}) — قد يبدو النمو أكبر مما هو.","برخی ماه‌ها در سری نیست ({x}) — رشد ممکن است بزرگ‌تر به نظر برسد.","श्रृंखला में कुछ महीने गायब हैं ({x}) — वृद्धि असल से बड़ी लग सकती है।","সিরিজে কিছু মাস নেই ({x}) — বৃদ্ধি আসলের চেয়ে বড় মনে হতে পারে।","Faltan meses en la serie ({x}) — el crecimiento puede parecer mayor.","Des mois manquent dans la série ({x}) — la croissance peut sembler plus grande.","Faltam meses na série ({x}) — o crescimento pode parecer maior.","Seride bazı aylar eksik ({x}) — büyüme olduğundan büyük görünebilir.","Beberapa bulan hilang dalam seri ({x}) — pertumbuhan bisa tampak lebih besar.","序列中缺少一些月份（{x}）— 增长可能显得比实际大。","В ряду не хватает месяцев ({x}) — рост может казаться больше.","Monate fehlen in der Reihe ({x}) — Wachstum kann größer wirken.","系列に欠けた月があります（{x}）— 成長が実際より大きく見える場合があります。"],
negative:["{x} negative values in the measure — correct if these are returns/losses, otherwise check the sheet.","پیمانے میں {x} منفی اقدار — واپسی/نقصان ہو تو درست، ورنہ شیٹ جانچیں۔","{x} قيم سالبة في المقياس — صحيحة إن كانت مرتجعات/خسائر، وإلا تحقق من الورقة.","{x} مقدار منفی در شاخص — اگر برگشت/زیان است درست، وگرنه برگه را بررسی کنید.","माप में {x} ऋणात्मक मान — वापसी/हानि हो तो सही, वरना शीट जाँचें।","পরিমাপে {x}টি ঋণাত্মক মান — ফেরত/ক্ষতি হলে ঠিক, নইলে শিট যাচাই করুন।","{x} valores negativos — correctos si son devoluciones/pérdidas; si no, revise la hoja.","{x} valeurs négatives — correct si retours/pertes, sinon vérifiez la feuille.","{x} valores negativos — correto se devoluções/perdas; senão verifique a planilha.","Ölçüde {x} negatif değer — iade/kayıpsa doğru, değilse sayfayı kontrol edin.","{x} nilai negatif — benar jika retur/kerugian, jika tidak periksa lembar.","指标中有 {x} 个负值 — 若为退货/亏损则正常，否则请检查表格。","Отрицательных значений: {x} — верно для возвратов/убытков, иначе проверьте лист.","{x} negative Werte — korrekt bei Retouren/Verlusten, sonst Blatt prüfen.","指標に負の値が{x}件 — 返品/損失なら正常、そうでなければ確認してください。"],
blankMeasure:["{x} rows have a blank measure value and add nothing to the total.","{x} قطاروں میں پیمانہ خالی ہے اور کل میں کچھ نہیں جوڑتیں۔","{x} صفوف قيمة مقياسها فارغة ولا تضيف شيئاً للمجموع.","{x} ردیف مقدار شاخص خالی دارد و به مجموع چیزی نمی‌افزاید.","{x} पंक्तियों में माप खाली है और कुल में कुछ नहीं जोड़तीं।","{x}টি সারিতে পরিমাপ খালি ও মোটে কিছু যোগ করে না।","{x} filas tienen la medida vacía y no suman al total.","{x} lignes ont la mesure vide et n'ajoutent rien au total.","{x} linhas têm a medida vazia e nada somam ao total.","{x} satırda ölçü boş ve toplama bir şey katmıyor.","{x} baris nilai ukurannya kosong dan tidak menambah total.","{x} 行指标为空，不计入总计。","Строк с пустым показателем: {x} — в итог не входят.","{x} Zeilen mit leerem Messwert zählen nicht zur Summe.","指標が空の行が{x}件あり、合計に加算されません。"],
uncertain:["Measure chosen: {x}. If that is wrong, name the right column in your command.","منتخب پیمانہ: {x}۔ غلط ہو تو حکم میں درست کالم کا نام لکھیں۔","المقياس المختار: {x}. إن كان خاطئاً، سمِّ العمود الصحيح في أمرك.","شاخص انتخاب‌شده: {x}. اگر اشتباه است ستون درست را در فرمان نام ببرید.","चुना गया माप: {x}। गलत हो तो आदेश में सही कॉलम नाम लिखें।","নির্বাচিত পরিমাপ: {x}। ভুল হলে কমান্ডে সঠিক কলামের নাম লিখুন।","Medida elegida: {x}. Si es incorrecta, nombre la columna correcta en su comando.","Mesure choisie : {x}. Si c'est faux, nommez la bonne colonne dans votre commande.","Medida escolhida: {x}. Se estiver errada, nomeie a coluna certa no comando.","Seçilen ölçü: {x}. Yanlışsa komutunuzda doğru sütunu yazın.","Ukuran dipilih: {x}. Jika salah, sebut kolom yang benar dalam perintah.","所选指标：{x}。若不正确，请在命令中写明正确列名。","Выбран показатель: {x}. Если неверно, назовите нужный столбец в команде.","Gewählte Kennzahl: {x}. Falls falsch, richtige Spalte im Befehl nennen.","選択した指標：{x}。違う場合はコマンドで正しい列名を指定してください。"],
skipped:["Summary sheet(s) not double-counted: {x}.","خلاصہ شیٹ دو بار نہیں گنی گئی: {x}۔","أوراق الملخص لم تُحسب مرتين: {x}.","برگه خلاصه دو بار شمرده نشد: {x}.","सारांश शीट दो बार नहीं गिनी गई: {x}।","সারাংশ শিট দুবার গোনা হয়নি: {x}।","Hojas de resumen no contadas dos veces: {x}.","Feuilles de résumé non comptées deux fois : {x}.","Planilhas de resumo não contadas duas vezes: {x}.","Özet sayfaları iki kez sayılmadı: {x}.","Lembar ringkasan tidak dihitung dua kali: {x}.","汇总表未重复计算：{x}。","Сводные листы не посчитаны дважды: {x}.","Zusammenfassungs-Blätter nicht doppelt gezählt: {x}.","集計シートは二重計上していません：{x}。"],
future:["{x} rows are dated in the future — check the dates.","{x} قطاریں مستقبل کی تاریخ کی ہیں — تاریخیں جانچیں۔","{x} صفوف بتاريخ مستقبلي — تحقق من التواريخ.","{x} ردیف تاریخ آینده دارد — تاریخ‌ها را بررسی کنید.","{x} पंक्तियाँ भविष्य की तारीख की हैं — तारीखें जाँचें।","{x}টি সারির তারিখ ভবিষ্যতের — তারিখ যাচাই করুন।","{x} filas tienen fecha futura — revise las fechas.","{x} lignes sont datées dans le futur — vérifiez les dates.","{x} linhas com data futura — verifique as datas.","{x} satır gelecek tarihli — tarihleri kontrol edin.","{x} baris bertanggal masa depan — periksa tanggalnya.","{x} 行日期在未来 — 请检查日期。","Строк с будущей датой: {x} — проверьте даты.","{x} Zeilen in der Zukunft datiert — Daten prüfen.","未来の日付の行が{x}件 — 日付を確認してください。"],
outlierWarn:["{x} unusually high/low values — one wrong entry can bend the whole report.","{x} غیر معمولی اونچی/نیچی اقدار — ایک غلط اندراج پوری رپورٹ بگاڑ سکتا ہے۔","{x} قيم عالية/منخفضة بشكل غير عادي — إدخال خاطئ قد يحرّف التقرير.","{x} مقدار غیرعادی بالا/پایین — یک ورودی اشتباه گزارش را منحرف می‌کند.","{x} असामान्य ऊँचे/नीचे मान — एक गलत प्रविष्टि रिपोर्ट बिगाड़ सकती है।","{x}টি অস্বাভাবিক উঁচু/নিচু মান — একটি ভুল এন্ট্রি রিপোর্ট বদলে দিতে পারে।","{x} valores inusualmente altos/bajos — un error puede torcer el informe.","{x} valeurs anormalement hautes/basses — une erreur peut fausser le rapport.","{x} valores incomumente altos/baixos — um erro pode distorcer o relatório.","{x} olağandışı yüksek/düşük değer — tek yanlış giriş raporu bozabilir.","{x} nilai sangat tinggi/rendah — satu entri salah bisa membelokkan laporan.","{x} 个异常高/低值 — 一条错误记录可能扭曲报告。","Необычно высоких/низких значений: {x} — одна ошибка исказит отчёт.","{x} ungewöhnlich hohe/niedrige Werte — ein Fehler verzerrt den Bericht.","異常に高い/低い値が{x}件 — 1件の誤りで報告が歪みます。"]
};
function warnText(k,x){var a=WARN[k]||[];var i=RL_LANGS.indexOf(aiLang());var s=a[i>-1?i:0]||a[0]||k;
  return x!==undefined?s.split("{x}").join(x):s;}

/* ---- fuzzy command understanding: Roman Urdu + English + typos ---- */
function lev(a,b){a=String(a);b=String(b);var m=a.length,n=b.length;if(!m)return n;if(!n)return m;
  var prev=[],cur=[],i,j;for(j=0;j<=n;j++)prev[j]=j;
  for(i=1;i<=m;i++){cur[0]=i;for(j=1;j<=n;j++){cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));}
    var t=prev;prev=cur;cur=t;}return prev[n];}
function fuzzyEq(a,b){if(a===b)return true;if(Math.abs(a.length-b.length)>2)return false;
  var d=lev(a,b);return d<=(a.length>=7?2:1)||skeleton(a)===skeleton(b);}
var SYN={mahina:"month",mahinay:"month",mahinon:"month",mahinawar:"month",ilaqa:"area",ilaqay:"area",
behtari:"growth",behtar:"growth",barhotri:"growth",barha:"growth",izafa:"growth",kami:"decrease",
kul:"total",tamam:"all",sab:"all",har:"all",batao:"show",dikhao:"show",bata:"show",kitna:"how much",
kitni:"how much",kitnay:"how much",farokht:"sales",bikri:"sales",munafa:"profit",kharcha:"expense",
kharchay:"expense",gahak:"customer",gahakun:"customer",agla:"next",aglay:"next",agli:"next",
wajah:"why",kyun:"why",kyon:"why",hadaf:"target",asal:"actual",sirf:"only",bhi:"also",
graph:"chart",tasveer:"chart",banao:"make",bana:"make",karo:"do",kar:"do",do2:"do",
download2:"download",report2:"report",ausat:"average",sabse:"top",zyada:"most",zayada:"most",
kam2:"less",gira:"fall",giri:"fall",giravat:"fall",nuksan:"loss",nuqsan:"loss",jama:"total",
hisaab:"calculate",hisab:"calculate",sheet2:"sheet",wala:"",wali:"",walay:"",ka:"",ki:"",ke:"",ko:"",mein:"in",ma:"in",sy:"from",se:"from",aur:"and",ya:"or",hai:"",ha:"",hain:"",tha:"",thi:"",mujha:"me",mujhe:"me",meri:"my",mera:"my",is:"this",usi:"that",yeh:"this",wo:"that",woh:"that"};
var KEYWORDS=["month","wise","growth","improvement","area","region","sheet","target","actual","forecast","report","chart","summary","download","average","total","profit","sales","expense","customer","product","top","why","cause","root","save","repeat","compare","difference","net","add","next","all","only","also","show","make","fall","decrease","increase","best","worst","anomaly","unusual","leaving","margin"];
function normalizeCommand(raw){
  var q=String(raw||"").toLowerCase().replace(/[_-]+/g," ");
  var words=q.split(/[^a-z0-9%]+/).filter(Boolean);
  var out=words.map(function(w){
    if(SYN[w]!==undefined)return SYN[w];
    if(w.length>=4&&!/^\d+$/.test(w)){
      for(var i=0;i<KEYWORDS.length;i++){if(fuzzyEq(w,KEYWORDS[i]))return KEYWORDS[i];}
    }
    return w;
  }).filter(Boolean);
  return out.join(" ");
}
function commandSheetFuzzy(q){
  var direct=commandSheet(q);if(direct)return direct;
  var names=(state.sheets||[]).map(function(x){return x.name});
  state.rows.forEach(function(r){["sheet","region","area","exchange"].forEach(function(c){
    if(r[c]&&names.indexOf(String(r[c]))<0)names.push(String(r[c]))})});
  var words=q.split(/[^a-z]+/).filter(function(w){return w.length>=4});
  for(var i=0;i<names.length;i++){var n=String(names[i]).toLowerCase();
    for(var j=0;j<words.length;j++)if(fuzzyEq(words[j],n))return names[i];}
  return null;
}
function commandMeasureFuzzy(q){
  var direct=commandMeasure(q);if(direct)return direct;
  var words=q.split(/[^a-z]+/).filter(Boolean);
  var cols=(state.numCols||[]).filter(function(c){return !/target|goal|hadaf|budget/.test(c)});
  for(var i=0;i<cols.length;i++){var parts=cols[i].split("_").filter(function(p){return p.length>=3});
    var hits=0;parts.forEach(function(p){if(words.some(function(w){return fuzzyEq(w,p)}))hits++;});
    if(parts.length&&hits===parts.length)return cols[i];}
  if(/net add|netad/.test(q.replace(/\s+/g,""))||words.some(function(w){return fuzzyEq(w,"net")})&&words.some(function(w){return fuzzyEq(w,"add")}))
    return cols.filter(function(c){return /net.*add|add/.test(c)})[0]||null;
  return null;
}

/* ---- wrong-data warnings ---- */
function computeWarnings(){
  var rows=state.rows,M=state.measure,out=[];
  if(!rows.length||!M)return out;
  var prof=profile(rows);
  var missing=prof.info.reduce(function(a,i){return a+i.missing},0);
  if(missing)out.push({level:missing/(rows.length*prof.cols.length)>0.25?"high":"med",text:warnText("missing",missing)});
  var _dup=Math.max(state.cleaned?state.cleaned.dup:0,state.messyTotals?state.messyTotals.dup:0);
  var _tot=Math.max(state.cleaned?state.cleaned.totalRows:0,state.messyTotals?state.messyTotals.totalRows:0);
  if(_dup)out.push({level:"med",text:warnText("duplicates",_dup)});
  if(_tot)out.push({level:"high",text:warnText("totalRows",_tot)});
  if(state.messy&&state.messy.formulaErrors)out.push({level:"high",text:warnText("formulaErrors",state.messy.formulaErrors)});
  if(state.skippedSheets&&state.skippedSheets.length)out.push({level:"med",text:warnText("skipped",state.skippedSheets.join(", "))});
  var vals=rows.map(function(r){return num(r[M])});
  var blank=vals.filter(function(v){return !isFinite(v)}).length;
  if(blank)out.push({level:blank/rows.length>0.2?"high":"med",text:warnText("blankMeasure",blank)});
  var neg=vals.filter(function(v){return isFinite(v)&&v<0}).length;
  if(neg)out.push({level:"med",text:warnText("negative",neg)});
  var st=stats(vals.filter(isFinite));
  if(st.count>=8){var iqr=st.q3-st.q1,lo=st.q1-1.5*iqr,hi=st.q3+1.5*iqr;
    var an=vals.filter(function(v){return isFinite(v)&&(v<lo||v>hi)}).length;
    if(an)out.push({level:"med",text:warnText("outlierWarn",an)});}
  /* month gaps + future dates */
  var p=state.pro;
  if(p&&p.trend&&p.trend.length>2){
    var have={};p.trend.forEach(function(t){have[t.month]=1});
    var first=p.trend[0].month,last=p.trend[p.trend.length-1].month,gaps=[];
    var cur=first,guard=0;
    while(cur<last&&guard++<240){var y=+cur.slice(0,4),mo=+cur.slice(5,7)+1;
      if(mo>12){mo=1;y++;}cur=y+"-"+String(mo).padStart(2,"0");
      if(cur<last&&!have[cur])gaps.push(cur);}
    if(gaps.length)out.push({level:"med",text:warnText("monthGaps",gaps.slice(0,6).join(", "))});
    var now=new Date(),nowKey=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0");
    var fut=p.trend.filter(function(t){return t.month>nowKey}).length;
    if(fut)out.push({level:"med",text:warnText("future",fut)});
  }
  if((state.numCols||[]).length>1)out.push({level:"low",text:warnText("uncertain",M)});
  state.warnings=out;return out;
}
function renderWarnings(){
  var el=$("dataWarnings");if(!el)return;
  var w=computeWarnings();
  if(!w.length){el.innerHTML="";el.style.display="none";return;}
  el.style.display="block";
  el.innerHTML="<h4 style='margin:0 0 8px;color:#9a5b00'>⚠️ "+esc(rl("warnings"))+"</h4>"+
    w.map(function(x){return "<p style='margin:4px 0'>"+(x.level==="high"?"🔴":x.level==="med"?"🟠":"🔵")+" "+esc(x.text)+"</p>"}).join("");
}

/* ---- auto chart: shape of data decides ---- */
function autoChartRender(){
  var wrap=$("autoChartWrap"),cv=$("autoChart"),title=$("autoChartTitle");
  if(!wrap||!cv||!state.rows.length)return;
  var p=state.pro||proAnalyse();if(!p)return;
  wrap.style.display="block";
  if(p.trend&&p.trend.length>=3){
    if(title)title.textContent="📊 "+rl("autoChart")+" — "+state.measure+" · "+rl("trend");
    lineChart("autoChart",p.trend.map(function(t){return t.month}),
      p.trend.map(function(t){return t.value}),
      p.forecast&&p.forecast.length?[p.forecast[0].forecast]:[]);
  }else if(p.segments&&p.segments.length){
    if(title)title.textContent="📊 "+rl("autoChart")+" — "+state.measure+" · "+rl("segments");
    if(p.segments.length<=6)donut("autoChart",p.segments.map(function(s){return[s.segment,s.value]}));
    else barChart("autoChart",p.segments.map(function(s){return[s.segment,s.value]}));
  }else{wrap.style.display="none";}
}

/* ---- target vs actual ---- */
function targetActual(q,only){
  var rows=state.rows,M=state.measure;
  if(only){var o=String(only).toLowerCase();
    var f=rows.filter(function(r){return ["sheet","region","area","exchange"].some(function(c){
      return r[c]!=null&&String(r[c]).toLowerCase()===o})});
    if(f.length)rows=f;}
  var targetCol=(state.numCols||[]).filter(function(c){return /target|goal|hadaf|budget|plan/.test(c)&&c!==M})[0]||null;
  var cmdTarget=null;
  var m=String(q||"").match(/target\s*(?:of\s*)?([\d,]+(?:\.\d+)?)/);
  if(m)cmdTarget=parseFloat(m[1].replace(/,/g,""));
  if(!targetCol&&cmdTarget==null){state.targetActual=null;
    return "<p>🎯 "+esc(rl("noTarget"))+"</p>";}
  var mCols=state.cols.filter(function(c){return /month|period|date/.test(c)});
  var byMonth={};
  rows.forEach(function(r){var mk=null;for(var i=0;i<mCols.length&&!mk;i++)mk=monthKey(r[mCols[i]]);
    var key=mk||String(r[state.catCols[0]]||"—");
    byMonth[key]=byMonth[key]||{actual:0,target:0};
    byMonth[key].actual+=num(r[M])||0;
    byMonth[key].target+=cmdTarget!=null?0:(targetCol?(num(r[targetCol])||0):0);});
  if(cmdTarget!=null)Object.keys(byMonth).forEach(function(k){byMonth[k].target=cmdTarget;});
  var keys=Object.keys(byMonth).sort();
  var flat=keys.map(function(k){var a=byMonth[k].actual,t=byMonth[k].target;
    return {period:k,actual:Math.round(a*100)/100,target:Math.round(t*100)/100,
      difference:Math.round((a-t)*100)/100,achievement:t?Math.round(a/t*10000)/100:null};});
  var totA=flat.reduce(function(s,r){return s+r.actual},0),totT=flat.reduce(function(s,r){return s+r.target},0);
  state.targetActual={rows:flat,measure:M,targetCol:targetCol,cmdTarget:cmdTarget,
    totalActual:totA,totalTarget:totT,achievement:totT?totA/totT*100:null};
  var body=flat.map(function(r){var ok=r.difference>=0;
    return "<tr><td>"+esc(r.period)+"</td><td>"+fmt(r.actual)+"</td><td>"+fmt(r.target)+"</td><td style='color:"+(ok?"#0a7d4f":"#c0392b")+"'><b>"+(ok?"▲ +":"▼ ")+fmt(r.difference)+"</b></td><td>"+(r.achievement!=null?pct(r.achievement):"—")+"</td></tr>"}).join("");
  var panel=$("areaMonthPanel"),out=$("areaMonthOut");
  if(panel&&out){panel.style.display="block";
    out.innerHTML="<h4 style='margin:0 0 8px'>🎯 "+esc(rl("targetActual"))+" — "+esc(M)+"</h4>"+
      "<table class='da-table'><tr><th>"+esc(rl("month"))+"</th><th>"+esc(rl("actual"))+"</th><th>"+esc(rl("target"))+"</th><th>"+esc(rl("variance"))+"</th><th>"+esc(rl("achievement"))+"</th></tr>"+body+
      "<tr><td><b>"+esc(rl("total"))+"</b></td><td><b>"+fmt(totA)+"</b></td><td><b>"+fmt(totT)+"</b></td><td><b>"+fmt(totA-totT)+"</b></td><td><b>"+(totT?pct(totA/totT*100):"—")+"</b></td></tr></table>";
    barChart("areaChart",flat.map(function(r){return[r.period,r.actual]}));}
  return "<p><b>🎯 "+esc(rl("targetActual"))+" ("+esc(M)+"):</b> "+esc(rl("actual"))+" "+fmt(totA)+
    " · "+esc(rl("target"))+" "+fmt(totT)+" · "+esc(rl("achievement"))+" "+(totT?pct(totA/totT*100):"—")+
    " · "+esc(rl("variance"))+" "+fmt(totA-totT)+".</p>";
}

/* ---- root-cause drilldown: who moved the change ---- */
function rootCause(only){
  var rows=state.rows,M=state.measure;
  var mCols=state.cols.filter(function(c){return /month|period|date/.test(c)});
  var areaCol=state.cols.filter(function(c){return /^(region|area|exchange|city|branch|zone|sheet)$/.test(c)})[0]
    ||state.catCols[0];
  var monthsSet={},cell={};
  rows.forEach(function(r){var mk=null;for(var i=0;i<mCols.length&&!mk;i++)mk=monthKey(r[mCols[i]]);
    if(!mk)return;monthsSet[mk]=1;
    var a=areaCol?String(r[areaCol]||"—"):"—";
    (cell[a]=cell[a]||{})[mk]=(cell[a][mk]||0)+(num(r[M])||0);});
  var months=Object.keys(monthsSet).sort();
  if(months.length<2||!Object.keys(cell).length){state.rootCause=null;
    return "<p>"+esc(rl("rootCause"))+": month + area columns are needed for drilldown.</p>";}
  var first=months[0],last=months[months.length-1];
  var drivers=Object.keys(cell).map(function(a){
    var f=cell[a][first]||0,l=cell[a][last]||0;
    return {driver:a,first:f,last:l,change:l-f,
      changePct:f?(l-f)/Math.abs(f)*100:null};}).sort(function(x,y){return Math.abs(y.change)-Math.abs(x.change)});
  var totalChange=drivers.reduce(function(s,d){return s+d.change},0);
  drivers.forEach(function(d){d.shareOfChange=totalChange?Math.round(d.change/totalChange*10000)/100:null;});
  /* biggest single-month move */
  var monthTotals=months.map(function(mo){return Object.keys(cell).reduce(function(s,a){return s+(cell[a][mo]||0)},0)});
  var bigMove=null;
  for(var i=1;i<months.length;i++){var d=monthTotals[i]-monthTotals[i-1];
    if(!bigMove||Math.abs(d)>Math.abs(bigMove.change))bigMove={month:months[i],change:d,
      pct:monthTotals[i-1]?d/Math.abs(monthTotals[i-1])*100:null};}
  state.rootCause={drivers:drivers,first:first,last:last,totalChange:totalChange,biggestMove:bigMove,measure:M};
  var body=drivers.slice(0,12).map(function(d){var ok=d.change>=0;
    return "<tr><td><b>"+esc(d.driver)+"</b></td><td>"+fmt(d.first)+"</td><td>"+fmt(d.last)+"</td><td style='color:"+(ok?"#0a7d4f":"#c0392b")+"'><b>"+(ok?"+":"")+fmt(d.change)+"</b></td><td>"+(d.changePct!=null?pct(d.changePct):"—")+"</td><td>"+(d.shareOfChange!=null?pct(d.shareOfChange):"—")+"</td></tr>"}).join("");
  var panel=$("areaMonthPanel"),out=$("areaMonthOut");
  if(panel&&out){panel.style.display="block";
    out.innerHTML="<h4 style='margin:0 0 8px'>🔍 "+esc(rl("rootCause"))+" — "+esc(M)+" ("+esc(first)+" → "+esc(last)+")</h4>"+
      "<table class='da-table'><tr><th>"+esc(rl("driver"))+"</th><th>"+esc(first)+"</th><th>"+esc(last)+"</th><th>"+esc(rl("change"))+"</th><th>%</th><th>"+esc(rl("share"))+"</th></tr>"+body+"</table>";
    barChart("areaChart",drivers.slice(0,10).map(function(d){return[d.driver,Math.abs(d.change)]}));}
  var top=drivers[0];
  return "<p><b>🔍 "+esc(rl("rootCause"))+" ("+esc(M)+"):</b> "+esc(first)+" → "+esc(last)+
    " · "+esc(rl("change"))+" "+fmt(totalChange)+
    (top?" · "+esc(rl("driver"))+": <b>"+esc(top.driver)+"</b> "+(top.change>=0?"+":"")+fmt(top.change)+
      (top.shareOfChange!=null?" ("+pct(top.shareOfChange)+" "+esc(rl("share"))+")":""):"")+
    (bigMove?" · "+esc(bigMove.month)+": "+(bigMove.change>=0?"+":"")+fmt(bigMove.change):"")+".</p>";
}

/* ---- saved / repeat commands + history ---- */
function loadSaved(){try{return JSON.parse(localStorage.getItem("bms-analyst-saved-commands")||"[]")}catch(e){return[]}}
function storeSaved(a){try{localStorage.setItem("bms-analyst-saved-commands",JSON.stringify(a.slice(0,20)))}catch(e){}}
function loadHistory(){try{return JSON.parse(localStorage.getItem("bms-analyst-command-history")||"[]")}catch(e){return[]}}
function pushHistory(cmd){if(!cmd)return;var h=loadHistory().filter(function(x){return x!==cmd});
  h.unshift(cmd);try{localStorage.setItem("bms-analyst-command-history",JSON.stringify(h.slice(0,5)))}catch(e){}
  renderSaved();}
function renderSaved(){
  var el=$("savedCommands");if(!el)return;
  var saved=loadSaved(),hist=loadHistory();
  if(!saved.length&&!hist.length){el.innerHTML="";return;}
  var h="";
  if(saved.length)h+="<p style='margin:10px 0 4px'><b>💾 Saved commands — one tap runs again on the new file:</b></p><p style='margin:0'>"+
    saved.map(function(s,i){return "<button type='button' onclick='runSavedCommand("+i+")' style='margin:2px'>▶ "+esc(s.name||s.command)+"</button>"+
      "<button type='button' onclick='deleteSavedCommand("+i+")' aria-label='Delete saved command' style='margin:2px'>✕</button>"}).join("")+"</p>";
  if(hist.length)h+="<p style='margin:10px 0 4px;color:#555'><b>Recent:</b></p><p style='margin:0'>"+
    hist.map(function(c){return "<button type='button' onclick='repeatCommand(this)' data-cmd=\""+esc(c)+"\" style='margin:2px'>"+esc(c.slice(0,60))+"</button>"}).join("")+"</p>";
  el.innerHTML=h;
}
function saveCurrentCommand(){
  var cmd=(($("aiQ")?$("aiQ").value:"")||state.lastCommandRaw||"").trim();
  if(!cmd){var out=$("aiAnswer");if(out)out.innerHTML="<p>Write a command first, run it, then save it.</p>";return;}
  var saved=loadSaved().filter(function(s){return s.command!==cmd});
  saved.unshift({name:cmd.slice(0,50),command:cmd,at:new Date().toISOString()});
  storeSaved(saved);renderSaved();
  var out2=$("aiAnswer");if(out2)out2.innerHTML="<p>💾 "+esc(rl("savedDone"))+"</p>";
}
function runSavedCommand(i){var s=loadSaved()[i];if(!s)return;
  if($("aiQ"))$("aiQ").value=s.command;askAI();}
function deleteSavedCommand(i){var s=loadSaved();s.splice(i,1);storeSaved(s);renderSaved();}
function repeatCommand(btn){var c=btn.getAttribute("data-cmd")||btn.textContent;
  if($("aiQ"))$("aiQ").value=c;askAI();}
window.saveCurrentCommand=saveCurrentCommand;window.runSavedCommand=runSavedCommand;
window.deleteSavedCommand=deleteSavedCommand;window.repeatCommand=repeatCommand;
window.normalizeCommand=normalizeCommand;window.computeWarnings=computeWarnings;
window.targetActual=targetActual;window.rootCause=rootCause;
document.addEventListener("DOMContentLoaded",function(){renderSaved();});

})();
