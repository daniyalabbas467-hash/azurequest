
/* SOVEREIGN v-passc-8 — painted world · living fronts.
   Loop 8: relief ranges + river names + dune seas + harbour rings on the
   map, true war fronts (march position, siege ring, walls), terra fog that
   breaks the unknown coastline, compact icon tools + collapsible minimap,
   speed sublabels, summary banner that never covers panel/chips, scroll
   ghosting killed (no transforms/animations in scroll containers, solid
   parchment), diplomacy avatar dedupe, War & Realm advisor with real
   costed actions. Pointer-events none overlay; slow timer; render on
   camera change. Culture law + instant taps preserved. */
(function () {
  "use strict";
  var packs = window.C3 || {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function bridge() { return window.__SOVEREIGN_BRIDGE__ || null; }
  function game() { var b = bridge(); return b && b.get ? b.get() : null; }
  function packOf(g) { return g && packs[g.packId] ? packs[g.packId] : null; }
  function capital(packId, id) {
    try { return window.y1(packId, id); } catch (e) { return ["Capital", 0, 0]; }
  }
  function terms(id) {
    return window.__SV_T ? window.__SV_T(id)
      : { court: "Court", advisor: "Chancellor", address: "Your Majesty", currency: "coin" };
  }
  function money(g, v) {
    var b = bridge(), p = packOf(g);
    if (b && b.money && p) return b.money(p, v, g.countryId);
    return Math.round(v * 1000).toLocaleString("en-US");
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hashN(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }

  /* ================= styles: compact tools, ghosting kill, banner ================= */
  var css = document.createElement("style");
  css.textContent = [
    /* --- compact icon tools + smaller minimap (map stays visible) --- */
    "#sv6-tools{gap:.32rem!important;bottom:calc(6.4rem + max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)))!important}",
    "#sv6-mini{width:104px!important;height:60px!important;border-width:1.5px!important;border-radius:10px!important}",
    "#sv6-tools .sv6-btn,#sv7-btn,#sv8-btn,#sv8-mini-toggle{width:2.25rem!important;height:2.25rem!important;min-width:2.25rem;padding:0!important;border-radius:50%!important;font-size:16px!important;line-height:1;display:inline-flex;align-items:center;justify-content:center}",
    "#sv8-btn{background:linear-gradient(180deg,#7c241a,#4d130c);color:#ffe9a3;border:1.5px solid #f6dc8a;box-shadow:0 6px 16px rgba(0,0,0,.45);cursor:pointer}",
    "#sv8-mini-toggle{background:rgba(6,48,42,.92);color:#f6dc8a;border:1.5px solid #c9a227;cursor:pointer;width:1.7rem!important;height:1.7rem!important;min-width:1.7rem;font-size:13px!important}",
    "#sv6-tools>div:not(#sv6-search){display:flex!important;flex-wrap:wrap;gap:.32rem!important;max-width:7.9rem!important}","#sv6-search{display:none}","#sv6-search[style*=block]{display:block!important}",
    "#sv6-search{width:min(72vw,16rem)!important}",
    "body.sv8-mini-off #sv6-mini{display:none!important}",
    /* --- speed: visible day-length under each speed, +30d never clipped --- */
    "div[role=group][aria-label^='Game speed']{padding-right:max(.15rem,env(safe-area-inset-right,0px));max-width:100vw;box-sizing:border-box}",
    ".speed-btn{display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;gap:0;line-height:1.05}",
    ".speed-btn[aria-label^='Play 1x']::after{content:'8s/day';font-size:7.5px;font-weight:900;opacity:.85}",
    ".speed-btn[aria-label^='Play 2x']::after{content:'4s/day';font-size:7.5px;font-weight:900;opacity:.85}",
    ".speed-btn[aria-label^='Play 4x']::after{content:'2s/day';font-size:7.5px;font-weight:900;opacity:.85}",
    "@media (orientation:portrait) and (max-width:520px){body .speed-btn{width:2.02rem!important;height:2.3rem!important;font-size:.66rem!important}div[role=group][aria-label^='Game speed']{gap:.24rem!important}}",
    /* --- summary/toast banner: low, behind panels, never over chips/title --- */
    "div[role=status]{top:auto!important;bottom:calc(7.4rem + max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)))!important;z-index:29!important;max-width:min(88vw,30rem)!important;pointer-events:none!important;transition:opacity .35s ease}",
    "div[role=status].sv8-hide{opacity:0!important;visibility:hidden!important}",
    "body:has(.game-panel) div[role=status],body:has(.pc-overlay) div[role=status]{visibility:hidden!important;opacity:0!important}",
    /* --- scroll ghosting kill: no transform/animation in scrollers, solid bg --- */
    ".game-panel,.pc-panel{animation:none!important;background:#f6e7c3!important}",
    ".game-panel:not(.\\!static){transform:translateX(-50%)!important}",
    ".panel-body,.pc-body,.sv6-card,.sv7-card{transform:none!important;-webkit-transform:none!important;animation:none!important;scroll-snap-type:none!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:#f6e7c3!important;will-change:auto!important;backface-visibility:visible!important;-webkit-backface-visibility:visible!important}",
    ".panel-body *,.pc-body *{animation:none!important;transition:none!important;text-shadow:none!important;will-change:auto!important}",
    ".panel-body .tile:active,.panel-body .p-card:active,.panel-body button:active,.pc-body button:active{transform:none!important}",
    ".game-panel .panel-head{position:sticky!important;top:0;z-index:3;background:#efe0b8!important;flex:none}",".game-panel .panel-head h2,.game-panel .panel-head p{color:#33270e!important;text-shadow:none!important}",
    ".sv6-modal .sv6-card,.sv7-card{max-height:88dvh;overflow-y:auto}",
    /* --- diplomacy: one avatar per row --- */
    ".sv6-portrait+.sv6-portrait{display:none!important}",
    /* --- advisor modal --- */
    ".sv8-modal{position:fixed;inset:0;z-index:96;display:flex;align-items:center;justify-content:center;background:rgba(3,20,28,.55);padding:.7rem}",
    ".sv8-card{max-height:90dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;width:min(96vw,35rem);background:#f6e7c3;border:2.5px solid #c9a227;border-radius:20px;padding:1rem 1.05rem;color:#33270e;box-shadow:0 22px 50px rgba(0,0,0,.6);font-family:Georgia,serif}",
    ".sv8-card h3{margin:.05rem 0 .3rem;font-size:1.28rem;font-family:Cinzel,Georgia,serif}",
    ".sv8-row{background:rgba(255,255,255,.55);border:1px solid rgba(201,162,39,.55);border-radius:13px;padding:.6rem .75rem;margin:.45rem 0}",
    ".sv8-row b{font-size:14.5px}.sv8-row small{display:block;color:#7c5f0e;font-weight:700;margin-top:.12rem;line-height:1.4}",
    ".sv8-act{float:right;background:linear-gradient(180deg,#177a68,#0a4a42);color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;padding:.42rem .8rem;font-weight:900;font-size:12.5px;cursor:pointer}",
    ".sv8-act:disabled{opacity:.45}.sv8-act.danger{background:linear-gradient(180deg,#b03a2e,#7c241a);color:#ffe9e3}",
    ".sv8-bar{height:10px;border-radius:999px;background:rgba(51,39,14,.18);overflow:hidden;margin:.35rem 0}",
    ".sv8-bar i{display:block;height:100%;background:linear-gradient(90deg,#177a68,#c9a227)}",
    ".sv8-close{float:right;background:#0a4a42;color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;width:2.2rem;height:2.2rem;font-weight:900;cursor:pointer}",
    ".sv8-note{font-size:12.5px;font-weight:700;color:#7c5f0e;line-height:1.45}"
  ].join("\n");
  document.head.appendChild(css);

  /* ================= compact tools: icon labels + collapsible minimap ================= */
  var ICONS = { "sv6-search-btn": ["🔍", "Realms — search"], "sv6-chronicle-btn": ["📜", "Chronicle"],
    "sv6-dynasty-btn": ["👑", "Dynasty"], "sv6-rivals-btn": ["🕵", "Rivals & intrigue"],
    "sv7-btn": ["⚖", "Council & Realm"] };
  function compactTools() {
    var tools = document.getElementById("sv6-tools");
    if (!tools) return false;
    Object.keys(ICONS).forEach(function (id) {
      var b = document.getElementById(id);
      if (b && !b.dataset.sv8icon) {
        b.dataset.sv8icon = "1";
        b.textContent = ICONS[id][0];
        b.title = ICONS[id][1];
        b.setAttribute("aria-label", ICONS[id][1]);
      }
    });
    if (!document.getElementById("sv8-mini-toggle")) {
      var mini = document.getElementById("sv6-mini");
      var tog = document.createElement("button");
      tog.id = "sv8-mini-toggle"; tog.type = "button";
      tog.textContent = "🗺"; tog.title = "Minimap — show / hide";
      tog.setAttribute("aria-label", "Toggle minimap");
      tog.addEventListener("click", function () {
        document.body.classList.toggle("sv8-mini-off");
      });
      if (window.innerWidth < 560) document.body.classList.add("sv8-mini-off");
      if (mini && mini.parentNode === tools) tools.insertBefore(tog, mini);
      else tools.appendChild(tog);
    }
    if (!document.getElementById("sv8-btn")) {
      var btn = document.createElement("button");
      btn.id = "sv8-btn"; btn.type = "button";
      btn.textContent = "🧭"; btn.title = "War & Realm advisor";
      btn.setAttribute("aria-label", "War and Realm advisor");
      btn.addEventListener("click", openAdvisor);
      var row = tools.querySelector(":scope > div:last-of-type");
      (row || tools).appendChild(btn);
    }
    return true;
  }

  /* ================= summary banner auto-dismiss ================= */
  var lastToast = "", toastTimer = null;
  function watchToast() {
    var el = document.querySelector("div[role=status]");
    if (!el) { lastToast = ""; return; }
    var txt = el.textContent || "";
    if (txt && txt !== lastToast) {
      lastToast = txt;
      el.classList.remove("sv8-hide");
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { el.classList.add("sv8-hide"); }, 5200);
    }
  }

  /* ================= diplomacy avatar dedupe ================= */
  function dedupeAvatars() {
    document.querySelectorAll(".game-panel button.p-card, .game-panel .panel-head").forEach(function (row) {
      var imgs = row.querySelectorAll("img.sv6-portrait");
      var bundleImg = row.querySelector("img:not(.sv6-portrait), svg");
      for (var i = bundleImg ? 0 : 1; i < imgs.length; i++) imgs[i].remove();
    });
  }

  /* ================= painted map overlay ================= */
  var RANGES = [
    ["Alps", [[6, 46], [10, 47], [14, 47], [19, 48]], 11, 45.2],
    ["Pyrenees", [[-2, 42.8], [1, 42.6], [3, 42.4]], 0.5, 41.6],
    ["Atlas", [[-8, 32], [-4, 33.5], [0, 35], [5, 36.5]], -2, 31.4],
    ["Carpathians", [[19, 49], [23, 48], [26, 46]], 23.5, 49.6],
    ["Caucasus", [[38, 43.5], [43, 42.8], [47, 41.5]], 42.5, 44.3],
    ["Taurus", [[30, 37], [35, 37.5], [40, 38.5]], 34.5, 36.2],
    ["Zagros", [[44, 37], [48, 34], [52, 31], [56, 28.5]], 50, 33.8],
    ["Hindu Kush", [[68, 36.5], [71, 36], [74, 36.5]], 71, 37.6],
    ["Himalaya", [[74, 35], [80, 31], [86, 28], [92, 28], [97, 29]], 84, 32.6],
    ["Tian Shan", [[70, 42.5], [76, 42.5], [82, 43], [88, 44]], 79, 44.4],
    ["Altai", [[88, 50], [96, 52], [104, 53]], 96, 54.4],
    ["Ethiopian Highlands", [[36, 12], [39, 9.5], [41, 7]], 37.5, 13.4],
    ["Drakensberg", [[28, -28.5], [30, -31], [28, -34]], 31.5, -31],
    ["Andes", [[-75, 8], [-73, 0], [-70, -10], [-69, -20], [-70, -30], [-72, -42]], -66, -18],
    ["Rockies", [[-125, 58], [-118, 50], [-112, 43], [-108, 36]], -104, 44],
    ["Appalachians", [[-82, 35], [-78, 39], [-74, 42]], -72, 38],
    ["Great Dividing Range", [[149, -20], [150, -27], [148, -34]], 144, -27],
    ["Urals", [[57, 52], [58, 58], [59, 64], [61, 68]], 63.5, 60]
  ];
  var RIVERS = [
    ["Danube", 29.7, 45.3, 21, 44.6], ["Nile", 31, 31.5, 32.6, 24],
    ["Euphrates", 48.5, 30.2, 42, 35.8], ["Tigris", 47.8, 31, 45.5, 34.5],
    ["Indus", 67.4, 24.2, 69.5, 29], ["Ganges", 89, 22.2, 83, 26.2],
    ["Niger", 6.2, 4.5, 1, 13.5], ["Congo", 12.5, -5.8, 20, -1],
    ["Rhine", 6, 51.9, 7.5, 49.6], ["Volga", 47.5, 46, 45, 53],
    ["Yangtze", 121.8, 31.2, 112, 30.4], ["Yellow River", 119, 37.8, 112, 35.2],
    ["Amazon", -50, -1.5, -62, -3.4], ["Mississippi", -89.2, 29.2, -90.4, 35.5],
    ["Mekong", 107, 10, 103, 17], ["Irrawaddy", 95.2, 16, 95.8, 22],
    ["Zambezi", 36.5, -18, 27, -16.8], ["Murray", 139.5, -35.5, 145, -36.2],
    ["Ob", 66.5, 66.5, 76, 60], ["Lena", 127, 72.5, 122, 62],
    ["Paraná", -58.5, -34, -55.8, -27.5], ["Mackenzie", -135, 68.5, -122, 61.5]
  ];
  var DUNES = [[8, 23, 26], [45, 24, 13], [63, 41, 15], [106, 43, 11], [133, -25, 12], [22, -25, 8], [-112, 32, 9]];
  var PORTS = [[28.97, 41.01], [12.34, 45.44], [31.24, 30.06], [35.5, 33.9], [-9.14, 38.72],
    [-0.13, 51.51], [72.8, 19.1], [80.27, 13.08], [90.4, 23.8], [103.85, 1.29], [121.5, 31.2],
    [139.7, 35.7], [18.42, -33.92], [39.28, -6.79], [-17.45, 14.72], [3.39, 6.45],
    [-58.38, -34.6], [-74.01, 40.71], [-118.24, 34.05], [55.27, 25.2], [67, 24.86], [114.17, 22.32]];
  var overlay = document.createElement("canvas");
  overlay.id = "sv8-overlay";
  overlay.style.cssText = "position:fixed;inset:0;z-index:28;pointer-events:none";
  document.body.appendChild(overlay);
  var lastCam = "", lastDraw = 0;
  function drawMap() {
    var hud = document.querySelector(".hud-bar");
    var api = window.__SV_MAP_API__;
    if (!hud || !api || !api.camera || document.querySelector(".game-panel,.pc-overlay") ||
        document.body.classList.contains("sv7-q-low")) { overlay.style.display = "none"; return; }
    var cam = api.camera();
    var now = performance.now();
    var camKey = [cam.lon.toFixed(2), cam.lat.toFixed(2), cam.z.toFixed(2), cam.w, cam.h].join("|");
    if (camKey === lastCam && now - lastDraw < 900) return;
    lastCam = camKey; lastDraw = now;
    var W = window.innerWidth, H = window.innerHeight;
    if (overlay.width !== W || overlay.height !== H) { overlay.width = W; overlay.height = H; }
    overlay.style.display = "block";
    var d = overlay.getContext("2d"); if (!d) return;
    d.clearRect(0, 0, W, H);
    var z = cam.z;
    function X(lon) { return W / 2 + (lon - cam.lon) * z; }
    function Y(lat) { return H / 2 - (lat - cam.lat) * z; }
    function on(x, y, m) { return x > 66 && x < W - 24 && y > 68 && y < H - 96; }
    var g = game(), pack = packOf(g);
    var year = pack ? pack.startYear + Math.floor(((g && g.day) || 0) / 365) : 2026;
    var terra = pack && pack.mode === "empire" && year < 1492;

    /* terra fog: soft parchment banks break the unknown coastline shape */
    if (terra && z < 7) {
      var fog = [[-102, 40, 34, 15], [-62, -18, 20, 17], [134, -25, 17, 10], [172, -42, 7, 6], [-42, 72, 12, 6]];
      fog.forEach(function (f, fi) {
        for (var i = 0; i < 9; i++) {
          var h = hashN("fog" + fi + ":" + i);
          var lon = f[0] + ((h % 100) / 100 - 0.5) * f[2] * 1.7;
          var lat = f[1] + (((h >> 7) % 100) / 100 - 0.5) * f[3] * 1.7;
          var x = X(lon), y = Y(lat), r = (5 + (h % 7)) * Math.max(1.1, z * 0.9);
          if (x < -r || x > W + r || y < -r || y > H + r) continue;
          var gr = d.createRadialGradient(x, y, 1, x, y, r);
          gr.addColorStop(0, "rgba(238,222,182,0.62)");
          gr.addColorStop(1, "rgba(238,222,182,0)");
          d.fillStyle = gr;
          d.beginPath(); d.ellipse(x, y, r, r * 0.55, (h % 40) / 40, 0, 7); d.fill();
        }
      });
    }

    /* dune seas */
    if (z > 2.6) {
      d.strokeStyle = "rgba(165,112,52,0.30)"; d.lineWidth = 1.6; d.lineCap = "round";
      DUNES.forEach(function (dn, di) {
        if (terra && dn[0] > 110 && dn[1] < -8) return;
        for (var i = 0; i < 26; i++) {
          var h = hashN("dune" + di + ":" + i);
          var lon = dn[0] + ((h % 100) / 100 - 0.5) * dn[2] * 1.6;
          var lat = dn[1] + (((h >> 7) % 100) / 100 - 0.5) * dn[2] * 0.95;
          var x = X(lon), y = Y(lat);
          if (!on(x, y)) continue;
          var w = 9 + (h % 12);
          d.beginPath(); d.arc(x, y, w, Math.PI * 1.12, Math.PI * 1.78); d.stroke();
        }
      });
    }

    /* relief ranges: shaded peaks with snow caps along the spine */
    if (z > 2.4) {
      var placed = [];
      RANGES.forEach(function (rg) {
        var pts = rg[1];
        for (var s2 = 0; s2 < pts.length - 1; s2++) {
          var a = pts[s2], b = pts[s2 + 1];
          var dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
          var steps = Math.max(2, Math.round(dist / 1.15));
          for (var q = 0; q < steps; q++) {
            var f = (q + 0.5) / steps;
            var h = hashN(rg[0] + s2 + ":" + q);
            var lon = a[0] + (b[0] - a[0]) * f + ((h % 10) - 5) * 0.06;
            var lat = a[1] + (b[1] - a[1]) * f + (((h >> 4) % 10) - 5) * 0.05;
            var x = X(lon), y = Y(lat);
            if (x < 58 || x > W - 14 || y < 62 || y > H - 88) continue;
            var ph = clamp(5 + z * 1.15, 7, 17) * (0.75 + (h % 40) / 80);
            var pw = ph * 0.72;
            d.fillStyle = "rgba(96,74,52,0.50)";
            d.beginPath(); d.moveTo(x - pw, y + ph * 0.42); d.lineTo(x, y - ph * 0.58); d.lineTo(x, y + ph * 0.42); d.closePath(); d.fill();
            d.fillStyle = "rgba(186,158,116,0.55)";
            d.beginPath(); d.moveTo(x, y - ph * 0.58); d.lineTo(x + pw, y + ph * 0.42); d.lineTo(x, y + ph * 0.42); d.closePath(); d.fill();
            d.fillStyle = "rgba(255,252,246,0.92)";
            d.beginPath(); d.moveTo(x - pw * 0.34, y - ph * 0.24); d.lineTo(x, y - ph * 0.58);
            d.lineTo(x + pw * 0.34, y - ph * 0.24); d.lineTo(x, y - ph * 0.14); d.closePath(); d.fill();
          }
        }
        if (z > 4.0) {
          var lx = X(rg[2]), ly = Y(rg[3]);
          if (on(lx, ly) && !placed.some(function (p) { return Math.abs(p[0] - lx) < 92 && Math.abs(p[1] - ly) < 20; })) {
            placed.push([lx, ly]);
            d.font = "italic 800 " + Math.round(clamp(8 + z * 0.55, 10, 13.5)) + "px Georgia,serif";
            d.textAlign = "center"; d.textBaseline = "middle";
            d.lineWidth = 3; d.strokeStyle = "rgba(255,248,226,0.9)"; d.lineJoin = "round";
            d.strokeText(rg[0], lx, ly);
            d.fillStyle = "rgba(90,64,36,0.95)"; d.fillText(rg[0], lx, ly);
          }
        }
      });
    }

    /* river names + delta fans */
    if (z > 4.2) {
      d.textAlign = "center"; d.textBaseline = "middle";
      RIVERS.forEach(function (rv) {
        if (terra && (rv[3] < -28 || (rv[3] > 110 && rv[4] < -8))) return;
        var mx = X(rv[1]), my = Y(rv[2]);
        if (on(mx, my)) {
          d.strokeStyle = "rgba(46,110,150,0.55)"; d.lineWidth = 1.5; d.lineCap = "round";
          for (var k = -2; k <= 2; k++) {
            d.beginPath(); d.moveTo(mx, my);
            d.quadraticCurveTo(mx + k * 4, my + 5, mx + k * 7, my + 10); d.stroke();
          }
        }
        var lx = X(rv[3]), ly = Y(rv[4]);
        if (!on(lx, ly)) return;
        d.font = "italic 700 " + Math.round(clamp(8 + z * 0.45, 10, 12.5)) + "px Georgia,serif";
        d.lineWidth = 3; d.strokeStyle = "rgba(240,250,255,0.92)"; d.lineJoin = "round";
        d.strokeText(rv[0], lx, ly);
        d.fillStyle = "rgba(18,84,120,0.95)"; d.fillText(rv[0], lx, ly);
      });
    }

    /* harbour rings */
    if (z > 4.4) {
      var pulse = 0.5 + 0.5 * Math.sin(Date.now() / 1400);
      PORTS.forEach(function (p) {
        if (terra && (p[0] < -28 || (p[0] > 110 && p[1] < -8))) return;
        var x = X(p[0]), y = Y(p[1]);
        if (!on(x, y)) return;
        d.strokeStyle = "rgba(10,90,130," + (0.35 + pulse * 0.3).toFixed(2) + ")";
        d.lineWidth = 1.6;
        d.beginPath(); d.arc(x, y, 8 + pulse * 3, 0, 7); d.stroke();
      });
    }

    if (!g || !pack) return;

    /* player capital glow */
    var meCap = capital(pack.id, g.countryId);
    var cx = X(meCap[1]), cy = Y(meCap[2]);
    if (on(cx, cy)) {
      var gr2 = d.createRadialGradient(cx, cy, 2, cx, cy, 30);
      gr2.addColorStop(0, "rgba(246,220,138,0.34)");
      gr2.addColorStop(1, "rgba(246,220,138,0)");
      d.fillStyle = gr2; d.beginPath(); d.arc(cx, cy, 30, 0, 7); d.fill();
    }

    /* true war fronts: march position, siege ring, walls */
    (g.wars || []).forEach(function (w) {
      var enemy = pack.countries.find(function (c) { return c.id === w.enemy; });
      if (!enemy) return;
      var tc = capital(pack.id, w.enemy);
      var x1 = cx, y1 = cy, x2 = X(tc[1]), y2 = Y(tc[2]);
      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.min(80, Math.hypot(x2 - x1, y2 - y1) * 0.16);
      d.strokeStyle = "rgba(255,240,200,0.8)"; d.lineWidth = 4.6; d.lineCap = "round";
      d.setLineDash([9, 8]); d.lineDashOffset = -(Date.now() / 1000) * 34;
      d.beginPath(); d.moveTo(x1, y1); d.quadraticCurveTo(mx, my, x2, y2); d.stroke();
      d.strokeStyle = "rgba(176,40,28,0.92)"; d.lineWidth = 2.6;
      d.beginPath(); d.moveTo(x1, y1); d.quadraticCurveTo(mx, my, x2, y2); d.stroke();
      d.setLineDash([]);
      var pr;
      if (w.phase === "march" && w.marchTotal) pr = clamp(1 - (w.marchDaysLeft || 0) / w.marchTotal, 0.04, 0.96);
      else pr = clamp(0.55 + (w.progress || 0) / 220, 0.55, 0.97);
      var fx = (1 - pr) * (1 - pr) * x1 + 2 * (1 - pr) * pr * mx + pr * pr * x2;
      var fy = (1 - pr) * (1 - pr) * y1 + 2 * (1 - pr) * pr * my + pr * pr * y2;
      if (on(fx, fy)) {
        d.fillStyle = "rgba(176,40,28,0.95)";
        d.beginPath(); d.arc(fx, fy, 10, 0, 7); d.fill();
        d.strokeStyle = "#ffe9a3"; d.lineWidth = 2; d.stroke();
        d.fillStyle = "#fff"; d.font = "900 11px Georgia,serif";
        d.textAlign = "center"; d.textBaseline = "middle";
        d.fillText("⚔", fx, fy + 0.5);
      }
      if (w.phase === "siege" || w.phase === "tactical" || (w.walls != null && w.walls < 100)) {
        var walls = clamp(w.walls == null ? 100 : w.walls, 0, 100);
        var ring = 16 + walls * 0.22;
        if (on(x2, y2)) {
          d.strokeStyle = "rgba(176,40,28,0.9)"; d.lineWidth = 2.6; d.setLineDash([6, 5]);
          d.beginPath(); d.arc(x2, y2, ring, 0, 7); d.stroke(); d.setLineDash([]);
          var label = "⚔ " + (w.targetName || enemy.name) + " · walls " + Math.round(walls) + "%";
          d.font = "900 11.5px Georgia,serif"; d.textAlign = "center"; d.textBaseline = "middle";
          var tw = d.measureText(label).width + 16;
          d.fillStyle = "rgba(60,14,8,0.88)";
          d.beginPath(); d.roundRect(x2 - tw / 2, y2 - ring - 26, tw, 19, 9); d.fill();
          d.strokeStyle = "#f6dc8a"; d.lineWidth = 1.2; d.stroke();
          d.fillStyle = "#ffe9a3"; d.fillText(label, x2, y2 - ring - 16);
        }
      }
      if ((w.enemyProgress || 0) > 4 && on(cx, cy)) {
        d.strokeStyle = "rgba(255,90,60,0.85)"; d.lineWidth = 2.4; d.setLineDash([5, 5]);
        d.beginPath(); d.arc(cx, cy, 24 + (w.enemyProgress || 0) * 0.2, 0, 7); d.stroke(); d.setLineDash([]);
      }
    });

    /* gulls over the seas */
    if (z > 2.2 && z < 9) {
      var t = Date.now() / 1000;
      d.strokeStyle = "rgba(255,255,255,0.75)"; d.lineWidth = 1.6; d.lineCap = "round";
      [[-30, 22], [18, 34], [62, 12], [-52, -14], [140, 28]].forEach(function (s3, i) {
        if (terra && s3[0] < -28) return;
        var x = X(s3[0] + ((t * 0.35 + i * 7) % 9)), y = Y(s3[1]) + Math.sin(t * 1.4 + i) * 3;
        if (!on(x, y)) return;
        var flap = Math.sin(t * 6 + i * 2) * 2.4;
        d.beginPath();
        d.moveTo(x - 7, y + flap); d.quadraticCurveTo(x - 3, y - 3, x, y);
        d.quadraticCurveTo(x + 3, y - 3, x + 7, y + flap); d.stroke();
      });
    }
  }

  /* ================= War & Realm advisor ================= */
  var modal = null;
  function closeAdvisor() { if (modal) { modal.remove(); modal = null; } }
  function distDeg(pack, a, b) {
    var ca = capital(pack.id, a), cb = capital(pack.id, b);
    return Math.hypot(ca[1] - cb[1], ca[2] - cb[2]);
  }
  function openAdvisor() {
    var g = game(), pack = packOf(g);
    if (!g || !pack) return;
    closeAdvisor();
    var me = pack.countries.find(function (c) { return c.id === g.countryId; }) || pack.countries[0];
    var empire = pack.mode === "empire";
    var t = terms(g.countryId);
    var alive = pack.countries.filter(function (c) {
      return c.id !== g.countryId && c.regions.some(function (r) { return (g.owners || {})[r.id] === c.id; });
    });
    var myRegions = Object.keys(g.owners || {}).filter(function (k) { return g.owners[k] === g.countryId; }).length;
    var treasuryScore = clamp(g.treasury / Math.max(1, me.gdp * 0.18) * 100, 0, 100);
    var health = Math.round(clamp(
      (g.approval || 50) * 0.3 + (g.stability || 60) * 0.3 + treasuryScore * 0.25 +
      clamp(g.army / Math.max(1, me.army) * 50, 0, 100) * 0.15 - (g.wars || []).length * 6, 1, 99));
    var healthWord = health >= 75 ? "Flourishing" : health >= 58 ? "Steady" : health >= 42 ? "Strained" : "In peril";
    var threats = alive.map(function (c) {
      var rel = (g.relations || {})[c.id] || 0;
      var foeArmy = (g.aiArmy && g.aiArmy[c.id]) || c.army;
      return { c: c, rel: rel, foeArmy: foeArmy, dist: distDeg(pack, g.countryId, c.id),
        danger: (foeArmy / Math.max(1, g.army)) * (rel < -30 ? 1.6 : rel < 0 ? 1.1 : 0.55) / (1 + distDeg(pack, g.countryId, c.id) / 26) };
    }).sort(function (a, b) { return b.danger - a.danger; }).slice(0, 3);
    var targets = alive.filter(function (c) { return !(g.wars || []).some(function (w) { return w.enemy === c.id; }); })
      .map(function (c) {
        var rel = (g.relations || {})[c.id] || 0;
        var foeArmy = (g.aiArmy && g.aiArmy[c.id]) || c.army;
        var ratio = g.army / Math.max(1, foeArmy);
        return { c: c, rel: rel, foeArmy: foeArmy, dist: distDeg(pack, g.countryId, c.id), ratio: ratio,
          score: ratio * 2 - distDeg(pack, g.countryId, c.id) / 22 + (rel < -20 ? 0.5 : 0) };
      }).sort(function (a, b) { return b.score - a.score; }).slice(0, 3);
    var reliefCost = me.gdp * 0.02, musterCost = me.gdp * 0.025;
    var sv8 = g.sv8 || {};
    var reliefReady = !sv8.reliefDay || g.day - sv8.reliefDay >= 45;
    var musterReady = !sv8.musterDay || g.day - sv8.musterDay >= 30;
    var warsHtml = (g.wars || []).length ? (g.wars || []).map(function (w) {
      var enemy = pack.countries.find(function (c) { return c.id === w.enemy; });
      var phase = w.phase === "march" ? "Marching — " + (w.marchDaysLeft || "?") + "d to the walls"
        : w.phase === "siege" ? "Siege — walls " + Math.round(w.walls == null ? 100 : w.walls) + "% · supply " + Math.round(w.supply || 100) + "% · morale " + Math.round(w.morale || 70) + "%"
        : "At war — progress " + Math.round(w.progress || 0) + "%";
      return '<div class="sv8-row"><button class="sv8-act" data-focus="' + esc(w.enemy) + '" type="button">View front</button>' +
        "<b>⚔ " + esc(w.targetName || (enemy && enemy.name) || w.enemy) + "</b><small>" + esc(phase) +
        " · weariness " + Math.round(w.weariness || 0) + "% · casualties " + Math.round(w.casualties || 0) + "</small></div>";
    }).join("") : '<p class="sv8-note">No wars. ' + (empire ? "The banners rest — for now." : "The armed forces stand at readiness.") + "</p>";
    modal = document.createElement("div");
    modal.className = "sv8-modal";
    modal.innerHTML = '<div class="sv8-card" role="dialog" aria-label="War and Realm advisor">' +
      '<button class="sv8-close" data-close type="button" aria-label="Close">✕</button>' +
      "<h3>🧭 War &amp; Realm</h3>" +
      '<p class="sv8-note">' + esc(t.advisor) + " reports to " + esc(t.address) + " · " + esc(me.name) +
      " · Day " + (g.day || 0) + " · " + myRegions + " regions held</p>" +
      '<div class="sv8-row"><b>Realm health ' + health + "/100 — " + healthWord + "</b>" +
      '<div class="sv8-bar"><i style="width:' + health + '%"></i></div>' +
      "<small>" + (empire ? "Legitimacy" : "Approval") + " " + Math.round(g.approval || 0) + "% · Stability " +
      Math.round(g.stability || 0) + "% · Treasury " + esc(money(g, g.treasury)) + " " + esc(t.currency) +
      " · Army " + Math.round(g.army) + "</small></div>" +
      "<h4 style='margin:.7rem 0 .2rem'>⚔ Wars</h4>" + warsHtml +
      "<h4 style='margin:.7rem 0 .2rem'>🛡 Greatest threats</h4>" +
      threats.map(function (x) {
        return '<div class="sv8-row"><button class="sv8-act" data-focus="' + esc(x.c.id) + '" type="button">View</button>' +
          "<b>" + esc(x.c.name) + "</b> — " + esc(x.c.ruler || "") + "<small>Army ~" + Math.round(x.foeArmy) +
          " vs yours " + Math.round(g.army) + " · relations " + Math.round(x.rel) + " · " +
          (x.dist < 12 ? "near neighbour" : x.dist < 26 ? "within marching reach" : "far away") + "</small></div>";
      }).join("") +
      "<h4 style='margin:.7rem 0 .2rem'>🎯 Fairest targets</h4>" +
      targets.map(function (x) {
        var verdict = x.ratio > 1.7 ? "Overwhelming — a short campaign" : x.ratio > 1.15 ? "Favoured — march with supply secured"
          : x.ratio > 0.8 ? "Even odds — allies or bombards first" : "Too strong — do not march yet";
        return '<div class="sv8-row"><button class="sv8-act" data-focus="' + esc(x.c.id) + '" type="button">View</button>' +
          "<b>" + esc(x.c.name) + "</b><small>Army ~" + Math.round(x.foeArmy) + " · relations " + Math.round(x.rel) +
          " · " + verdict + "</small></div>";
      }).join("") +
      "<h4 style='margin:.7rem 0 .2rem'>📜 Decrees (cost shown before you tap)</h4>" +
      '<div class="sv8-row"><button class="sv8-act" data-act="relief" type="button"' +
      (reliefReady && g.treasury >= reliefCost ? "" : " disabled") + ">Decree · " + esc(money(g, reliefCost)) + "</button>" +
      "<b>" + (empire ? "Grain relief for the poor" : "Cost-of-living relief") + "</b><small>+" +
      "4 " + (empire ? "legitimacy" : "approval") + ", +2 stability" +
      (reliefReady ? "" : " · again in " + (45 - (g.day - sv8.reliefDay)) + "d") + "</small></div>" +
      '<div class="sv8-row"><button class="sv8-act danger" data-act="muster" type="button"' +
      (musterReady && g.treasury >= musterCost ? "" : " disabled") + ">Muster · " + esc(money(g, musterCost)) + "</button>" +
      "<b>" + (empire ? "Call the volunteers" : "Recruitment drive") + "</b><small>Army +" +
      Math.max(3, Math.round(g.army * 0.06)) + ", −2 " + (empire ? "legitimacy" : "approval") +
      (musterReady ? "" : " · again in " + (30 - (g.day - sv8.musterDay)) + "d") + "</small></div>" +
      '<p class="sv8-note">Build v-passc-8 · painted world · living fronts · 1× = 8s/day, 2× = 4s, 4× = 2s</p>' +
      "</div>";
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.hasAttribute("data-close")) { closeAdvisor(); return; }
      var focusId = e.target.getAttribute && e.target.getAttribute("data-focus");
      if (focusId) {
        var cap = capital(pack.id, focusId);
        var api = window.__SV_MAP_API__;
        closeAdvisor();
        if (api && api.focus) {
          api.focus(cap[1], cap[2], 6.5);
          setTimeout(function () { if (api.tapCentre) api.tapCentre(); }, 700);
        }
        return;
      }
      var act = e.target.getAttribute && e.target.getAttribute("data-act");
      if (!act) return;
      var b = bridge(); if (!b || !b.apply) return;
      var out = b.apply(function (gm) {
        var p2 = packOf(gm);
        var me2 = p2.countries.find(function (c) { return c.id === gm.countryId; });
        gm.sv8 = gm.sv8 || {};
        if (act === "relief") {
          var cost = me2.gdp * 0.02;
          if (gm.treasury < cost) return "Treasury too thin for relief.";
          if (gm.sv8.reliefDay && gm.day - gm.sv8.reliefDay < 45) return "Relief was decreed recently.";
          gm.treasury -= cost; gm.sv8.reliefDay = gm.day;
          gm.approval = clamp((gm.approval || 50) + 4, 0, 100);
          gm.stability = clamp((gm.stability || 60) + 2, 0, 100);
          gm.news.unshift(empire ? "🌾 Grain relief reaches the poor quarters — the realm blesses the throne"
            : "🌾 Relief payments reach households — approval rises");
          return "Relief decreed — " + money(gm, cost) + " spent, hearts won.";
        }
        if (act === "muster") {
          var cost2 = me2.gdp * 0.025;
          if (gm.treasury < cost2) return "Treasury too thin to muster.";
          if (gm.sv8.musterDay && gm.day - gm.sv8.musterDay < 30) return "The muster rolls are still fresh.";
          var gain = Math.max(3, Math.round(gm.army * 0.06));
          gm.treasury -= cost2; gm.sv8.musterDay = gm.day;
          gm.army += gain;
          gm.approval = clamp((gm.approval || 50) - 2, 0, 100);
          gm.news.unshift(empire ? "⚔ Volunteers answer the call — " + gain + " strength joins the host"
            : "⚔ Recruitment drive succeeds — army +" + gain);
          return "Mustered +" + gain + " strength for " + money(gm, cost2) + ".";
        }
        return undefined;
      });
      closeAdvisor();
      if (out && b.toast) b.toast(out);
    });
    document.body.appendChild(modal);
  }

  /* ================= loops ================= */
  setInterval(function () {
    if (document.hidden) return;
    try { compactTools(); } catch (e) {}
    try { watchToast(); } catch (e) {}
    try { drawMap(); } catch (e) {}
  }, 180);
  setInterval(function () {
    if (document.hidden) return;
    try { dedupeAvatars(); } catch (e) {}
  }, 900);
  compactTools();

  window.__SOVEREIGN_PASSC8__ = {
    stamp: "v-passc-8",
    openAdvisor: openAdvisor,
    ranges: RANGES.length,
    rivers: RIVERS.length
  };
})();
