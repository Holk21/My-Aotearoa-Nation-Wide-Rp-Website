// ============================================================
// AOTEAROA NATION WIDE RP — EPIC 5.0 UPGRADE
// Departments, Events, Locations, Economy, Hall of Fame,
// cinematic home, live status polish, search, Te Reo touches
// ============================================================
(function () {
  "use strict";

  // ---------- Helpers ----------
  var D = {
    police: ["👮", "NZ Police", "Keep Aotearoa safe with realistic policing and strong RP."],
    fire: ["🚒", "Fire & Emergency", "Fight fires, rescue citizens, and respond to disasters."],
    ems: ["🚑", "Ambulance / St John", "Save lives as a paramedic across the nation."]
  };

  function dept(k) { return (SITE.dp || {})[k] || {}; }
  function lines(t) { return String(t || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }
  function plines(t, min) {
    return lines(t).map(function (l) {
      return l.split("|").map(function (x) { return x.trim(); });
    }).filter(function (a) { return a[0] && a.length >= (min || 1); });
  }

  // ---------- Inject 5.0 CSS ----------
  var css = document.createElement("style");
  css.id = "epic5-css";
  css.textContent = `
/* ========== EPIC 5.0 VISUAL LAYER ========== */
:root {
  --e5-glow: color-mix(in srgb, var(--ac) 55%, transparent);
  --e5-gold: #e8c547;
  --e5-deep: #050807;
  --e5-fern: color-mix(in srgb, var(--ac) 12%, transparent);
}
body { background: var(--e5-deep); }
#bg { opacity: .85; }

/* Cinematic hero 5.0 */
.hero.epic5 {
  position: relative;
  padding: 64px 24px 48px;
  border-radius: 24px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--ac) 28%, var(--line));
  background:
    linear-gradient(160deg,
      color-mix(in srgb, var(--ac2) 90%, #000) 0%,
      color-mix(in srgb, var(--card) 92%, transparent) 55%,
      var(--card) 100%);
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--ac) 12%, transparent),
    0 30px 80px color-mix(in srgb, #000 55%, transparent),
    0 0 120px color-mix(in srgb, var(--ac) 12%, transparent);
  text-align: center;
}
.hero.epic5::before {
  content: "";
  position: absolute;
  inset: -40% -20% auto;
  height: 90%;
  background: radial-gradient(ellipse at 50% 0%, color-mix(in srgb, var(--ac) 35%, transparent), transparent 60%);
  pointer-events: none;
  animation: e5pulse 8s ease-in-out infinite alternate;
}
.hero.epic5::after {
  content: "";
  position: absolute;
  bottom: -30%;
  right: -15%;
  width: 55%;
  height: 70%;
  background: radial-gradient(circle, color-mix(in srgb, var(--wa) 22%, transparent), transparent 65%);
  pointer-events: none;
  animation: e5pulse 11s ease-in-out infinite alternate-reverse;
}
@keyframes e5pulse {
  from { opacity: .7; transform: scale(1); }
  to { opacity: 1; transform: scale(1.08); }
}
.hero.epic5 > * { position: relative; z-index: 1; }
.hero.epic5 .e5-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  background: color-mix(in srgb, var(--ac) 18%, transparent);
  border: 1px solid color-mix(in srgb, var(--ac) 40%, transparent);
  color: var(--ac);
  margin-bottom: 18px;
  box-shadow: 0 0 24px color-mix(in srgb, var(--ac) 25%, transparent);
}
.hero.epic5 h1 {
  font-size: clamp(36px, 9vw, 72px);
  font-weight: 800;
  line-height: 1.02;
  letter-spacing: 1px;
  margin: 0 0 12px;
  text-transform: uppercase;
}
.hero.epic5 h1 .grad {
  background: linear-gradient(105deg, var(--ac) 0%, #7dffc4 40%, var(--wa) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.hero.epic5 .e5-tag {
  font-size: clamp(15px, 2.4vw, 18px);
  color: var(--mu);
  max-width: 560px;
  margin: 0 auto 10px;
  line-height: 1.5;
}
.hero.epic5 .e5-reo {
  font-size: 14px;
  color: color-mix(in srgb, var(--ac) 80%, var(--mu));
  font-style: italic;
  margin-bottom: 22px;
  letter-spacing: .3px;
}
.hero.epic5 .e5-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  margin-top: 8px;
}
.hero.epic5 .btn.big {
  padding: 14px 28px;
  font-size: 16px;
  border-radius: 12px;
  box-shadow: 0 8px 28px color-mix(in srgb, var(--ac) 35%, transparent);
}
.hero.epic5 .btn.big:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 36px color-mix(in srgb, var(--ac) 45%, transparent);
}

/* Live status pill */
.e5-live {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 22px;
  padding: 10px 18px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--card) 80%, transparent);
  border: 1px solid var(--line);
  backdrop-filter: blur(12px);
  font-size: 14px;
}
.e5-live .dot {
  width: 10px; height: 10px;
  border-radius: 50%;
  background: var(--ac);
  box-shadow: 0 0 0 0 color-mix(in srgb, var(--ac) 60%, transparent);
  animation: e5dot 1.8s ease-out infinite;
}
.e5-live .dot.off { background: #666; box-shadow: none; animation: none; }
.e5-live .dot.warn { background: var(--wa); animation: e5dot 1.2s ease-out infinite; }
@keyframes e5dot {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--ac) 55%, transparent); }
  70% { box-shadow: 0 0 0 10px transparent; }
  100% { box-shadow: 0 0 0 0 transparent; }
}
.e5-live b { color: var(--ac); font-variant-numeric: tabular-nums; }

/* Feature grid 5.0 */
.e5-features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 14px;
  margin-top: 28px;
}
.e5-features .card {
  position: relative;
  padding: 20px 18px;
  transition: transform .25s, border-color .25s, box-shadow .25s;
  overflow: hidden;
}
.e5-features .card:hover {
  transform: translateY(-4px);
  border-color: color-mix(in srgb, var(--ac) 50%, var(--line));
  box-shadow: 0 16px 40px color-mix(in srgb, #000 40%, transparent), 0 0 30px color-mix(in srgb, var(--ac) 12%, transparent);
}
.e5-features .ic {
  font-size: 28px;
  display: block;
  margin-bottom: 10px;
}
.e5-features h3 { margin: 0 0 6px; font-size: 17px; }
.e5-features p { margin: 0; font-size: 13.5px; color: var(--mu); }

/* Stats strip */
.e5-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin: 28px 0 8px;
}
.e5-stats .card {
  text-align: center;
  padding: 18px 12px;
}
.e5-stats .stat {
  font-size: 28px;
  font-weight: 800;
  color: var(--ac);
  letter-spacing: -0.5px;
  text-shadow: 0 0 24px color-mix(in srgb, var(--ac) 40%, transparent);
}
.e5-stats p { margin: 4px 0 0; font-size: 12.5px; color: var(--mu); text-transform: uppercase; letter-spacing: .8px; }
@media (max-width: 700px) {
  .e5-stats { grid-template-columns: repeat(2, 1fr); }
}

/* Section headers */
.e5-sec {
  margin: 36px 0 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.e5-sec h2 { margin: 0; }
.e5-sec .line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, var(--line), transparent);
}

/* Event cards */
.e5-event {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 14px;
  align-items: start;
}
.e5-event .date {
  text-align: center;
  padding: 10px 6px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--ac) 15%, transparent);
  border: 1px solid color-mix(in srgb, var(--ac) 30%, transparent);
}
.e5-event .date b {
  display: block;
  font-size: 22px;
  color: var(--ac);
  line-height: 1;
}
.e5-event .date small {
  font-size: 11px;
  text-transform: uppercase;
  color: var(--mu);
  letter-spacing: .5px;
}

/* Location cards */
.e5-loc {
  position: relative;
  min-height: 140px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 16px;
  overflow: hidden;
}
.e5-loc::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 20%, color-mix(in srgb, var(--card) 95%, #000) 100%);
  z-index: 0;
}
.e5-loc > * { position: relative; z-index: 1; }
.e5-loc .tag { margin-bottom: 6px; }

/* Hall of Fame */
.e5-hof {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 14px;
}
.e5-hof .card {
  text-align: center;
  padding: 22px 16px;
}
.e5-hof .av {
  width: 64px; height: 64px;
  margin: 0 auto 12px;
  font-size: 22px;
}
.e5-hof .medal {
  font-size: 22px;
  margin-bottom: 6px;
}

/* Economy table */
.e5-econ table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
.e5-econ th, .e5-econ td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid var(--line);
}
.e5-econ th {
  color: var(--mu);
  font-weight: 600;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .6px;
}
.e5-econ tr:hover td { background: color-mix(in srgb, var(--ac) 6%, transparent); }

/* Search overlay */
#e5-search {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: color-mix(in srgb, #000 72%, transparent);
  backdrop-filter: blur(10px);
  display: none;
  align-items: flex-start;
  justify-content: center;
  padding: 12vh 16px 16px;
}
#e5-search.on { display: flex; }
#e5-search .box {
  width: min(560px, 100%);
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
  box-shadow: 0 24px 80px rgba(0,0,0,.5);
  overflow: hidden;
}
#e5-search input {
  width: 100%;
  border: 0;
  border-bottom: 1px solid var(--line);
  border-radius: 0;
  padding: 16px 18px;
  font-size: 17px;
  background: transparent;
  margin: 0;
}
#e5-search .res {
  max-height: 360px;
  overflow-y: auto;
}
#e5-search .res a {
  display: block;
  padding: 12px 18px;
  color: var(--tx);
  text-decoration: none;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 60%, transparent);
  transition: background .15s;
}
#e5-search .res a:hover, #e5-search .res a.hl {
  background: color-mix(in srgb, var(--ac) 12%, transparent);
}
#e5-search .res small { color: var(--mu); display: block; margin-top: 2px; }

/* CTA band */
.e5-cta {
  margin-top: 40px;
  padding: 36px 24px;
  border-radius: 20px;
  text-align: center;
  background: linear-gradient(135deg, color-mix(in srgb, var(--ac2) 80%, #000), var(--card));
  border: 1px solid color-mix(in srgb, var(--ac) 25%, var(--line));
  box-shadow: 0 0 60px color-mix(in srgb, var(--ac) 10%, transparent);
}
.e5-cta h2 { margin: 0 0 8px; font-size: 26px; }
.e5-cta p { color: var(--mu); margin: 0 0 18px; }

/* Nav polish */
nav a[href="#events"]::before,
nav a[href="#locations"]::before,
nav a[href="#economy"]::before,
nav a[href="#hall"]::before { margin-right: 2px; }

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  .hero.epic5::before, .hero.epic5::after, .e5-live .dot { animation: none; }
}
`;
  document.head.appendChild(css);

  // ---------- Department pages (preserve existing) ----------
  Object.keys(D).forEach(function (k) {
    V[k] = function () {
      var d = D[k], x = dept(k), r = plines(x.roster || "", 2), u = lines(x.rules);
      return '<p style="margin-bottom:16px">' + Object.keys(D).map(function (i) {
        return '<a class="btn' + (i == k ? '' : ' o') + '" href="#' + i + '">' + D[i][0] + ' ' + D[i][1] + '</a>';
      }).join(' ') + '</p>' +
        '<h2>' + d[0] + ' ' + d[1] + '</h2><p>' + d[2] + '</p>' +
        '<a class="btn big" href="#apply">Apply now</a>' +
        '<div class="e5-sec"><h2>Roster</h2><div class="line"></div></div>' +
        (r.length ? '<div class="grid">' + r.map(function (s) {
          return '<div class="card row">' + sav(s) + '<div><h3>' + esc(s[1]) + '</h3><span class="tag">' + esc(s[0]) + '</span><p>' + esc(s[2] || "") + '</p></div></div>';
        }).join('') + '</div>' : '<p style="color:var(--mu)">Roster coming soon — check Discord.</p>') +
        '<div class="e5-sec"><h2>Department rules</h2><div class="line"></div></div>' +
        '<div class="card">' + (u.length ? '<ol style="margin:0;padding-left:20px">' + u.map(function (l) { return '<li style="margin-bottom:6px">' + esc(l) + '</li>'; }).join('') + '</ol>' : '<p style="color:var(--mu)">Rules coming soon.</p>') + '</div>';
    };
  });

  // ---------- New Pages ----------

  // EVENTS
  V.events = function () {
    var list = plines(SITE.events || "", 2);
    var html = '<div class="e5-sec"><h2>📅 Upcoming Events</h2><div class="line"></div></div>';
    html += '<p style="color:var(--mu);margin-top:-6px;margin-bottom:18px">Community events, races, charity drives and story nights across Aotearoa.</p>';
    if (!list.length) {
      html += '<div class="card"><p style="color:var(--mu)">No events scheduled yet. Staff can add them from the Staff Panel.</p></div>';
    } else {
      html += list.map(function (e) {
        var day = e[0] || "??", mon = e[1] || "", title = e[2] || "Event", desc = e[3] || "", where = e[4] || "";
        return '<div class="card e5-event" style="margin-bottom:12px">' +
          '<div class="date"><b>' + esc(day) + '</b><small>' + esc(mon) + '</small></div>' +
          '<div><h3 style="margin:0 0 4px">' + esc(title) + '</h3>' +
          (where ? '<span class="tag">' + esc(where) + '</span> ' : '') +
          '<p style="margin:8px 0 0;color:var(--mu)">' + esc(desc) + '</p></div></div>';
      }).join('');
    }
    html += '<div class="e5-cta" style="margin-top:28px"><h2>Want to host something?</h2><p>Pitch your idea to staff in Discord — races, charity, story arcs, tournaments.</p><a class="btn" href="' + esc(CFG.discord) + '" target="_blank" rel="noopener">Open Discord</a></div>';
    return html;
  };

  // LOCATIONS
  V.locations = function () {
    var defaults = [
      ["🏙️", "Auckland Metro", "North Island", "The economic heart. Skyscrapers, ports, gangs, high-end RP and night life."],
      ["🏛️", "Wellington Capital", "North Island", "Government, embassies, political intrigue and coastal roads."],
      ["🌋", "Rotorua & Central", "North Island", "Tourism, geothermal, rural roads and adventure RP."],
      ["🌉", "Christchurch & South", "South Island", "Rebuilt city, long highways, farms and mountain routes."],
      ["🏝️", "Queenstown Lakes", "South Island", "Tourism boom, luxury, extreme sports and scenic RP."],
      ["🌲", "Far North & Rural", "Nationwide", "Small towns, fishing, farming, isolation and deep character stories."]
    ];
    var custom = plines(SITE.locations || "", 2);
    var list = custom.length ? custom.map(function (r) {
      return [r[0] || "📍", r[1] || "Location", r[2] || "", r[3] || ""];
    }) : defaults;

    var html = '<div class="e5-sec"><h2>🗺️ Explore Aotearoa</h2><div class="line"></div></div>';
    html += '<p style="color:var(--mu);margin-top:-6px;margin-bottom:18px">From the Far North to the deep South — every region has its own stories, crews and opportunities.</p>';
    html += '<div class="grid">' + list.map(function (l) {
      return '<div class="card e5-loc"><span class="tag">' + esc(l[2]) + '</span><h3 style="margin:0 0 4px">' + esc(l[0] + " " + l[1]) + '</h3><p style="margin:0;color:var(--mu);font-size:13.5px">' + esc(l[3]) + '</p></div>';
    }).join('') + '</div>';
    html += '<div class="e5-cta"><h2>Find your place</h2><p>Move to a new city, start a business, or claim turf — the nation is yours to shape.</p><a class="btn" href="#jobs">Browse Jobs</a> <a class="btn o" href="#apply">Apply to Join</a></div>';
    return html;
  };

  // ECONOMY
  V.economy = function () {
    var jobs = [
      ["NZ Police", "Government", "High", "Training required"],
      ["St John / EMS", "Government", "High", "Medical training"],
      ["Fire & Emergency", "Government", "High", "Department application"],
      ["Mechanics", "Civilian", "Medium–High", "Workshop access"],
      ["Taxi & Delivery", "Civilian", "Medium", "Open to most"],
      ["Real Estate", "Civilian", "High", "Licence + reputation"],
      ["Fishing & Farming", "Civilian", "Low–Medium", "Equipment helpful"],
      ["Legal / Lawyer", "Civilian", "High", "Strong RP expected"],
      ["Business Owner", "Civilian", "Variable", "Investment + staff approval"],
      ["Criminal / Gangs", "Illegal", "High risk / High reward", "Strict escalation rules"]
    ];
    var custom = plines(SITE.economy || "", 3);
    if (custom.length) {
      jobs = custom.map(function (r) { return [r[0], r[1] || "", r[2] || "", r[3] || ""]; });
    }

    var html = '<div class="e5-sec"><h2>💰 Economy & Careers</h2><div class="line"></div></div>';
    html += '<p style="color:var(--mu);margin-top:-6px;margin-bottom:18px">Build a life. Legal or illegal — every path has risk, reward and consequences.</p>';
    html += '<div class="card e5-econ" style="overflow-x:auto"><table><thead><tr><th>Career</th><th>Sector</th><th>Income</th><th>Notes</th></tr></thead><tbody>';
    html += jobs.map(function (j) {
      return '<tr><td><b>' + esc(j[0]) + '</b></td><td>' + esc(j[1]) + '</td><td>' + esc(j[2]) + '</td><td style="color:var(--mu)">' + esc(j[3]) + '</td></tr>';
    }).join('');
    html += '</tbody></table></div>';
    html += '<div class="grid" style="margin-top:20px">' +
      '<div class="card"><h3>🏢 Businesses</h3><p>Own a cafe, garage, club or dealership. Apply via staff once you have capital and a solid concept.</p></div>' +
      '<div class="card"><h3>⚖️ Fair Play</h3><p>No pay-to-win. Donations never unlock combat or crime advantages that break the rules.</p></div>' +
      '<div class="card"><h3>📈 Progression</h3><p>Reputation, licences and story matter more than raw money. Staff reward strong RP.</p></div>' +
      '</div>';
    html += '<div class="e5-cta"><h2>Ready to clock in?</h2><p>See full job descriptions and apply for departments.</p><a class="btn" href="#jobs">View Jobs</a> <a class="btn o" href="#police">Departments</a></div>';
    return html;
  };

  // HALL OF FAME
  V.hall = function () {
    var list = plines(SITE.hof || "", 2);
    var medals = ["🥇", "🥈", "🥉", "⭐", "🏅", "🎖️"];
    var html = '<div class="e5-sec"><h2>🏆 Hall of Fame</h2><div class="line"></div></div>';
    html += '<p style="color:var(--mu);margin-top:-6px;margin-bottom:18px">Recognising the players who raise the bar for roleplay across Aotearoa.</p>';
    if (!list.length) {
      html += '<div class="card"><p style="color:var(--mu)">The Hall is waiting for its first legends. Staff can induct players from the Staff Panel.</p></div>';
    } else {
      html += '<div class="e5-hof">' + list.map(function (h, i) {
        var name = h[0] || "Citizen", title = h[1] || "Legend", note = h[2] || "", pic = h[3] || "";
        return '<div class="card">' +
          '<div class="medal">' + medals[i % medals.length] + '</div>' +
          sav(["", name, "", pic]) +
          '<h3 style="margin:8px 0 2px">' + esc(name) + '</h3>' +
          '<span class="tag">' + esc(title) + '</span>' +
          (note ? '<p style="margin:10px 0 0;color:var(--mu);font-size:13px">' + esc(note) + '</p>' : '') +
          '</div>';
      }).join('') + '</div>';
    }
    html += '<div class="e5-cta"><h2>Make your mark</h2><p>Consistent quality RP, community spirit and memorable stories get noticed.</p><a class="btn" href="#apply">Start Your Application</a></div>';
    return html;
  };

  // SHOWCASE (keep from previous upgrade)
  var CATS = ["Police", "Fire", "EMS", "Business", "Vehicles", "Other"];
  V.showcase = function () {
    var r = plines(SITE.show || "", 2);
    var html = '<div class="e5-sec"><h2>🚘 Vehicles & Businesses</h2><div class="line"></div></div>';
    html += '<p style="color:var(--mu);margin-top:-6px;margin-bottom:18px">Community showcases — cars, companies and creations.</p>';
    if (!r.length) {
      html += '<div class="card"><p style="color:var(--mu)">Showcase coming soon. Staff can add entries from the panel.</p></div>';
    } else {
      html += CATS.map(function (c) {
        var l = r.filter(function (x) { return (x[0] || "").toLowerCase() === c.toLowerCase(); });
        if (!l.length) return '';
        return '<h3 style="margin-top:22px">' + c + '</h3><div class="grid">' + l.map(function (x) {
          return '<div class="card">' +
            (/^https:\/\//i.test(x[3] || "") ? '<img src="' + esc(x[3]) + '" alt="' + esc(x[1]) + '" loading="lazy" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;margin-bottom:10px">' : '') +
            '<h3 style="margin:0 0 4px">' + esc(x[1]) + '</h3><p style="margin:0;color:var(--mu)">' + esc(x[2] || "") + '</p></div>';
        }).join('') + '</div>';
      }).join('');
    }
    return html;
  };

  // ---------- Register pages in nav (before Staff Panel) ----------
  function insertPage(id, label) {
    var exists = PAGES.some(function (p) { return p[0] === id; });
    if (exists) return;
    var idx = PAGES.length - 1; // before last (usually panel)
    for (var i = 0; i < PAGES.length; i++) {
      if (PAGES[i][0] === "panel" || PAGES[i][0] === "apply") { idx = i; break; }
    }
    PAGES.splice(idx, 0, [id, label]);
  }

  insertPage("police", "🚨 Depts");
  insertPage("events", "📅 Events");
  insertPage("locations", "🗺️ Locations");
  insertPage("economy", "💰 Economy");
  insertPage("showcase", "🚘 Showcase");
  insertPage("hall", "🏆 Hall of Fame");

  // ---------- Epic Home override ----------
  var prevHome = V.home;
  V.home = function () {
    var live = (typeof liveState === "function" ? liveState() : null) || {};
    var stOverride = (SITE && SITE.status) || {};
    var state = (stOverride.state && stOverride.state !== "online") ? stOverride.state : (live.state || "unknown");
    var players = live.players != null ? live.players : "—";
    var max = live.max || 48;
    var note = (stOverride.state && stOverride.state !== "online" ? stOverride.note : live.note) || "";
    var isOn = state === "online";
    var isWarn = state === "restarting" || state === "maintenance";
    var statusLabel = isOn ? "Online" : isWarn ? (state === "restarting" ? "Restarting" : "Maintenance") : "Offline";
    var dotClass = isOn ? "" : isWarn ? " warn" : " off";

    var potm = SITE.potm || {};
    var membersCount = (typeof MEMBERS !== "undefined" && MEMBERS.length) ? MEMBERS.length : 6;

    var html = "";

    // Cinematic hero
    html += '<div class="hero epic5">';
    html += '<div class="e5-badge">🇳🇿 Nation Wide FiveM RP · 5.0</div>';
    html += '<h1>Welcome to <span class="grad">Aotearoa</span></h1>';
    html += '<p class="e5-tag">A serious New Zealand roleplay community. Build a life, join a crew, serve the city — or break the rules and live with the consequences.</p>';
    html += '<p class="e5-reo">Nau mai, haere mai — welcome to the land of the long white cloud.</p>';
    html += '<div class="e5-actions">';
    html += '<a class="btn big" href="' + esc(CFG.connect) + '">▶ Join Server</a>';
    html += '<a class="btn o" href="' + esc(CFG.discord) + '" target="_blank" rel="noopener">Discord</a>';
    html += '<a class="btn o" href="#apply">Apply for Whitelist</a>';
    html += '</div>';
    html += '<div class="e5-live"><span class="dot' + dotClass + '"></span>';
    html += '<span>' + statusLabel + (isOn ? ' · <b>' + players + '</b> / ' + max + ' players' : '') + (note ? ' · ' + esc(note) : '') + '</span></div>';
    html += '</div>';

    // Stats
    html += '<div class="e5-stats">';
    html += '<div class="card"><div class="stat cnt" data-n="' + (isOn ? players : 0) + '">0</div><p>Online Now</p></div>';
    html += '<div class="card"><div class="stat cnt" data-n="' + max + '">0</div><p>Max Players</p></div>';
    html += '<div class="card"><div class="stat cnt" data-n="' + membersCount + '">0</div><p>Featured Citizens</p></div>';
    html += '<div class="card"><div class="stat">24/7</div><p>Story Continues</p></div>';
    html += '</div>';

    // Player of the Month
    if (potm.n) {
      html += '<div class="card row" style="margin-top:8px">' + sav(["", potm.n, "", potm.p || ""]) +
        '<div><small style="color:var(--ac);font-weight:700;letter-spacing:.5px">🏆 PLAYER OF THE MONTH</small><h3 style="margin:2px 0">' + esc(potm.n) + '</h3><p style="margin:0;color:var(--mu)">' + esc(potm.d || "") + '</p></div></div>';
    }

    // Features
    html += '<div class="e5-sec"><h2>Why Aotearoa?</h2><div class="line"></div></div>';
    html += '<div class="e5-features">';
    var feats = [
      ["🎭", "Serious RP", "Quality over quantity. Actions have weight and stories matter.", "#rules"],
      ["🗺️", "Nation Wide", "Auckland to Queenstown — explore regions with unique flavour.", "#locations"],
      ["👮", "Emergency Services", "Police, Fire and St John with proper structure and progression.", "#police"],
      ["💰", "Living Economy", "Jobs, businesses and consequences — legal or otherwise.", "#economy"],
      ["📅", "Community Events", "Races, charity, story nights and seasonal events.", "#events"],
      ["🏆", "Hall of Fame", "Legends of the server recognised for outstanding roleplay.", "#hall"]
    ];
    html += feats.map(function (f) {
      return '<a class="card" href="' + f[3] + '" style="text-decoration:none;color:inherit"><span class="ic">' + f[0] + '</span><h3>' + f[1] + '</h3><p>' + f[2] + '</p></a>';
    }).join('');
    html += '</div>';

    // How to join
    html += '<div class="e5-sec"><h2>How to Join</h2><div class="line"></div></div>';
    html += '<div class="grid">';
    [["1", "Join Discord", "Get roles, read the rules and meet the community."],
     ["2", "Apply for Whitelist", "Submit your application — most are reviewed within 48 hours."],
     ["3", "Connect & Play", "Open FiveM, find the server, and begin your story."]
    ].map(function (x) {
      html += '<div class="card"><div class="num" style="font-size:28px;font-weight:800;color:var(--ac);margin-bottom:6px">' + x[0] + '</div><h3 style="margin:0 0 4px">' + x[1] + '</h3><p style="margin:0;color:var(--mu)">' + x[2] + '</p></div>';
    });
    html += '</div>';

    // News (if any)
    if (SITE.news && SITE.news.length) {
      html += '<div class="e5-sec"><h2>📢 Latest News</h2><div class="line"></div></div>';
      html += SITE.news.slice(0, 4).map(function (n) {
        return '<div class="card" style="margin-bottom:10px"><h3 style="margin:0 0 4px">' + esc(n.t) + '</h3><p style="margin:0;color:var(--mu)">' + esc(n.b) + '</p><small style="color:var(--mu)">' + new Date(n.at).toLocaleDateString() + '</small></div>';
      }).join('');
    }

    // Final CTA
    html += '<div class="e5-cta">';
    html += '<h2>Ready to write your story?</h2>';
    html += '<p>Kia kaha — be strong. The nation is waiting.</p>';
    html += '<a class="btn big pulse" href="' + esc(CFG.connect) + '">▶ JOIN THE SERVER</a> ';
    html += '<a class="btn o" href="#apply">Apply Now</a>';
    html += '</div>';

    return html;
  };

  // ---------- Chrome enhancements ----------
  var prevChrome = chrome;
  chrome = function (h) {
    prevChrome(h);
    // Highlight Departments parent when on police/fire/ems
    if (D[h]) {
      var n = document.querySelector('#nav a[href="#police"]');
      if (n) n.classList.add("on");
    }
    // Re-run counters on home
    if (h === "home" && typeof cnts === "function") setTimeout(cnts, 80);
  };

  // ---------- Application tracking (preserve) ----------
  if (typeof appSubmitFinal === "undefined") {
    window.appSubmitFinal = function () {
      var a = CUR === "whitelist" ? { name: "Whitelist Application", q: WL_Q } : APPS.filter(function (x) { return x.id == CUR; })[0];
      if (!a) return;
      var ans = a.q.map(function (q, i) { return { q: q, a: APPW.answers[i] || "" }; });
      var txt = "**" + a.name + "**\n" + ans.map(function (x) { return "**" + x.q + "**\n" + x.a; }).join("\n\n"), m = $("#am");
      if (!DB || !UID) { if (typeof fallbackCopy === "function") fallbackCopy(txt, m); return; }
      var ref = DB.doc("submissions/" + UID);
      ref.get().then(function (s) {
        var l = JSON.parse((s.data() || {}).list || "[]");
        l.push({ id: "s" + Date.now() + Math.random().toString(36).slice(2, 6), app: a.name, at: Date.now(), answers: JSON.stringify(ans) });
        return ref.set({ list: JSON.stringify(l) });
      }).then(function () { if (m) m.innerHTML = '<p class="ok">✅ Submitted! Check its status on the Apply page.</p>'; })
        .catch(function () { if (typeof fallbackCopy === "function") fallbackCopy(txt, m); });
    };
  }

  window.myAppStatus = function () {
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

  // ---------- Staff helpers ----------
  window.dpSave = function (k, f, v) { var a = SITE.dp || {}; a[k] = a[k] || {}; a[k][f] = v; sset("dp", a); };
  window.potmSave = function (f, v) { var p = SITE.potm || {}; p[f] = v; sset("potm", p); };
  window.potmPic = function (el) {
    var f = el.files[0];
    if (!f) return;
    if (!AS) { alert("Uploading needs a staff login."); return; }
    shrink(f).then(function (b) { return AS.upload(b); }).then(function (r) { potmSave("p", r.url); }).catch(function (e) { alert("Upload failed: " + (e.message || e)); });
  };
  window.hofSave = function (v) { sset("hof", v); };
  window.eventsSave = function (v) { sset("events", v); };
  window.locationsSave = function (v) { sset("locations", v); };
  window.economySave = function (v) { sset("economy", v); };

  // ---------- Extend Staff Panel ----------
  var prevPanel = V.panel;
  V.panel = function () {
    var h = prevPanel();
    if (!ISADM) return h;

    var p = SITE.potm || {};
    var extra = "";

    extra += '<div class="e5-sec"><h2>5.0 Content</h2><div class="line"></div></div>';

    // Player of the Month
    extra += dt('🏆 Player of the Month',
      '<input placeholder="Name" value="' + esc(p.n || "") + '" onchange="potmSave(\'n\',this.value)">' +
      '<input placeholder="Short description" value="' + esc(p.d || "") + '" onchange="potmSave(\'d\',this.value)">' +
      '<input placeholder="Picture URL or Discord ID" value="' + esc(p.p || "") + '" onchange="potmSave(\'p\',this.value)">' +
      '<input type="file" accept="image/*" onchange="potmPic(this)">'
    );

    // Events
    extra += dt('📅 Events (Day | Month | Title | Description | Location)',
      '<textarea rows="6" onchange="eventsSave(this.value)">' + esc(SITE.events || "") + '</textarea>'
    );

    // Locations
    extra += dt('🗺️ Locations (Emoji | Name | Region | Description)',
      '<textarea rows="6" onchange="locationsSave(this.value)">' + esc(SITE.locations || "") + '</textarea>'
    );

    // Economy
    extra += dt('💰 Economy rows (Career | Sector | Income | Notes)',
      '<textarea rows="6" onchange="economySave(this.value)">' + esc(SITE.economy || "") + '</textarea>'
    );

    // Hall of Fame
    extra += dt('🏆 Hall of Fame (Name | Title | Note | Picture)',
      '<textarea rows="6" onchange="hofSave(this.value)">' + esc(SITE.hof || "") + '</textarea>'
    );

    // Showcase add
    extra += dt('🚘 Add Showcase Entry',
      '<select id="shc">' + CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select>' +
      '<input id="shn" placeholder="Name">' +
      '<input id="shd" placeholder="Short description">' +
      '<input id="shf" type="file" accept="image/*">' +
      '<button class="btn" onclick="showAdd()">Add to Showcase</button>'
    );

    // Departments
    Object.keys(D).forEach(function (k) {
      extra += dt(D[k][0] + " " + D[k][1] + " page",
        '<p>Roster, one per line: Rank | Name | Note | Picture</p>' +
        '<textarea rows="5" onchange="dpSave(\'' + k + '\',\'roster\',this.value)">' + esc(dept(k).roster || "") + '</textarea>' +
        '<p>Rules, one per line</p>' +
        '<textarea rows="5" onchange="dpSave(\'' + k + '\',\'rules\',this.value)">' + esc(dept(k).rules || "") + '</textarea>'
      );
    });

    // Insert extra content before closing
    if (h.indexOf("</div>") > -1) {
      return h.replace(/<\/div>\s*$/, extra + "</div>");
    }
    return h + extra;
  };

  // Showcase add helper
  window.showAdd = function () {
    var n = ($("#shn") || {}).value;
    n = (n || "").trim();
    var f = ($("#shf") || {}).files && $("#shf").files[0];
    function clean(v) { return String(v || "").replace(/[|\n]/g, " ").trim(); }
    function save(url) {
      var row = [($("#shc") || {}).value || "Other", clean(n), clean(($("#shd") || {}).value), url].join(" | ");
      sset("show", (SITE.show ? SITE.show + "\n" : "") + row);
    }
    if (!n) { alert("Enter a name first."); return; }
    if (!f) { save(""); return; }
    if (!AS) { alert("Uploading needs a staff login."); return; }
    shrink(f).then(function (b) { return AS.upload(b); }).then(function (r) { save(r.url); }).catch(function (e) { alert("Upload failed: " + (e.message || e)); });
  };

  // ---------- Global Search (Ctrl/Cmd + K) ----------
  function buildSearchIndex() {
    var items = [];
    // Pages
    PAGES.forEach(function (p) {
      if (p[0] === "panel") return;
      items.push({ t: p[1], s: "Page", h: "#" + p[0] });
    });
    // Rules
    if (typeof RULES !== "undefined") {
      RULES.forEach(function (r) {
        items.push({ t: r[0], s: "Rule — " + (r[1] || "").slice(0, 60), h: "#rules" });
      });
    }
    // Jobs
    if (typeof JOBS !== "undefined") {
      JOBS.forEach(function (j) {
        items.push({ t: j[1], s: "Job — " + (j[2] || ""), h: "#jobs" });
      });
    }
    // FAQ if available
    try {
      if (typeof faqs === "function") {
        faqs().forEach(function (f) {
          items.push({ t: f[1] || f[0], s: "FAQ", h: "#help" });
        });
      }
    } catch (e) {}
    return items;
  }

  function openSearch() {
    var el = $("#e5-search");
    if (!el) {
      document.body.insertAdjacentHTML("beforeend",
        '<div id="e5-search" role="dialog" aria-label="Search">' +
        '<div class="box"><input id="e5-sq" placeholder="Search pages, rules, jobs… (Esc to close)" autocomplete="off">' +
        '<div class="res" id="e5-sr"></div></div></div>'
      );
      el = $("#e5-search");
      $("#e5-sq").addEventListener("input", renderSearch);
      $("#e5-sq").addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeSearch();
        if (e.key === "Enter") {
          var a = $("#e5-sr a.hl") || $("#e5-sr a");
          if (a) { location.hash = a.getAttribute("href"); closeSearch(); }
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          var links = [].slice.call(document.querySelectorAll("#e5-sr a"));
          if (!links.length) return;
          var i = links.findIndex(function (x) { return x.classList.contains("hl"); });
          if (i < 0) i = 0;
          else i = e.key === "ArrowDown" ? (i + 1) % links.length : (i - 1 + links.length) % links.length;
          links.forEach(function (x) { x.classList.remove("hl"); });
          links[i].classList.add("hl");
          links[i].scrollIntoView({ block: "nearest" });
        }
      });
      el.addEventListener("click", function (e) { if (e.target === el) closeSearch(); });
    }
    el.classList.add("on");
    var inp = $("#e5-sq");
    inp.value = "";
    renderSearch();
    setTimeout(function () { inp.focus(); }, 30);
  }

  function closeSearch() {
    var el = $("#e5-search");
    if (el) el.classList.remove("on");
  }

  function renderSearch() {
    var q = (($("#e5-sq") || {}).value || "").toLowerCase().trim();
    var items = buildSearchIndex();
    var res = q ? items.filter(function (x) {
      return (x.t + " " + x.s).toLowerCase().indexOf(q) >= 0;
    }).slice(0, 12) : items.slice(0, 8);
    var box = $("#e5-sr");
    if (!box) return;
    if (!res.length) {
      box.innerHTML = '<div style="padding:18px;color:var(--mu)">No matches.</div>';
      return;
    }
    box.innerHTML = res.map(function (x, i) {
      return '<a href="' + x.h + '" class="' + (i === 0 ? "hl" : "") + '" onclick="document.getElementById(\'e5-search\').classList.remove(\'on\')">' +
        esc(x.t) + '<small>' + esc(x.s) + '</small></a>';
    }).join('');
  }

  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    }
    if (e.key === "Escape") closeSearch();
  });

  // ---------- Title + small UI polish ----------
  document.title = "Aotearoa Nation Wide RP 5.0";
  var logo = document.querySelector(".logo");
  if (logo && logo.innerHTML.indexOf("5.0") < 0) {
    // leave logo alone if custom
  }

  // Refresh nav so new pages appear
  if (typeof go === "function") {
    setTimeout(function () {
      try { go(); } catch (e) {}
    }, 50);
  }

  console.log("%c Aotearoa Nation Wide RP 5.0 loaded ", "background:#0a2e1f;color:#2fe08f;padding:4px 8px;border-radius:4px");
})();
