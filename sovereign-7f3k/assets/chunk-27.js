
/* SOVEREIGN v-passc-15 — Loop 15: map crazy 3, the living-water layer.
   River discharge widths (tapered source->mouth, monsoon flood pulse),
   snowline by latitude + season (clipped snowfields + peak caps),
   minimap terrain (cached offscreen: biomes, deserts, ranges, rivers,
   seasonal snow, terra fog), harbour wakes, rail lines with steam smoke
   (era-gated, diesel/electric fade), war supply lines with convoys and
   depots, volcanoes (plumes, dated eruptions), straits labels rotated
   along the narrows, archipelago island detail with reef rings, and a
   pulsing border glow traced on the real land geometry of the capital's
   country (gold for you, red for war enemies).
   Performance audit (iPhone): one canvas, cached Path2D land/country
   geometry, bbox culling everywhere, no per-particle gradients, DPR cap
   1.5, redraw only on camera/day/tick change, draw-time EMA with auto
   tier drop (full -> balanced -> light) and recovery, quality setting
   honoured (low = gameplay lines only), hidden tab / open panel sleeps.
   Probe + perf exposed on window.__SOVEREIGN_PASSC15__.

   10 WRONG (found this loop): 1 rivers were names + delta fans only, the
   Amazon and the Rhine weighed the same; 2 snow caps were painted on in
   every season at every latitude, Alps in August like January; 3 minimap
   was flat two-colour land, no terrain, no season, no terra fog, so it
   lied in 1299; 4 harbours were pulsing rings, no ship ever left port;
   5 railways existed in text/research but never on the map, no smoke;
   6 war fronts showed fighting but not the supply feeding it, and the
   front position disagreed between layers (progress/100 vs march phase);
   7 volcanoes absent entirely, Etna/Vesuvius/Fuji invisible; 8 straits
   unnamed, Bosphorus/Malacca/Hormuz read as plain water; 9 archipelagos
   (Aegean, Maldives, Philippines) dissolved at zoom, no island detail;
   10 your own border never glowed, and seven-plus full-screen overlay
   canvases redrew on separate timers with no shared perf budget, the
   newest painting buried under the oldest labels.
   10 BETTER (done / next): 1 discharge-scaled tapered rivers, flow
   dashes, monsoon flood widening; 2 snowline latitude/season model,
   land-clipped snowfields, elevation+latitude peak caps; 3 cached
   terrain minimap with season + terra fog + war dots; 4 era hulls
   leaving harbour on V-wakes; 5 era-gated rail with sleepers, trains,
   steam->diesel->electric smoke fade; 6 supply convoys + depots to the
   phase-true front, strained lines turn red; 7 volcano cones, drifting
   plumes, dated eruptions (Tambora 1815, Krakatau 1883, Vesuvius 1944);
   8 rotated straits labels, zoom tiers, collision-free, Suez/Panama
   era-gated; 9 deterministic archipelagos, beach rings, reef halos;
   10 real-geometry border glow + perf EMA auto-tier. Next: province
   capital dots, label leader lines, night terminator (bright-safe),
   port cranes, river ports, ice roads in winter, monsoon wind arrows,
   tectonic fault lines, aurora at polar night, canal locks. */
(function () {
  "use strict";
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hashN(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
  function bridge() { return window.__SOVEREIGN_BRIDGE__ || null; }
  function game() { var b = bridge(); try { return b && b.get ? b.get() : null; } catch (e) { return null; } }
  function packOf(g) { var b = bridge(); return g && b && b.packs ? b.packs[g.packId] || null : null; }
  function capital(packId, id) { try { return window.y1(packId, id); } catch (e) { return ["Capital", 0, 0]; } }
  function byId(pack, id) { return pack && pack.countries ? pack.countries.find(function (c) { return c.id === id; }) : null; }

  /* ================= data ================= */
  /* rivers: [name, discharge m3/s, floodMonthCentre doy or -1, pts source->mouth] */
  var RIVERS15 = [
    ["Amazon", 209000, 150, [[-73.5, -4.2], [-69.9, -4.2], [-65, -3.2], [-60, -3.1], [-55, -2.2], [-50, -1.5]]],
    ["Congo", 41000, -1, [[28.2, -11.5], [25.5, -6], [22, -3], [18.5, -4.3], [15.3, -4.3], [12.5, -5.8]]],
    ["Orinoco", 37000, 210, [[-65.5, 3.5], [-64, 6], [-62.5, 7.5], [-61, 8.6]]],
    ["Yangtze", 30000, 200, [[91, 33.5], [97, 29.5], [104, 29.5], [108.5, 29.8], [112, 30.4], [116, 30.5], [118.8, 32], [121.8, 31.2]]],
    ["Yenisei", 19800, 160, [[92.5, 51.7], [92.8, 56], [90, 60], [87.5, 65], [82.5, 69.5], [80, 72]]],
    ["Paraná", 17000, 60, [[-51, -19.5], [-53.5, -23], [-55.8, -27.5], [-57.5, -30], [-58.5, -34]]],
    ["Lena", 17000, 160, [[105.5, 53.5], [112, 58], [118, 62], [122, 62], [126, 66], [127, 72.5]]],
    ["Mississippi", 16800, 110, [[-95.2, 47.2], [-93.2, 45], [-90.2, 38.8], [-90.4, 35.5], [-91, 32.3], [-89.2, 29.2]]],
    ["Ganges", 16000, 220, [[78.5, 30.8], [80.3, 27.5], [83, 26.2], [85.5, 25.6], [88.4, 24.5], [89, 22.2]]],
    ["Mekong", 16000, 250, [[97, 32.5], [100.5, 28], [102, 22], [103, 17], [105, 13.5], [107, 10]]],
    ["Irrawaddy", 13000, 230, [[97.5, 28.5], [96, 24], [95.8, 22], [95.2, 18], [95.2, 16]]],
    ["Ob", 12500, 160, [[85, 52.5], [82.9, 55], [76, 60], [70, 63], [66.5, 66.5]]],
    ["St Lawrence", 12000, -1, [[-76.5, 43.6], [-73.6, 45.5], [-71.2, 46.8], [-68.5, 48.5], [-64, 49.5]]],
    ["Amur", 11000, 220, [[121.5, 53.5], [127, 50], [132, 48.5], [137, 50], [140.8, 52.8]]],
    ["Mackenzie", 9700, 170, [[-117, 61.5], [-122, 61.5], [-128, 64], [-133, 66.5], [-135, 68.5]]],
    ["Volga", 8000, 120, [[33, 57.5], [37.6, 55.8], [44, 56.3], [45, 53], [46.5, 49.5], [47.5, 46]]],
    ["Indus", 6600, 220, [[79.5, 32.5], [74.5, 34.5], [71.5, 33.5], [69.5, 29], [68.2, 26.5], [67.4, 24.2]]],
    ["Danube", 6500, 120, [[8.2, 48.9], [11.5, 48.6], [14.3, 48.3], [17, 48.1], [19, 47.5], [21, 44.6], [25, 44], [29.7, 45.3]]],
    ["Niger", 5600, 260, [[-10.5, 10], [-7.5, 12], [-3, 16.8], [1, 13.5], [3.5, 10], [6.2, 4.5]]],
    ["Zambezi", 4900, 90, [[22, -11.5], [25.8, -17.9], [27, -16.8], [30.5, -16], [33, -17.5], [36.5, -18]]],
    ["Rhine", 2900, -1, [[8.7, 46.6], [7.6, 47.6], [6.9, 49.5], [7.5, 49.6], [6.8, 51.2], [6, 51.9]]],
    ["Nile", 2800, 240, [[32.6, 15.6], [32.6, 19], [32.9, 22.5], [32.6, 24], [31.3, 27.5], [31, 31.5]]],
    ["Yellow River", 2600, 220, [[96, 35], [103, 36.5], [108, 37.5], [112, 35.2], [116, 36.5], [119, 37.8]]],
    ["Tigris", 1200, 110, [[40.2, 38.5], [42, 37], [44.4, 33.3], [46, 32], [47.8, 31]]],
    ["Murray", 760, -1, [[147.5, -36.5], [145, -36.2], [142.5, -35.5], [139.5, -35.5]]],
    ["Euphrates", 360, 110, [[39.5, 39.5], [42, 35.8], [43.5, 33.5], [46, 31.5], [48.5, 30.2]]]
  ];
  function riverWidth(q) { return Math.pow(q, 0.28); } /* Amazon ~30.6, Nile ~9.2, Euphrates ~5.2 */

  /* ranges for snow caps: [name, pts, elevation 0-1] */
  var RANGES15 = [
    ["Alps", [[6, 45.8], [10, 46.6], [14, 47.2]], .82], ["Pyrenees", [[-2, 42.8], [1.5, 42.6]], .7],
    ["Carpathians", [[19, 49], [24, 47.8], [26.5, 45.6]], .62], ["Atlas", [[-8, 31], [-3, 33.5], [3, 35.5]], .55],
    ["Taurus", [[30, 37], [36, 37.4], [42, 37.8]], .68], ["Zagros", [[44, 36], [48, 33], [53, 30]], .66],
    ["Caucasus", [[38, 43.5], [44, 42.8], [48, 41.8]], .85], ["Hindu Kush", [[68, 35.5], [72, 36.4], [74.5, 36]], .95],
    ["Himalaya", [[74, 34.5], [80, 30.5], [86, 28], [92, 28], [97, 29]], 1],
    ["Karakoram", [[72, 36.5], [76, 35.8], [79, 35.5]], .98], ["Tien Shan", [[70, 42.5], [78, 42.2], [86, 43]], .9],
    ["Altai", [[86, 48.5], [94, 49.5], [100, 50.5]], .72], ["Urals", [[58, 52], [59, 57], [60, 63]], .42],
    ["Ethiopian Highlands", [[37, 11], [39, 9], [40, 7]], .6], ["Drakensberg", [[28, -28.5], [30, -30.5]], .58],
    ["Andes", [[-72, 5], [-74, -5], [-70, -15], [-69, -25], [-70, -35], [-72, -45]], .95],
    ["Rockies", [[-124, 58], [-118, 52], [-112, 45], [-107, 38], [-106, 32]], .8],
    ["Alaska Range", [[-152, 63], [-148, 63.2], [-144, 62.5]], .95],
    ["Southern Alps", [[168, -45.5], [170, -43.5], [172, -42]], .82],
    ["Japanese Alps", [[137.5, 36.5], [138.5, 36]], .66], ["Elburz", [[48, 36.5], [52, 36], [56, 36.5]], .7],
    ["Scandes", [[12, 62], [16, 66], [20, 69]], .62], ["Kamchatka", [[158, 53], [159.5, 56], [161, 59]], .8]
  ];
  /* snowline latitude (magnitude) by day of year; hemisphere phase flips */
  function snowLat(doy, south) {
    var c = Math.cos((doy - 172) / 365 * Math.PI * 2);
    return south ? 65.5 - 8.5 * c : 65.5 + 8.5 * c;
  }
  function snowFrac(elev, lat, doy) {
    var winter = (lat >= 0) === (doy < 80 || doy > 340);
    var summer = (lat >= 0) === (doy > 150 && doy < 250);
    return clamp(elev * 0.78 + (Math.abs(lat) - 25) / 68 + (winter ? 0.22 : summer ? -0.18 : 0), 0, 1);
  }

  /* harbours: [name, lon, lat, sea bearing deg (0=E,90=N), fromYear] */
  var HARBOURS = [
    ["Istanbul", 28.97, 41.01, 45, 0], ["Venice", 12.34, 45.44, -60, 0], ["Alexandria", 29.9, 31.2, 90, 0],
    ["Beirut", 35.5, 33.9, 180, 0], ["Lisbon", -9.14, 38.72, 180, 0], ["London", 0.5, 51.5, 0, 0],
    ["Mumbai", 72.8, 19.1, 180, 0], ["Chennai", 80.27, 13.08, 0, 0], ["Chittagong", 91.8, 22.3, -90, 0],
    ["Singapore", 103.85, 1.29, 0, 0], ["Shanghai", 121.5, 31.2, 0, 0], ["Yokohama", 139.7, 35.4, -45, 0],
    ["Cape Town", 18.42, -33.92, -90, 1652], ["Dar es Salaam", 39.28, -6.79, 0, 0],
    ["Dakar", -17.45, 14.72, 180, 0], ["Lagos", 3.39, 6.45, -90, 0], ["Buenos Aires", -58.38, -34.6, 0, 1536],
    ["New York", -74.01, 40.71, 0, 1624], ["Los Angeles", -118.24, 34.05, 180, 0],
    ["Dubai", 55.27, 25.2, 90, 0], ["Karachi", 67, 24.86, -90, 0], ["Hong Kong", 114.17, 22.32, -45, 0],
    ["Sydney", 151.2, -33.9, 0, 1788], ["Auckland", 174.8, -36.8, 90, 1840], ["Rio", -43.2, -22.9, -45, 1565],
    ["Valparaíso", -71.6, -33, 180, 1544], ["Durban", 31.05, -29.86, 0, 1824], ["Aden", 45, 12.8, -90, 0],
    ["Muscat", 58.4, 23.6, 45, 0], ["Odessa", 30.7, 46.5, -90, 1794], ["Piraeus", 23.65, 37.94, -90, 0],
    ["Hamburg", 9.9, 53.55, 90, 0], ["Rotterdam", 4.5, 51.95, 180, 0], ["Marseille", 5.37, 43.3, -90, 0],
    ["Genoa", 8.93, 44.4, -90, 0], ["Algiers", 3.05, 36.77, 90, 0], ["Tunis", 10.2, 36.8, 45, 0],
    ["Haifa", 35, 32.8, 180, 0], ["Jeddah", 39.2, 21.5, 180, 0], ["Colombo", 79.85, 6.95, 180, 0],
    ["Jakarta", 106.85, -6.1, 90, 0], ["Manila", 120.98, 14.6, 180, 1571], ["Vladivostok", 131.9, 43.1, -45, 1860],
    ["Havana", -82.4, 23.1, 90, 1519], ["Veracruz", -96.1, 19.2, 0, 1519], ["Callao", -77.15, -12, 180, 1537]
  ];
  /* rail: [name, fromYear, pts] */
  var RAIL15 = [
    ["Liverpool–Manchester", 1830, [[-2.98, 53.4], [-2.24, 53.48]]],
    ["Orient Express", 1883, [[2.35, 48.86], [6.1, 49.6], [11.5, 48.1], [16.37, 48.2], [19.05, 47.5], [23.3, 44.4], [25.6, 42.1], [28.97, 41.01]]],
    ["Trans-Siberian", 1916, [[37.6, 55.75], [49.1, 55.8], [60.6, 56.8], [73.4, 55], [82.9, 55], [92.9, 56], [104.3, 52.3], [113.5, 52], [127.5, 50.3], [135.1, 48.5], [131.9, 43.1]]],
    ["Baghdad Railway", 1940, [[28.97, 41.01], [32.85, 39.93], [35.5, 37], [37.15, 37.07], [40.2, 37.9], [44.4, 33.3]]],
    ["Hijaz Railway", 1908, [[36.3, 33.5], [36, 31.95], [35.9, 29.5], [39.8, 24.47]]],
    ["Karachi–Lahore–Delhi–Calcutta", 1864, [[67, 24.86], [71.5, 30.2], [74.3, 31.55], [77.2, 28.6], [80.9, 26.85], [85.1, 25.6], [88.36, 22.57]]],
    ["Transcontinental (US)", 1869, [[-122.42, 37.77], [-119.8, 39.5], [-111.9, 40.76], [-104.99, 39.74], [-95.9, 41.26], [-87.63, 41.88], [-79, 43.3], [-74.01, 40.71]]],
    ["Cape–Cairo (sections)", 1930, [[18.42, -33.92], [25.6, -29.1], [28.05, -26.2], [29.9, -20.15], [28.3, -15.4], [31, -10], [32.6, 0.35], [36.8, -1.3]]],
    ["Transandine", 1910, [[-58.38, -34.6], [-64.2, -31.4], [-68.85, -32.89], [-70.67, -33.45]]],
    ["Paris–Berlin–Warsaw–Moscow", 1871, [[2.35, 48.86], [6.96, 50.94], [13.4, 52.52], [21.01, 52.23], [27.56, 53.9], [37.6, 55.75]]],
    ["Delhi–Bombay", 1870, [[77.2, 28.6], [75.8, 26.9], [72.88, 19.08]]],
    ["Cairo–Khartoum", 1924, [[31.24, 30.06], [32.9, 24.1], [32.53, 15.5]]],
    ["Ankara–Tehran", 1971, [[32.85, 39.93], [41.27, 39.9], [44.8, 38.5], [51.42, 35.69]]],
    ["Beijing–Shanghai–Guangzhou", 1936, [[116.4, 39.9], [117.2, 39.13], [121.47, 31.23], [116, 29.7], [113.26, 23.13]]],
    ["Tokyo–Osaka", 1889, [[139.69, 35.69], [137, 35.2], [135.5, 34.69]]]
  ];
  /* volcanoes: [name, lon, lat, active 0-1, eruptionYears] */
  var VOLCANOES = [
    ["Vesuvius", 14.43, 40.82, .8, [79, 1631, 1944]], ["Etna", 14.99, 37.75, 1, [1669, 1928, 2021]],
    ["Stromboli", 15.21, 38.79, 1, []], ["Santorini", 25.4, 36.4, .3, [-1600]],
    ["Hekla", -19.67, 63.98, .7, [1104, 1947, 2000]], ["Eyjafjallajökull", -19.62, 63.63, .6, [1821, 2010]],
    ["Ararat", 44.3, 39.7, .1, [1840]], ["Damavand", 52.11, 35.95, .15, []],
    ["Kilimanjaro", 37.35, -3.07, .05, []], ["Nyiragongo", 29.25, -1.52, 1, [1977, 2002, 2021]],
    ["Erta Ale", 40.67, 13.6, 1, []], ["Fuji", 138.73, 35.36, .2, [1707]],
    ["Sakurajima", 130.66, 31.58, 1, [1914]], ["Klyuchevskoy", 160.64, 56.06, 1, []],
    ["Merapi", 110.44, -7.54, 1, [1930, 2010]], ["Krakatau", 105.42, -6.1, .7, [1883, 2018]],
    ["Tambora", 118, -8.25, .4, [1815]], ["Agung", 115.5, -8.34, .7, [1963]],
    ["Mayon", 123.69, 13.26, .9, [1814, 2018]], ["Pinatubo", 120.35, 15.13, .5, [1991]],
    ["Taal", 120.99, 14.01, .8, [1911, 2020]], ["Popocatépetl", -98.62, 19.02, .9, []],
    ["Cotopaxi", -78.44, -0.68, .6, [1877, 2015]], ["Ruapehu", 175.57, -39.28, .7, [1945, 1995]],
    ["Shiveluch", 161.36, 56.65, 1, []], ["Semeru", 112.92, -8.11, 1, [2021]]
  ];
  /* straits: [name, lon, lat, angleDeg, tier 1 major 2 minor, fromYear, toYear] */
  var STRAITS = [
    ["BOSPHORUS", 29.05, 41.2, 65, 2, 0, 9999], ["DARDANELLES", 26.4, 40.15, 45, 2, 0, 9999],
    ["GIBRALTAR", -5.6, 35.97, 0, 1, 0, 9999], ["MALACCA", 100.8, 3.8, -38, 1, 0, 9999],
    ["HORMUZ", 56.5, 26.55, -30, 1, 0, 9999], ["BAB EL-MANDEB", 43.4, 12.55, 55, 1, 0, 9999],
    ["SUEZ CANAL", 32.45, 30.55, 78, 1, 1869, 9999], ["PANAMA CANAL", -79.7, 9.15, 55, 1, 1914, 9999],
    ["DOVER", 1.35, 51, 35, 2, 0, 9999], ["ENGLISH CHANNEL", -1.5, 49.9, 0, 1, 0, 9999],
    ["MESSINA", 15.65, 38.2, 70, 2, 0, 9999], ["OTRANTO", 18.9, 40.2, 55, 2, 0, 9999],
    ["DANISH STRAITS", 11.5, 55.6, 30, 2, 0, 9999], ["TSUSHIMA", 129.3, 34.6, 45, 2, 0, 9999],
    ["KOREA STRAIT", 129.8, 34.9, 45, 2, 0, 9999], ["TAIWAN STRAIT", 119.2, 24.6, 55, 1, 0, 9999],
    ["LUZON STRAIT", 120.8, 20.3, 0, 2, 0, 9999], ["SUNDA", 105.8, -5.9, 60, 2, 0, 9999],
    ["MAKASSAR", 118.2, -1.5, 80, 2, 0, 9999], ["TORRES", 142.2, -10.4, 0, 2, 0, 9999],
    ["MAGELLAN", -70.5, -53.5, 20, 1, 1520, 9999], ["DRAKE PASSAGE", -65, -57, 0, 1, 1616, 9999],
    ["BERING STRAIT", -169.5, 65.8, 60, 1, 0, 9999], ["MOZAMBIQUE CHANNEL", 41, -17, 70, 1, 0, 9999],
    ["SICILY CHANNEL", 11.8, 37.4, -25, 2, 0, 9999], ["YUCATÁN CHANNEL", -86.8, 21.9, 55, 2, 0, 9999],
    ["FLORIDA STRAIT", -80.5, 24.3, 25, 2, 0, 9999], ["COOK STRAIT", 174.3, -41.3, 55, 2, 0, 9999],
    ["BASS STRAIT", 146.5, -39.5, 0, 2, 0, 9999], ["LA PÉROUSE", 142, 45.7, 0, 2, 0, 9999]
  ];
  /* archipelagos: [name, lon, lat, rx, ry, count] */
  var ISLANDS = [
    ["Aegean", 25.3, 38.2, 2.6, 2.2, 26], ["Balearics", 3.2, 39.6, 1.8, .8, 7],
    ["Canaries", -15.6, 28.3, 2.2, .9, 8], ["Azores", -28, 38.6, 2.4, .9, 9],
    ["Maldives", 73.2, 2.8, .7, 3.4, 22], ["Andaman", 92.9, 12.5, .8, 2.6, 14],
    ["Philippines", 122, 12.5, 3.4, 4.6, 30], ["Spice Islands", 127.5, -1.5, 3.6, 2.6, 24],
    ["Kurils", 156.5, 50.5, 3.4, 3.2, 16], ["Aleutians", -172, 52.5, 9, 1.6, 22],
    ["Hawaii", -157.5, 20.3, 2.8, 1.2, 8], ["Polynesia", -149, -16, 7, 3.4, 20],
    ["Caribbean", -72, 16.5, 8, 2.6, 26], ["Bahamas", -77.5, 24.5, 2.6, 1.8, 16],
    ["Falklands", -58.5, -51.7, 1.8, .9, 8], ["Shetland & Orkney", -2.2, 59.3, 1.4, 1.2, 12],
    ["Faroe", -6.8, 62.1, .9, .7, 8], ["Svalbard", 17, 78.4, 3.4, 1.6, 12],
    ["Novaya Zemlya", 57, 73.5, 2.6, 2.6, 8], ["Galápagos", -90.5, -0.6, 1.4, .9, 10],
    ["Cape Verde", -23.5, 15.9, 1.4, .8, 9], ["Seychelles", 55.5, -4.7, 1.6, 1.2, 12],
    ["Solomon Is.", 158, -8.5, 3.4, 1.8, 16], ["Vanuatu & Fiji", 174, -16.5, 4.4, 2.4, 18],
    ["Ryukyu", 128.5, 27.5, 2.6, 2.2, 14], ["Dodecanese", 27.3, 36.6, 1.4, 1.2, 12]
  ];

  /* ================= perf budget ================= */
  var perf = { ema: 0, samples: 0, tier: 0, draws: 0, lastMs: 0, dropped: 0 };
  function quality() {
    if (document.body.classList.contains("sv7-q-low")) return "low";
    if (document.body.classList.contains("sv7-q-balanced")) return "balanced";
    return "high";
  }
  function tierCap() { var q = quality(); return q === "low" ? 2 : q === "balanced" ? 1 : 0; }
  function effTier() { return Math.max(perf.tier, tierCap()); }
  function noteDraw(ms) {
    perf.lastMs = ms; perf.draws++;
    perf.ema = perf.samples ? perf.ema * 0.82 + ms * 0.18 : ms;
    perf.samples++;
    if (perf.samples % 8 === 0) {
      if (perf.ema > 18 && perf.tier < 2) { perf.tier++; perf.dropped++; }
      else if (perf.ema < 6.5 && perf.tier > 0) perf.tier--;
    }
  }
  var CAP = [1, 0.6, 0.32]; /* particle multiplier per tier */

  /* ================= land geometry cache ================= */
  var landPath = null, landTried = false;
  function ringToPath(path, pts, step) {
    var prev = null;
    for (var i = 0; i < pts.length; i += step) {
      var lon = pts[i][0], lat = pts[i][1];
      if (!prev || Math.abs(lon - prev[0]) > 180) path.moveTo(lon, lat);
      else path.lineTo(lon, lat);
      prev = pts[i];
    }
    path.closePath();
  }
  function buildLand() {
    if (landPath || landTried) return landPath;
    landTried = true;
    if (!window.Rt || typeof Path2D === "undefined") return null;
    try {
      var path = new Path2D();
      window.Rt().forEach(function (gc) {
        if (gc.centroid && gc.centroid[1] < -60) return;
        (gc.polys || []).forEach(function (poly) {
          var pts = poly.outer || [];
          ringToPath(path, pts, Math.max(1, Math.floor(pts.length / 90)));
        });
      });
      landPath = path;
    } catch (e) { landPath = null; }
    return landPath;
  }
  function gcBBox(gc) {
    if (gc._sv15bb) return gc._sv15bb;
    var bb = [999, -999, 999, -999];
    (gc.polys || []).forEach(function (poly) {
      (poly.outer || []).forEach(function (p) {
        if (p[0] < bb[0]) bb[0] = p[0]; if (p[0] > bb[1]) bb[1] = p[0];
        if (p[1] < bb[2]) bb[2] = p[1]; if (p[1] > bb[3]) bb[3] = p[1];
      });
    });
    gc._sv15bb = bb; return bb;
  }
  function pointInRing(lon, lat, pts) {
    var inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function ringDist(lon, lat, pts) {
    var best = 1e9, step = Math.max(1, Math.floor(pts.length / 160));
    for (var i = 0; i < pts.length; i += step) {
      var dx = pts[i][0] - lon, dy = pts[i][1] - lat, dd = dx * dx + dy * dy;
      if (dd < best) best = dd;
    }
    return Math.sqrt(best);
  }
  var countryCache = {};
  function countryPath(lon, lat) {
    var key = lon.toFixed(1) + "," + lat.toFixed(1);
    if (key in countryCache) return countryCache[key];
    var found = null;
    if (window.Rt && typeof Path2D !== "undefined") {
      try {
        var near = null, nearD = 1e9;
        window.Rt().forEach(function (gc) {
          if (found) return;
          var bb = gcBBox(gc);
          if (lon < bb[0] - 2 || lon > bb[1] + 2 || lat < bb[2] - 2 || lat > bb[3] + 2) return;
          var polys = gc.polys || [];
          for (var k = 0; k < polys.length; k++) {
            var pts = polys[k].outer || [];
            if (pts.length > 2 && pointInRing(lon, lat, pts)) { found = gc; return; }
          }
          var dd = 1e9;
          polys.forEach(function (poly) { dd = Math.min(dd, ringDist(lon, lat, poly.outer || [])); });
          if (dd < nearD) { nearD = dd; near = gc; }
        });
        if (!found && near && nearD < 2.2) found = near; /* coastal capital on simplified coast */
      } catch (e) { found = null; }
    }
    var path = null;
    if (found) {
      path = new Path2D();
      (found.polys || []).forEach(function (poly) {
        var pts = poly.outer || [];
        ringToPath(path, pts, Math.max(1, Math.floor(pts.length / 220)));
      });
    }
    countryCache[key] = path;
    return path;
  }

  /* ================= overlay canvas ================= */
  var style = document.createElement("style");
  style.textContent =
    "#sv13-overlay{opacity:.84}#sv14-overlay{opacity:.9}" +
    "#sv15-mini{position:fixed;z-index:39;pointer-events:none;border-radius:10px;display:none}";
  document.head.appendChild(style);
  var overlay = document.createElement("canvas");
  overlay.id = "sv15-overlay";
  overlay.style.cssText = "position:fixed;inset:0;z-index:29;pointer-events:none;display:none";
  document.body.appendChild(overlay);
  var miniFx = document.createElement("canvas");
  miniFx.id = "sv15-mini";
  miniFx.setAttribute("aria-hidden", "true");
  document.body.appendChild(miniFx);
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
                pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f,
                Math.atan2(-(pts[i + 1][1] - pts[i][1]), pts[i + 1][0] - pts[i][0])];
      }
      want -= segs[i];
    }
    return [pts[0][0], pts[0][1], 0];
  }
  function frontPr(w) { /* phase-true front, matches the march/siege layer */
    if (w.phase === "march" && w.marchTotal) return clamp(1 - (w.marchDaysLeft || 0) / w.marchTotal, 0.04, 0.96);
    return clamp(0.55 + (isFinite(w.progress) ? w.progress : 0) / 220, 0.55, 0.97);
  }

  /* ================= minimap terrain (cached) ================= */
  var miniCache = { key: "", canvas: null };
  function miniTerrain(season, doy, terra) {
    var key = season + "|" + (terra ? 1 : 0) + "|" + Math.round(snowLat(doy, false));
    if (miniCache.key === key && miniCache.canvas) return miniCache.canvas;
    var W = 300, H = 172;
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var d = cv.getContext("2d"); if (!d) return cv;
    function MX(lon) { return (lon + 180) / 360 * W; }
    function MY(lat) { return (90 - lat) / 180 * H; }
    var sea = d.createLinearGradient(0, 0, 0, H);
    sea.addColorStop(0, "#7fc4e8"); sea.addColorStop(0.5, "#1b96d8"); sea.addColorStop(1, "#7fc4e8");
    d.fillStyle = sea; d.fillRect(0, 0, W, H);
    var lp = buildLand();
    if (lp) {
      d.save();
      d.setTransform(W / 360, 0, 0, -H / 180, W / 2, H / 2);
      d.clip(lp, "evenodd");
      d.setTransform(1, 0, 0, 1, 0, 0);
      var bands = [[90, "#f4f8f6"], [66, "#cfe3c8"], [52, "#8fce6a"], [38, "#cfe08a"], [26, "#ecd28e"],
                   [14, "#a8d878"], [0, "#4fae52"], [-14, "#a8d878"], [-26, "#ecd28e"], [-38, "#b5d98a"], [-58, "#eef4ec"]];
      for (var i = 0; i < bands.length - 1; i++) {
        d.fillStyle = bands[i][1];
        d.fillRect(0, MY(bands[i][0]), W, MY(bands[i + 1][0]) - MY(bands[i][0]) + 1);
      }
      /* desert + forest pigment */
      var blobs = [[8, 23, 30, 8, "rgba(232,196,120,.75)"], [45, 23, 12, 6, "rgba(233,200,132,.75)"],
        [133, -25, 14, 6, "rgba(228,180,115,.75)"], [104, 42.5, 11, 4, "rgba(220,190,130,.7)"],
        [-63, -4, 16, 7, "rgba(46,140,72,.65)"], [22, 0, 12, 7, "rgba(46,140,72,.65)"],
        [104, 62, 46, 7, "rgba(90,160,105,.5)"], [-102, 55, 30, 7, "rgba(90,160,105,.5)"],
        [78, 21, 10, 9, "rgba(110,190,100,.45)"], [14, 48, 20, 6, "rgba(110,190,110,.45)"]];
      blobs.forEach(function (b) {
        if (terra && (b[0] < -28 || (b[0] > 110 && b[1] < -8))) return;
        d.fillStyle = b[4];
        d.beginPath(); d.ellipse(MX(b[0]), MY(b[1]), b[2] / 360 * W, b[3] / 180 * H, 0, 0, 7); d.fill();
      });
      /* seasonal snowfields */
      d.fillStyle = "rgba(255,253,248,.88)";
      d.fillRect(0, 0, W, MY(snowLat(doy, false)));
      d.fillRect(0, MY(-snowLat(doy, true)), W, H - MY(-snowLat(doy, true)));
      /* ranges + rivers + volcanoes */
      d.fillStyle = "rgba(110,82,50,.8)";
      RANGES15.forEach(function (rg) {
        rg[1].forEach(function (p) {
          if (terra && (p[0] < -28 || (p[0] > 110 && p[1] < -8))) return;
          d.beginPath(); d.arc(MX(p[0]), MY(p[1]), 1.6, 0, 7); d.fill();
        });
      });
      d.strokeStyle = "rgba(24,110,170,.75)"; d.lineCap = "round";
      RIVERS15.forEach(function (rv) {
        if (terra && rv[3][0][0] < -28) return;
        d.lineWidth = clamp(riverWidth(rv[1]) / 14, 0.7, 2.2);
        d.beginPath();
        rv[3].forEach(function (p, pi) { if (pi === 0) d.moveTo(MX(p[0]), MY(p[1])); else d.lineTo(MX(p[0]), MY(p[1])); });
        d.stroke();
      });
      d.fillStyle = "rgba(190,60,30,.9)";
      VOLCANOES.forEach(function (v) {
        if (terra && v[1] < -28) return;
        d.beginPath(); d.arc(MX(v[1]), MY(v[2]), 1.4, 0, 7); d.fill();
      });
      d.restore();
      d.save();
      d.setTransform(W / 360, 0, 0, -H / 180, W / 2, H / 2);
      d.strokeStyle = "rgba(70,90,40,.65)"; d.lineWidth = 360 / W * 1.1; d.stroke(lp);
      d.restore();
    }
    if (terra) { /* unknown world stays parchment on the minimap too */
      d.fillStyle = "rgba(238,222,182,.94)";
      d.fillRect(0, MY(72), MX(-28), MY(-58) - MY(72));
      d.fillRect(MX(110), MY(-8), W - MX(110), MY(-58) - MY(-8));
      d.fillStyle = "rgba(122,90,40,.85)"; d.font = "800 8px Georgia,serif";
      d.textAlign = "center"; d.textBaseline = "middle";
      d.fillText("TERRA INCOGNITA", MX(-95), MY(28));
      d.fillText("TERRA AUSTRALIS", MX(142), MY(-27));
    }
    miniCache = { key: key, canvas: cv };
    return cv;
  }
  function drawMini(g, pack, cam, season, doy, terra, year) {
    var mini = document.getElementById("sv6-mini");
    if (!mini || quality() === "low" || document.body.classList.contains("sv8-mini-off")) {
      miniFx.style.display = "none"; return;
    }
    var r = mini.getBoundingClientRect();
    if (r.width < 20 || r.height < 12 || r.bottom < 0 || r.top > window.innerHeight) {
      miniFx.style.display = "none"; return;
    }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (miniFx.width !== Math.round(r.width * dpr) || miniFx.height !== Math.round(r.height * dpr)) {
      miniFx.width = Math.round(r.width * dpr); miniFx.height = Math.round(r.height * dpr);
    }
    miniFx.style.left = r.left + "px"; miniFx.style.top = r.top + "px";
    miniFx.style.width = r.width + "px"; miniFx.style.height = r.height + "px";
    miniFx.style.display = "block";
    var d = miniFx.getContext("2d"); if (!d) return;
    d.setTransform(dpr, 0, 0, dpr, 0, 0);
    d.clearRect(0, 0, r.width, r.height);
    d.drawImage(miniTerrain(season, doy, terra), 0, 0, r.width, r.height);
    function MX(lon) { return (lon + 180) / 360 * r.width; }
    function MY(lat) { return (90 - lat) / 180 * r.height; }
    if (g && pack) {
      (g.wars || []).forEach(function (w) {
        var ec = capital(g.packId, w.enemy || w.targetId || w.target);
        if (!ec[1] && !ec[2]) return;
        d.fillStyle = "#c0392b"; d.strokeStyle = "#fff3c4"; d.lineWidth = 1.2;
        d.beginPath(); d.arc(MX(ec[1]), MY(ec[2]), 3.4, 0, 7); d.fill(); d.stroke();
      });
      var cap = capital(g.packId, g.countryId);
      var pulse = 3.6 + Math.sin(Date.now() / 620) * 0.7;
      d.fillStyle = "#f6dc8a"; d.strokeStyle = "#7c5f0e"; d.lineWidth = 1.6;
      d.beginPath(); d.arc(MX(cap[1]), MY(cap[2]), pulse, 0, 7); d.fill(); d.stroke();
    }
    if (cam) {
      var vw = Math.min(r.width, cam.w / cam.z / 360 * r.width);
      var vh = Math.min(r.height, cam.h / cam.z / 180 * r.height);
      var vx = MX(cam.lon) - vw / 2, vy = MY(cam.lat) - vh / 2;
      d.strokeStyle = "rgba(255,243,196,.95)"; d.lineWidth = 1.8;
      d.strokeRect(clamp(vx, 1, r.width - 2), clamp(vy, 1, r.height - 2),
                   clamp(vw, 4, r.width - 2), clamp(vh, 4, r.height - 2));
    }
  }

  /* ================= main draw ================= */
  function draw() {
    var hud = document.querySelector(".hud-bar");
    var api = window.__SV_MAP_API__;
    if (!hud || !api || !api.camera ||
        document.querySelector(".game-panel,.pc-overlay,.sv12-modal,.sv11-modal,.sv7-modal") ||
        document.querySelector('[role="dialog"]')) {
      overlay.style.display = "none"; miniFx.style.display = "none"; return;
    }
    var cam = api.camera(), g = game(), pack = packOf(g);
    if (g && g.sv12 && g.sv12.mapDetail === false) {
      overlay.style.display = "none"; miniFx.style.display = "none"; return;
    }
    var tick = Math.floor(Date.now() / 1100);
    var key = [cam.lon.toFixed(2), cam.lat.toFixed(2), cam.z.toFixed(2), g ? g.day : 0,
      g ? g.countryId : "", g ? (g.wars || []).length : 0,
      g ? (g.wars || []).map(function (w) { return Math.round(frontPr(w) * 100); }).join(",") : "",
      tick, effTier(), window.innerWidth, window.innerHeight].join("|");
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
    function geoTransform() {
      d.setTransform(dpr * z, 0, 0, -dpr * z, dpr * (W / 2 - cam.lon * z), dpr * (H / 2 + cam.lat * z));
    }
    function screenTransform() { d.setTransform(dpr, 0, 0, dpr, 0, 0); }
    var day = g ? (g.day || 0) : 0;
    var doy = ((day % 365) + 365) % 365;
    var season = doy < 80 || doy > 340 ? 3 : doy < 172 ? 0 : doy < 264 ? 1 : 2;
    var year = pack ? pack.startYear + Math.floor(day / 365) : 2026;
    var terra = !!(pack && pack.mode === "empire" && year < 1492);
    function hidden(lon, lat) { return terra && (lon < -28 || (lon > 110 && lat < -8)); }
    d.lineCap = "round"; d.lineJoin = "round";
    var placed = [];
    function labelFree(x, y, w) {
      for (var i = 0; i < placed.length; i++) {
        var p = placed[i];
        if (Math.abs(p[0] - x) < (p[2] + w) / 2 + 8 && Math.abs(p[1] - y) < 18) return false;
      }
      placed.push([x, y, w]); return true;
    }
    function text(t, x, y, size, color, italic, angle) {
      d.save(); d.translate(x, y); if (angle) d.rotate(angle);
      d.font = (italic ? "italic " : "") + "800 " + size + "px Georgia,serif";
      var w = d.measureText(t).width;
      if (!labelFree(x, y, w)) { d.restore(); return false; }
      d.textAlign = "center"; d.textBaseline = "middle"; d.lineJoin = "round";
      d.lineWidth = 3; d.strokeStyle = "rgba(255,248,226,0.88)";
      d.strokeText(t, 0, 0); d.fillStyle = color; d.fillText(t, 0, 0);
      d.restore(); return true;
    }

    /* ---- 1. snowfields by latitude + season, clipped to land ---- */
    if (!low && tier < 2 && z < 7) {
      var lp = buildLand();
      if (lp) {
        d.save(); geoTransform(); d.clip(lp, "evenodd"); screenTransform();
        [[snowLat(doy, false), 1], [snowLat(doy, true), -1]].forEach(function (band) {
          var latEdge = band[0] * band[1];
          if (band[1] > 0 && Y(latEdge) < -40) return;
          if (band[1] < 0 && Y(latEdge) > H + 40) return;
          d.fillStyle = "rgba(255,253,248,0.42)";
          d.beginPath();
          var stepLon = Math.max(2, 26 / z);
          for (var lon = -180; lon <= 180; lon += stepLon) {
            var wob = Math.sin(lon * 0.32 + band[1]) * 2.4 + Math.sin(lon * 0.11) * 1.8;
            var x = X(lon), y = Y(latEdge + wob * band[1]);
            if (lon === -180) d.moveTo(x, y); else d.lineTo(x, y);
          }
          if (band[1] > 0) { d.lineTo(X(180), -60); d.lineTo(X(-180), -60); }
          else { d.lineTo(X(180), H + 60); d.lineTo(X(-180), H + 60); }
          d.closePath(); d.fill();
          d.strokeStyle = "rgba(255,255,255,0.55)"; d.lineWidth = 1.6; d.stroke();
        });
        d.restore();
      }
    }
    /* peak snow caps: elevation + latitude + season */
    if (!low && z > 2.6) {
      RANGES15.forEach(function (rg) {
        if (hidden(rg[1][0][0], rg[1][0][1])) return;
        for (var s = 0; s < rg[1].length - 1; s++) {
          var a = rg[1][s], b = rg[1][s + 1];
          var dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
          var steps = Math.max(2, Math.round(dist / (tier === 0 ? 1.5 : 2.4)));
          for (var q = 0; q < steps; q++) {
            var f = (q + 0.5) / steps;
            var lon = a[0] + (b[0] - a[0]) * f, lat = a[1] + (b[1] - a[1]) * f;
            var x = X(lon), y = Y(lat);
            if (!on(x, y, 16)) continue;
            var sf = snowFrac(rg[2], lat, doy);
            if (sf < 0.14) continue;
            var ph = clamp(5 + z * 1.15, 7, 17);
            var cw = ph * 0.52 * sf, ch = ph * 0.62 * sf;
            d.fillStyle = "rgba(255,253,248," + (0.55 + sf * 0.4).toFixed(2) + ")";
            d.beginPath();
            d.moveTo(x - cw, y - ph * 0.58 + ch);
            d.lineTo(x, y - ph * 0.58);
            d.lineTo(x + cw, y - ph * 0.58 + ch);
            d.lineTo(x + cw * 0.4, y - ph * 0.58 + ch * 0.72);
            d.lineTo(x, y - ph * 0.58 + ch * 0.95);
            d.lineTo(x - cw * 0.4, y - ph * 0.58 + ch * 0.72);
            d.closePath(); d.fill();
          }
        }
      });
    }

    /* ---- 2. archipelago island detail + reef rings ---- */
    if (!low && z > 3.4) {
      ISLANDS.forEach(function (grp, gi) {
        if (hidden(grp[1], grp[2])) return;
        var cx = X(grp[1]), cy = Y(grp[2]);
        if (cx < -grp[3] * z || cx > W + grp[3] * z || cy < -grp[4] * z || cy > H + grp[4] * z) return;
        var n = Math.round(grp[5] * capMul * (z > 6 ? 1 : 0.65));
        for (var i = 0; i < n; i++) {
          var h = hashN("isl" + gi + ":" + i);
          var ang = (h % 628) / 100, rad = Math.sqrt(((h >> 6) % 100) / 100);
          var x = X(grp[1] + Math.cos(ang) * rad * grp[3]);
          var y = Y(grp[2] + Math.sin(ang) * rad * grp[4]);
          if (!on(x, y, 12)) continue;
          var r = clamp(z * (0.32 + (h % 26) / 30), 2.2, 9);
          if (Math.abs(grp[2]) < 28 && z > 4.6) { /* reef halo */
            d.strokeStyle = "rgba(64,200,205,0.55)"; d.lineWidth = 1.6;
            d.beginPath(); d.ellipse(x, y, r * 1.9, r * 1.25, (h % 60) / 60, 0, 7); d.stroke();
          }
          d.fillStyle = "rgba(246,226,170,0.95)"; /* beach ring */
          d.beginPath(); d.ellipse(x, y, r * 1.35, r * 0.92, (h % 60) / 60, 0, 7); d.fill();
          d.fillStyle = Math.abs(grp[2]) > 55 ? "rgba(240,246,244,0.95)" : "rgba(74,150,78,0.95)";
          d.beginPath(); d.ellipse(x, y - r * 0.12, r, r * 0.68, (h % 60) / 60, 0, 7); d.fill();
          if (h % 3 === 0 && z > 5) { /* island peak */
            d.fillStyle = "rgba(120,92,58,0.9)";
            d.beginPath(); d.moveTo(x - r * 0.5, y); d.lineTo(x, y - r * 0.95); d.lineTo(x + r * 0.5, y);
            d.closePath(); d.fill();
          }
        }
      });
    }

    /* ---- 3. rivers: discharge width, taper, flood pulse, flow ---- */
    if (z > 1.9) {
      RIVERS15.forEach(function (rv) {
        var pts = rv[3];
        if (hidden(pts[pts.length - 1][0], pts[pts.length - 1][1])) return;
        var flood = 1;
        if (rv[2] >= 0) {
          var dd = Math.abs(((doy - rv[2]) % 365 + 365) % 365);
          if (dd > 182) dd = 365 - dd;
          flood = 1 + 0.45 * Math.max(0, 1 - dd / 55);
        }
        var base = clamp(riverWidth(rv[1]) * 0.16 * Math.sqrt(z) * flood, 0.9, 7.5);
        var segs = [], total = 0, i;
        for (i = 0; i < pts.length - 1; i++) {
          var L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
          segs.push(L); total += L;
        }
        var acc = 0;
        for (i = 0; i < pts.length - 1; i++) {
          var sub = tier === 0 ? 4 : 3;
          for (var q = 0; q < sub; q++) {
            var f0 = q / sub, f1 = (q + 1) / sub;
            var lon0 = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f0;
            var lat0 = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f0;
            var lon1 = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f1;
            var lat1 = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f1;
            var x0 = X(lon0), y0 = Y(lat0), x1 = X(lon1), y1 = Y(lat1);
            if (!on((x0 + x1) / 2, (y0 + y1) / 2, 90)) continue;
            var tMid = total ? (acc + segs[i] * (f0 + f1) / 2) / total : 1;
            var wdt = base * (0.32 + 0.68 * tMid);
            d.strokeStyle = "rgba(18,84,120,0.5)"; d.lineWidth = wdt + 1.7;
            d.beginPath(); d.moveTo(x0, y0); d.lineTo(x1, y1); d.stroke();
            d.strokeStyle = "rgba(46,140,196,0.88)"; d.lineWidth = wdt;
            d.beginPath(); d.moveTo(x0, y0); d.lineTo(x1, y1); d.stroke();
          }
          acc += segs[i];
        }
        if (!low && z > 3.2) { /* flow dashes toward the mouth */
          d.strokeStyle = "rgba(220,245,255,0.75)";
          d.lineWidth = clamp(base * 0.32, 0.8, 2.2);
          d.setLineDash([5, 9]); d.lineDashOffset = -(Date.now() / 130 % 14);
          d.beginPath();
          pts.forEach(function (p, pi) { var x = X(p[0]), y = Y(p[1]); if (pi === 0) d.moveTo(x, y); else d.lineTo(x, y); });
          d.stroke(); d.setLineDash([]); d.lineDashOffset = 0;
        }
      });
    }

    /* ---- 4. rail lines + trains + smoke (era-gated) ---- */
    if (!low && year >= 1830 && z > 2.9) {
      RAIL15.forEach(function (line, li) {
        if (year < line[1]) return;
        var pts = line[2];
        d.strokeStyle = "rgba(52,44,38,0.85)"; d.lineWidth = clamp(z * 0.22, 1.2, 2.6);
        d.beginPath();
        pts.forEach(function (p, pi) { var x = X(p[0]), y = Y(p[1]); if (pi === 0) d.moveTo(x, y); else d.lineTo(x, y); });
        d.stroke();
        if (z > 5) { /* sleepers */
          d.strokeStyle = "rgba(90,66,40,0.8)"; d.lineWidth = 1.4;
          var nT = Math.round(26 * capMul);
          for (var q = 0; q < nT; q++) {
            var pos = pointAlong(pts, (q + 0.5) / nT);
            var x = X(pos[0]), y = Y(pos[1]);
            if (!on(x, y)) continue;
            var px = Math.cos(pos[2] + Math.PI / 2) * 4, py = Math.sin(pos[2] + Math.PI / 2) * 4;
            d.beginPath(); d.moveTo(x - px, y - py); d.lineTo(x + px, y + py); d.stroke();
          }
        }
        var trains = tier === 0 && z > 4.5 ? 2 : 1;
        for (var tr = 0; tr < trains; tr++) {
          var cyc = Date.now() / 34000 + li * 0.37 + tr * 0.5;
          var tt = cyc % 1, dirn = Math.floor(cyc) % 2 === 0 ? 1 : -1;
          var tp = pointAlong(pts, dirn > 0 ? tt : 1 - tt);
          var tx = X(tp[0]), ty = Y(tp[1]);
          if (!on(tx, ty, 24)) continue;
          var ang = dirn > 0 ? tp[2] : tp[2] + Math.PI;
          var s = clamp(z * 0.85, 5, 12);
          d.save(); d.translate(tx, ty); d.rotate(ang);
          for (var car = 3; car >= 1; car--) {
            d.fillStyle = car % 2 ? "#7a4a2e" : "#5e6e7a";
            d.fillRect(-s * (0.7 + car * 1.15), -s * 0.3, s * 1.02, s * 0.6);
          }
          d.fillStyle = year >= 1960 ? "#2e5e8a" : "#23272c"; /* loco */
          d.fillRect(-s * 0.7, -s * 0.36, s * 1.5, s * 0.72);
          d.fillStyle = "#c0392b"; d.fillRect(s * 0.55, -s * 0.36, s * 0.25, s * 0.72);
          if (year < 1960) { d.fillStyle = "#15181c"; d.fillRect(s * 0.28, -s * 0.72, s * 0.3, s * 0.4); }
          d.restore();
          var smoke = year < 1945 ? 1 : year < 1965 ? 0.55 : year < 1990 ? 0.18 : 0;
          if (smoke > 0) {
            var puffs = Math.round(6 * capMul * smoke) + 2;
            for (var pf = 0; pf < puffs; pf++) {
              var ph2 = ((Date.now() / 1500) + pf / puffs + li * 0.13) % 1;
              var sx = tx - Math.cos(ang) * s * (0.4 + ph2 * 2.6) + ph2 * 7;
              var sy = ty - s * 0.8 - ph2 * s * 2.1;
              d.fillStyle = "rgba(245,245,248," + (0.62 * smoke * (1 - ph2)).toFixed(2) + ")";
              d.beginPath(); d.arc(sx, sy, s * (0.24 + ph2 * 0.55), 0, 7); d.fill();
            }
          }
        }
      });
    }

    /* ---- 5. volcanoes: cones, plumes, dated eruptions ---- */
    if (!low && z > 3.1) {
      VOLCANOES.forEach(function (v, vi) {
        if (hidden(v[1], v[2])) return;
        var x = X(v[1]), y = Y(v[2]);
        if (!on(x, y, 30)) return;
        var erupting = v[4].indexOf(year) >= 0 ||
          (v[3] > 0.65 && hashN(v[0] + ":" + Math.floor(day / 30)) % 23 === 0);
        var s = clamp(z * 1.05, 7, 18);
        d.fillStyle = "rgba(60,44,30,0.3)";
        d.beginPath(); d.ellipse(x, y + s * 0.42, s * 0.95, s * 0.2, 0, 0, 7); d.fill();
        d.fillStyle = "#6e5138";
        d.beginPath(); d.moveTo(x - s * 0.85, y + s * 0.42); d.lineTo(x, y - s * 0.72);
        d.lineTo(x + s * 0.85, y + s * 0.42); d.closePath(); d.fill();
        d.fillStyle = "#8a6a48";
        d.beginPath(); d.moveTo(x, y - s * 0.72); d.lineTo(x + s * 0.85, y + s * 0.42);
        d.lineTo(x, y + s * 0.42); d.closePath(); d.fill();
        var sf = snowFrac(0.9, v[2], doy);
        if (sf > 0.35 && !erupting) {
          d.fillStyle = "rgba(255,253,248,0.92)";
          d.beginPath(); d.moveTo(x - s * 0.3, y - s * 0.34); d.lineTo(x, y - s * 0.72);
          d.lineTo(x + s * 0.3, y - s * 0.34); d.lineTo(x, y - s * 0.22); d.closePath(); d.fill();
        }
        if (erupting || v[3] > 0.45) { /* plume drifting east */
          var puffs = Math.round((erupting ? 9 : 5) * capMul) + 2;
          for (var pf = 0; pf < puffs; pf++) {
            var ph2 = ((Date.now() / (erupting ? 1900 : 2800)) + pf / puffs + vi * 0.17) % 1;
            var px = x + ph2 * s * (erupting ? 2.4 : 1.7);
            var py = y - s * 0.85 - ph2 * s * (erupting ? 2.6 : 1.5);
            d.fillStyle = erupting
              ? "rgba(84,76,72," + (0.55 * (1 - ph2)).toFixed(2) + ")"
              : "rgba(248,248,250," + (0.5 * v[3] * (1 - ph2)).toFixed(2) + ")";
            d.beginPath(); d.arc(px, py, s * (0.2 + ph2 * 0.6), 0, 7); d.fill();
          }
        }
        if (erupting) { /* lava glow + streaks */
          var glow = 0.65 + Math.sin(Date.now() / 300) * 0.3;
          d.fillStyle = "rgba(255,110,30," + glow.toFixed(2) + ")";
          d.beginPath(); d.arc(x, y - s * 0.72, s * 0.2, 0, 7); d.fill();
          d.strokeStyle = "rgba(255,90,20,0.9)"; d.lineWidth = Math.max(1.4, s * 0.1);
          [-0.34, 0.1, 0.42].forEach(function (off) {
            d.beginPath(); d.moveTo(x, y - s * 0.7);
            d.quadraticCurveTo(x + off * s, y - s * 0.1, x + off * s * 1.5, y + s * 0.42); d.stroke();
          });
        } else if (v[3] >= 1) { /* lava-lake ember */
          d.fillStyle = "rgba(255,120,36," + (0.5 + Math.sin(Date.now() / 520 + vi) * 0.3).toFixed(2) + ")";
          d.beginPath(); d.arc(x, y - s * 0.72, s * 0.13, 0, 7); d.fill();
        }
      });
    }

    /* ---- 6. harbour wakes: ships leaving port ---- */
    if (!low && z > 4.1) {
      HARBOURS.forEach(function (hb, hi) {
        if (year < hb[4] || hidden(hb[1], hb[2])) return;
        var hx = X(hb[1]), hy = Y(hb[2]);
        if (!on(hx, hy, 90)) return;
        var phase = ((Date.now() / 15000) + (hashN(hb[0]) % 100) / 100) % 1;
        var dist = 0.35 + phase * 2.1;
        var rad = hb[3] * Math.PI / 180;
        var lon = hb[1] + Math.cos(rad) * dist / Math.max(0.35, Math.cos(hb[2] * Math.PI / 180));
        var lat = hb[2] + Math.sin(rad) * dist;
        var x = X(lon), y = Y(lat);
        if (!on(x, y, 30)) return;
        var fade = Math.sin(Math.min(1, phase * 1.15) * Math.PI);
        var ang = Math.atan2(-Math.sin(rad), Math.cos(rad));
        var s = clamp(z * 0.8, 5, 12);
        /* V-wake */
        d.strokeStyle = "rgba(255,255,255," + (0.65 * fade).toFixed(2) + ")";
        d.lineWidth = 1.7;
        [-0.42, 0.42].forEach(function (spread) {
          d.beginPath(); d.moveTo(x, y);
          d.lineTo(x - Math.cos(ang + spread) * s * (2.6 + phase * 2.4),
                   y - Math.sin(ang + spread) * s * (2.6 + phase * 2.4));
          d.stroke();
        });
        d.strokeStyle = "rgba(255,255,255," + (0.4 * fade).toFixed(2) + ")";
        d.beginPath(); d.moveTo(x, y);
        d.lineTo(x - Math.cos(ang) * s * 3.6, y - Math.sin(ang) * s * 3.6); d.stroke();
        /* hull */
        d.save(); d.translate(x, y); d.rotate(ang); d.globalAlpha = 0.35 + fade * 0.65;
        d.fillStyle = year >= 1914 ? "#3d4a56" : "#6e4520";
        d.beginPath();
        d.moveTo(-s, 0); d.lineTo(s, 0); d.lineTo(s * 0.72, s * 0.48); d.lineTo(-s * 0.66, s * 0.48);
        d.closePath(); d.fill();
        if (year < 1800) {
          d.fillStyle = "rgba(255,250,236,0.96)";
          d.beginPath(); d.moveTo(-s * 0.1, -s * 1.35);
          d.quadraticCurveTo(s * 0.45, -s * 0.85, -s * 0.1, -s * 0.35); d.closePath(); d.fill();
          d.strokeStyle = "#4a3018"; d.lineWidth = 1.3;
          d.beginPath(); d.moveTo(-s * 0.1, 0); d.lineTo(-s * 0.1, -s * 1.4); d.stroke();
        } else {
          d.fillStyle = "#2c2c30"; d.fillRect(-s * 0.15, -s * 0.95, s * 0.32, s * 0.55);
          d.fillStyle = "rgba(240,240,244,0.7)";
          d.beginPath(); d.arc(-s * 0.45, -s * 1.1, s * 0.26, 0, 7); d.fill();
        }
        d.restore(); d.globalAlpha = 1;
      });
    }

    if (g && pack) {
      var myCap = capital(g.packId, g.countryId);

      /* ---- 7. border glow on real land geometry ---- */
      function glowBorder(cap, colorCore, colorSoft, widthPx) {
        if (!cap[1] && !cap[2]) return;
        var path = countryPath(cap[1], cap[2]);
        var x = X(cap[1]), y = Y(cap[2]);
        if (!path) {
          if (!on(x, y, 60)) return;
          d.strokeStyle = colorSoft; d.lineWidth = widthPx * 2.6;
          d.beginPath(); d.arc(x, y, clamp(z * 2.6, 16, 44), 0, 7); d.stroke();
          d.strokeStyle = colorCore; d.lineWidth = widthPx;
          d.beginPath(); d.arc(x, y, clamp(z * 2.6, 16, 44), 0, 7); d.stroke();
          return;
        }
        d.save(); geoTransform();
        d.strokeStyle = colorSoft; d.lineWidth = (widthPx * 3.2) / z; d.stroke(path);
        d.strokeStyle = colorCore; d.lineWidth = widthPx / z; d.stroke(path);
        d.restore(); screenTransform();
      }
      var pulse = 0.72 + Math.sin(Date.now() / 700) * 0.28;
      glowBorder(myCap, "rgba(255,214,90," + (0.95 * pulse).toFixed(2) + ")",
                 "rgba(246,205,92," + (0.34 * pulse).toFixed(2) + ")", clamp(z * 0.55, 2, 4.5));
      (g.wars || []).forEach(function (w) {
        var eCap = capital(g.packId, w.enemy || w.targetId || w.target);
        glowBorder(eCap, "rgba(255,92,64,0.85)", "rgba(214,60,40,0.3)", clamp(z * 0.45, 1.8, 3.8));
      });

      /* ---- 8. supply lines to the front ---- */
      (g.wars || []).forEach(function (w, wi) {
        var eCap = capital(g.packId, w.enemy || w.targetId || w.target);
        if (!myCap[1] || !eCap[1]) return;
        var pr = frontPr(w);
        var fx = myCap[1] + (eCap[1] - myCap[1]) * pr;
        var fy = myCap[2] + (eCap[2] - myCap[2]) * pr;
        var x1 = X(myCap[1]), y1 = Y(myCap[2]), x2 = X(fx), y2 = Y(fy);
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.min(56, Math.hypot(x2 - x1, y2 - y1) * 0.12);
        var strained = pr > 0.78 || (w.walls != null && w.walls < 40);
        function qPoint(t) {
          return [(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2,
                  (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2];
        }
        d.strokeStyle = strained ? "rgba(214,60,40,0.85)" : "rgba(214,150,40,0.9)";
        d.lineWidth = clamp(z * 0.4, 1.8, 3.4);
        d.setLineDash([8, 6]); d.lineDashOffset = -(Date.now() / 90 % 14);
        d.beginPath(); d.moveTo(x1, y1); d.quadraticCurveTo(mx, my, x2, y2); d.stroke();
        d.setLineDash([]); d.lineDashOffset = 0;
        /* depots */
        [0.25, 0.5, 0.75].forEach(function (t) {
          var p = qPoint(t);
          if (!on(p[0], p[1], 16)) return;
          d.fillStyle = "rgba(255,248,226,0.95)";
          d.strokeStyle = strained ? "#b03a2e" : "#8a5a12"; d.lineWidth = 1.6;
          var r = clamp(z * 0.55, 3.4, 6.5);
          d.beginPath(); d.rect(p[0] - r, p[1] - r, r * 2, r * 2); d.fill(); d.stroke();
          d.fillStyle = strained ? "#b03a2e" : "#8a5a12";
          d.beginPath(); d.arc(p[0], p[1], r * 0.36, 0, 7); d.fill();
        });
        /* convoy wagons rolling to the front */
        if (!low) {
          var wagons = Math.round(5 * capMul) + 2;
          for (var cv = 0; cv < wagons; cv++) {
            var t = ((Date.now() / 16000) + wi * 0.31 + cv / wagons) % 1;
            var p = qPoint(t);
            if (!on(p[0], p[1], 14)) continue;
            var s = clamp(z * 0.6, 3.6, 8);
            d.fillStyle = year >= 1914 ? "#4a5a48" : "#8a6238";
            d.beginPath(); d.ellipse(p[0], p[1], s, s * 0.55, 0, 0, 7); d.fill();
            d.fillStyle = "rgba(255,248,226,0.92)";
            d.beginPath(); d.ellipse(p[0], p[1] - s * 0.3, s * 0.72, s * 0.42, 0, Math.PI, 0); d.fill();
          }
        }
        if (z > 4.6) {
          var mid = qPoint(0.5);
          text(strained ? "supply strained" : "supply line", mid[0], mid[1] - 13, 10,
               strained ? "rgba(150,36,24,0.97)" : "rgba(122,78,14,0.97)", true);
        }
      });
    }

    /* ---- 9. straits labels, rotated along the narrows ---- */
    if (z > 2.7) {
      STRAITS.forEach(function (st) {
        if (year < st[5] || year > st[6] || hidden(st[1], st[2])) return;
        if (st[4] === 2 && z < 4.4) return;
        if (st[4] === 1 && z < 2.7) return;
        var x = X(st[1]), y = Y(st[2]);
        if (!on(x, y)) return;
        var ang = -st[3] * Math.PI / 180;
        if (ang > Math.PI / 2) ang -= Math.PI;
        if (ang < -Math.PI / 2) ang += Math.PI;
        /* narrows ticks */
        if (z > 4.4 && !low) {
          var tickLen = clamp(z * 0.9, 6, 13);
          d.strokeStyle = "rgba(18,84,120,0.6)"; d.lineWidth = 1.6;
          [-1, 1].forEach(function (side) {
            var nx = Math.cos(ang + Math.PI / 2) * tickLen * side;
            var ny = Math.sin(ang + Math.PI / 2) * tickLen * side;
            d.beginPath(); d.moveTo(x + nx * 0.55, y + ny * 0.55);
            d.lineTo(x + nx, y + ny); d.stroke();
          });
        }
        text(st[0], x, y - (z > 4.4 ? 11 : 0), st[4] === 1 ? 10.5 : 9.5,
             "rgba(14,70,104,0.95)", true, ang);
      });
    }
    /* river + volcano names after straits (collision order) */
    if (!low && z > 5.2) {
      RIVERS15.forEach(function (rv) {
        if (rv[1] < 6000) return;
        var mid = rv[3][Math.floor(rv[3].length / 2)];
        if (hidden(mid[0], mid[1])) return;
        var x = X(mid[0]), y = Y(mid[1]) - 11;
        if (on(x, y)) text(rv[0], x, y, 10, "rgba(18,84,120,0.95)", true);
      });
    }
    if (!low && z > 5.6) {
      VOLCANOES.forEach(function (v) {
        if (hidden(v[1], v[2])) return;
        var x = X(v[1]), y = Y(v[2]) - clamp(z * 1.5, 14, 26);
        if (on(x, y)) text("▲ " + v[0], x, y, 9.5, "rgba(110,52,26,0.95)", true);
      });
    }

    drawMini(g, pack, cam, season, doy, terra, year);
    noteDraw(performance.now() - t0);
  }

  setInterval(function () {
    if (document.hidden) return;
    try { draw(); } catch (e) {}
  }, 550);
  try { draw(); } catch (e) {}

  window.__SOVEREIGN_PASSC15__ = {
    stamp: "v-passc-15",
    rivers: RIVERS15.length, ranges: RANGES15.length, harbours: HARBOURS.length,
    rail: RAIL15.length, volcanoes: VOLCANOES.length, straits: STRAITS.length,
    islandGroups: ISLANDS.length,
    riverWidth: riverWidth, snowLat: snowLat, snowFrac: snowFrac, frontPr: frontPr,
    perf: function () {
      return { tier: effTier(), autoTier: perf.tier, quality: quality(),
               emaMs: +perf.ema.toFixed(2), lastMs: +perf.lastMs.toFixed(2),
               draws: perf.draws, tierDrops: perf.dropped };
    },
    draw: draw
  };
})();
