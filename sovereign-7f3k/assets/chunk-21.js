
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
  function drawMap() { /* v18 one-canvas: overlay off */ return;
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
        if (z > 5.5 && z < 8.5) { /* base map owns range names at close zoom */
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

    /* river names + delta fans: v15/v13 own these; no duplicates */
    if (z > 99) {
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
    if (z > 7.5) {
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
      '<p class="sv8-note">Build v-passc-18 · 1206 · 1526 · 1800 · coalitions · save code · 1x = 8s/day</p>' +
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

/* SOVEREIGN v-passc-9 — Loop 9: 1299 Rise of Osman + 1566 Suleiman's Last
   Campaign playable (researched rosters, era-true units/research/courts),
   naval warfare (fleets, blockades, sea battles), espionage network +
   missions, plague/famine dynamic crisis chains with choices, trade-route
   toll control, great works / wonders per era, pass-and-play hotseat for
   two rulers on one device (per-ruler treasury/army snapshots swapped on
   turn pass), tutorial mission chain to first conquest, map detail loop
   (forests, deserts, lakes, straits, volcanoes, sea lanes, fleet/blockade/
   spy/crisis markers). One slow watcher; overlays pointer-events none;
   every outcome writes into the MAIN simulation via the bridge. */
(function () {
  "use strict";
  var packs = window.C3 || {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>\"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function bridge() { return window.__SOVEREIGN_BRIDGE__ || null; }
  function game() { var b = bridge(); return b && b.get ? b.get() : null; }
  function packOf(g) { return g && packs[g.packId] ? packs[g.packId] : null; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hashN(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }
  function terms(id, packId) {
    if (packId === "e1299" && id === "ottoman")
      return { court: "Bey's Council", advisor: "Ahi elder & chief scribe", address: "My Bey", currency: "akçe" };
    if (packId === "e1299" && id === "byzantium")
      return { court: "Imperial Court", advisor: "Megas Logothetes", address: "Your Imperial Majesty", currency: "hyperpyron" };
    return window.__SV_T ? window.__SV_T(id)
      : { court: "Court", advisor: "Chancellor", address: "Your Majesty", currency: "coin" };
  }
  function money(g, v) {
    var b = bridge(), p = packOf(g);
    if (b && b.money && p) return b.money(p, v, g.countryId);
    return Math.round(v * 1000).toLocaleString("en-US");
  }
  function capital(packId, id) {
    try { return window.y1(packId, id); } catch (e) { return ["Capital", 0, 0]; }
  }
  function applyMain(fn) {
    var b = bridge();
    if (b && b.get && b.get()) return b.apply(fn);
    return null;
  }
  function meOf(g) {
    var p = packOf(g); if (!p) return null;
    return p.countries.find(function (c) { return c.id === g.countryId; }) || null;
  }
  function aliveList(g) {
    var p = packOf(g); if (!p) return [];
    return p.countries.filter(function (c) {
      return c.id !== g.countryId && c.regions.some(function (r) {
        return (g.owners || {})[r.id] === c.id; });
    });
  }
  function regionsHeld(g, id) {
    return Object.keys(g.owners || {}).filter(function (k) { return g.owners[k] === id; }).length;
  }

  /* ================= new eras: 1299 + 1566 ================= */
  function byId(pack, id) { return pack.countries.find(function (c) { return c.id === id; }); }
  function drop(pack, ids) {
    pack.countries = pack.countries.filter(function (c) { return ids.indexOf(c.id) < 0; });
  }
  function rule(c, name, ruler, title, reign, hook, reputation, pop, gdp, army, mission) {
    if (!c) return c;
    if (name) c.name = name;
    c.ruler = ruler; c.title = title; c.reign = reign;
    if (hook) c.hook = hook;
    if (reputation) c.reputation = reputation;
    if (pop != null) c.pop = pop;
    if (gdp != null) c.gdp = gdp;
    if (army != null) c.army = army;
    if (mission) c.mission = mission;
    return c;
  }
  function renameRegion(c, rid, name) {
    if (!c) return;
    var r = c.regions.find(function (x) { return x.id === rid; });
    if (r) r.name = name;
  }
  function moveRegion(from, to, rid, newName) {
    if (!from || !to) return;
    var ix = from.regions.findIndex(function (x) { return x.id === rid; });
    if (ix < 0) return;
    var r = from.regions.splice(ix, 1)[0];
    if (newName) r.name = newName;
    to.regions.push(r);
  }

  if (packs.e1453 && !packs.e1299) {
    var p99 = clone(packs.e1453);
    p99.id = "e1299";
    p99.label = "1299 · Rise of Osman";
    p99.sub = "A frontier beylik at Söğüt — Osman, Andronikos II and the Mongol shadow";
    p99.startYear = 1299;
    p99.mapNote = "Stylised map of Europe & the Near East, 1299 — no cannon, no Janissaries, only horse and bow";
    p99.tradeGoods = "silk, alum, grain and Black Sea slaves";
    p99.research = [
      { id: "horsebow", name: "Composite Bows & Horse Archers", desc: "Steppe warfare perfected — shoot, wheel, shoot again.", days: 40 },
      { id: "trebuchet", name: "Trebuchets & Siege Towers", desc: "Stone-throwers and timber towers against Byzantine walls. Gunpowder is a rumour from China.", days: 50 },
      { id: "gazi", name: "Gazi Frontier Raids", desc: "Warriors of the faith flock to a victorious frontier bey.", days: 35 },
      { id: "caravanserai", name: "Caravanserais", desc: "Fortified inns on the silk roads — tolls, safety, news.", days: 45 },
      { id: "divan99", name: "Madrasa & Chancery", desc: "Jurists and scribes turn a war-band into a state.", days: 55 }];
    p99.units = {
      ottoman: [{ name: "Gazi Horse Archers", desc: "Frontier riders of the beylik." },
        { name: "Alp Warriors", desc: "Osman's companions and their retinues." },
        { name: "Trebuchet Train", desc: "Stone-throwers against town walls." }],
      european: [{ name: "Men-at-Arms", desc: "Armoured knights and retainers." },
        { name: "Crossbow Company", desc: "Genoese and local crossbowmen." },
        { name: "Trebuchet Train", desc: "Siege engines of timber and rope." }],
      eastern: [{ name: "Household Guard", desc: "The ruler's own elite — Mamluk or Mongol guard." },
        { name: "Horse Archers", desc: "Swift steppe cavalry." },
        { name: "Siege Train", desc: "Engineers, miners and mangonels." }],
      african: (p99.units && p99.units.african) || [] };
    var ot99 = byId(p99, "ottoman"), byz99 = byId(p99, "byzantium"), ilk99 = byId(p99, "aqqoyunlu");
    /* Osman holds only the Söğüt frontier; Thrace is Byzantine, central
       Anatolia answers to the Ilkhanate through the dying Seljuk sultanate. */
    moveRegion(ot99, byz99, "ot-rumelia", "Thrace & Macedonia");
    moveRegion(ot99, ilk99, "ot-anatolia-e", "Central Anatolia (Seljuk Rum, Ilkhanid vassal)");
    renameRegion(ot99, "ot-anatolia-w", "Söğüt & the Bithynian Frontier");
    rule(ot99, "Osmanlı Beyliği", "Osman I", "Bey", "1299–1323",
      "A small Turkmen beylik on Byzantium's bleeding frontier. Osman dreams bigger than Söğüt.",
      "Osman Gazi, founder of a dynasty", 0.4, 70, 20,
      { title: "Take Bursa", desc: "Break Byzantine Bithynia: seize the frontier towns, then Bursa itself.", captureRegion: "byz-constantinople", captureFrom: "byzantium" });
    ot99.difficulty = "Hard";
    rule(byz99, "Byzantine Empire", "Andronikos II Palaiologos", "Emperor", "1282–1328",
      "The empire shrinks year by year; Catalan mercenaries and Turkmen beyliks circle Anatolia.",
      "Andronikos II, pious emperor of a fading empire", 5, 620, 42,
      { title: "Save Anatolia", desc: "Drive the beyliks from Bithynia and hold the straits.", captureRegion: "ot-anatolia-w", captureFrom: "ottoman" });
    rule(byId(p99, "hungary"), "Kingdom of Hungary", "Andrew III", "King", "1290–1301",
      "The last Árpád king fights barons who would rather have a foreign crown.",
      "Andrew the Venetian, last of the Árpáds", 2, 380, 44);
    rule(byId(p99, "wallachia"), "Kingdom of Serbia", "Stefan Milutin", "King", "1282–1321",
      "Milutin builds a church for every year of his reign and pushes Serbia south into Macedonia.",
      "Stefan Uroš II Milutin, church-builder king", 1.5, 300, 40);
    rule(byId(p99, "albania"), "Tsardom of Bulgaria", "Chaka", "Tsar", "1299–1300",
      "A Mongol prince sits briefly on Bulgaria's throne; Theodore Svetoslav waits to reclaim it.",
      "Chaka, the Nogai tsar of Tarnovo", 1.8, 320, 38);
    rule(byId(p99, "mamluks"), "Mamluk Sultanate", "al-Nasir Muhammad", "Sultan", "1299–1309",
      "Restored to Cairo's throne, the young sultan faces Ghazan's Mongols in Syria.",
      "Al-Nasir Muhammad, sultan of Egypt and Syria", 7, 900, 70);
    rule(ilk99, "Ilkhanate", "Ghazan Khan", "Ilkhan", "1295–1304",
      "Ghazan converted to Islam and reformed Persia — his armies have just crushed the Mamluks at Wadi al-Khazandar.",
      "Ghazan Mahmud, reformer Ilkhan of Persia", 9, 1050, 92);
    renameRegion(ilk99, "aq-west", "Eastern Anatolia & Diyarbakır");
    renameRegion(ilk99, "aq-persia", "Persia & Tabriz");
    rule(byId(p99, "timurids"), "Chagatai Khanate", "Duwa", "Khan", "1282–1307",
      "Duwa rules Transoxiana and raids India; the Mongol khanates still shadow Asia.",
      "Duwa Khan of the Chagatai ulus", 6, 640, 74);
    renameRegion(byId(p99, "timurids"), "ti-persia", "Khorasan Marches");
    renameRegion(byId(p99, "timurids"), "ti-transox", "Transoxiana");
    rule(byId(p99, "france"), "Kingdom of France", "Philip IV", "King", "1285–1314",
      "Philip the Fair taxes the Church, fights Flanders and eyes the Templars' gold.",
      "Philip IV the Fair, iron king of France", 16, 1150, 68);
    rule(byId(p99, "england"), "Kingdom of England", "Edward I", "King", "1272–1307",
      "Hammer of the Scots, conqueror of Wales — Edward's wars empty his treasury.",
      "Edward Longshanks, lawgiver and conqueror", 5, 620, 56);
    rule(byId(p99, "moscow"), "Principality of Moscow", "Daniel of Moscow", "Prince", "1283–1303",
      "A small Rus' principality under the Golden Horde's yoke; Daniel quietly gathers land.",
      "Daniel Alexandrovich, founder of Moscow's line", 0.8, 150, 24);
    rule(byId(p99, "poland"), "Polish Duchies & Lithuania", "Władysław I Łokietek", "Duke", "c. 1299",
      "Poland is shattered into duchies; Bohemia's Wenceslaus reaches for its crown, Vytenis rules Lithuania.",
      "Łokietek the Elbow-high, unifier in waiting", 3.5, 460, 44);
    rule(byId(p99, "venice"), "Republic of Venice", "Pietro Gradenigo", "Doge", "1289–1311",
      "Venice and Genoa have just bled each other white at Curzola; trade is king again.",
      "Doge Pietro Gradenigo of the lagoon republic", 1.2, 560, 40);
    rule(byId(p99, "castile"), "Crown of Castile", "Ferdinand IV", "King", "1295–1312",
      "A boy king, a regent mother, and Nasrid Granada still holding the south.",
      "Ferdinand IV, the Summoned", 4.5, 560, 50);
    renameRegion(byId(p99, "castile"), "ca45-south", "Andalusia & the Granada Frontier");
    rule(byId(p99, "mali"), "Mali Empire", "Sakoura", "Mansa", "1285–1300",
      "A freed slave who seized Mali's throne and made the pilgrimage to Mecca — gold flows north.",
      "Mansa Sakoura, usurper and pilgrim", 5, 540, 46);
    rule(byId(p99, "songhai"), "Songhai of Gao", "Dia dynasty of Gao", "Dia", "c. 1299",
      "Gao on the Niger bend pays court to Mali's gold empire — for now.",
      "The Dia kings of Gao", 1.6, 240, 30);
    rule(byId(p99, "ethiopia"), "Ethiopian Empire", "Wedem Arad", "Emperor", "1299–1314",
      "A new Solomonic emperor takes the highland throne as Mamluk Egypt presses the Red Sea.",
      "Wedem Arad, emperor of Ethiopia", 5, 420, 48);
    drop(p99, ["kongo"]); /* Kongo is founded c.1390 — not yet born in 1299 */
    packs.e1299 = p99;
  }

  if (packs.e1520 && !packs.e1566) {
    var p66 = clone(packs.e1520);
    p66.id = "e1566";
    p66.label = "1566 · Suleiman's Last Campaign";
    p66.sub = "Szigetvár, the road to Vienna, and an empire at its zenith";
    p66.startYear = 1566;
    p66.mapNote = "Stylised map of Europe & the Near East, 1566";
    p66.tradeGoods = "spice, silk, grain and American silver";
    p66.research = [
      { id: "volley66", name: "Janissary Volley Fire", desc: "Ranked musketry behind chained cannon — Mohács perfected.", days: 45 },
      { id: "sappers66", name: "Siege Artillery & Sappers", desc: "Mines, parallels and bronze giants against star forts.", days: 50 },
      { id: "galleys66", name: "Imperial Galley Fleet", desc: "The Arsenal launches a fleet in a season; the Mediterranean is contested water.", days: 55 },
      { id: "kanun66", name: "Kanun & Tax Registers", desc: "Suleiman the Lawgiver's registers squeeze revenue from three continents.", days: 40 },
      { id: "star66", name: "Star Fortresses", desc: "Low angled bastions that swallow cannonballs.", days: 55 }];
    var ot66 = byId(p66, "ottoman"), hb66 = byId(p66, "habsburg");
    rule(ot66, "Ottoman Empire", "Suleiman I", "Sultan", "1520–1566",
      "The Magnificent, the Lawgiver, marches on Szigetvár in his seventy-second year. Vienna still waits.",
      "Suleiman the Magnificent, at the empire's zenith", 28, 2150, 112,
      { title: "Break Hungary, Threaten Vienna", desc: "Take Szigetvár and western Hungary from the Habsburgs.", captureRegion: "hu20-west", captureFrom: "hungary" });
    /* Spain is Philip II's, Austria Maximilian II's — split the Habsburgs. */
    var spainReg = hb66.regions.find(function (r) { return r.id === "hb-spain"; });
    hb66.regions = hb66.regions.filter(function (r) { return r.id !== "hb-spain"; });
    rule(hb66, "Habsburg Austria & Empire", "Maximilian II", "Emperor", "1564–1576",
      "Maximilian holds Vienna and Royal Hungary while Suleiman's host crosses the Danube.",
      "Maximilian II, Holy Roman Emperor", 9, 820, 66);
    if (spainReg) p66.countries.push({
      id: "spain", name: "Spain", flag: "♜", color: "#b03a2e",
      pop: 10, gdp: 980, army: 74, difficulty: "Normal",
      hook: "Philip II rules from Madrid; American silver pays for war in Flanders and the Mediterranean.",
      personality: "devout, bureaucratic", culture: "european",
      ruler: "Philip II", title: "King", reign: "1556–1598",
      reputation: "Philip the Prudent, king of Spain and the Indies",
      mission: { title: "Master the Mediterranean", desc: "Hold Italy, Malta's lifeline and North Africa's presidios against the Ottoman fleet." },
      regions: [spainReg] });
    rule(byId(p66, "hungary"), "Principality of Transylvania", "John Sigismund Zápolya", "Prince", "1540–1571",
      "Hungary is partitioned three ways; Transylvania survives as the Sultan's tributary prince.",
      "John Sigismund, elected king and Transylvanian prince", 2.5, 340, 40);
    renameRegion(byId(p66, "hungary"), "hu20-west", "Szigetvár & Western Hungary");
    renameRegion(byId(p66, "hungary"), "hu-belgrade", "Transylvania & the South");
    rule(byId(p66, "france"), "Kingdom of France", "Charles IX", "King", "1560–1574",
      "A boy king, Catherine de' Medici behind the throne, and Huguenot wars tearing France apart.",
      "Charles IX, king in the wars of religion", 16, 1180, 64);
    rule(byId(p66, "england"), "Kingdom of England", "Elizabeth I", "Queen", "1558–1603",
      "Elizabeth steadies a Protestant England between Spain, France and Scotland.",
      "Elizabeth, the Virgin Queen", 4.5, 640, 48);
    rule(byId(p66, "safavid"), "Safavid Persia", "Tahmasp I", "Shah", "1524–1576",
      "Tahmasp survived Suleiman's invasions by scorched earth; Amasya's peace holds — barely.",
      "Shah Tahmasp, keeper of Persia", 9, 880, 70);
    var akbar = byId(p66, "babur"), bengal = byId(p66, "lodi");
    moveRegion(bengal, akbar, "lo-delhi", "Delhi & Agra");
    renameRegion(akbar, "ba-kabul", "Kabul & the North-West");
    rule(akbar, "Mughal Empire", "Akbar", "Padishah", "1556–1605",
      "Young Akbar has thrown off his regent and is forging Hindustan into one empire.",
      "Jalaluddin Muhammad Akbar, empire-builder", 18, 1250, 84,
      { title: "Unite Hindustan", desc: "Take Bengal and the Ganges plains into the Mughal peace.", captureRegion: "lo-ganges", captureFrom: "lodi" });
    rule(bengal, "Bengal Sultanate", "Sulaiman Khan Karrani", "Sultan", "1565–1572",
      "Afghan Karrani sultans hold rich Bengal; Akbar's shadow lengthens from Agra.",
      "Sulaiman Khan Karrani of Bengal", 9, 720, 52);
    renameRegion(bengal, "lo-ganges", "Bengal & Bihar");
    rule(byId(p66, "portugal"), "Kingdom of Portugal", "Sebastian I", "King", "1557–1578",
      "A child king, a cardinal regent, and a seaborne empire from Brazil to Malacca.",
      "Sebastian, the Desired", 2, 520, 44);
    rule(byId(p66, "moscow"), "Tsardom of Russia", "Ivan IV", "Tsar", "1547–1584",
      "Ivan the Terrible has crushed Kazan and Astrakhan; now Livonia and the oprichnina.",
      "Ivan IV, first Tsar of all Rus'", 9, 700, 72);
    rule(byId(p66, "papal"), "Papal States", "Pius V", "Pope", "1566–1572",
      "The austere Dominican pope dreams of a Holy League against the Turk.",
      "Pius V, reformer pope of Trent", 1.5, 420, 30);
    rule(byId(p66, "poland"), "Poland–Lithuania", "Sigismund II Augustus", "King", "1548–1572",
      "The last Jagiellonian king; union with Lithuania and war in Livonia fill his reign.",
      "Sigismund II Augustus, last of his line", 8, 760, 58);
    rule(byId(p66, "rhodes"), "Knights of Malta", "Jean Parisot de Valette", "Grand Master", "1557–1568",
      "One year after the Great Siege, Valette builds a new fortress-city on Malta: Valletta.",
      "Valette, shield of Christendom", 0.4, 200, 26);
    renameRegion(byId(p66, "rhodes"), "rh-main", "Malta");
    rule(byId(p66, "venice"), "Republic of Venice", "Girolamo Priuli", "Doge", "1559–1567",
      "Venice guards Cyprus and the Adriatic while Ottoman sails grow bolder.",
      "Doge Girolamo Priuli of Venice", 2, 700, 46);
    rule(byId(p66, "mali"), "Mali Empire", "Mahmud IV", "Mansa", "1559–1570",
      "Mali endures in the west while Songhai commands the Niger Bend.",
      "Mansa Mahmud IV of a shrinking Mali", 3.5, 340, 36);
    rule(byId(p66, "songhai"), "Songhai Empire", "Askia Daoud", "Askia", "1549–1582",
      "Askia Daoud rules the greatest empire of the Sudan, from Gao to Timbuktu.",
      "Askia Daoud, consolidator of Songhai", 5, 680, 62);
    rule(byId(p66, "ethiopia"), "Ethiopian Empire", "Sarsa Dengel", "Emperor", "1563–1597",
      "The young emperor fights Adal, the Ottomans on the coast, and rebels within.",
      "Sarsa Dengel, emperor of Ethiopia", 6.5, 500, 56);
    rule(byId(p66, "kongo"), "Kingdom of Kongo", "Bernardo I", "Mani Kongo", "1561–1566",
      "Christian Kongo trades with Portugal and watches the Jaga threaten its borders.",
      "Mani Kongo Bernardo I", 2.5, 330, 42);
    packs.e1566 = p66;
  }
  if (window.ol) {
    window.ol["e1299:ottoman"] = ["Söğüt", 30.18, 40.02];
    window.ol["e1299:byzantium"] = ["Constantinople", 28.97, 41.01];
    window.ol["e1566:ottoman"] = ["Constantinople", 28.97, 41.01];
    window.ol["e1566:spain"] = ["Madrid", -3.7, 40.42];
    window.ol["e1566:rhodes"] = ["Malta", 14.51, 35.9];
    if (!window.ol.spain) window.ol.spain = ["Madrid", -3.7, 40.42];
  }
  if (window.ul && !window.ul.spain) window.ul.spain = "Catholicism";


  /* ================= state ================= */
  function ensureSv9(g) {
    if (!g.sv9) g.sv9 = {
      fleet: 0, blockade: null, spies: {}, missions: [], spyLog: [],
      crisis: null, lastCrisisDay: -400, crisisCount: 0,
      tolls: {}, wonders: [], wonderProject: null,
      hotseat: null, tutorial: { step: 0, rewarded: [] },
      lastTickDay: g.day || 0, timelineSeen: [], log: []
    };
    return g.sv9;
  }
  function log9(g, msg) {
    var s = ensureSv9(g);
    s.log.unshift("Day " + (g.day || 0) + " · " + msg);
    s.log = s.log.slice(0, 14);
    if (g.news) g.news.unshift(msg);
  }

  /* ================= catalogues ================= */
  var ROUTES = {
    empire: [
      { id: "silk", name: "Silk Road (Tabriz–Bursa)", lon: 40, lat: 39.5, sea: false },
      { id: "spice", name: "Spice Route (Alexandria–Venice)", lon: 24, lat: 34.5, sea: true },
      { id: "danube", name: "Danube Trade", lon: 21, lat: 44.8, sea: false },
      { id: "med", name: "Mediterranean Lanes", lon: 15, lat: 37.5, sea: true },
      { id: "sahara", name: "Trans-Saharan Gold Road", lon: -2, lat: 22, sea: false },
      { id: "indian", name: "Indian Ocean Monsoon", lon: 62, lat: 12, sea: true },
      { id: "baltic", name: "Baltic Amber & Grain", lon: 19, lat: 56, sea: true },
      { id: "blacksea", name: "Black Sea Grain Lanes", lon: 35, lat: 43.5, sea: true }
    ],
    modern: [
      { id: "suez", name: "Suez Canal", lon: 32.5, lat: 30.4, sea: true },
      { id: "malacca", name: "Strait of Malacca", lon: 101, lat: 3.5, sea: true },
      { id: "panama", name: "Panama Canal", lon: -79.7, lat: 9.1, sea: true },
      { id: "rotterdam", name: "Rotterdam–Rhine", lon: 4.5, lat: 51.9, sea: true },
      { id: "hormuz", name: "Strait of Hormuz", lon: 56.3, lat: 26.6, sea: true },
      { id: "gibraltar", name: "Strait of Gibraltar", lon: -5.4, lat: 36, sea: true },
      { id: "bosporus", name: "Bosporus & Dardanelles", lon: 29, lat: 41.2, sea: true },
      { id: "silk2", name: "Eurasian Rail Corridor", lon: 60, lat: 47, sea: false }
    ]
  };
  function routesOf(g) { return g.packId === "modern" ? ROUTES.modern : ROUTES.empire; }
  function routeControl(g, route) {
    var p = packOf(g); if (!p) return 0;
    var cap = capital(p.id, g.countryId);
    var dist = Math.hypot(cap[1] - route.lon, cap[2] - route.lat);
    var s = ensureSv9(g);
    var base = clamp(115 - dist * 2.6, 4, 92);
    base += regionsHeld(g, g.countryId) * 2.2;
    if (route.sea) base += clamp(s.fleet * 0.55, 0, 26);
    if (s.blockade) base += 4;
    return Math.round(clamp(base, 2, 100));
  }

  var WONDERS = {
    e1299: [
      { id: "w-sogut", name: "Söğüt Caravanserai & Market", desc: "Stone inn and bazaar where the silk road meets the frontier.", cost: 0.10, days: 120, fx: { inc: 0.004, approval: 0.25 } },
      { id: "w-madrasa99", name: "Frontier Madrasa", desc: "Jurists and dervishes give the beylik law and legitimacy.", cost: 0.08, days: 100, fx: { stability: 0.35, approval: 0.2 } },
      { id: "w-fort99", name: "Bithynian Border Forts", desc: "A chain of watchtowers facing Byzantine Nicaea.", cost: 0.12, days: 150, fx: { army: 0.35, stability: 0.2 } },
      { id: "w-tomb99", name: "Tomb of Ertuğrul", desc: "A shrine to the dynasty's father; gazi flock to the banner.", cost: 0.07, days: 90, fx: { approval: 0.45 } }
    ],
    e1566: [
      { id: "w-selimiye", name: "Selimiye Mosque, Edirne", desc: "Mimar Sinan's masterpiece — 'my journeyman work' made perfect.", cost: 0.16, days: 300, fx: { approval: 0.5, stability: 0.3 } },
      { id: "w-arsenal66", name: "Imperial Arsenal Expansion", desc: "Slipways that can launch a fleet in a single season.", cost: 0.14, days: 240, fx: { inc: 0.003, army: 0.3 } },
      { id: "w-aqueduct66", name: "Kırkçeşme Aqueducts", desc: "Sinan brings water to a thirsty capital of half a million.", cost: 0.12, days: 220, fx: { approval: 0.4, stability: 0.25 } },
      { id: "w-bridge66", name: "Mostar Bridge", desc: "A single stone arch over the Neretva, wonder of the Balkans.", cost: 0.09, days: 180, fx: { inc: 0.004, approval: 0.25 } }
    ],
    empire: [
      { id: "w-grandmosque", name: "Grand Imperial Mosque", desc: "Domes and minarets proclaim the dynasty to heaven.", cost: 0.15, days: 280, fx: { approval: 0.5, stability: 0.3 } },
      { id: "w-palace", name: "Palace & Divan Complex", desc: "A seat of government worthy of an empire.", cost: 0.13, days: 240, fx: { stability: 0.45, inc: 0.002 } },
      { id: "w-arsenal", name: "Great Arsenal & Shipyards", desc: "War galleys by the hundred, masts like a forest.", cost: 0.12, days: 220, fx: { army: 0.3, inc: 0.003 } },
      { id: "w-aqueduct", name: "Aqueducts & Baths", desc: "Clean water, public baths, a healthier capital.", cost: 0.10, days: 200, fx: { approval: 0.4 } },
      { id: "w-library", name: "Imperial Library & Madrasa", desc: "Astronomers, jurists and poets at court.", cost: 0.09, days: 180, fx: { stability: 0.3, approval: 0.25 } }
    ],
    modern: [
      { id: "w-dam", name: "Mega Dam & Power Grid", desc: "Cheap energy for a generation.", cost: 0.16, days: 320, fx: { inc: 0.006, approval: 0.3 } },
      { id: "w-port", name: "Deep-Water Super Port", desc: "Cranes on the horizon, trade on the ledger.", cost: 0.14, days: 280, fx: { inc: 0.007 } },
      { id: "w-rail", name: "High-Speed Rail Spine", desc: "The country shrinks; markets grow.", cost: 0.13, days: 260, fx: { inc: 0.004, approval: 0.35 } },
      { id: "w-university", name: "National University & Labs", desc: "Brains stay home and build.", cost: 0.10, days: 220, fx: { stability: 0.3, approval: 0.3 } },
      { id: "w-stadium", name: "Olympic Stadium & Games Bid", desc: "Bread, circuses, and a flag on every screen.", cost: 0.11, days: 200, fx: { approval: 0.55 } }
    ]
  };
  function wondersOf(g) { return WONDERS[g.packId] || (g.packId === "modern" ? WONDERS.modern : WONDERS.empire); }

  var TUTORIAL = [
    { id: "t-open", title: "Hold court", desc: "Open Realm Systems (⚓ button) and survey your realm.", reward: 0.01,
      test: function (g) { return !!(g.sv9 && g.sv9.openedPanel); } },
    { id: "t-fleet", title: "Raise a fleet", desc: "Build your first warships in the Fleet tab — seas are roads too.", reward: 0.015,
      test: function (g) { return !!(g.sv9 && g.sv9.fleet > 0); } },
    { id: "t-toll", title: "Tax the roads", desc: "Set a toll on a trade route you control (Trade tab).", reward: 0.015,
      test: function (g) { return !!(g.sv9 && Object.keys(g.sv9.tolls || {}).some(function (k) { return g.sv9.tolls[k] > 0; })); } },
    { id: "t-spy", title: "Eyes in a foreign court", desc: "Recruit a spy network in a rival realm (Spies tab).", reward: 0.02,
      test: function (g) { return !!(g.sv9 && Object.keys(g.sv9.spies || {}).length > 0); } },
    { id: "t-wonder", title: "Raise a great work", desc: "Begin a wonder your grandchildren will point at (Wonders tab).", reward: 0.02,
      test: function (g) { return !!(g.sv9 && (g.sv9.wonderProject || (g.sv9.wonders || []).length)); } },
    { id: "t-conquest", title: "First conquest", desc: "Capture your first region in war. History remembers conquerors.", reward: 0.04,
      test: function (g) { return !!(g.stats && g.stats.captured >= 1); } }
  ];

  var TIMELINES9 = {
    e1299: [
      { day: 1100, year: "1302", title: "Bapheus", body: "Osman's horsemen rout a Byzantine relief army at Bapheus, outside Nicomedia. The beylik is now a power; refugees and gazi pour in.", fx: { army: 3, approval: 3 } },
      { day: 9850, year: "1326", title: "Bursa falls", body: "After a long blockade Orhan takes Bursa and makes it his capital. Osman dies the same year — a dynasty, not a war-band, inherits.", fx: { treasury: 0.03, approval: 4 } },
      { day: 11680, year: "1331", title: "Nicaea surrenders", body: "The city of the first council opens its gates to Orhan. Byzantine Anatolia is finished.", fx: { approval: 3 } },
      { day: 20000, year: "1354", title: "Gallipoli earthquake", body: "An earthquake shatters Gallipoli's walls; Süleyman Pasha crosses into Europe and never leaves. The Ottomans are a European power now.", fx: { army: 3, stability: 2 } },
      { day: 22630, year: "1361", title: "Adrianople taken", body: "Murad I takes Adrianople — Edirne, second capital, gateway to the Balkans.", fx: { treasury: 0.02, approval: 3 } },
      { day: 32850, year: "1389", title: "Kosovo", body: "Murad falls on Kosovo field, but Serbia breaks. Bayezid the Thunderbolt succeeds amid the battle.", fx: { army: -3, approval: 4 } },
      { day: 37600, year: "1402", title: "Ankara — Timur comes", body: "Timur crushes Bayezid at Ankara and cages the sultan. The empire shatters into interregnum — survival itself is the victory.", fx: { army: -6, stability: -6 } }
    ],
    e1566: [
      { day: 240, year: "1566", title: "Szigetvár", body: "Nikola Šubić Zrinski holds Szigetvár for a month against the imperial host. The fortress falls — and on 6 September, in his tent, Suleiman the Magnificent dies. The army is told the Sultan merely rests.", fx: { army: -4, approval: 3 } },
      { day: 300, year: "1566", title: "Selim II succeeds", body: "Selim the Sot inherits an empire at its zenith and a treasury strained by forty-six years of campaigns. Sokollu Mehmed Pasha truly governs.", fx: { stability: -2 } },
      { day: 1460, year: "1570", title: "Cyprus invaded", body: "Lala Mustafa Pasha lands on Venetian Cyprus. Nicosia falls; Famagusta holds out for a year.", fx: { treasury: 0.02, approval: 2 } },
      { day: 1730, year: "1571", title: "Lepanto", body: "The Holy League destroys the Ottoman fleet at Lepanto — the greatest galley battle in history. Within a year the Arsenal rebuilds it, but the myth of invincibility is gone.", fx: { army: -5, approval: -3 } },
      { day: 2920, year: "1574", title: "Tunis retaken", body: "Sinan Pasha and Kılıç Ali Reis retake Tunis from Spain. The western Mediterranean stays contested water.", fx: { approval: 3 } },
      { day: 4380, year: "1578", title: "Alcácer Quibir", body: "Portugal's Sebastian dies in Morocco with his army and his dynasty. Spain absorbs Portugal two years later.", fx: {} },
      { day: 8030, year: "1588", title: "The Spanish Armada", body: "Philip II's Armada fails against Elizabeth's England. Sea power's future belongs to broadside galleons, not galleys.", fx: {} }
    ]
  };

  /* ================= styles ================= */
  var css = document.createElement("style");
  css.textContent = [
    "#sv9-btn{background:linear-gradient(180deg,#0d5a74,#07384a);color:#ffe9a3;border:1.5px solid #f6dc8a;box-shadow:0 6px 16px rgba(0,0,0,.45);cursor:pointer}",
    ".sv9-modal{position:fixed;inset:0;z-index:97;display:flex;align-items:center;justify-content:center;background:rgba(3,20,28,.55);padding:.7rem}",
    ".sv9-card{max-height:90dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;width:min(96vw,35rem);background:#f6e7c3;border:2.5px solid #c9a227;border-radius:20px;padding:1rem 1.05rem;color:#33270e;box-shadow:0 22px 50px rgba(0,0,0,.6);font-family:Georgia,serif}",
    ".sv9-card h3{margin:.05rem 0 .3rem;font-size:1.28rem;font-family:Cinzel,Georgia,serif}",
    ".sv9-tabs{display:flex;gap:.32rem;flex-wrap:wrap;margin:.45rem 0 .6rem}",
    ".sv9-tab{border:1.5px solid #b08d4f;background:rgba(255,255,255,.55);color:#33270e;border-radius:999px;padding:.34rem .62rem;font-weight:900;font-size:12px;cursor:pointer}",
    ".sv9-tab.on{background:linear-gradient(180deg,#0d5a74,#07384a);color:#f6dc8a;border-color:#c9a227}",
    ".sv9-row{background:rgba(255,255,255,.55);border:1px solid rgba(201,162,39,.55);border-radius:13px;padding:.6rem .75rem;margin:.45rem 0}",
    ".sv9-row b{font-size:14.5px}.sv9-row small{display:block;color:#7c5f0e;font-weight:700;margin-top:.12rem;line-height:1.4}",
    ".sv9-act{float:right;background:linear-gradient(180deg,#177a68,#0a4a42);color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;padding:.42rem .8rem;font-weight:900;font-size:12.5px;cursor:pointer;margin-left:.4rem}",
    ".sv9-act:disabled{opacity:.45}.sv9-act.danger{background:linear-gradient(180deg,#b03a2e,#7c241a);color:#ffe9e3}",
    ".sv9-act.sea{background:linear-gradient(180deg,#0d5a74,#07384a)}",
    ".sv9-bar{height:10px;border-radius:999px;background:rgba(51,39,14,.18);overflow:hidden;margin:.35rem 0}",
    ".sv9-bar i{display:block;height:100%;background:linear-gradient(90deg,#0d5a74,#c9a227)}",
    ".sv9-close{float:right;background:#0a4a42;color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;width:2.2rem;height:2.2rem;font-weight:900;cursor:pointer}",
    ".sv9-note{font-size:12.5px;font-weight:700;color:#7c5f0e;line-height:1.45}",
    ".sv9-select{width:100%;box-sizing:border-box;padding:.55rem;border:1.5px solid #b08d4f;border-radius:10px;background:#fffaf0;color:#33270e;font-weight:800;font-size:14px;margin:.3rem 0}",
    ".sv9-crisis{background:#f3d9c8;border-color:#b03a2e}",
    ".sv9-done{opacity:.72}.sv9-done b{text-decoration:line-through}"
  ].join("\n");
  document.head.appendChild(css);

  /* ================= panel ================= */
  var modal = null, currentTab = "fleet", selTarget = "";
  function closePanel() { if (modal) { modal.remove(); modal = null; } }
  function fleetWord(g) { return g.packId === "modern" ? "warships" : (g.packId === "e1299" ? "war boats & galleys" : "war galleys"); }
  function enemyFleet(g, c) {
    var base = (g.aiArmy && g.aiArmy[c.id]) || c.army;
    return Math.max(2, Math.round(base * (0.22 + (hashN(c.id + g.packId) % 30) / 100)));
  }
  function targetOptions(g, selected) {
    return aliveList(g).map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (c.id === selected ? " selected" : "") + ">" +
        esc(c.name) + " — " + esc(c.ruler || "") + "</option>";
    }).join("");
  }
  function pickTarget(g) {
    var alive = aliveList(g);
    if (!alive.length) return null;
    var c = alive.find(function (x) { return x.id === selTarget; }) || alive[0];
    selTarget = c.id;
    return c;
  }

  function openPanel(tab) {
    currentTab = tab || currentTab;
    var g = game(), pack = packOf(g);
    if (!g || !pack) return;
    closePanel();
    applyMain(function (gm) { ensureSv9(gm).openedPanel = true; });
    g = game();
    var me = meOf(g), t = terms(g.countryId, g.packId), s = ensureSv9(g);
    var empire = pack.mode === "empire";
    var crisisHtml = s.crisis
      ? '<div class="sv9-row sv9-crisis"><b>☠ ' + esc(s.crisis.title) + "</b><small>" +
        esc(s.crisis.desc) + " · " + Math.max(0, s.crisis.untilDay - g.day) + " days remain. " +
        esc(s.crisis.mitigation || "") + "</small></div>" : "";
    modal = document.createElement("div");
    modal.className = "sv9-modal";
    modal.innerHTML = '<div class="sv9-card" role="dialog" aria-label="Realm systems">' +
      '<button class="sv9-close" data-close type="button" aria-label="Close">✕</button>' +
      "<h3>⚓ Realm Systems</h3>" +
      '<p class="sv9-note">' + esc(t.advisor) + " reports to " + esc(t.address) + " · " +
      esc(me ? me.name : "") + " · Day " + (g.day || 0) + " · Treasury " +
      esc(money(g, g.treasury)) + " " + esc(t.currency) + "</p>" + crisisHtml +
      '<div class="sv9-tabs">' +
      [["fleet", "⚓ Fleet"], ["spies", "🕵 Spies"], ["trade", "🛣 Trade Tolls"],
       ["wonders", "🏛 Wonders"], ["hotseat", "👥 Hotseat"], ["tutorial", "🎯 Tutorial"]]
        .map(function (x) {
          return '<button type="button" class="sv9-tab' + (x[0] === currentTab ? " on" : "") +
            '" data-tab="' + x[0] + '">' + x[1] + "</button>";
        }).join("") + '</div><div id="sv9-body"></div>' +
      '<p class="sv9-note">Build v-passc-18 · 1206 Mongol · 1526 Babur · 1800 Britain &amp; Napoleon</p></div>';
    document.body.appendChild(modal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.hasAttribute("data-close")) closePanel();
    });
    modal.querySelectorAll(".sv9-tab").forEach(function (b) {
      b.addEventListener("click", function () { openPanel(b.dataset.tab); });
    });
    renderTab(modal.querySelector("#sv9-body"), g, empire);
  }

  function renderTab(body, g, empire) {
    if (currentTab === "fleet") return renderFleet(body, g, empire);
    if (currentTab === "spies") return renderSpies(body, g, empire);
    if (currentTab === "trade") return renderTrade(body, g, empire);
    if (currentTab === "wonders") return renderWonders(body, g, empire);
    if (currentTab === "hotseat") return renderHotseat(body, g, empire);
    return renderTutorial(body, g, empire);
  }
  function reopenSoon() { setTimeout(function () { if (modal) openPanel(currentTab); }, 260); }

  /* ---------- naval warfare ---------- */
  function renderFleet(body, g, empire) {
    var me = meOf(g), s = ensureSv9(g), target = pickTarget(g);
    var buildCost = me.gdp * 0.03, buildGain = Math.max(4, Math.round(me.army * 0.09));
    var upkeep = Math.round(s.fleet * me.gdp * 0.00035 * 10) / 10;
    var html = '<div class="sv9-row"><b>⚓ Your fleet: ' + Math.round(s.fleet) + " " + fleetWord(g) + "</b>" +
      '<div class="sv9-bar"><i style="width:' + clamp(s.fleet, 0, 100) + '%"></i></div>' +
      "<small>Upkeep ~" + esc(money(g, upkeep)) + "/month · stronger fleets control sea toll routes, " +
      "blockade ports and win sea battles. " +
      (s.blockade ? "Blockading <b>" + esc(s.blockade.name) + "</b> until day " + s.blockade.untilDay + "." : "No blockade in force.") +
      "</small></div>" +
      '<div class="sv9-row"><button class="sv9-act sea" data-act="build" type="button"' +
      (g.treasury >= buildCost ? "" : " disabled") + ">Build · " + esc(money(g, buildCost)) + "</button>" +
      "<b>Launch " + buildGain + " " + fleetWord(g) + "</b><small>Cost shown before you tap. " +
      (g.packId === "e1299" ? "Timber, oarsmen and Greek-fire siphons." : empire ? "Timber, oarsmen and bronze cannon." : "Hull, crew and missiles.") + "</small></div>";
    if (target) {
      var ef = enemyFleet(g, target);
      var odds = Math.round(clamp(s.fleet / Math.max(1, s.fleet + ef) * 100, 3, 97));
      var atWar = (g.wars || []).some(function (w) { return w.enemy === target.id; });
      html += '<label class="sv9-note">Target realm</label>' +
        '<select class="sv9-select" id="sv9-target">' + targetOptions(g, target.id) + "</select>" +
        '<div class="sv9-row"><b>' + esc(target.name) + "</b> — " + esc(target.ruler || "") +
        "<small>Their fleet ~" + ef + " " + fleetWord(g) + " · your sea-battle odds ~" + odds + "%" +
        (atWar ? " · you are AT WAR — blockade strangles their war effort" : "") + "</small></div>" +
        '<div class="sv9-row"><button class="sv9-act danger" data-act="battle" type="button"' +
        (s.fleet >= 3 ? "" : " disabled") + ">⚔ Sea battle</button>" +
        "<b>Seek battle off their coast</b><small>Winner takes prize money and prestige; loser loses ships. " +
        "Relations will crash.</small></div>" +
        '<div class="sv9-row"><button class="sv9-act sea" data-act="blockade" type="button"' +
        (s.fleet >= 8 && !s.blockade ? "" : " disabled") + ">Blockade · 90 days</button>" +
        "<b>Blockade their ports</b><small>Monthly prize income, their trade chokes" +
        (atWar ? ", their war progress stalls" : "") + ", relations −12. Needs fleet ≥ 8.</small></div>" +
        (s.blockade ? '<div class="sv9-row"><button class="sv9-act" data-act="lift" type="button">Lift blockade</button>' +
          "<b>Recall the fleet</b><small>End the blockade of " + esc(s.blockade.name) + " early.</small></div>" : "");
    } else {
      html += '<p class="sv9-note">No rival realms remain afloat.</p>';
    }
    body.innerHTML = html;
    var sel = body.querySelector("#sv9-target");
    if (sel) sel.addEventListener("change", function () { selTarget = sel.value; openPanel("fleet"); });
    body.querySelectorAll("[data-act]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = btn.dataset.act;
        applyMain(function (gm) {
          var s2 = ensureSv9(gm), me2 = meOf(gm);
          if (act === "build") {
            var cost = me2.gdp * 0.03;
            if (gm.treasury < cost) return "Treasury too thin to launch ships.";
            gm.treasury -= cost;
            var gain = Math.max(4, Math.round(me2.army * 0.09));
            s2.fleet += gain;
            log9(gm, "⚓ " + gain + " new " + fleetWord(gm) + " launched — fleet now " + Math.round(s2.fleet));
            return "⚓ Fleet now " + Math.round(s2.fleet) + " " + fleetWord(gm);
          }
          var tgt = aliveList(gm).find(function (c) { return c.id === selTarget; });
          if (act === "lift") {
            var nm = s2.blockade ? s2.blockade.name : "";
            s2.blockade = null;
            log9(gm, "⚓ Blockade of " + nm + " lifted");
            return "Blockade lifted.";
          }
          if (!tgt) return "No target.";
          if (act === "blockade") {
            if (s2.fleet < 8) return "Fleet too small to blockade (need 8).";
            s2.blockade = { id: tgt.id, name: tgt.name, untilDay: gm.day + 90 };
            gm.relations[tgt.id] = clamp((gm.relations[tgt.id] || 0) - 12, -100, 100);
            log9(gm, "⚓ Fleet blockades the ports of " + tgt.name + " for 90 days");
            return "⚓ " + tgt.name + " blockaded — their trade chokes.";
          }
          if (act === "battle") {
            if (s2.fleet < 3) return "Fleet too small for battle.";
            var ef2 = enemyFleet(gm, tgt);
            var odds2 = clamp(s2.fleet / Math.max(1, s2.fleet + ef2), 0.03, 0.97);
            var win = Math.random() < odds2;
            gm.relations[tgt.id] = clamp((gm.relations[tgt.id] || 0) - 20, -100, 100);
            if (win) {
              var prize = me2.gdp * (0.02 + Math.random() * 0.03);
              var lost = Math.round(s2.fleet * (0.06 + Math.random() * 0.1));
              s2.fleet = Math.max(0, s2.fleet - lost);
              gm.treasury += prize;
              gm.approval = clamp(gm.approval + 3, 0, 100);
              if (gm.aiArmy && gm.aiArmy[tgt.id]) gm.aiArmy[tgt.id] = Math.max(4, gm.aiArmy[tgt.id] * 0.92);
              log9(gm, "⚔ Sea victory over " + tgt.name + " — prizes taken, " + lost + " ships lost");
              return "⚔ Sea victory over " + tgt.name + "! Prize " + money(gm, prize) + ", lost " + lost + " ships.";
            }
            var lost2 = Math.round(s2.fleet * (0.25 + Math.random() * 0.25));
            s2.fleet = Math.max(0, s2.fleet - lost2);
            gm.approval = clamp(gm.approval - 3, 0, 100);
            if (s2.blockade && s2.blockade.id === tgt.id) s2.blockade = null;
            log9(gm, "⚔ Sea defeat by " + tgt.name + " — " + lost2 + " ships lost");
            return "⚔ Defeat at sea by " + tgt.name + " — " + lost2 + " ships lost.";
          }
          return undefined;
        });
        reopenSoon();
      });
    });
  }

  /* ---------- espionage ---------- */
  var MISSIONS = [
    { id: "intel", name: "Steal court secrets", desc: "Exact army, treasury gossip and relations — plus a bribe recovered.", days: 21, base: 0.78 },
    { id: "sabotage", name: "Sabotage their arsenal", desc: "Fires in the foundry: their army strength drops.", days: 35, base: 0.62 },
    { id: "unrest", name: "Incite unrest", desc: "Agents whisper in markets; their court turns on itself and neighbours cool toward them.", days: 45, base: 0.55 },
    { id: "assassin", name: "Assassinate their spymaster", desc: "Blind their counter-intelligence. High risk, high reward.", days: 30, base: 0.45 }
  ];
  function renderSpies(body, g, empire) {
    var me = meOf(g), s = ensureSv9(g), target = pickTarget(g);
    var html = '<p class="sv9-note">Networks have levels 1–3. Higher level = better odds, faster missions. ' +
      "Exposure crashes relations and burns the network.</p>";
    var nets = Object.keys(s.spies || {});
    html += nets.length ? nets.map(function (id) {
      var c = (packOf(g).countries || []).find(function (x) { return x.id === id; });
      return '<div class="sv9-row"><b>🕵 ' + esc(c ? c.name : id) + "</b> — network level " + s.spies[id] +
        "<small>" + (s.spies[id] >= 3 ? "Deep cover. The court itself reports to you." :
          s.spies[id] === 2 ? "Agents in the palace kitchens and stables." : "A few merchants and one bribed clerk.") +
        "</small></div>";
    }).join("") : '<div class="sv9-row"><b>No spy networks yet.</b><small>Recruit your first below.</small></div>';
    if (target) {
      var lvl = s.spies[target.id] || 0;
      var recCost = me.gdp * (lvl === 0 ? 0.025 : lvl === 1 ? 0.04 : 0.06);
      html += '<label class="sv9-note">Target realm</label>' +
        '<select class="sv9-select" id="sv9-target">' + targetOptions(g, target.id) + "</select>" +
        '<div class="sv9-row"><button class="sv9-act" data-act="recruit" type="button"' +
        (lvl < 3 && g.treasury >= recCost ? "" : " disabled") + ">" +
        (lvl === 0 ? "Recruit" : "Deepen to level " + (lvl + 1)) + " · " + esc(money(g, recCost)) + "</button>" +
        "<b>" + esc(target.name) + "</b> — network level " + lvl +
        "<small>Their army ~" + Math.round((g.aiArmy && g.aiArmy[target.id]) || target.army) +
        " · fleet ~" + enemyFleet(g, target) + " · relations " + Math.round((g.relations || {})[target.id] || 0) +
        (lvl >= 2 ? " · spies confirm these figures are exact" : " · estimates only until level 2") + "</small></div>";
      MISSIONS.forEach(function (m) {
        var running = (s.missions || []).some(function (x) { return x.id === m.id && x.target === target.id; });
        var chance = Math.round(clamp(m.base + lvl * 0.09, 0.05, 0.95) * 100);
        html += '<div class="sv9-row"><button class="sv9-act danger" data-mission="' + m.id + '" type="button"' +
          (lvl >= 1 && !running ? "" : " disabled") + ">" + (running ? "Running…" : "Launch · " + chance + "%") + "</button>" +
          "<b>" + esc(m.name) + "</b><small>" + esc(m.desc) + " · " + m.days + " days" +
          (lvl < 1 ? " · needs a network first" : "") + "</small></div>";
      });
    }
    if ((s.spyLog || []).length) {
      html += "<h4 style='margin:.7rem 0 .2rem'>🕵 Reports</h4>" + s.spyLog.slice(0, 5).map(function (x) {
        return '<div class="sv9-row"><small style="color:#33270e">' + esc(x) + "</small></div>";
      }).join("");
    }
    body.innerHTML = html;
    var sel = body.querySelector("#sv9-target");
    if (sel) sel.addEventListener("change", function () { selTarget = sel.value; openPanel("spies"); });
    var rec = body.querySelector("[data-act=recruit]");
    if (rec) rec.addEventListener("click", function () {
      applyMain(function (gm) {
        var s2 = ensureSv9(gm), me2 = meOf(gm);
        var lvl2 = s2.spies[selTarget] || 0;
        if (lvl2 >= 3) return "Network already at maximum depth.";
        var cost = me2.gdp * (lvl2 === 0 ? 0.025 : lvl2 === 1 ? 0.04 : 0.06);
        if (gm.treasury < cost) return "Treasury too thin for bribes.";
        gm.treasury -= cost;
        s2.spies[selTarget] = lvl2 + 1;
        var tgt = aliveList(gm).find(function (c) { return c.id === selTarget; });
        log9(gm, "🕵 Spy network in " + (tgt ? tgt.name : selTarget) + " now level " + (lvl2 + 1));
        return "🕵 Network level " + (lvl2 + 1) + " in " + (tgt ? tgt.name : selTarget);
      });
      reopenSoon();
    });
    body.querySelectorAll("[data-mission]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var m = MISSIONS.find(function (x) { return x.id === btn.dataset.mission; });
        applyMain(function (gm) {
          var s2 = ensureSv9(gm);
          var lvl2 = s2.spies[selTarget] || 0;
          if (lvl2 < 1) return "No network there.";
          s2.missions.push({ id: m.id, target: selTarget, doneDay: gm.day + m.days, level: lvl2 });
          return "🕵 " + m.name + " launched — report in " + m.days + " days.";
        });
        reopenSoon();
      });
    });
  }

  /* ---------- trade tolls ---------- */
  function renderTrade(body, g, empire) {
    var me = meOf(g), s = ensureSv9(g);
    var html = '<p class="sv9-note">Control grows with regions held, distance to the route, and (at sea) your fleet. ' +
      "Tolls pay monthly; greedy tolls anger every merchant court.</p>";
    routesOf(g).forEach(function (r) {
      var ctrl = routeControl(g, r), lvl = (s.tolls || {})[r.id] || 0;
      var income = me.gdp * 0.0016 * lvl * ctrl / 50;
      html += '<div class="sv9-row"><b>' + (r.sea ? "⛵ " : "🐫 ") + esc(r.name) + "</b>" +
        '<div class="sv9-bar"><i style="width:' + ctrl + '%"></i></div>' +
        "<small>Your control " + ctrl + "% · toll level " + lvl + "/3" +
        (lvl ? " · ~" + esc(money(g, income)) + "/month" : " · no toll levied") + "</small>" +
        '<div style="margin-top:.35rem;display:flex;gap:.35rem;flex-wrap:wrap">' +
        [0, 1, 2, 3].map(function (n) {
          return '<button type="button" class="sv9-tab' + (n === lvl ? " on" : "") +
            '" data-route="' + r.id + '" data-lvl="' + n + '">' +
            (n === 0 ? "Free" : n === 1 ? "Light" : n === 2 ? "Standard" : "Greedy") + "</button>";
        }).join("") + "</div></div>";
    });
    body.innerHTML = html;
    body.querySelectorAll("[data-route]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var rid = btn.dataset.route, lvl = Number(btn.dataset.lvl);
        applyMain(function (gm) {
          var s2 = ensureSv9(gm);
          s2.tolls[rid] = lvl;
          var route = routesOf(gm).find(function (x) { return x.id === rid; });
          if (lvl === 3) Object.keys(gm.relations).forEach(function (id) {
            if (id !== gm.countryId) gm.relations[id] = clamp((gm.relations[id] || 0) - 2, -100, 100);
          });
          log9(gm, "🛣 Toll on " + (route ? route.name : rid) + " set to level " + lvl);
          return lvl ? "🛣 Toll level " + lvl + " on " + (route ? route.name : rid) : "Route opened free of tolls.";
        });
        reopenSoon();
      });
    });
  }

  /* ---------- wonders ---------- */
  function renderWonders(body, g, empire) {
    var me = meOf(g), s = ensureSv9(g);
    var html = "";
    if (s.wonderProject) {
      var pr = s.wonderProject;
      var pct = Math.round(clamp(1 - pr.daysLeft / pr.totalDays, 0, 1) * 100);
      html += '<div class="sv9-row"><b>🏗 Building: ' + esc(pr.name) + "</b>" +
        '<div class="sv9-bar"><i style="width:' + pct + '%"></i></div>' +
        "<small>" + pct + "% complete · " + Math.max(0, Math.round(pr.daysLeft)) + " days remain</small></div>";
    }
    wondersOf(g).forEach(function (w) {
      var built = (s.wonders || []).indexOf(w.id) >= 0;
      var cost = me.gdp * w.cost;
      html += '<div class="sv9-row' + (built ? " sv9-done" : "") + '">' +
        (built ? '<button class="sv9-act" type="button" disabled>Built ✓</button>'
          : '<button class="sv9-act" data-wonder="' + w.id + '" type="button"' +
            (!s.wonderProject && g.treasury >= cost ? "" : " disabled") + ">Build · " + esc(money(g, cost)) + "</button>") +
        "<b>🏛 " + esc(w.name) + "</b><small>" + esc(w.desc) + " · " + w.days + " days · permanent monthly bonuses" +
        (s.wonderProject && !built ? " · finish the current work first" : "") + "</small></div>";
    });
    body.innerHTML = html;
    body.querySelectorAll("[data-wonder]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var w = wondersOf(g).find(function (x) { return x.id === btn.dataset.wonder; });
        applyMain(function (gm) {
          var s2 = ensureSv9(gm), me2 = meOf(gm);
          if (s2.wonderProject) return "Finish the current great work first.";
          var cost = me2.gdp * w.cost;
          if (gm.treasury < cost) return "Treasury too thin for stone and marble.";
          gm.treasury -= cost;
          s2.wonderProject = { id: w.id, name: w.name, daysLeft: w.days, totalDays: w.days };
          log9(gm, "🏗 Great work begun: " + w.name);
          return "🏗 " + w.name + " begun — " + w.days + " days to glory.";
        });
        reopenSoon();
      });
    });
  }

  /* ---------- hotseat: two rulers, one device ---------- */
  function snapshot(g) {
    var s = ensureSv9(g);
    return { treasury: g.treasury, army: g.army, approval: g.approval,
      stability: g.stability, fleet: s.fleet };
  }
  function renderHotseat(body, g, empire) {
    var s = ensureSv9(g), hs = s.hotseat;
    if (hs && hs.on) {
      var cur = hs.players[hs.turn], other = hs.players[1 - hs.turn];
      var daysLeft = Math.max(0, hs.turnDays - (g.day - hs.lastSwitchDay));
      body.innerHTML =
        '<div class="sv9-row"><b>👥 Hotseat in play</b><small>' +
        "Now ruling: <b>" + esc(cur.name) + "</b> (" + esc(cur.countryName) + ") · " +
        "Next: " + esc(other.name) + " (" + esc(other.countryName) + ")<br>" +
        "Turn passes in " + daysLeft + " game days, or pass now. Each ruler keeps their own " +
        "treasury, army, legitimacy and fleet — the world (borders, wars, relations) is shared.</small></div>" +
        '<div class="sv9-row"><button class="sv9-act sea" data-act="pass" type="button">Pass device now</button>' +
        "<b>End " + esc(cur.name) + "'s turn</b><small>Hand the phone to " + esc(other.name) + ".</small></div>" +
        '<div class="sv9-row"><button class="sv9-act danger" data-act="end" type="button">End hotseat</button>' +
        "<b>Return to single rule</b><small>The current ruler keeps the realm.</small></div>";
    } else {
      var target = pickTarget(g);
      body.innerHTML =
        '<p class="sv9-note">Two rulers, one device. Player 2 takes a rival realm in this same world; ' +
        "every turn the game pauses and asks you to pass the phone. Each ruler has their own treasury, " +
        "army, legitimacy and fleet. Eliminate the other — or outlast them.</p>" +
        (target
          ? '<label class="sv9-note">Player 2 rules</label>' +
            '<select class="sv9-select" id="sv9-target">' + targetOptions(g, target.id) + "</select>" +
            '<label class="sv9-note">Turn length</label>' +
            '<select class="sv9-select" id="sv9-turndays">' +
            '<option value="30">30 days — quickfire</option>' +
            '<option value="60">60 days</option>' +
            '<option value="90" selected>90 days — a season each</option>' +
            '<option value="180">180 days — half a year each</option></select>' +
            '<div class="sv9-row"><button class="sv9-act sea" data-act="start" type="button">👥 Start hotseat</button>' +
            "<b>You vs " + esc(target.ruler || target.name) + " of " + esc(target.name) + "</b>" +
            "<small>Player 1 keeps " + esc(meOf(g).name) + ". First pass in one turn-length.</small></div>"
          : '<p class="sv9-note">No rival realm remains for Player 2.</p>');
    }
    var sel = body.querySelector("#sv9-target");
    if (sel) sel.addEventListener("change", function () { selTarget = sel.value; openPanel("hotseat"); });
    body.querySelectorAll("[data-act]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = btn.dataset.act;
        if (act === "start") {
          var td = Number((body.querySelector("#sv9-turndays") || {}).value || 90);
          applyMain(function (gm) {
            var s2 = ensureSv9(gm), me2 = meOf(gm);
            var tgt = aliveList(gm).find(function (c) { return c.id === selTarget; });
            if (!tgt) return "No rival for Player 2.";
            s2.hotseat = { on: true, turn: 0, turnDays: td, lastSwitchDay: gm.day,
              players: [
                { name: "Player 1 · " + (me2.ruler || me2.name), countryId: gm.countryId,
                  countryName: me2.name, leaderName: gm.leaderName, leaderTitle: gm.leaderTitle,
                  portrait: gm.portrait, snap: snapshot(gm) },
                { name: "Player 2 · " + (tgt.ruler || tgt.name), countryId: tgt.id,
                  countryName: tgt.name, leaderName: tgt.ruler, leaderTitle: tgt.title,
                  portrait: packOf(gm).countries.indexOf(tgt),
                  snap: { treasury: tgt.gdp * 0.22, army: (gm.aiArmy && gm.aiArmy[tgt.id]) || tgt.army,
                    approval: 58, stability: 60, fleet: enemyFleet(gm, tgt) } }
              ] };
            log9(gm, "👥 Hotseat begun: " + me2.name + " vs " + tgt.name + ", " + td + "-day turns");
            return "👥 Hotseat begun — pass the phone every " + td + " days.";
          });
        } else if (act === "pass") {
          closePanel();
          passTurn(true);
          return;
        } else if (act === "end") {
          applyMain(function (gm) {
            ensureSv9(gm).hotseat = null;
            return "Hotseat ended — single rule resumes.";
          });
        }
        reopenSoon();
      });
    });
  }
  function passTurn(manual) {
    var b = bridge();
    if (b && b.setSpeed) b.setSpeed(0);
    var g = game(); if (!g) return;
    var hs = ensureSv9(g).hotseat;
    if (!hs || !hs.on) return;
    var next = hs.players[1 - hs.turn];
    closePanel();
    modal = document.createElement("div");
    modal.className = "sv9-modal";
    modal.innerHTML = '<div class="sv9-card" role="dialog" aria-label="Pass the device" style="text-align:center">' +
      "<h3>👥 Pass the device</h3>" +
      '<p style="line-height:1.55">Day ' + g.day + " — " + esc(hs.players[hs.turn].name) +
      "'s turn is done.<br><b>" + esc(next.name) + "</b>, the throne of <b>" +
      esc(next.countryName) + "</b> awaits. No peeking at their plans.</p>" +
      '<button class="sv9-act sea" id="sv9-take-throne" type="button" style="float:none;font-size:15px;padding:.7rem 1.4rem">' +
      "👑 I am " + esc(next.name) + " — take the throne</button></div>";
    document.body.appendChild(modal);
    modal.querySelector("#sv9-take-throne").addEventListener("click", function () {
      applyMain(function (gm) {
        var s2 = ensureSv9(gm), h2 = s2.hotseat;
        if (!h2 || !h2.on) return undefined;
        h2.players[h2.turn].snap = snapshot(gm);
        h2.players[h2.turn].leaderName = gm.leaderName;
        h2.players[h2.turn].leaderTitle = gm.leaderTitle;
        h2.players[h2.turn].portrait = gm.portrait;
        h2.turn = 1 - h2.turn;
        h2.lastSwitchDay = gm.day;
        var p = h2.players[h2.turn];
        gm.countryId = p.countryId;
        if (p.leaderName) gm.leaderName = p.leaderName;
        if (p.leaderTitle) gm.leaderTitle = p.leaderTitle;
        if (p.portrait != null) gm.portrait = p.portrait;
        gm.treasury = p.snap.treasury;
        gm.army = p.snap.army;
        gm.approval = p.snap.approval;
        gm.stability = p.snap.stability;
        s2.fleet = p.snap.fleet || 0;
        s2.blockade = null;
        log9(gm, "👥 " + p.name + " takes the throne of " + p.countryName);
        return "👑 " + p.name + " now rules " + p.countryName;
      });
      closePanel();
    });
  }

  /* ---------- tutorial ---------- */
  function renderTutorial(body, g, empire) {
    var s = ensureSv9(g), me = meOf(g);
    var doneCount = TUTORIAL.filter(function (t) { return t.test(g); }).length;
    var html = '<div class="sv9-row"><b>🎯 Path to first conquest — ' + doneCount + "/" + TUTORIAL.length + "</b>" +
      '<div class="sv9-bar"><i style="width:' + Math.round(doneCount / TUTORIAL.length * 100) + '%"></i></div>' +
      "<small>Each step pays a reward the moment it is done. The last step is the one history remembers.</small></div>";
    TUTORIAL.forEach(function (t, i) {
      var done = t.test(g);
      html += '<div class="sv9-row' + (done ? " sv9-done" : "") + '"><b>' +
        (done ? "✓ " : (i + 1) + ". ") + esc(t.title) + "</b><small>" + esc(t.desc) +
        " · reward " + esc(money(g, me.gdp * t.reward)) + "</small></div>";
    });
    if (doneCount === TUTORIAL.length)
      html += '<div class="sv9-row"><b>🏆 Tutorial complete.</b><small>The realm is yours, conqueror. ' +
        "Try 1299 as Osman, or hotseat against a friend on this very phone.</small></div>";
    body.innerHTML = html;
  }

  /* ================= crises ================= */
  var CRISES = {
    empire: [
      { kind: "plague", title: "Plague in the ports", desc: "Ships bring more than silk: buboes in the dockside quarters, bells tolling day and night." },
      { kind: "famine", title: "Famine — the rains failed", desc: "Granaries echo. Bread prices triple; villages empty toward the capital." },
      { kind: "quake", title: "Earthquake", desc: "The earth shrugs: walls crack, minarets lean, the treasury must rebuild." },
      { kind: "flood", title: "The river floods", desc: "Fields drown at harvest; mills and bridges wash away." }
    ],
    modern: [
      { kind: "plague", title: "Pandemic wave", desc: "A new virus spreads through airports and ports; hospitals strain." },
      { kind: "famine", title: "Drought & food shock", desc: "Reservoirs fall, crops fail, food prices spike nationwide." },
      { kind: "quake", title: "Major earthquake", desc: "A 7-magnitude quake flattens districts; rescue and rebuild." },
      { kind: "flood", title: "Catastrophic floods", desc: "Rivers burst their banks; cities evacuate." }
    ]
  };
  function crisisModal(g) {
    var s = ensureSv9(g), me = meOf(g);
    if (!s.crisis || modal) return;
    var b = bridge(); if (b && b.setSpeed) b.setSpeed(0);
    var relief = me.gdp * 0.035, hard = me.gdp * 0.015;
    modal = document.createElement("div");
    modal.className = "sv9-modal";
    modal.innerHTML = '<div class="sv9-card" role="dialog" aria-label="Crisis">' +
      "<h3>☠ " + esc(s.crisis.title) + "</h3>" +
      '<p style="line-height:1.55">' + esc(s.crisis.desc) +
      " It will burn for about " + Math.max(0, s.crisis.untilDay - g.day) + " days. Choose, " +
      esc(terms(g.countryId, g.packId).address) + ":</p>" +
      '<div class="sv9-row"><button class="sv9-act" data-choice="relief" type="button">Spend · ' + esc(money(g, relief)) + "</button>" +
      "<b>Full relief</b><small>Granaries opened, physicians paid, engineers sent. Suffering halved, approval rises.</small></div>" +
      '<div class="sv9-row"><button class="sv9-act sea" data-choice="hard" type="button">Spend · ' + esc(money(g, hard)) + "</button>" +
      "<b>Hard measures</b><small>" + (s.crisis.kind === "plague" ? "Quarantine and cordons." : "Rationing and requisition.") +
      " Cheaper, harsher: stability holds, approval dips.</small></div>" +
      '<div class="sv9-row"><button class="sv9-act danger" data-choice="ignore" type="button">Spend nothing</button>' +
      "<b>Let it burn</b><small>The treasury is safe. The people will remember.</small></div></div>";
    document.body.appendChild(modal);
    modal.querySelectorAll("[data-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var choice = btn.dataset.choice;
        applyMain(function (gm) {
          var s2 = ensureSv9(gm), me2 = meOf(gm);
          if (!s2.crisis) return undefined;
          if (choice === "relief") {
            gm.treasury = Math.max(0, gm.treasury - me2.gdp * 0.035);
            s2.crisis.severity = 0.45;
            s2.crisis.mitigation = "Full relief decreed — suffering halved.";
            gm.approval = clamp(gm.approval + 3, 0, 100);
            log9(gm, "☠ " + s2.crisis.title + " — full relief decreed");
            return "Relief decreed. The realm breathes again.";
          }
          if (choice === "hard") {
            gm.treasury = Math.max(0, gm.treasury - me2.gdp * 0.015);
            s2.crisis.severity = 0.7;
            s2.crisis.mitigation = "Hard measures in force.";
            gm.approval = clamp(gm.approval - 2, 0, 100);
            gm.stability = clamp((gm.stability || 60) + 2, 0, 100);
            log9(gm, "☠ " + s2.crisis.title + " — hard measures imposed");
            return "Hard measures imposed.";
          }
          s2.crisis.severity = 1.25;
          s2.crisis.mitigation = "No relief came. Anger grows.";
          gm.approval = clamp(gm.approval - 5, 0, 100);
          log9(gm, "☠ " + s2.crisis.title + " — the court did nothing");
          return "The court does nothing. The people remember.";
        });
        closePanel();
      });
    });
  }

  /* ================= watcher: monthly systems tick ================= */
  function resolveMission(gm, m) {
    var s = ensureSv9(gm), me = meOf(gm);
    var tgt = (packOf(gm).countries || []).find(function (c) { return c.id === m.target; });
    var name = tgt ? tgt.name : m.target;
    var def = MISSIONS.find(function (x) { return x.id === m.id; }) || MISSIONS[0];
    var chance = clamp(def.base + (m.level || 1) * 0.09, 0.05, 0.95);
    var ok = Math.random() < chance;
    var report;
    if (ok) {
      if (m.id === "intel") {
        var gain = me.gdp * 0.012;
        gm.treasury += gain;
        report = "🕵 Secrets stolen from " + name + ": army ~" +
          Math.round((gm.aiArmy && gm.aiArmy[m.target]) || (tgt && tgt.army) || 0) +
          ", fleet ~" + (tgt ? enemyFleet(gm, tgt) : 0) + ". Bribes recovered.";
      } else if (m.id === "sabotage") {
        if (gm.aiArmy && gm.aiArmy[m.target]) gm.aiArmy[m.target] = Math.max(4, gm.aiArmy[m.target] * 0.88);
        report = "🕵 Arsenal fire in " + name + " — their army is weakened (~-12%).";
      } else if (m.id === "unrest") {
        Object.keys(gm.relations).forEach(function (id) {
          if (id !== gm.countryId && id !== m.target)
            gm.relations[id] = clamp((gm.relations[id] || 0) - 1, -100, 100);
        });
        if (gm.aiArmy && gm.aiArmy[m.target]) gm.aiArmy[m.target] = Math.max(4, gm.aiArmy[m.target] * 0.95);
        report = "🕵 Unrest sown in " + name + " — markets riot, neighbours cool toward them.";
      } else {
        s.spies[m.target] = Math.min(3, (s.spies[m.target] || 1) + 1);
        report = "🕵 Their spymaster is dead. Your network in " + name + " deepens to level " + s.spies[m.target] + ".";
      }
    } else {
      gm.relations[m.target] = clamp((gm.relations[m.target] || 0) - 16, -100, 100);
      s.spies[m.target] = Math.max(0, (s.spies[m.target] || 1) - 1);
      if (!s.spies[m.target]) delete s.spies[m.target];
      report = "🕵 EXPOSED in " + name + "! Agents hanged, relations crash, network " +
        (s.spies[m.target] ? "reduced to level " + s.spies[m.target] : "burned entirely") + ".";
    }
    s.spyLog.unshift("Day " + gm.day + " · " + report);
    s.spyLog = s.spyLog.slice(0, 10);
    log9(gm, report);
    return report;
  }

  var watcherBusy = false;
  function watcher() {
    if (document.hidden || watcherBusy) return;
    var g = game(), pack = packOf(g);
    if (!g || !pack) return;
    var inGame = !!document.querySelector(".hud-bar");
    var s = g.sv9;

    /* tutorial rewards — checked even before sv9 exists */
    var tut = (s && s.tutorial) || { rewarded: [] };
    var newly = TUTORIAL.filter(function (t) {
      return t.test(g) && tut.rewarded.indexOf(t.id) < 0;
    });
    if (newly.length) {
      watcherBusy = true;
      applyMain(function (gm) {
        var s2 = ensureSv9(gm), me2 = meOf(gm);
        newly.forEach(function (t) {
          if (s2.tutorial.rewarded.indexOf(t.id) >= 0) return;
          s2.tutorial.rewarded.push(t.id);
          gm.treasury += me2.gdp * t.reward;
          gm.approval = clamp(gm.approval + 1, 0, 100);
          log9(gm, "🎯 Tutorial: " + t.title + " ✓ reward paid");
        });
        return "🎯 " + newly[newly.length - 1].title + " ✓ — reward paid";
      });
      watcherBusy = false;
      return;
    }
    if (!s) return;

    /* dated history for the new eras */
    var chain = TIMELINES9[g.packId] || [];
    var due = chain.find(function (e) {
      return g.day >= e.day && (s.timelineSeen || []).indexOf(e.title) < 0;
    });
    if (due && inGame && !modal && !document.querySelector(".sv7-modal,.sv8-modal")) {
      watcherBusy = true;
      applyMain(function (gm) {
        var s2 = ensureSv9(gm);
        if (s2.timelineSeen.indexOf(due.title) < 0) s2.timelineSeen.push(due.title);
        var fx = due.fx || {};
        if (fx.treasury) gm.treasury = Math.max(0, gm.treasury + fx.treasury * 220);
        if (fx.approval) gm.approval = clamp(gm.approval + fx.approval, 0, 100);
        if (fx.stability) gm.stability = clamp((gm.stability || 62) + fx.stability, 0, 100);
        if (fx.army) gm.army = Math.max(1, (gm.army || 0) + fx.army);
        log9(gm, due.year + ": " + due.title);
      });
      var b0 = bridge(); if (b0 && b0.setSpeed) b0.setSpeed(0);
      modal = document.createElement("div");
      modal.className = "sv9-modal";
      modal.innerHTML = '<div class="sv9-card" role="dialog" aria-label="Historical event">' +
        "<h3>📜 " + due.year + " · " + esc(due.title) + "</h3><p style='line-height:1.55'>" +
        esc(due.body) + '</p><button class="sv9-act" type="button" style="float:none">So it is written</button></div>';
      document.body.appendChild(modal);
      modal.querySelector("button").addEventListener("click", closePanel);
      watcherBusy = false;
      return;
    }

    /* hotseat: elimination + turn pass */
    if (s.hotseat && s.hotseat.on && inGame) {
      var hs = s.hotseat;
      var alive0 = regionsHeld(g, hs.players[0].countryId) > 0;
      var alive1 = regionsHeld(g, hs.players[1].countryId) > 0;
      if ((!alive0 || !alive1) && g.day > 30 && !modal) {
        var winner = alive0 ? hs.players[0] : hs.players[1];
        applyMain(function (gm) { ensureSv9(gm).hotseat = null; });
        var b1 = bridge(); if (b1 && b1.setSpeed) b1.setSpeed(0);
        modal = document.createElement("div");
        modal.className = "sv9-modal";
        modal.innerHTML = '<div class="sv9-card" role="dialog" style="text-align:center">' +
          "<h3>🏆 " + esc(winner.name) + " wins the hotseat!</h3>" +
          '<p style="line-height:1.55">' + esc(winner.countryName) +
          " stands; the rival realm is erased from the map. Shake hands, rulers.</p>" +
          '<button class="sv9-act sea" type="button" style="float:none">So it is written</button></div>';
        document.body.appendChild(modal);
        modal.querySelector("button").addEventListener("click", closePanel);
        return;
      }
      if (g.day - hs.lastSwitchDay >= hs.turnDays && !modal &&
          !document.querySelector(".sv7-modal,.sv8-modal,.game-panel,.pc-overlay")) {
        passTurn(false);
        return;
      }
    }

    /* spy missions resolving */
    var dueMissions = (s.missions || []).filter(function (m) { return g.day >= m.doneDay; });
    if (dueMissions.length) {
      watcherBusy = true;
      var lastReport = "";
      applyMain(function (gm) {
        var s2 = ensureSv9(gm);
        dueMissions.forEach(function (m) { lastReport = resolveMission(gm, m); });
        s2.missions = s2.missions.filter(function (m) { return gm.day < m.doneDay; });
        return lastReport;
      });
      watcherBusy = false;
      return;
    }

    /* crisis trigger: roughly yearly risk, worse when unstable/at war */
    if (!s.crisis && inGame && g.day - (s.lastCrisisDay || -400) > 330 && g.day > 120) {
      var risk = 0.16 + ((g.stability || 60) < 45 ? 0.14 : 0) + ((g.wars || []).length ? 0.08 : 0);
      if (Math.random() < risk && !modal && !document.querySelector(".sv7-modal,.sv8-modal")) {
        var list = g.packId === "modern" ? CRISES.modern : CRISES.empire;
        var c = list[Math.floor(Math.random() * list.length)];
        watcherBusy = true;
        applyMain(function (gm) {
          var s2 = ensureSv9(gm);
          s2.crisis = { kind: c.kind, title: c.title, desc: c.desc,
            untilDay: gm.day + 120, severity: 1, mitigation: "" };
          s2.lastCrisisDay = gm.day;
          s2.crisisCount = (s2.crisisCount || 0) + 1;
          log9(gm, "☠ " + c.title + " strikes the realm");
        });
        watcherBusy = false;
        crisisModal(game());
        return;
      }
      /* mark checked so we roll about once per season, not every tick */
      applyMain(function (gm) { ensureSv9(gm).lastCrisisDay = gm.day - 240; });
      return;
    }

    /* monthly tick */
    var elapsed = g.day - (s.lastTickDay || 0);
    if (elapsed >= 30) {
      var months = Math.min(12, Math.floor(elapsed / 30));
      watcherBusy = true;
      applyMain(function (gm) {
        var s2 = ensureSv9(gm), me2 = meOf(gm);
        if (!me2) return undefined;
        var notes = [];
        for (var i = 0; i < months; i++) {
          /* fleet upkeep */
          if (s2.fleet > 0) gm.treasury = Math.max(0, gm.treasury - s2.fleet * me2.gdp * 0.00035);
          /* blockade income + pressure */
          if (s2.blockade) {
            if (gm.day > s2.blockade.untilDay) {
              notes.push("Blockade of " + s2.blockade.name + " ends — fleet recalled");
              s2.blockade = null;
            } else {
              gm.treasury += me2.gdp * 0.004 * clamp(s2.fleet / 30, 0.3, 1.6);
              var war = (gm.wars || []).find(function (w) { return w.enemy === s2.blockade.id; });
              if (war) {
                war.progress = clamp((war.progress || 0) + 2.2, 0, 100);
                war.enemyProgress = clamp((war.enemyProgress || 0) - 1.4, 0, 100);
                if (war.supply != null) war.supply = clamp(war.supply - 3, 5, 100);
              }
              if (gm.aiArmy && gm.aiArmy[s2.blockade.id])
                gm.aiArmy[s2.blockade.id] = Math.max(4, gm.aiArmy[s2.blockade.id] * 0.995);
            }
          }
          /* toll income */
          routesOf(gm).forEach(function (r) {
            var lvl = (s2.tolls || {})[r.id] || 0;
            if (lvl) gm.treasury += me2.gdp * 0.0016 * lvl * routeControl(gm, r) / 50;
          });
          /* wonder bonuses */
          (s2.wonders || []).forEach(function (wid) {
            var w = wondersOf(gm).find(function (x) { return x.id === wid; });
            if (!w) return;
            if (w.fx.inc) gm.treasury += w.fx.inc * me2.gdp / 12;
            if (w.fx.approval) gm.approval = clamp(gm.approval + w.fx.approval * 0.34, 0, 100);
            if (w.fx.stability) gm.stability = clamp((gm.stability || 60) + w.fx.stability * 0.34, 0, 100);
            if (w.fx.army) gm.army = Math.max(1, gm.army + w.fx.army * 0.34);
          });
          /* crisis burn */
          if (s2.crisis) {
            var sev = s2.crisis.severity || 1;
            gm.treasury = Math.max(0, gm.treasury - me2.gdp * 0.006 * sev);
            gm.approval = clamp(gm.approval - 0.9 * sev, 0, 100);
            gm.stability = clamp((gm.stability || 60) - 0.6 * sev, 0, 100);
            if (s2.crisis.kind === "plague") gm.army = Math.max(1, gm.army * (1 - 0.008 * sev));
            if (gm.day >= s2.crisis.untilDay) {
              notes.push("☠ " + s2.crisis.title + " passes — the realm endures");
              log9(gm, "☠ " + s2.crisis.title + " passes");
              s2.crisis = null;
            }
          }
        }
        /* wonder construction */
        if (s2.wonderProject) {
          s2.wonderProject.daysLeft -= months * 30;
          if (s2.wonderProject.daysLeft <= 0) {
            s2.wonders.push(s2.wonderProject.id);
            gm.approval = clamp(gm.approval + 4, 0, 100);
            Object.keys(gm.relations).forEach(function (id) {
              if (id !== gm.countryId) gm.relations[id] = clamp((gm.relations[id] || 0) + 2, -100, 100);
            });
            notes.push("🏛 Great work complete: " + s2.wonderProject.name);
            log9(gm, "🏛 Great work complete: " + s2.wonderProject.name);
            s2.wonderProject = null;
          }
        }
        s2.lastTickDay = (s2.lastTickDay || 0) + months * 30;
        return notes.length ? notes[notes.length - 1] : undefined;
      });
      watcherBusy = false;
    }
  }

  /* ================= map detail loop ================= */
  var FORESTS = [
    ["Black Forest", 8.2, 48.3, 1.6], ["Ardennes", 5.6, 50.1, 1.2],
    ["Białowieża", 23.8, 52.7, 1.1], ["Taiga", 95, 62, 14], ["Taiga", 130, 64, 12],
    ["Congo Rainforest", 22, 0.5, 6], ["Amazonia", -63, -4, 9],
    ["Anatolian Pines", 31.5, 38.6, 2.2], ["Zagros Oaks", 47.5, 34.5, 2.4],
    ["Western Ghats", 76, 13, 2.6], ["Burmese Teak", 95.5, 19, 2.4],
    ["Sichuan Basin", 105, 30.5, 2.6], ["Appalachian Forest", -79, 38, 3],
    ["Great Lakes Forest", -88, 46.5, 3.4], ["Borneo Rainforest", 114, 1, 3.4],
    ["New Guinea Jungle", 141, -4.5, 3.2], ["Atlas Cedars", -5.5, 33.4, 1.4],
    ["Carpathian Pines", 24.5, 47.6, 1.8], ["Balkan Forests", 21.5, 42.8, 1.8]
  ];
  var DESERTS = [
    ["S A H A R A", 8, 23.5], ["Arabian Desert", 45, 22], ["Gobi", 105, 42.5],
    ["Karakum", 60, 39], ["Thar", 71, 27], ["Kalahari", 22, -24],
    ["Namib", 15, -23], ["Atacama", -69.5, -23], ["Great Victoria Desert", 128, -29.5],
    ["Taklamakan", 82, 41], ["Syrian Desert", 39, 33], ["Patagonian Steppe", -69, -45],
    ["Eurasian Steppe", 55, 50], ["Mongolian Steppe", 108, 47.5]
  ];
  var LAKES = [
    ["Caspian Sea", 51, 42.5], ["Aral Sea", 60, 45], ["Lake Victoria", 33, -1],
    ["Lake Tanganyika", 29.5, -6], ["Lake Baikal", 108, 53.5], ["Great Lakes", -85, 44.5],
    ["Lake Chad", 14.5, 13], ["Lake Balkhash", 75, 46], ["Dead Sea", 35.5, 31.3],
    ["Lake Van", 42.8, 38.6], ["Lake Tuz", 33.3, 38.8]
  ];
  var STRAITS = [
    ["Bosporus", 29.05, 41.2], ["Dardanelles", 26.4, 40.2], ["Gibraltar", -5.4, 35.9],
    ["Bab el-Mandeb", 43.4, 12.5], ["Hormuz", 56.3, 26.5], ["Malacca", 100.5, 4.5],
    ["Bering Strait", -169, 66], ["Øresund", 12.8, 55.9], ["Messina", 15.6, 38.2],
    ["Sunda Strait", 105.8, -5.9]
  ];
  var VOLCANOES = [
    ["Vesuvius", 14.43, 40.82], ["Etna", 14.99, 37.75], ["Ararat", 44.3, 39.7],
    ["Damavand", 52.1, 35.95], ["Kilimanjaro", 37.35, -3.07], ["Fuji", 138.73, 35.36],
    ["Krakatoa", 105.42, -6.1], ["Cotopaxi", -78.44, -0.68], ["Popocatépetl", -98.62, 19.02],
    ["Hekla", -19.7, 63.98], ["Erciyes", 35.45, 38.53], ["Tendürek", 43.87, 39.37]
  ];
  var RANGES9 = [
    ["Apennines", [[8, 44.5], [12, 42.5], [15.5, 40.5], [16.2, 39]]],
    ["Balkan Mountains", [[20, 43.5], [23, 42.8], [26, 42.7]]],
    ["Pontic Mountains", [[32, 41.8], [36, 41.2], [40, 40.9]]],
    ["Elburz", [[49, 36.8], [52, 36], [55, 36.8]]],
    ["Sulaiman Range", [[66.5, 31], [69.5, 30.5], [70.5, 32.5]]],
    ["Karakoram", [[73, 36], [77, 35.5], [80, 34.5]]],
    ["Kunlun", [[80, 36], [88, 36], [95, 35.5]]],
    ["Qinling", [[106, 34], [110, 34], [113, 33.5]]],
    ["Dinaric Alps", [[15, 45], [18, 43.5], [20, 42.3]]],
    ["Anti-Atlas", [[-9, 30], [-6, 30.5], [-3, 31.5]]],
    ["Ahaggar", [[5, 23], [7, 23.5], [9, 24]]],
    ["Tibesti", [[16, 20.5], [18, 21], [20, 21.5]]]
  ];
  var SEA_LANES = [
    [[28.97, 41.01], [23, 36], [15, 38], [12.34, 45.44]],
    [[31.24, 30.06], [24, 34.5], [19, 40], [12.34, 45.44]],
    [[-9.14, 38.72], [-6, 36], [3, 38.5], [10, 37], [19, 35], [28, 33], [35.5, 33.9]],
    [[43.4, 12.5], [55, 15], [65, 20], [72.8, 19.1]],
    [[72.8, 19.1], [80.27, 13.08], [90.4, 23.8], [97, 8], [103.85, 1.29]],
    [[-17.45, 14.72], [-9.14, 38.72], [-0.13, 51.51]],
    [[18.42, -33.92], [39.28, -6.79], [55, 12], [72.8, 19.1]]
  ];
  var overlay9 = document.createElement("canvas");
  overlay9.id = "sv9-overlay";
  overlay9.style.cssText = "position:fixed;inset:0;z-index:27;pointer-events:none";
  document.body.appendChild(overlay9);
  var lastCam9 = "", lastDraw9 = 0;
  function drawMap9() { /* v18 one-canvas: overlay off */ return;
    var hud = document.querySelector(".hud-bar");
    var api = window.__SV_MAP_API__;
    if (!hud || !api || !api.camera || document.querySelector(".game-panel,.pc-overlay") ||
        document.body.classList.contains("sv7-q-low")) { overlay9.style.display = "none"; return; }
    var cam = api.camera();
    var now = performance.now();
    var camKey = [cam.lon.toFixed(2), cam.lat.toFixed(2), cam.z.toFixed(2), cam.w, cam.h].join("|");
    if (camKey === lastCam9 && now - lastDraw9 < 900) return;
    lastCam9 = camKey; lastDraw9 = now;
    var W = window.innerWidth, H = window.innerHeight;
    if (overlay9.width !== W || overlay9.height !== H) { overlay9.width = W; overlay9.height = H; }
    overlay9.style.display = "block";
    var d = overlay9.getContext("2d"); if (!d) return;
    d.clearRect(0, 0, W, H);
    var z = cam.z;
    function X(lon) { return W / 2 + (lon - cam.lon) * z; }
    function Y(lat) { return H / 2 - (lat - cam.lat) * z; }
    function on(x, y) { return x > 66 && x < W - 24 && y > 68 && y < H - 96; }
    var g = game(), pack = packOf(g);
    var year = pack ? pack.startYear + Math.floor(((g && g.day) || 0) / 365) : 2026;
    var terra = pack && pack.mode === "empire" && year < 1492;
    function unknown(lon, lat) { return terra && (lon < -28 || (lon > 110 && lat < -8)); }
    function label(text, lon, lat, font, fill) {
      if (unknown(lon, lat)) return;
      var x = X(lon), y = Y(lat);
      if (!on(x, y)) return;
      d.font = font; d.textAlign = "center"; d.textBaseline = "middle";
      d.lineWidth = 3; d.strokeStyle = "rgba(255,248,226,0.85)"; d.lineJoin = "round";
      d.strokeText(text, x, y);
      d.fillStyle = fill; d.fillText(text, x, y);
    }

    /* extra relief ranges */
    if (z > 2.4) {
      RANGES9.forEach(function (rg) {
        var pts = rg[1];
        for (var si = 0; si < pts.length - 1; si++) {
          var a = pts[si], b = pts[si + 1];
          var steps = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.15));
          for (var q = 0; q < steps; q++) {
            var f = (q + 0.5) / steps;
            var h = hashN(rg[0] + si + ":" + q);
            var lon = a[0] + (b[0] - a[0]) * f + ((h % 10) - 5) * 0.06;
            var lat = a[1] + (b[1] - a[1]) * f + (((h >> 4) % 10) - 5) * 0.05;
            var x = X(lon), y = Y(lat);
            if (x < 58 || x > W - 14 || y < 62 || y > H - 88) continue;
            var ph = clamp(5 + z * 1.15, 7, 17) * (0.75 + (h % 40) / 80);
            var pw = ph * 0.72;
            d.fillStyle = "rgba(96,74,52,0.50)";
            d.beginPath(); d.moveTo(x - pw, y + ph * 0.42); d.lineTo(x, y - ph * 0.58);
            d.lineTo(x, y + ph * 0.42); d.closePath(); d.fill();
            d.fillStyle = "rgba(186,158,116,0.55)";
            d.beginPath(); d.moveTo(x, y - ph * 0.58); d.lineTo(x + pw, y + ph * 0.42);
            d.lineTo(x, y + ph * 0.42); d.closePath(); d.fill();
            d.fillStyle = "rgba(255,252,246,0.92)";
            d.beginPath(); d.moveTo(x - pw * 0.34, y - ph * 0.24); d.lineTo(x, y - ph * 0.58);
            d.lineTo(x + pw * 0.34, y - ph * 0.24); d.lineTo(x, y - ph * 0.14); d.closePath(); d.fill();
          }
        }
        if (z > 99) label(rg[0], pts[1][0], pts[1][1] - 1.1, /* v13 owns extra range names */
          "italic 800 " + Math.round(clamp(8 + z * 0.55, 10, 13)) + "px Georgia,serif",
          "rgba(90,64,36,0.95)");
      });
    }

    /* forests: clustered pine glyphs */
    if (z > 3.0) {
      FORESTS.forEach(function (fo, fi) {
        if (unknown(fo[1], fo[2])) return;
        var count = Math.round(fo[3] * 7);
        for (var i = 0; i < count; i++) {
          var h = hashN("forest" + fi + ":" + i);
          var lon = fo[1] + ((h % 100) / 100 - 0.5) * fo[3] * 1.9;
          var lat = fo[2] + (((h >> 7) % 100) / 100 - 0.5) * fo[3] * 1.15;
          var x = X(lon), y = Y(lat);
          if (!on(x, y)) continue;
          var th = clamp(4.5 + z * 0.8, 6, 12) * (0.8 + (h % 40) / 100);
          d.fillStyle = "rgba(34,92,52,0.62)";
          d.beginPath();
          d.moveTo(x, y - th); d.lineTo(x + th * 0.34, y - th * 0.25);
          d.lineTo(x + th * 0.18, y - th * 0.25); d.lineTo(x + th * 0.42, y + th * 0.3);
          d.lineTo(x - th * 0.42, y + th * 0.3); d.lineTo(x - th * 0.18, y - th * 0.25);
          d.lineTo(x - th * 0.34, y - th * 0.25); d.closePath(); d.fill();
          d.fillStyle = "rgba(90,64,36,0.8)";
          d.fillRect(x - 0.8, y + th * 0.3, 1.6, th * 0.28);
        }
        if (z > 16) label(fo[0], fo[1], fo[2] - fo[3] * 0.75,
          "italic 700 10.5px Georgia,serif", "rgba(24,74,42,0.95)");
      });
    }

    /* desert / steppe / lake / strait names */
    if (z > 2.8 && z < 8.5) DESERTS.forEach(function (x) {
      label(x[0], x[1], x[2], "italic 800 " + Math.round(clamp(9 + z * 0.7, 11, 15)) + "px Georgia,serif",
        "rgba(146,102,44,0.92)");
    });
    if (z > 8) LAKES.forEach(function (x) {
      label(x[0], x[1], x[2], "italic 700 10.5px Georgia,serif", "rgba(18,84,120,0.95)");
    });
    if (z > 99) STRAITS.forEach /* v15 owns strait labels; no duplicates */(function (x) {
      label(x[0], x[1], x[2] - 0.7, "italic 700 10px Georgia,serif", "rgba(13,90,116,0.95)");
    });

    /* volcanoes */
    if (z > 6.5) VOLCANOES.forEach(function (v) {
      if (unknown(v[1], v[2])) return;
      var x = X(v[1]), y = Y(v[2]);
      if (!on(x, y)) return;
      d.fillStyle = "rgba(120,60,40,0.85)";
      d.beginPath(); d.moveTo(x - 8, y + 6); d.lineTo(x - 2.5, y - 6);
      d.lineTo(x + 2.5, y - 6); d.lineTo(x + 8, y + 6); d.closePath(); d.fill();
      d.fillStyle = "rgba(255,120,40,0.95)";
      d.beginPath(); d.ellipse(x, y - 6, 2.6, 1.4, 0, 0, 7); d.fill();
      d.strokeStyle = "rgba(120,120,120,0.55)"; d.lineWidth = 1.6; d.lineCap = "round";
      d.beginPath(); d.moveTo(x, y - 8);
      d.quadraticCurveTo(x + 3, y - 14, x + 1, y - 19); d.stroke();
      if (z > 99) label(v[0], v[1], v[2] - 1.15, /* v15 owns volcano labels */ "italic 700 10px Georgia,serif", "rgba(120,60,40,0.95)");
    });

    /* sea lanes */
    if (z > 2.2 && z < 9) {
      d.strokeStyle = "rgba(13,90,116,0.42)"; d.lineWidth = 1.7; d.lineCap = "round";
      d.setLineDash([2, 7]); d.lineDashOffset = -(Date.now() / 1000) * 14;
      SEA_LANES.forEach(function (lane) {
        if (terra && lane.some(function (p) { return p[0] < -28; })) return;
        d.beginPath();
        lane.forEach(function (p, i) {
          var x = X(p[0]), y = Y(p[1]);
          if (i === 0) d.moveTo(x, y); else d.lineTo(x, y);
        });
        d.stroke();
      });
      d.setLineDash([]);
    }

    if (!g || !pack) return;
    var s = g.sv9 || {};
    var meCap = capital(pack.id, g.countryId);
    var cx = X(meCap[1]), cy = Y(meCap[2]);

    /* toll route nodes */
    if (z > 3.2) routesOf(g).forEach(function (r) {
      if (unknown(r.lon, r.lat)) return;
      var x = X(r.lon), y = Y(r.lat);
      if (!on(x, y)) return;
      var lvl = (s.tolls || {})[r.id] || 0;
      d.fillStyle = lvl ? "rgba(201,162,39,0.95)" : "rgba(255,248,226,0.75)";
      d.strokeStyle = "rgba(90,64,18,0.9)"; d.lineWidth = 1.3;
      d.beginPath(); d.arc(x, y, lvl ? 6.5 : 4.5, 0, 7); d.fill(); d.stroke();
      d.fillStyle = "#33270e"; d.font = "900 8.5px Georgia,serif";
      d.textAlign = "center"; d.textBaseline = "middle";
      d.fillText(lvl ? String(lvl) : "·", x, y + 0.5);
    });

    /* your fleet at anchor off the capital */
    if ((s.fleet || 0) > 0 && on(cx, cy)) {
      var fx = cx + 20, fy = cy + 16;
      d.fillStyle = "rgba(7,56,74,0.92)";
      d.beginPath(); d.arc(fx, fy, 11, 0, 7); d.fill();
      d.strokeStyle = "#f6dc8a"; d.lineWidth = 1.8; d.stroke();
      d.fillStyle = "#ffe9a3"; d.font = "900 11px Georgia,serif";
      d.textAlign = "center"; d.textBaseline = "middle";
      d.fillText("⚓", fx, fy + 0.5);
      d.font = "900 9.5px Georgia,serif";
      d.fillText(String(Math.round(s.fleet)), fx, fy + 17);
    }

    /* blockade ring */
    if (s.blockade) {
      var bc = capital(pack.id, s.blockade.id);
      var bx = X(bc[1]), by = Y(bc[2]);
      if (on(bx, by)) {
        var pulse = 0.5 + 0.5 * Math.sin(Date.now() / 900);
        d.strokeStyle = "rgba(13,90,116," + (0.65 + pulse * 0.3).toFixed(2) + ")";
        d.lineWidth = 2.6; d.setLineDash([7, 5]);
        d.beginPath(); d.arc(bx, by, 24 + pulse * 4, 0, 7); d.stroke(); d.setLineDash([]);
        label("⚓ blockade", bc[1], bc[2] - 2.6, "900 10.5px Georgia,serif", "rgba(7,56,74,0.97)");
      }
    }

    /* spy markers */
    Object.keys(s.spies || {}).forEach(function (id) {
      var c = capital(pack.id, id);
      var x = X(c[1]) - 18, y = Y(c[2]) - 14;
      if (!on(x, y)) return;
      d.fillStyle = "rgba(51,39,14,0.9)";
      d.beginPath(); d.arc(x, y, 8.5, 0, 7); d.fill();
      d.strokeStyle = "#c9a227"; d.lineWidth = 1.4; d.stroke();
      d.fillStyle = "#f6dc8a"; d.font = "900 9px Georgia,serif";
      d.textAlign = "center"; d.textBaseline = "middle";
      d.fillText("🕵", x, y + 0.5);
    });

    /* crisis shading over the capital */
    if (s.crisis && on(cx, cy)) {
      var gr = d.createRadialGradient(cx, cy, 4, cx, cy, 64);
      gr.addColorStop(0, "rgba(176,40,28,0.30)");
      gr.addColorStop(1, "rgba(176,40,28,0)");
      d.fillStyle = gr; d.beginPath(); d.arc(cx, cy, 64, 0, 7); d.fill();
      label("☠ " + s.crisis.title, meCap[1], meCap[2] + 3.4,
        "900 11px Georgia,serif", "rgba(124,36,26,0.97)");
    }

    /* hotseat rival marker */
    if (s.hotseat && s.hotseat.on) {
      var other = s.hotseat.players[1 - s.hotseat.turn];
      var oc = capital(pack.id, other.countryId);
      var ox = X(oc[1]), oy = Y(oc[2]);
      if (on(ox, oy)) {
        d.strokeStyle = "rgba(246,220,138,0.95)"; d.lineWidth = 2.4; d.setLineDash([4, 4]);
        d.beginPath(); d.arc(ox, oy, 20, 0, 7); d.stroke(); d.setLineDash([]);
        label("👥 " + other.countryName, oc[1], oc[2] - 2.9,
          "900 10.5px Georgia,serif", "rgba(90,64,18,0.97)");
      }
    }
  }

  /* ================= mount + loops ================= */
  function mountButton() {
    if (document.getElementById("sv9-btn")) return true;
    var tools = document.getElementById("sv6-tools");
    if (!tools) return false;
    var btn = document.createElement("button");
    btn.id = "sv9-btn"; btn.type = "button";
    btn.className = "sv6-btn";
    btn.textContent = "⚓";
    btn.title = "Realm Systems — fleet, spies, tolls, wonders, hotseat";
    btn.setAttribute("aria-label", "Realm Systems: fleet, spies, trade tolls, wonders, hotseat, tutorial");
    btn.addEventListener("click", function () { openPanel("fleet"); });
    var row = tools.querySelector(":scope > div:last-of-type");
    (row || tools).appendChild(btn);
    return true;
  }
  if (!mountButton()) {
    var tries = 0;
    var mountTimer = setInterval(function () {
      if (mountButton() || ++tries > 40) clearInterval(mountTimer);
    }, 500);
  }
  setInterval(function () {
    try { watcher(); } catch (e) {}
  }, 2200);
  setInterval(function () {
    if (document.hidden) return;
    try { mountButton(); } catch (e) {}
    try { drawMap9(); } catch (e) {}
  }, 200);

  window.__SOVEREIGN_PASSC9__ = {
    stamp: "v-passc-9",
    eras: Object.keys(packs),
    realms1299: packs.e1299 ? packs.e1299.countries.length : 0,
    realms1566: packs.e1566 ? packs.e1566.countries.length : 0,
    openPanel: openPanel,
    passTurn: passTurn
  };
})();

