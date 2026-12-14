// Branleash v116 — Worldwide Channels (policy-first, honest Coming Soon).
// Country recommendation + new channel cards + Guide policy notes.
// Existing connected channels keep their real status elsewhere; everything
// here is Coming Soon / On Demand until its official connect is live.
(function(){
  var P = {
    optin:"Opt-in only. No cold bulk messages.",
    verify:"Official business account and verification required.",
    followers:"Broadcast to followers/subscribers only.",
    reply:"Replies only after the customer messages first.",
    template:"Approved templates required for marketing.",
    noapi:"No business API — not offered for marketing.",
    partner:"Partner/dealer setup required.",
    posts:"Posts and ads only — no bulk DM.",
    warm:"Warm up slowly. Daily cap below the platform limit."
  };
  // id, name, domain(favicon), main countries, policy pattern keys, note(numbers/proper nouns)
  var CH = [
    ["wechat","WeChat","wechat.com","China",["verify","followers"],"Service Account: max 4 broadcasts/month, 48h reply window."],
    ["line","LINE","line.me","Japan · Taiwan · Thailand",["followers","warm"],"Official Account + Messaging API. Push counts per recipient."],
    ["kakaotalk","KakaoTalk","kakaotalk.com","South Korea",["template","partner"],"Alimtalk = information only. Brand Message = ads, 08:00–20:50."],
    ["zalo","Zalo","zalo.me","Vietnam",["template","warm"],"Verified OA. Promo max 1/day per user, 48h reply window."],
    ["vk","VK","vk.com","Russia · CIS",["optin","followers"],"Community messages only to users who allowed messages."],
    ["viber","Viber","viber.com","Ukraine · Greece · Balkans · Philippines",["optin","partner"],"Business Messages per delivered message + monthly minimum."],
    ["signal","Signal","signal.org","Worldwide (privacy)",["noapi"],"Bulk/automated marketing is prohibited by Signal."],
    ["imessage","iMessage / Apple Messages","apple.com","USA · Canada · UK · Australia",["reply","partner"],"Customer starts the chat. Approved provider required."],
    ["rcs","RCS Business Messaging","google.com","USA · France · Germany · Brazil · India",["optin","verify"],"Verified sender + SMS fallback. Carrier approval required."],
    ["discord","Discord","discord.com","Worldwide (communities)",["followers","posts"],"Bot posts in your own server. No DM advertising."],
    ["reddit","Reddit","reddit.com","USA · UK · India · Canada",["posts","verify"],"Community rules first. Commercial API needs approval."],
    ["twitch","Twitch","twitch.tv","USA · Worldwide (live)",["reply","posts"],"Live chat bot + announcements. No feed posting."],
    ["weibo","Weibo","weibo.com","China",["posts","verify"],"Verified Blue V account. Public posts + ads."],
    ["douyin","Douyin","douyin.com","China",["posts","verify"],"China only (not TikTok). Enterprise Blue V + ads."],
    ["kuaishou","Kuaishou","kuaishou.com","China",["posts","verify"],"Video/live + ads. No DM broadcast."],
    ["bilibili","Bilibili","bilibili.com","China",["posts","verify"],"Long video + creator deals. China entity for API."],
    ["xiaohongshu","Xiaohongshu (RED)","xiaohongshu.com","China",["posts","verify"],"Notes/search + ads. Contact only via official lead module."],
    ["naver","Naver TalkTalk / Band","naver.com","South Korea",["reply","partner"],"Customer-initiated business chat. Band = groups."],
    ["imo","IMO","imo.im","Bangladesh · Pakistan · India · Gulf",["partner","optin"],"Official account via local partner only."],
    ["botim","Botim","botim.me","UAE · Gulf",["partner","optin"],"Official Account via partner. Licensed VoIP in UAE."],
    ["max","MAX","max.ru","Russia",["followers","verify"],"Bot + channels. Russian verified business required."]
  ];
  var COUNTRIES = {
    "Pakistan":["WhatsApp","IMO","TikTok","Facebook","Instagram","YouTube"],
    "India":["WhatsApp","Instagram","YouTube","IMO","RCS Business Messaging"],
    "Bangladesh":["WhatsApp","IMO","Facebook","Messenger"],
    "UAE":["WhatsApp","Botim","Instagram","TikTok"],
    "Saudi Arabia":["WhatsApp","Snapchat","TikTok","X (Twitter)"],
    "USA":["iMessage / Apple Messages","RCS Business Messaging","SMS","Messenger","Instagram","YouTube"],
    "Canada":["iMessage / Apple Messages","Messenger","WhatsApp","SMS"],
    "United Kingdom":["WhatsApp","iMessage / Apple Messages","Instagram","TikTok"],
    "Germany":["WhatsApp","Instagram","RCS Business Messaging","Telegram"],
    "France":["WhatsApp","Messenger","RCS Business Messaging","Snapchat"],
    "Spain":["WhatsApp","Instagram","TikTok"],
    "Brazil":["WhatsApp","Instagram","TikTok","RCS Business Messaging"],
    "Mexico":["WhatsApp","Facebook","TikTok"],
    "Indonesia":["WhatsApp","TikTok","Instagram"],
    "Philippines":["Messenger","Viber","TikTok","Facebook"],
    "Vietnam":["Zalo","Facebook","Messenger","TikTok"],
    "Thailand":["LINE","Facebook","Messenger","TikTok"],
    "Japan":["LINE","X (Twitter)","YouTube","Instagram"],
    "Taiwan":["LINE","Facebook","Instagram"],
    "South Korea":["KakaoTalk","Naver TalkTalk / Band","YouTube","Instagram"],
    "China":["WeChat","Douyin","Xiaohongshu (RED)","Weibo","Bilibili","Kuaishou"],
    "Russia":["Telegram","VK","MAX","WhatsApp"],
    "Ukraine":["Telegram","Viber","Instagram"],
    "Turkey":["WhatsApp","Instagram","Telegram"],
    "Egypt":["WhatsApp","Facebook","Messenger"],
    "Nigeria":["WhatsApp","Facebook","Instagram"],
    "South Africa":["WhatsApp","Facebook","TikTok"],
    "Australia":["Messenger","iMessage / Apple Messages","Instagram","WhatsApp"],
    "Malaysia":["WhatsApp","TikTok","Instagram"],
    "Singapore":["WhatsApp","Telegram","Instagram"]
  };
  function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
  function badge(){return '<span style="display:inline-block;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:bold;background:#fff3cd;color:#8a6d00;border:1px solid #f5a623;">Coming Soon / On Demand</span>';}
  function card(c, main){
    var pol = c[4].map(function(k){return P[k];}).join(" ");
    return '<div class="logo-card" data-ww="'+c[0]+'" style="border:'+(main?"2px solid #0a7d4f":"1px solid #e0e0e0")+';border-radius:12px;padding:18px;background:'+(main?"#e8f6ef":"#fafafa")+';">'
      + '<img src="https://www.google.com/s2/favicons?domain='+c[2]+'&sz=128" alt="'+esc(c[1])+'" width="48" height="48" style="border-radius:12px;"> '
      + '<b style="font-size:17px;">'+esc(c[1])+'</b> '+badge()
      + (main?' <span style="display:inline-block;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:bold;background:#0a7d4f;color:#fff;" data-i18n="ww_main">⭐ Main in your country</span>':"")
      + '<p class="meta" style="margin:8px 0 4px;">🌍 '+esc(c[3])+'</p>'
      + '<p class="meta" style="margin:0 0 4px;">'+esc(pol)+'</p>'
      + '<p class="meta" style="margin:0 0 12px;">'+esc(c[5])+'</p>'
      + '<button type="button" onclick="window.wwInfo&&window.wwInfo()" style="width:auto;padding:11px 22px;border:none;border-radius:10px;color:white;font-weight:bold;cursor:pointer;background:#0a7d4f;">Connect '+esc(c[1])+'</button></div>';
  }
  window.wwInfo = function(){
    var t = "Coming Soon / On Demand";
    var m = "This channel opens in the connection phase. No bulk DM ever — opt-in only, warm-up first, daily cap below the platform limit.";
    if (window.say) { try{ say(m); }catch(e){} }
    var d=document.createElement("div");
    d.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;";
    d.innerHTML='<div style="background:#fff;border-radius:16px;max-width:440px;width:100%;padding:28px;text-align:center;color:#222"><div style="font-size:40px">🌍</div><h2 style="margin:10px 0">'+t+'</h2><p style="color:#555;line-height:1.6">'+m+'</p><button type="button" style="padding:12px 28px;border:none;border-radius:10px;background:#0a7d4f;color:#fff;font-weight:bold;cursor:pointer">OK</button></div>';
    d.querySelector("button").onclick=function(){d.remove();};
    d.onclick=function(e){if(e.target===d)d.remove();};
    document.body.appendChild(d);
  };
  function renderInto(el, mode){
    var saved = "";
    try{ saved = localStorage.getItem("branleash_country")||""; }catch(e){}
    var opts = Object.keys(COUNTRIES).map(function(c){
      return '<option'+(c===saved?" selected":"")+'>'+esc(c)+'</option>';
    }).join("");
    var mainNames = COUNTRIES[saved]||[];
    var sorted = CH.slice().sort(function(a,b){
      var am = mainNames.indexOf(a[1])>=0?0:1, bm = mainNames.indexOf(b[1])>=0?0:1;
      return am-bm;
    });
    if (mode==="guide"){
      el.innerHTML = '<p class="meta" data-i18n="ww_text">Every country has a main channel. Pick your country — its main channels come first. New channels open one by one, honestly labelled.</p>'
        + sorted.map(function(c){
            return '<p class="meta" style="margin:6px 0;"><b>'+esc(c[1])+'</b> ('+esc(c[3])+') — '
              + esc(c[4].map(function(k){return P[k];}).join(" ")) + ' ' + esc(c[5]) + '</p>';
          }).join("");
      return;
    }
    el.innerHTML = '<h3 data-i18n="ww_title">🌍 Worldwide Channels — Your Country, Your Channel</h3>'
      + '<p class="meta" data-i18n="ww_text">Every country has a main channel. Pick your country — its main channels come first. New channels open one by one, honestly labelled.</p>'
      + '<label class="meta" data-i18n="ww_country">Your country</label> '
      + '<select id="wwCountry" style="padding:10px;border-radius:10px;border:1px solid #ccc;font-size:15px;margin:6px 0 14px;">'
      + '<option value="">—</option>'+opts+'</select>'
      + (saved && mainNames.length ? '<p class="meta" style="margin:0 0 12px;"><b>'+esc(saved)+':</b> '+esc(mainNames.join(" · "))+'</p>' : "")
      + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;">'
      + sorted.map(function(c){return card(c, mainNames.indexOf(c[1])>=0);}).join("")
      + '</div>';
    var sel = el.querySelector("#wwCountry");
    if (sel) sel.onchange = function(){
      try{ localStorage.setItem("branleash_country", sel.value); }catch(e){}
      renderInto(el, mode);
      if (window.lmApplyLang) { try{ window.lmApplyLang(); }catch(e){} }
    };
  }
  function init(){
    document.querySelectorAll("[data-ww-panel]").forEach(function(el){ renderInto(el, el.getAttribute("data-ww-panel")); });
  }
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
