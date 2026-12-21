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

  var css = document.createElement("style");
  css.textContent = "@media (max-width:640px){#nav{display:flex;flex-wrap:nowrap;overflow-x:auto;width:100%;-webkit-overflow-scrolling:touch}#nav a{white-space:nowrap;padding:12px 14px}.btn{min-height:44px}input,select,textarea{font-size:16px}.grid{grid-template-columns:1fr}}";
  document.head.appendChild(css);
  go();
})();
