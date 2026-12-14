/* Branleash v112 — ONE connected-status source for every page.
   Root cause of the 12 Dec TikTok bug: Integrations/Command Center read the
   real connections (oauth-connect + meta-connect Edge Functions, which read
   channel_connections server-side), while Planner/Campaigns/Social Inbox/
   Reports read only the social_accounts table (manual handle rows, status
   "pending"). A channel connected in Integrations therefore showed
   "Connect" in Planner. Every page now merges BOTH through this file:
   real connection wins, manual row is upgraded, missing row is synthesised
   as connected with the real account name. Tokens never reach the browser. */
(function () {
  var CHANNELS = ["whatsapp","messenger","facebook","instagram","tiktok","youtube","email","linkedin","pinterest","x","threads","snapchat","telegram","sms"];
  function norm(ch) {
    ch = String(ch || "").toLowerCase().trim();
    if (ch === "gmail") return "email";
    if (ch === "twitter") return "x";
    return ch;
  }
  async function callFn(sb, url, key, bizId, fn) {
    try {
      var s = await sb.auth.getSession();
      if (!s.data.session || !bizId) return null;
      var res = await fetch(url + "/functions/v1/" + fn, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + s.data.session.access_token, "apikey": key },
        body: JSON.stringify({ business_id: bizId, action: "status" })
      });
      if (!res.ok) return null;
      return await res.json().catch(function () { return null; });
    } catch (e) { return null; }
  }
  /* fetch(sb, URL_, KEY_, bizId) -> { channels:{ch:{connected,name,status}}, providers:{p:true}, ok } */
  async function fetchStatus(sb, url, key, bizId) {
    var channels = {}, providers = {}, ok = false;
    function add(c) {
      if (!c || !c.channel) return;
      var ch = norm(c.channel);
      var connected = !c.status || c.status === "connected";
      channels[ch] = { connected: connected, status: c.status || "connected",
        name: c.display_name || c.display_number || c.account_name || "" };
      /* Facebook Page and Messenger share one meta-connect row ("messenger"). */
      if (ch === "messenger" && connected && !channels.facebook)
        channels.facebook = { connected: true, status: "connected", name: channels[ch].name };
      if (ch === "facebook" && connected && !channels.messenger)
        channels.messenger = { connected: true, status: "connected", name: channels[ch].name };
    }
    var jobs = [
      callFn(sb, url, key, bizId, "oauth-connect").then(function (r) {
        if (r) { ok = true; (r.connections || []).forEach(add); }
      }),
      callFn(sb, url, key, bizId, "meta-connect").then(function (r) {
        if (r) { ok = true; (r.connections || []).forEach(add); }
      }),
      callFn(sb, url, key, bizId, "ai-provider-key").then(function (r) {
        if (r) { ok = true; (r.providers || []).forEach(function (p) { if (p && p.provider) providers[p.provider] = true; }); }
      })
    ];
    await Promise.all(jobs);
    return { channels: channels, providers: providers, ok: ok };
  }
  /* Merge real connections into social_accounts rows (Planner/Campaigns/
     Social Inbox/Reports account lists). Real connected status wins over a
     manual "pending" row; a connected channel with no row gets a synthetic
     connected row (id "conn:<channel>", never deleted from the DB). */
  function mergeAccounts(accounts, channels) {
    channels = Object.assign({}, channels || {});
    if (channels.messenger && channels.messenger.connected && !channels.facebook)
      channels.facebook = { connected: true, status: "connected", name: channels.messenger.name || "" };
    if (channels.facebook && channels.facebook.connected && !channels.messenger)
      channels.messenger = { connected: true, status: "connected", name: channels.facebook.name || "" };
    var out = (accounts || []).map(function (a) {
      var copy = Object.assign({}, a);
      copy.platform = norm(copy.platform);
      var real = channels && channels[copy.platform];
      if (real && real.connected) {
        copy.status = "connected";
        if (real.name) copy.account_name = real.name;
        copy._real = true;
      }
      return copy;
    });
    CHANNELS.forEach(function (ch) {
      var real = channels && channels[ch];
      if (real && real.connected && !out.some(function (a) { return a.platform === ch; })) {
        out.push({ id: "conn:" + ch, platform: ch, account_name: real.name || "",
                   status: "connected", _real: true, _synthetic: true });
      }
    });
    return out;
  }
  window.LMConn = { CHANNELS: CHANNELS, norm: norm, fetch: fetchStatus, mergeAccounts: mergeAccounts };
})();
