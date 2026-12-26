
/* SOVEREIGN v-passc-16 — Loop 16: map crazy 4, the inhabited layer.
   Province capital dots seated on the REAL region geometry (kf clip
   table + Rt polygons, area-weighted centroid, chunked build, owner
   colours, fortress diamonds, player gold / enemy red rings), label
   leader lines (elbow leaders, collision-tried offsets), port cranes
   (wooden derricks before 1900, gantry cranes with travelling trolley
   and swinging container after), river ports with barges, winter ice
   roads (zimniks, Ladoga 1941-44, Baltic + Baikal ice, season-gated),
   monsoon wind arrows (SW / NE / West African / Australian, doy-window
   gated, direction true), tectonic fault lines with tick marks, polar
   aurora as BRIGHT mint-violet ribbons over daylight ice, canal locks
   (stepped chambers, ship stepping through; Suez drawn sea-level,
   because it is), desert oases (palms, pool, tents), steppe grass
   waves (travelling wind-gust bands, seasonal colour).
   DAYLIGHT LAW (permanent): no night terminator, no dark side, no
   dimming layer ever. Aurora is additive light on a bright map.
   Perf: shares the v15 budget (reads its auto-tier), DPR cap 1.5,
   bbox culling, seat build chunked 60 regions/tick, redraw only on
   camera/day/tick change, low quality = province dots + labels only.
   Probe on window.__SOVEREIGN_PASSC16__.

   10 WRONG (found this loop): 1 provinces were invisible geography —
   regions existed in text and war math but no seat on the map, so
   taking land piece by piece had no visible pieces; 2 labels floated
   unattached, at high zoom you could not tell which dot a name owned;
   3 harbours had ships leaving (v15) but no cranes loading them, ports
   read as anchorages not working docks; 4 great river ports (Baghdad,
   Wuhan, St Louis, Manaus) absent — rivers carried flow dashes to
   nowhere; 5 winter was only snow paint, the ice roads that actually
   fed Leningrad and still feed Siberian/Canadian mines never showed;
   6 monsoons — the wind that built Indian Ocean trade — had no arrows,
   seasons changed colour but never direction; 7 fault lines absent,
   Anatolia/Japan/California sat calm on a map that knows volcanoes;
   8 the v15 plan promised a "night terminator (bright-safe)" and
   "aurora at polar night" — both break the permanent bright-daylight
   law, struck from the roadmap for good; 9 canals were strait labels
   only, Panama's locks and Suez's sea-level cut looked identical;
   10 deserts and steppe were texture without life — no oases on the
   caravan roads, grass never moved in the wind.
   10 BETTER (done / next): 1 real-geometry province seats, owner
   colours, fortress diamonds, war rings; 2 elbow leader lines with
   collision-tried label offsets, shared by province/oasis/lock/port
   names; 3 era-true cranes, animated trolley + container; 4 named
   river ports, era-gated, barges moored; 5 season-gated ice roads
   with sled convoys, Ladoga dated 1941-44; 6 four monsoon systems,
   doy-true windows and directions; 7 nine fault systems, ticked,
   labelled at zoom; 8 bright-safe aurora ribbons, winter-pole only,
   zero darkening; 9 stepped lock chambers with a ship stepping
   through, Suez honestly sea-level; 10 oases with palms/pool/tents +
   steppe gust waves. Next: irrigation canals + qanat lines, lighthouse
   beams (bright-safe), mountain passes with seasonal closure, ferry
   routes, salt pans + caravan wells, glacier tongues, coral atoll
   lagoons, city walls at high zoom, battlefield markers with dates,
   pilgrimage routes. */
(function () {
  "use strict";
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hashN(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
  function bridge() { return window.__SOVEREIGN_BRIDGE__ || null; }
  function game() { var b = bridge(); try { return b && b.get ? b.get() : null; } catch (e) { return null; } }
  function packs() { var b = bridge(); return (b && b.packs) || window.C3 || {}; }
  function packOf(g) { return g ? packs()[g.packId] || null : null; }
  function capital(packId, id) { try { return window.y1(packId, id); } catch (e) { return ["Capital", 0, 0]; } }

  /* ================= data ================= */
  /* cranes: [name, lon, lat, quay bearing deg screen, fromYear] */
  var CRANES = [
    ["Istanbul", 28.97, 41.01, 20, 0], ["Venice", 12.34, 45.44, -30, 0], ["Alexandria", 29.9, 31.2, 0, 0],
    ["Lisbon", -9.14, 38.72, 70, 0], ["London", 0.5, 51.5, 0, 0], ["Rotterdam", 4.5, 51.95, 0, 0],
    ["Hamburg", 9.9, 53.55, 0, 0], ["Marseille", 5.37, 43.3, 40, 0], ["Genoa", 8.93, 44.4, 20, 0],
    ["Piraeus", 23.65, 37.94, 0, 0], ["Odessa", 30.7, 46.5, 0, 1794], ["Beirut", 35.5, 33.9, 60, 0],
    ["Haifa", 35, 32.8, 60, 0], ["Jeddah", 39.2, 21.5, 60, 0], ["Aden", 45, 12.8, 0, 0],
    ["Dubai", 55.27, 25.2, -40, 0], ["Karachi", 67, 24.86, 30, 0], ["Mumbai", 72.8, 19.1, 60, 0],
    ["Chennai", 80.27, 13.08, 60, 0], ["Colombo", 79.85, 6.95, 60, 0], ["Chittagong", 91.8, 22.3, 0, 0],
    ["Singapore", 103.85, 1.29, 0, 0], ["Jakarta", 106.85, -6.1, 0, 0], ["Manila", 120.98, 14.6, 60, 1571],
    ["Hong Kong", 114.17, 22.32, -30, 0], ["Shanghai", 121.5, 31.2, 0, 0], ["Yokohama", 139.7, 35.4, -40, 0],
    ["Vladivostok", 131.9, 43.1, -40, 1860], ["Cape Town", 18.42, -33.92, 0, 1652],
    ["Durban", 31.05, -29.86, 60, 1824], ["Dar es Salaam", 39.28, -6.79, 60, 0], ["Lagos", 3.39, 6.45, 0, 0],
    ["Dakar", -17.45, 14.72, 60, 0], ["Algiers", 3.05, 36.77, 0, 0], ["Tunis", 10.2, 36.8, -40, 0],
    ["New York", -74.01, 40.71, 60, 1624], ["Havana", -82.4, 23.1, 0, 1519], ["Veracruz", -96.1, 19.2, 60, 1519],
    ["Rio", -43.2, -22.9, -40, 1565], ["Buenos Aires", -58.38, -34.6, 60, 1536],
    ["Valparaíso", -71.6, -33, 60, 1544], ["Callao", -77.15, -12, 60, 1537],
    ["Los Angeles", -118.24, 34.05, 60, 0], ["Sydney", 151.2, -33.9, 60, 1788], ["Auckland", 174.8, -36.8, 0, 1840]
  ];
  /* river ports: [name, lon, lat, fromYear] */
  var RIVER_PORTS = [
    ["Baghdad", 44.4, 33.3, 762], ["Basra", 47.8, 30.5, 636], ["Cairo", 31.24, 30.06, 0],
    ["Khartoum", 32.53, 15.5, 1821], ["Patna", 85.14, 25.6, 0], ["Varanasi", 83, 25.32, 0],
    ["Guwahati", 91.74, 26.14, 0], ["Lahore", 74.3, 31.55, 0], ["Multan", 71.47, 30.2, 0],
    ["Wuhan", 114.3, 30.59, 0], ["Chongqing", 106.55, 29.56, 0], ["Nanjing", 118.8, 32.06, 0],
    ["Harbin", 126.53, 45.8, 1898], ["Mandalay", 96.08, 21.98, 1857], ["Vientiane", 102.63, 17.97, 0],
    ["Phnom Penh", 104.92, 11.54, 1434], ["Kyiv", 30.52, 50.45, 0], ["Belgrade", 20.46, 44.82, 0],
    ["Budapest", 19.05, 47.5, 0], ["Vienna", 16.37, 48.2, 0], ["Lyon", 4.83, 45.76, 0],
    ["Seville", -5.99, 37.39, 0], ["Porto", -8.61, 41.16, 0], ["Kazan", 49.12, 55.79, 1005],
    ["Nizhny Novgorod", 44, 56.33, 1221], ["Volgograd", 44.51, 48.71, 1589],
    ["St Louis", -90.2, 38.63, 1764], ["Cincinnati", -84.51, 39.1, 1788], ["Memphis", -90.05, 35.15, 1819],
    ["Manaus", -60.02, -3.12, 1669], ["Iquitos", -73.25, -3.75, 1864], ["Asunción", -57.63, -25.26, 1537],
    ["Rosario", -60.64, -32.95, 1730], ["Timbuktu", -3.01, 16.77, 0], ["Mopti", -4.2, 14.49, 0],
    ["Kisangani", 25.19, 0.52, 1883], ["Brazzaville", 15.27, -4.26, 1880]
  ];
  /* ice roads: [name, pts, fromYear, toYear] — winter north only */
  var ICE_ROADS = [
    ["Road of Life · Ladoga", [[30.5, 60.05], [31.2, 60.35], [32.3, 60.6]], 1941, 1944],
    ["Baikal ice road", [[104.3, 52.8], [105.8, 53.2], [107, 53.4]], 0, 9999],
    ["Yakutsk–Magadan zimnik", [[129.73, 62.03], [135, 62.8], [142, 63.2], [150.8, 59.56]], 1932, 9999],
    ["Tibbitt–Contwoyto ice road", [[-114.4, 62.45], [-112.5, 63.6], [-110.5, 64.7]], 1982, 9999],
    ["Great Slave Lake crossing", [[-114.4, 62.45], [-113.8, 61.9], [-114.6, 61.3]], 0, 9999],
    ["Pärnu–Kihnu ice road", [[24.5, 58.38], [24.05, 58.2], [23.98, 58.12]], 0, 9999],
    ["Volga ice crossing", [[49.12, 55.79], [49.6, 55.6], [50.2, 55.45]], 0, 9999],
    ["Hudson Bay winter road", [[-94.17, 58.77], [-92, 57.5], [-89.5, 55.5]], 0, 9999],
    ["Ob winter road", [[66.6, 66.53], [69, 66.8], [72.5, 67.2]], 0, 9999],
    ["Lena ice road", [[129.73, 62.03], [126, 64], [123, 66.5], [127.4, 70.7]], 0, 9999]
  ];
  /* monsoons: [name, lon, lat, rx, ry, dirLon, dirLat, doyFrom, doyTo] wraps year if from>to */
  var MONSOONS = [
    ["SW monsoon", 62, 13, 15, 8, 1, 0.62, 152, 273],
    ["NE monsoon", 66, 14, 14, 7.5, -1, -0.55, 305, 45],
    ["West African monsoon", 2, 9, 13, 5.5, 0.55, 0.85, 152, 273],
    ["Australian monsoon", 132, -11, 11, 4.5, 0.8, -0.6, 335, 75],
    ["East Asian monsoon", 124, 27, 9, 7, -0.35, 0.95, 166, 243]
  ];
  function monsoonActive(m, doy) {
    return m[7] <= m[8] ? (doy >= m[7] && doy <= m[8]) : (doy >= m[7] || doy <= m[8]);
  }
  /* faults: [name, pts, labelLon, labelLat, angleDeg] */
  var FAULTS = [
    ["San Andreas Fault", [[-122.5, 37.7], [-120.5, 35.2], [-118, 34], [-115.8, 32.8]], -121.6, 36.4, -52],
    ["North Anatolian Fault", [[29.9, 40.8], [33, 40.9], [36.5, 40.6], [40.5, 39.8]], 34.8, 41.7, 0],
    ["East Anatolian Fault", [[36.2, 36.6], [38.5, 38.2], [40.5, 39.8]], 37.2, 37.2, 42],
    ["Alpine–Himalayan belt", [[6, 44], [14, 46.5], [22, 42], [30, 39.5], [44, 38], [54, 33], [66, 34], [76, 35.5], [86, 28.5], [95, 28]], 52, 35.6, -18],
    ["Japan Trench", [[142.5, 44], [143, 40], [141.8, 36], [140.8, 33]], 144.6, 39.5, 78],
    ["Andes subduction", [[-76, 4], [-78, -6], [-72, -16], [-70.5, -26], [-71.5, -36], [-73, -46]], -75.5, -21, 80],
    ["Mid-Atlantic Ridge", [[-18, 66], [-30, 52], [-42, 32], [-28, 12], [-14, -8], [-12, -28], [-14, -48]], -31, 22, 62],
    ["East African Rift", [[40, 13], [37.5, 6], [36.5, -2], [34.5, -9], [35.5, -16]], 39.8, -3, 76],
    ["Zagros fold belt", [[44, 36], [48, 33], [53, 29.5], [57, 27.5]], 49.5, 30.2, -28],
    ["Dead Sea Transform", [[36.2, 36.6], [35.8, 33.5], [35.5, 31.2], [35.2, 29.3]], 33.6, 32.6, 82]
  ];
  /* canal locks: [name, lon, lat, fromYear, chambers, angleDeg] chambers 0 = sea-level */
  var LOCKS = [
    ["Panama · Gatun Locks", -79.92, 9.27, 1914, 3, 55], ["Panama · Miraflores", -79.59, 8.99, 1914, 2, 55],
    ["Suez · sea-level canal", 32.45, 30.55, 1869, 0, 78], ["Kiel Canal", 9.7, 54.35, 1895, 1, 25],
    ["Welland Canal", -79.2, 43.18, 1932, 8, 80], ["Erie Canal", -76.5, 43.05, 1825, 5, 0],
    ["Grand Canal", 119.42, 32.39, 605, 4, 70], ["Manchester Ship Canal", -2.75, 53.4, 1894, 5, 8],
    ["White Sea–Baltic Canal", 34.8, 63.9, 1933, 6, 60], ["Rhine–Main–Danube", 11.1, 49.2, 1992, 5, 30],
    ["North Sea Canal", 4.75, 52.45, 1876, 1, 12], ["Corinth Canal", 22.98, 37.91, 1893, 0, -38]
  ];
  /* oases: [name, lon, lat, fromYear] */
  var OASES = [
    ["Siwa", 25.52, 29.2, 0], ["Ghadames", 9.5, 30.13, 0], ["Kufra", 23.3, 24.18, 0],
    ["Figuig", -1.23, 32.12, 0], ["Palmyra", 38.27, 34.55, 0], ["Al-Hasa", 49.59, 25.43, 0],
    ["Liwa", 53.77, 23.13, 0], ["AlUla", 37.92, 26.61, 0], ["Tayma", 38.55, 27.63, 0],
    ["Turpan", 89.18, 42.95, 0], ["Dunhuang", 94.66, 40.14, 0], ["Kashgar", 75.99, 39.47, 0],
    ["Merv", 62.19, 37.66, 0], ["Khiva", 60.36, 41.38, 0], ["Bukhara", 64.43, 39.77, 0],
    ["Tamanrasset", 5.52, 22.79, 0], ["Agadez", 7.99, 16.97, 0], ["Bilma", 12.92, 18.69, 0],
    ["Alice Springs", 133.88, -23.8, 1872], ["Coober Pedy", 134.75, -29.01, 1915]
  ];
  /* grass fields: [name, lon, lat, rx, ry] */
  var GRASS = [
    ["Pontic steppe", 33, 48.2, 10, 2.6], ["Kazakh steppe", 62, 49.5, 17, 3.4],
    ["Mongolian steppe", 106, 47, 11, 3], ["Great Plains", -102, 43.5, 12, 5],
    ["Pampas", -63, -35, 6.5, 4], ["Savanna", 24, -9, 11, 5],
    ["Australian grassland", 144, -24.5, 9, 4], ["Anatolian steppe", 33, 39.2, 6.5, 2]
  ];

  /* ================= perf (shares the v15 budget) ================= */
  var perf = { ema: 0, samples: 0, tier: 0, draws: 0, lastMs: 0 };
  function quality() {
    if (document.body.classList.contains("sv7-q-low")) return "low";
    if (document.body.classList.contains("sv7-q-balanced")) return "balanced";
    return "high";
  }
  function effTier() {
    var t = perf.tier;
    var p15 = window.__SOVEREIGN_PASSC15__;
    if (p15 && p15.perf) { try { t = Math.max(t, p15.perf().tier || 0); } catch (e) {} }
    var q = quality();
    return Math.max(t, q === "low" ? 2 : q === "balanced" ? 1 : 0);
  }
  function noteDraw(ms) {
    perf.lastMs = ms; perf.draws++;
    perf.ema = perf.samples ? perf.ema * 0.82 + ms * 0.18 : ms;
    perf.samples++;
    if (perf.samples % 8 === 0) {
      if (perf.ema > 14 && perf.tier < 2) perf.tier++;
      else if (perf.ema < 5 && perf.tier > 0) perf.tier--;
    }
  }
  var CAP = [1, 0.6, 0.32];

  /* ================= province seats from real geometry ================= */
  function clipRing(pts, clip) {
    var idx = clip.axis === "lon" ? 0 : 1, v = clip.v, lt = clip.op === "<";
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      var cur = pts[i], prv = pts[(i + pts.length - 1) % pts.length];
      var curIn = lt ? cur[idx] < v : cur[idx] > v;
      var prvIn = lt ? prv[idx] < v : prv[idx] > v;
      if (curIn !== prvIn) {
        var f = (v - prv[idx]) / (cur[idx] - prv[idx] || 1e-9);
        out.push([prv[0] + (cur[0] - prv[0]) * f, prv[1] + (cur[1] - prv[1]) * f]);
      }
      if (curIn) out.push(cur);
    }
    return out;
  }
  function ringAreaCentroid(pts) {
    var a = 0, cx = 0, cy = 0;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], q = pts[(i + 1) % pts.length];
      var cross = p[0] * q[1] - q[0] * p[1];
      a += cross; cx += (p[0] + q[0]) * cross; cy += (p[1] + q[1]) * cross;
    }
    if (Math.abs(a) < 1e-9) return null;
    return { area: Math.abs(a / 2), lon: cx / (3 * a), lat: cy / (3 * a) };
  }
  function pointInRing(lon, lat, pts) {
    var inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function regionSeat(region) {
    var kf = window.kf || {};
    var parts = kf[region.id] ||
      (region.id.indexOf("x") === 0 ? [{ iso: region.id.slice(1), clips: [] }] : null);
    if (!parts || !window.Rt) return null;
    var geo;
    try { geo = window.Rt(); } catch (e) { return null; }
    var best = null;
    parts.forEach(function (part) {
      var gc = geo && geo.get ? geo.get(part.iso) : null;
      if (!gc) return;
      (gc.polys || []).forEach(function (poly) {
        var pts = poly.outer || [];
        (part.clips || []).forEach(function (c) { pts = clipRing(pts, c); });
        if (pts.length < 3) return;
        var ac = ringAreaCentroid(pts);
        if (ac && ac.area > 0.002 && (!best || ac.area > best.area)) {
          ac.pts = pts; best = ac;
        }
      });
    });
    if (!best) return null;
    var lon = best.lon, lat = best.lat;
    if (!pointInRing(lon, lat, best.pts)) {
      /* concave region: pull toward the nearest ring vertex until inside */
      var near = best.pts[0], nd = 1e18;
      best.pts.forEach(function (p) {
        var dd = (p[0] - lon) * (p[0] - lon) + (p[1] - lat) * (p[1] - lat);
        if (dd < nd) { nd = dd; near = p; }
      });
      for (var f = 0.25; f <= 1; f += 0.25) {
        var tx = lon + (near[0] - lon) * f, ty = lat + (near[1] - lat) * f;
        if (pointInRing(tx, ty, best.pts)) { lon = tx; lat = ty; break; }
        if (f === 1) { lon = near[0]; lat = near[1]; }
      }
    }
    return { lon: lon, lat: lat, area: best.area };
  }
  var seatCache = {};   /* packId -> {done,total,queue,seats:{regionId:seat},colors:{}} */
  function seatState(pack) {
    var st = seatCache[pack.id];
    if (st) return st;
    var countries = (pack.countries || []).slice().sort(function (a, b) { return (b.pop || 0) - (a.pop || 0); });
    var queue = [], colors = {};
    countries.forEach(function (c) {
      colors[c.id] = c.color || "#8a7a5a";
      (c.regions || []).forEach(function (r) { queue.push({ country: c, region: r }); });
    });
    st = { done: 0, total: queue.length, queue: queue, seats: {}, colors: colors };
    seatCache[pack.id] = st;
    return st;
  }
  function buildSeats(pack, budget) {
    var st = seatState(pack), n = 0;
    while (st.done < st.total && n < budget) {
      var item = st.queue[st.done++];
      var seat = null;
      try { seat = regionSeat(item.region); } catch (e) { seat = null; }
      if (seat) {
        seat.name = item.region.name; seat.fortress = !!item.region.fortress;
        seat.home = item.country.id; seat.regionId = item.region.id;
        st.seats[item.region.id] = seat;
      }
      n++;
    }
    return st;
  }

  /* ================= overlay canvas ================= */
  var overlay = document.createElement("canvas");
  overlay.id = "sv16-overlay";
  overlay.style.cssText = "position:fixed;inset:0;z-index:31;pointer-events:none;display:none";
  document.body.appendChild(overlay);
  var lastKey = "";

  function pointAlong(pts, t) {
    var segs = [], total = 0, i;
    for (i = 0; i < pts.length - 1; i++) {
      var L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segs.push(L); total += L;
    }
    var want = clamp(t, 0, 1) * total;
    for (i = 0; i < segs.length; i++) {
      if (want <= segs[i] || i === segs.length - 1) {
        var f = segs[i] ? clamp(want / segs[i], 0, 1) : 0;
        return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
                pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
      }
      want -= segs[i];
    }
    return [pts[0][0], pts[0][1]];
  }

  function draw() {
    var hud = document.querySelector(".hud-bar");
    var api = window.__SV_MAP_API__;
    if (!hud || !api || !api.camera ||
        document.querySelector(".game-panel,.pc-overlay,.sv12-modal,.sv11-modal,.sv7-modal") ||
        document.querySelector('[role="dialog"]')) {
      overlay.style.display = "none"; return;
    }
    var cam = api.camera(), g = game(), pack = packOf(g);
    if (g && g.sv12 && g.sv12.mapDetail === false) { overlay.style.display = "none"; return; }
    var seatsBuilt = pack ? (seatCache[pack.id] ? seatCache[pack.id].done : 0) : 0;
    var seatsTotal = pack ? (seatCache[pack.id] ? seatCache[pack.id].total : -1) : 0;
    var tick = Math.floor(Date.now() / 1100);
    var key = [cam.lon.toFixed(2), cam.lat.toFixed(2), cam.z.toFixed(2), g ? g.day : 0,
      g ? g.countryId : "", g ? (g.wars || []).length : 0,
      seatsBuilt < seatsTotal ? seatsBuilt : "done", tick, effTier(),
      window.innerWidth, window.innerHeight].join("|");
    if (key === lastKey) return;
    lastKey = key;
    var t0 = performance.now();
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
    var z = cam.z, tier = effTier(), capMul = CAP[tier], low = quality() === "low";
    function X(lon) { return W / 2 + (lon - cam.lon) * z; }
    function Y(lat) { return H / 2 - (lat - cam.lat) * z; }
    function on(x, y, m) { m = m || 0; return x > 54 - m && x < W - 14 + m && y > 58 - m && y < H - 84 + m; }
    var day = g ? (g.day || 0) : 0;
    var doy = ((day % 365) + 365) % 365;
    var year = pack ? pack.startYear + Math.floor(day / 365) : 2026;
    var terra = !!(pack && pack.mode === "empire" && year < 1492);
    function hidden(lon, lat) { return terra && (lon < -28 || (lon > 110 && lat < -8)); }
    var winterN = doy > 325 || doy < 70;
    var winterS = doy > 145 && doy < 245;
    d.lineCap = "round"; d.lineJoin = "round";
    var placed = [];
    function labelFree(x, y, w, h) {
      h = h || 16;
      for (var i = 0; i < placed.length; i++) {
        var p = placed[i];
        if (Math.abs(p[0] - x) < (p[2] + w) / 2 + 7 && Math.abs(p[1] - y) < (p[3] + h) / 2 + 4) return false;
      }
      placed.push([x, y, w, h]); return true;
    }
    function plainText(t, x, y, size, color, italic, angle) {
      d.save(); d.translate(x, y); if (angle) d.rotate(angle);
      d.font = (italic ? "italic " : "") + "800 " + size + "px Georgia,serif";
      var w = d.measureText(t).width;
      if (!labelFree(x, y, w)) { d.restore(); return false; }
      d.textAlign = "center"; d.textBaseline = "middle"; d.lineJoin = "round";
      d.lineWidth = 3; d.strokeStyle = "rgba(255,248,226,0.88)";
      d.strokeText(t, 0, 0); d.fillStyle = color; d.fillText(t, 0, 0);
      d.restore(); return true;
    }
    /* label with elbow leader line from anchor (ax,ay); tries offsets */
    function leaderLabel(t, ax, ay, size, color, italic) {
      d.font = (italic ? "italic " : "") + "800 " + size + "px Georgia,serif";
      var w = d.measureText(t).width;
      var offs = [[16, -16], [-16, -16], [16, 16], [-16, 16], [20, 0], [-20, 0], [0, -20], [0, 20]];
      for (var i = 0; i < offs.length; i++) {
        var lx = ax + offs[i][0] + (offs[i][0] > 0 ? w / 2 : offs[i][0] < 0 ? -w / 2 : 0);
        var ly = ay + offs[i][1];
        if (!on(lx, ly)) continue;
        if (!labelFree(lx, ly, w)) continue;
        var ex = lx + (offs[i][0] > 0 ? -w / 2 - 3 : offs[i][0] < 0 ? w / 2 + 3 : 0);
        d.strokeStyle = "rgba(90,64,28,0.75)"; d.lineWidth = 1.2;
        d.beginPath(); d.moveTo(ax, ay);
        d.lineTo(ax + offs[i][0] * 0.55, ay + offs[i][1]);
        d.lineTo(ex, ly); d.stroke();
        d.fillStyle = "rgba(90,64,28,0.9)";
        d.beginPath(); d.arc(ax, ay, 1.7, 0, 7); d.fill();
        d.textAlign = "center"; d.textBaseline = "middle"; d.lineJoin = "round";
        d.lineWidth = 3; d.strokeStyle = "rgba(255,248,226,0.9)";
        d.strokeText(t, lx, ly); d.fillStyle = color; d.fillText(t, lx, ly);
        return true;
      }
      return false;
    }

    if (!low) {
      /* ---- 1. fault lines (under everything) ---- */
      if (z > 2.5) {
        FAULTS.forEach(function (fl) {
          var pts = fl[1];
          if (hidden(pts[0][0], pts[0][1])) return;
          d.strokeStyle = "rgba(150,52,36," + (z > 4.5 ? 0.55 : 0.34) + ")";
          d.lineWidth = clamp(z * 0.3, 1.2, 2.4);
          d.setLineDash([7, 5]);
          d.beginPath();
          pts.forEach(function (p, pi) { var x = X(p[0]), y = Y(p[1]); if (pi === 0) d.moveTo(x, y); else d.lineTo(x, y); });
          d.stroke(); d.setLineDash([]);
          if (z > 4.2) { /* teeth on the hanging wall */
            d.strokeStyle = "rgba(150,52,36,0.6)"; d.lineWidth = 1.5;
            var teeth = Math.round(16 * capMul) + 4;
            for (var q = 0; q < teeth; q++) {
              var pos = pointAlong(pts, (q + 0.5) / teeth);
              var nxt = pointAlong(pts, Math.min(1, (q + 0.5) / teeth + 0.012));
              var x = X(pos[0]), y = Y(pos[1]);
              if (!on(x, y, 10)) continue;
              var ang = Math.atan2(Y(nxt[1]) - y, X(nxt[0]) - x) + Math.PI / 2;
              var tl = clamp(z * 0.75, 4.5, 9);
              d.beginPath(); d.moveTo(x, y);
              d.lineTo(x + Math.cos(ang) * tl, y + Math.sin(ang) * tl); d.stroke();
            }
          }
          if (z > 5.1) {
            var lx = X(fl[2]), ly = Y(fl[3]);
            if (on(lx, ly)) {
              var ang2 = -fl[4] * Math.PI / 180;
              if (ang2 > Math.PI / 2) ang2 -= Math.PI;
              if (ang2 < -Math.PI / 2) ang2 += Math.PI;
              plainText(fl[0], lx, ly, 9.5, "rgba(130,44,30,0.95)", true, ang2);
            }
          }
        });
      }

      /* ---- 2. steppe grass waves: travelling wind-gust bands ---- */
      if (z > 3.1 && tier < 2) {
        GRASS.forEach(function (gf, gi) {
          if (hidden(gf[1], gf[2])) return;
          var cx = X(gf[1]), cy = Y(gf[2]);
          if (cx < -gf[3] * z || cx > W + gf[3] * z || cy < -gf[4] * z || cy > H + gf[4] * z) return;
          var south = gf[2] < 0;
          var winter = south ? winterS : winterN;
          var summer = south ? winterN : (doy > 150 && doy < 250);
          var baseCol = winter ? "196,206,190" : summer ? "206,178,92" : "128,186,96";
          var n = Math.round((z > 5.5 ? 150 : 95) * capMul);
          var gust = Date.now() / 2600;
          for (var i = 0; i < n; i++) {
            var h = hashN("grass" + gi + ":" + i);
            var ang = (h % 628) / 100, rad = Math.sqrt(((h >> 6) % 100) / 100);
            var lon = gf[1] + Math.cos(ang) * rad * gf[3];
            var lat = gf[2] + Math.sin(ang) * rad * gf[4];
            var x = X(lon), y = Y(lat);
            if (!on(x, y, 8)) continue;
            var wave = 0.5 + 0.5 * Math.sin(lon * 0.85 - gust * 6.28 + lat * 0.4);
            var lean = 1.5 + wave * clamp(z * 0.9, 3, 9);
            var gh = clamp(z * 0.85, 4, 11) * (0.7 + wave * 0.55);
            d.strokeStyle = "rgba(" + baseCol + "," + (0.28 + wave * 0.5).toFixed(2) + ")";
            d.lineWidth = clamp(z * 0.24, 1.1, 2.2);
            d.beginPath(); d.moveTo(x, y);
            d.quadraticCurveTo(x + lean * 0.3, y - gh * 0.6, x + lean, y - gh);
            d.stroke();
            if (h % 3 === 0) { /* second blade */
              d.beginPath(); d.moveTo(x + 2.4, y);
              d.quadraticCurveTo(x + 2.4 + lean * 0.24, y - gh * 0.5, x + 2.4 + lean * 0.8, y - gh * 0.82);
              d.stroke();
            }
          }
          if (z > 5.6) plainText(gf[0], cx, cy + gf[4] * z * 0.55, 9.5, "rgba(96,110,44,0.95)", true);
        });
      }

      /* ---- 3. polar aurora: bright ribbons on daylight, never dark ---- */
      var auroraNorth = winterN && cam.lat > 42;
      var auroraSouth = winterS && cam.lat < -42;
      if ((auroraNorth || auroraSouth) && z > 1.9 && tier < 2) {
        var baseLat = auroraNorth ? 69 : -69;
        var dirS = auroraNorth ? 1 : -1;
        for (var band = 0; band < 3; band++) {
          var blat = baseLat + dirS * band * 3.4;
          var alpha = [0.20, 0.14, 0.09][band];
          var col = band === 1 ? "168,140,255" : "92,230,176";
          d.strokeStyle = "rgba(" + col + "," + alpha + ")";
          d.lineWidth = clamp(z * (2.6 - band * 0.55), 7, 30);
          d.beginPath();
          var started = false;
          for (var lon = -180; lon <= 180; lon += Math.max(2, 30 / z)) {
            var wob = Math.sin(lon * 0.16 + Date.now() / 5200 + band * 1.7) * 2.6
                    + Math.sin(lon * 0.05 - Date.now() / 9000) * 1.8;
            var x = X(lon), y = Y(blat + wob * dirS);
            if (x < -60 || x > W + 60) { started = false; continue; }
            if (!started) { d.moveTo(x, y); started = true; } else d.lineTo(x, y);
          }
          d.stroke();
          /* rays */
          d.lineWidth = 1.6;
          var rays = Math.round(46 * capMul);
          for (var ri = 0; ri < rays; ri++) {
            var rlon = -180 + (ri + 0.5) / rays * 360 + Math.sin(ri * 7.3) * 2;
            var rwob = Math.sin(rlon * 0.16 + Date.now() / 5200 + band * 1.7) * 2.6;
            var rx = X(rlon), ry = Y(blat + rwob * dirS);
            if (!on(rx, ry, 30)) continue;
            var rl = clamp(z * 2.2, 10, 34) * (0.6 + 0.4 * Math.sin(Date.now() / 1700 + ri));
            d.strokeStyle = "rgba(" + col + "," + (alpha * 1.15).toFixed(3) + ")";
            d.beginPath(); d.moveTo(rx, ry);
            d.lineTo(rx + rl * 0.16, ry - dirS * rl); d.stroke();
          }
        }
        var alx = X(cam.lon), aly = Y(baseLat + dirS * 7.5);
        if (on(alx, aly)) plainText("aurora", alx, aly, 10, "rgba(28,140,104,0.95)", true);
      }

      /* ---- 4. monsoon wind arrows ---- */
      if (z > 2.4) {
        MONSOONS.forEach(function (m, mi) {
          if (!monsoonActive(m, doy) || hidden(m[1], m[2])) return;
          var cx = X(m[1]), cy = Y(m[2]);
          if (cx < -m[3] * z || cx > W + m[3] * z || cy < -m[4] * z || cy > H + m[4] * z) return;
          var dlen = Math.hypot(m[5], m[6]);
          var dx = m[5] / dlen, dy = -m[6] / dlen; /* screen y flips */
          var ang = Math.atan2(dy, dx);
          var rows = tier === 0 ? 4 : 3, cols = tier === 0 ? 6 : 4;
          var drift = (Date.now() / 3400 + mi * 0.37) % 1;
          for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
              var fu = (c + drift) / cols, fv = rows === 1 ? 0.5 : r / (rows - 1);
              var lon = m[1] + (fu - 0.5) * 2 * m[3] * 0.82 + (fv - 0.5) * -dy * m[4] * 0.9;
              var lat = m[2] + (fv - 0.5) * 2 * m[4] * 0.78 + (fu - 0.5) * -dx * m[3] * 0.24;
              var x = X(lon), y = Y(lat);
              if (!on(x, y, 16)) continue;
              var fade = Math.sin(fu * Math.PI);
              var al = clamp(z * 1.5, 11, 26);
              d.strokeStyle = "rgba(255,255,255," + (0.28 + fade * 0.5).toFixed(2) + ")";
              d.lineWidth = clamp(z * 0.5, 2, 4.2);
              d.beginPath();
              d.moveTo(x - dx * al * 0.6, y - dy * al * 0.6);
              d.quadraticCurveTo(x, y, x + dx * al * 0.6, y + dy * al * 0.6);
              d.stroke();
              d.strokeStyle = "rgba(16,96,150," + (0.35 + fade * 0.5).toFixed(2) + ")";
              d.lineWidth = clamp(z * 0.34, 1.5, 3);
              d.beginPath();
              d.moveTo(x - dx * al * 0.6, y - dy * al * 0.6);
              d.quadraticCurveTo(x, y, x + dx * al * 0.6, y + dy * al * 0.6);
              d.stroke();
              var hx = x + dx * al * 0.6, hy = y + dy * al * 0.6, ah = al * 0.34;
              d.fillStyle = "rgba(16,96,150," + (0.4 + fade * 0.55).toFixed(2) + ")";
              d.beginPath();
              d.moveTo(hx + dx * ah, hy + dy * ah);
              d.lineTo(hx + Math.cos(ang + 2.55) * ah, hy + Math.sin(ang + 2.55) * ah);
              d.lineTo(hx + Math.cos(ang - 2.55) * ah, hy + Math.sin(ang - 2.55) * ah);
              d.closePath(); d.fill();
            }
          }
          if (z > 3.3) plainText(m[0], cx, cy - m[4] * z * 0.72, 10.5, "rgba(14,80,128,0.97)", true);
        });
      }

      /* ---- 5. winter ice roads ---- */
      if (winterN && z > 2.8) {
        ICE_ROADS.forEach(function (road, ri2) {
          if (year < road[2] || year > road[3]) return;
          var pts = road[1];
          if (hidden(pts[0][0], pts[0][1])) return;
          d.strokeStyle = "rgba(120,180,215,0.85)";
          d.lineWidth = clamp(z * 0.85, 3.4, 8);
          d.beginPath();
          pts.forEach(function (p, pi) { var x = X(p[0]), y = Y(p[1]); if (pi === 0) d.moveTo(x, y); else d.lineTo(x, y); });
          d.stroke();
          d.strokeStyle = "rgba(255,255,255,0.92)";
          d.lineWidth = clamp(z * 0.42, 1.7, 4);
          d.setLineDash([8, 6]); d.lineDashOffset = -(Date.now() / 160 % 14);
          d.beginPath();
          pts.forEach(function (p, pi) { var x = X(p[0]), y = Y(p[1]); if (pi === 0) d.moveTo(x, y); else d.lineTo(x, y); });
          d.stroke(); d.setLineDash([]); d.lineDashOffset = 0;
          /* sled / truck convoy */
          var sleds = Math.round(4 * capMul) + 2;
          for (var si = 0; si < sleds; si++) {
            var t = ((Date.now() / 21000) + ri2 * 0.29 + si / sleds) % 1;
            var pos = pointAlong(pts, t);
            var x = X(pos[0]), y = Y(pos[1]);
            if (!on(x, y, 14)) continue;
            var s = clamp(z * 0.62, 3.6, 8.5);
            d.fillStyle = year >= 1941 ? "#4a5a48" : "#8a6238";
            d.beginPath(); d.ellipse(x, y, s, s * 0.52, 0, 0, 7); d.fill();
            d.fillStyle = "rgba(255,250,238,0.95)";
            d.beginPath(); d.ellipse(x, y - s * 0.34, s * 0.66, s * 0.4, 0, Math.PI, 0); d.fill();
          }
          if (z > 4.9) {
            var mid = pointAlong(pts, 0.5);
            var lx = X(mid[0]), ly = Y(mid[1]) - 14;
            if (on(lx, ly)) plainText("❄ " + road[0], lx, ly, 9.5, "rgba(24,92,140,0.97)", true);
          }
        });
      }

      /* ---- 6. desert oases ---- */
      if (z > 4.3) {
        OASES.forEach(function (oa, oi) {
          if (year < oa[3] || hidden(oa[1], oa[2])) return;
          var x = X(oa[1]), y = Y(oa[2]);
          if (!on(x, y, 26)) return;
          var s = clamp(z * 0.95, 6.5, 15);
          d.fillStyle = "rgba(84,190,205,0.9)"; /* pool */
          d.beginPath(); d.ellipse(x, y + s * 0.28, s * 0.85, s * 0.34, 0, 0, 7); d.fill();
          d.strokeStyle = "rgba(255,255,255,0.75)"; d.lineWidth = 1.3;
          d.beginPath(); d.ellipse(x, y + s * 0.28, s * 0.6, s * 0.22, 0, 0, 7); d.stroke();
          var palms = tier === 0 ? 5 : 3;
          for (var pi = 0; pi < palms; pi++) {
            var h = hashN("oasis" + oi + ":" + pi);
            var px = x + ((h % 100) / 100 - 0.5) * s * 2.1;
            var py = y + s * 0.3 - (h % 30) / 30 * s * 0.35;
            var ph = s * (0.95 + (h % 40) / 90);
            var sway = Math.sin(Date.now() / 2400 + oi + pi) * s * 0.07;
            d.strokeStyle = "#7a5a34"; d.lineWidth = Math.max(1.5, s * 0.13);
            d.beginPath(); d.moveTo(px, py);
            d.quadraticCurveTo(px + sway * 0.4, py - ph * 0.6, px + sway, py - ph); d.stroke();
            d.strokeStyle = "rgba(46,150,72,0.95)"; d.lineWidth = Math.max(1.4, s * 0.11);
            for (var fr = 0; fr < 5; fr++) {
              var fa = -Math.PI * (0.12 + fr * 0.19);
              d.beginPath(); d.moveTo(px + sway, py - ph);
              d.quadraticCurveTo(px + sway + Math.cos(fa) * s * 0.5, py - ph + Math.sin(fa) * s * 0.5 - s * 0.16,
                                 px + sway + Math.cos(fa) * s * 0.78, py - ph + Math.sin(fa) * s * 0.72);
              d.stroke();
            }
            d.fillStyle = "#c97b2e";
            d.beginPath(); d.arc(px + sway, py - ph + s * 0.12, s * 0.11, 0, 7); d.fill();
          }
          /* tents */
          d.fillStyle = "rgba(250,240,218,0.96)";
          d.strokeStyle = "rgba(122,90,40,0.8)"; d.lineWidth = 1.2;
          [[-1.15, 0.42], [1.2, 0.5]].forEach(function (off) {
            var tx = x + off[0] * s, ty = y + off[1] * s;
            d.beginPath(); d.moveTo(tx - s * 0.42, ty); d.lineTo(tx, ty - s * 0.5);
            d.lineTo(tx + s * 0.42, ty); d.closePath(); d.fill(); d.stroke();
          });
          if (z > 6.1) leaderLabel(oa[0] + " oasis", x, y, 9.5, "rgba(20,110,84,0.97)", true);
        });
      }

      /* ---- 7. river ports with barges ---- */
      if (z > 4.6) {
        RIVER_PORTS.forEach(function (rp, rpi) {
          if (year < rp[3] || hidden(rp[1], rp[2])) return;
          var x = X(rp[1]), y = Y(rp[2]);
          if (!on(x, y, 30)) return;
          var s = clamp(z * 0.85, 5.5, 13);
          var bob = Math.sin(Date.now() / 1500 + rpi * 1.3) * s * 0.06;
          /* quay */
          d.strokeStyle = "rgba(110,84,50,0.9)"; d.lineWidth = Math.max(1.8, s * 0.2);
          d.beginPath(); d.moveTo(x - s * 1.5, y + s * 0.55); d.lineTo(x + s * 1.5, y + s * 0.55); d.stroke();
          /* barge hull + cargo */
          d.fillStyle = year >= 1900 ? "#46525c" : "#7a5228";
          d.beginPath();
          d.moveTo(x - s * 1.25, y + bob); d.lineTo(x + s * 1.25, y + bob);
          d.lineTo(x + s * 0.95, y + s * 0.48 + bob); d.lineTo(x - s * 0.95, y + s * 0.48 + bob);
          d.closePath(); d.fill();
          var crates = ["#c97b2e", "#8a6238", "#5e7a4a", "#a03a2e"];
          for (var ci = 0; ci < 4; ci++) {
            d.fillStyle = crates[(ci + rpi) % 4];
            d.fillRect(x - s * 0.95 + ci * s * 0.5, y - s * 0.34 + bob, s * 0.44, s * 0.34);
          }
          if (year < 1800) { /* lateen / square sail */
            d.fillStyle = "rgba(255,250,236,0.96)";
            d.beginPath(); d.moveTo(x, y - s * 1.5 + bob);
            d.quadraticCurveTo(x + s * 0.62, y - s * 1 + bob, x, y - s * 0.4 + bob);
            d.closePath(); d.fill();
            d.strokeStyle = "#4a3018"; d.lineWidth = 1.4;
            d.beginPath(); d.moveTo(x, y + bob); d.lineTo(x, y - s * 1.55 + bob); d.stroke();
          } else { /* funnel */
            d.fillStyle = "#2c2c30";
            d.fillRect(x + s * 0.55, y - s * 0.95 + bob, s * 0.3, s * 0.62);
            d.fillStyle = "rgba(248,248,250,0.65)";
            d.beginPath(); d.arc(x + s * 0.42, y - s * 1.12 + bob, s * 0.24, 0, 7); d.fill();
          }
          /* warehouse */
          d.fillStyle = "rgba(232,214,178,0.97)";
          d.strokeStyle = "rgba(110,84,50,0.85)"; d.lineWidth = 1.2;
          d.fillRect(x - s * 1.7, y - s * 0.15, s * 0.72, s * 0.7);
          d.strokeRect(x - s * 1.7, y - s * 0.15, s * 0.72, s * 0.7);
          d.fillStyle = "#a0522d";
          d.beginPath(); d.moveTo(x - s * 1.78, y - s * 0.15); d.lineTo(x - s * 1.34, y - s * 0.52);
          d.lineTo(x - s * 0.9, y - s * 0.15); d.closePath(); d.fill();
          if (z > 6.3) leaderLabel(rp[0] + " river port", x, y, 9.5, "rgba(20,84,120,0.97)", true);
        });
      }

      /* ---- 8. port cranes ---- */
      if (z > 5.4) {
        CRANES.forEach(function (cr, cri) {
          if (year < cr[4] || hidden(cr[1], cr[2])) return;
          var x = X(cr[1]), y = Y(cr[2]);
          if (!on(x, y, 34)) return;
          var s = clamp(z * 1.05, 7, 17);
          d.save(); d.translate(x, y); d.rotate(cr[3] * Math.PI / 180 * 0.35);
          /* quay + container stacks / crates */
          d.strokeStyle = "rgba(96,78,54,0.9)"; d.lineWidth = Math.max(2, s * 0.18);
          d.beginPath(); d.moveTo(-s * 1.7, s * 0.62); d.lineTo(s * 1.7, s * 0.62); d.stroke();
          var boxCols = ["#c0392b", "#2471a3", "#229954", "#ca6f1e", "#7d3c98"];
          for (var bi = 0; bi < 3; bi++) {
            d.fillStyle = year >= 1960 ? boxCols[(bi + cri) % 5] : "#9a7648";
            d.fillRect(-s * 1.62 + bi * s * 0.62, s * 0.28, s * 0.56, s * 0.34);
            if (bi < 2) d.fillRect(-s * 1.62 + bi * s * 0.62, s * -0.06, s * 0.56, s * 0.34);
          }
          if (year < 1900) {
            /* wooden derrick: A-frame, jib, rope, swinging crate */
            d.strokeStyle = "#6e4a26"; d.lineWidth = Math.max(1.8, s * 0.16);
            d.beginPath(); d.moveTo(s * 0.35, s * 0.62); d.lineTo(s * 0.75, -s * 1.15);
            d.lineTo(s * 1.15, s * 0.62); d.stroke();
            d.beginPath(); d.moveTo(s * 0.75, -s * 1.15); d.lineTo(s * 1.85, -s * 0.55); d.stroke();
            var swing = Math.sin(Date.now() / 1900 + cri * 1.7) * s * 0.16;
            d.strokeStyle = "rgba(60,44,26,0.9)"; d.lineWidth = 1.3;
            d.beginPath(); d.moveTo(s * 1.85, -s * 0.55);
            d.lineTo(s * 1.85 + swing, s * 0.18); d.stroke();
            d.fillStyle = "#b07f3e";
            d.fillRect(s * 1.85 + swing - s * 0.24, s * 0.18, s * 0.48, s * 0.4);
            d.strokeStyle = "rgba(90,62,30,0.9)"; d.lineWidth = 1.1;
            d.strokeRect(s * 1.85 + swing - s * 0.24, s * 0.18, s * 0.48, s * 0.4);
          } else {
            /* gantry crane: legs, boom, travelling trolley, container */
            d.strokeStyle = year >= 1960 ? "#d35400" : "#5d6d7e";
            d.lineWidth = Math.max(2, s * 0.17);
            d.beginPath();
            d.moveTo(s * 0.3, s * 0.62); d.lineTo(s * 0.3, -s * 1.3);
            d.moveTo(s * 1.15, s * 0.62); d.lineTo(s * 1.15, -s * 1.3);
            d.moveTo(-s * 0.5, -s * 1.3); d.lineTo(s * 2.1, -s * 1.3);
            d.moveTo(s * 0.3, -s * 0.4); d.lineTo(s * 1.15, -s * 1.3);
            d.moveTo(s * 1.15, -s * 0.4); d.lineTo(s * 0.3, -s * 1.3);
            d.stroke();
            var travel = 0.5 + 0.5 * Math.sin(Date.now() / 4200 + cri * 2.1);
            var tx = -s * 0.3 + travel * s * 2.15;
            var lift = 0.5 + 0.5 * Math.sin(Date.now() / 4200 + cri * 2.1 + 1.4);
            var cy2 = -s * 1.05 + lift * s * 0.95;
            d.fillStyle = "#2c2c30"; d.fillRect(tx - s * 0.16, -s * 1.44, s * 0.32, s * 0.26);
            d.strokeStyle = "rgba(40,40,44,0.9)"; d.lineWidth = 1.3;
            d.beginPath();
            d.moveTo(tx - s * 0.3, -s * 1.18); d.lineTo(tx - s * 0.3, cy2);
            d.moveTo(tx + s * 0.3, -s * 1.18); d.lineTo(tx + s * 0.3, cy2);
            d.stroke();
            d.fillStyle = year >= 1960 ? boxCols[(cri + 2) % 5] : "#8a6238";
            d.fillRect(tx - s * 0.42, cy2, s * 0.84, s * 0.36);
          }
          d.restore();
        });
      }

      /* ---- 9. canal locks ---- */
      if (z > 4.9) {
        LOCKS.forEach(function (lk, lki) {
          if (year < lk[3] || hidden(lk[1], lk[2])) return;
          var x = X(lk[1]), y = Y(lk[2]);
          if (!on(x, y, 40)) return;
          var s = clamp(z * 0.95, 6.5, 15);
          var ang = -lk[5] * Math.PI / 180;
          d.save(); d.translate(x, y); d.rotate(ang);
          if (lk[4] === 0) {
            /* sea-level cut: straight channel, convoy ship */
            d.strokeStyle = "rgba(70,90,60,0.9)"; d.lineWidth = Math.max(2, s * 0.3);
            d.beginPath();
            d.moveTo(-s * 2.1, -s * 0.42); d.lineTo(s * 2.1, -s * 0.42);
            d.moveTo(-s * 2.1, s * 0.42); d.lineTo(s * 2.1, s * 0.42);
            d.stroke();
            d.fillStyle = "rgba(64,165,205,0.75)";
            d.fillRect(-s * 2.1, -s * 0.34, s * 4.2, s * 0.68);
            var shipX = -s * 1.6 + ((Date.now() / 9000 + lki * 0.31) % 1) * s * 3.2;
            d.fillStyle = "#3d4a56";
            d.beginPath();
            d.moveTo(shipX - s * 0.62, s * 0.16); d.lineTo(shipX + s * 0.62, s * 0.16);
            d.lineTo(shipX + s * 0.42, -s * 0.14); d.lineTo(shipX - s * 0.42, -s * 0.14);
            d.closePath(); d.fill();
            d.fillStyle = "#c0392b"; d.fillRect(shipX - s * 0.3, -s * 0.34, s * 0.6, s * 0.2);
          } else {
            /* stepped chambers climbing to the summit level */
            var chambers = Math.min(lk[4], 5);
            var cw = s * 0.92;
            var phase = ((Date.now() / 14000) + lki * 0.23) % 1;
            var shipStep = Math.floor(phase * chambers);
            for (var ci2 = 0; ci2 < chambers; ci2++) {
              var cx0 = -chambers * cw / 2 + ci2 * cw;
              var lvl = ci2 / Math.max(1, chambers - 1);
              var topY = s * 0.55 - lvl * s * 0.85;
              d.fillStyle = "rgba(120,104,76,0.95)";
              d.fillRect(cx0, topY, cw, s * 0.95);
              d.fillStyle = "rgba(64,165,205,0.9)";
              var waterY = topY + s * 0.14 + (ci2 === shipStep ? Math.sin(Date.now() / 900) * s * 0.05 : 0);
              d.fillRect(cx0 + s * 0.09, waterY, cw - s * 0.18, s * 0.95 - (waterY - topY) - s * 0.06);
              /* gates */
              d.strokeStyle = "rgba(52,44,34,0.95)"; d.lineWidth = Math.max(1.6, s * 0.14);
              d.beginPath(); d.moveTo(cx0 + cw, topY - s * 0.12); d.lineTo(cx0 + cw, topY + s * 0.5); d.stroke();
              if (ci2 === shipStep) {
                var sx = cx0 + cw / 2, sy = waterY + s * 0.1;
                d.fillStyle = "#3d4a56";
                d.beginPath();
                d.moveTo(sx - s * 0.34, sy + s * 0.2); d.lineTo(sx + s * 0.34, sy + s * 0.2);
                d.lineTo(sx + s * 0.24, sy - s * 0.05); d.lineTo(sx - s * 0.24, sy - s * 0.05);
                d.closePath(); d.fill();
                d.fillStyle = "#2471a3"; d.fillRect(sx - s * 0.18, sy - s * 0.24, s * 0.36, s * 0.19);
              }
            }
          }
          d.restore();
          if (z > 6.2) leaderLabel(lk[0] + (lk[4] > 0 ? " · " + lk[4] + " locks" : ""), x, y, 9.5, "rgba(20,84,120,0.97)", true);
        });
      }
    }

    /* ---- 10. province capital dots + leader labels (gameplay: low too) ---- */
    if (pack && z > 4.4) {
      var st = buildSeats(pack, 60);
      var owners = (g && g.owners) || {};
      var warIds = {};
      if (g) (g.wars || []).forEach(function (w) { warIds[w.enemy || w.targetId || w.target] = 1; });
      var visible = [];
      Object.keys(st.seats).forEach(function (rid) {
        var seat = st.seats[rid];
        if (hidden(seat.lon, seat.lat)) return;
        var x = X(seat.lon), y = Y(seat.lat);
        if (!on(x, y, 18)) return;
        visible.push({ seat: seat, x: x, y: y, owner: owners[rid] || seat.home });
      });
      /* dots first, labels after so leaders sit on top */
      visible.forEach(function (v) {
        var mine = g && v.owner === g.countryId;
        var foe = g && warIds[v.owner];
        var r = clamp(z * 0.42, 3, 6.4) * (v.seat.fortress ? 1.12 : 1);
        d.fillStyle = "rgba(255,248,226,0.35)";
        d.beginPath(); d.arc(v.x, v.y, r * 1.9, 0, 7); d.fill();
        if (mine || foe) {
          var pulse = 0.7 + Math.sin(Date.now() / 640) * 0.3;
          d.strokeStyle = mine ? "rgba(246,205,92," + pulse.toFixed(2) + ")"
                               : "rgba(214,60,40," + pulse.toFixed(2) + ")";
          d.lineWidth = 2.2;
          d.beginPath(); d.arc(v.x, v.y, r + 3.4, 0, 7); d.stroke();
        }
        d.fillStyle = st.colors[v.owner] || "#8a7a5a";
        d.strokeStyle = "rgba(255,250,238,0.98)"; d.lineWidth = 1.7;
        if (v.seat.fortress) {
          d.beginPath();
          d.moveTo(v.x, v.y - r * 1.25); d.lineTo(v.x + r * 1.25, v.y);
          d.lineTo(v.x, v.y + r * 1.25); d.lineTo(v.x - r * 1.25, v.y);
          d.closePath(); d.fill(); d.stroke();
          d.fillStyle = "rgba(255,250,238,0.98)";
          d.beginPath(); d.arc(v.x, v.y, r * 0.34, 0, 7); d.fill();
        } else {
          d.beginPath(); d.arc(v.x, v.y, r, 0, 7); d.fill(); d.stroke();
          d.fillStyle = "rgba(255,250,238,0.95)";
          d.beginPath(); d.arc(v.x, v.y, r * 0.38, 0, 7); d.fill();
        }
      });
      if (z > 6.5) {
        visible.sort(function (a, b) {
          var da = Math.hypot(a.x - W / 2, a.y - H / 2), db = Math.hypot(b.x - W / 2, b.y - H / 2);
          var pa = g && a.owner === g.countryId ? -400 : 0;
          var pb = g && b.owner === g.countryId ? -400 : 0;
          return (da + pa) - (db + pb);
        });
        var labelCap = tier === 0 ? 16 : tier === 1 ? 10 : 6;
        var labelled = 0;
        for (var vi = 0; vi < visible.length && labelled < labelCap; vi++) {
          var v2 = visible[vi];
          var nm = v2.seat.name;
          if (!nm) continue;
          if (leaderLabel(nm, v2.x, v2.y, 10, "rgba(74,52,20,0.97)", false)) labelled++;
        }
      }
    } else if (pack) {
      buildSeats(pack, 24); /* warm the cache before the player zooms in */
    }

    noteDraw(performance.now() - t0);
  }

  setInterval(function () {
    if (document.hidden) return;
    try { draw(); } catch (e) {}
  }, 550);
  try { draw(); } catch (e) {}

  /* ---- Loop 16 report: 10 wrong / 10 better, readable in-game ---- */
  var REPORT16 = {
    wrong: [
      "Provinces were invisible geography — regions in text and war math, no seat on the map.",
      "Labels floated unattached; at high zoom you could not tell which dot a name owned.",
      "Harbours had ships leaving but no cranes loading them — anchorages, not working docks.",
      "Great river ports (Baghdad, Wuhan, St Louis, Manaus) absent; rivers flowed to nowhere.",
      "Winter was only snow paint — no ice roads, though Ladoga fed a besieged city.",
      "Monsoons had no arrows; seasons changed colour but never direction.",
      "Fault lines absent — Anatolia, Japan, California sat calm on a volcano-aware map.",
      "The old plan promised a night terminator and polar-night aurora: both break the bright-daylight law, struck for good.",
      "Canals were labels only; Panama's locks and Suez's sea-level cut looked identical.",
      "Deserts and steppe were texture without life — no oases, grass never moved."
    ],
    better: [
      "Province capital dots on real region geometry, owner colours, fortress diamonds, gold/red war rings.",
      "Elbow leader lines with collision-tried offsets for province, oasis, lock and port names.",
      "Era-true port cranes: wooden derricks before 1900, gantry cranes with trolley and container after.",
      "37 named river ports, era-gated, barges with cargo moored at the quay.",
      "Season-gated winter ice roads with sled convoys; Ladoga dated 1941–44.",
      "Four monsoon systems plus East Asian, true season windows and directions.",
      "Ten ticked fault systems, labelled at zoom.",
      "Bright-safe aurora ribbons over daylight ice — zero darkening, ever.",
      "Stepped canal-lock chambers with a ship stepping through; Suez honestly sea-level.",
      "Desert oases with palms, pool and tents; steppe grass gust-waves in seasonal colour."
    ],
    next: "Irrigation canals and qanats, bright-safe lighthouse beams, mountain passes with seasonal closure, ferry routes, salt pans and caravan wells, glacier tongues, atoll lagoons, city walls, dated battlefield markers, pilgrimage routes."
  };
  function injectReport() {
    if (document.getElementById("sv16-report-btn")) return;
    var spans = document.querySelectorAll("span");
    for (var i = 0; i < spans.length; i++) {
      if (spans[i].textContent.indexOf("Build v-passc-16") >= 0) {
        var btn = document.createElement("button");
        btn.id = "sv16-report-btn";
        btn.type = "button";
        btn.textContent = "Loop 16 report · 10 wrong / 10 better";
        btn.style.cssText = "display:block;margin:.55rem auto 0;padding:.45rem .9rem;border-radius:999px;" +
          "border:1px solid rgba(246,220,138,.85);background:rgba(13,20,32,.88);color:#f6dc8a;" +
          "font:800 .78rem Georgia,serif;cursor:pointer";
        btn.addEventListener("click", showReport);
        spans[i].parentNode.appendChild(btn);
        return;
      }
    }
  }
  function showReport() {
    var old = document.getElementById("sv16-report");
    if (old) { old.remove(); return; }
    function list(items) {
      return "<ol style='margin:.3rem 0 .8rem 1.2rem;padding:0'>" + items.map(function (t) {
        return "<li style='margin:.28rem 0'>" + t + "</li>";
      }).join("") + "</ol>";
    }
    var panel = document.createElement("div");
    panel.id = "sv16-report";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Loop 16 report");
    panel.style.cssText = "position:fixed;inset:0;z-index:120;display:flex;align-items:center;justify-content:center;" +
      "background:rgba(3,20,28,.55);padding:1rem";
    panel.innerHTML =
      "<div style='position:relative;max-width:34rem;width:100%;max-height:86vh;overflow:auto;border-radius:16px;" +
      "background:#fdf6dd;color:#3a2c14;padding:1.1rem 1.2rem;font:600 .92rem/1.45 Georgia,serif;" +
      "box-shadow:0 18px 50px rgba(0,0,0,.45)'>" +
      "<button type='button' id='sv16-report-x' aria-label='Close report' style='position:sticky;float:right;top:0;width:2.1rem;height:2.1rem;border-radius:999px;border:1px solid #8a6a1e;background:#f6dc8a;color:#3a2c14;font:800 1rem Georgia,serif;cursor:pointer'>✕</button>" +
      "<h2 style='margin:0 0 .2rem;font-size:1.25rem'>☀ Loop 16 · v-passc-16 — the inhabited map</h2>" +
      "<p style='margin:.2rem 0 .7rem'>Province capitals, leader lines, cranes, river ports, ice roads, " +
      "monsoons, faults, bright aurora, canal locks, oases, steppe waves. No night terminator — daylight law holds.</p>" +
      "<h3 style='margin:.6rem 0 .1rem;color:#a03a2e'>10 wrong</h3>" + list(REPORT16.wrong) +
      "<h3 style='margin:.6rem 0 .1rem;color:#1d6b3a'>10 better</h3>" + list(REPORT16.better) +
      "<p style='margin:.4rem 0 .8rem'><strong>Loop 17 next:</strong> " + REPORT16.next + "</p>" +
      "<button type='button' id='sv16-report-close' style='display:block;margin:0 auto;padding:.5rem 1.4rem;" +
      "border-radius:999px;border:1px solid #8a6a1e;background:#f6dc8a;color:#3a2c14;" +
      "font:800 .9rem Georgia,serif;cursor:pointer'>Close</button></div>";
    document.body.appendChild(panel);
    panel.addEventListener("click", function (e) {
      if (e.target === panel || e.target.id === "sv16-report-close" || e.target.id === "sv16-report-x") panel.remove();
    });
  }
  setInterval(injectReport, 900);
  injectReport();

  window.__SOVEREIGN_PASSC16__ = {
    stamp: "v-passc-16",
    daylightLaw: "no terminator, no dark side, aurora bright-only",
    cranes: CRANES.length, riverPorts: RIVER_PORTS.length, iceRoads: ICE_ROADS.length,
    monsoons: MONSOONS.length, faults: FAULTS.length, locks: LOCKS.length,
    oases: OASES.length, grassFields: GRASS.length,
    monsoonAt: function (doy) {
      return MONSOONS.filter(function (m) { return monsoonActive(m, doy); })
        .map(function (m) { return m[0]; });
    },
    seats: function () {
      var out = {};
      Object.keys(seatCache).forEach(function (pid) {
        var st = seatCache[pid];
        out[pid] = { built: st.done, total: st.total, seated: Object.keys(st.seats).length };
      });
      return out;
    },
    perf: function () {
      return { tier: effTier(), ownTier: perf.tier, quality: quality(),
               emaMs: +perf.ema.toFixed(2), lastMs: +perf.lastMs.toFixed(2), draws: perf.draws };
    },
    draw: draw
  };
})();
