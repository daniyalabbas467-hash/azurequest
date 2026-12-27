
/* SOVEREIGN v-passc-7 — 180 nations, African realms, split provinces,
   minimap + realm search, advisor onboarding, elections & succession,
   panel portraits. No animation loops: slow timers, throttled observer,
   minimap redraws only while on screen. */
(function () {
  "use strict";
  var packs = window.C3 || {};
  var kf = window.kf || (window.kf = {});
  function T(iso, clips) { return { iso: iso, clips: clips }; }
  function clip(axis, op, v) { return { axis: axis, op: op, v: v }; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function game() { var b = window.__SOVEREIGN_BRIDGE__; return b && b.get ? b.get() : null; }
  function bridge() { return window.__SOVEREIGN_BRIDGE__ || null; }
  function capital(packId, id) {
    try { return window.y1(packId, id); } catch (e) { return ["Capital", 0, 0]; }
  }

  /* ---------- African realms, both empire eras ---------- */
  var AFRICAN_UNITS = [
    { name: "Royal Spearmen", desc: "Shield-wall infantry of the court" },
    { name: "Savanna Cavalry", desc: "Horsemen of the open grasslands" },
    { name: "War Canoes & Archers", desc: "River fleets and bowmen" }];
  function realm(id, name, flag, color, pop, gdp, army, diff, hook, pers, ruler, title, reign, rep, mission, regions) {
    return { id: id, name: name, flag: flag, color: color, pop: pop, gdp: gdp, army: army,
      difficulty: diff, hook: hook, personality: pers, culture: "african", ruler: ruler,
      title: title, reign: reign, reputation: rep, mission: mission, regions: regions };
  }
  function reg(id, name, pop, fort) { return { id: id, name: name, pts: "", pop: pop, fortress: !!fort }; }
  var AFRICA = {
    e1453: [
      realm("mali", "Mali Empire", "✦", "#b8860b", 5, 520, 48, "Normal",
        "Gold of Bambuk, salt of the Sahara — the richest court in Africa.",
        "proud, wealthy", "Maghan III", "Mansa", "c. 1433–1460",
        "Mansa of the gold roads and Timbuktu's scholars",
        { title: "Guard the Gold Roads", desc: "Hold Timbuktu and the Niger Bend against Songhai's rise." },
        [reg("ml45-heart", "Mali Heartland (Niani)", 2.2), reg("ml45-niger", "Niger Bend & Timbuktu", 1.6, true),
         reg("ml45-gold", "Bambuk Goldfields", 1.2)]),
      realm("songhai", "Songhai Kingdom", "☀", "#8a5a2b", 2.5, 300, 42, "Hard",
        "Gao on the great river bend — a kingdom waiting for its conqueror.",
        "defiant, rising", "Sulayman Dama", "Sunni", "1443–1464",
        "Sunni of Gao, watching Mali weaken",
        { title: "Master of the Niger Bend", desc: "Take Timbuktu from Mali and rule the river." },
        [reg("so45-gao", "Gao & the Niger Bend", 1.5, true), reg("so45-dendi", "Dendi", 1)]),
      realm("ethiopia", "Ethiopian Empire", "✚", "#1d6b3a", 6, 480, 55, "Normal",
        "Ancient Christian highlands, rock churches and an emperor of legend.",
        "proud, devout", "Zara Yaqob", "Emperor", "1434–1468",
        "Emperor of Ethiopia, reformer of the Church",
        { title: "Shield of the Highlands", desc: "Hold the highlands and the Red Sea coast against all comers." },
        [reg("et45-high", "Ethiopian Highlands", 3.4, true), reg("et45-south", "Southern Marches", 1.8),
         reg("et45-coast", "Eritrean Coast", 0.8)]),
      realm("kongo", "Kingdom of Kongo", "◆", "#7a3b2e", 2, 260, 38, "Hard",
        "Mbanza Kongo rules the Congo river mouth — copper, ivory and shells.",
        "proud, trader", "Nkuwu a Ntinu", "Mani Kongo", "c. 1450–1470",
        "Mani Kongo, lord of the river kingdom",
        { title: "Kingdom of the Congo River", desc: "Unite the river provinces under Mbanza Kongo." },
        [reg("ko45-core", "Mbanza Kongo & the Core", 1.2, true), reg("ko45-north", "Northern Provinces", 0.8)])
    ],
    e1520: [
      realm("mali", "Mali Empire", "✦", "#b8860b", 4, 380, 40, "Hard",
        "The gold empire endures, pressed by Songhai on every side.",
        "proud, wealthy", "Mahmud III", "Mansa", "1496–1559",
        "Mansa of a shrinking but golden realm",
        { title: "Guard the Gold Roads", desc: "Hold the heartland and the goldfields against Songhai." },
        [reg("ml20-heart", "Mali Heartland (Niani)", 2), reg("ml20-gold", "Bambuk Goldfields", 1.2),
         reg("ml20-north", "Northern Marches", 0.8)]),
      realm("songhai", "Songhai Empire", "☀", "#8a5a2b", 4.5, 640, 62, "Normal",
        "Askia Muhammad rules the Niger from Gao to Timbuktu — Africa's great empire.",
        "ambitious, devout", "Askia Muhammad I", "Askia", "1493–1528",
        "Askia the Great, pilgrim and lawgiver",
        { title: "Master of the Niger Bend", desc: "Hold Timbuktu, Gao and the gold roads in one empire." },
        [reg("so20-gao", "Gao & the Niger Bend", 1.8, true), reg("so20-timbuktu", "Timbuktu & the West", 1.5, true),
         reg("so20-dendi", "Dendi & the South", 1.2)]),
      realm("ethiopia", "Ethiopian Empire", "✚", "#1d6b3a", 6.5, 520, 58, "Normal",
        "Lebna Dengel's highland empire faces the Red Sea and rising Adal.",
        "proud, devout", "Dawit II", "Emperor", "1508–1540",
        "Emperor Dawit II, called Lebna Dengel",
        { title: "Shield of the Highlands", desc: "Hold the highlands and the coast; the age of cannon is coming." },
        [reg("et20-high", "Ethiopian Highlands", 3.8, true), reg("et20-south", "Southern Marches", 1.9),
         reg("et20-coast", "Eritrean Coast", 0.8)]),
      realm("kongo", "Kingdom of Kongo", "◆", "#7a3b2e", 2.5, 340, 44, "Normal",
        "Afonso I builds a Christian kingdom in alliance — and tension — with Portugal.",
        "devout, diplomatic", "Afonso I", "Mani Kongo", "1509–1543",
        "Mani Kongo Afonso, builder of churches and schools",
        { title: "Kingdom of the Congo River", desc: "Strengthen Mbanza Kongo and master the Portuguese trade." },
        [reg("ko20-core", "Mbanza Kongo & the Core", 1.5, true), reg("ko20-north", "Northern Provinces", 1)])
    ]
  };
  var AFRICA_GEO = {
    "ml45-heart": [["466", [["lon", "<", -4]]]],
    "ml45-niger": [["466", [["lon", ">", -4]]], ["854", [["lat", ">", 13]]]],
    "ml45-gold": [["324", []], ["686", [["lat", "<", 14.5]]], ["624", []]],
    "so45-gao": [["562", [["lat", ">", 13.5]]]],
    "so45-dendi": [["562", [["lat", "<", 13.5], ["lon", ">", 2]]], ["204", [["lat", ">", 9.5]]]],
    "et45-high": [["231", [["lat", ">", 8]]]],
    "et45-south": [["231", [["lat", "<", 8]]]],
    "et45-coast": [["232", []]],
    "ko45-core": [["024", [["lat", ">", -9], ["lon", "<", 16.5]]]],
    "ko45-north": [["178", [["lat", "<", -2]]], ["180", [["lon", "<", 18], ["lat", "<", -3]]]],
    "ml20-heart": [["466", [["lon", "<", -4], ["lat", "<", 16]]]],
    "ml20-gold": [["324", []], ["686", [["lat", "<", 14.5]]]],
    "ml20-north": [["466", [["lon", "<", -4], ["lat", ">", 16]]]],
    "so20-gao": [["562", [["lat", ">", 13.5]]]],
    "so20-timbuktu": [["466", [["lon", ">", -4]]], ["854", [["lat", ">", 13]]]],
    "so20-dendi": [["562", [["lat", "<", 13.5], ["lon", ">", 2]]], ["204", [["lat", ">", 9.5]]]],
    "et20-high": [["231", [["lat", ">", 8]]]],
    "et20-south": [["231", [["lat", "<", 8]]]],
    "et20-coast": [["232", []]],
    "ko20-core": [["024", [["lat", ">", -9], ["lon", "<", 16.5]]]],
    "ko20-north": [["178", [["lat", "<", -2]]], ["180", [["lon", "<", 18], ["lat", "<", -3]]]]
  };
  Object.keys(AFRICA).forEach(function (packId) {
    var pack = packs[packId]; if (!pack) return;
    if (!pack.units.african) pack.units.african = AFRICAN_UNITS;
    AFRICA[packId].forEach(function (c) {
      if (!pack.countries.some(function (x) { return x.id === c.id; })) pack.countries.push(c);
    });
  });
  Object.keys(AFRICA_GEO).forEach(function (rid) {
    kf[rid] = AFRICA_GEO[rid].map(function (part) {
      return T(part[0], part[1].map(function (cl) { return clip(cl[0], cl[1], cl[2]); }));
    });
  });
  if (window.ol) {
    window.ol.mali = ["Niani", -8.4, 11.4];
    window.ol.songhai = ["Gao", -0.05, 16.27];
    window.ol.ethiopia = ["Debre Berhan", 39.53, 9.68];
    window.ol.kongo = ["Mbanza Kongo", 14.25, -6.27];
  }
  if (window.ul) {
    window.ul.mali = "Sunni Islam"; window.ul.songhai = "Sunni Islam";
    window.ul.ethiopia = "Ethiopian Orthodox Christianity";
    window.ul.kongo = "Catholicism / traditional faith";
  }

  /* ---------- split big modern countries into two provinces ---------- */
  /* [firstName, firstPopShare, axis, cut, firstOp, secondName] */
  var SPLITS = {
    x032: ["Northern Argentina (Pampas)", .68, "lat", -38, ">", "Patagonia"],
    x484: ["Northern Mexico", .42, "lat", 23.8, ">", "Central & Southern Mexico"],
    x012: ["Coastal Algeria", .82, "lat", 29, ">", "Saharan Algeria"],
    x398: ["Western Kazakhstan", .38, "lon", 67, "<", "Eastern Kazakhstan"],
    x729: ["Nile Sudan", .55, "lat", 15, ">", "Western & Southern Sudan"],
    x180: ["Western DR Congo", .45, "lon", 23, "<", "Eastern DR Congo"],
    x024: ["Northern Angola", .68, "lat", -13, ">", "Southern Angola"],
    x231: ["Northern Highlands", .55, "lat", 9, ">", "Southern Ethiopia"],
    x566: ["Northern Nigeria", .48, "lat", 9.5, ">", "Southern Nigeria"],
    x710: ["Western South Africa", .42, "lon", 25, "<", "Eastern South Africa"],
    x804: ["Western Ukraine", .45, "lon", 31.5, "<", "Eastern Ukraine"],
    x616: ["Western Poland", .48, "lon", 19.5, "<", "Eastern Poland"],
    x752: ["Southern Sweden", .85, "lat", 62, "<", "Norrland"],
    x578: ["Southern Norway", .88, "lat", 65, "<", "Northern Norway"],
    x152: ["Northern & Central Chile", .78, "lat", -33, ">", "Southern Chile"],
    x604: ["Northern Peru", .45, "lat", -9, ">", "Southern Peru"],
    x170: ["Caribbean & Northern Colombia", .4, "lat", 4, ">", "Andean & Southern Colombia"],
    x862: ["Western Venezuela", .62, "lon", -66, "<", "Eastern Venezuela"],
    x104: ["Northern Myanmar", .45, "lat", 21, ">", "Southern Myanmar"],
    x764: ["Northern Thailand", .42, "lat", 15, ">", "Southern Thailand"],
    x704: ["Northern Vietnam", .42, "lat", 16, ">", "Southern Vietnam"],
    x608: ["Luzon", .55, "lat", 13, ">", "Visayas & Mindanao"],
    x458: ["Peninsular Malaysia", .78, "lon", 109, "<", "Malaysian Borneo"],
    x496: ["Western Mongolia", .45, "lon", 105, "<", "Eastern Mongolia"],
    x004: ["Western Afghanistan", .42, "lon", 67, "<", "Eastern Afghanistan"],
    x368: ["Northern Iraq", .45, "lat", 33.5, ">", "Southern Iraq"],
    x887: ["Western Yemen", .72, "lon", 47, "<", "Hadhramaut & Eastern Yemen"],
    x860: ["Western Uzbekistan", .4, "lon", 64, "<", "Eastern Uzbekistan"],
    x795: ["Western Turkmenistan", .45, "lon", 59, "<", "Eastern Turkmenistan"],
    x466: ["Southern Mali", .85, "lat", 16.5, "<", "Saharan Mali"],
    x562: ["Southern Niger", .88, "lat", 15, "<", "Saharan Niger"],
    x148: ["Southern Chad", .8, "lat", 15, "<", "Saharan Chad"],
    x706: ["Northern Somalia", .38, "lat", 5, ">", "Southern Somalia"],
    x508: ["Northern Mozambique", .45, "lat", -18, ">", "Southern Mozambique"],
    x450: ["Northern Madagascar", .42, "lat", -19, ">", "Southern Madagascar"],
    x834: ["Northern Tanzania", .45, "lat", -6, ">", "Southern Tanzania"],
    x404: ["Northern Kenya", .3, "lat", 0.5, ">", "Southern Kenya"],
    x894: ["Northern Zambia", .45, "lat", -14, ">", "Southern Zambia"],
    x724: ["Northern Spain", .52, "lat", 40.2, ">", "Southern Spain"],
    x380: ["Northern Italy", .55, "lat", 42.8, ">", "Southern Italy & Islands"],
    x032b: null
  };
  delete SPLITS.x032b;
  var splitNewIds = [];
  if (packs.modern) {
    packs.modern.countries.forEach(function (c) {
      var sp = SPLITS[c.id]; if (!sp || c.regions.length !== 1) return;
      var iso = c.id.slice(1), secondId = c.id + "-b";
      var firstPop = Math.round(c.pop * sp[1] * 10) / 10;
      c.regions = [
        { id: c.id, name: sp[0], pts: "", pop: firstPop },
        { id: secondId, name: sp[5], pts: "", pop: Math.round((c.pop - firstPop) * 10) / 10 }
      ];
      kf[c.id] = [T(iso, [clip(sp[2], sp[4], sp[3])])];
      kf[secondId] = [T(iso, [clip(sp[2], sp[4] === ">" ? "<" : ">", sp[3])])];
      if (window.dl) { window.dl.delete(c.id); window.dl.delete(secondId); }
      splitNewIds.push([c.id, secondId]);
    });
  }

  /* ---------- migrate old saves: new nations, realms, provinces ---------- */
  function ensureState(g) {
    if (!g || !packs[g.packId]) return g;
    var pack = packs[g.packId];
    g.owners = g.owners || {}; g.relations = g.relations || {};
    g.aiGdp = g.aiGdp || {}; g.aiArmy = g.aiArmy || {};
    splitNewIds.forEach(function (pair) {
      if (g.owners[pair[0]] && !g.owners[pair[1]]) g.owners[pair[1]] = g.owners[pair[0]];
    });
    if (g.resources && !g.sv6Warehouse) {
      var vals = Object.values(g.resources);
      if (vals.length > 4 && new Set(vals).size <= 3) {
        var meC = pack.countries.find(function (c) { return c.id === g.countryId; });
        Object.keys(g.resources).forEach(function (rid, ix) {
          var h = 0, seed = g.countryId + ":" + rid;
          for (var i2 = 0; i2 < seed.length; i2++) h = (h * 31 + seed.charCodeAt(i2)) >>> 0;
          g.resources[rid] = Math.max(31, Math.round((vals[ix] || 700) * (0.35 + (h % 1000) / 1000 * 1.7)));
        });
        if (meC) g.news && g.news.unshift("Warehouse recount: the royal stores are inventoried shelf by shelf");
      }
      g.sv6Warehouse = 1;
    }
    pack.countries.forEach(function (c) {
      c.regions.forEach(function (r) { if (!g.owners[r.id]) g.owners[r.id] = c.id; });
      if (g.relations[c.id] === undefined) g.relations[c.id] = c.id === g.countryId ? 100 : 0;
      if (g.aiGdp[c.id] === undefined) g.aiGdp[c.id] = c.gdp;
      if (g.aiArmy[c.id] === undefined) g.aiArmy[c.id] = c.army;
    });
    return g;
  }
  try {
    var raw = localStorage.getItem("sovereign-homescreen-saves-v1");
    if (raw) {
      var saves = JSON.parse(raw), changed = false;
      Object.keys(saves).forEach(function (k) {
        try {
          var st = JSON.parse(saves[k].state);
          var before = JSON.stringify([st.owners, st.relations]);
          ensureState(st);
          if (JSON.stringify([st.owners, st.relations]) !== before) {
            saves[k].state = JSON.stringify(st); changed = true;
          }
        } catch (e) {}
      });
      if (changed) localStorage.setItem("sovereign-homescreen-saves-v1", JSON.stringify(saves));
    }
  } catch (e) {}

  /* ---------- styles ---------- */
  var css = document.createElement("style");
  css.textContent = [
    "#sv6-tools{position:fixed;left:max(.55rem,env(safe-area-inset-left));bottom:calc(5.7rem + max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)));z-index:38;display:none;flex-direction:column;gap:.4rem;align-items:flex-start}",
    "#sv6-mini{width:150px;height:86px;border:2px solid #c9a227;border-radius:12px;background:#1590d6;box-shadow:0 8px 22px rgba(0,0,0,.5);cursor:pointer}",
    ".sv6-btn{background:linear-gradient(180deg,#177a68,#0a4a42);color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;padding:.42rem .8rem;font-weight:900;font-size:12.5px;box-shadow:0 6px 16px rgba(0,0,0,.45);cursor:pointer}",
    "#sv6-search{display:none;width:min(78vw,19rem);background:linear-gradient(180deg,#fff8e2,#f3e3ba);border:2px solid #c9a227;border-radius:16px;padding:.6rem;box-shadow:0 14px 34px rgba(0,0,0,.55);color:#33270e}",
    "#sv6-search input{width:100%;box-sizing:border-box;padding:.55rem .7rem;border:1.5px solid #b08d4f;border-radius:10px;font-size:15px;background:#fffaf0;color:#33270e}",
    "#sv6-results{max-height:42dvh;overflow-y:auto;margin-top:.45rem;display:flex;flex-direction:column;gap:.3rem}",
    ".sv6-hit{display:flex;justify-content:space-between;gap:.5rem;text-align:left;background:rgba(255,255,255,.55);border:1px solid #c9a22788;border-radius:10px;padding:.45rem .6rem;font-weight:800;font-size:13.5px;color:#33270e;cursor:pointer}",
    ".sv6-hit small{font-weight:700;color:#7c5f0e}",
    ".sv6-modal{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(3,20,28,.55);padding:1rem}",
    ".sv6-card{max-height:88dvh;overflow-y:auto;width:min(94vw,30rem);background:linear-gradient(180deg,#fff8e2,#f0dcab);border:2.5px solid #c9a227;border-radius:20px;padding:1.1rem 1.15rem;color:#33270e;box-shadow:0 22px 50px rgba(0,0,0,.6)}",
    ".sv6-card h3{margin:.1rem 0 .4rem;font-size:1.35rem}",
    ".sv6-choice{display:block;width:100%;text-align:left;margin-top:.55rem;background:rgba(255,255,255,.6);border:1.5px solid #b08d4f;border-radius:13px;padding:.65rem .8rem;font-weight:800;color:#33270e;cursor:pointer;font-size:14.5px}",
    ".sv6-choice small{display:block;font-weight:700;color:#7c5f0e;margin-top:.15rem}",
    "#sv6-onboard{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(5.9rem + max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px)));z-index:60;width:min(94vw,34rem);background:linear-gradient(180deg,#fff8e2,#f0dcab);border:2.5px solid #c9a227;border-radius:18px;padding:.85rem 1rem;color:#33270e;box-shadow:0 18px 44px rgba(0,0,0,.55)}",
    "#sv6-onboard .who{font-size:10.5px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:#7c5f0e}",
    "#sv6-onboard p{margin:.3rem 0 .6rem;font-size:15px;font-weight:650;line-height:1.45}",
    ".sv6-portrait{width:52px;height:52px;border-radius:50%;border:2px solid #c9a227;flex:none;box-shadow:0 4px 12px rgba(0,0,0,.4)}",
    "@media (max-width:640px){#sv6-mini{width:118px;height:68px}}",
    "@keyframes sv6bob{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-3px) rotate(1.2deg)}}",
    ".sv6-portrait{animation:sv6bob 3.4s ease-in-out infinite;transform-origin:50% 85%}",
    "@keyframes sv6shake{0%,100%{transform:translate(0,0)}20%{transform:translate(-4px,2px)}40%{transform:translate(4px,-2px)}60%{transform:translate(-3px,-1px)}80%{transform:translate(3px,1px)}}",
    "@keyframes sv6dust{0%{opacity:.55;background-position:0 100%}100%{opacity:0;background-position:60px 40%}}",
    ".sv6-battle{animation:sv6shake .55s ease-in-out 2}",
    ".sv6-battle::after{content:'';position:absolute;inset:auto 0 0 0;height:38%;pointer-events:none;background:radial-gradient(ellipse at 20% 90%,rgba(196,158,96,.5),transparent 55%),radial-gradient(ellipse at 80% 95%,rgba(196,158,96,.45),transparent 55%);animation:sv6dust 2.6s ease-out infinite}",
    "@media (prefers-reduced-motion:reduce){.sv6-portrait,.sv6-battle,.sv6-battle::after{animation:none!important}}",
    ".sv6-tree{display:flex;flex-direction:column;align-items:center;gap:.35rem}",
    ".sv6-node{background:rgba(255,255,255,.6);border:1.5px solid #c9a227;border-radius:12px;padding:.4rem .7rem;text-align:center;font-weight:800}",
    ".sv6-kids{display:flex;gap:.45rem;flex-wrap:wrap;justify-content:center}",
    ".sv6-book{max-height:52dvh;overflow-y:auto;background:linear-gradient(180deg,#fffdf4,#f7ead0);border:1.5px solid #b08d4f;border-radius:12px;padding:.8rem;font-family:Georgia,serif;line-height:1.5}",
    ".game-panel,.pc-panel{animation:none!important;background:linear-gradient(165deg,#fff8e2,#f3e3ba 60%,#ecd9a8)!important}",
    ".panel-body,.pc-body{scroll-snap-type:none!important;transform:translateZ(0);backface-visibility:hidden;-webkit-backface-visibility:hidden;overscroll-behavior:contain}",
    ".panel-body *, .pc-body *{text-shadow:none!important}",
    ".panel-body .tile,.panel-body .p-card,.pc-body .pc-card{scroll-snap-align:none!important}",
    "div[role=status]{top:calc(env(safe-area-inset-top,0px) + 8.6rem)!important;max-width:min(92vw,34rem)!important;z-index:35!important}"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------- painted portrait (panel / select) ---------- */
  function portraitSVG(c, pack) {
    var empire = pack && pack.mode === "empire";
    var hash = 0, seed = String((c && (c.ruler || c.id)) || "ruler");
    for (var i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    var skins = ["#f1c27d", "#e0ac69", "#c68642", "#a0662c", "#8d5524", "#6b4423"];
    var culture = (c && c.culture) || "modern";
    var skin = skins[(culture === "african" ? 4 : culture === "european" ? hash % 2 : 1 + hash % 3) % 6];
    var robe = (c && c.color) || "#1c2f4a", id = (c && c.id) || "";
    var head = "";
    if (["ottoman", "eastern", "mamluks"].indexOf(culture) >= 0 || id === "mali" || id === "songhai")
      head = '<path d="M29 40 Q27 16 50 13 Q73 16 71 40 Q62 31 50 32.5 Q38 31 29 40Z" fill="#f5eedd"/>' +
        '<path d="M31 34 Q44 25 69 33" stroke="rgba(140,110,60,.5)" stroke-width="2" fill="none"/>' +
        '<circle cx="50" cy="24" r="4.6" fill="#c9a227"/><circle cx="50" cy="24" r="2" fill="#0e7a5f"/>';
    else if (id === "papal")
      head = '<path d="M37 38 Q38 14 50 11 Q62 14 63 38 Q50 32 37 38Z" fill="#f5eedd" stroke="#c9a227" stroke-width="1.4"/>' +
        '<path d="M38.5 30 Q50 25 61.5 30 M40 21.5 Q50 17.5 60 21.5" stroke="#c9a227" stroke-width="2.4" fill="none"/>';
    else if (id === "byzantium" || id === "ethiopia")
      head = '<path d="M33 37 Q35 20 50 19 Q65 20 67 37 Q50 30 33 37Z" fill="#e3b93c"/>' +
        '<path d="M50 19 L50 11 M45.5 15 L54.5 15" stroke="#f6dc8a" stroke-width="2.2" stroke-linecap="round"/>';
    else if (culture === "european")
      head = '<path d="M32 36 L35 17 L45 28 L50 13 L55 28 L65 17 L68 36 Q50 29 32 36Z" fill="#e3b93c"/>' +
        '<circle cx="50" cy="30" r="2.6" fill="#8a1f2d"/>';
    else if (id === "kongo")
      head = '<path d="M34 38 Q36 22 50 21 Q64 22 66 38 Q50 31 34 38Z" fill="#7a3b2e" stroke="#c9a227" stroke-width="1.4"/>';
    else if (empire)
      head = '<path d="M33.5 41 Q35 25 50 24.5 Q65 25 66.5 41 Q58 32 50 32.5 Q42 32 33.5 41Z" fill="#1a120b"/>';
    else
      head = '<path d="M33.5 41 Q34 23 50 22.5 Q66 23 66.5 41 Q59 30.5 50 31.5 Q41 30.5 33.5 41Z" fill="#2a1c10"/>';
    var beard = empire && id !== "papal" && hash % 4 !== 0
      ? '<path d="M36 52 Q38 72 50 74 Q62 72 64 52 Q58 63 50 63 Q42 63 36 52Z" fill="#241a10"/>' : "";
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
      '<defs><radialGradient id="g" cx="50%" cy="34%" r="78%">' +
      '<stop offset="0%" stop-color="' + (empire ? "#6b4d1c" : "#1d6b5e") + '"/>' +
      '<stop offset="100%" stop-color="#140d04"/></radialGradient></defs>' +
      '<circle cx="50" cy="50" r="49" fill="url(#g)"/>' +
      '<path d="M22 100 L22 44 Q22 18 50 14 Q78 18 78 44 L78 100 Z" fill="rgba(246,220,138,.10)"/>' +
      '<path d="M14 100 Q18 74 50 71 Q82 74 86 100 Z" fill="' + robe + '"/>' +
      (empire ? '<path d="M38 72 L50 92 L62 72 L56 70 L44 70 Z" fill="#c9a227"/>'
              : '<path d="M42 71 L50 84 L58 71 L54 69.5 L46 69.5 Z" fill="#f5eedd"/>' +
                '<path d="M47.6 76 L52.4 76 L51.4 94 L50 97 L48.6 94 Z" fill="#8a1f2d"/>') +
      '<path d="M44 62 L56 62 L55 72 Q50 75 45 72 Z" fill="' + skin + '"/>' +
      '<ellipse cx="50" cy="46" rx="16.5" ry="19.5" fill="' + skin + '"/>' + beard +
      '<ellipse cx="43" cy="46" rx="2.1" ry="2.5" fill="#fff"/><ellipse cx="57" cy="46" rx="2.1" ry="2.5" fill="#fff"/>' +
      '<circle cx="43" cy="46.3" r="1.25" fill="#1a120b"/><circle cx="57" cy="46.3" r="1.25" fill="#1a120b"/>' +
      '<path d="M39.5 42.5 Q43 40.6 46.5 42.2 M53.5 42.2 Q57 40.6 60.5 42.5" stroke="#241a10" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      (beard ? "" : '<path d="M44.5 59.5 Q50 62.4 55.5 59.5" stroke="rgba(120,60,45,.8)" stroke-width="1.7" fill="none" stroke-linecap="round"/>') +
      head + "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ---------- minimap + realm search ---------- */
  var tools = document.createElement("div");
  tools.id = "sv6-tools";
  tools.innerHTML =
    '<div id="sv6-search"><input id="sv6-q" type="search" placeholder="Search realms…" aria-label="Search realms">' +
    '<div id="sv6-results"></div></div>' +
    '<canvas id="sv6-mini" width="300" height="172" aria-label="Minimap — tap to travel"></canvas>' +
    '<button class="sv6-btn" id="sv6-search-btn" type="button">🔍 Realms</button>' +
    '<div style="display:flex;gap:.35rem;flex-wrap:wrap;max-width:11rem">' +
    '<button class="sv6-btn" id="sv6-chronicle-btn" type="button">📜 Chronicle</button>' +
    '<button class="sv6-btn" id="sv6-dynasty-btn" type="button">👑 Dynasty</button>' +
    '<button class="sv6-btn" id="sv6-rivals-btn" type="button">🕵 Rivals</button></div>';
  document.body.appendChild(tools);
  var mini = tools.querySelector("#sv6-mini");
  var landPath = null;
  function buildLand() {
    if (landPath || !window.Rt) return;
    try {
      var W = 300, H = 172, path = new Path2D();
      window.Rt().forEach(function (gc) {
        if (gc.centroid[1] < -58) return;
        gc.polys.forEach(function (poly) {
          var pts = poly.outer, step = Math.max(1, Math.floor(pts.length / 70));
          for (var i = 0; i < pts.length; i += step) {
            var x = (pts[i][0] + 180) / 360 * W, y = (90 - pts[i][1]) / 180 * H;
            if (i === 0) path.moveTo(x, y); else path.lineTo(x, y);
          }
          path.closePath();
        });
      });
      landPath = path;
    } catch (e) {}
  }
  function drawMini() {
    buildLand();
    var d = mini.getContext("2d"); if (!d) return;
    d.fillStyle = "#1590d6"; d.fillRect(0, 0, 300, 172);
    if (landPath) {
      d.fillStyle = "#d9e6b4"; d.fill(landPath, "evenodd");
      d.strokeStyle = "rgba(90,70,30,.55)"; d.lineWidth = 1; d.stroke(landPath);
    }
    var g = game();
    if (g) {
      var cap = capital(g.packId, g.countryId);
      var cx = (cap[1] + 180) / 360 * 300, cy = (90 - cap[2]) / 180 * 172;
      d.fillStyle = "#f6dc8a"; d.strokeStyle = "#7c5f0e"; d.lineWidth = 2;
      d.beginPath(); d.arc(cx, cy, 6, 0, 7); d.fill(); d.stroke();
    }
    var api = window.__SV_MAP_API__;
    if (api && api.camera) {
      var cam = api.camera();
      var vw = Math.min(300, cam.w / cam.z / 360 * 300), vh = Math.min(172, cam.h / cam.z / 180 * 172);
      var vx = (cam.lon + 180) / 360 * 300 - vw / 2, vy = (90 - cam.lat) / 180 * 172 - vh / 2;
      d.strokeStyle = "#fff3c4"; d.lineWidth = 2.4;
      d.strokeRect(Math.max(1, vx), Math.max(1, vy), Math.min(vw, 298), Math.min(vh, 170));
    }
  }
  mini.addEventListener("click", function (e) {
    var r = mini.getBoundingClientRect();
    var lon = (e.clientX - r.left) / r.width * 360 - 180;
    var lat = 90 - (e.clientY - r.top) / r.height * 180;
    var api = window.__SV_MAP_API__;
    if (api && api.focus) api.focus(lon, lat);
  });
  var searchBox = tools.querySelector("#sv6-search");
  var qInput = tools.querySelector("#sv6-q");
  var results = tools.querySelector("#sv6-results");
  function currentPack() {
    var g = game();
    return (g && packs[g.packId]) || packs.modern;
  }
  function renderResults() {
    var pack = currentPack(); if (!pack) return;
    var q = qInput.value.trim().toLowerCase();
    var g = game();
    var list = pack.countries.filter(function (c) {
      return !q || c.name.toLowerCase().indexOf(q) >= 0 ||
        (c.ruler && c.ruler.toLowerCase().indexOf(q) >= 0) ||
        capital(pack.id, c.id)[0].toLowerCase().indexOf(q) >= 0;
    }).slice(0, 40);
    results.innerHTML = list.map(function (c) {
      var dead = g && !c.regions.some(function (r) { return g.owners && g.owners[r.id] === c.id; });
      var label = pack.mode === "empire" && c.ruler ? c.title + " " + c.ruler : c.name;
      return '<button type="button" class="sv6-hit" data-id="' + c.id + '"><span>' +
        esc(label) + (dead ? " †" : "") + "</span><small>" + esc(capital(pack.id, c.id)[0]) +
        "</small></button>";
    }).join("") || '<p style="margin:.3rem;font-weight:700">No realm by that name.</p>';
    results.querySelectorAll(".sv6-hit").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pack2 = currentPack(), cap = capital(pack2.id, btn.dataset.id);
        var api = window.__SV_MAP_API__;
        searchBox.style.display = "none";
        if (api && api.focus) {
          var cam = api.camera ? api.camera() : { z: 4 };
          api.focus(cap[1], cap[2], Math.max(cam.z, 6.5));
          setTimeout(function () { if (api.tapCentre) api.tapCentre(); }, 700);
        }
      });
    });
  }
  tools.querySelector("#sv6-search-btn").addEventListener("click", function () {
    var open = searchBox.style.display === "block";
    searchBox.style.display = open ? "none" : "block";
    if (!open) { renderResults(); setTimeout(function () { qInput.focus(); }, 60); }
  });
  qInput.addEventListener("input", renderResults);

  /* ---------- onboarding advisor walkthrough ---------- */
  var onboardShown = false;
  function maybeOnboard() {
    if (onboardShown) return;
    var g = game(); if (!g || g.day > 3) return;
    try { if (localStorage.getItem("sovereign-onboard-v1")) return; } catch (e) {}
    if (!document.querySelector(".hud-bar") || document.querySelector(".game-panel")) return;
    onboardShown = true;
    var pack = packs[g.packId], empire = pack.mode === "empire";
    var me = pack.countries.find(function (c) { return c.id === g.countryId; }) || {};
    var advisor = empire && window.__SV_T ? window.__SV_T(g.countryId).advisor : "Chief of Staff";
    var steps = empire ? [
      "Welcome to your court, " + (window.__SV_T ? window.__SV_T(g.countryId).address : "Sovereign") +
        ". Time is paused. Drag the map to look over " + me.name + ", pinch to zoom, tap any land to inspect its ruler.",
      "The dock below holds your realm: court, treasury, army, diplomacy and research. Tap a neighbour's land, then open Diplomacy to send envoys — gifts now cost real gold, scaled to both courts.",
      "War is declared from the War Council. Muster costs are charged when you march, sieges drain the treasury daily, and every province you take must be integrated before it pays full tax.",
      "Your treasury is not a bottomless chest: court, embassies, garrisons and idle hoards all cost upkeep. Spend on foundries, roads and granaries before you spend on glory.",
      "When you are ready, tap ▶ to let the days flow. Watch the briefing each morning — and may your reign be long."
    ] : [
      "Welcome to office, President. Time is paused. Drag the map across " + me.name +
        " and its neighbours, pinch to zoom, tap any country to inspect it. The minimap (bottom-left) and 🔍 Realms search will take you anywhere among 180 nations.",
      "The dock below is your government: budget, ministries, diplomacy, military and research. Taxes fund everything; approval decides whether you survive the next election in four years.",
      "Diplomacy costs real money now — envoys and aid scale with both economies. Trade deals and embassies pay you back; wars drain the treasury every single day.",
      "Big countries are split into provinces: take them piece by piece, then integrate each before it pays full tax. Idle cash, embassies and garrisons all carry upkeep.",
      "When you are ready, tap ▶ to let time flow. Read the morning briefing, keep approval above water, and win your election."
    ];
    var idx = 0;
    var card = document.createElement("div");
    card.id = "sv6-onboard";
    document.body.appendChild(card);
    var b = bridge(); if (b && b.setSpeed) b.setSpeed(0);
    function render() {
      card.innerHTML = '<div class="who">' + esc(advisor) + " · " + (idx + 1) + " / " + steps.length +
        "</div><p>" + esc(steps[idx]) + '</p><div style="display:flex;gap:.5rem">' +
        '<button class="sv6-btn" id="sv6-ob-next" type="button">' +
        (idx === steps.length - 1 ? "Begin the reign ▶" : "Next →") + "</button>" +
        '<button class="sv6-btn" id="sv6-ob-skip" type="button" style="background:linear-gradient(180deg,#8a6d2f,#5e4a12)">Skip</button></div>';
      card.querySelector("#sv6-ob-next").addEventListener("click", function () {
        idx++; if (idx >= steps.length) finish(); else render();
      });
      card.querySelector("#sv6-ob-skip").addEventListener("click", finish);
    }
    function finish() {
      try { localStorage.setItem("sovereign-onboard-v1", "1"); } catch (e) {}
      card.remove();
      var bb = bridge(); if (bb && bb.toast) bb.toast("Tap ▶ when you are ready — time is yours.");
    }
    render();
  }

  /* ---------- elections (Modern) & succession (Empire) ---------- */
  var modalOpen = false;
  function showModal(title, body, choices) {
    if (modalOpen) return; modalOpen = true;
    var b = bridge(); if (b && b.setSpeed) b.setSpeed(0);
    var wrap = document.createElement("div");
    wrap.className = "sv6-modal";
    wrap.innerHTML = '<div class="sv6-card"><h3>' + esc(title) + "</h3><p style=\"font-weight:650;line-height:1.45\">" +
      esc(body) + "</p>" + choices.map(function (ch, i) {
        return '<button type="button" class="sv6-choice" data-i="' + i + '">' + esc(ch.label) +
          (ch.sub ? "<small>" + esc(ch.sub) + "</small>" : "") + "</button>";
      }).join("") + "</div>";
    document.body.appendChild(wrap);
    wrap.querySelectorAll(".sv6-choice").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var ch = choices[Number(btn.dataset.i)];
        wrap.remove(); modalOpen = false;
        if (ch.run) ch.run();
      });
    });
  }
  var HEIRS = {
    ottoman: ["Bayezid", "Selim", "Murad", "Mustafa", "Ahmed"],
    european: ["Charles", "Henry", "Louis", "Edward", "Ferdinand"],
    eastern: ["Ismail", "Abbas", "Husayn", "Ibrahim", "Tahmasp"],
    african: ["Musa", "Sulayman", "Dawit", "Afonso", "Maghan"]
  };
  function applyFx(fn, toastMsg) {
    var b = bridge(); if (!b || !b.apply) return;
    b.apply(function (g) { ensureState(g); fn(g); });
    if (toastMsg && b.toast) b.toast(toastMsg);
  }
  function politicsTick() {
    var g = game(); if (!g || modalOpen || g.over) return;
    var pack = packs[g.packId]; if (!pack) return;
    if (!g.sv6) {
      if (window.__sv6Init === g.packId + g.countryId + g.day) return;
      window.__sv6Init = g.packId + g.countryId + g.day;
      applyFx(function (st) {
        st.sv6 = { term: Math.floor(st.day / 1460),
          nextSuccession: st.day + 3600 + Math.floor(Math.random() * 2600) };
      });
      return;
    }
    if (pack.mode === "modern") {
      var term = Math.floor(g.day / 1460);
      if (g.day > 0 && term > (g.sv6.term || 0)) {
        var approval = Math.round(g.approval);
        showModal("🗳 Election Day",
          "Four years have passed. Approval stands at " + approval +
          "%. The nation votes tonight — how do you close the campaign?",
          [
            { label: "Nationwide campaign tour", sub: "Costs treasury · approval +6, stability +2",
              run: function () { applyFx(function (st) {
                st.sv6.term = term; st.treasury -= Math.max(1, st.treasury * 0.06);
                st.approval = Math.min(100, st.approval + 6); st.stability = Math.min(100, st.stability + 2);
                st.news.unshift("Election won: the President secures another term after a nationwide tour");
              }, "Re-elected. Another term begins."); } },
            { label: "Promise sweeping reform", sub: "Approval +9 now · stability −4, expectations rise",
              run: function () { applyFx(function (st) {
                st.sv6.term = term; st.approval = Math.min(100, st.approval + 9);
                st.stability = Math.max(0, st.stability - 4);
                st.news.unshift("Election won on a reform promise — the nation expects delivery");
              }, "Re-elected on reform. Deliver, President."); } },
            { label: "Let the record speak", sub: approval >= 50 ? "Approval is healthy — a calm victory" : "Approval is weak — a gamble",
              run: function () { applyFx(function (st) {
                st.sv6.term = term;
                if (st.approval >= 50) { st.stability = Math.min(100, st.stability + 4);
                  st.news.unshift("Election won comfortably on the government's record"); }
                else { st.approval = Math.max(0, st.approval - 6); st.stability = Math.max(0, st.stability - 6);
                  st.news.unshift("A bruising election: the President survives, weakened"); }
              }, approval >= 50 ? "Re-elected comfortably." : "You survived — barely."); } }
          ]);
      }
    } else if (g.day >= (g.sv6.nextSuccession || Infinity)) {
      var me = pack.countries.find(function (c) { return c.id === g.countryId; }) || {};
      var names = HEIRS[me.culture] || HEIRS.european;
      var heir = names[Math.floor(Math.random() * names.length)];
      var old = g.rulerName || me.ruler || "The sovereign";
      showModal("👑 Succession",
        old + " has died. The court holds its breath as " + heir +
        " stands before the throne of " + me.name + ". How is the succession settled?",
        [
          { label: "Crown " + heir + " at once", sub: "Legitimacy −4 · stability +3, court united",
            run: function () { applyFx(function (st) {
              st.sv6.nextSuccession = st.day + 3600 + Math.floor(Math.random() * 2600);
              st.rulerName = heir; st.approval = Math.max(0, st.approval - 4);
              st.stability = Math.min(100, st.stability + 3);
              st.news.unshift(heir + " is crowned " + (me.title || "sovereign") + " of " + me.name);
            }, heir + " now rules " + me.name + "."); } },
          { label: "Grand coronation & gifts", sub: "Costs treasury · legitimacy +5",
            run: function () { applyFx(function (st) {
              st.sv6.nextSuccession = st.day + 3600 + Math.floor(Math.random() * 2600);
              st.rulerName = heir; st.treasury -= Math.max(0.5, st.treasury * 0.08);
              st.approval = Math.min(100, st.approval + 5);
              st.news.unshift("A magnificent coronation: " + heir + " takes the throne of " + me.name);
            }, "A coronation for the ages."); } },
          { label: "Regency council rules first", sub: "Stability −5 · treasury saved, rivals watch",
            run: function () { applyFx(function (st) {
              st.sv6.nextSuccession = st.day + 2400 + Math.floor(Math.random() * 1800);
              st.rulerName = heir + " (regency)"; st.stability = Math.max(0, st.stability - 5);
              Object.keys(st.relations).forEach(function (k) {
                if (k !== st.countryId) st.relations[k] = Math.max(-100, (st.relations[k] || 0) - 4);
              });
              st.news.unshift("A regency council governs " + me.name + " in " + heir + "'s name");
            }, "The regency holds — for now."); } }
        ]);
    }
  }

  /* ---------- portraits in panels + select detail ---------- */
  function enhancePortraits() {
    var g = game(), pack = currentPack(); if (!pack) return;
    var head = document.querySelector(".game-panel .panel-head");
    if (head && !head.querySelector(".sv6-portrait")) {
      var title = head.textContent || "";
      var c = pack.countries.find(function (x) {
        return title.indexOf(x.name) >= 0 || (x.ruler && title.indexOf(x.ruler) >= 0);
      }) || (g ? pack.countries.find(function (x) { return x.id === g.countryId; }) : null);
      if (c && /State of the Realm|Diplomacy|War|Court|Council|Briefing/.test(title) || c && title.indexOf(c.name) >= 0) {
        var img = document.createElement("img");
        img.className = "sv6-portrait"; img.alt = "";
        img.src = portraitSVG(c, pack);
        head.insertBefore(img, head.firstChild);
      }
    }
    var detail = document.querySelector('section[aria-label$="statistics"]');
    if (detail && !detail.querySelector(".sv6-portrait") && pack.mode === "modern") {
      var nameEl = detail.querySelector("p");
      var c2 = nameEl && pack.countries.find(function (x) { return x.name === nameEl.textContent.trim(); });
      if (c2) {
        var row = detail.querySelector(".flex.items-center");
        if (row) {
          var img2 = document.createElement("img");
          img2.className = "sv6-portrait"; img2.alt = "";
          img2.src = portraitSVG(c2, pack);
          row.insertBefore(img2, row.children[1] || null);
        }
      }
    }
  }

  /* ---------- drawn resource icons (no emoji) + diplomacy portraits ---------- */
  var RES_ICON = {
    "Grain": '<path d="M12 21 V8 M12 8 C9 6 8 3 8 1 C11 2 12 5 12 8 C12 5 13 2 16 1 C16 3 15 6 12 8 M12 13 C9 11 8 8 8 6 C11 7 12 10 12 13 C12 10 13 7 16 6 C16 8 15 11 12 13" stroke="#b8860b" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    "Cereal & Grain": '<path d="M12 21 V8 M12 8 C9 6 8 3 8 1 C11 2 12 5 12 8 C12 5 13 2 16 1 C16 3 15 6 12 8 M12 13 C9 11 8 8 8 6 C11 7 12 10 12 13 C12 10 13 7 16 6 C16 8 15 11 12 13" stroke="#b8860b" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    "Bread": '<ellipse cx="12" cy="14" rx="9" ry="6" fill="#c98a4b"/><path d="M7 11 l3 2 M11 10 l3 2 M15 11 l3 2" stroke="#8a5a2b" stroke-width="1.6" stroke-linecap="round"/>',
    "Timber": '<circle cx="8" cy="15" r="5" fill="#c8a165"/><circle cx="8" cy="15" r="2.4" fill="none" stroke="#8a5a2b" stroke-width="1.4"/><path d="M11 12 L21 5 L23 9 L13 17Z" fill="#a87c50"/>',
    "Wood": '<circle cx="8" cy="15" r="5" fill="#c8a165"/><circle cx="8" cy="15" r="2.4" fill="none" stroke="#8a5a2b" stroke-width="1.4"/><path d="M11 12 L21 5 L23 9 L13 17Z" fill="#a87c50"/>',
    "Stone": '<path d="M4 18 L7 8 L14 5 L20 10 L19 18Z" fill="#9a8d7a"/><path d="M7 8 L12 13 L19 18 M12 13 L14 5" stroke="#6b5f4c" stroke-width="1.4" fill="none"/>',
    "Concrete": '<rect x="4" y="7" width="16" height="5" fill="#b8b2a4"/><rect x="4" y="13" width="7" height="5" fill="#a39c8c"/><rect x="12" y="13" width="8" height="5" fill="#c4bda9"/>',
    "Iron": '<path d="M5 15 L9 9 H15 L19 15 L16 18 H8Z" fill="#7d8791"/><path d="M9 9 L12 15 L15 9" stroke="#e8eef2" stroke-width="1.4" fill="none"/>',
    "Iron & Steel": '<path d="M5 15 L9 9 H15 L19 15 L16 18 H8Z" fill="#7d8791"/><path d="M9 9 L12 15 L15 9" stroke="#e8eef2" stroke-width="1.4" fill="none"/>',
    "Silk": '<rect x="7" y="4" width="10" height="16" rx="3" fill="#b03a5e"/><path d="M7 9 Q12 6 17 9 M7 14 Q12 11 17 14" stroke="#f2b8cc" stroke-width="1.6" fill="none"/>',
    "Spice": '<path d="M8 9 Q12 5 16 9 L18 20 H6Z" fill="#a85a2c"/><ellipse cx="12" cy="9" rx="4.4" ry="2" fill="#d98a3c"/><circle cx="10" cy="14" r="1.2" fill="#7c3f16"/><circle cx="14" cy="16" r="1.2" fill="#7c3f16"/>',
    "Silver": '<circle cx="12" cy="12" r="8.5" fill="#d7dde2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#8a949c" stroke-width="1.6"/><path d="M9 15 Q12 8 15 15" stroke="#8a949c" stroke-width="1.6" fill="none"/>',
    "Horses": '<path d="M6 20 L8 12 L5 7 L10 4 L13 8 L19 10 L21 20 L17 20 L16 14 L11 14 L10 20Z" fill="#7a4a26"/><circle cx="9" cy="7" r="1" fill="#1a120b"/>',
    "Gunpowder": '<rect x="6" y="7" width="12" height="13" rx="2" fill="#5d4a36"/><path d="M6 11 H18 M6 16 H18" stroke="#c9a227" stroke-width="1.8"/><path d="M12 7 Q13 3 16 3" stroke="#333" stroke-width="1.6" fill="none"/>',
    "Oil": '<rect x="6" y="5" width="12" height="15" rx="2" fill="#2e3a44"/><path d="M6 10 H18 M6 15 H18" stroke="#5d84a6" stroke-width="1.8"/><path d="M12 8 C14 11 14 13 12 14 C10 13 10 11 12 8Z" fill="#f2c14e"/>',
    "Rare Earth": '<path d="M7 5 H17 L21 10 L12 20 L3 10Z" fill="#3aa6a0"/><path d="M3 10 H21 M7 5 L12 20 L17 5" stroke="#dff6f2" stroke-width="1.3" fill="none"/>',
    "Rubber": '<circle cx="12" cy="12" r="8.5" fill="#2b2b2e"/><circle cx="12" cy="12" r="4" fill="#e8dcc0"/><circle cx="12" cy="12" r="1.6" fill="#8a949c"/>',
    "Uranium": '<circle cx="12" cy="12" r="2" fill="#3f7a2e"/><path d="M12 4 A8 8 0 0 1 19 16 L12 12Z M12 4 A8 8 0 0 0 5 16 L12 12Z M5 17 A8 8 0 0 0 19 17 L12 12Z" fill="#69a84f"/>',
    "Equipment": '<circle cx="12" cy="12" r="3.2" fill="#7d8791"/><path d="M12 3 v4 M12 17 v4 M3 12 h4 M17 12 h4 M6 6 l3 3 M15 15 l3 3 M18 6 l-3 3 M9 15 l-3 3" stroke="#7d8791" stroke-width="2.6" stroke-linecap="round"/>',
    "Water": '<path d="M12 3 C15 8 18 11 18 15 A6 6 0 1 1 6 15 C6 11 9 8 12 3Z" fill="#2a8ac4"/><path d="M9 15 a3 3 0 0 0 3 3" stroke="#dff2ff" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    "Salt": '<path d="M5 19 L9 9 Q12 6 15 9 L19 19Z" fill="#f4f1e6"/><circle cx="10" cy="14" r="1" fill="#c9c2ae"/><circle cx="14" cy="16" r="1" fill="#c9c2ae"/>',
    "Fruit & Vegetables": '<circle cx="12" cy="14" r="6.5" fill="#b03a2e"/><path d="M12 8 Q13 4 17 4 Q16 8 12 8Z" fill="#2e7d4f"/><path d="M12 8 V6" stroke="#5d4020" stroke-width="1.8"/>',
    "Sweets & Fast Food": '<circle cx="12" cy="12" r="5.5" fill="#d96a8a"/><path d="M7 9 L3 6 L4 12 L3 18 L7 15 M17 9 L21 6 L20 12 L21 18 L17 15" fill="#f2b8cc"/>'
  };
  function resIconSVG(name, size) {
    var inner = RES_ICON[name]; if (!inner) return null;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-4px;flex:none">' + inner + "</svg>";
  }
  function enhanceResources() {
    var panel = document.querySelector(".game-panel"); if (!panel) return;
    panel.querySelectorAll("p.truncate, button[role='option'] span, .tile-glyph").forEach(function (el) {
      if (el.dataset.sv6icon) return;
      var text = el.textContent || "";
      var name = Object.keys(RES_ICON).find(function (n) { return text.indexOf(n) >= 0; });
      if (!name) return;
      el.dataset.sv6icon = "1";
      var svg = resIconSVG(name, el.classList.contains("tile-glyph") ? 44 : 19);
      if (!svg) return;
      if (el.classList.contains("tile-glyph") || el.tagName === "SPAN" && text.trim().length <= 3) {
        el.innerHTML = svg;
      } else {
        el.innerHTML = svg + " " + esc(name);
      }
    });
    /* diplomacy rows: painted portrait per ruler */
    var pack = currentPack(); if (!pack || pack.mode !== "empire") return;
    panel.querySelectorAll("button.p-card").forEach(function (row) {
      if (row.querySelector("img, svg")) return; /* one avatar per row — bundle portrait wins */
      var text = row.textContent || "";
      var c = pack.countries.find(function (x) { return x.ruler && text.indexOf(x.ruler) >= 0; });
      if (!c) return;
      var img = document.createElement("img");
      img.className = "sv6-portrait"; img.alt = "";
      img.style.width = "44px"; img.style.height = "44px";
      img.src = portraitSVG(c, pack);
      row.insertBefore(img, row.firstChild);
    });
  }

  /* ---------- living overlay: seasons, weather, war front, occupation ---------- */
  var overlay = document.createElement("canvas");
  overlay.id = "sv6-overlay";
  overlay.style.cssText = "position:fixed;inset:0;z-index:30;pointer-events:none";
  document.body.appendChild(overlay);
  function hashN(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }
  function regionCentre(pack, rid) {
    try {
      if (window.hl) {
        var polys = window.SVFrontiers.geometry(pack,rid);
        if (polys && polys.length) {
          var pts = (polys[0].outer || polys[0]), sx = 0, sy = 0, n = 0;
          for (var i = 0; i < pts.length; i += Math.max(1, Math.floor(pts.length / 60))) { sx += pts[i][0]; sy += pts[i][1]; n++; }
          if (n) return [sx / n, sy / n];
        }
      }
    } catch (e) {}
    var owner = pack.countries.find(function (c) { return c.regions.some(function (r) { return r.id === rid; }); });
    return owner ? capital(pack.id, owner.id).slice(1) : null;
  }
  function drawOverlay() { /* v18 one-canvas: overlay off */ return;
    var hud = document.querySelector(".hud-bar");
    var api = window.__SV_MAP_API__;
    if (!hud || !api || !api.camera || document.querySelector(".game-panel,.pc-overlay")) {
      overlay.style.display = "none"; return;
    }
    var cam = api.camera(), g = game(), pack = currentPack();
    var W = window.innerWidth, H = window.innerHeight;
    if (overlay.width !== W || overlay.height !== H) { overlay.width = W; overlay.height = H; }
    overlay.style.display = "block";
    var d = overlay.getContext("2d"); if (!d) return;
    d.clearRect(0, 0, W, H);
    var px = function (lon) { return W / 2 + (lon - cam.lon) * cam.z; };
    var py = function (lat) { return H / 2 - (lat - cam.lat) * cam.z; };
    var day = g ? (g.day || 0) : 0;
    var month = Math.floor((day % 365) / 30.4);
    /* seasons palette (bright daylight always) */
    var tints = ["rgba(170,205,255,.10)","rgba(170,205,255,.08)","rgba(140,220,150,.07)","rgba(140,220,150,.06)",
      "rgba(255,225,140,.06)","rgba(255,215,110,.08)","rgba(255,205,90,.08)","rgba(255,190,90,.07)",
      "rgba(240,160,70,.09)","rgba(225,130,60,.10)","rgba(200,150,110,.08)","rgba(170,200,245,.09)"];
    d.fillStyle = tints[month] || tints[0]; d.fillRect(0, 0, W, H);
    var t = Date.now() / 1000;
    /* wispy cirrus streaks — soft, subtle, never white oval blobs */
    for (var i = 0; i < 6; i++) {
      var cx = ((i * 263 + t * (5 + i * 1.3)) % (W + 420)) - 210;
      var cy = 56 + (i * 97) % Math.max(120, H - 230);
      var rw = 120 + (i % 3) * 55;
      for (var s3 = 0; s3 < 4; s3++) {
        var sx = cx + (s3 - 1.5) * rw * 0.34, sy = cy + Math.sin(i * 2 + s3) * 7;
        var gr = d.createRadialGradient(sx, sy, 1, sx, sy, rw * 0.42);
        gr.addColorStop(0, "rgba(255,255,255,0.10)");
        gr.addColorStop(0.6, "rgba(255,255,255,0.045)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        d.fillStyle = gr;
        d.beginPath(); d.ellipse(sx, sy, rw * 0.42, rw * 0.075, -0.06, 0, 7); d.fill();
      }
    }
    /* regional weather cells (deterministic per fortnight) */
    var cellSeed = Math.floor(day / 14);
    for (var c = 0; c < 3; c++) {
      var h = hashN("wx" + cellSeed + ":" + c);
      var wlon = -150 + (h % 300), wlat = -38 + ((h >> 8) % 95);
      var wx = px(wlon), wy = py(wlat);
      if (wx < -160 || wx > W + 160 || wy < -160 || wy > H + 160) continue;
      var snow = wlat > 44 || (month >= 11 || month <= 1) && wlat > 34;
      d.save();
      d.beginPath(); d.arc(wx, wy, 105, 0, 7); d.clip();
      if (snow) {
        d.fillStyle = "rgba(255,255,255,0.85)";
        for (var f = 0; f < 46; f++) {
          var fx = wx - 100 + ((f * 47 + t * 22) % 200);
          var fy = wy - 100 + ((f * 31 + t * 34) % 200);
          d.beginPath(); d.arc(fx, fy, 1.8, 0, 7); d.fill();
        }
      } else {
        d.strokeStyle = "rgba(190,225,255,0.75)"; d.lineWidth = 1.6; d.lineCap = "round";
        for (var r2 = 0; r2 < 42; r2++) {
          var rx = wx - 100 + ((r2 * 53 + t * 130) % 200);
          var ry = wy - 100 + ((r2 * 37 + t * 260) % 200);
          d.beginPath(); d.moveTo(rx, ry); d.lineTo(rx - 4, ry + 13); d.stroke();
        }
      }
      d.restore();
    }
    if (!g || !pack) return;
    /* occupied land hatching */
    (g.occupied || []).forEach(function (rid) {
      var ctr = regionCentre(pack, rid); if (!ctr) return;
      var ox = px(ctr[0]), oy = py(ctr[1]);
      if (ox < -80 || ox > W + 80 || oy < -80 || oy > H + 80) return;
      var rad = Math.max(16, cam.z * 2.6);
      d.save();
      d.beginPath(); d.arc(ox, oy, rad, 0, 7); d.clip();
      d.strokeStyle = "rgba(160,40,30,0.55)"; d.lineWidth = 2.4;
      for (var hx = -rad * 2; hx < rad * 2; hx += 11) {
        d.beginPath(); d.moveTo(ox + hx, oy + rad); d.lineTo(ox + hx + rad, oy - rad); d.stroke();
      }
      d.restore();
      d.strokeStyle = "rgba(160,40,30,0.8)"; d.lineWidth = 1.6;
      d.beginPath(); d.arc(ox, oy, rad, 0, 7); d.stroke();
    });
    /* animated war front lines */
    var meCap = capital(pack.id, g.countryId);
    (g.wars || []).forEach(function (w) {
      var tid = w.targetId || w.target; if (!tid) return;
      var tc = capital(pack.id, tid); if (!tc) return;
      var x1 = px(meCap[1]), y1 = py(meCap[2]), x2 = px(tc[1]), y2 = py(tc[2]);
      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.min(90, Math.hypot(x2 - x1, y2 - y1) * 0.18);
      d.strokeStyle = "rgba(255,240,200,0.85)"; d.lineWidth = 5; d.lineCap = "round";
      d.setLineDash([10, 9]); d.lineDashOffset = -t * 46;
      d.beginPath(); d.moveTo(x1, y1); d.quadraticCurveTo(mx, my, x2, y2); d.stroke();
      d.strokeStyle = "rgba(190,40,30,0.92)"; d.lineWidth = 2.8;
      d.beginPath(); d.moveTo(x1, y1); d.quadraticCurveTo(mx, my, x2, y2); d.stroke();
      d.setLineDash([]);
      var pr = Math.max(0.08, Math.min(0.95, (w.progress || 30) / 100));
      var fx2 = (1 - pr) * (1 - pr) * x1 + 2 * (1 - pr) * pr * mx + pr * pr * x2;
      var fy2 = (1 - pr) * (1 - pr) * y1 + 2 * (1 - pr) * pr * my + pr * pr * y2;
      var pulse = 9 + Math.sin(t * 5) * 2;
      d.fillStyle = "rgba(190,40,30,0.92)";
      d.beginPath(); d.arc(fx2, fy2, pulse, 0, 7); d.fill();
      d.strokeStyle = "#ffe9a3"; d.lineWidth = 2; d.stroke();
      d.fillStyle = "#fff"; d.font = "900 11px Georgia,serif"; d.textAlign = "center"; d.textBaseline = "middle";
      d.fillText("⚔", fx2, fy2 + 0.5);
    });
  }
  setInterval(function () {
    if (!document.hidden) { try { drawOverlay(); } catch (e) {} }
    /* battle cinematic: shake + dust when a battle/deployment opens */
    var pc = document.querySelector(".pc-overlay .pc-panel, .pc-panel");
    if (pc && !pc.classList.contains("sv6-battle") && /battle|deployment|siege|assault/i.test(pc.textContent || "")) {
      pc.classList.add("sv6-battle");
    }
  }, 120);

  /* ---------- dynasty, chronicle, rivals/spies ---------- */
  function sv6Modal(html) {
    var old = document.querySelector(".sv6-modal"); if (old) old.remove();
    var m = document.createElement("div"); m.className = "sv6-modal";
    m.innerHTML = '<div class="sv6-card" role="dialog">' + html +
      '<button class="sv6-btn" data-close type="button" style="margin-top:.8rem">Close</button></div>';
    m.addEventListener("click", function (e) {
      if (e.target === m || e.target.hasAttribute("data-close")) m.remove();
    });
    document.body.appendChild(m);
    return m;
  }
  var HEIR_NAMES = {
    ottoman: ["Bayezid", "Murad", "Mustafa", "Selim", "Ahmed"], eastern: ["Abbas", "Husayn", "Ali", "Yusuf"],
    european: ["Charles", "Philip", "Ferdinand", "Maximilian", "Henry"], byzantine: ["Manuel", "Andronikos", "Theodore"],
    papal: ["Giuliano", "Francesco", "Alessandro"], african: ["Kankan", "Sundiata", "Askia", "Dawit", "Afonso"],
    modern: ["Alex", "Jordan", "Sam", "Robin"]
  };
  function openDynasty() {
    var g = game(), pack = currentPack(); if (!g || !pack) return;
    var me = pack.countries.find(function (c) { return c.id === g.countryId; }) || pack.countries[0];
    var ruler = g.rulerName || g.leaderName || me.ruler || me.name;
    var names = HEIR_NAMES[me.culture] || HEIR_NAMES[pack.mode === "empire" ? "european" : "modern"];
    var traits = ["Bold", "Cunning", "Pious", "Scholarly", "Fierce", "Patient", "Charismatic"];
    var heirs = [0, 1, 2].map(function (i) {
      var h = hashN(g.countryId + ":heir" + i);
      return { name: names[h % names.length], age: 6 + ((h >>> 4) % 17), trait: traits[(h >>> 8) % traits.length] };
    });
    var term = g.sv6 && g.sv6.term ? " · Term " + (g.sv6.term + 1) : "";
    sv6Modal(
      '<h2 style="margin:.1rem 0 .4rem;font-family:Cinzel,Georgia,serif">👑 ' +
      (pack.mode === "empire" ? "The Dynasty" : "The First Family") + "</h2>" +
      '<div class="sv6-tree"><div class="sv6-node"><img class="sv6-portrait" alt="" style="width:58px;height:58px" src="' +
      portraitSVG(me, pack) + '"><br>' + esc((me.title ? me.title + " " : "") + ruler) + esc(term) +
      '<br><small>Reigning · approval ' + Math.round(g.approval || 50) + "%</small></div>" +
      '<div style="font-size:18px">│</div><div class="sv6-kids">' +
      heirs.map(function (x, i) {
        return '<div class="sv6-node">' + (i === 0 ? "★ Heir apparent" : "In line " + (i + 1)) +
          "<br>" + esc(x.name) + "<br><small>Age " + x.age + " · " + x.trait + "</small></div>";
      }).join("") + "</div></div>" +
      '<p style="font-size:13px;margin:.7rem 0 0">' +
      (pack.mode === "empire"
        ? "When the reign ends, succession passes to the heir apparent — a grand coronation, a swift crowning, or a regency council will shape the realm's stability."
        : "Elections come every four years. A strong record and approval above 50% carry the day; campaign tours and reform promises move the vote.") +
      "</p>");
  }
  function chronicleHTML() {
    var g = game(), pack = currentPack(); if (!g || !pack) return "";
    var me = pack.countries.find(function (c) { return c.id === g.countryId; }) || pack.countries[0];
    var held = pack.countries.reduce(function (n, c) {
      return n + c.regions.filter(function (r) { return g.owners && g.owners[r.id] === g.countryId; }).length;
    }, 0);
    var news = (g.news || []).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 60);
    return "<h1>The Chronicle of " + esc(me.name) + "</h1>" +
      "<p><i>" + esc(pack.label || "") + " · Day " + (g.day || 0) + " of the reign of " +
      esc(g.rulerName || g.leaderName || me.ruler || me.name) + " · " + held + " provinces held · approval " +
      Math.round(g.approval || 50) + "% · stability " + Math.round(g.stability || 50) + "%</i></p>" +
      (news.length ? news.map(function (x) { return "<p>✦ " + esc(String(x)) + "</p>"; }).join("")
        : "<p>The first pages await great deeds. Rule, and the chroniclers will write.</p>");
  }
  function openChronicle() {
    var body = chronicleHTML(); if (!body) return;
    var m = sv6Modal('<div class="sv6-book">' + body + "</div>" +
      '<button class="sv6-btn" id="sv6-export" type="button" style="margin-top:.8rem">⬇ Export chronicle</button>');
    var btn = m.querySelector("#sv6-export");
    if (btn) btn.addEventListener("click", function () {
      var doc = "<!doctype html><html><head><meta charset='utf-8'><title>Chronicle</title>" +
        "<style>body{font-family:Georgia,serif;max-width:42rem;margin:2rem auto;padding:0 1rem;background:#fff8e2;color:#33270e;line-height:1.6}</style></head><body>" +
        body + "</body></html>";
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([doc], { type: "text/html" }));
      a.download = "sovereign-chronicle.html";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    });
  }
  function openRivals() {
    var g = game(), pack = currentPack(); if (!g || !pack) return;
    var meCap = capital(pack.id, g.countryId);
    var rivals = pack.countries.filter(function (c) { return c.id !== g.countryId; })
      .map(function (c) {
        return { c: c, power: (g.aiGdp && g.aiGdp[c.id]) || c.gdp || 0,
          rel: (g.relations && g.relations[c.id]) || 0 };
      })
      .sort(function (a, b) { return b.power - a.power; }).slice(0, 6);
    var goals = ["expand into weaker neighbours", "dominate regional trade", "build a feared army",
      "forge alliances against the strongest realm", "guard its borders and grow rich", "spread its faith and influence"];
    var rows = rivals.map(function (r, i) {
      var h = hashN(r.c.id + ":goal" + Math.floor((g.day || 0) / 365));
      var intrigue = Math.max(4, Math.min(92, Math.round(38 - r.rel * 0.45 + (h % 23))));
      return '<div style="display:flex;gap:.6rem;align-items:center;padding:.45rem 0;border-bottom:1px solid #c9a22755">' +
        '<img class="sv6-portrait" alt="" style="width:42px;height:42px" src="' + portraitSVG(r.c, pack) + '">' +
        '<div style="flex:1;min-width:0"><b>' + esc(pack.mode === "empire" && r.c.ruler ? r.c.title + " " + r.c.ruler : r.c.name) +
        "</b> <small>(" + esc(r.c.name) + ")</small><br><small>Goal: " + goals[h % goals.length] +
        " · Relations " + (r.rel > 0 ? "+" : "") + Math.round(r.rel) + "</small></div>" +
        '<div style="text-align:right"><small>Intrigue risk</small><br><b style="color:' +
        (intrigue > 60 ? "#a93226" : intrigue > 35 ? "#b8860b" : "#177a68") + '">' + intrigue + "%</b></div></div>";
    }).join("");
    var m = sv6Modal('<h2 style="margin:.1rem 0 .3rem;font-family:Cinzel,Georgia,serif">🕵 Rivals &amp; Intrigue</h2>' +
      '<canvas id="sv6-spymap" width="520" height="280" style="width:100%;border:1.5px solid #c9a227;border-radius:12px;background:#1590d6"></canvas>' +
      '<p style="font-size:12.5px;margin:.4rem 0">Your spy network (gold lines) watches the great rivals. Hostile courts plot more; envoys and gifts cool intrigue.</p>' + rows);
    var cv = m.querySelector("#sv6-spymap");
    if (cv) {
      var d = cv.getContext("2d");
      var X = function (lon) { return (lon + 180) / 360 * 520; };
      var Y = function (lat) { return (90 - lat) / 180 * 280; };
      if (landPath) {
        d.save(); d.scale(520 / 300, 280 / 172);
        d.fillStyle = "#7fae56"; d.fill(landPath); d.restore();
      }
      rivals.forEach(function (r) {
        var rc = capital(pack.id, r.c.id);
        d.strokeStyle = r.rel < -25 ? "rgba(220,60,40,0.9)" : "rgba(246,220,138,0.95)";
        d.lineWidth = 2; d.setLineDash([6, 5]);
        d.beginPath(); d.moveTo(X(meCap[1]), Y(meCap[2]));
        d.quadraticCurveTo((X(meCap[1]) + X(rc[1])) / 2, Math.min(Y(meCap[2]), Y(rc[2])) - 34, X(rc[1]), Y(rc[2]));
        d.stroke(); d.setLineDash([]);
        d.fillStyle = "#a93226"; d.beginPath(); d.arc(X(rc[1]), Y(rc[2]), 5, 0, 7); d.fill();
        d.strokeStyle = "#fff"; d.lineWidth = 1.6; d.stroke();
      });
      d.fillStyle = "#f6dc8a"; d.beginPath(); d.arc(X(meCap[1]), Y(meCap[2]), 7, 0, 7); d.fill();
      d.strokeStyle = "#7c5f0e"; d.lineWidth = 2; d.stroke();
    }
  }
  [["sv6-chronicle-btn", openChronicle], ["sv6-dynasty-btn", openDynasty], ["sv6-rivals-btn", openRivals]]
    .forEach(function (pair) {
      var b = document.getElementById(pair[0]);
      if (b) b.addEventListener("click", function () { try { pair[1](); } catch (e) {} });
    });

  /* ---------- slow watcher: tools visibility, minimap, politics ---------- */
  var pending = false;
  function schedule() {
    if (pending) return; pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { enhancePortraits(); } catch (e) {}
      try { enhanceResources(); } catch (e) {}
    });
  }
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  setInterval(function () {
    var inGame = !!document.querySelector(".hud-bar") &&
      !document.querySelector(".game-panel, .pc-overlay") &&
      !document.querySelector("button[aria-label='Loading — tap to continue']");
    tools.style.display = inGame ? "flex" : "none";
    // Map search and world view share the main renderer.
    // Tutorial is available on request through More.
    try { politicsTick(); } catch (e) {}
  }, 900);
  /* migrate the live campaign once the bridge is up */
  var tries = 0;
  var migTimer = setInterval(function () {
    tries++;
    var b = bridge();
    if (b && b.get && b.get()) {
      clearInterval(migTimer);
      try { b.apply(function (g) { ensureState(g); }); } catch (e) {}
    } else if (tries > 40) clearInterval(migTimer);
  }, 500);

  window.__SOVEREIGN_PASSC6__ = {
    stamp: "v-passc-7",
    nations: packs.modern ? packs.modern.countries.length : 0,
    realms1453: packs.e1453 ? packs.e1453.countries.length : 0,
    realms1520: packs.e1520 ? packs.e1520.countries.length : 0,
    splits: splitNewIds.length,
    portraitSVG: portraitSVG,
    openSearch: function () { searchBox.style.display = "block"; renderResults(); }
  };
})();
