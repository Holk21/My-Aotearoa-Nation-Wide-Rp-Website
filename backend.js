// Connects the site to Supabase (database, login, picture storage).
// If config.js is not filled in, the site still runs in read-only "static" mode.
(function () {
  var U = window.SUPABASE_URL, K = window.SUPABASE_KEY;
  var ok = U && K && U.indexOf("YOUR") < 0 && window.supabase;
  window.blobUrl = function (id) { return (U || "") + "/storage/v1/object/public/gallery/" + encodeURIComponent(id); };
  if (!ok) { window.claude = { use: function () { return Promise.resolve(null); } }; return; }
  var sb = supabase.createClient(U, K), sess = null, staff = false;
  var ready = sb.auth.getSession().then(function (r) {
    sess = r.data.session;
    if (!sess) return;
    // Right after a Discord login, ask the server to check the Discord staff roles.
    var sync = Promise.resolve();
    if (sess.provider_token) {
      sync = sb.functions.invoke("discord-staff-sync", { body: { providerToken: sess.provider_token } }).catch(function () {});
    }
    return sync.then(function () {
      return sb.from("staff").select("user_id").eq("user_id", sess.user.id).maybeSingle().then(function (x) { staff = !!x.data; });
    });
  });
  function chk(r) { if (r.error) throw r.error; }
  function snap(path, row) { return { id: path.split("/").pop(), exists: !!row, data: function () { return row ? row.data : undefined; } }; }
  function doc(path) {
    return {
      id: path.split("/").pop(), path: path,
      get: function () { return sb.from("docs").select("path,data").eq("path", path).maybeSingle().then(function (r) { if (r.error) throw r.error; return snap(path, r.data); }); },
      set: function (d) { return sb.from("docs").upsert({ path: path, data: d, updated_at: new Date().toISOString() }).then(chk); },
      update: function (d) { return doc(path).get().then(function (s) { return doc(path).set(Object.assign({}, s.data() || {}, d)); }); },
      delete: function () { return sb.from("docs").delete().eq("path", path).then(chk); },
      onSnapshot: function (next, err) {
        var self = this, dead = false, first = true, last;
        function push() {
          self.get().then(function (s) {
            var j = JSON.stringify(s.data() || null);
            if (!dead && (first || j !== last)) { first = false; last = j; next(s); }
          }, function (e) { if (err) err(e); });
        }
        push();
        var ch = sb.channel("d" + Math.random().toString(36).slice(2)).on("postgres_changes", { event: "*", schema: "public", table: "docs", filter: "path=eq." + path }, push).subscribe();
        var iv = setInterval(push, 20000);
        return function () { dead = true; clearInterval(iv); sb.removeChannel(ch); };
      }
    };
  }
  function col(path) {
    var n = path.split("/").length + 1, c = {
      get: function () {
        return sb.from("docs").select("path,data").like("path", path + "/%").then(function (r) {
          if (r.error) throw r.error;
          var d = (r.data || []).filter(function (x) { return x.path.split("/").length === n; }).map(function (x) { return snap(x.path, x); });
          return { docs: d, size: d.length, empty: !d.length };
        });
      },
      orderBy: function () { return c; }, limit: function () { return c; },
      doc: function (id) { return doc(path + "/" + id); }
    };
    return c;
  }
  window.notifyDiscord = function (id, msg) {
    return sb.functions.invoke("appeal-notify", { body: { discordId: id, message: msg } }).then(function (r) { if (r.error) throw r.error; return r.data; });
  };
  window.claude = {
    use: function (name) {
      return ready.then(function () {
        if (name === "db") return { doc: doc, collection: col };
        if (name === "user") {
          if (!sess) return null;
          return { id: function () { return Promise.resolve(sess.user.id); }, canEdit: function () { return Promise.resolve(staff); }, isOwner: function () { return Promise.resolve(staff); } };
        }
        if (name === "assets") {
          if (!staff) return null;
          return {
            upload: function (b) {
              var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8) + ".jpg";
              return sb.storage.from("gallery").upload(id, b, { contentType: b.type || "image/jpeg" }).then(function (r) { if (r.error) throw r.error; return { id: id, url: window.blobUrl(id) }; });
            },
            "delete": function (id) { return sb.storage.from("gallery").remove([id]); }
          };
        }
        return null;
      });
    }
  };
  // ---- Login button + modal ----
  window.addEventListener("load", function () {
    ready.then(function () {
      var bar = document.querySelector(".bar"); if (!bar) return;
      var b = document.createElement("button");
      b.className = "btn o"; b.style.cssText = "padding:7px 14px;margin:0";
      b.textContent = sess ? (staff ? "\uD83D\uDEE1\uFE0F Logout" : "\uD83D\uDC64 Logout") : "\uD83D\uDD10 Login";
      b.onclick = function () {
        if (sess) { sb.auth.signOut().then(function () { location.reload(); }); return; }
        var m = document.createElement("div");
        m.style.cssText = "position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.75);display:grid;place-items:center;padding:16px";
        m.innerHTML = '<div class="card" style="max-width:380px;width:100%"><h3>Login / Sign up</h3><p>Players: log in to submit applications and appeals online. Staff: log in to open the Staff Panel.</p><input id="lgE" type="email" placeholder="Email" autocomplete="email"><input id="lgP" type="password" placeholder="Password (6+ characters)" autocomplete="current-password"><button class="btn" id="lgI">Log in</button><button class="btn" id="lgD">\uD83C\uDFAE Login with Discord</button><button class="btn o" id="lgS">Create account</button><button class="btn o" id="lgX">Close</button><p id="lgM" class="ok"></p></div>';
        document.body.appendChild(m);
        var $$ = function (i) { return m.querySelector(i); }, msg = $$("#lgM");
        function done(r, signup) {
          if (r.error) { msg.textContent = r.error.message; return; }
          if (r.data && r.data.session) location.reload();
          else msg.textContent = signup ? "Account created. Check your email to confirm, then log in." : "Done.";
        }
        $$("#lgI").onclick = function () { sb.auth.signInWithPassword({ email: $$("#lgE").value.trim(), password: $$("#lgP").value }).then(function (r) { done(r, false); }); };
        $$("#lgD").onclick = function () {
          sb.auth.signInWithOAuth({ provider: "discord", options: { scopes: "identify guilds.members.read", redirectTo: location.origin + location.pathname } }).then(function (r) { if (r.error) msg.textContent = r.error.message; });
        };
        $$("#lgS").onclick = function () { sb.auth.signUp({ email: $$("#lgE").value.trim(), password: $$("#lgP").value }).then(function (r) { done(r, true); }); };
        $$("#lgX").onclick = function () { m.remove(); };
      };
      bar.appendChild(b);
    });
  });
})();
