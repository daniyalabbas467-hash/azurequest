
/* SOVEREIGN v-passc-13 — Loop 13: the painted living map.
   Biome pigment, coast foam & shallows, river deltas, snow ranges,
   city growth skylines, roads & ports, seasonal palette, bright
   regional weather, hatched war fronts + siege rings, collision-free
   label tiers, zoom-scaled pins. Fixes: advisor briefing auto-snooze
   timeout with fat tap targets; rankings rows tap-to-fly to capital. */
(function () {
  "use strict";
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hashN(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
  function bridge() { return window.__SOVEREIGN_BRIDGE__ || null; }
  function game() { var b = bridge(); try { return b && b.get ? b.get() : null; } catch (e) { return null; } }
  function packOf(g) { var b = bridge(); return g && b && b.packs ? b.packs[g.packId] || null : null; }
  function capital(packId, id) { try { return window.y1(packId, id); } catch (e) { return ["Capital", 0, 0]; } }

  /* biome fields: [name, lon, lat, rx, ry, spring, summer, autumn, winter] */
  var BIOMES = [
    ["sahara", 8, 23, 30, 9, "232,196,120", "240,205,125", "228,182,105", "235,205,140"],
    ["arabia", 45, 23, 13, 7, "233,200,132", "242,210,140", "230,190,118", "236,208,150"],
    ["steppe", 62, 48, 42, 7, "150,205,110", "205,200,110", "215,165,90", "225,232,240"],
    ["siberia", 105, 63, 55, 9, "170,215,175", "140,200,130", "205,170,105", "240,248,252"],
    ["canada", -102, 56, 34, 9, "165,210,165", "135,195,125", "210,165,95", "242,248,252"],
    ["amazon", -63, -4, 17, 8, "70,175,95", "55,165,85", "85,170,90", "70,175,95"],
    ["congo", 22, 0, 13, 8, "75,180,100", "60,170,90", "90,175,95", "75,180,100"],
    ["seasia", 104, 16, 12, 9, "85,190,110", "70,185,100", "120,190,105", "95,190,120"],
    ["india", 78, 21, 10, 10, "140,205,115", "190,205,110", "205,180,100", "150,205,130"],
    ["europe", 14, 48, 22, 7, "130,205,125", "155,205,115", "220,165,95", "232,240,245"],
    ["anatolia", 33, 39, 11, 4, "165,205,120", "215,200,120", "220,175,105", "225,235,240"],
    ["persia", 53, 32, 11, 6, "215,195,125", "232,200,130", "222,185,112", "228,210,150"],
    ["outback", 133, -25, 15, 7, "228,180,115", "238,190,120", "230,175,110", "232,190,130"],
    ["pampas", -63, -34, 10, 8, "150,205,120", "200,205,125", "215,180,110", "170,205,140"],
    ["prairie", -100, 42, 20, 8, "150,210,120", "215,205,120", "225,175,100", "235,240,245"],
    ["sahel", 8, 13, 28, 5, "175,205,115", "215,200,115", "220,185,105", "190,205,130"],
    ["maghreb", 2, 32, 16, 4, "180,205,125", "220,200,125", "215,180,110", "195,210,140"],
    ["china", 112, 32, 16, 10, "135,205,125", "165,205,120", "220,175,105", "230,238,242"],
    ["japan", 138, 37, 5, 6, "150,210,145", "120,200,130", "230,160,110", "240,246,250"],
    ["eastafrica", 37, -3, 10, 11, "160,205,120", "205,200,120", "215,180,105", "175,205,135"]
  ];
  /* coast anchors: [lon,lat] foam + shallows */
  var COASTS = [[28.97,41],[12.3,45.4],[31.2,30.1],[35.5,33.9],[-9.1,38.7],[-0.1,51.5],[72.8,19.1],[80.3,13.1],[90.4,23.8],[103.9,1.3],[121.5,31.2],[139.7,35.7],[18.4,-33.9],[39.3,-6.8],[-17.5,14.7],[3.4,6.5],[-58.4,-34.6],[-74,40.7],[-118.2,34.1],[55.3,25.2],[67,24.9],[114.2,22.3],[151.2,-33.9],[174.8,-36.8],[-43.2,-22.9],[-70.7,-33.4],[31.05,-29.86],[44.4,15.5],[58.4,23.6],[35.15,42.03],[23.7,38],[19.9,41.3],[30.3,59.9],[20.51,54.71],[126.9,37.6],[100.5,13.8],[106.7,10.8],[79.9,6.9],[41.64,41.65],[49.9,40.4],[-96.13,19.2],[-79.5,8.9],[9.99,53.55],[4.9,52.4],[10.7,59.9],[18.1,59.3],[24.9,60.2],[-0.38,39.47],[0.11,49.49],[8.93,44.41],[32.57,-25.97],[39.66,-4.05],[31,-29.9]];
  /* delta mouths: [name,lon,lat,spread] */
  var DELTAS = [["Nile",31,31.5,1.6],["Danube",29.7,45.3,1.2],["Ganges",89,22.2,2],["Indus",67.4,24.2,1.4],["Mekong",107,10,1.6],["Irrawaddy",95.2,16,1.3],["Yangtze",121.8,31.2,1.3],["Yellow R.",119,37.8,1.2],["Niger",6.2,4.5,1.5],["Congo",12.5,-5.8,1.1],["Amazon",-50,-1.5,2.2],["Mississippi",-89.2,29.2,1.5],["Paraná",-58.5,-34,1.3],["Volga",47.5,46,1.2],["Euphrates",48.5,30.2,1.2],["Zambezi",36.5,-18,1.2],["Murray",139.5,-35.5,1],["Ob",66.5,66.5,1.6],["Lena",127,72.5,1.8],["Mackenzie",-135,68.5,1.6],["Rhine",6,51.9,1],["Po",12.3,45,1],["Brahmaputra",91,22.5,1.6],["Orinoco",-62,9.5,1.4]];
  /* extra named ranges with snow: [name, pts, labelLon, labelLat, snow 0-1] */
  var RANGES13 = [
    ["Karakoram",[[72,36.5],[76,35.8],[79,35.5]],75.5,37.4,.95],
    ["Pamir",[[70,38.5],[73,38],[75,37.5]],72.5,39.3,.9],
    ["Kunlun",[[76,36],[84,36],[92,36.5]],84,37.6,.85],
    ["Sulaiman",[[69,31],[70,29],[67,27]],66.2,29.5,.45],
    ["Pontic",[[30,41.5],[36,41],[41,41.2]],35.5,42.4,.6],
    ["Balkan",[[20,43],[24,42.8],[28,42.7]],24,44,.55],
    ["Apennines",[[8,44.5],[12,42.5],[16,40]],13.5,43.6,.5],
    ["Sierra Nevada",[[-120,39],[-118.5,37],[-117,35]],-122.5,37,.7],
    ["Cascades",[[-122,46],[-121.8,44],[-122,42]],-124.5,44,.75],
    ["Alaska Range",[[-152,63],[-148,63.2],[-144,62.5]],-148,64.4,.95],
    ["Tibesti",[[16,21],[18.5,20.5],[21,20]],18.5,22.2,.1],
    ["Kilimanjaro",[[37.3,-3.1]],39.6,-2.6,.9],
    ["Great Dividing",[[145,-37],[149,-30],[146,-20]],142.5,-28,.25],
    ["Southern Alps",[[168,-45.5],[170,-43.5],[172,-42]],166.5,-43.8,.9],
    ["Japanese Alps",[[137.5,36.5],[138.5,36]],135.8,37.6,.7],
    ["Dinaric Alps",[[15,45],[19,43],[21,41.5]],17,46,.55],
    ["Elburz",[[48,36.5],[52,36],[56,36.5]],52,37.5,.7],
    ["Kopet Dag",[[54,38],[58,38],[61,37.5]],57.5,39.2,.4]
  ];
  var PORTS13 = COASTS.slice(0, 34);

  var overlay = document.createElement("canvas");
  overlay.id = "sv13-overlay";
  overlay.style.cssText = "position:fixed;inset:0;z-index:25;pointer-events:none;display:none";
  document.body.appendChild(overlay);
  var lastKey = "", weatherTick = 0;

  function draw() {
    var hud = document.querySelector(".hud-bar");
    var api = window.__SV_MAP_API__;
    if (!hud || !api || !api.camera ||
        document.querySelector(".game-panel,.pc-overlay,.sv12-modal,.sv11-modal") ||
        document.querySelector('[role="dialog"][aria-label="Advisor briefing"]')) {
      overlay.style.display = "none"; return;
    }
    var cam = api.camera(), g = game(), pack = packOf(g);
    if (g && g.sv12 && g.sv12.mapDetail === false) { overlay.style.display = "none"; return; }
    weatherTick = Math.floor(Date.now() / 2400);
    var key = [cam.lon.toFixed(2), cam.lat.toFixed(2), cam.z.toFixed(2), g ? g.day : 0,
      g ? g.countryId : "", g ? (g.wars || []).length : 0, weatherTick,
      window.innerWidth, window.innerHeight].join("|");
    if (key === lastKey) return;
    lastKey = key;
    var W = window.innerWidth, H = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (overlay.width !== Math.round(W * dpr) || overlay.height !== Math.round(H * dpr)) {
      overlay.width = Math.round(W * dpr); overlay.height = Math.round(H * dpr);
      overlay.style.width = W + "px"; overlay.style.height = H + "px";
    }
    overlay.style.display = "block";
    var d = overlay.getContext("2d"); if (!d) return;
    d.setTransform(dpr, 0, 0, dpr, 0, 0);
    d.clearRect(0, 0, W, H);
    var z = cam.z;
    function X(lon) { return W / 2 + (lon - cam.lon) * z; }
    function Y(lat) { return H / 2 - (lat - cam.lat) * z; }
    function on(x, y, m) { m = m || 0; return x > 54 - m && x < W - 14 + m && y > 58 - m && y < H - 84 + m; }
    var day = g ? (g.day || 0) : 0;
    var doy = ((day % 365) + 365) % 365;
    var season = doy < 80 || doy > 340 ? 3 : doy < 172 ? 0 : doy < 264 ? 1 : 2; /* winter spring summer autumn (N) */
    var year = pack ? pack.startYear + Math.floor(day / 365) : 2026;
    var terra = pack && pack.mode === "empire" && year < 1492;
    var placed = [];
    function labelFree(x, y, w) {
      for (var i = 0; i < placed.length; i++) {
        var p = placed[i];
        if (Math.abs(p[0] - x) < (p[2] + w) / 2 + 6 && Math.abs(p[1] - y) < 17) return false;
      }
      placed.push([x, y, w]); return true;
    }
    function text(t, x, y, size, color, italic) {
      d.font = (italic ? "italic " : "") + "800 " + size + "px Georgia,serif";
      var w = d.measureText(t).width;
      if (!labelFree(x, y, w)) return false;
      d.textAlign = "center"; d.textBaseline = "middle"; d.lineJoin = "round";
      d.lineWidth = 3; d.strokeStyle = "rgba(255,248,226,0.88)";
      d.strokeText(t, x, y); d.fillStyle = color; d.fillText(t, x, y);
      return true;
    }

    /* ---- 1. painted biome pigment (brush dabs, seasonal) ---- */
    if (z > 1.6) {
      var dabCap = z < 3 ? 26 : z < 6 ? 44 : 64;
      BIOMES.forEach(function (b, bi) {
        if (terra && (b[1] < -28 || (b[1] > 110 && b[2] < -8))) return;
        var cx = X(b[1]), cy = Y(b[2]);
        if (cx < -b[3] * z || cx > W + b[3] * z || cy < -b[4] * z || cy > H + b[4] * z) return;
        var sIdx = b[2] < 0 ? (season + 2) % 4 : season; /* southern seasons flip */
        var rgb = b[5 + sIdx];
        for (var i = 0; i < dabCap; i++) {
          var h = hashN(b[0] + ":" + i);
          var ang = (h % 628) / 100, rad = Math.sqrt(((h >> 6) % 100) / 100);
          var lon = b[1] + Math.cos(ang) * rad * b[3];
          var lat = b[2] + Math.sin(ang) * rad * b[4];
          var x = X(lon), y = Y(lat);
          if (!on(x, y, 30)) continue;
          var r = clamp(z * (1.1 + (h % 40) / 22), 5, 30);
          var gr = d.createRadialGradient(x, y, 1, x, y, r);
          gr.addColorStop(0, "rgba(" + rgb + "," + (0.10 + (h % 10) / 90) + ")");
          gr.addColorStop(1, "rgba(" + rgb + ",0)");
          d.fillStyle = gr;
          d.beginPath(); d.ellipse(x, y, r, r * 0.55, (h % 50) / 50, 0, 7); d.fill();
        }
        /* speckle grain at close zoom */
        if (z > 5) {
          d.fillStyle = "rgba(" + rgb + ",0.35)";
          for (var s2 = 0; s2 < 70; s2++) {
            var hh = hashN(b[0] + "g" + s2);
            var gx = X(b[1] + (((hh % 200) / 100) - 1) * b[3]);
            var gy = Y(b[2] + ((((hh >> 8) % 200) / 100) - 1) * b[4]);
            if (!on(gx, gy)) continue;
            d.beginPath(); d.arc(gx, gy, 1 + (hh % 3) * 0.5, 0, 7); d.fill();
          }
        }
      });
    }

    /* ---- 2. coast shallows + foam ---- */
    if (z > 2.2) {
      COASTS.forEach(function (c, ci) {
        if (terra && (c[0] < -28 || (c[0] > 110 && c[1] < -8))) return;
        var x = X(c[0]), y = Y(c[1]);
        if (!on(x, y, 60)) return;
        var r = clamp(z * 2.4, 9, 44);
        var gr = d.createRadialGradient(x, y, r * 0.2, x, y, r);
        gr.addColorStop(0, "rgba(150,225,240,0.20)");
        gr.addColorStop(0.75, "rgba(120,205,235,0.10)");
        gr.addColorStop(1, "rgba(120,205,235,0)");
        d.fillStyle = gr;
        d.beginPath(); d.ellipse(x, y, r, r * 0.62, (ci % 7) / 7, 0, 7); d.fill();
        if (z > 3.4) {
          d.strokeStyle = "rgba(255,255,255,0.75)"; d.lineWidth = 1.6; d.lineCap = "round";
          for (var k = 0; k < 5; k++) {
            var hh = hashN("foam" + ci + ":" + k + ":" + weatherTick);
            var a0 = (hh % 628) / 100, rr = r * (0.42 + (k % 3) * 0.16);
            d.beginPath(); d.arc(x, y, rr, a0, a0 + 0.55 + (hh % 40) / 80); d.stroke();
          }
        }
      });
    }

    /* ---- 3. river deltas: sediment fans ---- */
    if (z > 3) {
      DELTAS.forEach(function (dl) {
        if (terra && (dl[1] < -28 || (dl[1] > 110 && dl[2] < -8))) return;
        var x = X(dl[1]), y = Y(dl[2]);
        if (!on(x, y, 40)) return;
        var spread = clamp(z * dl[3] * 1.5, 8, 40);
        var gr = d.createRadialGradient(x, y, 1, x, y, spread);
        gr.addColorStop(0, "rgba(190,215,150,0.34)");
        gr.addColorStop(1, "rgba(190,215,150,0)");
        d.fillStyle = gr;
        d.beginPath(); d.ellipse(x, y, spread, spread * 0.6, 0.3, 0, 7); d.fill();
        d.strokeStyle = "rgba(46,120,165,0.65)"; d.lineWidth = clamp(z * 0.22, 1, 2.4); d.lineCap = "round";
        for (var k = -3; k <= 3; k++) {
          d.beginPath(); d.moveTo(x, y - spread * 0.35);
          d.quadraticCurveTo(x + k * spread * 0.16, y + spread * 0.1, x + k * spread * 0.3, y + spread * 0.5);
          d.stroke();
        }
        if (z > 6.5) text(dl[0] + " delta", x, y + spread * 0.72, 10, "rgba(24,92,72,0.95)", true);
      });
    }

    /* ---- 4. named snow ranges (extra spine) ---- */
    if (z > 2.4) {
      RANGES13.forEach(function (rg) {
        var pts = rg[1];
        var segs = pts.length > 1 ? pts.length - 1 : 1;
        for (var s3 = 0; s3 < segs; s3++) {
          var a = pts[s3], b = pts[Math.min(s3 + 1, pts.length - 1)];
          var dist = Math.max(1.2, Math.hypot(b[0] - a[0], b[1] - a[1]));
          var steps = Math.max(2, Math.round(dist / 1.05));
          for (var q = 0; q < steps; q++) {
            var f = pts.length > 1 ? (q + 0.5) / steps : 0.5;
            var h = hashN(rg[0] + s3 + ":" + q);
            var x = X(a[0] + (b[0] - a[0]) * f + ((h % 10) - 5) * 0.07);
            var y = Y(a[1] + (b[1] - a[1]) * f + (((h >> 4) % 10) - 5) * 0.06);
            if (!on(x, y)) continue;
            var ph = clamp(5 + z * 1.25, 7, 19) * (0.8 + (h % 40) / 70);
            var pw = ph * 0.74;
            d.fillStyle = "rgba(92,70,50,0.52)";
            d.beginPath(); d.moveTo(x - pw, y + ph * 0.42); d.lineTo(x, y - ph * 0.58); d.lineTo(x, y + ph * 0.42); d.closePath(); d.fill();
            d.fillStyle = "rgba(190,162,118,0.58)";
            d.beginPath(); d.moveTo(x, y - ph * 0.58); d.lineTo(x + pw, y + ph * 0.42); d.lineTo(x, y + ph * 0.42); d.closePath(); d.fill();
            var snowF = rg[4] * (season === 3 ? 1 : season === 1 ? 0.55 : 0.8);
            if (snowF > 0.18) {
              var sw = pw * (0.2 + snowF * 0.3), sy = y - ph * (0.58 - snowF * 0.34);
              d.fillStyle = "rgba(255,253,248,0.96)";
              d.beginPath(); d.moveTo(x - sw, sy); d.lineTo(x, y - ph * 0.58);
              d.lineTo(x + sw, sy); d.lineTo(x, sy + ph * 0.1); d.closePath(); d.fill();
            }
          }
        }
        if (z > 3.8) {
          var lx = X(rg[2]), ly = Y(rg[3]);
          if (on(lx, ly)) text(rg[0], lx, ly, Math.round(clamp(9 + z * 0.5, 10, 13)), "rgba(88,62,34,0.96)", true);
        }
      });
    }

    if (!g || !pack) return;
    var countries = pack.countries.slice();
    var held = {};
    Object.keys(g.owners || {}).forEach(function (k) { held[g.owners[k]] = (held[g.owners[k]] || 0) + 1; });
    var ranked = countries.filter(function (c) { return (held[c.id] || 0) > 0 || c.id === g.countryId; })
      .sort(function (a, b) { return (b.pop || 0) + (held[b.id] || 0) * 4 - ((a.pop || 0) + (held[a.id] || 0) * 4); });
    var myCap = capital(g.packId, g.countryId);

    /* ---- 5. roads: capital to neighbours + trade spines ---- */
    if (z > 2.8 && myCap[1]) {
      var near = ranked.filter(function (c) { return c.id !== g.countryId; })
        .map(function (c) { var cp = capital(g.packId, c.id); return { c: c, cp: cp, dist: Math.hypot(cp[1] - myCap[1], cp[2] - myCap[2]) }; })
        .filter(function (n) { return n.cp[1] && n.dist > 1 && n.dist < 55; })
        .sort(function (a, b) { return a.dist - b.dist; }).slice(0, 6);
      d.lineCap = "round";
      near.forEach(function (n, ni) {
        var x1 = X(myCap[1]), y1 = Y(myCap[2]), x2 = X(n.cp[1]), y2 = Y(n.cp[2]);
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * 0.08;
        d.strokeStyle = "rgba(255,244,205,0.8)"; d.lineWidth = 3.4; d.setLineDash([]);
        d.beginPath(); d.moveTo(x1, y1); d.quadraticCurveTo(mx, my, x2, y2); d.stroke();
        d.strokeStyle = "rgba(160,116,58,0.75)"; d.lineWidth = 1.7; d.setLineDash([6, 5]);
        d.beginPath(); d.moveTo(x1, y1); d.quadraticCurveTo(mx, my, x2, y2); d.stroke(); d.setLineDash([]);
        /* caravan / convoy dot travelling the road */
        var t = ((Date.now() / 9000) + ni * 0.17) % 1;
        var qx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
        var qy = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
        if (on(qx, qy)) {
          d.fillStyle = "#8a5a12"; d.beginPath(); d.arc(qx, qy, clamp(z * 0.32, 2, 4), 0, 7); d.fill();
          d.strokeStyle = "#ffe9a3"; d.lineWidth = 1.2; d.stroke();
        }
      });
    }

    /* ---- 6. ports: anchor + crane at close zoom ---- */
    if (z > 4.2) {
      PORTS13.forEach(function (p, pi) {
        if (terra && (p[0] < -28 || (p[0] > 110 && p[1] < -8))) return;
        var x = X(p[0]), y = Y(p[1]);
        if (!on(x, y)) return;
        var s = clamp(z * 0.55, 4, 9);
        d.strokeStyle = "rgba(18,84,120,0.9)"; d.lineWidth = 1.7; d.lineCap = "round";
        d.beginPath(); d.arc(x, y - s * 0.55, s * 0.28, 0, 7); d.stroke();
        d.beginPath(); d.moveTo(x, y - s * 0.27); d.lineTo(x, y + s * 0.7);
        d.moveTo(x - s * 0.45, y - s * 0.05); d.lineTo(x + s * 0.45, y - s * 0.05);
        d.moveTo(x - s * 0.6, y + s * 0.25); d.quadraticCurveTo(x, y + s * 0.95, x + s * 0.6, y + s * 0.25);
        d.stroke();
        if (z > 7 && pi % 3 === 0) { /* crane silhouette */
          d.strokeStyle = "rgba(90,64,36,0.85)"; d.lineWidth = 2;
          d.beginPath(); d.moveTo(x + s, y + s * 0.7); d.lineTo(x + s, y - s * 1.1);
          d.lineTo(x + s * 2.1, y - s * 1.1); d.lineTo(x + s * 2.1, y - s * 0.4); d.stroke();
        }
      });
    }

    /* ---- 7. city growth tiers + skyline, pins scale with zoom ---- */
    var showN = z < 3 ? 8 : z < 5 ? 16 : z < 8 ? 26 : 40;
    ranked.slice(0, showN).forEach(function (c, idx) {
      var cp = capital(g.packId, c.id);
      if (!cp[1] && !cp[2]) return;
      var x = X(cp[1]), y = Y(cp[2]);
      if (!on(x, y)) return;
      var mine = c.id === g.countryId;
      var growth = clamp(((c.pop || 5) / 60) + (held[c.id] || 0) / 40 + (mine ? 0.35 : 0), 0.15, 1.6);
      var tier = growth > 0.95 ? 3 : growth > 0.5 ? 2 : 1;
      var pinR = clamp(2.2 + z * 0.42, 3, 7.5) * (mine ? 1.3 : 1);
      if (z > 3.6) {
        var bw = clamp(z * 0.5, 3, 7), base = y + pinR + 2;
        var bars = tier === 3 ? 7 : tier === 2 ? 5 : 3;
        for (var bi = 0; bi < bars; bi++) {
          var h = hashN(c.id + "city" + bi);
          var bh = (tier === 3 ? 9 + (h % 13) : tier === 2 ? 6 + (h % 8) : 4 + (h % 5)) * clamp(z / 6, 0.7, 1.5);
          var bx = x + (bi - (bars - 1) / 2) * (bw + 1.4);
          d.fillStyle = mine ? "rgba(91,42,134,0.82)" : "rgba(74,58,40,0.72)";
          d.fillRect(bx - bw / 2, base - bh, bw, bh);
          if (year < 1800) { /* dome / spire roof */
            d.beginPath(); d.arc(bx, base - bh, bw * 0.55, Math.PI, 0); d.fill();
            if (bi === Math.floor(bars / 2)) {
              d.strokeStyle = mine ? "rgba(91,42,134,0.9)" : "rgba(74,58,40,0.85)"; d.lineWidth = 1.6;
              d.beginPath(); d.moveTo(bx, base - bh - bw * 0.5); d.lineTo(bx, base - bh - bw * 1.5); d.stroke();
              d.fillStyle = "#c0392b"; d.beginPath();
              d.moveTo(bx, base - bh - bw * 1.5); d.lineTo(bx + 6, base - bh - bw * 1.28);
              d.lineTo(bx, base - bh - bw * 1.05); d.closePath(); d.fill();
            }
          } else if (tier === 3 && z > 6) { /* lit windows */
            d.fillStyle = "rgba(255,225,140,0.95)";
            for (var wi = 0; wi < 3; wi++) {
              var wh = hashN(c.id + bi + "w" + wi);
              d.fillRect(bx - bw / 4, base - bh + 2 + (wh % Math.max(3, bh - 4)), 1.6, 1.6);
            }
          }
        }
        if (tier === 3) { /* city glow ring */
          d.strokeStyle = mine ? "rgba(246,220,138,0.85)" : "rgba(255,244,205,0.55)";
          d.lineWidth = 1.6; d.setLineDash([4, 4]);
          d.beginPath(); d.arc(x, y, pinR + 9 + bars, 0, 7); d.stroke(); d.setLineDash([]);
        }
      }
      /* pin */
      d.beginPath(); d.arc(x, y, pinR, 0, 7);
      d.fillStyle = mine ? "#f6dc8a" : "#fff8e2"; d.fill();
      d.lineWidth = 1.8; d.strokeStyle = mine ? "#8a5a12" : "rgba(58,42,10,0.9)"; d.stroke();
      d.beginPath(); d.arc(x, y, pinR * 0.42, 0, 7);
      d.fillStyle = mine ? "#5b2a86" : "#8a5a12"; d.fill();
      if ((z > 4.6 && idx < 18) || mine)
        text((mine ? "★ " : "") + cp[0], x, y - pinR - 9, mine ? 11.5 : 10.5,
          mine ? "rgba(80,50,6,0.98)" : "rgba(58,42,10,0.94)", false);
    });

    /* ---- 8. bright regional weather ---- */
    var cellSeed = Math.floor(day / 10);
    for (var ci2 = 0; ci2 < 4; ci2++) {
      var wh2 = hashN("wx13" + cellSeed + ":" + ci2);
      var wlon = -160 + (wh2 % 320), wlat = -40 + ((wh2 >> 8) % 105);
      var wx = X(wlon), wy = Y(wlat);
      if (wx < -140 || wx > W + 140 || wy < -140 || wy > H + 140) continue;
      var kind = wlat > 46 || (season === 3 && wlat > 36) ? "snow"
        : Math.abs(wlat) < 18 ? "rain" : (wh2 % 3 === 0 ? "sun" : "rain");
      if (kind === "sun") {
        var gr2 = d.createRadialGradient(wx, wy, 2, wx, wy, 95);
        gr2.addColorStop(0, "rgba(255,236,160,0.34)");
        gr2.addColorStop(1, "rgba(255,236,160,0)");
        d.fillStyle = gr2; d.beginPath(); d.arc(wx, wy, 95, 0, 7); d.fill();
        d.strokeStyle = "rgba(255,210,90,0.55)"; d.lineWidth = 2.4; d.lineCap = "round";
        for (var ray = 0; ray < 8; ray++) {
          var ra = ray * Math.PI / 4 + weatherTick * 0.05;
          d.beginPath();
          d.moveTo(wx + Math.cos(ra) * 20, wy + Math.sin(ra) * 20);
          d.lineTo(wx + Math.cos(ra) * 30, wy + Math.sin(ra) * 30); d.stroke();
        }
      } else if (kind === "snow") {
        d.fillStyle = "rgba(255,255,255,0.92)";
        for (var fl = 0; fl < 34; fl++) {
          var fh = hashN("snow" + ci2 + ":" + fl + ":" + weatherTick);
          var fx = wx - 85 + (fh % 170), fy = wy - 60 + ((fh >> 8) % 120);
          d.beginPath(); d.arc(fx, fy, 1.4 + (fh % 3) * 0.7, 0, 7); d.fill();
        }
        if (z > 3) text("❄ snow", wx, wy - 66, 10, "rgba(40,90,130,0.95)", true);
      } else {
        d.strokeStyle = "rgba(170,220,255,0.8)"; d.lineWidth = 1.7; d.lineCap = "round";
        for (var rn = 0; rn < 30; rn++) {
          var rh = hashN("rain" + ci2 + ":" + rn + ":" + weatherTick);
          var rx = wx - 85 + (rh % 170), ry = wy - 60 + ((rh >> 8) % 110);
          d.beginPath(); d.moveTo(rx, ry); d.lineTo(rx - 4, ry + 13); d.stroke();
        }
        if (z > 3) text("🌧 rain", wx, wy - 66, 10, "rgba(24,84,130,0.95)", true);
      }
    }

    /* ---- 9. war fronts: hatching + siege rings ---- */
    (g.wars || []).forEach(function (w) {
      var enemyId = w.enemy || w.targetId || w.target;
      var ec = countries.find(function (c) { return c.id === enemyId; });
      var eCap = capital(g.packId, enemyId);
      if (!myCap[1] || !eCap[1]) return;
      var x1 = X(myCap[1]), y1 = Y(myCap[2]), x2 = X(eCap[1]), y2 = Y(eCap[2]);
      var pr = clamp((w.progress || 30) / 100, 0.08, 0.96);
      var fx = x1 + (x2 - x1) * pr, fy = y1 + (y2 - y1) * pr - Math.hypot(x2 - x1, y2 - y1) * 0.06;
      var ang = Math.atan2(y2 - y1, x2 - x1), perp = ang + Math.PI / 2;
      var band = clamp(z * 4.5, 26, 74);
      /* hatched front band */
      d.save();
      d.beginPath(); d.arc(fx, fy, band * 0.62, 0, 7); d.clip();
      d.strokeStyle = "rgba(190,40,30,0.5)"; d.lineWidth = 2.6; d.lineCap = "round";
      for (var hx = -band; hx < band; hx += 10) {
        d.beginPath();
        d.moveTo(fx + Math.cos(perp) * hx - Math.cos(ang) * band * 0.5,
                 fy + Math.sin(perp) * hx - Math.sin(ang) * band * 0.5);
        d.lineTo(fx + Math.cos(perp) * hx + Math.cos(ang) * band * 0.5,
                 fy + Math.sin(perp) * hx + Math.sin(ang) * band * 0.5);
        d.stroke();
      }
      d.restore();
      d.strokeStyle = "rgba(190,40,30,0.9)"; d.lineWidth = 3; d.lineCap = "round";
      d.beginPath();
      d.moveTo(fx + Math.cos(perp) * band * 0.62, fy + Math.sin(perp) * band * 0.62);
      d.lineTo(fx - Math.cos(perp) * band * 0.62, fy - Math.sin(perp) * band * 0.62);
      d.stroke();
      /* siege ring around enemy capital */
      var sr = clamp(z * 3.2, 20, 52);
      d.strokeStyle = "rgba(160,32,24,0.92)"; d.lineWidth = 2.6; d.setLineDash([8, 6]);
      d.lineDashOffset = -Date.now() / 90;
      d.beginPath(); d.arc(x2, y2, sr, 0, 7); d.stroke();
      d.setLineDash([]); d.lineDashOffset = 0;
      d.strokeStyle = "rgba(255,220,160,0.9)"; d.lineWidth = 1.6;
      d.beginPath(); d.arc(x2, y2, sr + 6, 0, 7); d.stroke();
      for (var tk = 0; tk < 12; tk++) { /* siege ticks pointing in */
        var ta = tk * Math.PI / 6;
        d.strokeStyle = "rgba(160,32,24,0.85)"; d.lineWidth = 2.2;
        d.beginPath();
        d.moveTo(x2 + Math.cos(ta) * (sr + 11), y2 + Math.sin(ta) * (sr + 11));
        d.lineTo(x2 + Math.cos(ta) * (sr + 3), y2 + Math.sin(ta) * (sr + 3));
        d.stroke();
      }
      if (ec) text("⚔ " + ec.name + " " + Math.round(w.progress || 0) + "%",
        fx, fy - band * 0.72, 11, "rgba(124,36,26,0.98)", false);
    });

    /* season badge, top-right under HUD */
    var seasonNames = ["🌸 Spring", "☀ Summer", "🍂 Autumn", "❄ Winter"];
    var badge = seasonNames[season] + " · " + year;
    d.font = "800 11px Georgia,serif";
    var bw2 = d.measureText(badge).width + 20;
    d.fillStyle = "rgba(246,231,195,0.9)";
    d.strokeStyle = "rgba(138,90,18,0.9)"; d.lineWidth = 1.4;
    d.beginPath();
    if (d.roundRect) d.roundRect(W - bw2 - 10, 64, bw2, 24, 12); else d.rect(W - bw2 - 10, 64, bw2, 24);
    d.fill(); d.stroke();
    d.fillStyle = "rgba(80,56,10,0.98)"; d.textAlign = "center"; d.textBaseline = "middle";
    d.fillText(badge, W - bw2 / 2 - 10, 76.5);
  }

  /* ============ FIX 1: briefing close timeout + fat targets ============ */
  var briefingSeenAt = 0, briefingKey = "";
  function fixBriefing() {
    var dlg = document.querySelector('[role="dialog"][aria-label="Advisor briefing"],[role="dialog"][aria-label="Advisor tutorial"]');
    if (!dlg) { briefingKey = ""; briefingSeenAt = 0; return; }
    var txt = (dlg.textContent || "").slice(0, 120);
    if (txt !== briefingKey) { briefingKey = txt; briefingSeenAt = Date.now(); }
    dlg.querySelectorAll("button").forEach(function (b) {
      if (!b.dataset.sv13) {
        b.dataset.sv13 = "1";
        b.style.minHeight = "46px"; b.style.minWidth = "76px";
        b.style.fontSize = "15px"; b.style.touchAction = "manipulation";
        b.addEventListener("pointerdown", function () { briefingSeenAt = Date.now(); }, { passive: true });
      }
    });
    /* idle 22s → tap Later/End for the player (snoozes, never decides) */
    if (Date.now() - briefingSeenAt > 22000) {
      var btns = Array.prototype.slice.call(dlg.querySelectorAll("button"));
      var later = btns.find(function (b) { return /later|end|close|dismiss/i.test(b.textContent || ""); });
      briefingSeenAt = Date.now(); /* don't spam if it stays */
      if (later) later.click();
    }
  }

  /* ============ FIX 2: rankings rows tap-to-fly ============ */
  function fixRankings() {
    var rows = document.querySelectorAll(".sv12-modal .sv12-row");
    if (!rows.length) return;
    var g = game(), pack = packOf(g);
    if (!g || !pack) return;
    rows.forEach(function (row) {
      if (row.dataset.sv13rank) return;
      var rowText = row.textContent || "";
      if (!/^#\d+/.test(rowText.trim())) return;
      var c = pack.countries.slice().sort(function (a, b) { return b.name.length - a.name.length; })
        .find(function (x) { return rowText.indexOf(x.name) >= 0; });
      var name = c ? c.name : "";
      if (!c) return;
      row.dataset.sv13rank = c.id;
      row.style.cursor = "pointer";
      row.title = "Tap to fly to " + name + "'s capital";
      var hint = document.createElement("small");
      hint.textContent = "🗺 Tap to fly to its capital";
      row.appendChild(hint);
      row.addEventListener("click", function () {
        var cp = capital(g.packId, c.id);
        var modal = document.querySelector(".sv12-modal");
        if (modal) modal.remove();
        var api = window.__SV_MAP_API__;
        if (api && api.focus && cp[1]) {
          var cam = api.camera ? api.camera() : { z: 6 };
          api.focus(cp[1], cp[2], Math.max(cam.z || 6, 6.5));
        }
        if (api && api.tapCentre) setTimeout(function () { try { api.tapCentre(); } catch (e) {} }, 650);
      });
    });
  }

  setInterval(function () {
    if (document.hidden) return;
    try { draw(); } catch (e) {}
    try { fixBriefing(); } catch (e) {}
    try { fixRankings(); } catch (e) {}
  }, 480);

  window.__SOVEREIGN_PASSC13__ = {
    stamp: "v-passc-13",
    biomes: BIOMES.length, coasts: COASTS.length, deltas: DELTAS.length,
    ranges: RANGES13.length, ports: PORTS13.length,
    draw: draw
  };
})();
