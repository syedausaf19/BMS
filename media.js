/* Branleash v113 — ONE media upload control for Planner / Composer / Campaigns.
   Root cause of the 12 Dec bug: upload existed only inside the Planner
   "Media Library" tab; the Schedule-a-Post form (and Composer/Campaigns)
   offered only "Paste a URL", so a customer with a video on the laptop
   could not attach it where they actually work.
   This control: Upload from device (photo+video, drag & drop, preview,
   remove, real progress), paste-URL option kept, gallery of already
   uploaded media. Files go to Supabase Storage bucket "media" (public read
   so platforms can fetch them) and are recorded in media_library, so the
   gallery is the same everywhere. If the bucket is not created yet the
   customer sees an honest message naming the SQL to run — never a fake
   "uploaded". Tokens never reach the browser. */
(function () {
  var MAX = 50 * 1024 * 1024;
  function esc(s){ return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function isVideoUrl(u){ return /\.(mp4|mov|webm|m4v|avi|mkv)(\?|#|$)/i.test(String(u || "")); }
  function fmtSize(n){ if (!n) return ""; if (n < 1024*1024) return Math.round(n/1024) + " KB"; return (n/1024/1024).toFixed(1) + " MB"; }

  /* mount(el, {sb, url, key, getBusiness, t, value, onChange})
     getBusiness: async () => business row (with .id) or null
     onChange(url, type): type = "image" | "video" | "" */
  function mount(el, opts) {
    if (!el) return null;
    var sb = opts.sb, t = opts.t || function (k) { return k; };
    var state = { url: opts.value || "", type: isVideoUrl(opts.value) ? "video" : (opts.value ? "image" : "") };
    el.innerHTML =
      '<div class="mu-drop" tabindex="0" role="button" style="border:2px dashed var(--bms-button,#0a7d4f);border-radius:14px;padding:18px;text-align:center;cursor:pointer;background:var(--bms-bg1,#f7fbf8);">' +
        '<div style="font-size:26px;line-height:1;">⬆</div>' +
        '<b>' + esc(t("mu_upload")) + '</b>' +
        '<div class="meta">' + esc(t("mu_drop")) + '</div>' +
      '</div>' +
      '<input type="file" class="mu-file" accept="image/*,video/*" style="display:none;">' +
      '<div class="mu-prog" style="display:none;height:10px;background:var(--bms-bg1,#e8f6ef);border-radius:6px;overflow:hidden;margin-top:8px;"><div class="mu-bar" style="height:100%;width:0%;background:var(--bms-button,#0a7d4f);transition:width .2s;"></div></div>' +
      '<div class="mu-msg meta" style="margin-top:6px;"></div>' +
      '<div class="mu-prev" style="margin-top:8px;"></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">' +
        '<input class="mu-url" style="flex:1;min-width:180px;" placeholder="' + esc(t("mu_url")) + '">' +
        '<button type="button" class="mu-useurl ghost" style="width:auto;padding:10px 16px;">🔗 ' + esc(t("mu_useurl")) + '</button>' +
      '</div>' +
      '<div class="field" style="margin-top:12px;">🖼 ' + esc(t("mu_gallery")) + '</div>' +
      '<div class="mu-gallery" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;"></div>';
    var drop = el.querySelector(".mu-drop"), fileInp = el.querySelector(".mu-file"),
        prog = el.querySelector(".mu-prog"), bar = el.querySelector(".mu-bar"),
        msg = el.querySelector(".mu-msg"), prev = el.querySelector(".mu-prev"),
        urlInp = el.querySelector(".mu-url"), gal = el.querySelector(".mu-gallery");

    function say(x){ msg.textContent = x || ""; }
    function renderPrev(){
      if (!state.url){ prev.innerHTML = ""; return; }
      var media = state.type === "video"
        ? '<video src="' + esc(state.url) + '" controls playsinline style="max-width:100%;max-height:220px;border-radius:10px;"></video>'
        : '<img src="' + esc(state.url) + '" alt="" style="max-width:100%;max-height:220px;border-radius:10px;">';
      prev.innerHTML = media +
        '<div style="margin-top:6px;"><button type="button" class="mu-remove ghost" style="width:auto;padding:8px 14px;">✕ ' + esc(t("mu_remove")) + '</button></div>';
      prev.querySelector(".mu-remove").onclick = function(){ setValue("", ""); };
    }
    function setValue(url, type){
      state.url = url || ""; state.type = type || (isVideoUrl(url) ? "video" : (url ? "image" : ""));
      renderPrev();
      if (opts.onChange) opts.onChange(state.url, state.type);
    }
    async function loadGallery(){
      try {
        var biz = await opts.getBusiness(); if (!biz) return;
        var r = await sb.from("media_library").select("*").eq("business_id", biz.id).order("created_at", { ascending: false }).limit(24);
        var list = (r && r.data) || [];
        if (!list.length){ gal.innerHTML = '<span class="meta">' + esc(t("mu_none")) + '</span>'; return; }
        gal.innerHTML = list.map(function (m) {
          var thumb = m.media_type === "video"
            ? '<video src="' + esc(m.media_url) + '" muted playsinline preload="metadata" style="width:100%;height:72px;object-fit:cover;border-radius:8px;background:#000;"></video>'
            : '<img src="' + esc(m.media_url) + '" alt="" loading="lazy" style="width:100%;height:72px;object-fit:cover;border-radius:8px;">';
          return '<div class="mu-card" data-url="' + esc(m.media_url) + '" data-type="' + esc(m.media_type || "") + '" title="' + esc(m.name || "") + '" style="cursor:pointer;border:1px solid #e0e0e0;border-radius:10px;padding:6px;background:#fff;">' + thumb +
            '<div class="meta" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(m.name || "") + '</div></div>';
        }).join("");
        gal.querySelectorAll(".mu-card").forEach(function (c) {
          c.onclick = function(){ setValue(c.getAttribute("data-url"), c.getAttribute("data-type")); say(t("mu_uploaded")); };
        });
      } catch (e) { /* gallery is best-effort; upload still works */ }
    }
    async function upload(file){
      if (!file) return;
      if (!/^(image|video)\//.test(file.type || "")){ say(t("mu_badtype")); return; }
      if (file.size > MAX){ say(t("mu_toobig")); return; }
      var biz = await opts.getBusiness();
      if (!biz){ say(t("mu_fail") + "business"); return; }
      var type = file.type.indexOf("video") === 0 ? "video" : "image";
      /* instant local preview while uploading */
      try { var local = URL.createObjectURL(file);
        prev.innerHTML = (type === "video"
          ? '<video src="' + local + '" controls playsinline style="max-width:100%;max-height:220px;border-radius:10px;"></video>'
          : '<img src="' + local + '" alt="" style="max-width:100%;max-height:220px;border-radius:10px;">') +
          '<div class="meta">' + esc(file.name) + ' • ' + fmtSize(file.size) + '</div>';
      } catch (e) {}
      var safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      var path = biz.id + "/" + Date.now() + "_" + safe;
      var sess = await sb.auth.getSession();
      var token = sess && sess.data.session ? sess.data.session.access_token : "";
      prog.style.display = ""; bar.style.width = "0%"; say(t("mu_uploading") + " " + file.name);
      try {
        await new Promise(function (resolve, reject) {
          var xhr = new XMLHttpRequest();
          xhr.open("POST", opts.url + "/storage/v1/object/media/" + path.split("/").map(encodeURIComponent).join("/"));
          xhr.setRequestHeader("Authorization", "Bearer " + token);
          xhr.setRequestHeader("apikey", opts.key);
          xhr.setRequestHeader("x-upsert", "true");
          if (file.type) xhr.setRequestHeader("Content-Type", file.type);
          xhr.upload.onprogress = function (e) {
            if (e.lengthComputable) bar.style.width = Math.round(e.loaded / e.total * 100) + "%";
          };
          xhr.onload = function () {
            if (xhr.status >= 200 && xhr.status < 300) resolve();
            else reject(new Error(xhr.responseText || ("HTTP " + xhr.status)));
          };
          xhr.onerror = function () { reject(new Error("network")); };
          xhr.send(file);
        });
      } catch (err) {
        prog.style.display = "none";
        var m = String(err && err.message || err);
        if (/bucket not found|Bucket not found/i.test(m)) say(t("mu_bucket"));
        else say(t("mu_fail") + m.slice(0, 160));
        renderPrev();
        return;
      }
      bar.style.width = "100%";
      var pub = sb.storage.from("media").getPublicUrl(path);
      var publicUrl = pub && pub.data ? pub.data.publicUrl : "";
      try { await sb.from("media_library").insert([{ business_id: biz.id, name: file.name, media_url: publicUrl, media_type: type, tags: "" }]); } catch (e) {}
      if (window.BranleashFolder) { try { window.BranleashFolder.saveCopy(file, "media"); } catch (e) {} }
      setTimeout(function(){ prog.style.display = "none"; }, 600);
      say(t("mu_uploaded") + " " + file.name + " • " + fmtSize(file.size));
      setValue(publicUrl, type);
      loadGallery();
      if (opts.onUploaded) opts.onUploaded(publicUrl, type);
    }
    drop.onclick = function(){ fileInp.click(); };
    drop.onkeydown = function(e){ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInp.click(); } };
    fileInp.onchange = function(){ upload(fileInp.files && fileInp.files[0]); fileInp.value = ""; };
    ["dragover","dragenter"].forEach(function(ev){ drop.addEventListener(ev, function(e){ e.preventDefault(); drop.style.background = "#e8f5ee"; }); });
    ["dragleave","drop"].forEach(function(ev){ drop.addEventListener(ev, function(e){ e.preventDefault(); drop.style.background = "var(--bms-bg1,#f7fbf8)"; }); });
    drop.addEventListener("drop", function(e){ upload(e.dataTransfer.files && e.dataTransfer.files[0]); });
    el.querySelector(".mu-useurl").onclick = function(){
      var u = urlInp.value.trim(); if (!u) return;
      setValue(u, isVideoUrl(u) ? "video" : "image"); say(t("mu_uploaded"));
    };
    renderPrev();
    loadGallery();
    return { getValue: function(){ return state.url; }, getType: function(){ return state.type; },
             setValue: setValue, refreshGallery: loadGallery };
  }
  window.LMMedia = { mount: mount, isVideoUrl: isVideoUrl };
})();
