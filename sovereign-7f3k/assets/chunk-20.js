
/* SOVEREIGN v-passc-7 — Loop 7: 1481 Bayezid II + 1512 Yavuz Selim playable,
   UN Security Council with P5 veto, deep trade-off laws, historical event
   timelines per era, Modern space endgame (satellite -> station -> Moon ->
   Mars ark), multiple save slots, settings, achievements, map detail pass.
   Culture law, instant taps and render-on-change perf preserved: one slow
   watcher, no animation loops, overlays never eat taps. */
(function () {
  "use strict";
  var packs = window.C3 || {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function bridge() { return window.__SOVEREIGN_BRIDGE__ || null; }
  function game() { var b = bridge(); return b && b.get ? b.get() : null; }
  function clampN(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function toast(msg) { var b = bridge(); if (b && b.toast) b.toast(msg); }
  function applyMain(fn) {
    var b = bridge();
    if (b && b.get && b.get()) return b.apply(fn);
    return null;
  }
  function packOf(g) { return g && packs[g.packId] ? packs[g.packId] : null; }
  function meOf(g) {
    var p = packOf(g); if (!p) return null;
    return p.countries.find(function (c) { return c.id === g.countryId; }) || null;
  }
  function terms(id) {
    if (id === "spain") return { court: "Royal Council", courtTitle: "Royal Council",
      advisor: "Chancellor", address: "Your Majesty", currency: "maravedí",
      rail: "Council", council: "Council of Sovereigns" };
    return window.__SV_T ? window.__SV_T(id)
      : { court: "Court", advisor: "Chancellor", address: "Your Majesty",
          currency: "coin", rail: "Court", council: "Council of Sovereigns" };
  }
  function money(g, v) {
    var b = bridge(), p = packOf(g);
    if (b && b.money && p) return b.money(p, v, g.countryId);
    return Math.round(v * 1000).toLocaleString("en-US");
  }

  /* ================= settings ================= */
  var SET_KEY = "sovereign-sv7-settings";
  var settings = { music: false, sfx: true, labels: true, quality: "high" };
  try { Object.assign(settings, JSON.parse(localStorage.getItem(SET_KEY) || "{}")); } catch (e) {}
  function saveSettings() { try { localStorage.setItem(SET_KEY, JSON.stringify(settings)); } catch (e) {} }
  function applySettings() {
    document.body.classList.toggle("sv7-q-low", settings.quality === "low");
    document.body.classList.toggle("sv7-q-balanced", settings.quality === "balanced");
    document.body.classList.toggle("sv5-rail-labels", !!settings.labels);
    try {
      var pc = JSON.parse(localStorage.getItem("sovereign-passc-v1") || "{}");
      pc.muted = !settings.sfx;
      localStorage.setItem("sovereign-passc-v1", JSON.stringify(pc));
    } catch (e) {}
    if (window.__SV_MAP_WAKE__) try { window.__SV_MAP_WAKE__(); } catch (e) {}
  }

  /* ================= new eras: 1481 + 1512 ================= */
  function setRuler(c, ruler, title, reign, hook, reputation, mission) {
    c.ruler = ruler; c.title = title; c.reign = reign;
    if (hook) c.hook = hook;
    if (reputation) c.reputation = reputation;
    if (mission) c.mission = mission;
    return c;
  }
  function byId(pack, id) { return pack.countries.find(function (c) { return c.id === id; }); }
  function drop(pack, ids) {
    pack.countries = pack.countries.filter(function (c) { return ids.indexOf(c.id) < 0; });
  }
  function africaInto(pack, rulers) {
    var src = packs.e1520;
    if (!src) return;
    ["mali", "songhai", "ethiopia", "kongo"].forEach(function (id) {
      if (byId(pack, id)) return;
      var c = byId(src, id); if (!c) return;
      c = clone(c);
      var r = rulers[id];
      if (r) setRuler(c, r[0], r[1], r[2], r[3], r[4]);
      pack.countries.push(c);
    });
    if (src.units && src.units.african && pack.units && !pack.units.african)
      pack.units.african = clone(src.units.african);
  }

  if (packs.e1453 && !packs.e1481) {
    var p81 = clone(packs.e1453);
    p81.id = "e1481";
    p81.label = "1481 · Bayezid II";
    p81.sub = "Consolidation, Cem Sultan and the Mamluk wars";
    p81.startYear = 1481;
    p81.mapNote = "Stylised map of Europe & the Near East, 1481";
    p81.tradeGoods = "silk, spice, grain and Black Sea slaves";
    p81.research = [
      { id: "bombards", name: "Imperial Cannon Foundry", desc: "Mehmed's foundries cast on — heavier siege trains for the Mamluk frontier.", days: 45 },
      { id: "fieldcannon", name: "Field Cannon", desc: "Smaller cannon that march with the army.", days: 50 },
      { id: "arquebus", name: "Arquebus Companies", desc: "Hand-gunners beside the archers.", days: 60 },
      { id: "carracks", name: "Ocean Carracks", desc: "Portuguese-style hulls for Atlantic and Indian Ocean ventures.", days: 55 },
      { id: "siege", name: "Siege Engineering", desc: "Towers, mines and earthworks.", days: 45 }];
    /* Byzantium and Skanderbeg's Albania are gone; their lands are Ottoman. */
    var ot81 = byId(p81, "ottoman"), byz81 = byId(p81, "byzantium"), al81 = byId(p81, "albania");
    if (ot81 && byz81) {
      byz81.regions.forEach(function (r) { ot81.regions.push(r); });
      ot81.regions.find(function (r) { return r.id === "byz-morea"; }).name = "Morea";
    }
    if (ot81 && al81) {
      al81.regions[0].name = "Albanian Sanjaks";
      ot81.regions.push(al81.regions[0]);
    }
    drop(p81, ["byzantium", "albania"]);
    if (ot81) {
      ot81.pop = 16; ot81.gdp = 1250; ot81.army = 92;
      setRuler(ot81, "Bayezid II", "Sultan", "1481–1512",
        "Mehmed is dead. Hold his empire together — Cem claims the throne, the Mamluks hold Syria.",
        "The pious consolidator, called Bayezid the Just",
        { title: "Break the Mamluks", desc: "Take Syria from Qaitbay's Mamluks and end the eastern rivalry.", captureRegion: "ma-syria", captureFrom: "mamluks" });
    }
    setRuler(byId(p81, "hungary"), "Matthias Corvinus", "King", "1458–1490",
      "The Raven King and his Black Army — Hungary at its brightest.", "Matthias the Just, patron of Buda's library");
    byId(p81, "hungary").army = 66;
    setRuler(byId(p81, "wallachia"), "Vlad IV the Monk", "Voivode", "1481–1495",
      "Vlad the Impaler is dead; Wallachia bows, pays, and waits.", "Voivode between Hungary and the Sultan");
    setRuler(byId(p81, "mamluks"), "Qaitbay", "Sultan", "1468–1496",
      "Cairo's great builder-sultan guards Syria, Egypt and the Holy Cities.", "Al-Ashraf Qaitbay, restorer of Cairo");
    byId(p81, "mamluks").army = 72;
    setRuler(byId(p81, "aqqoyunlu"), "Yaqub Beg", "Sultan", "1478–1490",
      "Uzun Hasan's son holds Persia — the White Sheep still stand.", "Sultan Yaqub of Tabriz");
    setRuler(byId(p81, "timurids"), "Husayn Bayqara", "Sultan", "1469–1506",
      "Herat blooms under Husayn and his vizier Ali Shir Navai.", "Timur's heir in Khorasan, patron of poets");
    setRuler(byId(p81, "france"), "Louis XI", "King", "1461–1483",
      "The Spider King weaves France together, province by province.", "Louis the Prudent, universal spider");
    setRuler(byId(p81, "england"), "Edward IV", "King", "1471–1483",
      "York holds the throne after Tewkesbury — but the princes are young.", "Edward of York, victor of the Roses");
    setRuler(byId(p81, "moscow"), "Ivan III", "Grand Prince", "1462–1505",
      "Ivan gathers the Rus' lands and shakes off the Horde's yoke.", "Ivan the Great, gatherer of Rus'");
    setRuler(byId(p81, "venice"), "Giovanni Mocenigo", "Doge", "1478–1485",
      "Venice made peace with the Sultan in 1479 — trade above all.", "Doge of the lagoon republic");
    var ca81 = byId(p81, "castile");
    ca81.name = "Castile & Aragon"; ca81.pop = 8; ca81.gdp = 620; ca81.army = 58;
    setRuler(ca81, "Ferdinand & Isabella", "King & Queen", "1479–1504",
      "Two crowns, one marriage. Granada still holds out in the south.", "The Catholic Monarchs",
      { title: "Finish the Reconquista", desc: "Unite Iberia under the two crowns.", captureRegion: "po-main", captureFrom: "portugal" });
    /* courts that exist in 1481 but not in the 1453 roster */
    var src20 = packs.e1520;
    if (src20) {
      var po81 = clone(byId(src20, "portugal"));
      setRuler(po81, "Afonso V", "King", "1438–1481",
        "Portuguese caravels creep down Africa's coast toward India.", "Afonso the African");
      po81.mission = { title: "Round Africa", desc: "Grow rich on the Guinea trade and out-sail Castile." };
      var pa81 = clone(byId(src20, "papal"));
      setRuler(pa81, "Sixtus IV", "Pope", "1471–1484",
        "Builder of the Sistine Chapel, crusader against the Turk in word.", "Sixtus IV, Della Rovere pope");
      var rh81 = clone(byId(src20, "rhodes"));
      setRuler(rh81, "Pierre d'Aubusson", "Grand Master", "1476–1503",
        "The Knights broke Mehmed's siege of Rhodes in 1480. Cem Sultan is coming.", "Shield of Christendom at Rhodes");
      p81.countries.push(po81, pa81, rh81);
    }
    africaInto(p81, {
      mali: ["Mahmud II", "Mansa", "c. 1481–1496", "Mali shrinks as Songhai's Sonni Ali takes the river towns.", "Mansa of a fading gold empire"],
      songhai: ["Sonni Ali", "Sunni", "1464–1492", "Sonni Ali the Great conquers Timbuktu and Djenne — Songhai rises.", "Conqueror of the Niger Bend"],
      ethiopia: ["Eskender", "Emperor", "1478–1494", "The young emperor holds the highlands against Adal.", "Emperor of the Ethiopian highlands"],
      kongo: ["Nzinga a Nkuwu", "Mani Kongo", "c. 1470–1509", "Mbanza Kongo rules the river mouth; strange sails approach the coast.", "Mani Kongo, lord of the river kingdom"]
    });
    packs.e1481 = p81;
  }

  if (packs.e1520 && !packs.e1512) {
    var p12 = clone(packs.e1520);
    p12.id = "e1512";
    p12.label = "1512 · Yavuz Selim I";
    p12.sub = "Çaldıran, Marj Dabiq and the conquest of Egypt";
    p12.startYear = 1512;
    p12.mapNote = "Stylised map of Europe & the Near East, 1512";
    p12.tradeGoods = "silk, spice, grain and Mamluk sugar";
    p12.research = [
      { id: "muskets", name: "Janissary Musketeers", desc: "Heavier shot, volley discipline — the Safavids have no answer.", days: 45 },
      { id: "fieldart", name: "Mobile Field Artillery", desc: "Cannon that keep pace with cavalry, chained wagon to wagon.", days: 50 },
      { id: "galleons", name: "Ocean Galleons", desc: "Ships for Atlantic and Indian Ocean trade.", days: 55 },
      { id: "printing", name: "Printing Presses", desc: "Books multiply; ulema permitting.", days: 40 },
      { id: "forts", name: "Star Fortresses", desc: "Low, angled walls against cannon.", days: 55 }];
    /* Syria and Egypt are Mamluk in 1512 — Selim has not taken them yet. */
    var ot12 = byId(p12, "ottoman");
    var syria = ot12.regions.find(function (r) { return r.id === "ot20-syria"; });
    var egypt = ot12.regions.find(function (r) { return r.id === "ot20-egypt"; });
    ot12.regions = ot12.regions.filter(function (r) {
      return r.id !== "ot20-syria" && r.id !== "ot20-egypt";
    });
    ot12.pop = 14; ot12.gdp = 1300; ot12.army = 94;
    setRuler(ot12, "Selim I", "Sultan", "1512–1520",
      "Yavuz — the Grim. Persia first, then Syria, then Egypt. Eight years is enough.",
      "Selim the Resolute, newly enthroned",
      { title: "Marj Dabiq, then Cairo", desc: "Destroy the Mamluk Sultanate: take Syria, then Egypt.", captureRegion: "ot20-syria", captureFrom: "mamluks" });
    var mam12 = {
      id: "mamluks", name: "Mamluk Sultanate", flag: "☪", color: "#8a6d1f",
      pop: 9, gdp: 820, army: 68, difficulty: "Hard",
      hook: "Qansuh al-Ghuri guards Syria, Egypt and the Holy Cities — with swords, not muskets.",
      personality: "proud, aging", culture: "eastern",
      ruler: "Qansuh al-Ghuri", title: "Sultan", reign: "1501–1516",
      reputation: "Last great Mamluk sultan of Cairo",
      mission: { title: "Hold Syria", desc: "Keep Aleppo and Damascus against Selim's muskets." },
      regions: [syria, egypt]
    };
    p12.countries.push(mam12);
    /* Spain is Ferdinand's in 1512; Maximilian holds Austria and the Empire. */
    var hb12 = byId(p12, "habsburg");
    var spainReg = hb12.regions.find(function (r) { return r.id === "hb-spain"; });
    hb12.regions = hb12.regions.filter(function (r) { return r.id !== "hb-spain"; });
    hb12.name = "Holy Roman Empire"; hb12.pop = 9; hb12.gdp = 780; hb12.army = 62;
    setRuler(hb12, "Maximilian I", "Emperor", "1493–1519",
      "The last knight on the Imperial throne, marriages for cannon.", "Maximilian, Emperor of the Romans");
    p12.countries.push({
      id: "spain", name: "Spain", flag: "♜", color: "#b03a2e",
      pop: 8.5, gdp: 760, army: 64, difficulty: "Normal",
      hook: "Ferdinand rules Castile and Aragon; America pours in silver and gold.",
      personality: "cunning, devout", culture: "european",
      ruler: "Ferdinand II", title: "King", reign: "1479–1516",
      reputation: "Ferdinand the Catholic, conqueror of Granada",
      mission: { title: "Master the Mediterranean", desc: "Hold Italy's south and North Africa's presidios." },
      regions: [spainReg]
    });
    setRuler(byId(p12, "france"), "Louis XII", "King", "1498–1515",
      "Father of the People — and claimant of Milan.", "Louis XII of France");
    setRuler(byId(p12, "hungary"), "Vladislaus II", "King", "1490–1516",
      "A weak king, strong barons, and Belgrade guards the Danube.", "Vladislaus the Jagiellonian");
    setRuler(byId(p12, "papal"), "Julius II", "Pope", "1503–1513",
      "The Warrior Pope commissions Michelangelo and marches in armour.", "Julius II, the terrible pope");
    setRuler(byId(p12, "rhodes"), "Guy de Blanchefort", "Grand Master", "1512–1513",
      "The Knights watch Selim's fleet grow across the water.", "Grand Master of the Hospital");
    setRuler(byId(p12, "lodi"), "Sikandar Lodi", "Sultan", "1489–1517",
      "Delhi's sultan holds Hindustan; Babur waits in Kabul.", "Sikandar, builder of Agra");
    setRuler(byId(p12, "babur"), "Babur", "Padishah", "1504–1530",
      "Babur holds Kabul and dreams of Samarkand — and Hindustan.", "Zahir-ud-din Muhammad Babur");
    africaInto(p12, {});
    packs.e1512 = p12;
  }
  if (window.ol) {
    window.ol["e1481:ottoman"] = ["Constantinople", 28.97, 41.01];
    window.ol["e1512:ottoman"] = ["Constantinople", 28.97, 41.01];
    window.ol.spain = ["Valladolid", -4.72, 41.65];
  }
  if (window.ul) window.ul.spain = "Catholicism";

  /* ================= historical timeline chains ================= */
  var TIMELINES = {
    e1453: [
      { day: 20, year: "1453", title: "Orban's great bombards", body: "The Hungarian founder Orban casts bronze monsters for Mehmed. The walls of Constantinople have never faced their like.", fx: { army: 3 } },
      { day: 90, year: "1453", title: "The chain across the Golden Horn", body: "Constantine's chain bars the harbour. Mehmed answers by dragging ships overland on greased timbers.", fx: { stability: 2 } },
      { day: 150, year: "1453", title: "The final assault", body: "Janissaries pour through the breach at the St Romanus gate. An empire of a thousand years ends; another begins.", fx: { approval: 3 } },
      { day: 720, year: "1455", title: "Gutenberg's Bible", body: "In Mainz, movable type prints the Bible. Books will never be rare again.", fx: { approval: 2 } },
      { day: 1460, year: "1457", title: "Skanderbeg holds Krujë", body: "Albania's lord defies the Sultan season after season from his mountain fortress.", fx: {} },
      { day: 2555, year: "1460", title: "Morea falls", body: "The last Byzantine lands in Greece pass to the Ottomans.", fx: {} }
    ],
    e1481: [
      { day: 200, year: "1482", title: "Cem Sultan flees to Rhodes", body: "Bayezid's brother Cem, beaten for the throne, seeks refuge with the Knights — a prince becomes a pawn of Europe.", fx: { stability: -3, approval: 2 } },
      { day: 1460, year: "1485", title: "Ottoman–Mamluk war", body: "Bayezid and Qaitbay fight over Cilicia and the Taurus passes. Neither empire breaks.", fx: { army: -2 } },
      { day: 4015, year: "1492", title: "Granada falls", body: "Ferdinand and Isabella take Granada. Muslim Spain ends; the Inquisition turns to the Jews of Spain.", fx: {} },
      { day: 4300, year: "1492", title: "Columbus sails west", body: "Three Spanish ships reach islands across the Atlantic. The world doubles in size.", fx: { treasury: 0.01 } },
      { day: 5840, year: "1497", title: "Vasco da Gama rounds Africa", body: "Portugal reaches India by sea. The spice trade will never belong to Cairo and Venice again.", fx: { treasury: -0.01 } },
      { day: 7300, year: "1501", title: "Ismail takes Tabriz", body: "A boy shah of the Safavid order crowns himself in Tabriz. Persia turns Shi'a — a new rival rises in the east.", fx: { stability: -2 } }
    ],
    e1512: [
      { day: 830, year: "1514", title: "Çaldıran", body: "Selim's chained cannon and Janissary muskets shatter Ismail's Qizilbash cavalry. Tabriz falls.", fx: { army: 3, approval: 3 } },
      { day: 1640, year: "1516", title: "Marj Dabiq", body: "North of Aleppo the Mamluk host breaks before Ottoman guns. Sultan al-Ghuri dies on the field; Syria is Selim's.", fx: { approval: 3 } },
      { day: 1860, year: "1517", title: "Cairo falls", body: "Ridaniya, then Cairo. Egypt, the Hijaz and the Caliphate's mantle pass to the House of Osman.", fx: { treasury: 0.03, approval: 4 } },
      { day: 2920, year: "1520", title: "Selim dies, Suleiman reigns", body: "Eight years, an empire doubled. The Magnificent age begins.", fx: { stability: 3 } }
    ],
    e1520: [
      { day: 420, year: "1521", title: "Belgrade falls", body: "Suleiman takes Belgrade, the key to Hungary that Mehmed could not break.", fx: { approval: 3 } },
      { day: 900, year: "1522", title: "Rhodes surrenders", body: "After six months of siege the Knights sail away with honour. The eastern Mediterranean is Ottoman water.", fx: { approval: 3 } },
      { day: 2370, year: "1526", title: "Mohács", body: "Hungary's king and army die in two hours of cannon fire on the Mohács plain.", fx: { army: 2 } },
      { day: 3460, year: "1529", title: "Vienna besieged", body: "Suleiman stands before Vienna. Rain, mud and distance save the Habsburg capital — this time.", fx: { stability: -2 } },
      { day: 4380, year: "1532", title: "Pizarro in Peru", body: "Spanish steel and disease topple the Inca. Silver begins its flood into Europe.", fx: { treasury: 0.015 } }
    ],
    modern: [
      { day: 180, year: "2026", title: "The space race reignites", body: "Nations and billionaires race for orbit, the Moon and Mars. Prestige follows whoever flies first.", fx: { approval: 2 } },
      { day: 720, year: "2028", title: "AI reshapes the state", body: "Machine administration cuts costs and raises hard questions about who governs.", fx: { stability: 2 } },
      { day: 1460, year: "2030", title: "Climate reckoning", body: "Summits, floods and carbon markets: the climate bill comes due for every treasury.", fx: { treasury: -0.01 } }
    ]
  };

  /* ================= deep laws ================= */
  var LAWS = {
    modern: [
      { id: "sv7-conscription", name: "National Service", desc: "+Army growth, −approval. Conflicts with Professional Army.", conflict: "sv7-professional", cost: 0.02, fx: { army: 0.25, approval: -0.35 } },
      { id: "sv7-professional", name: "Professional Army", desc: "+Stability, −treasury. Conflicts with National Service.", conflict: "sv7-conscription", cost: 0.03, fx: { stability: 0.3, inc: -0.004 } },
      { id: "sv7-freetrade", name: "Open Markets Act", desc: "+Trade income, −stability in shocks. Conflicts with Protectionism.", conflict: "sv7-protection", cost: 0.01, fx: { inc: 0.006, stability: -0.15 } },
      { id: "sv7-protection", name: "Industrial Protection", desc: "+Stability, −trade income. Conflicts with Open Markets.", conflict: "sv7-freetrade", cost: 0.02, fx: { stability: 0.25, inc: -0.003 } },
      { id: "sv7-welfare", name: "Universal Welfare", desc: "+Approval, −treasury every month.", cost: 0.02, fx: { approval: 0.4, inc: -0.005 } },
      { id: "sv7-austerity", name: "Fiscal Austerity", desc: "+Treasury, −approval. Conflicts with Universal Welfare.", conflict: "sv7-welfare", cost: 0, fx: { inc: 0.005, approval: -0.35 } },
      { id: "sv7-green", name: "Green Transition", desc: "+World relations, −treasury, +approval slowly.", cost: 0.04, fx: { inc: -0.004, approval: 0.2, rel: 0.3 } },
      { id: "sv7-press", name: "Free Press Charter", desc: "+Approval and relations, −stability.", cost: 0.005, fx: { approval: 0.25, rel: 0.2, stability: -0.2 } }
    ],
    empire: [
      { id: "sv7-devsirme", name: "Devşirme / Household Levy", desc: "+Elite troops, −legitimacy in the provinces.", cost: 0.02, fx: { army: 0.3, approval: -0.3 } },
      { id: "sv7-timar", name: "Timar / Fief Reform", desc: "+Cavalry loyalty and stability, −treasury.", cost: 0.02, fx: { stability: 0.3, inc: -0.003 } },
      { id: "sv7-guilds", name: "Guild Charters", desc: "+Trade income, −court control.", cost: 0.01, fx: { inc: 0.005, stability: -0.15 } },
      { id: "sv7-tolerance", name: "Tolerance Edict", desc: "+Stability in conquered lands, −zeal at court.", cost: 0.01, fx: { stability: 0.35, approval: -0.15 } },
      { id: "sv7-zeal", name: "Faith Above All", desc: "+Legitimacy, −trade. Conflicts with Tolerance.", conflict: "sv7-tolerance", cost: 0.01, fx: { approval: 0.35, inc: -0.003 } },
      { id: "sv7-taxfarm", name: "Tax Farming", desc: "+Treasury now, −approval every month.", cost: 0, fx: { inc: 0.006, approval: -0.3 } },
      { id: "sv7-justice", name: "Kanun / Royal Justice", desc: "+Legitimacy and stability, −treasury for courts.", cost: 0.02, fx: { approval: 0.25, stability: 0.25, inc: -0.002 } },
      { id: "sv7-fleet", name: "Imperial Fleet Levy", desc: "+Naval strength and trade, −treasury.", cost: 0.04, fx: { army: 0.15, inc: 0.003, stability: -0.1 } }
    ]
  };

  /* ================= space / ambition endgame ================= */
  var PROJECTS = {
    modern: [
      { id: "satellite", name: "National Satellite", desc: "Your flag in orbit: weather, recon and prestige.", cost: 0.10, days: 180, fx: { approval: 3, rel: 3 } },
      { id: "station", name: "Orbital Station", desc: "A permanent home above the Earth, crewed by your astronauts.", cost: 0.34, days: 420, fx: { approval: 5, rel: 5 } },
      { id: "moon", name: "Moon Landing", desc: "Boots on the regolith. The whole world watches.", cost: 0.6, days: 720, fx: { approval: 8, rel: 8 } },
      { id: "mars", name: "Mars Ark", desc: "A colony ship for the red planet — the endgame of nations.", cost: 1.25, days: 1200, fx: { approval: 12, rel: 12 } }
    ],
    empire: [
      { id: "observatory", name: "Royal Observatory", desc: "Astronomers chart the heavens for the court.", cost: 0.05, days: 240, fx: { approval: 3, rel: 2 } },
      { id: "greatmosque", name: "Great Mosque / Cathedral", desc: "A monument of faith that outlives dynasties.", cost: 0.16, days: 540, fx: { approval: 6, rel: 3 } },
      { id: "arsenal", name: "Imperial Arsenal & Fleet", desc: "Five hundred galleys under one banner.", cost: 0.24, days: 480, fx: { approval: 4, rel: 2 } },
      { id: "capital", name: "Capital of the World", desc: "Aqueducts, palaces and markets — the city all envoys describe.", cost: 0.4, days: 900, fx: { approval: 10, rel: 6 } }
    ]
  };

  /* ================= achievements ================= */
  var ACH_KEY = "sovereign-sv7-achievements";
  var ach = {};
  try { ach = JSON.parse(localStorage.getItem(ACH_KEY) || "{}"); } catch (e) {}
  function saveAch() { try { localStorage.setItem(ACH_KEY, JSON.stringify(ach)); } catch (e) {} }
  var ACHIEVEMENTS = [
    { id: "first-blood", name: "First Conquest", desc: "Capture your first region.", test: function (g) { return g.stats && g.stats.captured >= 1; } },
    { id: "conqueror", name: "Conqueror", desc: "Capture five regions in one reign.", test: function (g) { return g.stats && g.stats.captured >= 5; } },
    { id: "red-apple", name: "The Red Apple", desc: "Hold Constantinople.", test: function (g) { return g.owners && g.owners["byz-constantinople"] === g.countryId; } },
    { id: "bayezid", name: "Bayezid the Just", desc: "Begin a reign in 1481.", test: function (g) { return g.packId === "e1481"; } },
    { id: "yavuz", name: "Yavuz", desc: "Begin a reign in 1512.", test: function (g) { return g.packId === "e1512"; } },
    { id: "year-one", name: "One Year of Rule", desc: "Rule for 365 days.", test: function (g) { return g.day >= 365; } },
    { id: "five-years", name: "Five Years of Rule", desc: "Rule for five years.", test: function (g) { return g.day >= 1825; } },
    { id: "beloved", name: "Beloved of the People", desc: "Reach 80 approval / legitimacy.", test: function (g) { return g.approval >= 80; } },
    { id: "host", name: "A Mighty Host", desc: "Field an army of 150.", test: function (g) { return g.army >= 150; } },
    { id: "rich", name: "Full Coffers", desc: "Hold a treasury of 500 (internal).", test: function (g) { return g.treasury >= 500; } },
    { id: "lawgiver", name: "Lawgiver", desc: "Keep three deep laws in force.", test: function (g) { return g.sv7 && g.sv7.laws && g.sv7.laws.length >= 3; } },
    { id: "diplomat", name: "Voice of Nations", desc: "Pass three council / UN votes.", test: function (g) { return g.sv7 && g.sv7.votesWon >= 3; } },
    { id: "orbit", name: "Into Orbit", desc: "Complete the first space / ambition project.", test: function (g) { return g.sv7 && g.sv7.projectsDone && g.sv7.projectsDone.length >= 1; } },
    { id: "mars", name: "Mars Ark", desc: "Launch the Mars Ark (Modern).", test: function (g) { return g.sv7 && g.sv7.projectsDone && g.sv7.projectsDone.indexOf("mars") >= 0; } },
    { id: "wide-realm", name: "Wide Realm", desc: "Hold eight regions at once.", test: function (g) {
        return g.owners && Object.keys(g.owners).filter(function (k) { return g.owners[k] === g.countryId; }).length >= 8; } }
  ];
  function checkAchievements(g) {
    if (!g) return;
    ACHIEVEMENTS.forEach(function (a) {
      if (!ach[a.id] && a.test(g)) {
        ach[a.id] = { at: Date.now(), pack: g.packId, country: g.countryId };
        saveAch();
        toast("🏆 Honour earned: " + a.name + " — " + a.desc);
      }
    });
  }

  /* ================= state helpers ================= */
  function ensureSv7(g) {
    if (!g.sv7) g.sv7 = { laws: [], lawCooldown: {}, votesWon: 0, votes: [],
      timelineSeen: [], project: null, projectsDone: [], lastTickDay: g.day || 0 };
    return g.sv7;
  }

  /* ================= panel UI ================= */
  var css = document.createElement("style");
  css.textContent = [
    "#sv7-btn{background:linear-gradient(180deg,#8a6d14,#5e4a0c);color:#fff3c4;border:1.5px solid #f6dc8a;border-radius:999px;padding:.42rem .8rem;font-weight:900;font-size:12.5px;box-shadow:0 6px 16px rgba(0,0,0,.45);cursor:pointer}",
    ".sv7-modal{position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;background:rgba(3,20,28,.55);padding:.7rem}",
    ".sv7-card{max-height:90dvh;overflow-y:auto;width:min(96vw,34rem);background:linear-gradient(180deg,#fff8e2,#f0dcab);border:2.5px solid #c9a227;border-radius:20px;padding:1rem 1.05rem;color:#33270e;box-shadow:0 22px 50px rgba(0,0,0,.6)}",
    ".sv7-card h3{margin:.05rem 0 .35rem;font-size:1.3rem}",
    ".sv7-tabs{display:flex;gap:.32rem;flex-wrap:wrap;margin:.45rem 0 .6rem}",
    ".sv7-tab{border:1.5px solid #b08d4f;background:rgba(255,255,255,.55);color:#33270e;border-radius:999px;padding:.34rem .68rem;font-weight:900;font-size:12.5px;cursor:pointer}",
    ".sv7-tab.on{background:linear-gradient(180deg,#177a68,#0a4a42);color:#f6dc8a;border-color:#c9a227}",
    ".sv7-row{background:rgba(255,255,255,.55);border:1px solid #c9a22788;border-radius:13px;padding:.6rem .75rem;margin:.45rem 0}",
    ".sv7-row b{font-size:14.5px}.sv7-row small{display:block;color:#7c5f0e;font-weight:700;margin-top:.12rem;line-height:1.35}",
    ".sv7-act{float:right;background:linear-gradient(180deg,#177a68,#0a4a42);color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;padding:.4rem .8rem;font-weight:900;font-size:12.5px;cursor:pointer}",
    ".sv7-act:disabled{opacity:.45}.sv7-act.danger{background:linear-gradient(180deg,#b03a2e,#7c241a);color:#ffe9e3}",
    ".sv7-bar{height:10px;border-radius:999px;background:rgba(51,39,14,.18);overflow:hidden;margin:.35rem 0}",
    ".sv7-bar i{display:block;height:100%;background:linear-gradient(90deg,#177a68,#c9a227)}",
    ".sv7-close{float:right;background:#0a4a42;color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;width:2.2rem;height:2.2rem;font-weight:900;cursor:pointer}",
    ".sv7-select{width:100%;box-sizing:border-box;padding:.55rem;border:1.5px solid #b08d4f;border-radius:10px;background:#fffaf0;color:#33270e;font-weight:800;font-size:14px}",
    ".sv7-note{font-size:12.5px;font-weight:700;color:#7c5f0e;line-height:1.4}",
    "body.sv7-q-low *,body.sv7-q-low *::before,body.sv7-q-low *::after{animation:none!important;transition:none!important;box-shadow:none!important}",
    "body.sv7-q-low #sv6-mini{display:none!important}",
    "body.sv7-q-balanced .sv6-portrait{animation:none!important}"
  ].join("\n");
  document.head.appendChild(css);

  var modal = null, currentTab = "council";
  function closePanel() { if (modal) { modal.remove(); modal = null; } }
  function openPanel(tab) {
    currentTab = tab || currentTab;
    closePanel();
    var g = game();
    var empire = g && g.packId !== "modern";
    modal = document.createElement("div");
    modal.className = "sv7-modal";
    modal.innerHTML = '<div class="sv7-card" role="dialog" aria-label="Realm council">' +
      '<button class="sv7-close" type="button" aria-label="Close">✕</button>' +
      "<h3>" + (empire ? "⚖ " + esc(terms(g.countryId).council) + " & Realm" : "⚖ United Nations & Realm") + "</h3>" +
      '<div class="sv7-tabs">' +
      [["council", empire ? "Council" : "UN Vote"], ["laws", "Laws"], ["timeline", "Timeline"],
       ["project", empire ? "Ambition" : "Space"], ["saves", "Save Slots"],
       ["settings", "Settings"], ["honours", "Honours"]].map(function (t) {
        return '<button type="button" class="sv7-tab' + (t[0] === currentTab ? " on" : "") +
          '" data-tab="' + t[0] + '">' + t[1] + "</button>";
      }).join("") + '</div><div id="sv7-body"></div></div>';
    document.body.appendChild(modal);
    modal.querySelector(".sv7-close").addEventListener("click", closePanel);
    modal.addEventListener("click", function (e) { if (e.target === modal) closePanel(); });
    modal.querySelectorAll(".sv7-tab").forEach(function (b) {
      b.addEventListener("click", function () { openPanel(b.dataset.tab); });
    });
    renderTab(modal.querySelector("#sv7-body"));
  }
  function renderTab(body) {
    var g = game();
    if (!g && currentTab !== "saves" && currentTab !== "settings" && currentTab !== "honours") {
      body.innerHTML = '<p class="sv7-note">Start or continue a campaign first — council, laws, timeline and projects live inside your reign.</p>';
      return;
    }
    if (currentTab === "council") renderCouncil(body, g);
    else if (currentTab === "laws") renderLaws(body, g);
    else if (currentTab === "timeline") renderTimeline(body, g);
    else if (currentTab === "project") renderProject(body, g);
    else if (currentTab === "saves") renderSaves(body, g);
    else if (currentTab === "settings") renderSettings(body);
    else if (currentTab === "honours") renderHonours(body);
  }

  /* ---------- UN / council votes with veto ---------- */
  function aliveTargets(g) {
    var p = packOf(g); if (!p) return [];
    return p.countries.filter(function (c) {
      return c.id !== g.countryId &&
        c.regions.some(function (r) { return g.owners && g.owners[r.id] === c.id; });
    }).sort(function (a, b) {
      return ((g.aiArmy && g.aiArmy[b.id]) || b.army) - ((g.aiArmy && g.aiArmy[a.id]) || a.army);
    });
  }
  function renderCouncil(body, g) {
    var empire = g.packId !== "modern";
    var targets = aliveTargets(g).slice(0, 14);
    var resolutions = empire ? [
      { id: "bless", title: "Bless a campaign", desc: "The " + terms(g.countryId).council + " blesses war on the target: legitimacy +, volunteers join.", hostile: true },
      { id: "tribute", title: "Demand tribute", desc: "The target pays tribute to the strongest throne — yours.", hostile: true },
      { id: "peace", title: "Swear a general peace", desc: "All courts swear peace: relations and stability rise.", hostile: false },
      { id: "grain", title: "Open the grain roads", desc: "Safe passage for caravans: treasury and relations rise.", hostile: false }
    ] : [
      { id: "mandate", title: "Invasion mandate", desc: "Authorise force against the target. No relations burn; approval rises.", hostile: true },
      { id: "embargo", title: "Arms embargo", desc: "Target's army weakens 15%, sanctions bite, relations with them fall.", hostile: true },
      { id: "nofly", title: "No-fly zone", desc: "Target's army weakens 8%, world relations rise.", hostile: true },
      { id: "aid", title: "Humanitarian aid package", desc: "Aid flows, approval and relations rise worldwide.", hostile: false },
      { id: "climate", title: "Climate fund", desc: "You fund it: treasury pays, the world applauds.", hostile: false },
      { id: "spacetreaty", title: "Space treaty", desc: "Peaceful orbit: relations rise, space projects quicken.", hostile: false }
    ];
    body.innerHTML =
      '<p class="sv7-note">' + (empire
        ? "Votes follow relations. A hostile great court can block you — win friends before you call the vote."
        : "Security Council: 15 seats, votes follow relations, and any P5 member (USA, China, Russia, UK, France) can veto a hostile resolution.") + "</p>" +
      '<label class="sv7-note">Target realm</label><select class="sv7-select" id="sv7-target">' +
      targets.map(function (c) {
        var rel = Math.round((g.relations && g.relations[c.id]) || 0);
        return '<option value="' + c.id + '">' + esc(c.name) + " · relations " + rel + "</option>";
      }).join("") + "</select><div id=\"sv7-res\"></div>";
    var wrap = body.querySelector("#sv7-res");
    resolutions.forEach(function (r) {
      var row = document.createElement("div");
      row.className = "sv7-row";
      row.innerHTML = '<button class="sv7-act" type="button">Call vote</button><b>' +
        esc(r.title) + "</b><small>" + esc(r.desc) + '</small><div class="sv7-out"></div>';
      row.querySelector("button").addEventListener("click", function () {
        var targetId = body.querySelector("#sv7-target").value;
        var out = vote(g, r, targetId);
        row.querySelector(".sv7-out").innerHTML = '<div class="sv7-bar"><i style="width:' +
          out.support + '%"></i></div><small>' + esc(out.msg) + "</small>";
      });
      wrap.appendChild(row);
    });
    var sv = ensureSv7(clone(g));
    if (sv.votes && sv.votes.length) {
      var log = document.createElement("div");
      log.innerHTML = "<h4 style='margin:.6rem 0 .2rem'>Vote record</h4>" + sv.votes.slice(0, 6).map(function (v) {
        return '<p class="sv7-note">Day ' + v.day + " · " + esc(v.title) + " — <b>" +
          (v.passed ? "passed" : v.veto ? "vetoed by " + esc(v.veto) : "rejected") + "</b> (" + v.support + "%)</p>";
      }).join("");
      body.appendChild(log);
    }
  }
  function vote(g, r, targetId) {
    var p = packOf(g);
    var target = p.countries.find(function (c) { return c.id === targetId; });
    var relT = (g.relations && g.relations[targetId]) || 0;
    var friends = aliveTargets(g).slice(0, 15);
    var yes = 0;
    friends.forEach(function (c) {
      var rel = (g.relations && g.relations[c.id]) || 0;
      var score = rel + (r.hostile ? -relT * 0.6 : 18) + (Math.random() * 36 - 18);
      if (score > 0) yes++;
    });
    var support = Math.round(yes / Math.max(1, friends.length) * 100);
    var veto = null;
    if (g.packId === "modern" && r.hostile) {
      var P5 = ["usa", "china", "russia", "uk", "france"];
      for (var i = 0; i < P5.length; i++) {
        if (P5[i] === g.countryId || P5[i] === targetId) continue;
        if (((g.relations && g.relations[P5[i]]) || 0) < -38) {
          var pc = p.countries.find(function (c) { return c.id === P5[i]; });
          veto = pc ? pc.name : P5[i];
          break;
        }
      }
    }
    var passed = !veto && support >= 55;
    var msg;
    applyMain(function (gm) {
      var sv = ensureSv7(gm);
      sv.votes.unshift({ day: gm.day, title: r.title + (target ? " — " + target.name : ""),
        passed: passed, veto: veto, support: support });
      sv.votes = sv.votes.slice(0, 12);
      if (passed) {
        sv.votesWon = (sv.votesWon || 0) + 1;
        if (r.id === "mandate" || r.id === "bless") {
          gm.approval = clampN(gm.approval + 3, 0, 100);
          if (r.id === "bless") gm.army = (gm.army || 0) + 3;
          Object.keys(gm.relations).forEach(function (id) {
            if (id !== gm.countryId && id !== targetId)
              gm.relations[id] = clampN((gm.relations[id] || 0) + 4, -100, 100);
          });
          gm.news.unshift("Council mandate granted against " + (target ? target.name : "the target"));
        } else if (r.id === "embargo" || r.id === "nofly") {
          var cut = r.id === "embargo" ? 0.85 : 0.92;
          if (gm.aiArmy && gm.aiArmy[targetId]) gm.aiArmy[targetId] = Math.max(2, gm.aiArmy[targetId] * cut);
          gm.sanctions = gm.sanctions || [];
          if (r.id === "embargo" && gm.sanctions.indexOf(targetId) < 0) gm.sanctions.push(targetId);
          gm.relations[targetId] = clampN((gm.relations[targetId] || 0) - 18, -100, 100);
          gm.news.unshift((r.id === "embargo" ? "Arms embargo on " : "No-fly zone over ") + (target ? target.name : ""));
        } else if (r.id === "tribute") {
          var amt = 14 + Math.random() * 18;
          gm.treasury += amt;
          gm.news.unshift("Council tribute reaches the treasury");
        } else if (r.id === "climate") {
          gm.treasury = Math.max(0, gm.treasury - 18);
          gm.approval = clampN(gm.approval + 4, 0, 100);
          Object.keys(gm.relations).forEach(function (id) {
            if (id !== gm.countryId) gm.relations[id] = clampN((gm.relations[id] || 0) + 5, -100, 100);
          });
          gm.news.unshift("Climate fund approved — the world applauds");
        } else if (r.id === "spacetreaty") {
          if (sv.project) sv.project.daysLeft = Math.max(1, Math.round(sv.project.daysLeft * 0.85));
          Object.keys(gm.relations).forEach(function (id) {
            if (id !== gm.countryId) gm.relations[id] = clampN((gm.relations[id] || 0) + 4, -100, 100);
          });
          gm.news.unshift("Space treaty signed — orbit stays peaceful");
        } else {
          gm.treasury += r.id === "grain" ? 10 : 8;
          gm.approval = clampN(gm.approval + 3, 0, 100);
          gm.stability = clampN((gm.stability || 62) + 3, 0, 100);
          Object.keys(gm.relations).forEach(function (id) {
            if (id !== gm.countryId) gm.relations[id] = clampN((gm.relations[id] || 0) + 4, -100, 100);
          });
          gm.news.unshift(r.title + " — approved by the council");
        }
      } else {
        gm.approval = clampN(gm.approval - 1, 0, 100);
        gm.news.unshift(r.title + (veto ? " vetoed by " + veto : " rejected by the council"));
      }
    });
    if (veto) msg = "🛑 Vetoed by " + veto + " (" + support + "% support). Warm relations above −38 to lift the veto.";
    else if (passed) msg = "✅ Passed with " + support + "% support. Consequences are already in your treasury, army and relations.";
    else msg = "❌ Rejected at " + support + "% (needs 55%). Improve relations, then call it again.";
    checkAchievements(game());
    return { support: support, msg: msg };
  }

  /* ---------- laws ---------- */
  function renderLaws(body, g) {
    var empire = g.packId !== "modern";
    var list = empire ? LAWS.empire : LAWS.modern;
    var sv = ensureSv7(clone(g));
    var me = meOf(g);
    body.innerHTML = '<p class="sv7-note">Every law is a trade-off that bites monthly. Conflicting laws cannot stand together; repealing starts a 90-day cooldown.</p>';
    list.forEach(function (law) {
      var on = sv.laws.indexOf(law.id) >= 0;
      var conflictOn = law.conflict && sv.laws.indexOf(law.conflict) >= 0;
      var cd = (sv.lawCooldown[law.id] || 0) > g.day;
      var cost = Math.round((me ? me.gdp : 500) * law.cost);
      var row = document.createElement("div");
      row.className = "sv7-row";
      row.innerHTML = '<button class="sv7-act' + (on ? " danger" : "") + '" type="button"' +
        ((!on && (conflictOn || cd)) ? " disabled" : "") + ">" + (on ? "Repeal" : "Enact") + "</button><b>" +
        esc(law.name) + (on ? " ✓" : "") + "</b><small>" + esc(law.desc) +
        (on ? "" : " Enactment: " + money(g, cost) + ".") +
        (conflictOn && !on ? " Blocked by a conflicting law." : "") +
        (cd && !on ? " Cooldown until day " + sv.lawCooldown[law.id] + "." : "") + "</small>";
      row.querySelector("button").addEventListener("click", function () {
        var res = applyMain(function (gm) {
          var s2 = ensureSv7(gm);
          var me2 = meOf(gm);
          var c2 = Math.round((me2 ? me2.gdp : 500) * law.cost);
          if (on) {
            s2.laws = s2.laws.filter(function (x) { return x !== law.id; });
            s2.lawCooldown[law.id] = gm.day + 90;
            gm.news.unshift("Law repealed: " + law.name);
            return "Repealed: " + law.name;
          }
          if (gm.treasury < c2) return "Not enough in the treasury for " + law.name;
          gm.treasury -= c2;
          s2.laws.push(law.id);
          gm.news.unshift("Law enacted: " + law.name);
          return "Enacted: " + law.name + " — it bites monthly from now";
        });
        if (typeof res === "string") toast(res);
        setTimeout(function () { checkAchievements(game()); openPanel("laws"); }, 380);
      });
      body.appendChild(row);
    });
  }

  /* ---------- timeline ---------- */
  function renderTimeline(body, g) {
    var chain = TIMELINES[g.packId] || [];
    var sv = ensureSv7(clone(g));
    body.innerHTML = '<p class="sv7-note">History moves whether you watch or not. Events fire on their day and write into your reign.</p>' +
      chain.map(function (e) {
        var seen = sv.timelineSeen.indexOf(e.title) >= 0;
        var due = g.day >= e.day;
        return '<div class="sv7-row"><b>' + e.year + " · " + esc(e.title) + (seen ? " ✓" : due ? " ●" : "") +
          "</b><small>" + esc(e.body) + (seen ? "" : " (day " + e.day + ")") + "</small></div>";
      }).join("");
  }

  /* ---------- space / ambition ---------- */
  function renderProject(body, g) {
    var empire = g.packId !== "modern";
    var list = empire ? PROJECTS.empire : PROJECTS.modern;
    var sv = ensureSv7(clone(g));
    var me = meOf(g);
    body.innerHTML = '<p class="sv7-note">' + (empire
      ? "Great works of the age. Each takes years and a fortune; each makes your court the envy of rivals."
      : "The space endgame: satellite, station, Moon, Mars ark. Fund one at a time; progress runs with the calendar.") + "</p>";
    list.forEach(function (pr, ix) {
      var done = sv.projectsDone.indexOf(pr.id) >= 0;
      var active = sv.project && sv.project.id === pr.id;
      var locked = ix > 0 && sv.projectsDone.indexOf(list[ix - 1].id) < 0;
      var cost = Math.round((me ? me.gdp : 500) * pr.cost);
      var row = document.createElement("div");
      row.className = "sv7-row";
      var pct = active ? Math.round((1 - sv.project.daysLeft / pr.days) * 100) : done ? 100 : 0;
      row.innerHTML = (done ? "" : '<button class="sv7-act" type="button"' +
        ((locked || sv.project) ? " disabled" : "") + ">" + (active ? "Building…" : "Fund it") + "</button>") +
        "<b>" + esc(pr.name) + (done ? " ✓" : locked ? " 🔒" : "") + "</b><small>" + esc(pr.desc) +
        (done ? "" : " Cost " + money(g, cost) + " · " + pr.days + " days.") + "</small>" +
        (active || done ? '<div class="sv7-bar"><i style="width:' + pct + '%"></i></div><small>' +
          (done ? "Complete." : sv.project.daysLeft + " days to launch / completion.") + "</small>" : "");
      var btn = row.querySelector("button");
      if (btn) btn.addEventListener("click", function () {
        var res = applyMain(function (gm) {
          var s2 = ensureSv7(gm);
          var me2 = meOf(gm);
          var c2 = Math.round((me2 ? me2.gdp : 500) * pr.cost);
          if (s2.project) return "Another project is already under way";
          if (gm.treasury < c2) return "Not enough in the treasury for " + pr.name;
          gm.treasury -= c2;
          s2.project = { id: pr.id, name: pr.name, daysLeft: pr.days, total: pr.days };
          gm.news.unshift("Project funded: " + pr.name);
          return pr.name + " funded — " + pr.days + " days to completion";
        });
        if (typeof res === "string") toast(res);
        setTimeout(function () { openPanel("project"); }, 380);
      });
      body.appendChild(row);
    });
  }

  /* ---------- save slots ---------- */
  function readSaves() {
    try { return JSON.parse(localStorage.getItem("sovereign-homescreen-saves-v1") || "{}"); }
    catch (e) { return {}; }
  }
  function renderSaves(body, g) {
    var saves = readSaves();
    var slots = Object.keys(saves).sort(function (a, b) { return Number(a) - Number(b); });
    body.innerHTML = '<p class="sv7-note">Slots 1–5 are the era campaigns. Copy your current reign into a spare slot (21–25) to keep parallel histories; every slot appears as a Continue card on the home screen.</p>';
    if (!slots.length) body.innerHTML += '<p class="sv7-note">No saves yet.</p>';
    slots.forEach(function (slot) {
      var st = null;
      try { st = JSON.parse(saves[slot].state); } catch (e) {}
      var p = st && packs[st.packId];
      var c = p && p.countries.find(function (x) { return x.id === st.countryId; });
      var row = document.createElement("div");
      row.className = "sv7-row";
      row.innerHTML = '<button class="sv7-act danger" type="button">Delete</button><b>Slot ' + slot +
        " · " + esc(p ? p.label : (st && st.packId) || "?") + "</b><small>" +
        esc(c ? c.name : "") + (st ? " · day " + st.day + " · treasury " + Math.round(st.treasury) : "") +
        "<br>" + esc(saves[slot].updatedAt || "") + "</small>";
      var armed = false;
      row.querySelector("button").addEventListener("click", function (e) {
        if (!armed) { armed = true; e.target.textContent = "Tap again to delete"; return; }
        var s2 = readSaves(); delete s2[slot];
        try { localStorage.setItem("sovereign-homescreen-saves-v1", JSON.stringify(s2)); } catch (err) {}
        toast("Slot " + slot + " deleted");
        openPanel("saves");
      });
      body.appendChild(row);
    });
    if (g) {
      [21, 22, 23, 24, 25].forEach(function (slot) {
        var row = document.createElement("div");
        row.className = "sv7-row";
        row.innerHTML = '<button class="sv7-act" type="button">Copy reign here</button><b>Spare slot ' +
          slot + (saves[slot] ? " (occupied — will overwrite)" : " (empty)") + "</b><small>Snapshot of your current campaign, day " + g.day + ".</small>";
        row.querySelector("button").addEventListener("click", function () {
          var live = game(); if (!live) return;
          var s2 = readSaves();
          var snap = clone(live); snap.savedAt = Date.now();
          s2[String(slot)] = { state: JSON.stringify(snap), updatedAt: new Date().toISOString() };
          try { localStorage.setItem("sovereign-homescreen-saves-v1", JSON.stringify(s2)); } catch (err) {}
          toast("Reign copied to slot " + slot + " — find it under Continue on the home screen");
          openPanel("saves");
        });
        body.appendChild(row);
      });
    }
  }

  /* ---------- settings ---------- */
  function renderSettings(body) {
    function row(label, desc, control) {
      return '<div class="sv7-row">' + control + "<b>" + label + "</b><small>" + desc + "</small></div>";
    }
    body.innerHTML =
      row("Era music", "Ney & kudum in Empire, pulse in Modern.",
        '<button class="sv7-act" data-set="music" type="button">' + (settings.music ? "On" : "Off") + "</button>") +
      row("Sound effects", "Clicks, drums and cannon.",
        '<button class="sv7-act" data-set="sfx" type="button">' + (settings.sfx ? "On" : "Off") + "</button>") +
      row("Labels", "Realm names on the map and rail labels.",
        '<button class="sv7-act" data-set="labels" type="button">' + (settings.labels ? "On" : "Off") + "</button>") +
      row("Graphics quality", "Low kills animation, shadows and the minimap for older phones. The map still renders only when it changes.",
        '<button class="sv7-act" data-set="quality" type="button">' +
        settings.quality.charAt(0).toUpperCase() + settings.quality.slice(1) + "</button>") +
      '<p class="sv7-note">Build v-passc-9 · 1299 and 1566 playable · fleets · spies · crises · tolls · wonders · hotseat</p>';
    body.querySelectorAll("[data-set]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.dataset.set;
        if (k === "quality") {
          settings.quality = settings.quality === "high" ? "balanced"
            : settings.quality === "balanced" ? "low" : "high";
        } else {
          settings[k] = !settings[k];
          if (k === "music" && window.__SV_MUSIC__) window.__SV_MUSIC__.set(settings.music);
        }
        saveSettings(); applySettings();
        openPanel("settings");
      });
    });
  }

  /* ---------- honours ---------- */
  function renderHonours(body) {
    var got = ACHIEVEMENTS.filter(function (a) { return ach[a.id]; }).length;
    body.innerHTML = '<p class="sv7-note">' + got + " of " + ACHIEVEMENTS.length +
      " honours earned across all your reigns.</p>" +
      ACHIEVEMENTS.map(function (a) {
        return '<div class="sv7-row"><b>' + (ach[a.id] ? "🏆 " : "🔒 ") + esc(a.name) +
          "</b><small>" + esc(a.desc) + "</small></div>";
      }).join("");
  }

  /* ================= map detail pass ================= */
  var RANGES = [
    ["ALPS", 10, 46.6], ["TAURUS", 33, 37.2], ["ZAGROS", 48, 33.5], ["ATLAS", -6, 31.5],
    ["HINDU KUSH", 71, 36.3], ["HIMALAYAS", 84, 28.2], ["ANDES", -70, -22],
    ["ROCKIES", -110, 44], ["CARPATHIANS", 25, 47.5], ["CAUCASUS", 44, 42.8],
    ["PYRENEES", 0.5, 42.7], ["ETHIOPIAN HIGHLANDS", 38.5, 9.5]
  ];
  var RIVERS = [
    ["Danube", 21, 44.8], ["Nile", 32.5, 22], ["Euphrates", 40, 35.5],
    ["Indus", 70, 28], ["Niger", 2, 13.5], ["Volga", 48, 54], ["Rhine", 6.8, 50.5]
  ];
  var ROUTES = [
    [[28.97, 41.01], [44.8, 41.7], [62.2, 34.35], [77.2, 28.6]],
    [[31.24, 30.06], [12.5, 41.9], [2.35, 48.86]],
    [[-8.4, 11.4], [-0.05, 16.27], [31.24, 30.06]],
    [[28.97, 41.01], [19.04, 47.5], [16.37, 48.21]],
    [[44.8, 41.7], [46.29, 38.08], [51.39, 35.69]]
  ];
  var PORTS = [[28.97, 41.01], [12.34, 45.44], [-9.14, 38.72], [31.24, 30.06],
    [36.3, 33.5], [44.8, 41.7], [-0.13, 51.51], [72.8, 19.1], [14.25, -6.27]];
  var lastOverlay = 0;
  function mapOverlay(d) {
    if (settings.quality === "low") return;
    var now = performance.now();
    if (now - lastOverlay < 24) return;
    lastOverlay = now;
    var api = window.__SV_MAP_API__;
    if (!api || !api.camera) return;
    var cam = api.camera();
    if (!cam || cam.z < 3.4) return;
    var W = cam.w, H = cam.h;
    function X(lon) { return W / 2 + (lon - cam.lon) * cam.z; }
    function Y(lat) { return H / 2 - (lat - cam.lat) * cam.z; }
    function on(lon, lat) {
      var x = X(lon), y = Y(lat);
      return x > 66 && x < W - 26 && y > 70 && y < H - 92 ? [x, y] : null;
    }
    d.save();
    /* trade routes: dashed gold roads of silk, salt and grain */
    d.strokeStyle = "rgba(160,110,30,0.5)"; d.lineWidth = 1.6; d.setLineDash([5, 5]);
    ROUTES.forEach(function (route) {
      d.beginPath();
      route.forEach(function (pt, i) {
        var x = X(pt[0]), y = Y(pt[1]);
        if (i === 0) d.moveTo(x, y); else d.lineTo(x, y);
      });
      d.stroke();
    });
    d.setLineDash([]);
    /* ports: anchor rings */
    PORTS.forEach(function (pt) {
      var p = on(pt[0], pt[1]); if (!p) return;
      d.strokeStyle = "rgba(20,80,110,0.85)"; d.lineWidth = 1.6;
      d.beginPath(); d.arc(p[0], p[1], 4.4, 0, 6.29); d.stroke();
      d.fillStyle = "#fff8e2";
      d.beginPath(); d.arc(p[0], p[1], 1.8, 0, 6.29); d.fill();
    });
    /* mountain ranges: peak glyphs + names when zoomed */
    RANGES.forEach(function (r) {
      var p = on(r[1], r[2]); if (!p) return;
      d.fillStyle = "rgba(96,74,44,0.85)";
      [-9, 0, 9].forEach(function (dx, i) {
        var h = i === 1 ? 11 : 8;
        d.beginPath();
        d.moveTo(p[0] + dx - 6, p[1] + 4);
        d.lineTo(p[0] + dx, p[1] + 4 - h);
        d.lineTo(p[0] + dx + 6, p[1] + 4);
        d.closePath(); d.fill();
        d.fillStyle = "rgba(255,252,240,0.95)";
        d.beginPath();
        d.moveTo(p[0] + dx - 2.2, p[1] + 4 - h + 3.4);
        d.lineTo(p[0] + dx, p[1] + 4 - h);
        d.lineTo(p[0] + dx + 2.2, p[1] + 4 - h + 3.4);
        d.closePath(); d.fill();
        d.fillStyle = "rgba(96,74,44,0.85)";
      });
      if (settings.labels && cam.z > 4.6) {
        d.font = "800 9.5px Cinzel, Georgia, serif";
        d.textAlign = "center"; d.textBaseline = "middle";
        d.lineWidth = 3; d.strokeStyle = "rgba(255,250,230,0.9)";
        d.strokeText(r[0], p[0], p[1] + 13);
        d.fillStyle = "#5e4a24"; d.fillText(r[0], p[0], p[1] + 13);
      }
    });
    /* river names */
    if (settings.labels && cam.z > 5.2) {
      d.font = "italic 800 10px Georgia, serif";
      d.textAlign = "center"; d.textBaseline = "middle";
      RIVERS.forEach(function (r) {
        var p = on(r[1], r[2]); if (!p) return;
        d.lineWidth = 3; d.strokeStyle = "rgba(230,245,255,0.9)";
        d.strokeText(r[0], p[0], p[1]);
        d.fillStyle = "#14507a"; d.fillText(r[0], p[0], p[1]);
      });
    }
    d.restore();
  }
  var origCurved = window.__SV_CURVED__;
  window.__SV_CURVED__ = function (d, L, x, y) {
    try { mapOverlay(d); } catch (e) {}
    if (!settings.labels) return;
    if (origCurved) origCurved(d, L, x, y);
    else { d.strokeText(L.text, x, y); d.fillText(L.text, x, y); }
  };

  /* ================= slow watcher: laws, projects, timeline, honours ================= */
  var watcherKey = "";
  function watcher() {
    if (document.hidden) return;
    var g = game();
    if (!g || !packOf(g)) return;
    checkAchievements(g);
    var sv = g.sv7;
    var key = g.packId + ":" + g.countryId;
    if (key !== watcherKey) { watcherKey = key; }
    var chain = TIMELINES[g.packId] || [];
    var due = chain.find(function (e) {
      return g.day >= e.day && (!sv || sv.timelineSeen.indexOf(e.title) < 0);
    });
    if (due && !modal) {
      applyMain(function (gm) {
        var s2 = ensureSv7(gm);
        if (s2.timelineSeen.indexOf(due.title) < 0) s2.timelineSeen.push(due.title);
        var fx = due.fx || {};
        if (fx.treasury) gm.treasury = Math.max(0, gm.treasury + fx.treasury * 220);
        if (fx.approval) gm.approval = clampN(gm.approval + fx.approval, 0, 100);
        if (fx.stability) gm.stability = clampN((gm.stability || 62) + fx.stability, 0, 100);
        if (fx.army) gm.army = Math.max(1, (gm.army || 0) + fx.army);
        gm.news.unshift(due.year + ": " + due.title);
      });
      var b = bridge(); if (b && b.setSpeed) b.setSpeed(0);
      modal = document.createElement("div");
      modal.className = "sv7-modal";
      modal.innerHTML = '<div class="sv7-card" role="dialog" aria-label="Historical event">' +
        "<h3>📜 " + due.year + " · " + esc(due.title) + "</h3><p style='line-height:1.5'>" +
        esc(due.body) + '</p><button class="sv7-act" type="button" style="float:none">So it is written</button></div>';
      document.body.appendChild(modal);
      modal.querySelector("button").addEventListener("click", closePanel);
      return;
    }
    /* monthly tick for laws + project progress, by elapsed game days */
    if (!sv) {
      applyMain(function (gm) { ensureSv7(gm).lastTickDay = gm.day; });
      return;
    }
    var elapsed = g.day - (sv.lastTickDay || 0);
    if (elapsed >= 30) {
      var months = Math.floor(elapsed / 30);
      var empire = g.packId !== "modern";
      var catalogue = empire ? LAWS.empire : LAWS.modern;
      var projects = empire ? PROJECTS.empire : PROJECTS.modern;
      applyMain(function (gm) {
        var s2 = ensureSv7(gm);
        var me = meOf(gm);
        var gdp = me ? me.gdp : 500;
        for (var m = 0; m < months; m++) {
          s2.laws.forEach(function (id) {
            var law = catalogue.find(function (l) { return l.id === id; });
            if (!law) return;
            var fx = law.fx;
            if (fx.inc) gm.treasury = Math.max(0, gm.treasury + fx.inc * gdp / 12);
            if (fx.approval) gm.approval = clampN(gm.approval + fx.approval, 0, 100);
            if (fx.stability) gm.stability = clampN((gm.stability || 62) + fx.stability, 0, 100);
            if (fx.army) gm.army = Math.max(1, (gm.army || 0) + fx.army);
            if (fx.rel) Object.keys(gm.relations).forEach(function (rid) {
              if (rid !== gm.countryId)
                gm.relations[rid] = clampN((gm.relations[rid] || 0) + fx.rel, -100, 100);
            });
          });
        }
        if (s2.project) {
          s2.project.daysLeft -= months * 30;
          if (s2.project.daysLeft <= 0) {
            var pr = projects.find(function (x) { return x.id === s2.project.id; });
            s2.projectsDone.push(s2.project.id);
            gm.news.unshift("Completed: " + s2.project.name);
            if (pr && pr.fx) {
              gm.approval = clampN(gm.approval + (pr.fx.approval || 0), 0, 100);
              Object.keys(gm.relations).forEach(function (rid) {
                if (rid !== gm.countryId)
                  gm.relations[rid] = clampN((gm.relations[rid] || 0) + (pr.fx.rel || 0), -100, 100);
              });
            }
            s2.project = null;
            return "🎉 Project complete — the realm celebrates";
          }
        }
        s2.lastTickDay = (s2.lastTickDay || 0) + months * 30;
      });
      checkAchievements(game());
    }
  }
  setInterval(watcher, 2600);

  /* ================= entry button in the tools stack ================= */
  function mountButton() {
    if (document.getElementById("sv7-btn")) return true;
    var tools = document.getElementById("sv6-tools");
    if (!tools) return false;
    var btn = document.createElement("button");
    btn.id = "sv7-btn"; btn.type = "button";
    btn.textContent = "⚖ Council & Realm";
    btn.addEventListener("click", function () { openPanel("council"); });
    tools.appendChild(btn);
    return true;
  }
  if (!mountButton()) {
    var tries = 0;
    var mountTimer = setInterval(function () {
      if (mountButton() || ++tries > 30) clearInterval(mountTimer);
    }, 500);
  }
  applySettings();
  if (settings.music && window.__SV_MUSIC__) {
    document.addEventListener("pointerdown", function once() {
      document.removeEventListener("pointerdown", once);
      if (settings.music) window.__SV_MUSIC__.set(true);
    });
  }

  window.__SOVEREIGN_PASSC7__ = {
    stamp: "v-passc-7",
    eras: Object.keys(packs),
    realms1481: packs.e1481 ? packs.e1481.countries.length : 0,
    realms1512: packs.e1512 ? packs.e1512.countries.length : 0,
    openPanel: openPanel,
    settings: settings,
    achievements: ach
  };
})();
