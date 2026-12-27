
/* SOVEREIGN v-passc-11 — Loop 11: Mongol 1206 (Temujin proclaimed Genghis
   Khan) + Mughal 1526 (Babur at Panipat) + British 1800 (George III,
   Napoleon First Consul, East India Company) playable; colonial exploration
   fleets that reveal terra incognita and found outposts; industrial
   revolution (factories, railways, telegraph) for the 1800s; Great War
   trench fronts with entrenchment and offensives; AI coalitions that form
   against a blobbing player; difficulty settings (Story/Normal/Hard/
   Legendary) with real monthly effects; cloud-save export/import code
   (copyable SOV11. string, no zip, no download); map loop overlay
   (exploration routes, rail lines, factory smoke, trench zigzags) drawn
   render-on-camera-change, pointer-events none, one slow watcher. */
(function () {
  "use strict";
  var packs = window.C3 || {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function bridge() { return window.__SOVEREIGN_BRIDGE__ || null; }
  function game() { var b = bridge(); return b && b.get ? b.get() : null; }
  function packOf(g) { return g && packs[g.packId] ? packs[g.packId] : null; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function applyMain(fn) { var b = bridge(); return b && b.get && b.get() ? b.apply(fn) : null; }
  function byId(pack, id) { return pack ? pack.countries.find(function (c) { return c.id === id; }) : null; }
  function meOf(g) { var p = packOf(g); return p ? byId(p, g.countryId) : null; }
  function aliveList(g) {
    var p = packOf(g); if (!p) return [];
    return p.countries.filter(function (c) {
      return c.id !== g.countryId && c.regions.some(function (r) { return (g.owners || {})[r.id] === c.id; });
    });
  }
  function regionsHeld(g, id) { return Object.keys(g.owners || {}).filter(function (k) { return g.owners[k] === id; }).length; }
  function totalRegions(g) { var p = packOf(g); return p ? p.countries.reduce(function (a, c) { return a + c.regions.length; }, 0) : 1; }
  function capital(packId, id) { try { return window.y1(packId, id); } catch (e) { return ["Capital", 0, 0]; } }
  function money(g, v) {
    var b = bridge(), p = packOf(g);
    if (b && b.money && p) return b.money(p, v, g.countryId);
    return Math.round(v * 1000).toLocaleString("en-US");
  }
  function yearOf(g) { var p = packOf(g); return (p ? p.startYear : 1453) + Math.floor((g.day || 0) / 365); }

  /* ============ culture law for the new courts ============ */
  var TERMS11 = {
    "e1206:timurids": { court: "Kurultai", courtTitle: "The Kurultai", advisor: "Chief Noyan", address: "Great Khan", currency: "silver balish", rail: "Kurultai", council: "Kurultai of Khans" },
    "e1206:aqqoyunlu": { court: "Divan of Khwarazm", courtTitle: "The Shah's Divan", advisor: "Wazir", address: "Your Majesty", currency: "dinar", rail: "Divan", council: "Council of Sovereigns" },
    "e1206:ottoman": { court: "Divan of Rum", courtTitle: "The Sultan's Divan", advisor: "Wazir", address: "My Sultan", currency: "dirham", rail: "Divan", council: "Council of Sovereigns" },
    "e1206:mamluks": { court: "Ayyubid Divan", courtTitle: "The Sultan's Divan", advisor: "Wazir", address: "My Sultan", currency: "dinar", rail: "Divan", council: "Council of Sovereigns" },
    "e1206:byzantium": { court: "Imperial Court", courtTitle: "Imperial Court", advisor: "Megas Logothetes", address: "Your Imperial Majesty", currency: "hyperpyron", rail: "Court", council: "Council of Sovereigns" },
    "e1526:babur": { court: "Imperial Divan", courtTitle: "The Padishah's Divan", advisor: "Wazir", address: "Padishah", currency: "rupee", rail: "Divan", council: "Divan of Sovereigns" },
    "e1526:lodi": { court: "Sultan's Divan", courtTitle: "The Sultan's Divan", advisor: "Wazir", address: "My Sultan", currency: "tanka", rail: "Divan", council: "Council of Sovereigns" },
    "e1800:uk": { court: "Privy Council", courtTitle: "Privy Council", advisor: "Prime Minister", address: "Your Majesty", currency: "pound sterling", rail: "Council", council: "Council of Sovereigns" },
    "e1800:india": { court: "Governor-General's Council", courtTitle: "The Council at Calcutta", advisor: "Governor-General", address: "Your Excellency", currency: "rupee", rail: "Council", council: "Council of Sovereigns" },
    "e1800:france": { court: "Council of State", courtTitle: "Conseil d'État", advisor: "First Consul's Minister", address: "Citizen First Consul", currency: "franc", rail: "Council", council: "Council of Sovereigns" },
    "e1800:germany": { court: "Royal Cabinet", courtTitle: "The King's Cabinet", advisor: "Chief Minister", address: "Your Majesty", currency: "thaler", rail: "Cabinet", council: "Council of Sovereigns" },
    "e1800:x040": { court: "Imperial Court", courtTitle: "Imperial Court", advisor: "State Chancellor", address: "Your Imperial Majesty", currency: "florin", rail: "Court", council: "Council of Sovereigns" },
    "e1800:russia": { court: "Imperial Court", courtTitle: "Imperial Court", advisor: "Chancellor", address: "Your Imperial Majesty", currency: "ruble", rail: "Court", council: "Council of Sovereigns" },
    "e1800:ottoman": { court: "Imperial Divan", courtTitle: "The Imperial Divan", advisor: "Grand Vizier", address: "My Sultan", currency: "kuruş", rail: "Divan", council: "Divan of Sovereigns" },
    "e1800:usa": { court: "Cabinet", courtTitle: "The Cabinet", advisor: "Secretary of State", address: "Mr President", currency: "dollar", rail: "Cabinet", council: "Council of Sovereigns" }
  };
  var origTerms = window.__SV_T;
  window.__SV_T = function (id) {
    var g = game(), pid = g && g.packId;
    if (pid && TERMS11[pid + ":" + id]) return TERMS11[pid + ":" + id];
    if (pid === "e1800") return { court: "Royal Council", courtTitle: "Royal Council", advisor: "Chief Minister", address: "Your Majesty", currency: "coin", rail: "Council", council: "Council of Sovereigns" };
    return origTerms ? origTerms(id)
      : { court: "Royal Council", courtTitle: "Royal Council", advisor: "Chancellor", address: "Your Majesty", currency: "ducat", rail: "Council", council: "Council of Sovereigns" };
  };

  /* ============ era construction helpers ============ */
  function rule(c, name, ruler, title, reign, hook, reputation, pop, gdp, army, mission) {
    if (!c) return c;
    if (name) c.name = name;
    if (ruler) c.ruler = ruler;
    if (title) c.title = title;
    if (reign) c.reign = reign;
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
  function fixEvents(pack, years, toYear) {
    (pack.events || []).forEach(function (e) {
      years.forEach(function (y) {
        e.body = String(e.body || "").split(y).join(toYear);
        e.title = String(e.title || "").split(y).join(toYear);
      });
    });
  }
  function sortFirst(pack, order) {
    pack.countries.sort(function (a, b) {
      var ia = order.indexOf(a.id), ib = order.indexOf(b.id);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  }

  /* ============ 1206 · Mongol Empire ============ */
  if (packs.e1299 && !packs.e1206) {
    var p06 = clone(packs.e1299);
    p06.id = "e1206";
    p06.label = "1206 · Mongol Empire";
    p06.sub = "Temujin is proclaimed Genghis Khan on the Onon — the steppe unites, the world trembles";
    p06.startYear = 1206;
    p06.mapNote = "Stylised map of Eurasia, 1206 — horse archers, the Yassa, and no gunpowder yet in the west";
    p06.tradeGoods = "horses, furs, silk, silver and slaves";
    p06.research = [
      { id: "tumen06", name: "Tümen Organisation", desc: "Armies counted in tens, hundreds, thousands — discipline no feudal host can match.", days: 40 },
      { id: "yassa06", name: "The Yassa Law", desc: "One law for the steppe: theft punished, envoys sacred, merit above birth.", days: 45 },
      { id: "siege06", name: "Chinese Siege Engineers", desc: "Catapults, miners and fire-lances learned from the Jin frontier.", days: 55 },
      { id: "yam06", name: "Yam Relay Stations", desc: "Horse relays carry orders across a continent in days.", days: 50 },
      { id: "composite06", name: "Composite Bow & Remounts", desc: "Four horses per rider; the bow that outranges every knight.", days: 35 }];
    p06.units = {
      ottoman: [{ name: "Seljuk Ghulams", desc: "Slave-soldiers of Rum." },
        { name: "Turkmen Horse Archers", desc: "Frontier riders of Anatolia." },
        { name: "Mangonel Train", desc: "Stone-throwers of the sultanate." }],
      european: [{ name: "Knights & Men-at-Arms", desc: "Lance, mail and destrier." },
        { name: "Crossbow Company", desc: "Genoese and local crossbowmen." },
        { name: "Trebuchet Train", desc: "Siege engines of timber and rope." }],
      eastern: [{ name: "Keshig Guard", desc: "The Khan's own night-and-day guard." },
        { name: "Horse Archers of the Tümen", desc: "The finest cavalry on Earth." },
        { name: "Siege Engineers", desc: "Chinese artillerists in Mongol service." }],
      african: (p06.units && p06.units.african) || [] };
    rule(byId(p06, "timurids"), "Mongol Empire", "Temujin, Genghis Khan", "Great Khan", "1206–1227",
      "Orphaned, enslaved, betrayed — Temujin has united every tribe of the steppe. The Jin, Khwarazm and the Rus' do not yet know his name. They will.",
      "Genghis Khan, Ocean Ruler of the Mongols", 2, 420, 96,
      { title: "Punish Khwarazm", desc: "When envoys are murdered, answer with the whole steppe: take Persia from the Shah.", captureRegion: "aq-persia", captureFrom: "aqqoyunlu" });
    if (byId(p06, "timurids")) byId(p06, "timurids").culture = "eastern";
    renameRegion(byId(p06, "timurids"), "ti-transox", "Mongolian Steppe & the Onon");
    renameRegion(byId(p06, "timurids"), "ti-persia", "Western Steppe & the Irtysh");
    rule(byId(p06, "aqqoyunlu"), "Khwarazmian Empire", "Muhammad II", "Shah", "1200–1220",
      "The Shah rules from Samarkand to Isfahan and calls himself a second Alexander. His governor will murder a Mongol caravan — and doom an empire.",
      "Ala ad-Din Muhammad, Shah of Khwarazm", 12, 1100, 78,
      { title: "Master of the East", desc: "Hold Persia and Transoxiana against steppe and sultan alike." });
    renameRegion(byId(p06, "aqqoyunlu"), "aq-persia", "Persia & Samarkand");
    renameRegion(byId(p06, "aqqoyunlu"), "aq-west", "Eastern Anatolia Marches");
    rule(byId(p06, "ottoman"), "Seljuk Sultanate of Rum", "Kaykhusraw I", "Sultan", "1205–1211",
      "Kaykhusraw has retaken Konya and seized Antalya — Rum trades with Venice and Genoa while Nicaea watches.",
      "Ghiyath al-Din Kaykhusraw, Sultan of Rum", 3, 480, 46);
    renameRegion(byId(p06, "ottoman"), "ot-anatolia-w", "Konya & Western Anatolia");
    rule(byId(p06, "byzantium"), "Empire of Nicaea", "Theodore I Laskaris", "Emperor", "1205–1221",
      "Constantinople fell to the Fourth Crusade in 1204. Theodore holds Nicaea and calls himself emperor of the Romans in exile.",
      "Theodore Laskaris, emperor in exile at Nicaea", 4, 560, 44,
      { title: "Reclaim Constantinople", desc: "Outlast the Latin Empire and restore the Romans to their city." });
    renameRegion(byId(p06, "byzantium"), "ot-rumelia", "Thrace & the Latin Frontier");
    rule(byId(p06, "mamluks"), "Ayyubid Sultanate", "al-Adil I", "Sultan", "1200–1218",
      "Saladin's brother rules Egypt and Syria; the Fifth Crusade is being preached in Rome.",
      "Al-Adil, brother of Saladin, Sultan of Egypt", 8, 980, 68);
    rule(byId(p06, "moscow"), "Rus' Principalities", "Vsevolod the Big Nest", "Grand Prince", "1176–1212",
      "Vladimir-Suzdal is first among the Rus' princes — who feud endlessly and have never heard of the Mongols.",
      "Vsevolod III, Grand Prince of Vladimir", 5, 520, 48);
    rule(byId(p06, "hungary"), "Kingdom of Hungary", "Andrew II", "King", "1205–1235",
      "Andrew squanders the royal estates and dreams of crusade; the Golden Bull is coming.",
      "Andrew II of Hungary, the Jerusalemite", 2.2, 420, 46);
    rule(byId(p06, "wallachia"), "Serbia", "Stefan Nemanjić", "Grand Župan", "1196–1228",
      "Stefan balances Hungary, Bulgaria and Nicaea — and will win Serbia a crown and a church.",
      "Stefan the First-Crowned in waiting", 1.4, 300, 38);
    rule(byId(p06, "albania"), "Bulgarian Empire", "Kaloyan", "Tsar", "1197–1207",
      "Kaloyan crushed the Latin knights at Adrianople and captured their emperor. Tarnovo is mighty again.",
      "Kaloyan, slayer of Romans, Tsar of Bulgaria", 2, 380, 52);
    rule(byId(p06, "france"), "Kingdom of France", "Philip II Augustus", "King", "1180–1223",
      "Philip has seized Normandy from John Lackland and is building the Louvre. France rises.",
      "Philip Augustus, maker of France", 14, 1050, 66);
    rule(byId(p06, "england"), "Kingdom of England", "John Lackland", "King", "1199–1216",
      "John has lost Normandy, quarrels with the Pope, and squeezes his barons — Magna Carta is nine years away.",
      "John Lackland, king of England", 4, 580, 50);
    rule(byId(p06, "poland"), "Polish Duchies", "Leszek the White", "Duke", "1194–1227",
      "Poland is shattered among Piast dukes; Prussian pagans raid the north.",
      "Leszek the White, senior duke of Poland", 2.5, 400, 40);
    rule(byId(p06, "venice"), "Republic of Venice", "Pietro Ziani", "Doge", "1205–1229",
      "Venice took three-eighths of Byzantium in 1204 — Crete, the Aegean, a quarter and a half of Constantinople itself.",
      "Doge Pietro Ziani of the lagoon republic", 1.2, 600, 46);
    rule(byId(p06, "castile"), "Crown of Castile", "Alfonso VIII", "King", "1158–1214",
      "Alfonso gathers Christian Spain for the great reckoning with the Almohads at Las Navas.",
      "Alfonso VIII, king of Castile", 4.5, 560, 54);
    rule(byId(p06, "mali"), "Sosso Kingdom", "Sumanguru Kanté", "King", "c. 1200–1235",
      "The sorcerer-king of Sosso holds the Niger bend; a young exile named Sundiata is growing up far away.",
      "Sumanguru Kanté, king of Sosso", 3, 380, 44);
    rule(byId(p06, "songhai"), "Songhai of Gao", "Dia dynasty of Gao", "Dia", "c. 1206",
      "Gao on the Niger bend trades gold and slaves under Sosso's shadow.",
      "The Dia kings of Gao", 1.4, 230, 28);
    rule(byId(p06, "ethiopia"), "Ethiopian Empire", "Lalibela", "Emperor", "c. 1181–1221",
      "Lalibela carves churches from living rock — a new Jerusalem in the highlands.",
      "Gebre Mesqel Lalibela, saint-emperor", 5, 460, 46);
    fixEvents(p06, ["1299", "1453"], "1206");
    sortFirst(p06, ["timurids", "aqqoyunlu", "ottoman", "byzantium", "mamluks", "moscow", "france", "england", "hungary"]);
    packs.e1206 = p06;
  }

  /* ============ 1526 · Babur & Panipat ============ */
  if (packs.e1520 && !packs.e1526) {
    var p26 = clone(packs.e1520);
    p26.id = "e1526";
    p26.label = "1526 · Babur & Panipat";
    p26.sub = "Babur's cannon and tulughma against Ibrahim Lodi's elephants — and Suleiman at Mohács";
    p26.startYear = 1526;
    p26.mapNote = "Stylised map of Europe & Asia, 1526 — matchlocks, field cannon and the first Mughals";
    p26.tradeGoods = "spice, silk, horses, indigo and silver";
    p26.research = [
      { id: "tulughma26", name: "Tulughma & Field Cannon", desc: "Ustad Ali Quli's guns chained behind carts; wings wheel round the enemy rear — Panipat perfected.", days: 45 },
      { id: "matchlock26", name: "Matchlock Musketeers", desc: "Ottoman-trained tufangchis firing from behind the wagon laager.", days: 40 },
      { id: "mansab26", name: "Jagirs & Mansabs", desc: "Land grants bind Timurid, Afghan and Indian nobles to one throne.", days: 50 },
      { id: "gardens26", name: "Charbagh & Canals", desc: "Persian gardens and waterworks make Hindustan home.", days: 40 },
      { id: "diwan26", name: "Diwan & Revenue Registers", desc: "Count every village; tax the harvest, not the rumour.", days: 50 }];
    rule(byId(p26, "babur"), "Mughal Empire", "Zahiruddin Muhammad Babur", "Padishah", "1526–1530",
      "Descendant of Timur and Genghis, twice driven from Samarkand, master of Kabul — Babur has crossed the Indus. At Panipat his 12,000 faced Ibrahim Lodi's hundred thousand. Cannon decided.",
      "Babur, Tiger of Kabul, founder of the Mughals", 4, 700, 72,
      { title: "Take Delhi & Agra", desc: "Break the Lodi sultanate at Panipat and hold Hindustan against Rana Sanga.", captureRegion: "lo-delhi", captureFrom: "lodi" });
    rule(byId(p26, "lodi"), "Delhi Sultanate", "Ibrahim Lodi", "Sultan", "1517–1526",
      "Ibrahim's pride has alienated every Afghan noble in India; Daulat Khan Lodi himself invited Babur in.",
      "Ibrahim Lodi, last sultan of Delhi", 14, 1050, 88,
      { title: "Crush the Invader", desc: "Drown Babur's little army under elephants and numbers at Panipat." });
    renameRegion(byId(p26, "lodi"), "lo-delhi", "Delhi & Panipat");
    renameRegion(byId(p26, "lodi"), "lo-ganges", "Agra & the Ganges Plains");
    rule(byId(p26, "ottoman"), "Ottoman Empire", "Suleiman I", "Sultan", "1520–1566",
      "This very year Suleiman destroys Hungary at Mohács. Belgrade and Rhodes have fallen; Vienna is next.",
      "Suleiman the Magnificent, the Lawgiver", 24, 1950, 108,
      { title: "Break Hungary", desc: "Win at Mohács and open the road to Vienna.", captureRegion: "hu20-west", captureFrom: "hungary" });
    rule(byId(p26, "hungary"), "Kingdom of Hungary", "Louis II", "King", "1516–1526",
      "Young Louis rides to Mohács with a divided kingdom and an empty treasury.",
      "Louis II Jagiellon, king of Hungary and Bohemia", 3.5, 520, 56);
    rule(byId(p26, "habsburg"), "Habsburg Empire & Spain", "Charles V", "Emperor", "1519–1556",
      "Charles rules Spain, the Netherlands, Austria and America — and has just captured Francis I at Pavia.",
      "Charles V, emperor on whose lands the sun never sets", 20, 1700, 92);
    rule(byId(p26, "france"), "Kingdom of France", "Francis I", "King", "1515–1547",
      "Francis returns from captivity in Madrid swearing revenge on Charles — and courting Suleiman.",
      "Francis I, the Knight-King", 16, 1250, 72);
    rule(byId(p26, "england"), "Kingdom of England", "Henry VIII", "King", "1509–1547",
      "Henry still seeks a male heir and a way out of his marriage to Catherine of Aragon.",
      "Henry VIII, king of England", 4.5, 700, 54);
    rule(byId(p26, "safavid"), "Safavid Persia", "Tahmasp I", "Shah", "1524–1576",
      "A boy shah, Qizilbash regents, and Uzbeks raiding Khorasan — Persia holds its breath.",
      "Shah Tahmasp, son of Ismail", 9, 860, 64);
    rule(byId(p26, "portugal"), "Kingdom of Portugal", "John III", "King", "1521–1557",
      "Portuguese forts ring the Indian Ocean from Goa to Malacca; Brazil's sugar age begins.",
      "John III, the Pious, king of Portugal", 2, 640, 50);
    rule(byId(p26, "moscow"), "Grand Duchy of Moscow", "Vasily III", "Grand Prince", "1505–1533",
      "Vasily gathers the Rus' lands and eyes Kazan; the Third Rome idea stirs in the monasteries.",
      "Vasily III, gatherer of the Rus' lands", 6, 560, 58);
    rule(byId(p26, "papal"), "Papal States", "Clement VII", "Pope", "1523–1534",
      "Clement plays France against the Emperor — within a year imperial troops will sack Rome.",
      "Clement VII, Medici pope", 1.5, 460, 32);
    rule(byId(p26, "poland"), "Kingdom of Poland", "Sigismund I", "King", "1506–1548",
      "Sigismund the Old has just secularised Prussia; Kraków shines with Italian artists.",
      "Sigismund I the Old, king of Poland", 7, 680, 58);
    rule(byId(p26, "rhodes"), "Knights Hospitaller", "Philippe Villiers de L'Isle-Adam", "Grand Master", "1521–1534",
      "Driven from Rhodes by Suleiman in 1522, the Order wanders Europe seeking a new home — Malta awaits.",
      "L'Isle-Adam, Grand Master in exile", 0.3, 180, 24);
    rule(byId(p26, "venice"), "Republic of Venice", "Andrea Gritti", "Doge", "1523–1538",
      "Gritti rebuilds Venice in stone while Ottoman and Habsburg giants wrestle over Italy.",
      "Doge Andrea Gritti, builder of Venice", 2, 720, 48);
    rule(byId(p26, "mali"), "Mali Empire", "Mahmud III", "Mansa", "1496–1559",
      "Mali endures in the west while Songhai commands the Niger Bend.",
      "Mansa Mahmud III of a shrinking Mali", 4, 380, 40);
    rule(byId(p26, "songhai"), "Songhai Empire", "Askia Muhammad I", "Askia", "1493–1528",
      "Askia the Great, pilgrim and lawgiver, rules the Sudan from Gao to Timbuktu.",
      "Askia Muhammad, greatest of Songhai", 4.5, 640, 62);
    rule(byId(p26, "ethiopia"), "Ethiopian Empire", "Dawit II", "Emperor", "1508–1540",
      "Lebna Dengel's highland empire faces the Red Sea and rising Adal.",
      "Emperor Dawit II, called Lebna Dengel", 6.5, 520, 58);
    rule(byId(p26, "kongo"), "Kingdom of Kongo", "Afonso I", "Mani Kongo", "1509–1543",
      "Afonso builds a Christian kingdom in alliance — and tension — with Portugal.",
      "Mani Kongo Afonso, builder of churches and schools", 2.5, 340, 44);
    fixEvents(p26, ["1520"], "1526");
    sortFirst(p26, ["babur", "lodi", "ottoman", "habsburg", "safavid", "france", "england", "hungary"]);
    packs.e1526 = p26;
  }

  /* ============ 1800 · Britain & Napoleon ============ */
  if (packs.e1914 && !packs.e1800) {
    var p00 = clone(packs.e1914);
    p00.id = "e1800";
    p00.label = "1800 · Britain & Napoleon";
    p00.sub = "George III, the First Consul, the East India Company — steam, sail and revolution";
    p00.startYear = 1800;
    p00.mapNote = "Stylised world map, 1800 — empires, colonies and the first factories, borders simplified for play";
    p00.tradeGoods = "cotton, tea, sugar, coal, iron and opium";
    p00.research = [
      { id: "steam00", name: "Steam Engines & Mills", desc: "Watt engines drive the cotton mills of Manchester — industry is born.", days: 55 },
      { id: "rifle00", name: "Rifled Muskets & Shrapnel", desc: "Baker rifles and spherical case shot change the battlefield.", days: 45 },
      { id: "telegraph00", name: "Semaphore & Early Telegraph", desc: "Shutter towers flash orders from London to Portsmouth in minutes.", days: 40 },
      { id: "canal00", name: "Canals & Turnpikes", desc: "Coal moves cheap; markets knit together.", days: 50 },
      { id: "vacc00", name: "Vaccination & Hospitals", desc: "Jenner's cowpox against smallpox — the state's people live longer.", days: 40 },
      { id: "bank00", name: "National Debt & Banking", desc: "Funded debt lets Britain outspend France year after year.", days: 45 }];
    p00.buildings = [
      { id: "farm", name: "Enclosed Farms & Granaries", icon: "🌾", cost: 0.9, days: 20, desc: "Turnips, clover and four-course rotation.", effect: "+Food, +Approval" },
      { id: "factory", name: "Cotton Mills & Ironworks", icon: "🏭", cost: 2.2, days: 36, desc: "Steam looms and coke-smelted iron.", effect: "+Income, +Army" },
      { id: "power", name: "Coal Mines & Canals", icon: "⚡", cost: 2.4, days: 40, desc: "Black diamonds and the cuts that carry them.", effect: "+Energy, +Income" },
      { id: "hospital", name: "Infirmaries & Vaccination", icon: "🏥", cost: 1.6, days: 32, desc: "Jenner's gift against the smallpox.", effect: "+Health, +Approval" },
      { id: "school", name: "Academies & Universities", icon: "🎓", cost: 1.5, days: 40, desc: "Engineers, chemists and navigators.", effect: "+Education, faster research" },
      { id: "barracks", name: "Barracks & Depots", icon: "🪖", cost: 1.8, days: 26, desc: "Regulars drilled to the musketry manual.", effect: "+Army capacity" },
      { id: "fortress", name: "Martello Towers & Forts", icon: "🏰", cost: 2.0, days: 50, desc: "Coastal towers against French invasion barges.", effect: "+Defence, +Stability" },
      { id: "foundry", name: "Cannon Foundries", icon: "🔥", cost: 2.2, days: 44, desc: "Carronades and brass nine-pounders.", effect: "+Army strength in sieges" },
      { id: "shipyard", name: "Royal Dockyards", icon: "⚓", cost: 2.6, days: 55, desc: "Ships of the line from Portsmouth and Plymouth.", effect: "+Fleet, +Trade" },
      { id: "palace", name: "Capital & Monuments", icon: "🕌", cost: 2.4, days: 60, desc: "Palaces, parliaments and victory columns.", effect: "++Legitimacy" }];
    p00.units = {
      ottoman: [{ name: "Nizam-i Cedid Infantry", desc: "Selim III's new-model troops, drilled in the European fashion." },
        { name: "Janissary Orta", desc: "The old household corps — proud, political, fading." },
        { name: "Siege & Field Artillery", desc: "French-trained gunners of the Tophane." }],
      european: [{ name: "Line Infantry Battalion", desc: "Brown Bess muskets, two ranks, three rounds a minute." },
        { name: "Heavy Cavalry", desc: "Cuirassiers and dragoons for the decisive charge." },
        { name: "Horse Artillery", desc: "Guns that gallop with the cavalry." }],
      eastern: [{ name: "Sepoy Battalions", desc: "Company infantry drilled to European manuals." },
        { name: "Sowar Cavalry", desc: "Indian horsemen of the plains." },
        { name: "Field Artillery", desc: "Galloper guns and howitzers." }],
      african: [{ name: "Askari & Levy Battalions", desc: "Colonial infantry." },
        { name: "Mounted Rifles", desc: "Horsemen of the savanna." },
        { name: "Mountain Guns", desc: "Pack artillery." }],
      modern: [{ name: "Infantry Division", desc: "Boots on the ground." },
        { name: "Cavalry Brigade", desc: "Horsemen and scouts." },
        { name: "Artillery Regiment", desc: "Field and heavy guns." }] };
    rule(byId(p00, "uk"), "United Kingdom of Great Britain & Ireland", "George III", "King", "1760–1820",
      "The Union with Ireland is this very year. Pitt the Younger funds coalition after coalition; the Royal Navy rules the waves; Manchester's mills multiply.",
      "George III, king of the new United Kingdom", 16, 1900, 84,
      { title: "Master the Seas, Break France", desc: "Blockade Napoleon, hold India and Egypt's road, and industrialise first." });
    rule(byId(p00, "france"), "French Consulate", "Napoleon Bonaparte", "First Consul", "1799–1804",
      "The little Corsican seized power last November. Marengo awaits; the Code, the Concordat and an empire are coming.",
      "Napoleon Bonaparte, First Consul of France", 29, 1700, 104,
      { title: "Master of Europe", desc: "Break Austria at Marengo, then settle accounts with Britain." });
    rule(byId(p00, "india"), "British East India Company", "Richard Wellesley", "Governor-General", "1798–1805",
      "Wellesley's subsidiary alliances swallow India state by state; Tipu Sultan fell at Seringapatam last year. The Company rules an empire for profit.",
      "Lord Wellesley, empire-builder of the Company", 60, 1100, 80,
      { title: "Paramountcy in India", desc: "Bring the Marathas and every court under Company alliance." });
    rule(byId(p00, "ottoman"), "Ottoman Empire", "Selim III", "Sultan", "1789–1807",
      "Selim's Nizam-i Cedid reforms enrage the Janissaries while the French occupy Egypt. The empire must modernise or die.",
      "Selim III, reformer sultan", 25, 950, 70,
      { title: "Reclaim Egypt, Reform the State", desc: "Expel the French from Egypt and make the new army supreme." });
    rule(byId(p00, "russia"), "Russian Empire", "Paul I", "Tsar", "1796–1801",
      "Paul drills his guards like Prussians and dreams of marching on India; his courtiers plot in the corridors.",
      "Paul I, tsar of all the Russias", 37, 1050, 96);
    rule(byId(p00, "x040"), "Austrian Empire", "Francis II", "Emperor", "1792–1835",
      "Francis leads the Second Coalition against revolutionary France; Italy is the prize and the graveyard.",
      "Francis II, Holy Roman Emperor", 24, 1000, 82);
    rule(byId(p00, "germany"), "Kingdom of Prussia", "Frederick William III", "King", "1797–1840",
      "Prussia clings to neutrality while France devours the Rhineland; Jena's reckoning is six years away.",
      "Frederick William III, king of Prussia", 9, 720, 74);
    rule(byId(p00, "x724"), "Kingdom of Spain", "Charles IV", "King", "1788–1808",
      "Charles hunts while Godoy governs and France squeezes Spain's fleet and treasure.",
      "Charles IV of Spain", 11, 760, 56);
    rule(byId(p00, "x380"), "Kingdom of Naples", "Ferdinand IV", "King", "1759–1825",
      "Ferdinand fled to Sicily before the Parthenopean Republic; Nelson and the lazzaroni restored him in blood.",
      "Ferdinand IV of Naples and Sicily", 7, 560, 44);
    rule(byId(p00, "usa"), "United States", "John Adams", "President", "1797–1801",
      "Adams ends the Quasi-War with France; Jefferson waits, and Louisiana is still Spanish — for now.",
      "President John Adams", 5.3, 700, 40);
    rule(byId(p00, "china"), "Qing Empire", "Jiaqing Emperor", "Emperor", "1796–1820",
      "The White Lotus rebellion burns; Heshen's corruption is purged, but opium silver begins to drain away.",
      "The Jiaqing Emperor of the Qing", 300, 1500, 84);
    rule(byId(p00, "japan"), "Tokugawa Shogunate", "Tokugawa Ienari", "Shogun", "1787–1837",
      "Sakoku isolation holds; Dutch books trickle through Dejima while Russian sails probe the north.",
      "Tokugawa Ienari, shogun of Japan", 30, 850, 58);
    rule(byId(p00, "iran"), "Qajar Persia", "Fath-Ali Shah", "Shah", "1797–1834",
      "Fath-Ali's magnificent court faces Russia in the Caucasus and British envoys from India.",
      "Fath-Ali Shah Qajar", 6, 480, 48);
    rule(byId(p00, "egypt"), "French Army of Egypt", "Jean-Baptiste Kléber", "General", "1799–1800",
      "Bonaparte sailed home; Kléber holds Egypt against Ottomans and British — and an assassin waits in Cairo.",
      "General Kléber, commander in Egypt", 4, 420, 52);
    rule(byId(p00, "saudi"), "Emirate of Diriyah", "Abdulaziz ibn Muhammad", "Emir", "1765–1803",
      "The first Saudi state spreads Wahhabi rule across Arabia; Karbala and Mecca are in its sights.",
      "Abdulaziz ibn Muhammad Al Saud", 1, 240, 44);
    rule(byId(p00, "x688"), "Ottoman Serbia", "the Belgrade pasha", "Pasha", "c. 1800",
      "Dahije janissaries terrorise Serbia; a pig-merchant named Karađorđe will soon raise the uprising.",
      "Serbia under the dahije", 1, 220, 30);
    rule(byId(p00, "x100"), "Ottoman Bulgaria", "the Sofia pasha", "Pasha", "c. 1800",
      "Kirdjali bandits ravage the Balkans while Istanbul looks the other way.",
      "Bulgaria under Ottoman rule", 1.5, 260, 28);
    rule(byId(p00, "x642"), "Wallachia & Moldavia", "the Phanariot hospodars", "Hospodar", "c. 1800",
      "Greek Phanariot princes buy the Danubian thrones from Istanbul and squeeze them dry.",
      "The Phanariot hospodars", 2, 320, 30);
    rule(byId(p00, "x300"), "Ottoman Greece", "the Athens voivode", "Voivode", "c. 1800",
      "Ali Pasha of Ioannina carves a state within the state; Greek merchants grow rich in Odessa and Trieste.",
      "Greece under Ottoman rule", 2, 340, 32);
    rule(byId(p00, "x056"), "Southern Netherlands", "the French prefects", "Prefect", "c. 1800",
      "Annexed by France in 1795, Belgium's coal and iron feed the republic's war machine.",
      "The Belgian departments of France", 3, 520, 36);
    rule(byId(p00, "x008"), "Ottoman Albania", "Ali Pasha of Ioannina", "Pasha", "1788–1822",
      "The Lion of Ioannina rules Epirus and Albania as his own kingdom in all but name.",
      "Ali Pasha, Lion of Ioannina", 0.8, 220, 36);
    rule(byId(p00, "x499"), "Montenegro", "Petar I Petrović", "Prince-Bishop", "1784–1830",
      "Saint Petar of Cetinje unites the clans and beats the pasha of Shkodra.",
      "Petar I, prince-bishop of Montenegro", 0.1, 120, 22);
    rule(byId(p00, "x620"), "Kingdom of Portugal", "John, Prince Regent", "Prince Regent", "1799–1816",
      "John governs for his mad mother Maria I; Britain's oldest ally, France's next victim.",
      "John, Prince Regent of Portugal", 3, 460, 40);
    rule(byId(p00, "x528"), "Batavian Republic", "the Executive Directory", "Directory", "1795–1801",
      "A French sister-republic; its fleet was taken at Camperdown and the Texel.",
      "The Batavian Republic", 2, 520, 38);
    rule(byId(p00, "x208"), "Denmark–Norway", "Christian VII", "King", "1766–1808",
      "Crown Prince Frederick truly governs; the Armed Neutrality league angers Britain — Copenhagen, 1801, approaches.",
      "Christian VII of Denmark–Norway", 1.8, 460, 40);
    rule(byId(p00, "x578"), "Norway (Danish)", "Christian VII", "King", "1766–1808",
      "Norway sails under Denmark's flag and feeds its timber to British dockyards.",
      "Norway under the Danish crown", 0.9, 300, 26);
    rule(byId(p00, "x752"), "Kingdom of Sweden", "Gustav IV Adolf", "King", "1792–1809",
      "Gustav hates Napoleon as Antichrist and will lose Finland and his throne for it.",
      "Gustav IV Adolf of Sweden", 2.4, 420, 42);
    rule(byId(p00, "brazil"), "Portuguese Brazil", "John, Prince Regent", "Prince Regent", "c. 1800",
      "Gold fades, sugar and cotton rise; the court will flee Napoleon to Rio within the decade.",
      "Brazil under the Portuguese crown", 3.3, 520, 36);
    rule(byId(p00, "canada"), "British Canada", "Robert Prescott", "Governor General", "1796–1807",
      "Loyalist Canada watches the republic across the lakes; timber and furs sail for London.",
      "British North America", 0.3, 260, 28);
    rule(byId(p00, "australia"), "New South Wales", "Philip Gidley King", "Governor", "1800–1806",
      "A penal colony of 5,000 souls at Sydney Cove; the continent beyond is terra incognita.",
      "Governor King of New South Wales", 0.02, 90, 14);
    p00.countries.forEach(function (c) {
      if (!c.mission) c.mission = { title: "Survive the Revolutionary Wars", desc: "Keep your land, your treasury and your throne through 1815." };
      if (c.reign && /19\d\d|20\d\d/.test(c.reign) && c.ruler && c.ruler.indexOf("government") < 0) {
        c.ruler = "the court of " + c.name; c.title = "Court"; c.reign = "c. 1800";
        c.hook = c.name + " in the age of Napoleon, steam and sail.";
        c.reputation = "The court of " + c.name + ", c. 1800";
      }
    });
    fixEvents(p00, ["1914"], "1800");
    sortFirst(p00, ["uk", "france", "india", "ottoman", "russia", "x040", "germany", "usa", "china", "x724"]);
    packs.e1800 = p00;
  }
  if (window.ol) {
    window.ol["e1206:timurids"] = ["Avarga (Onon River)", 109.5, 48.6];
    window.ol["e1206:aqqoyunlu"] = ["Samarkand", 66.95, 39.65];
    window.ol["e1206:byzantium"] = ["Nicaea", 29.72, 40.43];
    window.ol["e1526:babur"] = ["Kabul", 69.17, 34.53];
    window.ol["e1526:lodi"] = ["Delhi", 77.21, 28.61];
    window.ol["e1800:uk"] = ["London", -0.13, 51.51];
    window.ol["e1800:france"] = ["Paris", 2.35, 48.86];
    window.ol["e1800:india"] = ["Calcutta", 88.36, 22.57];
    window.ol["e1800:ottoman"] = ["Constantinople", 28.97, 41.01];
  }

  /* ============ state ============ */
  var DIFFS = {
    story: { name: "Story", ai: 0.985, income: 0.004, coalAt: 0.55, desc: "Gentle rivals, generous treasury. Learn the ropes." },
    normal: { name: "Normal", ai: 1.0, income: 0, coalAt: 0.42, desc: "The game as balanced. Coalitions stir if you blob." },
    hard: { name: "Hard", ai: 1.012, income: -0.002, coalAt: 0.33, desc: "Rivals arm faster; neighbours combine against you sooner." },
    legendary: { name: "Legendary", ai: 1.025, income: -0.004, coalAt: 0.26, desc: "The world unites against a conqueror. For abi-tier runs." }
  };
  function ensureSv11(g) {
    if (!g.sv11) {
      var pref = "normal";
      try { pref = localStorage.getItem("sovereign-sv11-diff") || "normal"; } catch (e) {}
      g.sv11 = { fleets: [], revealed: {}, outposts: [], industry: { factories: 0, railways: 0, telegraph: 0 },
        building: null, fronts: {}, coalition: null, difficulty: DIFFS[pref] ? pref : "normal",
        lastTickDay: g.day || 0, log: [] };
    }
    return g.sv11;
  }
  function log11(g, msg) {
    var s = ensureSv11(g);
    s.log.unshift("Day " + (g.day || 0) + " · " + msg);
    s.log = s.log.slice(0, 14);
    if (g.news) g.news.unshift(msg);
  }
  function industrialEra(g) { return yearOf(g) >= 1750 || g.packId === "modern"; }

  /* ============ exploration destinations ============ */
  var DESTS = [
    { id: "americas", name: "The Americas", lon: -78, lat: 22, days: 240, reward: 0.05, outpost: "Caribbean factory & port", note: "Silver, sugar and tobacco beyond the Ocean Sea." },
    { id: "india-route", name: "Sea Road to India", lon: 74, lat: 14, days: 300, reward: 0.06, outpost: "Indian Ocean factory", note: "Spice and textiles without Venetian middlemen." },
    { id: "africa-coast", name: "African Coast & Gold Trade", lon: -4, lat: 5, days: 170, reward: 0.035, outpost: "Gold Coast fort", note: "Gold dust, ivory and pepper from Guinea." },
    { id: "east-indies", name: "East Indies & Spice Islands", lon: 112, lat: -2, days: 380, reward: 0.07, outpost: "Spice Islands factory", note: "Cloves, nutmeg and pepper worth their weight in gold." },
    { id: "pacific", name: "The Pacific & Terra Australis", lon: 147, lat: -25, days: 420, reward: 0.045, outpost: "Southern harbour station", note: "The unknown southern continent — chart it first." },
    { id: "north-passage", name: "North-West Passage", lon: -95, lat: 68, days: 260, reward: 0.03, outpost: "Arctic trading post", note: "A shortcut to Cathay through the ice — if it exists." },
    { id: "interior-africa", name: "Interior of Africa", lon: 23, lat: 2, days: 300, reward: 0.04, outpost: "River station", note: "The Niger and Congo sources, ivory and gold inland." },
    { id: "central-asia", name: "Central Asia & the Silk Road", lon: 66, lat: 41, days: 200, reward: 0.035, outpost: "Caravanserai & agency", note: "Bukhara and Samarkand — the Great Game's chessboard." }
  ];

  /* ============ styles + panel ============ */
  var css = document.createElement("style");
  css.textContent = [
    "#sv11-btn{background:linear-gradient(180deg,#8a5a12,#4a2f06);color:#ffe9a3;border:1.5px solid #f6dc8a;box-shadow:0 6px 16px rgba(0,0,0,.45);cursor:pointer}",
    ".sv11-modal{position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:rgba(3,20,28,.55);padding:.7rem}",
    ".sv11-card{max-height:90dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;width:min(96vw,36rem);background:#f6e7c3;border:2.5px solid #c9a227;border-radius:20px;padding:1rem 1.05rem;color:#33270e;box-shadow:0 22px 50px rgba(0,0,0,.6);font-family:Georgia,serif}",
    ".sv11-card h3{margin:.05rem 0 .3rem;font-size:1.28rem;font-family:Cinzel,Georgia,serif}",
    ".sv11-tabs{display:flex;gap:.32rem;flex-wrap:wrap;margin:.45rem 0 .6rem}",
    ".sv11-tab{border:1.5px solid #b08d4f;background:rgba(255,255,255,.55);color:#33270e;border-radius:999px;padding:.34rem .62rem;font-weight:900;font-size:12px;cursor:pointer}",
    ".sv11-tab.on{background:linear-gradient(180deg,#8a5a12,#4a2f06);color:#f6dc8a;border-color:#c9a227}",
    ".sv11-row{background:rgba(255,255,255,.55);border:1px solid rgba(201,162,39,.55);border-radius:13px;padding:.6rem .75rem;margin:.45rem 0;overflow:hidden}",
    ".sv11-row b{font-size:14.5px}.sv11-row small{display:block;color:#7c5f0e;font-weight:700;margin-top:.12rem;line-height:1.45}",
    ".sv11-act{float:right;background:linear-gradient(180deg,#177a68,#0a4a42);color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;padding:.42rem .8rem;font-weight:900;font-size:12.5px;cursor:pointer;margin-left:.4rem}",
    ".sv11-act:disabled{opacity:.45}.sv11-act.danger{background:linear-gradient(180deg,#b03a2e,#7c241a);color:#ffe9e3}",
    ".sv11-act.bronze{background:linear-gradient(180deg,#8a5a12,#4a2f06)}",
    ".sv11-bar{height:10px;border-radius:999px;background:rgba(51,39,14,.18);overflow:hidden;margin:.35rem 0}",
    ".sv11-bar i{display:block;height:100%;background:linear-gradient(90deg,#b03a2e,#c9a227)}",
    ".sv11-close{float:right;background:#0a4a42;color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;width:2.2rem;height:2.2rem;font-weight:900;cursor:pointer}",
    ".sv11-note{font-size:12.5px;font-weight:700;color:#7c5f0e;line-height:1.5}",
    ".sv11-text{width:100%;box-sizing:border-box;padding:.55rem;border:1.5px solid #b08d4f;border-radius:10px;background:#fffaf0;color:#33270e;font-weight:700;font-size:11.5px;margin:.3rem 0;word-break:break-all}",
    ".sv11-chip{display:inline-block;border:1.5px solid #b08d4f;border-radius:999px;padding:.18rem .55rem;font-size:11.5px;font-weight:900;margin:.12rem .12rem 0 0;background:rgba(255,255,255,.6)}"
  ].join("\n");
  document.head.appendChild(css);

  var modal = null, currentTab = "explore", importArmed = false, exportCode = "";
  function closePanel() { if (modal) { modal.remove(); modal = null; } }
  function reopenSoon() { setTimeout(function () { if (modal) openPanel(currentTab); }, 60); }
  function openPanel(tab) {
    currentTab = tab || currentTab;
    var g = game(), pack = packOf(g);
    if (!g || !pack) return;
    closePanel();
    var me = meOf(g), s = ensureSv11(g);
    modal = document.createElement("div");
    modal.className = "sv11-modal";
    modal.innerHTML = '<div class="sv11-card" role="dialog" aria-label="Exploration, industry, fronts, coalition and save code">' +
      '<button class="sv11-close" data-close type="button" aria-label="Close">✕</button>' +
      "<h3>🧭 Exploration · Industry · Fronts</h3>" +
      '<p class="sv11-note">' + esc(me ? me.name : "") + " · " + esc(pack.label) + " · Year " + yearOf(g) +
      " · Day " + (g.day || 0) + " · Treasury " + esc(money(g, g.treasury)) +
      " · Difficulty " + esc(DIFFS[s.difficulty].name) + "</p>" +
      '<div class="sv11-tabs">' +
      [["explore", "🧭 Exploration"], ["industry", "🏭 Industry"], ["fronts", "🪖 War Fronts"],
       ["coalition", "⚖ Coalition & Difficulty"], ["save", "☁ Save Code"]]
        .map(function (x) {
          return '<button type="button" class="sv11-tab' + (x[0] === currentTab ? " on" : "") +
            '" data-tab="' + x[0] + '">' + x[1] + "</button>";
        }).join("") + '</div><div id="sv11-body"></div>' +
      '<p class="sv11-note">Build v23.1 · 1206 Mongol · 1526 Babur · 1800 Britain &amp; Napoleon · exploration fleets · industrial revolution · trench fronts · coalitions · difficulty · save code</p></div>';
    document.body.appendChild(modal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.hasAttribute("data-close")) closePanel();
    });
    modal.querySelectorAll(".sv11-tab").forEach(function (b) {
      b.addEventListener("click", function () { importArmed = false; openPanel(b.dataset.tab); });
    });
    renderTab(modal.querySelector("#sv11-body"), g, pack);
  }
  function renderTab(body, g, pack) {
    if (currentTab === "explore") return renderExplore(body, g, pack);
    if (currentTab === "industry") return renderIndustry(body, g, pack);
    if (currentTab === "fronts") return renderFronts(body, g, pack);
    if (currentTab === "coalition") return renderCoalition(body, g, pack);
    return renderSave(body, g, pack);
  }

  /* ---------- exploration ---------- */
  function fleetCost(g, dest) { var me = meOf(g); return (me ? me.gdp : 500) * 0.03 * (dest.days / 240); }
  function renderExplore(body, g, pack) {
    var s = ensureSv11(g), yr = yearOf(g);
    var html = '<div class="sv11-row"><b>🧭 ' + (yr < 1492 ? "Terra incognita awaits" : "Colonial exploration") + "</b><small>" +
      (yr < 1492
        ? "The map's veiled lands are real. Send a fleet: it sails for months, reveals the coast on your map, and founds an outpost that pays trade income every month."
        : "Chart coasts, found factories and river stations. Every outpost pays monthly trade income and is painted on the map.") +
      "</small></div>";
    if (s.fleets.length) {
      html += '<p class="sv11-note">At sea: ' + s.fleets.map(function (f) {
        return esc(f.name) + " (" + Math.max(0, f.arriveDay - g.day) + "d to landfall)";
      }).join(" · ") + "</p>";
    }
    if (s.outposts.length) {
      html += '<p class="sv11-note">Outposts: ' + s.outposts.map(function (o) { return esc(o.name); }).join(" · ") + "</p>";
    }
    DESTS.forEach(function (d) {
      var done = !!s.revealed[d.id];
      var sailing = s.fleets.some(function (f) { return f.destId === d.id; });
      var cost = fleetCost(g, d);
      html += '<div class="sv11-row"><button class="sv11-act bronze" data-sail="' + d.id + '" type="button"' +
        (done || sailing || g.treasury < cost ? " disabled" : "") + ">" +
        (done ? "Charted ✓" : sailing ? "At sea…" : "Send fleet · " + esc(money(g, cost))) + "</button>" +
        "<b>" + esc(d.name) + "</b><small>" + esc(d.note) + " · " + d.days + " days' sail · founds: " +
        esc(d.outpost) + " (monthly trade income)</small></div>";
    });
    body.innerHTML = html;
    body.querySelectorAll("[data-sail]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dest = DESTS.find(function (d) { return d.id === btn.dataset.sail; });
        applyMain(function (gm) {
          var s2 = ensureSv11(gm), me2 = meOf(gm);
          var cost = (me2 ? me2.gdp : 500) * 0.03 * (dest.days / 240);
          if (gm.treasury < cost) return "Treasury too thin to fit out a fleet.";
          if (s2.revealed[dest.id]) return "Already charted.";
          gm.treasury -= cost;
          var cap = capital(gm.packId, gm.countryId);
          s2.fleets.push({ destId: dest.id, name: dest.name, fromLon: cap[1], fromLat: cap[2],
            toLon: dest.lon, toLat: dest.lat, startDay: gm.day, arriveDay: gm.day + dest.days });
          log11(gm, "🧭 Fleet sails for " + dest.name);
          return "🧭 Sails set for " + dest.name + " — landfall in " + dest.days + " days. Watch the map.";
        });
        reopenSoon();
      });
    });
  }

  /* ---------- industry ---------- */
  var INDUSTRY = [
    { id: "factories", name: "🏭 Factories & Mills", desc: "Steam mills and ironworks. Each level: monthly income +, approval −1 (smoke and slums) then + as wages rise.", max: 5 },
    { id: "railways", name: "🚂 Railways", desc: "Iron roads knit markets and move armies. Each level: income +, stability +, drawn on the map between your cities.", max: 5 },
    { id: "telegraph", name: "📡 Telegraph & Post", desc: "Orders at lightning speed. Each level: stability +, research spirit +, coalition plots detected earlier.", max: 5 }
  ];
  function industryCost(g, lvl) { var me = meOf(g); return (me ? me.gdp : 500) * 0.05 * (lvl + 1); }
  function renderIndustry(body, g, pack) {
    var s = ensureSv11(g), ind = industrialEra(g);
    if (!ind) {
      body.innerHTML = '<div class="sv11-row"><b>🏭 The industrial revolution has not come</b><small>In ' + yearOf(g) +
        " there are no steam mills, railways or telegraphs — only workshops, caravanserais and guilds. " +
        "Industry unlocks from 1750 (play 1800 Britain &amp; Napoleon or 1914). Until then, exploration outposts and conquest fill the treasury.</small></div>" +
        '<div class="sv11-row"><b>Era workshops</b><small>Your realm\'s craftsmen already produce for the market; ' +
        "research and buildings in the main panels grow that economy in period-true ways.</small></div>";
      return;
    }
    var html = '<div class="sv11-row"><b>🏭 Industrial revolution</b><small>Build in levels. Construction takes ~90 days per level; ' +
      "effects pay out monthly. Railways and factory smoke are drawn on the map.</small></div>";
    if (s.building) {
      html += '<p class="sv11-note">Under construction: ' + esc(s.building.name) + " level " + s.building.level +
        " — ready in " + Math.max(0, s.building.readyDay - g.day) + " days.</p>";
    }
    INDUSTRY.forEach(function (it) {
      var lvl = s.industry[it.id] || 0, cost = industryCost(g, lvl);
      var busy = !!s.building;
      html += '<div class="sv11-row"><button class="sv11-act" data-build="' + it.id + '" type="button"' +
        (busy || lvl >= it.max || g.treasury < cost ? " disabled" : "") + ">" +
        (lvl >= it.max ? "Complete ✓" : busy ? "Building…" : "Build lvl " + (lvl + 1) + " · " + esc(money(g, cost))) + "</button>" +
        "<b>" + it.name + "</b> <span class='sv11-chip'>level " + lvl + "/" + it.max + "</span><small>" + it.desc + "</small>" +
        '<div class="sv11-bar"><i style="width:' + (lvl / it.max * 100) + '%"></i></div></div>';
    });
    var monthly = industryMonthly(g);
    html += '<p class="sv11-note">Current industrial yield ≈ ' + esc(money(g, monthly)) + "/month into the treasury.</p>";
    body.innerHTML = html;
    body.querySelectorAll("[data-build]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var it = INDUSTRY.find(function (x) { return x.id === btn.dataset.build; });
        applyMain(function (gm) {
          var s2 = ensureSv11(gm), me2 = meOf(gm);
          var lvl = s2.industry[it.id] || 0;
          var cost = (me2 ? me2.gdp : 500) * 0.05 * (lvl + 1);
          if (s2.building) return "Builders are busy.";
          if (gm.treasury < cost) return "Treasury too thin for " + it.name + ".";
          gm.treasury -= cost;
          s2.building = { kind: it.id, name: it.name, level: lvl + 1, readyDay: gm.day + 90 };
          log11(gm, "🏭 Construction begins: " + it.name + " level " + (lvl + 1));
          return "🏭 Ground broken: " + it.name + " level " + (lvl + 1) + " in 90 days.";
        });
        reopenSoon();
      });
    });
  }
  function industryMonthly(g) {
    var s = ensureSv11(g), me = meOf(g);
    if (!me) return 0;
    var lvl = (s.industry.factories || 0) * 1.4 + (s.industry.railways || 0) + (s.industry.telegraph || 0) * 0.6;
    return me.gdp * 0.0016 * lvl;
  }

  /* ---------- war fronts / trenches ---------- */
  function frontOf(g, enemyId) {
    var s = ensureSv11(g);
    if (!s.fronts[enemyId]) s.fronts[enemyId] = { entrench: 20, gas: false, tanks: false, offensives: 0 };
    return s.fronts[enemyId];
  }
  function renderFronts(body, g, pack) {
    var wars = g.wars || [], yr = yearOf(g);
    var trenchEra = yr >= 1900;
    if (!wars.length) {
      body.innerHTML = '<div class="sv11-row"><b>🪖 No active war fronts</b><small>' +
        (trenchEra
          ? "Declare war (Diplomacy) and the front appears here: entrench, prepare gas and tanks, and launch offensives. Trench lines are drawn on the map between the capitals."
          : "Declare war (Diplomacy) and the front appears here: dig in, or launch a great offensive. Front lines are drawn on the map.") +
        "</small></div>";
      return;
    }
    var html = '<div class="sv11-row"><b>🪖 ' + (trenchEra ? "Trench fronts of the Great War" : "War fronts") + "</b><small>" +
      "Entrenchment blunts enemy progress and your casualties. Offensives cost men and gold but shove the front forward. " +
      (trenchEra ? "Gas and tanks are 1915+ weapons — terrible, and effective." : "") + "</small></div>";
    wars.forEach(function (w) {
      var enemy = byId(pack, w.enemy);
      if (!enemy) return;
      var f = frontOf(g, w.enemy);
      var me = meOf(g), offCost = (me ? me.gdp : 500) * 0.02;
      html += '<div class="sv11-row"><b>⚔ ' + esc(enemy.name) + "</b> <span class='sv11-chip'>" +
        esc(enemy.ruler || "") + "</span><small>Front progress " + Math.round(w.progress || 0) + "% yours · " +
        Math.round(w.enemyProgress || 0) + "% theirs · entrenchment " + Math.round(f.entrench) + "%" +
        (f.gas ? " · gas ready" : "") + (f.tanks ? " · tanks ready" : "") +
        " · offensives launched " + f.offensives + "</small>" +
        '<div class="sv11-bar"><i style="width:' + clamp(f.entrench, 0, 100) + '%"></i></div>' +
        '<button class="sv11-act" data-front="dig" data-enemy="' + esc(w.enemy) + '" type="button" style="float:none">Dig in</button> ' +
        '<button class="sv11-act danger" data-front="offensive" data-enemy="' + esc(w.enemy) + '" type="button" style="float:none">Great offensive · ' + esc(money(g, offCost)) + "</button> " +
        (trenchEra && !f.gas ? '<button class="sv11-act bronze" data-front="gas" data-enemy="' + esc(w.enemy) + '" type="button" style="float:none">Prepare gas</button> ' : "") +
        (trenchEra && !f.tanks ? '<button class="sv11-act bronze" data-front="tanks" data-enemy="' + esc(w.enemy) + '" type="button" style="float:none">Build tanks</button>' : "") +
        "</div>";
    });
    body.innerHTML = html;
    body.querySelectorAll("[data-front]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = btn.dataset.front, enemyId = btn.dataset.enemy;
        applyMain(function (gm) {
          var pack2 = packOf(gm), enemy = byId(pack2, enemyId), me2 = meOf(gm);
          var war = (gm.wars || []).find(function (w) { return w.enemy === enemyId; });
          if (!enemy || !war) return "That front has gone quiet.";
          var f = frontOf(gm, enemyId);
          if (act === "dig") {
            f.entrench = clamp(f.entrench + 18, 0, 95);
            gm.army = Math.max(1, Math.round((gm.army || 0) * 0.99));
            log11(gm, "🪖 Entrenchment deepened against " + enemy.name);
            return "🪖 Wire, dugouts and second lines — entrenchment " + Math.round(f.entrench) + "% against " + enemy.name + ".";
          }
          if (act === "gas" || act === "tanks") {
            var cost = (me2 ? me2.gdp : 500) * 0.025;
            if (gm.treasury < cost) return "Treasury too thin for " + act + ".";
            gm.treasury -= cost;
            if (act === "gas") { f.gas = true; gm.approval = clamp(gm.approval - 2, 0, 100); }
            else f.tanks = true;
            log11(gm, (act === "gas" ? "☠ Gas shells stockpiled" : "🛡 Tanks roll to the front") + " vs " + enemy.name);
            return act === "gas" ? "☠ Chlorine cylinders wait for a favourable wind." : "🛡 Landships lumber toward " + enemy.name + "'s wire.";
          }
          /* offensive */
          var ocost = (me2 ? me2.gdp : 500) * 0.02;
          if (gm.treasury < ocost) return "Treasury too thin for a great offensive.";
          gm.treasury -= ocost;
          f.offensives++;
          var power = (gm.army || 0) / Math.max(1, (gm.aiArmy && gm.aiArmy[enemyId]) || enemy.army);
          var bonus = (f.gas ? 7 : 0) + (f.tanks ? 9 : 0) + f.entrench * 0.06;
          var gain = clamp(6 + (power - 1) * 14 + bonus + (Math.random() * 10 - 5), -6, 34);
          war.progress = clamp((war.progress || 0) + gain, 0, 100);
          var losses = clamp(0.05 - f.entrench * 0.0003 - (f.tanks ? 0.012 : 0), 0.012, 0.08);
          gm.army = Math.max(1, Math.round((gm.army || 0) * (1 - losses)));
          f.entrench = clamp(f.entrench - 12, 5, 95);
          war.weariness = clamp((war.weariness || 0) + 6, 0, 100);
          log11(gm, "⚔ Great offensive vs " + enemy.name + ": front " + (gain >= 0 ? "+" : "") + Math.round(gain) + "%");
          return gain >= 4
            ? "⚔ Breakthrough! The front against " + enemy.name + " surges +" + Math.round(gain) + "% (now " + Math.round(war.progress) + "%)."
            : "⚔ The offensive against " + enemy.name + " stalls in wire and mud (" + (gain >= 0 ? "+" : "") + Math.round(gain) + "%). Entrench and try again.";
        });
        reopenSoon();
      });
    });
  }

  /* ---------- coalition + difficulty ---------- */
  function threatOf(g) {
    var share = regionsHeld(g, g.countryId) / Math.max(1, totalRegions(g));
    var wars = (g.wars || []).length;
    return clamp(share * 1.6 + wars * 0.08, 0, 1);
  }
  function renderCoalition(body, g, pack) {
    var s = ensureSv11(g), threat = threatOf(g), diff = DIFFS[s.difficulty];
    var share = Math.round(regionsHeld(g, g.countryId) / Math.max(1, totalRegions(g)) * 100);
    var html = '<div class="sv11-row"><b>⚖ World threat meter: ' + Math.round(threat * 100) + "%</b><small>You hold " +
      share + "% of the map's regions with " + (g.wars || []).length + " active war(s). On " + diff.name +
      ", neighbours combine into a coalition at " + Math.round(diff.coalAt * 100) + "% threat: relations crash, " +
      "members arm together, and if you keep conquering they may declare joint war. Appease, bribe members out, or win fast.</small>" +
      '<div class="sv11-bar"><i style="width:' + Math.round(threat * 100) + '%"></i></div></div>';
    if (s.coalition && s.coalition.members.length) {
      html += '<div class="sv11-row"><b>🛡 Coalition against you</b><small>Members: ' +
        s.coalition.members.map(function (id) { var c = byId(pack, id); return c ? esc(c.name) : id; }).join(", ") +
        " · formed day " + s.coalition.sinceDay + "</small>" +
        '<button class="sv11-act" data-coal="appease" type="button" style="float:none">Appease (pay reparations)</button> ' +
        '<button class="sv11-act bronze" data-coal="bribe" type="button" style="float:none">Bribe weakest member out</button></div>';
    } else {
      html += '<div class="sv11-row"><b>No coalition — yet</b><small>Grow too fast and the courts will set aside their quarrels to stop you, as Europe did to Napoleon.</small></div>';
    }
    html += '<div class="sv11-row"><b>🎚 Difficulty</b><small>Applies monthly: rival armies grow or shrink, treasury gains a bonus or levy, coalition threshold shifts. Saved for future campaigns too.</small></div>';
    Object.keys(DIFFS).forEach(function (k) {
      var d = DIFFS[k];
      html += '<div class="sv11-row"><button class="sv11-act' + (s.difficulty === k ? " bronze" : "") +
        '" data-diff="' + k + '" type="button">' + (s.difficulty === k ? "Active" : "Use") + "</button>" +
        "<b>" + d.name + "</b><small>" + d.desc + "</small></div>";
    });
    body.innerHTML = html;
    body.querySelectorAll("[data-diff]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.dataset.diff;
        try { localStorage.setItem("sovereign-sv11-diff", k); } catch (e) {}
        applyMain(function (gm) {
          ensureSv11(gm).difficulty = k;
          log11(gm, "🎚 Difficulty set to " + DIFFS[k].name);
          return "🎚 Difficulty: " + DIFFS[k].name + " — " + DIFFS[k].desc;
        });
        reopenSoon();
      });
    });
    body.querySelectorAll("[data-coal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = btn.dataset.coal;
        applyMain(function (gm) {
          var s2 = ensureSv11(gm), pack2 = packOf(gm), me2 = meOf(gm);
          if (!s2.coalition || !s2.coalition.members.length) return "No coalition to deal with.";
          if (act === "appease") {
            var cost = (me2 ? me2.gdp : 500) * 0.06;
            if (gm.treasury < cost) return "Reparations are beyond the treasury.";
            gm.treasury -= cost;
            s2.coalition.members.forEach(function (id) {
              gm.relations[id] = clamp(((gm.relations || {})[id] || 0) + 28, -100, 100);
            });
            var names = s2.coalition.members.length;
            s2.coalition = null;
            log11(gm, "🕊 Coalition appeased with reparations");
            return "🕊 Reparations paid — the coalition of " + names + " dissolves. For now.";
          }
          var weakest = s2.coalition.members.slice().sort(function (a, b) {
            return ((gm.aiArmy && gm.aiArmy[a]) || 0) - ((gm.aiArmy && gm.aiArmy[b]) || 0);
          })[0];
          var bcost = (me2 ? me2.gdp : 500) * 0.03;
          if (gm.treasury < bcost) return "The bribe is beyond the treasury.";
          gm.treasury -= bcost;
          s2.coalition.members = s2.coalition.members.filter(function (id) { return id !== weakest; });
          gm.relations[weakest] = clamp(((gm.relations || {})[weakest] || 0) + 40, -100, 100);
          var wc = byId(pack2, weakest);
          if (!s2.coalition.members.length) s2.coalition = null;
          log11(gm, "💰 " + (wc ? wc.name : weakest) + " bribed out of the coalition");
          return "💰 " + (wc ? wc.name : weakest) + " takes your gold and leaves the coalition.";
        });
        reopenSoon();
      });
    });
  }

  /* ---------- cloud-save export / import code ---------- */
  function checksum(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function encodeSave(g) {
    var json = JSON.stringify(g);
    var b64 = btoa(unescape(encodeURIComponent(json)));
    return "SOV11." + checksum(json) + "." + b64;
  }
  function decodeSave(code) {
    var parts = String(code || "").trim().split(".");
    if (parts.length !== 3 || parts[0] !== "SOV11") throw new Error("Not a SOV11 save code.");
    var json = decodeURIComponent(escape(atob(parts[2])));
    if (checksum(json) !== parts[1]) throw new Error("Checksum mismatch — code is damaged or incomplete.");
    var g = JSON.parse(json);
    if (!g || !g.packId || !packs[g.packId] || !g.countryId || !byId(packs[g.packId], g.countryId))
      throw new Error("Save code names an unknown era or realm.");
    if(!Number.isFinite(g.treasury)||!Number.isInteger(g.day)||g.day<0||!g.owners||!g.buildings||!Array.isArray(g.queue)||!Array.isArray(g.wars))throw new Error("Incomplete campaign data.");
    return L3(g);
  }
  Realm21.encode=encodeSave;
  Realm21.decode=decodeSave;
  Realm21.backup=function(g){
    const file=new Blob([encodeSave(g)],{type:'text/plain;charset=utf-8'});
    const a=document.createElement("a");a.href=URL.createObjectURL(file);
    a.download="SOVEREIGN-"+g.packId+"-"+g.countryId+"-day-"+g.day+".txt";
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  function renderSave(body, g, pack) {
    var me = meOf(g);
    body.innerHTML =
      '<div class="sv11-row"><b>☁ Cloud-save code</b><small>Your whole campaign as one copyable code — paste it into Notes, ' +
      "a message to yourself, anywhere. Import it on any device to continue exactly here. No file, no zip.</small>" +
      '<p class="sv11-note">Current: ' + esc(pack.label) + " · " + esc(me ? me.name : "") + " · Day " + (g.day || 0) + "</p>" +
      '<button class="sv11-act bronze" data-save="export" type="button" style="float:none">Generate my save code</button>' +
      (exportCode ? '<textarea class="sv11-text" id="sv11-code" rows="5" readonly aria-label="Save code">' + esc(exportCode) + "</textarea>" +
        '<button class="sv11-act" data-save="copy" type="button" style="float:none">Copy code</button> ' +
        '<span class="sv11-note" id="sv11-copied"></span>' : "") +
      "</div>" +
      '<div class="sv11-row"><b>Import a save code</b><small>Paste a SOV11 code below. Importing replaces the current campaign — generate its code first if you love it.</small>' +
      '<textarea class="sv11-text" id="sv11-import" rows="5" placeholder="SOV11.…" aria-label="Paste save code"></textarea>' +
      '<button class="sv11-act ' + (importArmed ? "danger" : "") + '" data-save="import" type="button" style="float:none">' +
      (importArmed ? "⚠ Tap again — replace current campaign" : "Import campaign") + "</button> " +
      '<span class="sv11-note" id="sv11-import-msg"></span></div>';
    var exp = body.querySelector("[data-save=export]");
    if (exp) exp.addEventListener("click", function () {
      var gg = game();
      exportCode = gg ? encodeSave(gg) : "";
      reopenSoon();
    });
    var copy = body.querySelector("[data-save=copy]");
    if (copy) copy.addEventListener("click", function () {
      var ta = body.querySelector("#sv11-code"), msg = body.querySelector("#sv11-copied");
      function done() { if (msg) msg.textContent = "Copied ✓ — keep it safe, abi."; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(exportCode).then(done, function () {
          if (ta) { ta.select(); try { document.execCommand("copy"); } catch (e) {} done(); }
        });
      } else if (ta) { ta.select(); try { document.execCommand("copy"); } catch (e) {} done(); }
    });
    var imp = body.querySelector("[data-save=import]");
    if (imp) imp.addEventListener("click", function () {
      var ta = body.querySelector("#sv11-import"), msg = body.querySelector("#sv11-import-msg");
      var code = ta ? ta.value : "";
      var parsed;
      try { parsed = decodeSave(code); }
      catch (e) { if (msg) msg.textContent = "✗ " + e.message; importArmed = false; return; }
      if (!importArmed) {
        importArmed = true;
        if (msg) msg.textContent = "Valid code: " + packs[parsed.packId].label + " · day " + (parsed.day || 0) + ". Tap again to replace.";
        imp.textContent = "⚠ Tap again — replace current campaign";
        imp.classList.add("danger");
        return;
      }
      importArmed = false;
      applyMain(function (gm) {
        Object.keys(gm).forEach(function (k) { delete gm[k]; });
        Object.keys(parsed).forEach(function (k) { gm[k] = parsed[k]; });
        return "☁ Campaign imported: " + packs[gm.packId].label + " · day " + (gm.day || 0) + ". Welcome back.";
      });
      exportCode = "";
      closePanel();
      if (window.__SV_MAP_WAKE__) try { window.__SV_MAP_WAKE__(); } catch (e) {}
    });
  }

  /* ============ map loop overlay ============ */
  var overlay = document.createElement("canvas");
  overlay.id = "sv11-overlay";
  overlay.style.cssText = "position:fixed;inset:0;z-index:27;pointer-events:none;display:none";
  document.body.appendChild(overlay);
  var lastKey = "", lastDraw = 0;
  function drawMap() { /* v18 one-canvas: overlay off */ return;
    var hud = document.querySelector(".hud-bar");
    var api = window.__SV_MAP_API__;
    if (!hud || !api || !api.camera || document.querySelector(".game-panel,.pc-overlay,.sv11-modal,.sv10-modal") ||
        document.querySelector('[role="dialog"][aria-label="Advisor briefing"]')) {
      overlay.style.display = "none"; return;
    }
    var cam = api.camera(), g = game(), pack = packOf(g);
    if (!g || !pack || !g.sv11) { overlay.style.display = "none"; return; }
    var s = g.sv11;
    var hasContent = s.fleets.length || s.outposts.length || (g.wars || []).length ||
      (s.industry && (s.industry.railways > 0 || s.industry.factories > 0));
    if (!hasContent) { overlay.style.display = "none"; return; }
    var now = performance.now();
    var key = [cam.lon.toFixed(2), cam.lat.toFixed(2), cam.z.toFixed(2), g.day, g.countryId,
      s.fleets.length, s.outposts.length, (g.wars || []).length].join("|");
    if (key === lastKey && now - lastDraw < 900) return;
    lastKey = key; lastDraw = now;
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
    function X(lon) { return W / 2 + (lon - cam.lon) * cam.z; }
    function Y(lat) { return H / 2 - (lat - cam.lat) * cam.z; }
    function label(text, px, py, color) {
      d.font = "900 10px Georgia,serif"; d.textAlign = "center"; d.textBaseline = "middle";
      d.lineWidth = 3; d.strokeStyle = "rgba(255,248,226,0.9)"; d.lineJoin = "round";
      d.strokeText(text, px, py); d.fillStyle = color || "rgba(58,42,10,0.97)"; d.fillText(text, px, py);
    }
    var cap = capital(g.packId, g.countryId);
    /* exploration routes + ships */
    s.fleets.forEach(function (f) {
      var x1 = X(f.fromLon), y1 = Y(f.fromLat), x2 = X(f.toLon), y2 = Y(f.toLat);
      var t = clamp((g.day - f.startDay) / Math.max(1, f.arriveDay - f.startDay), 0, 1);
      d.strokeStyle = "rgba(138,90,18,0.75)"; d.lineWidth = 1.6; d.setLineDash([5, 5]);
      d.beginPath(); d.moveTo(x1, y1);
      d.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 26, x2, y2); d.stroke(); d.setLineDash([]);
      var sx = x1 + (x2 - x1) * t, sy = y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * 26;
      d.font = "15px serif"; d.textAlign = "center"; d.textBaseline = "middle";
      d.fillText("⛵", sx, sy);
      label(f.name + " · " + Math.max(0, f.arriveDay - g.day) + "d", sx, sy - 16);
    });
    /* outposts */
    s.outposts.forEach(function (o) {
      var px = X(o.lon), py = Y(o.lat);
      if (px < 30 || px > W - 10 || py < 50 || py > H - 70) return;
      d.font = "14px serif"; d.textAlign = "center"; d.textBaseline = "middle";
      d.fillText("⚓", px, py);
      if (cam.z > 9) label(o.name, px, py + 15);
    });
    /* railways: lines from capital to held region capitals (sampled) */
    if (s.industry && s.industry.railways > 0 && cap[1]) {
      var cx = X(cap[1]), cy = Y(cap[2]);
      d.strokeStyle = "rgba(60,44,20,0.8)"; d.lineWidth = 2; d.setLineDash([7, 4]);
      var drawn = 0;
      pack.countries.forEach(function (c) {
        if (drawn >= 4 + s.industry.railways * 3) return;
        var held = c.regions.some(function (r) { return (g.owners || {})[r.id] === g.countryId; });
        if (!held || c.id === g.countryId) return;
        var cc = capital(g.packId, c.id);
        if (!cc[1]) return;
        d.beginPath(); d.moveTo(cx, cy); d.lineTo(X(cc[1]), Y(cc[2])); d.stroke();
        drawn++;
      });
      d.setLineDash([]);
    }
    /* factory smoke at capital */
    if (s.industry && s.industry.factories > 0 && cap[1]) {
      var fx = X(cap[1]), fy = Y(cap[2]);
      d.font = "14px serif"; d.textAlign = "center"; d.textBaseline = "middle";
      d.fillText("🏭", fx + 14, fy - 12);
      d.globalAlpha = 0.5;
      for (var i = 0; i < s.industry.factories; i++) {
        d.beginPath(); d.arc(fx + 14 + i * 5, fy - 24 - i * 6, 3.5 + i, 0, 7);
        d.fillStyle = "rgba(90,90,90,0.55)"; d.fill();
      }
      d.globalAlpha = 1;
    }
    /* trench / front lines */
    (g.wars || []).forEach(function (w) {
      var ec = capital(g.packId, w.enemy);
      if (!cap[1] || !ec[1]) return;
      var x1 = X(cap[1]), y1 = Y(cap[2]), x2 = X(ec[1]), y2 = Y(ec[2]);
      var mx = x1 + (x2 - x1) * (0.35 + clamp(w.progress || 0, 0, 100) / 100 * 0.3);
      var my = y1 + (y2 - y1) * (0.35 + clamp(w.progress || 0, 0, 100) / 100 * 0.3);
      var dx = x2 - x1, dy = y2 - y1, len = Math.max(1, Math.hypot(dx, dy));
      var nx = -dy / len, ny = dx / len;
      var f = (s.fronts || {})[w.enemy] || { entrench: 20 };
      d.strokeStyle = "rgba(122,36,26,0.92)"; d.lineWidth = 2.4; d.beginPath();
      var teeth = 9, span = clamp(26 + f.entrench * 0.5, 26, 74);
      for (var i = 0; i <= teeth; i++) {
        var tt = i / teeth - 0.5;
        var zig = (i % 2 ? 5 : -5);
        var px = mx + nx * tt * span * 2 + (dx / len) * zig;
        var py = my + ny * tt * span * 2 + (dy / len) * zig;
        if (i === 0) d.moveTo(px, py); else d.lineTo(px, py);
      }
      d.stroke();
      label("⚔ " + Math.round(w.progress || 0) + "%", mx, my - span - 8, "rgba(122,36,26,0.98)");
    });
  }

  /* ============ watcher: fleets, industry, coalition, difficulty ============ */
  var watcherBusy = false;
  function watcher() {
    if (document.hidden || watcherBusy) return;
    var g = game(), pack = packOf(g);
    if (!g || !pack) return;
    var s = g.sv11;
    if (!s) return; /* panel creates state; never ambush a fresh save */
    var fleetDue = s.fleets.some(function (f) { return g.day >= f.arriveDay; });
    var buildDue = s.building && g.day >= s.building.readyDay;
    var elapsed = (g.day || 0) - (s.lastTickDay || 0);
    if (elapsed < 30 && !fleetDue && !buildDue) return;
    watcherBusy = true;
    applyMain(function (gm) {
      var s2 = ensureSv11(gm), pack2 = packOf(gm), me2 = meOf(gm);
      if (!pack2 || !me2) return undefined;
      var months = clamp(Math.floor(((gm.day || 0) - (s2.lastTickDay || 0)) / 30), (fleetDue || buildDue) ? 0 : 1, 12);
      s2.lastTickDay = (s2.lastTickDay || 0) + months * 30;
      var notes = [];
      /* fleet arrivals: reveal + outpost */
      s2.fleets = s2.fleets.filter(function (f) {
        if (gm.day < f.arriveDay) return true;
        var dest = DESTS.find(function (d) { return d.id === f.destId; });
        s2.revealed[f.destId] = gm.day;
        if (dest) {
          s2.outposts.push({ destId: dest.id, name: dest.outpost, lon: dest.lon, lat: dest.lat, sinceDay: gm.day });
          gm.treasury += me2.gdp * dest.reward;
          gm.approval = clamp(gm.approval + 3, 0, 100);
          log11(gm, "🧭 Landfall: " + dest.name + " charted, " + dest.outpost + " founded");
          notes.push("🧭 " + dest.name + " charted! " + dest.outpost + " founded — trade income begins.");
        }
        return false;
      });
      /* construction complete */
      if (s2.building && gm.day >= s2.building.readyDay) {
        s2.industry[s2.building.kind] = s2.building.level;
        if (s2.building.kind === "factories") gm.approval = clamp(gm.approval - 1, 0, 100);
        if (s2.building.kind === "railways" || s2.building.kind === "telegraph")
          gm.stability = clamp((gm.stability || 60) + 2, 0, 100);
        log11(gm, "🏭 " + s2.building.name + " level " + s2.building.level + " complete");
        notes.push("🏭 " + s2.building.name + " level " + s2.building.level + " complete!");
        s2.building = null;
      }
      var diff = DIFFS[s2.difficulty] || DIFFS.normal;
      for (var i = 0; i < months; i++) {
        /* outpost + industry income */
        if (s2.outposts.length) gm.treasury += me2.gdp * 0.0011 * s2.outposts.length;
        gm.treasury += industryMonthly(gm);
        /* difficulty: treasury bonus/levy + rival army drift */
        if (diff.income) gm.treasury = Math.max(0, gm.treasury + me2.gdp * diff.income / 12);
        if (gm.aiArmy && diff.ai !== 1) {
          Object.keys(gm.aiArmy).forEach(function (id) {
            if (id !== gm.countryId) gm.aiArmy[id] = Math.max(4, Math.round(gm.aiArmy[id] * diff.ai));
          });
        }
        /* trench attrition blunted by entrenchment */
        (gm.wars || []).forEach(function (w) {
          var f = (s2.fronts || {})[w.enemy];
          if (!f) return;
          if (f.entrench > 55 && (w.enemyProgress || 0) > 0)
            w.enemyProgress = clamp(w.enemyProgress - 0.6, 0, 100);
          f.entrench = clamp(f.entrench + 0.8, 5, 95);
        });
      }
      /* coalition formation / joint war */
      var threat = threatOf(gm);
      if (!s2.coalition && threat >= diff.coalAt && (gm.day || 0) > 60) {
        var members = aliveList(gm)
          .filter(function (c) { return ((gm.relations || {})[c.id] || 0) < 25; })
          .sort(function (a, b) { return ((gm.aiArmy && gm.aiArmy[b.id]) || b.army) - ((gm.aiArmy && gm.aiArmy[a.id]) || a.army); })
          .slice(0, 4).map(function (c) { return c.id; });
        if (members.length >= 2) {
          s2.coalition = { members: members, sinceDay: gm.day, warnedDay: gm.day };
          members.forEach(function (id) {
            gm.relations[id] = clamp(((gm.relations || {})[id] || 0) - 30, -100, 100);
            if (gm.aiArmy && gm.aiArmy[id]) gm.aiArmy[id] = Math.round(gm.aiArmy[id] * 1.08);
          });
          var names = members.map(function (id) { var c = byId(pack2, id); return c ? c.name : id; }).join(", ");
          log11(gm, "🛡 Coalition formed against you: " + names);
          notes.push("🛡 A coalition forms against you: " + names + ". Appease, bribe, or conquer faster.");
        }
      } else if (s2.coalition && s2.coalition.members.length) {
        /* prune dead members; escalate if threat keeps rising */
        s2.coalition.members = s2.coalition.members.filter(function (id) {
          var c = byId(pack2, id);
          return c && c.regions.some(function (r) { return (gm.owners || {})[r.id] === id; });
        });
        if (!s2.coalition.members.length) s2.coalition = null;
        else if (threat >= diff.coalAt + 0.16 && gm.day - s2.coalition.sinceDay > 180 &&
                 (s2.difficulty === "hard" || s2.difficulty === "legendary")) {
          var attacker = s2.coalition.members[0];
          if (!(gm.wars || []).some(function (w) { return w.enemy === attacker; })) {
            gm.wars = gm.wars || [];
            var ac = byId(pack2, attacker);
            gm.wars.push({ enemy: attacker, progress: 0, enemyProgress: 0, stance: "advance",
              weariness: 0, casualties: 0, enemyCasualties: 0, started: gm.day, phase: "march",
              targetId: null, report: "The coalition strikes: " + (ac ? ac.name : attacker) + " declares war to contain you." });
            gm.relations[attacker] = -80;
            s2.coalition.sinceDay = gm.day;
            log11(gm, "🛡 Coalition war! " + (ac ? ac.name : attacker) + " declares war");
            notes.push("🛡 Coalition war! " + (ac ? ac.name : attacker) + " marches to contain your empire.");
          }
        }
      }
      return notes.length ? notes[notes.length - 1] : undefined;
    });
    watcherBusy = false;
  }

  /* ============ mount ============ */
  function mountButton() {
    if (document.getElementById("sv11-btn")) return true;
    var tools = document.getElementById("sv6-tools");
    if (!tools) return false;
    var btn = document.createElement("button");
    btn.id = "sv11-btn"; btn.type = "button";
    btn.className = "sv6-btn";
    btn.textContent = "🧭";
    btn.title = "Exploration, industry, war fronts, coalition & difficulty, save code";
    btn.setAttribute("aria-label", "Exploration fleets, industrial revolution, war fronts, coalition and difficulty, cloud save code");
    btn.addEventListener("click", function () { openPanel("explore"); });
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
  setInterval(function () { try { watcher(); } catch (e) {} }, 3000);
  setInterval(function () {
    if (document.hidden) return;
    try { mountButton(); } catch (e) {}
    try { drawMap(); } catch (e) {}
  }, 300);

  window.__SOVEREIGN_PASSC11__ = {
    stamp: "v-passc-11",
    eras: Object.keys(packs),
    realms1206: packs.e1206 ? packs.e1206.countries.length : 0,
    realms1526: packs.e1526 ? packs.e1526.countries.length : 0,
    realms1800: packs.e1800 ? packs.e1800.countries.length : 0,
    openPanel: openPanel,
    threat: function () { var g = game(); return g ? threatOf(g) : 0; }
  };
})();
