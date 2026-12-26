
/* SOVEREIGN v-passc-14 — Loop 14: map crazy 2, the hand-painted layer.
   Texture grain brushwork, forest tree clusters, dune ridges, mountain
   relief shading, ocean currents + wave chevrons, capital glow, painted
   trade ships & camel caravans, battle dust, modern-only city lights,
   older overlay labels decluttered by zoom tier.
   War probe (fronts/siege) + save-code roundtrip self-test exposed on
   window.__SOVEREIGN_PASSC14__; 1939/1947 balance pass from sim below.

   10 WRONG (found this loop): 1 seven stacked label canvases all shouting
   at once; 2 biome dabs read as flat blobs, no brush grain; 3 forests were
   just green tint, no trees; 4 deserts blank, no dune ridges; 5 ranges had
   peaks but no relief shadow side; 6 oceans empty between coasts;
   7 capitals same weight, player capital not findable at world zoom;
   8 trade was dots on roads, no ships/caravans; 9 war fronts hatched but
   no dust/life at the front; 10 city windows lit in every era incl. 1299
   skylines at some zooms, and 1939 France (92) nearly matched Germany
   (120) so the west never fell, 1947 UK gdp contradicted its own
   "nearly bankrupt" hook.
   10 BETTER (done / next): 1 zoom-tier declutter of older overlays;
   2 deterministic brush-stroke grain; 3 pine/broadleaf/jungle clusters,
   seasonal; 4 crescent dune ridges; 5 NW-light relief shading + foothill
   hatch; 6 named currents with flow + wave chevrons; 7 capital glow,
   player pulsing; 8 era-true ships (sail/steamer/cargo) + camel trains,
   Suez only after 1869, Cape route before; 9 drifting battle dust +
   embers at fronts; 10 electric city lights 1900+ only, balance retune,
   save-code roundtrip + tamper test, war probe. Next: river widths by
   discharge, port cranes era-gated, snowline animation, label leader
   lines, minimap terrain, night side terminator (bright-safe), harbour
   wakes, rail smoke, front supply lines, province capital dots. */
(function () {
  "use strict";
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hashN(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
  function bridge() { return window.__SOVEREIGN_BRIDGE__ || null; }
  function game() { var b = bridge(); try { return b && b.get ? b.get() : null; } catch (e) { return null; } }
  function packs() { var b = bridge(); return (b && b.packs) || window.C3 || {}; }
  function packOf(g) { return g ? packs()[g.packId] || null : null; }
  function capital(packId, id) { try { return window.y1(packId, id); } catch (e) { return ["Capital", 0, 0]; } }
  function byId(pack, id) { return pack && pack.countries ? pack.countries.find(function (c) { return c.id === id; }) : null; }

  /* ============ 1939 / 1947 balance pass (sim-derived, once) ============
     Sim: power ~= army + gdp/40 + pop/8. 1939 west: DE 126+37 vs FR 84+27
     + UK 82+42 -> Germany can break France, cannot easily cross Channel.
     PL 62 / FI 36 survive weeks longer (September / Winter War feel).
     1947: UK gdp 1800->1650 (nearly bankrupt, per its own hook), USSR
     demobilises 150->142, occupied DE/JP armies cut, Pakistan gdp
     220->260 so Partition is survivable vs India 58->56. */
  function balance() {
    var P = packs();
    function tune(pid, id, pop, gdp, army) {
      var c = byId(P[pid], id); if (!c || c._sv14bal) return;
      if (pop != null) c.pop = pop;
      if (gdp != null) c.gdp = gdp;
      if (army != null) c.army = army;
      c._sv14bal = 1;
    }
    tune("e1939", "germany", null, null, 126);
    tune("e1939", "france", null, null, 84);
    tune("e1939", "uk", null, null, 82);
    tune("e1939", "poland", null, null, 62);
    tune("e1939", "finland", null, null, 36);
    tune("e1939", "japan", null, null, 92);
    tune("e1939", "india", null, 620, null);
    tune("e1939", "china", null, null, 88);
    tune("e1947", "usa", null, 4300, null);
    tune("e1947", "uk", null, 1650, null);
    tune("e1947", "russia", null, null, 142);
    tune("e1947", "pakistan", null, 260, null);
    tune("e1947", "india", null, null, 56);
    tune("e1947", "germany", null, null, 14);
    tune("e1947", "japan", null, null, 12);
    tune("e1947", "china", null, null, 86);
  }

  /* ============ save-code roundtrip self-test (SOV11 algorithm) ============ */
  function checksum(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function encodeSave(g) {
    var json = JSON.stringify(g);
    return "SOV11." + checksum(json) + "." + btoa(unescape(encodeURIComponent(json)));
  }
  function decodeSave(code) {
    var parts = String(code || "").replace(/\s+/g, "").split(".");
    if (parts.length !== 3 || parts[0] !== "SOV11") throw new Error("Not a SOV11 save code.");
    var json = decodeURIComponent(escape(atob(parts[2])));
    if (checksum(json) !== parts[1]) throw new Error("Checksum mismatch");
    return JSON.parse(json);
  }
  function testSaveCode() {
    var out = { ok: false, unicode: false, tamperCaught: false, whitespaceOk: false, bytes: 0 };
    try {
      var sample = { packId: "e1947", countryId: "pakistan", day: 14, treasury: 123.5,
        ruler: "Muhammad Ali Jinnah · İsmet İnönü · złoty · Quaid-e-Azam",
        owners: { "pk-punjab": "pakistan", "pk-sindh": "pakistan" }, wars: [] };
      var code = encodeSave(sample);
      out.bytes = code.length;
      var back = decodeSave(code);
      out.unicode = back.ruler === sample.ruler && back.day === 14 && back.owners["pk-sindh"] === "pakistan";
      var spaced = code.slice(0, 40) + "\n  " + code.slice(40, 90) + " \n" + code.slice(90);
      out.whitespaceOk = decodeSave(spaced).countryId === "pakistan";
      try { decodeSave(code.slice(0, -3) + "AAA"); } catch (e) { out.tamperCaught = true; }
      var g = game();
      if (g && g.packId) { var live = decodeSave(encodeSave(g)); out.live = live.packId === g.packId && live.countryId === g.countryId; }
      out.ok = out.unicode && out.whitespaceOk && out.tamperCaught && out.live !== false;
    } catch (e) { out.error = String(e && e.message || e); }
    return out;
  }
  /* pasted codes often arrive line-wrapped from Notes/messages: strip
     whitespace inside the import box so the older decoder never chokes */
  function fixImportBox() {
    var ta = document.getElementById("sv11-import");
    if (!ta || ta.dataset.sv14) return;
    ta.dataset.sv14 = "1";
    ta.addEventListener("input", function () {
      var clean = ta.value.replace(/\s+/g, "");
      if (clean !== ta.value) ta.value = clean;
    });
  }

  /* ============ war probe: fronts + siege state, NaN-proof ============ */
  function probeWar() {
    var g = game(), pack = packOf(g), rows = [];
    if (!g || !pack) return { atWar: false, fronts: rows };
    var myCap = capital(g.packId, g.countryId);
    (g.wars || []).forEach(function (w) {
      var enemyId = w.enemy || w.targetId || w.target;
      var ec = byId(pack, enemyId), eCap = capital(g.packId, enemyId);
      var pr = clamp(isFinite(w.progress) ? w.progress : 30, 0, 100);
      rows.push({ enemy: enemyId, name: ec ? ec.name : enemyId, progress: Math.round(pr),
        frontLon: myCap[1] && eCap[1] ? +(myCap[1] + (eCap[1] - myCap[1]) * pr / 100).toFixed(2) : null,
        frontLat: myCap[2] && eCap[2] ? +(myCap[2] + (eCap[2] - myCap[2]) * pr / 100).toFixed(2) : null,
        siege: pr >= 70, capital: eCap[0] });
    });
    return { atWar: rows.length > 0, fronts: rows };
  }

  /* ---- painted geography data ---- */
  /* forests: [name, lon, lat, rx, ry, kind pine|broad|jungle] */
  var FORESTS = [
    ["Amazonia", -63, -4, 15, 6.5, "jungle"], ["Congo Basin", 22, 0, 11, 6.5, "jungle"],
    ["Borneo", 114, 1, 5.5, 4, "jungle"], ["New Guinea", 141, -4.5, 6, 2.6, "jungle"],
    ["Indochina", 102, 15, 6, 6, "jungle"], ["Western Ghats", 76, 13, 2.2, 6, "jungle"],
    ["Siberian Taiga", 100, 62, 48, 6, "pine"], ["Canadian Boreal", -102, 55, 30, 6, "pine"],
    ["Scandinavia", 16, 62, 7, 5, "pine"], ["Russian Far East", 138, 52, 10, 6, "pine"],
    ["Black Forest & Carpathians", 18, 48.5, 9, 3, "broad"], ["Anatolian Pines", 31, 39.5, 7, 2.4, "pine"],
    ["Atlas Cedars", -5, 33.5, 4, 1.8, "pine"], ["Appalachians", -79, 38, 6, 5, "broad"],
    ["US Southeast", -86, 33, 8, 3.6, "broad"], ["Japan", 138, 37.5, 3.4, 4.4, "broad"],
    ["Himalaya Foothills", 84, 27.5, 10, 2, "broad"], ["Queensland", 146, -19, 4, 6, "jungle"],
    ["Chilean Temperate", -72.5, -40, 1.8, 5, "broad"], ["East Africa Highlands", 37, -2, 5, 6, "broad"],
    ["Madagascar East", 48.5, -19, 2, 5, "jungle"], ["Sumatra", 101.5, 0.5, 3, 5, "jungle"]
  ];
  /* dune seas: [name, lon, lat, rx, ry] */
  var DUNES = [
    ["Sahara", 8, 23.5, 26, 6.5], ["Rub' al Khali", 47, 21, 8, 4.5], ["Taklamakan", 82, 39.5, 7, 2.6],
    ["Gobi", 104, 42.5, 11, 3.4], ["Thar", 71, 27, 3.4, 3], ["Karakum", 59, 38.5, 6, 2.6],
    ["Kalahari", 22, -24, 7, 5], ["Namib", 15.5, -24, 2.2, 6], ["Australian Outback", 133, -25, 13, 5.5],
    ["Atacama", -69.5, -23, 2, 5], ["Sonoran", -112, 31.5, 5, 3], ["Patagonia", -69, -45, 5, 6],
    ["Syrian Desert", 40, 33, 5, 3], ["Libyan Desert", 24, 25, 8, 5]
  ];
  /* relief spines: [name, [[lon,lat]...]] */
  var SPINES = [
    ["Alps", [[6, 45.8], [10, 46.6], [14, 47.2]]], ["Pyrenees", [[-2, 42.8], [1.5, 42.6]]],
    ["Carpathians", [[19, 49], [24, 47.8], [26.5, 45.6]]], ["Atlas", [[-8, 31], [-3, 33.5], [3, 35.5]]],
    ["Taurus", [[30, 37], [36, 37.4], [42, 37.8]]], ["Zagros", [[44, 36], [48, 33], [53, 30]]],
    ["Caucasus", [[38, 43.5], [44, 42.8], [48, 41.8]]], ["Hindu Kush", [[68, 35.5], [72, 36.4], [74.5, 36]]],
    ["Himalaya", [[74, 34.5], [80, 30.5], [86, 28], [92, 28], [97, 29]]],
    ["Tien Shan", [[70, 42.5], [78, 42.2], [86, 43]]], ["Altai", [[86, 48.5], [94, 49.5], [100, 50.5]]],
    ["Urals", [[58, 52], [59, 57], [60, 63]]], ["Ethiopian Highlands", [[37, 11], [39, 9], [40, 7]]],
    ["Drakensberg", [[28, -28.5], [30, -30.5]]], ["Andes", [[-72, 5], [-74, -5], [-70, -15], [-69, -25], [-70, -35], [-72, -45]]],
    ["Rockies", [[-124, 58], [-118, 52], [-112, 45], [-107, 38], [-106, 32]]],
    ["Sierra Madre", [[-105, 25], [-102, 20]]], ["Appalachians", [[-82, 35], [-78, 39], [-72, 43]]],
    ["Great Dividing Range", [[146, -37], [150, -30], [146, -20]]], ["Anatolian Plateau Rim", [[28, 39], [33, 39.5], [39, 39.8]]]
  ];
  /* currents: [name, warm 1|cold 0, [[lon,lat]...]] */
  var CURRENTS = [
    ["Gulf Stream", 1, [[-80, 27], [-74, 35], [-65, 40], [-50, 44], [-35, 50], [-20, 56]]],
    ["Canary Current", 0, [[-12, 38], [-16, 28], [-20, 18]]],
    ["Benguela Current", 0, [[13, -30], [12, -22], [13, -14]]],
    ["Agulhas Current", 1, [[36, -24], [34, -30], [28, -36]]],
    ["Kuroshio", 1, [[122, 26], [130, 31], [138, 34], [144, 38]]],
    ["Oyashio", 0, [[156, 52], [148, 46], [144, 41]]],
    ["California Current", 0, [[-128, 42], [-124, 34], [-120, 26]]],
    ["Humboldt Current", 0, [[-76, -42], [-74, -30], [-72, -18], [-78, -6]]],
    ["Brazil Current", 1, [[-46, -22], [-52, -30], [-57, -38]]],
    ["East Australian Current", 1, [[154, -24], [153, -30], [151, -36]]],
    ["Somali Current", 1, [[51, 4], [53, 9], [57, 14]]],
    ["West Wind Drift", 0, [[-40, -52], [-10, -52], [25, -50], [60, -50], [100, -50], [140, -52]]],
    ["North Pacific Drift", 1, [[150, 42], [170, 44], [-170, 46], [-150, 48], [-135, 50]]]
  ];
  /* sea lanes: [name, pts, fromYear, toYear] */
  var SEA_LANES = [
    ["Venice–Istanbul", [[12.3, 45.4], [16, 42], [19.5, 40], [23, 36.5], [27, 37.5], [28.97, 41]], 0, 9999],
    ["Lisbon–Goa (Cape)", [[-9.1, 38.7], [-14, 28], [-17, 15], [-15, 2], [0, -12], [12, -28], [19, -35], [28, -32], [40, -20], [50, -8], [62, 8], [72.8, 19.1]], 1498, 1869],
    ["Suez–Karachi", [[32.3, 31.2], [34, 27], [38, 20], [43.5, 12], [50, 12.5], [58, 20], [67, 24.9]], 1869, 9999],
    ["Canton–Malacca", [[114.2, 22.3], [110, 16], [106, 9], [103.9, 1.3], [100, 5.5], [95, 6], [80.3, 8], [72.8, 19.1]], 0, 9999],
    ["Acapulco Galleon", [[-99.9, 16.8], [-115, 14], [-140, 16], [-165, 20], [175, 24], [150, 28], [130, 30], [121, 14.6]], 1565, 1815],
    ["Atlantic Crossing", [[-9.1, 38.7], [-25, 32], [-45, 26], [-65, 24], [-74, 40.7]], 1492, 9999],
    ["Black Sea Grain", [[28.97, 41], [31, 43.5], [33, 45.5], [30.7, 46.5]], 0, 9999],
    ["Karachi–Aden", [[67, 24.9], [61, 23], [55, 17], [47, 13], [44.4, 15.5]], 0, 9999]
  ];
  /* caravan roads: [name, pts, toYear] */
  var ROADS14 = [
    ["Silk Road", [[108.9, 34.3], [100, 37], [94.7, 40.1], [85, 41.5], [75, 40.5], [66.9, 39.7], [61, 37.9], [54, 36.5], [44.4, 33.3], [36.3, 33.5]], 1900],
    ["Trans-Saharan", [[-3, 16.8], [-2, 21], [0, 26], [-5.9, 31.9]], 1900],
    ["Incense Road", [[44.4, 15.5], [42, 20], [39.8, 24], [36.3, 33.5]], 1900],
    ["Grand Trunk Road", [[74.3, 31.5], [77.2, 28.6], [82, 26.5], [88.4, 22.6]], 9999],
    ["Steppe Road", [[28.97, 41], [38, 44], [50, 47], [65, 48.5], [82, 49], [100, 50]], 1750]
  ];
  /* grain fields reuse biome-ish centres: [lon,lat,rx,ry,rgb] */
  var GRAIN = [
    [8, 23, 28, 8, "214,178,104"], [45, 23, 12, 6, "214,182,112"], [62, 48, 40, 6, "128,182,92"],
    [105, 62, 52, 8, "120,180,120"], [-102, 55, 32, 8, "122,182,122"], [-63, -4, 16, 7, "52,148,78"],
    [22, 0, 12, 7, "58,152,84"], [104, 16, 11, 8, "70,168,94"], [78, 21, 9.5, 9, "122,188,98"],
    [14, 48, 21, 6.5, "112,186,108"], [33, 39, 10.5, 3.6, "148,186,102"], [133, -25, 14, 6, "210,162,96"],
    [-100, 42, 19, 7, "132,190,102"], [112, 32, 15, 9, "118,186,108"], [8, 13, 26, 4.4, "158,186,96"],
    [-63, -34, 9.5, 7, "132,186,102"], [37, -3, 9.5, 10, "142,186,102"], [53, 32, 10.5, 5.4, "196,176,106"]
  ];

  var style = document.createElement("style");
  style.textContent =
    /* declutter: older overlays step back, newest painting leads */
    "#sv6-overlay{opacity:.78}#sv8-overlay{opacity:.72}#sv9-overlay{opacity:.5}" +
    "#sv10-overlay{opacity:.62}#sv11-overlay{opacity:.5}#sv12-overlay{opacity:.55}" +
    "body.sv10-z-world #sv9-overlay,body.sv10-z-world #sv10-overlay," +
    "body.sv10-z-world #sv11-overlay,body.sv10-z-world #sv12-overlay{display:none!important}" +
    "body.sv10-z-mid #sv9-overlay,body.sv10-z-mid #sv11-overlay{opacity:.32}";
  document.head.appendChild(style);

  var overlay = document.createElement("canvas");
  overlay.id = "sv14-overlay";
  overlay.style.cssText = "position:fixed;inset:0;z-index:24;pointer-events:none;display:none";
  document.body.appendChild(overlay);
  var lastKey = "";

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
    var tick = Math.floor(Date.now() / 1600);
    var key = [cam.lon.toFixed(2), cam.lat.toFixed(2), cam.z.toFixed(2), g ? g.day : 0,
      g ? g.countryId : "", g ? (g.wars || []).length : 0, tick,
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
    var season = doy < 80 || doy > 340 ? 3 : doy < 172 ? 0 : doy < 264 ? 1 : 2;
    var year = pack ? pack.startYear + Math.floor(day / 365) : 2026;
    var terra = pack && pack.mode === "empire" && year < 1492;
    function hidden(lon, lat) { return terra && (lon < -28 || (lon > 110 && lat < -8)); }
    d.lineCap = "round"; d.lineJoin = "round";

    /* ---- 1. hand-painted texture grain: short brush strokes ---- */
    if (z > 1.8) {
      var strokes = z < 3 ? 90 : z < 6 ? 150 : 220;
      GRAIN.forEach(function (f, fi) {
        if (hidden(f[0], f[1])) return;
        var cx = X(f[0]), cy = Y(f[1]);
        if (cx < -f[2] * z || cx > W + f[2] * z || cy < -f[3] * z || cy > H + f[3] * z) return;
        for (var i = 0; i < strokes; i++) {
          var h = hashN("grain" + fi + ":" + i);
          var ang = (h % 628) / 100, rad = Math.sqrt(((h >> 6) % 100) / 100);
          var x = X(f[0] + Math.cos(ang) * rad * f[2]);
          var y = Y(f[1] + Math.sin(ang) * rad * f[3]);
          if (!on(x, y, 20)) continue;
          var len = clamp(z * (0.5 + (h % 30) / 26), 3, 15);
          var a = ((h >> 9) % 628) / 100;
          var light = (h >> 4) % 2 === 0;
          d.strokeStyle = light ? "rgba(255,250,230," + (0.05 + (h % 8) / 90) + ")"
                                : "rgba(" + f[4] + "," + (0.10 + (h % 10) / 70) + ")";
          d.lineWidth = clamp(z * 0.28, 1, 2.6);
          d.beginPath(); d.moveTo(x, y);
          d.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5 - len * 0.14,
                             x + Math.cos(a) * len, y + Math.sin(a) * len);
          d.stroke();
        }
      });
    }

    /* ---- 2. ocean currents + wave chevrons ---- */
    if (z > 1.7) {
      CURRENTS.forEach(function (cu, ci) {
        if (terra && cu[2][0][0] < -30) return;
        d.strokeStyle = cu[1] ? "rgba(232,110,64,0.42)" : "rgba(52,120,190,0.45)";
        d.lineWidth = clamp(z * 0.4, 1.6, 4);
        d.setLineDash([9, 7]); d.lineDashOffset = -(Date.now() / 140 % 16);
        d.beginPath();
        cu[2].forEach(function (p, pi) { var x = X(p[0]), y = Y(p[1]); if (pi === 0) d.moveTo(x, y); else d.lineTo(x, y); });
        d.stroke(); d.setLineDash([]); d.lineDashOffset = 0;
        /* arrowheads along flow */
        for (var s = 0; s < cu[2].length - 1; s++) {
          var a = cu[2][s], b = cu[2][s + 1];
          var mx = X((a[0] + b[0]) / 2), my = Y((a[1] + b[1]) / 2);
          if (!on(mx, my)) continue;
          var ang = Math.atan2(Y(b[1]) - Y(a[1]), X(b[0]) - X(a[0]));
          var ah = clamp(z * 0.85, 5, 11);
          d.fillStyle = cu[1] ? "rgba(232,110,64,0.65)" : "rgba(52,120,190,0.68)";
          d.beginPath();
          d.moveTo(mx + Math.cos(ang) * ah, my + Math.sin(ang) * ah);
          d.lineTo(mx + Math.cos(ang + 2.5) * ah * 0.72, my + Math.sin(ang + 2.5) * ah * 0.72);
          d.lineTo(mx + Math.cos(ang - 2.5) * ah * 0.72, my + Math.sin(ang - 2.5) * ah * 0.72);
          d.closePath(); d.fill();
        }
        if (z > 5) {
          var mid = cu[2][Math.floor(cu[2].length / 2)];
          var lx = X(mid[0]), ly = Y(mid[1]) - 12;
          if (on(lx, ly)) {
            d.font = "italic 800 10px Georgia,serif"; d.textAlign = "center"; d.textBaseline = "middle";
            d.lineWidth = 3; d.strokeStyle = "rgba(240,248,255,0.85)";
            d.strokeText(cu[0], lx, ly);
            d.fillStyle = cu[1] ? "rgba(168,64,28,0.95)" : "rgba(24,78,140,0.95)";
            d.fillText(cu[0], lx, ly);
          }
        }
      });
      /* wave chevrons in open ocean boxes */
      if (z > 3) {
        var boxes = [[-35, 28], [-155, 8], [75, -28], [155, -12], [-20, -22], [15, 36], [88, 8], [-95, -2]];
        d.strokeStyle = "rgba(255,255,255,0.5)"; d.lineWidth = 1.5;
        boxes.forEach(function (bx, bi) {
          if (hidden(bx[0], bx[1])) return;
          for (var i = 0; i < 26; i++) {
            var h = hashN("wave" + bi + ":" + i + ":" + (tick % 4));
            var x = X(bx[0] + ((h % 160) / 10) - 8), y = Y(bx[1] + (((h >> 8) % 100) / 10) - 5);
            if (!on(x, y)) continue;
            var w = clamp(z * 0.55, 4, 9);
            d.beginPath();
            d.moveTo(x - w, y); d.quadraticCurveTo(x - w * 0.4, y - w * 0.42, x, y);
            d.quadraticCurveTo(x + w * 0.4, y - w * 0.42, x + w, y);
            d.stroke();
          }
        });
      }
    }

    /* ---- 3. dune ridges: crescent arcs ---- */
    if (z > 2.4) {
      DUNES.forEach(function (du, di) {
        if (hidden(du[1], du[2])) return;
        var cx = X(du[1]), cy = Y(du[2]);
        if (cx < -du[3] * z || cx > W + du[3] * z || cy < -du[4] * z || cy > H + du[4] * z) return;
        var n = z < 4 ? 42 : 80;
        for (var i = 0; i < n; i++) {
          var h = hashN("dune" + di + ":" + i);
          var x = X(du[1] + (((h % 200) / 100) - 1) * du[3]);
          var y = Y(du[2] + ((((h >> 8) % 200) / 100) - 1) * du[4]);
          if (!on(x, y, 16)) continue;
          var w = clamp(z * (0.9 + (h % 24) / 18), 6, 22);
          d.strokeStyle = "rgba(176,128,58,0.5)"; d.lineWidth = clamp(z * 0.24, 1.1, 2.2);
          d.beginPath(); d.moveTo(x - w, y);
          d.quadraticCurveTo(x, y - w * 0.46, x + w, y); d.stroke();
          d.strokeStyle = "rgba(255,238,196,0.65)"; d.lineWidth = 1;
          d.beginPath(); d.moveTo(x - w * 0.92, y - 1.6);
          d.quadraticCurveTo(x, y - w * 0.46 - 1.6, x + w * 0.92, y - 1.6); d.stroke();
        }
      });
    }

    /* ---- 4. forest tree clusters ---- */
    if (z > 2.6) {
      FORESTS.forEach(function (fo, fi) {
        if (hidden(fo[1], fo[2])) return;
        var cx = X(fo[1]), cy = Y(fo[2]);
        if (cx < -fo[3] * z || cx > W + fo[3] * z || cy < -fo[4] * z || cy > H + fo[4] * z) return;
        var n = z < 4 ? 34 : z < 7 ? 64 : 96;
        var snowy = season === 3 && Math.abs(fo[2]) > 34;
        var autumn = season === 2 && fo[5] === "broad" && fo[2] > 0;
        var canopy = fo[5] === "jungle" ? "30,122,62" : fo[5] === "pine" ? "34,104,66"
                   : autumn ? "196,112,44" : "52,140,66";
        var canopy2 = fo[5] === "jungle" ? "46,158,80" : fo[5] === "pine" ? "52,138,84"
                    : autumn ? "222,150,58" : "82,172,88";
        var trees = [];
        for (var i = 0; i < n; i++) {
          var h = hashN("tree" + fi + ":" + i);
          var ang = (h % 628) / 100, rad = Math.sqrt(((h >> 6) % 100) / 100);
          var x = X(fo[1] + Math.cos(ang) * rad * fo[3]);
          var y = Y(fo[2] + Math.sin(ang) * rad * fo[4]);
          if (on(x, y, 14)) trees.push([x, y, h]);
        }
        trees.sort(function (a, b) { return a[1] - b[1]; }); /* painter's order */
        trees.forEach(function (t) {
          var x = t[0], y = t[1], h = t[2];
          var s = clamp(z * (0.62 + (h % 30) / 34), 3.4, 12);
          d.fillStyle = "rgba(24,36,16,0.28)";
          d.beginPath(); d.ellipse(x, y + s * 0.34, s * 0.62, s * 0.18, 0, 0, 7); d.fill();
          d.strokeStyle = "rgba(96,64,34,0.9)"; d.lineWidth = Math.max(1, s * 0.14);
          d.beginPath(); d.moveTo(x, y + s * 0.34); d.lineTo(x, y - s * 0.1); d.stroke();
          if (fo[5] === "pine") {
            d.fillStyle = "rgba(" + canopy + ",0.92)";
            d.beginPath(); d.moveTo(x - s * 0.52, y + s * 0.12); d.lineTo(x, y - s * 1.05); d.lineTo(x + s * 0.52, y + s * 0.12); d.closePath(); d.fill();
            d.fillStyle = "rgba(" + canopy2 + ",0.85)";
            d.beginPath(); d.moveTo(x, y - s * 1.05); d.lineTo(x + s * 0.52, y + s * 0.12); d.lineTo(x, y + s * 0.12); d.closePath(); d.fill();
          } else {
            d.fillStyle = "rgba(" + canopy + ",0.9)";
            d.beginPath(); d.arc(x - s * 0.3, y - s * 0.28, s * 0.42, 0, 7); d.fill();
            d.beginPath(); d.arc(x + s * 0.3, y - s * 0.28, s * 0.42, 0, 7); d.fill();
            d.fillStyle = "rgba(" + canopy2 + ",0.92)";
            d.beginPath(); d.arc(x, y - s * 0.58, s * 0.5, 0, 7); d.fill();
          }
          if (snowy) {
            d.fillStyle = "rgba(255,253,248,0.85)";
            d.beginPath(); d.arc(x, y - s * (fo[5] === "pine" ? 0.92 : 0.82), s * 0.2, 0, 7); d.fill();
          }
        });
      });
    }

    /* ---- 5. mountain relief shading: NW light, SE shadow ---- */
    if (z > 2.2) {
      SPINES.forEach(function (sp) {
        if (hidden(sp[1][0][0], sp[1][0][1])) return;
        var pts = sp[1].map(function (p) { return [X(p[0]), Y(p[1])]; });
        var off = clamp(z * 0.85, 4, 13);
        /* shadow band SE */
        d.strokeStyle = "rgba(74,52,34,0.34)"; d.lineWidth = clamp(z * 1.5, 7, 22);
        d.beginPath();
        pts.forEach(function (p, i) { if (i === 0) d.moveTo(p[0] + off, p[1] + off * 0.72); else d.lineTo(p[0] + off, p[1] + off * 0.72); });
        d.stroke();
        /* lit ridge NW */
        d.strokeStyle = "rgba(255,244,214,0.55)"; d.lineWidth = clamp(z * 0.5, 2, 6);
        d.beginPath();
        pts.forEach(function (p, i) { if (i === 0) d.moveTo(p[0] - off * 0.4, p[1] - off * 0.3); else d.lineTo(p[0] - off * 0.4, p[1] - off * 0.3); });
        d.stroke();
        /* foothill hatch ticks SE */
        if (z > 3.6) {
          d.strokeStyle = "rgba(96,68,40,0.5)"; d.lineWidth = 1.4;
          for (var s = 0; s < pts.length - 1; s++) {
            var a = pts[s], b = pts[s + 1];
            var len = Math.hypot(b[0] - a[0], b[1] - a[1]);
            var steps = Math.floor(len / 16);
            for (var q = 0; q < steps; q++) {
              var f = (q + 0.5) / Math.max(1, steps);
              var x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
              if (!on(x, y)) continue;
              d.beginPath(); d.moveTo(x + off * 0.7, y + off * 0.5);
              d.lineTo(x + off * 1.5, y + off * 1.15); d.stroke();
            }
          }
        }
      });
    }

    if (!g || !pack) return;
    var held = {};
    Object.keys(g.owners || {}).forEach(function (k) { held[g.owners[k]] = (held[g.owners[k]] || 0) + 1; });
    var ranked = pack.countries.slice()
      .filter(function (c) { return (held[c.id] || 0) > 0 || c.id === g.countryId; })
      .sort(function (a, b) { return (b.pop || 0) + (held[b.id] || 0) * 4 - ((a.pop || 0) + (held[a.id] || 0) * 4); });

    /* ---- 6. trade lanes + painted ships / camel caravans ---- */
    function pointAlong(pts, t) {
      var segs = [], total = 0, i;
      for (i = 0; i < pts.length - 1; i++) {
        var L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        segs.push(L); total += L;
      }
      var want = t * total;
      for (i = 0; i < segs.length; i++) {
        if (want <= segs[i] || i === segs.length - 1) {
          var f = segs[i] ? clamp(want / segs[i], 0, 1) : 0;
          return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
                  pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f,
                  pts[i + 1][0] >= pts[i][0] ? 1 : -1];
        }
        want -= segs[i];
      }
      return [pts[0][0], pts[0][1], 1];
    }
    function drawShip(x, y, dir, s) {
      d.save(); d.translate(x, y); d.scale(dir, 1);
      d.fillStyle = "rgba(20,40,60,0.25)";
      d.beginPath(); d.ellipse(0, s * 0.52, s * 1.15, s * 0.2, 0, 0, 7); d.fill();
      d.strokeStyle = "rgba(255,255,255,0.65)"; d.lineWidth = 1.3;
      d.beginPath(); d.moveTo(-s * 1.5, s * 0.55); d.quadraticCurveTo(-s * 0.6, s * 0.78, s * 0.4, s * 0.6); d.stroke();
      /* hull */
      d.fillStyle = year >= 1914 ? "#3d4a56" : "#6e4520";
      d.beginPath();
      d.moveTo(-s, 0); d.lineTo(s, 0); d.lineTo(s * 0.72, s * 0.5); d.lineTo(-s * 0.66, s * 0.5);
      d.closePath(); d.fill();
      d.fillStyle = "rgba(255,226,160,0.9)"; d.fillRect(-s, -s * 0.14, s * 2, s * 0.16);
      if (year < 1800) { /* sails */
        d.strokeStyle = "#4a3018"; d.lineWidth = Math.max(1.2, s * 0.12);
        d.beginPath(); d.moveTo(-s * 0.18, 0); d.lineTo(-s * 0.18, -s * 1.5); d.stroke();
        d.beginPath(); d.moveTo(s * 0.48, 0); d.lineTo(s * 0.48, -s * 1.12); d.stroke();
        d.fillStyle = "rgba(255,250,236,0.96)";
        d.beginPath(); d.moveTo(-s * 0.12, -s * 1.46);
        d.quadraticCurveTo(s * 0.42, -s * 0.95, -s * 0.12, -s * 0.42); d.closePath(); d.fill();
        d.fillStyle = "rgba(240,228,200,0.95)";
        d.beginPath(); d.moveTo(s * 0.53, -s * 1.08);
        d.quadraticCurveTo(s * 0.95, -s * 0.72, s * 0.53, -s * 0.34); d.closePath(); d.fill();
        d.fillStyle = "#c0392b";
        d.beginPath(); d.moveTo(-s * 0.18, -s * 1.5); d.lineTo(s * 0.22, -s * 1.38); d.lineTo(-s * 0.18, -s * 1.26); d.closePath(); d.fill();
      } else { /* steamer / cargo: funnel + smoke */
        d.fillStyle = "#54443a"; d.fillRect(-s * 0.72, -s * 0.52, s * 1.1, s * 0.4);
        d.fillStyle = "#2c2c30"; d.fillRect(-s * 0.1, -s * 1.05, s * 0.34, s * 0.6);
        d.fillStyle = "#c0392b"; d.fillRect(-s * 0.1, -s * 1.05, s * 0.34, s * 0.16);
        d.fillStyle = "rgba(240,240,244,0.75)";
        for (var p = 0; p < 3; p++) {
          d.beginPath();
          d.arc(-s * 0.28 - p * s * 0.42, -s * 1.22 - p * s * 0.24, s * (0.2 + p * 0.09), 0, 7);
          d.fill();
        }
        if (year >= 1914) { d.fillStyle = "#7a8a96"; d.fillRect(s * 0.42, -s * 0.44, s * 0.5, s * 0.32); }
      }
      d.restore();
    }
    function drawCamel(x, y, dir, s, phase) {
      d.save(); d.translate(x, y); d.scale(dir, 1);
      d.fillStyle = "rgba(60,40,16,0.3)";
      d.beginPath(); d.ellipse(0, s * 0.62, s * 0.95, s * 0.16, 0, 0, 7); d.fill();
      d.strokeStyle = "#8a5f2e"; d.lineWidth = Math.max(1.2, s * 0.15);
      var sw = Math.sin(phase) * s * 0.22;
      d.beginPath();
      d.moveTo(-s * 0.55, s * 0.18); d.lineTo(-s * 0.55 + sw, s * 0.6);
      d.moveTo(-s * 0.34, s * 0.18); d.lineTo(-s * 0.34 - sw, s * 0.6);
      d.moveTo(s * 0.42, s * 0.18); d.lineTo(s * 0.42 - sw, s * 0.6);
      d.moveTo(s * 0.62, s * 0.18); d.lineTo(s * 0.62 + sw, s * 0.6);
      d.stroke();
      d.fillStyle = "#b07f3e";
      d.beginPath(); d.ellipse(0, 0, s * 0.78, s * 0.36, 0, 0, 7); d.fill();
      d.beginPath(); d.arc(-s * 0.3, -s * 0.34, s * 0.27, Math.PI, 0); d.fill(); /* humps */
      d.beginPath(); d.arc(s * 0.22, -s * 0.34, s * 0.27, Math.PI, 0); d.fill();
      d.strokeStyle = "#a87436"; d.lineWidth = Math.max(1.4, s * 0.22);
      d.beginPath(); d.moveTo(s * 0.68, -s * 0.12);
      d.quadraticCurveTo(s * 1.0, -s * 0.55, s * 1.08, -s * 0.78); d.stroke();
      d.fillStyle = "#b07f3e";
      d.beginPath(); d.ellipse(s * 1.18, -s * 0.8, s * 0.24, s * 0.14, 0.3, 0, 7); d.fill();
      /* cargo bundle */
      d.fillStyle = "#7a2e6e"; d.fillRect(-s * 0.42, -s * 0.72, s * 0.66, s * 0.34);
      d.fillStyle = "#f6dc8a"; d.fillRect(-s * 0.42, -s * 0.72, s * 0.66, s * 0.1);
      d.restore();
    }
    if (z > 2.4) {
      SEA_LANES.forEach(function (lane, li) {
        if (year < lane[2] || year > lane[3]) return;
        if (terra && lane[1][0][0] < -28) return;
        d.strokeStyle = "rgba(30,110,160,0.4)"; d.lineWidth = 1.6; d.setLineDash([2, 6]);
        d.beginPath();
        lane[1].forEach(function (p, pi) { var x = X(p[0]), y = Y(p[1]); if (pi === 0) d.moveTo(x, y); else d.lineTo(x, y); });
        d.stroke(); d.setLineDash([]);
        var ships = z > 4 ? 2 : 1;
        for (var sh = 0; sh < ships; sh++) {
          var t = ((Date.now() / 26000) + li * 0.23 + sh * 0.5) % 1;
          var pos = pointAlong(lane[1], t);
          var x = X(pos[0]), y = Y(pos[1]);
          if (on(x, y, 20)) drawShip(x, y, pos[2], clamp(z * 0.72, 5, 13));
        }
      });
      ROADS14.forEach(function (road, ri) {
        if (year > road[2]) return;
        d.strokeStyle = "rgba(150,104,48,0.45)"; d.lineWidth = 1.7; d.setLineDash([5, 5]);
        d.beginPath();
        road[1].forEach(function (p, pi) { var x = X(p[0]), y = Y(p[1]); if (pi === 0) d.moveTo(x, y); else d.lineTo(x, y); });
        d.stroke(); d.setLineDash([]);
        if (year < 1900) {
          var t = ((Date.now() / 30000) + ri * 0.31) % 1;
          for (var cm = 0; cm < 3; cm++) {
            var pos = pointAlong(road[1], clamp(t - cm * 0.012, 0, 1));
            var x = X(pos[0]), y = Y(pos[1]);
            if (on(x, y, 20)) drawCamel(x, y, pos[2], clamp(z * 0.62, 4.5, 11), Date.now() / 260 + cm);
          }
        }
      });
    }

    /* ---- 7. capital glow (+ modern city lights, 1900+ only) ---- */
    var glowN = z < 3 ? 10 : z < 5.5 ? 18 : 28;
    ranked.slice(0, glowN).forEach(function (c, idx) {
      var cp = capital(g.packId, c.id);
      if (!cp[1] && !cp[2]) return;
      var x = X(cp[1]), y = Y(cp[2]);
      if (!on(x, y, 40)) return;
      var mine = c.id === g.countryId;
      var pulse = mine ? 1 + Math.sin(Date.now() / 620) * 0.16 : 1;
      var r = clamp(z * (mine ? 3.4 : 2.2), 12, 46) * pulse * (1 + clamp((c.pop || 5) / 220, 0, 0.7));
      var gr = d.createRadialGradient(x, y, 1, x, y, r);
      gr.addColorStop(0, mine ? "rgba(255,224,130,0.5)" : "rgba(255,240,196,0.34)");
      gr.addColorStop(0.55, mine ? "rgba(246,205,92,0.2)" : "rgba(255,240,196,0.13)");
      gr.addColorStop(1, "rgba(255,240,196,0)");
      d.fillStyle = gr;
      d.beginPath(); d.arc(x, y, r, 0, 7); d.fill();
      if (mine) {
        d.strokeStyle = "rgba(246,220,138,0.85)"; d.lineWidth = 1.8;
        d.beginPath(); d.arc(x, y, r * 0.62, 0, 7); d.stroke();
      }
      if (year >= 1900 && z > 3.2) { /* electric city lights */
        var lights = idx < 6 ? 42 : idx < 14 ? 26 : 14;
        for (var li = 0; li < lights; li++) {
          var h = hashN("lights" + c.id + ":" + li);
          var ang = (h % 628) / 100, rad = Math.sqrt(((h >> 6) % 100) / 100) * r * 0.85;
          var lx = x + Math.cos(ang) * rad, ly = y + Math.sin(ang) * rad * 0.72;
          var tw = 0.55 + ((h + tick) % 5) / 9;
          d.fillStyle = "rgba(255,214,110," + tw + ")";
          d.beginPath(); d.arc(lx, ly, 1 + (h % 3) * 0.45, 0, 7); d.fill();
        }
      }
    });

    /* ---- 8. battle dust at war fronts ---- */
    (g.wars || []).forEach(function (w, wi) {
      var enemyId = w.enemy || w.targetId || w.target;
      var myCap = capital(g.packId, g.countryId), eCap = capital(g.packId, enemyId);
      if (!myCap[1] || !eCap[1]) return;
      var pr = clamp(isFinite(w.progress) ? w.progress : 30, 0, 100) / 100;
      var fx = X(myCap[1] + (eCap[1] - myCap[1]) * pr);
      var fy = Y(myCap[2] + (eCap[2] - myCap[2]) * pr);
      if (!on(fx, fy, 70)) return;
      var band = clamp(z * 4.2, 24, 68);
      for (var i = 0; i < 22; i++) {
        var h = hashN("dust" + wi + ":" + i + ":" + tick);
        var dx = fx + (((h % 200) / 100) - 1) * band;
        var dy = fy + ((((h >> 8) % 140) / 100) - 0.7) * band * 0.7 - (tick % 3) * 2;
        var r = 5 + (h % 14) + band * 0.08;
        var gr = d.createRadialGradient(dx, dy, 1, dx, dy, r);
        gr.addColorStop(0, "rgba(196,164,116,0.34)");
        gr.addColorStop(1, "rgba(196,164,116,0)");
        d.fillStyle = gr;
        d.beginPath(); d.ellipse(dx, dy, r, r * 0.58, 0.4, 0, 7); d.fill();
      }
      /* embers */
      d.fillStyle = "rgba(255,140,52,0.9)";
      for (var e = 0; e < 12; e++) {
        var eh = hashN("ember" + wi + ":" + e + ":" + tick);
        var ex = fx + (((eh % 160) / 100) - 0.8) * band * 0.8;
        var ey = fy - (eh % 26) - (tick % 4) * 3;
        d.beginPath(); d.arc(ex, ey, 1 + (eh % 3) * 0.5, 0, 7); d.fill();
      }
      /* siege smoke column over enemy capital when closing in */
      if (pr >= 0.7) {
        var sx = X(eCap[1]), sy = Y(eCap[2]);
        for (var sm = 0; sm < 6; sm++) {
          var sr2 = 6 + sm * 3.4;
          d.fillStyle = "rgba(70,64,60," + (0.34 - sm * 0.045) + ")";
          d.beginPath();
          d.ellipse(sx + sm * 3.2 + Math.sin(tick + sm) * 2, sy - 10 - sm * 9, sr2, sr2 * 0.62, 0.3, 0, 7);
          d.fill();
        }
      }
    });
  }

  var saveTest = testSaveCode();
  setInterval(function () {
    if (document.hidden) return;
    try { balance(); } catch (e) {}
    try { draw(); } catch (e) {}
    try { fixImportBox(); } catch (e) {}
  }, 520);
  try { balance(); draw(); } catch (e) {}

  window.__SOVEREIGN_PASSC14__ = {
    stamp: "v-passc-14",
    forests: FORESTS.length, duneSeas: DUNES.length, spines: SPINES.length,
    currents: CURRENTS.length, seaLanes: SEA_LANES.length, roads: ROADS14.length,
    grainFields: GRAIN.length, saveTest: saveTest,
    testSaveCode: testSaveCode, probeWar: probeWar, draw: draw
  };
})();
