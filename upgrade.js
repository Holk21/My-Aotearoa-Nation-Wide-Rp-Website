// Department pages, application tracking, player of the month, phone polish.
(function () {
  var D = { police: ["👮", "NZ Police", "Keep Aotearoa safe."], fire: ["🚒", "Fire & Emergency", "Fight fires and rescue citizens."], ems: ["🚑", "Ambulance / St John", "Save lives as a paramedic."] };
  function dept(k) { return (SITE.dp || {})[k] || {}; }
  function lines(t) { return String(t || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }

  Object.keys(D).forEach(function (k) {
    V[k] = function () {
      var d = D[k], x = dept(k), r = pl(x.roster || "", 2), u = lines(x.rules);
      return '<p>' + Object.keys(D).map(function (i) { return '<a class="btn' + (i == k ? '' : ' o') + '" href="#' + i + '">' + D[i][0] + ' ' + D[i][1] + '</a>'; }).join(' ') + '</p>' +
        '<h2>' + d[0] + ' ' + d[1] + '</h2><p>' + d[2] + '</p><a class="btn big" href="#apply">Apply now</a>' +
        '<h2 style="margin-top:26px">Roster</h2>' + (r.length ? '<div class="grid">' + r.map(function (s) { return '<div class="card row">' + sav(s) + '<div><h3>' + esc(s[1]) + '</h3><span class="tag">' + esc(s[0]) + '</span><p>' + esc(s[2] || "") + '</p></div></div>'; }).join('') + '</div>' : '<p>Roster coming soon.</p>') +
        '<h2 style="margin-top:26px">Department rules</h2><div class="card">' + (u.length ? '<ol>' + u.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>' : '<p>Rules coming soon.</p>') + '</div>';
    };
  });
  PAGES.splice(Math.max(PAGES.length - 1, 0), 0, ["police", "🚨 Departments"]);

  var prevChrome = chrome;
  chrome = function (h) {
    prevChrome(h);
    if (D[h]) { var n = document.querySelector('#nav a[href="#police"]'); if (n) n.classList.add("on"); }
    var p = SITE.potm, hero = document.querySelector("#app .hero");
    if (h == "home" && p && p.n && hero) hero.insertAdjacentHTML("afterend", '<div class="card row" style="margin-top:14px">' + sav(["", p.n, "", p.p]) + '<div><small>🏆 PLAYER OF THE MONTH</small><h3>' + esc(p.n) + '</h3><p>' + esc(p.d || "") + '</p></div></div>');
  };

  // Save every application (whitelist too) under the player's account, which is where the staff list reads from.
  appSubmitFinal = function () {
    var a = CUR === "whitelist" ? { name: "Whitelist Application", q: WL_Q } : APPS.filter(function (x) { return x.id == CUR; })[0];
    if (!a) return;
    var ans = a.q.map(function (q, i) { return { q: q, a: APPW.answers[i] || "" }; });
    var txt = "**" + a.name + "**\n" + ans.map(function (x) { return "**" + x.q + "**\n" + x.a; }).join("\n\n"), m = $("#am");
    if (!DB || !UID) { fallbackCopy(txt, m); return; }
    var ref = DB.doc("submissions/" + UID);
    ref.get().then(function (s) {
      var l = JSON.parse((s.data() || {}).list || "[]");
      l.push({ id: "s" + Date.now() + Math.random().toString(36).slice(2, 6), app: a.name, at: Date.now(), answers: JSON.stringify(ans) });
      return ref.set({ list: JSON.stringify(l) });
    }).then(function () { if (m) m.innerHTML = '<p class="ok">✅ Submitted! Check its status on the Apply page.</p>'; })
      .catch(function () { fallbackCopy(txt, m); });
  };

  myAppStatus = function () {
    var el = $("#myAppStatus");
    if (!el) return;
    if (!DB || !UID) { el.innerHTML = '<p>Log in (top right) to track your applications.</p>'; return; }
    Promise.all([DB.doc("submissions/" + UID).get(), DB.collection("reviews").get()]).then(function (r) {
      var rv = {}, l = JSON.parse((r[0].data() || {}).list || "[]");
      r[1].docs.forEach(function (d) { rv[d.id] = (d.data() || {}).status; });
      el.innerHTML = l.length ? l.reverse().map(function (x) {
        var s = rv[x.id];
        return '<div class="app-status-item"><div><b>' + esc(x.app) + '</b><br><small>' + new Date(x.at).toLocaleString() + '</small></div><span class="' + (s == "accepted" ? "st-accepted" : s == "denied" ? "st-denied" : "st-pending") + '">' + (s == "accepted" ? "Accepted" : s == "denied" ? "Declined" : s == "archived" ? "Closed" : "Pending") + '</span></div>';
      }).join('') : '<p>No applications yet.</p>';
    }).catch(function () { el.innerHTML = '<p>Could not load your status.</p>'; });
  };

  window.dpSave = function (k, f, v) { var a = SITE.dp || {}; a[k] = a[k] || {}; a[k][f] = v; sset("dp", a); };
  window.potmSave = function (f, v) { var p = SITE.potm || {}; p[f] = v; sset("potm", p); };
  window.potmPic = function (el) {
    var f = el.files[0];
    if (!f) return;
    if (!AS) { alert("Uploading needs a staff login."); return; }
    shrink(f).then(function (b) { return AS.upload(b); }).then(function (r) { potmSave("p", r.url); }).catch(function (e) { alert("Upload failed: " + (e.message || e)); });
  };

  var prevPanel = V.panel;
  V.panel = function () {
    var h = prevPanel();
    if (!ISADM) return h;
    var p = SITE.potm || {};
    h += dt("🏆 Player of the Month", '<input placeholder="Name (clear to hide)" value="' + esc(p.n || "") + '" onchange="potmSave(\'n\',this.value)"><textarea rows="3" placeholder="Why they won" onchange="potmSave(\'d\',this.value)">' + esc(p.d || "") + '</textarea><input placeholder="Discord ID, emoji or image link" value="' + esc(p.p || "") + '" onchange="potmSave(\'p\',this.value)"><input type="file" accept="image/*" onchange="potmPic(this)">');
    Object.keys(D).forEach(function (k) {
      h += dt(D[k][0] + " " + D[k][1] + " page", '<p>Roster, one per line: Rank | Name | Note | Picture</p><textarea rows="6" onchange="dpSave(\'' + k + '\',\'roster\',this.value)">' + esc(dept(k).roster || "") + '</textarea><p>Rules, one per line</p><textarea rows="6" onchange="dpSave(\'' + k + '\',\'rules\',this.value)">' + esc(dept(k).rules || "") + '</textarea>');
    });
    return h;
  };

  // ---- Showcase page ----
  var CATS = ["Police", "Fire", "EMS", "Business"];
  V.showcase = function () {
    var r = pl(SITE.show || "", 2);
    return '<h2>🚘 Vehicles &amp; Businesses</h2>' + (r.length ? CATS.map(function (c) {
      var l = r.filter(function (x) { return x[0].toLowerCase() == c.toLowerCase(); });
      return l.length ? '<h3 style="margin-top:22px">' + c + '</h3><div class="grid">' + l.map(function (x) {
        return '<div class="card">' + (/^https:\/\//i.test(x[3] || "") ? '<img src="' + esc(x[3]) + '" alt="' + esc(x[1]) + '" loading="lazy" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px">' : '') + '<h3>' + esc(x[1]) + '</h3><p>' + esc(x[2] || "") + '</p></div>';
      }).join('') + '</div>' : '';
    }).join('') : '<p>Showcase coming soon.</p>');
  };
  PAGES.splice(PAGES.length - 1, 0, ["showcase", "🚘 Showcase"]);

  window.showAdd = function () {
    var n = $("#shn").value.trim(), f = $("#shf").files[0];
    function clean(v) { return v.replace(/[|\n]/g, " ").trim(); }
    function save(url) {
      var row = [$("#shc").value, clean(n), clean($("#shd").value), url].join(" | ");
      sset("show", (SITE.show ? SITE.show + "\n" : "") + row);
    }
    if (!n) { alert("Enter a name first."); return; }
    if (!f) { save(""); return; }
    if (!AS) { alert("Uploading needs a staff login."); return; }
    shrink(f).then(function (b) { return AS.upload(b); }).then(function (r) { save(r.url); }).catch(function (e) { alert("Upload failed: " + (e.message || e)); });
  };

  // ---- Christmas: on through 26 December unless staff switch it off ----
  function xmasOn() { var d = new Date(); return !SITE.xmasOff && d.getMonth() == 11 && d.getDate() <= 26; }
  // Midnight starting 25 December, New Zealand time (UTC+13).
  function countdown() {
    var ms = Date.UTC(new Date().getFullYear(), 11, 24, 11) - Date.now();
    if (ms <= 0) return "Meri Kirihimete! Merry Christmas!";
    var s = Math.floor(ms / 1000);
    return Math.floor(s / 86400) + "d " + Math.floor(s / 3600) % 24 + "h " + Math.floor(s / 60) % 60 + "m " + s % 60 + "s until Christmas";
  }
  function snow() {
    var box = $("#xsnow");
    if (!xmasOn() || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.getAttribute("data-anim") == "off") { if (box) box.remove(); return; }
    if (box) return;
    box = document.createElement("div"); box.id = "xsnow";
    for (var i = 0; i < 30; i++) {
      var f = document.createElement("i"); f.textContent = "❄";
      f.style.cssText = "left:" + Math.random() * 100 + "%;font-size:" + (8 + Math.random() * 12) + "px;animation-duration:" + (7 + Math.random() * 8) + "s;animation-delay:-" + Math.random() * 15 + "s";
      box.appendChild(f);
    }
    document.body.appendChild(box);
  }
  setInterval(function () { var el = $("#xcd"); if (el) el.textContent = countdown(); snow(); }, 1000);

  var chromeBefore = chrome;
  chrome = function (h) {
    chromeBefore(h); snow();
    if (h == "home" && xmasOn()) $("#app").insertAdjacentHTML("afterbegin", '<div class="card" style="text-align:center;margin-bottom:14px;border:2px solid #d63c3c"><h3>🎄 ' + esc(SITE.xmasText || "Christmas in Aotearoa") + ' 🎅</h3><div class="stat" id="xcd">' + countdown() + '</div></div>');
  };
  window.xmasSave = function (k, v) { sset(k, v); };

  var panelBefore = V.panel;
  V.panel = function () {
    var h = panelBefore();
    if (!ISADM) return h;
    return h + dt("🚘 Showcase", '<select id="shc">' + CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select><input id="shn" placeholder="Name"><input id="shd" placeholder="Short description"><input id="shf" type="file" accept="image/*"><button class="btn" onclick="showAdd()">Add to showcase</button><p>Edit or delete (Category | Name | Description | Image link):</p><textarea rows="6" onchange="sset(\'show\',this.value)">' + esc(SITE.show || "") + '</textarea>') +
      dt("🎄 Christmas", '<label><input type="checkbox" style="width:auto" ' + (SITE.xmasOff ? '' : 'checked') + ' onchange="xmasSave(\'xmasOff\',!this.checked)"> Show Christmas extras (until 26 December)</label><input placeholder="Holiday event banner text" value="' + esc(SITE.xmasText || "") + '" onchange="xmasSave(\'xmasText\',this.value)">');
  };

  // ---- New Year: 27 December to 2 January (NZ time is UTC+13) ----
  var nyTest = false;
  function nyOn() { var d = new Date(), m = d.getMonth(); return nyTest || (!SITE.nyOff && ((m == 11 && d.getDate() >= 27) || (m == 0 && d.getDate() <= 2))); }
  function nyTarget() { var d = new Date(), y = d.getMonth() == 0 ? d.getFullYear() - 1 : d.getFullYear(); return { at: Date.UTC(y, 11, 31, 11), year: y + 1 }; }
  function nyText() {
    var t = nyTarget(), s = Math.floor((t.at - Date.now()) / 1000);
    if (s <= 0) return "Happy New Year " + t.year + "! 🎆";
    return Math.floor(s / 86400) + "d " + Math.floor(s / 3600) % 24 + "h " + Math.floor(s / 60) % 60 + "m " + s % 60 + "s until " + t.year;
  }
  function burst() {
    if (!nyOn() || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.getAttribute("data-anim") == "off") return;
    var x = 10 + Math.random() * 80, y = 10 + Math.random() * 45, hue = Math.floor(Math.random() * 360);
    for (var i = 0; i < 24; i++) (function (i) {
      var p = document.createElement("i"), a = i / 24 * 6.283, r = 60 + Math.random() * 60;
      p.style.cssText = "position:fixed;z-index:41;pointer-events:none;width:6px;height:6px;border-radius:50%;left:" + x + "vw;top:" + y + "vh;background:hsl(" + hue + ",95%,60%)";
      document.body.appendChild(p);
      p.animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + Math.cos(a) * r + "px," + (Math.sin(a) * r + 30) + "px)", opacity: 0 }], { duration: 1200, easing: "ease-out" }).onfinish = function () { p.remove(); };
    })(i);
  }
  setInterval(function () { var el = $("#nycd"); if (el) el.textContent = nyText(); }, 1000);
  setInterval(burst, 1500);
  window.nyPreview = function () { nyTest = true; location.hash = "#home"; };

  // ---- Server map ----
  var PT = { Police: "👮", Fire: "🚒", Hospital: "🏥", Business: "🏪", Hangout: "📍" };
  function pins() { return pl(SITE.pins || "", 4); }
  function mapBox(click) {
    if (!SITE.mapImg) return '<p>Map coming soon.</p>';
    return '<div style="position:relative;max-width:900px;margin:auto"><img src="' + esc(SITE.mapImg) + '" alt="Server map" style="width:100%;display:block;border-radius:12px' + (click ? ';cursor:crosshair" onclick="pinAdd(event)' : '') + '">' +
      pins().map(function (p) { return '<button title="' + esc(p[1]) + '" onclick="pinShow(this)" data-n="' + esc(p[0] + ": " + p[1]) + '" style="position:absolute;left:' + (parseFloat(p[2]) || 0) + '%;top:' + (parseFloat(p[3]) || 0) + '%;transform:translate(-50%,-50%);background:none;border:0;font-size:24px;cursor:pointer;padding:4px">' + (PT[p[0]] || "📍") + '</button>'; }).join('') + '</div><p class="pinname ok" style="text-align:center">Tap a pin to see its name.</p>';
  }
  V.map = function () { return '<h2>🗺️ Server Map</h2>' + mapBox(false); };
  PAGES.splice(PAGES.length - 1, 0, ["map", "🗺️ Map"]);
  window.pinShow = function (b) { b.parentNode.nextElementSibling.textContent = b.getAttribute("data-n"); };
  window.pinAdd = function (e) {
    var n = $("#pinn").value.replace(/[|\n]/g, " ").trim(), r = e.target.getBoundingClientRect();
    if (!n) { alert("Type the place name first, then click the map."); return; }
    var row = [$("#pint").value, n, ((e.clientX - r.left) / r.width * 100).toFixed(1), ((e.clientY - r.top) / r.height * 100).toFixed(1)].join(" | ");
    sset("pins", (SITE.pins ? SITE.pins + "\n" : "") + row);
  };
  window.mapUp = function (el) {
    var f = el.files[0];
    if (!f) return;
    if (!AS) { alert("Uploading needs a staff login."); return; }
    shrink(f).then(function (b) { return AS.upload(b); }).then(function (r) { sset("mapImg", r.url); }).catch(function (e) { alert("Upload failed: " + (e.message || e)); });
  };

  var chromeNY = chrome;
  chrome = function (h) {
    chromeNY(h);
    if (h == "home" && nyOn()) $("#app").insertAdjacentHTML("afterbegin", '<div class="card" style="text-align:center;margin-bottom:14px;border:2px solid #e8b923"><h3>🎆 New Year in Aotearoa 🥳</h3><div class="stat" id="nycd">' + nyText() + '</div></div>');
  };

  var panelNY = V.panel;
  V.panel = function () {
    var h = panelNY();
    if (!ISADM) return h;
    return h + dt("🗺️ Server map", '<p>1. Upload a map picture.</p><input type="file" accept="image/*" onchange="mapUp(this)"><p>2. Pick a type, type a name, then click the map.</p><select id="pint">' + Object.keys(PT).map(function (k) { return '<option>' + k + '</option>'; }).join('') + '</select><input id="pinn" placeholder="Place name">' + mapBox(true) + '<p>Edit or delete pins (Type | Name | Across % | Down %):</p><textarea rows="5" onchange="sset(\'pins\',this.value)">' + esc(SITE.pins || "") + '</textarea>') +
      dt("🎆 New Year", '<label><input type="checkbox" style="width:auto" ' + (SITE.nyOff ? '' : 'checked') + ' onchange="sset(\'nyOff\',!this.checked)"> Show New Year extras (27 December to 2 January)</label><button class="btn o" onclick="nyPreview()">Preview now (only you see it)</button>');
  };

  var css = document.createElement("style");
  css.textContent = "#xsnow{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:40}#xsnow i{position:absolute;top:-20px;color:#fff;text-shadow:0 0 4px #6aa;font-style:normal;animation:xfall linear infinite}@keyframes xfall{to{transform:translateY(105vh) rotate(360deg)}}@media (max-width:640px){#nav{display:flex;flex-wrap:nowrap;overflow-x:auto;width:100%;-webkit-overflow-scrolling:touch}#nav a{white-space:nowrap;padding:12px 14px}.btn{min-height:44px}input,select,textarea{font-size:16px}.grid{grid-template-columns:1fr}}";
  document.head.appendChild(css);
  go();
})();
