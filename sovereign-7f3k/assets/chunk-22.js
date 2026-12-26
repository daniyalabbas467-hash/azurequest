

/* SOVEREIGN v-passc-10 — Loop 10: 1683 Vienna + 1914 Great War playable,
   faith/ideology spread map mode + missionaries, culture & language
   assimilation of conquered regions, royal marriages / heirs / claims,
   vassal management (tribute rate, loyalty, levy, revolt), custom scenario
   editor (year / ruler / goal), generated ambience layers (court / sea /
   battle), iPhone performance audit + quality modes, map loop (strict zoom
   label tiers, deduped ranges/rivers). Video-audit fixes: Osman is Bey with
   a Chief Companion (never Grand Vizier / My Sultan), frontier-companion
   advisor portrait, plague/event + tribute grace periods, rail/panel-header/
   research-card/speed/date clipping fixes. One slow watcher, render-on-
   camera-change overlay, pointer-events none. No zip/base64 download. */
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
  function hashN(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }
  function applyMain(fn) { var b = bridge(); return b && b.get && b.get() ? b.apply(fn) : null; }
  function meOf(g) { var p = packOf(g); return p ? p.countries.find(function (c) { return c.id === g.countryId; }) || null : null; }
  function byId(pack, id) { return pack ? pack.countries.find(function (c) { return c.id === id; }) : null; }
  function aliveList(g) {
    var p = packOf(g); if (!p) return [];
    return p.countries.filter(function (c) {
      return c.id !== g.countryId && c.regions.some(function (r) { return (g.owners || {})[r.id] === c.id; });
    });
  }
  function regionsHeld(g, id) { return Object.keys(g.owners || {}).filter(function (k) { return g.owners[k] === id; }).length; }
  function capital(packId, id) { try { return window.y1(packId, id); } catch (e) { return ["Capital", 0, 0]; } }
  function money(g, v) {
    var b = bridge(), p = packOf(g);
    if (b && b.money && p) return b.money(p, v, g.countryId);
    return Math.round(v * 1000).toLocaleString("en-US");
  }

  /* ============ culture law: era-true titles everywhere ============ */
  var EXTRA_TERMS = {
    spain: { court: "Royal Council", courtTitle: "Royal Council", advisor: "Chief Minister", address: "Your Majesty", currency: "real", rail: "Council", council: "Council of Sovereigns" },
    germany: { court: "Imperial Court", courtTitle: "Imperial Court", advisor: "Reich Chancellor", address: "Your Imperial Majesty", currency: "mark", rail: "Court", council: "Council of Sovereigns" },
    uk: { court: "Privy Council", courtTitle: "Privy Council", advisor: "Prime Minister", address: "Your Majesty", currency: "pound sterling", rail: "Council", council: "Council of Sovereigns" },
    russia: { court: "Council of Ministers", courtTitle: "Council of Ministers", advisor: "Chairman of the Council", address: "Your Imperial Majesty", currency: "ruble", rail: "Council", council: "Council of Sovereigns" },
    usa: { court: "Cabinet", courtTitle: "The Cabinet", advisor: "Secretary of State", address: "Mr President", currency: "dollar", rail: "Cabinet", council: "Council of Sovereigns" },
    japan: { court: "Privy Council", courtTitle: "Privy Council", advisor: "Prime Minister", address: "Your Imperial Majesty", currency: "yen", rail: "Council", council: "Council of Sovereigns" },
    china: { court: "State Council", courtTitle: "State Council", advisor: "Premier", address: "Your Excellency", currency: "yuan", rail: "Council", council: "Council of Sovereigns" },
    iran: { court: "Royal Court", courtTitle: "Royal Court", advisor: "Grand Vizier (Sadr-e Azam)", address: "Your Imperial Majesty", currency: "toman", rail: "Court", council: "Council of Sovereigns" },
    egypt: { court: "Khedivial Court", courtTitle: "Khedivial Court", advisor: "Prime Minister", address: "Your Highness", currency: "Egyptian pound", rail: "Court", council: "Council of Sovereigns" },
    india: { court: "Viceroy's Council", courtTitle: "Viceroy's Council", advisor: "Viceroy", address: "Your Excellency", currency: "rupee", rail: "Council", council: "Council of Sovereigns" },
    x040: { court: "Imperial Council", courtTitle: "Imperial Council", advisor: "Minister-President", address: "Your Imperial Majesty", currency: "krone", rail: "Council", council: "Council of Sovereigns" },
    x380: { court: "Royal Council", courtTitle: "Royal Council", advisor: "Prime Minister", address: "Your Majesty", currency: "lira", rail: "Council", council: "Council of Sovereigns" },
    x724: { court: "Royal Council", courtTitle: "Royal Council", advisor: "Prime Minister", address: "Your Majesty", currency: "peseta", rail: "Council", council: "Council of Sovereigns" }
  };
  var origTerms = window.__SV_T;
  window.__SV_T = function (id) {
    var g = game(), pid = g && g.packId;
    if (pid === "e1299" && id === "ottoman")
      return { court: "Bey's Council", courtTitle: "The Bey's Council", advisor: "Chief Companion",
        address: "My Bey", currency: "akçe", rail: "Council", council: "Council of Beys & Sovereigns" };
    if (pid === "e1299" && id === "byzantium")
      return { court: "Imperial Court", courtTitle: "Imperial Court", advisor: "Megas Logothetes",
        address: "Your Imperial Majesty", currency: "hyperpyron", rail: "Court", council: "Council of Sovereigns" };
    if (pid === "e1914" && id === "ottoman")
      return { court: "Imperial Divan", courtTitle: "The Imperial Divan", advisor: "Grand Vizier",
        address: "My Sultan", currency: "kuruş", rail: "Divan", council: "Divan of Sovereigns" };
    if ((pid === "e1914" || pid === "e1683" || pid === "custom") && EXTRA_TERMS[id]) return EXTRA_TERMS[id];
    if (id === "spain" && pid && pid !== "modern") return EXTRA_TERMS.spain;
    return origTerms ? origTerms(id)
      : { court: "Royal Council", courtTitle: "Royal Council", advisor: "Chancellor", address: "Your Majesty", currency: "ducat", rail: "Council", council: "Council of Sovereigns" };
  };
  function terms(id, packId) {
    if (packId === "e1299" && id === "ottoman") return window.__SV_T(id);
    return window.__SV_T(id);
  }

  /* ============ era construction helpers ============ */
  function drop(pack, ids) { pack.countries = pack.countries.filter(function (c) { return ids.indexOf(c.id) < 0; }); }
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
  function absorb(pack, fromId, toId, prefix) {
    var from = byId(pack, fromId), to = byId(pack, toId);
    if (!from || !to || from === to) return;
    from.regions.forEach(function (r) {
      if (prefix && r.name.indexOf(prefix) !== 0) r.name = prefix + " — " + r.name;
      to.regions.push(r);
    });
    drop(pack, [fromId]);
  }
  function fixEvents(pack, fromYear, toYear) {
    (pack.events || []).forEach(function (e) {
      e.body = String(e.body || "").split(fromYear).join(toYear);
      e.title = String(e.title || "").split(fromYear).join(toYear);
    });
  }

  /* ============ 1683 · Vienna ============ */
  if (packs.e1566 && !packs.e1683) {
    var p83 = clone(packs.e1566);
    p83.id = "e1683";
    p83.label = "1683 · Vienna";
    p83.sub = "Kara Mustafa Pasha at the gates of Europe — Sobieski rides to the relief";
    p83.startYear = 1683;
    p83.mapNote = "Stylised map of Europe & the Near East, 1683 — flintlock, bayonet and the last great siege of Vienna";
    p83.tradeGoods = "coffee, silk, grain, wool and American silver";
    p83.research = [
      { id: "flintlock83", name: "Flintlock Muskets", desc: "Faster, surer fire than the matchlock — infantry firepower doubles.", days: 50 },
      { id: "bayonet83", name: "Plug & Socket Bayonets", desc: "Musketeers become their own pikemen; the pike square dies.", days: 45 },
      { id: "parallels83", name: "Siege Parallels (Vauban)", desc: "Trenches creep toward the walls under covering fire.", days: 55 },
      { id: "line83", name: "Ships of the Line", desc: "Broadside fleets fight in line ahead; galleys fade.", days: 60 },
      { id: "koprulu83", name: "Köprülü Reforms", desc: "Sound coin, honest registers, disciplined timars — the empire restored.", days: 45 }];
    p83.units = {
      ottoman: [{ name: "Janissary Musketeers", desc: "The sultan's household infantry, flintlock-armed." },
        { name: "Crimean Tatar Horse", desc: "Steppe raiders who screen and plunder ahead of the host." },
        { name: "Imperial Siege Train", desc: "Bronze cannon, miners and sappers before Vienna." }],
      european: [{ name: "Line Infantry", desc: "Drilled battalions firing by platoon." },
        { name: "Winged Hussars / Cuirassiers", desc: "Heavy shock cavalry — Sobieski's hammer." },
        { name: "Field Artillery", desc: "Regimental guns marching with the battalions." }],
      eastern: [{ name: "Household Guard", desc: "The ruler's own elite." },
        { name: "Horse Archers & Musketeers", desc: "Swift cavalry of the east." },
        { name: "Siege Train", desc: "Cannon and engineers." }],
      african: (p83.units && p83.units.african) || [] };
    rule(byId(p83, "ottoman"), "Ottoman Empire", "Mehmed IV", "Sultan", "1648–1687",
      "The Hunter Sultan reigns, but Grand Vizier Kara Mustafa Pasha commands. Vienna — the Red Apple — is besieged.",
      "Mehmed the Hunter; Kara Mustafa leads the host", 30, 2300, 118,
      { title: "Take Vienna", desc: "Break the Habsburg capital before Sobieski's relief army arrives.", captureRegion: "hu20-west", captureFrom: "hungary" });
    rule(byId(p83, "habsburg"), "Habsburg Austria & Empire", "Leopold I", "Emperor", "1658–1705",
      "Leopold has fled Vienna; Starhemberg holds the walls and waits for Poland.",
      "Leopold I, emperor besieged in his own capital", 10, 950, 78,
      { title: "Hold Vienna", desc: "Survive the siege, then drive the Ottomans from Hungary." });
    rule(byId(p83, "hungary"), "Principality of Transylvania", "Michael I Apafi", "Prince", "1661–1690",
      "Transylvania survives between Sultan and Emperor; Thököly's kuruc rebels hold Upper Hungary for the Porte.",
      "Michael Apafi, tributary prince of Transylvania", 2.5, 340, 42);
    renameRegion(byId(p83, "hungary"), "hu20-west", "Vienna & Western Hungary");
    renameRegion(byId(p83, "hungary"), "hu-belgrade", "Transylvania & Upper Hungary");
    rule(byId(p83, "france"), "Kingdom of France", "Louis XIV", "King", "1643–1715",
      "The Sun King builds Versailles, annexes Strasbourg, and watches Vienna burn from afar.",
      "Louis XIV, the Sun King", 19, 1600, 95);
    rule(byId(p83, "england"), "Kingdom of England", "Charles II", "King", "1660–1685",
      "Restoration England: plague and fire survived, Tangier abandoned, Exclusion Crisis raging.",
      "Charles II, the Merry Monarch", 5.5, 760, 52);
    rule(byId(p83, "spain"), "Spain", "Charles II", "King", "1665–1700",
      "The last Spanish Habsburg, sickly and childless; every court in Europe schemes for his inheritance.",
      "Charles the Bewitched, last of his line", 8, 820, 62);
    rule(byId(p83, "portugal"), "Kingdom of Portugal", "Peter II", "Prince Regent", "1668–1706",
      "Peter rules for his deposed brother; Brazil's gold age is about to begin.",
      "Peter II, regent of Portugal", 2, 520, 44);
    rule(byId(p83, "poland"), "Polish–Lithuanian Commonwealth", "John III Sobieski", "King", "1674–1696",
      "The Lion of Lechistan has beaten the Ottomans at Khotyn. Now Vienna begs his aid.",
      "John III Sobieski, saviour of Vienna", 9, 780, 82,
      { title: "Relieve Vienna", desc: "March to the Kahlenberg and break Kara Mustafa's host." });
    rule(byId(p83, "moscow"), "Tsardom of Russia", "Ivan V & Peter I", "Co-Tsars", "1682–1696",
      "Two boy tsars share the throne; their sister Sophia truly governs. A giant stirs.",
      "Sophia Alekseyevna, regent for Ivan and Peter", 11, 820, 76);
    rule(byId(p83, "safavid"), "Safavid Persia", "Suleiman I", "Shah", "1666–1694",
      "Shah Suleiman's court is splendid and indolent; the Afghan frontier festers.",
      "Shah Suleiman, heir of Abbas", 9, 860, 66);
    rule(byId(p83, "babur"), "Mughal Empire", "Aurangzeb", "Padishah", "1658–1707",
      "Alamgir Aurangzeb grinds through the Deccan wars, expanding the greatest empire on Earth.",
      "Aurangzeb Alamgir, conqueror of the Deccan", 100, 2600, 120,
      { title: "Finish the Deccan", desc: "Swallow Golconda and Bijapur into the Mughal peace." });
    rule(byId(p83, "lodi"), "Sultanate of Golconda", "Abul Hasan Qutb Shah", "Sultan", "1672–1687",
      "Diamond-rich Golconda defies Aurangzeb behind the walls of Hyderabad.",
      "Abul Hasan, last Qutb Shahi sultan", 6, 640, 54);
    renameRegion(byId(p83, "lodi"), "lo-ganges", "Golconda & the Deccan");
    rule(byId(p83, "venice"), "Republic of Venice", "Alvise Contarini", "Doge", "1676–1684",
      "Venice has lost Crete; Morosini dreams of reconquering the Morea.",
      "Doge Alvise Contarini of Venice", 2, 700, 48);
    rule(byId(p83, "papal"), "Papal States", "Innocent XI", "Pope", "1676–1689",
      "Innocent XI bankrolls the Holy League and defies Louis XIV.",
      "Innocent XI, pope of the Holy League", 1.5, 420, 30);
    rule(byId(p83, "rhodes"), "Knights of Malta", "Gregorio Carafa", "Grand Master", "1680–1690",
      "The Order's galleys still harry Ottoman shipping from Valletta.",
      "Gregorio Carafa, Grand Master of Malta", 0.4, 210, 28);
    renameRegion(byId(p83, "rhodes"), "rh-main", "Malta");
    rule(byId(p83, "mali"), "Bambara Kingdoms", "Bambara chiefs of Ségou", "Faama", "c. 1683",
      "Mali has fallen; Bambara war-chiefs carve kingdoms from its ashes on the Niger.",
      "The Bambara faama of the middle Niger", 3, 330, 40);
    rule(byId(p83, "songhai"), "Pashalik of Timbuktu", "Arma pashas", "Pasha", "c. 1683",
      "Moroccan Arma gunmen rule Timbuktu's ruins, far from Marrakech and fading.",
      "The Arma pashas of Timbuktu", 2.5, 360, 42);
    rule(byId(p83, "ethiopia"), "Ethiopian Empire", "Iyasu I", "Emperor", "1682–1706",
      "Young Iyasu the Great inherits Gondar's castles and a restive nobility.",
      "Iyasu I, emperor of Ethiopia", 6.5, 520, 56);
    rule(byId(p83, "kongo"), "Kingdom of Kongo", "Garcia III", "Mani Kongo", "1669–1685",
      "Civil war tears Kongo; rival kings hold São Salvador and the hills.",
      "Garcia III, Mani Kongo in a divided realm", 2.5, 330, 40);
    fixEvents(p83, "1520", "1683"); fixEvents(p83, "1566", "1683");
    packs.e1683 = p83;
  }

  /* ============ 1914 · The Great War ============ */
  if (packs.modern && !packs.e1914) {
    var p14 = clone(packs.modern);
    p14.id = "e1914";
    p14.mode = "empire";
    p14.label = "1914 · The Great War";
    p14.sub = "The last century of the old empires — Sarajevo, the Marne, Gallipoli";
    p14.startYear = 1914;
    p14.currency = "coin";
    p14.approvalLabel = "Legitimacy & Mandate";
    p14.briefingLabel = "War Cabinet Briefing";
    p14.missionsLabel = "War Aims";
    p14.researchLabel = "War Ministry Innovations";
    p14.taxLabels = ["Land & income tax", "War loans & industry", "Customs & tariffs"];
    p14.leaderLabel = "Sovereign";
    p14.tradeGoods = "coal, steel, grain, oil, rubber and cotton";
    p14.mapNote = "Stylised world map, 1914 — empires and colonies, borders simplified for play";
    p14.buildings = [
      { id: "farm", name: "Granaries & Rail Sidings", icon: "🌾", cost: 0.9, days: 20, desc: "Grain stores and sidings to feed cities and armies.", effect: "+Food, +Approval" },
      { id: "factory", name: "Steelworks & Arsenals", icon: "🏭", cost: 2.2, days: 36, desc: "Krupp-scale steel, shells and rifles.", effect: "+Income, +Army" },
      { id: "power", name: "Coal & Telegraph Grid", icon: "⚡", cost: 2.4, days: 40, desc: "Coal, current and wire — the nerves of a modern state.", effect: "+Energy, +Income" },
      { id: "hospital", name: "Military Hospitals", icon: "🏥", cost: 1.6, days: 32, desc: "Red Cross wards behind the front.", effect: "+Health, +Approval" },
      { id: "school", name: "Universities & Staff College", icon: "🎓", cost: 1.5, days: 40, desc: "Engineers, chemists and general-staff officers.", effect: "+Education, faster research" },
      { id: "barracks", name: "Depot Barracks", icon: "🪖", cost: 1.8, days: 26, desc: "Conscription depots and training grounds.", effect: "+Army capacity" },
      { id: "fortress", name: "Fortress Ring", icon: "🏰", cost: 2.0, days: 50, desc: "Concrete forts and heavy turrets — Verdun, Przemyśl, Erzurum.", effect: "+Defence, +Stability" },
      { id: "foundry", name: "Heavy Artillery Works", icon: "🔥", cost: 2.2, days: 44, desc: "Howitzers that crack fortress concrete.", effect: "+Army strength in sieges" },
      { id: "shipyard", name: "Dreadnought Yard", icon: "⚓", cost: 2.6, days: 55, desc: "Slipways for battleships and battlecruisers.", effect: "+Fleet, +Trade" },
      { id: "palace", name: "Capital & Monuments", icon: "🕌", cost: 2.4, days: 60, desc: "Palaces, parliaments and victory columns.", effect: "++Legitimacy" }];
    p14.laws = [
      { id: "conscription14", name: "Universal Conscription", desc: "Every young man to the colours.", approval: -5, income: -0.01, stability: 3 },
      { id: "warbonds14", name: "War Bonds", desc: "Patriotic loans fill the war chest.", approval: 2, income: 0.04, stability: 1 },
      { id: "rationing14", name: "Rationing & Price Controls", desc: "Bread queues stay orderly — mostly.", approval: -2, income: 0.01, stability: 4 },
      { id: "censorship14", name: "Press Censorship", desc: "No bad news from the front.", approval: -3, income: 0, stability: 3 },
      { id: "womenwork14", name: "Women's War Work", desc: "Shell girls and nurses keep the nation running.", approval: 4, income: 0.03, stability: 2 },
      { id: "landreform14", name: "Land for Soldiers", desc: "Promise farms to returning veterans.", approval: 6, income: -0.02, stability: 3 },
      { id: "railcontrol14", name: "State Railway Control", desc: "Mobilisation timetables rule the rails.", approval: -1, income: 0.02, stability: 3 },
      { id: "anticorrupt14", name: "War Profiteering Courts", desc: "Hang the speculators, feed the front.", approval: 6, income: 0.01, stability: 4 }];
    p14.doctrines = [
      { id: "nationalism", name: "Nationalism", desc: "The nation above all.", income: 0, approval: 2, army: 0.1 },
      { id: "militarism14", name: "Militarism", desc: "The general staff plans; the nation marches.", income: -0.02, approval: 0, army: 0.16 },
      { id: "liberalism", name: "Liberalism", desc: "Free trade and parliaments.", income: 0.08, approval: 0, army: -0.05 },
      { id: "conservatism", name: "Conservatism", desc: "Throne, altar and order.", income: -0.02, approval: 2, army: 0.03 },
      { id: "socialism", name: "Socialism", desc: "Workers of the world, unite — or enlist?", income: -0.05, approval: 5, army: 0 },
      { id: "pacifism", name: "Pacifism", desc: "Arbitration over artillery.", income: 0.03, approval: 3, army: -0.2 }];
    p14.research = [
      { id: "machineguns14", name: "Machine-Gun Companies", desc: "Maxims and Vickers that reap infantry like wheat.", days: 45 },
      { id: "heavyart14", name: "Heavy Howitzers", desc: "42cm mortars against fortress concrete.", days: 55 },
      { id: "dreadnought14", name: "Dreadnought Programme", desc: "All-big-gun battleships and fire control.", days: 65 },
      { id: "aviation14", name: "Military Aviation", desc: "Reconnaissance aeroplanes over the trenches.", days: 50 },
      { id: "submarine14", name: "Submarine Warfare", desc: "U-boats against the enemy's lifelines.", days: 55 },
      { id: "wireless14", name: "Wireless & Field Telephones", desc: "Command and control across a continent of fronts.", days: 40 }];
    p14.units = {
      ottoman: [{ name: "Nizam Infantry Division", desc: "Anatolian conscripts under German-trained officers." },
        { name: "Cavalry & Camel Corps", desc: "Desert horsemen of Arabia and Mesopotamia." },
        { name: "Heavy Artillery", desc: "Krupp guns guarding the Straits." }],
      european: [{ name: "Infantry Division", desc: "Rifles, machine guns and barbed wire." },
        { name: "Cavalry Corps", desc: "Lancers and hussars — glorious, and obsolete." },
        { name: "Heavy Artillery", desc: "Howitzers that flatten fortresses." }],
      eastern: [{ name: "Infantry Division", desc: "Mass conscript infantry." },
        { name: "Cavalry Corps", desc: "Steppe and desert horsemen." },
        { name: "Field Artillery", desc: "Quick-firing guns." }],
      african: [{ name: "Askari Battalions", desc: "Colonial infantry of the African campaigns." },
        { name: "Mounted Rifles", desc: "Horsemen of the savanna." },
        { name: "Mountain Guns", desc: "Pack artillery for bush warfare." }],
      modern: [{ name: "Infantry Division", desc: "Boots on the ground." },
        { name: "Cavalry Brigade", desc: "Horsemen and armoured cars." },
        { name: "Artillery Regiment", desc: "Field and heavy guns." }] };
    p14.diplomacy = [
      { id: "improve", name: "Send Envoy & Gifts", desc: "Ambassadors, loans and warm letters." },
      { id: "marriage", name: "Royal Marriage", desc: "Bind two dynasties by blood." },
      { id: "tribute", name: "Demand Tribute", desc: "Gold each year, or face the army." },
      { id: "vassal", name: "Demand Vassalage", desc: "They keep their throne — under yours." },
      { id: "alliance", name: "Alliance", desc: "Sworn mutual defence." },
      { id: "holywar", name: "Call to Faith & Nation", desc: "Jihad, crusade or national rising — faith rallies soldiers." },
      { id: "war", name: "Declare War", desc: "Armies march; fortresses must be besieged." },
      { id: "peace", name: "Offer Peace", desc: "End the war, keep conquered land." }];
    p14.events = [
      { title: "Mobilisation chaos", body: "Reservists flood the stations; the timetables groan. Harvests stand ungathered as the men march away.", choices: [
        { label: "Feed and equip them properly", cost: "Treasury −, Legitimacy +", treasury: -0.02, approval: 4, stability: 2 },
        { label: "Speed above all", cost: "Legitimacy −", treasury: 0, approval: -4, stability: -2 }] },
      { title: "Blockade and shortages", body: "Enemy cruisers strangle trade. Coal, cotton and bread grow dear in the capital.", choices: [
        { label: "Ration fairly, subsidise bread", cost: "Treasury −, Legitimacy ++", treasury: -0.025, approval: 6, stability: 3 },
        { label: "Let prices find their level", cost: "Legitimacy −−", treasury: 0.01, approval: -7, stability: -4 }] },
      { title: "Refugees at the frontier", body: "Columns of families flee the fighting, begging bread and shelter in your provinces.", choices: [
        { label: "Open camps and granaries", cost: "Treasury −, Legitimacy +", treasury: -0.015, approval: 5, stability: 2 },
        { label: "Close the border", cost: "Legitimacy −", treasury: 0, approval: -5, stability: 1 }] },
      { title: "War loan triumph", body: "Banks and widows alike subscribe to the patriotic loan; the treasury breathes again.", choices: [
        { label: "Spend on shells and guns", cost: "Treasury +, Army +", treasury: 0.03, approval: 2, stability: 1 },
        { label: "Hoard for a long war", cost: "Treasury ++", treasury: 0.045, approval: 0, stability: 2 }] },
      { title: "Sickness in the trenches", body: "Typhus and dysentery stalk the camps; the surgeons beg for soap, quinine and clean water.", choices: [
        { label: "Fund field hospitals", cost: "Treasury −, Legitimacy +", treasury: -0.02, approval: 5, stability: 2 },
        { label: "The front must endure", cost: "Legitimacy −", treasury: 0, approval: -6, stability: -3 }] }];
    p14.newsTemplates = [
      "Envoys of {a} arrive at the court of {b} bearing ultimatums",
      "{a} mobilises reservists on the frontier of {b}",
      "Dreadnoughts of {a} coal for sea; {b} watches",
      "War loans in {a} are oversubscribed; {b} seeks credit",
      "Cavalry of {a} screens the border with {b}",
      "{b} protests the blockade declared by {a}",
      "A royal marriage is whispered between {a} and {b}",
      "Shell production in {a} doubles; {b} answers in kind"];
    /* --- borders of 1914, stylised: merge the obvious anachronisms --- */
    var ott14 = byId(p14, "turkiye");
    if (ott14) { ott14.id = "ottoman"; ott14.culture = "ottoman"; }
    absorb(p14, "pakistan", "india", "British India");
    absorb(p14, "x050", "india", "British India");   /* Bengal */
    absorb(p14, "x376", "ottoman", "Ottoman Syria"); /* Palestine */
    absorb(p14, "x634", "ottoman", "Ottoman Arabia"); /* Qatar */
    absorb(p14, "x784", "ottoman", "Ottoman Arabia"); /* Trucial coast */
    absorb(p14, "x414", "ottoman", "Ottoman Arabia"); /* Kuwait */
    absorb(p14, "x804", "russia", "Russian Empire"); /* Ukraine */
    absorb(p14, "x112", "russia", "Russian Empire"); /* Belarus */
    absorb(p14, "x616", "russia", "Congress Poland");
    absorb(p14, "x246", "russia", "Grand Duchy of Finland");
    absorb(p14, "x233", "russia", "Baltic Governorates");
    absorb(p14, "x428", "russia", "Baltic Governorates");
    absorb(p14, "x440", "russia", "Baltic Governorates");
    absorb(p14, "x348", "x040", "Kingdom of Hungary");
    absorb(p14, "x203", "x040", "Bohemia");
    absorb(p14, "x703", "x040", "Slovakia");
    absorb(p14, "x191", "x040", "Croatia");
    absorb(p14, "x070", "x040", "Bosnia-Herzegovina");
    absorb(p14, "x705", "x040", "Carniola");
    rule(byId(p14, "ottoman"), "Ottoman Empire", "Mehmed V", "Sultan", "1909–1918",
      "The Sick Man of Europe holds the Straits. Enver, Talaat and Djemal truly govern; Germany courts the Porte.",
      "Mehmed V Reshad, sultan-caliph of a besieged empire", 21, 900, 72,
      { title: "Hold the Straits", desc: "Keep Constantinople and the Dardanelles; win back Egypt and the Caucasus." });
    rule(byId(p14, "germany"), "German Empire", "Wilhelm II", "Kaiser", "1888–1918",
      "The Schlieffen Plan, the High Seas Fleet, and a Kaiser who cannot keep silent.",
      "Wilhelm II, German Emperor and King of Prussia", 67, 2800, 110,
      { title: "Win the Two-Front War", desc: "Crush France in six weeks, then turn east on Russia." });
    byId(p14, "germany").culture = "european";
    rule(byId(p14, "uk"), "British Empire", "George V", "King-Emperor", "1910–1936",
      "The empire on which the sun never sets; the Royal Navy guards every sea lane.",
      "George V, King-Emperor", 45, 2700, 86,
      { title: "Master the Seas", desc: "Blockade Germany, hold the Channel ports, keep India and Egypt." });
    byId(p14, "uk").culture = "european";
    rule(byId(p14, "france"), "French Third Republic", "Raymond Poincaré", "President", "1913–1920",
      "Revanche for Alsace-Lorraine; Plan XVII sends the poilus east in red trousers.",
      "President Poincaré of the Republic", 40, 1900, 92,
      { title: "Recover Alsace-Lorraine", desc: "Drive the invader from sacred soil." });
    byId(p14, "france").culture = "european";
    rule(byId(p14, "russia"), "Russian Empire", "Nicholas II", "Tsar", "1894–1917",
      "The steamroller: endless men, few rifles, and a court haunted by Rasputin.",
      "Nicholas II, Tsar of all the Russias", 170, 1800, 115,
      { title: "Take Constantinople", desc: "Win the Straits and free the Slav brothers." });
    byId(p14, "russia").culture = "european";
    rule(byId(p14, "x040"), "Austria-Hungary", "Franz Joseph I", "Emperor", "1848–1916",
      "The old emperor buries his heir at Sarajevo and sends Serbia an ultimatum it cannot accept.",
      "Franz Joseph, emperor-king of the Dual Monarchy", 52, 1500, 88,
      { title: "Punish Serbia", desc: "A short, sharp war to save the monarchy's honour." });
    if (byId(p14, "x040")) byId(p14, "x040").culture = "european";
    rule(byId(p14, "x380"), "Kingdom of Italy", "Victor Emmanuel III", "King", "1900–1946",
      "Italy weighs the Triple Alliance against Allied promises of Trento and Trieste.",
      "Victor Emmanuel III, king of Italy", 36, 1100, 70);
    rule(byId(p14, "x724"), "Kingdom of Spain", "Alfonso XIII", "King", "1886–1931",
      "Neutral Spain sells to both sides and grows rich on the war.",
      "Alfonso XIII of Spain", 20, 700, 48);
    rule(byId(p14, "usa"), "United States", "Woodrow Wilson", "President", "1913–1921",
      "Neutral in thought and deed — for now. American banks finance the Allies.",
      "President Woodrow Wilson", 99, 3800, 60,
      { title: "Keep America at Peace", desc: "Or make the world safe for democracy — your choice." });
    rule(byId(p14, "japan"), "Empire of Japan", "Taishō", "Emperor", "1912–1926",
      "Japan eyes Germany's Pacific colonies and Shandong under the Anglo-Japanese alliance.",
      "Emperor Taishō of Japan", 52, 1100, 76);
    byId(p14, "japan").culture = "eastern";
    rule(byId(p14, "china"), "Republic of China", "Yuan Shikai", "President", "1912–1916",
      "Yuan Shikai rules a republic in name; warlords gather and Japan presses the Twenty-One Demands.",
      "President Yuan Shikai", 430, 1400, 70);
    byId(p14, "china").culture = "eastern";
    rule(byId(p14, "india"), "British Raj", "Lord Hardinge", "Viceroy", "1910–1916",
      "India's sepoys sail for France and Mesopotamia; the jewel of the crown pays in blood.",
      "Lord Hardinge, Viceroy of India", 315, 1300, 78);
    rule(byId(p14, "iran"), "Qajar Persia", "Ahmad Shah", "Shah", "1909–1925",
      "A boy shah, Russian and British spheres, and oil at Abadan.",
      "Ahmad Shah Qajar", 10, 420, 38);
    byId(p14, "iran").culture = "eastern";
    rule(byId(p14, "egypt"), "Khedivate of Egypt", "Abbas II", "Khedive", "1892–1914",
      "British-occupied Egypt guards the Suez Canal; the Khedive plots with Constantinople.",
      "Abbas Hilmi II, Khedive of Egypt", 12, 520, 42);
    rule(byId(p14, "saudi"), "Emirate of Nejd", "Ibn Saud", "Emir", "1902–1953",
      "Abdulaziz ibn Saud holds Riyadh and the Nejd; the Rashidis hold Ha'il. Arabia is a chessboard.",
      "Abdulaziz ibn Saud, Emir of Nejd", 1.5, 260, 40);
    rule(byId(p14, "x688"), "Kingdom of Serbia", "Peter I", "King", "1903–1921",
      "Little Serbia, victor of the Balkan Wars, faces the Habsburg ultimatum.",
      "Peter I Karađorđević of Serbia", 4.5, 340, 52,
      { title: "Survive the Ultimatum", desc: "Hold Belgrade and the Morava valley against Austria-Hungary." });
    rule(byId(p14, "x100"), "Kingdom of Bulgaria", "Ferdinand I", "Tsar", "1887–1918",
      "Ferdinand nurses revenge for the Second Balkan War; both alliances bid for Bulgaria.",
      "Ferdinand I, Tsar of Bulgaria", 4.8, 380, 56);
    rule(byId(p14, "x642"), "Kingdom of Romania", "Carol I", "King", "1881–1914",
      "Old Carol, a Hohenzollern, holds Romania neutral while Transylvania beckons.",
      "Carol I of Romania", 7.5, 460, 54);
    rule(byId(p14, "x300"), "Kingdom of Greece", "Constantine I", "King", "1913–1917",
      "Constantine, the Kaiser's brother-in-law, quarrels with Venizelos over the war.",
      "Constantine I of the Hellenes", 4.8, 400, 50);
    rule(byId(p14, "x056"), "Kingdom of Belgium", "Albert I", "King", "1909–1934",
      "Gallant little Belgium stands across the Schlieffen road to Paris.",
      "Albert I, the Soldier King", 7.6, 620, 46,
      { title: "Hold the Yser", desc: "Flood the polders and keep a scrap of Belgium free." });
    rule(byId(p14, "x528"), "Netherlands", "Wilhelmina", "Queen", "1890–1948",
      "Armed neutrality behind the Water Line; refugees pour across the border.",
      "Queen Wilhelmina of the Netherlands", 6.2, 700, 44);
    rule(byId(p14, "x208"), "Kingdom of Denmark", "Christian X", "King", "1912–1947",
      "Denmark mines the Belts and trades with both sides.",
      "Christian X of Denmark", 2.9, 420, 32);
    rule(byId(p14, "x578"), "Kingdom of Norway", "Haakon VII", "King", "1905–1957",
      "Norway's merchant fleet sails for Britain through U-boat waters.",
      "Haakon VII of Norway", 2.4, 380, 30);
    rule(byId(p14, "x752"), "Kingdom of Sweden", "Gustaf V", "King", "1907–1950",
      "Sweden guards its iron ore and its neutrality alike.",
      "Gustaf V of Sweden", 4.7, 560, 40);
    rule(byId(p14, "x620"), "Portuguese Republic", "Manuel de Arriaga", "President", "1911–1915",
      "A young republic, an old empire in Africa, and Britain calling in the alliance.",
      "President Manuel de Arriaga", 6, 380, 36);
    rule(byId(p14, "x008"), "Principality of Albania", "Wilhelm of Wied", "Prince", "1914",
      "A German prince for a new Albania — if the clans and Essad Pasha allow it.",
      "Prince Wilhelm of Wied", 0.8, 180, 24);
    rule(byId(p14, "x499"), "Kingdom of Montenegro", "Nicholas I", "King", "1860–1918",
      "Old Nicholas, father-in-law of kings, stands with Serbia.",
      "Nicholas I of Montenegro", 0.5, 170, 30);
    rule(byId(p14, "brazil"), "United States of Brazil", "Hermes da Fonseca", "President", "1910–1914",
      "Coffee, rubber and dreadnoughts; Brazil watches the Atlantic war.",
      "President Hermes da Fonseca", 25, 700, 44);
    rule(byId(p14, "canada"), "Dominion of Canada", "Duke of Connaught", "Governor General", "1911–1916",
      "Canada answers the Empire's call; the first contingent sails for Salisbury Plain.",
      "The Duke of Connaught, Governor General", 8, 800, 46);
    rule(byId(p14, "australia"), "Commonwealth of Australia", "Ronald Munro Ferguson", "Governor-General", "1914–1920",
      "The ANZACs are coming — to Gallipoli, though none know it yet.",
      "Sir Ronald Munro Ferguson, Governor-General", 5, 700, 44);
    /* every remaining court gets a named government, never "undefined" */
    p14.countries.forEach(function (c) {
      if (!c.ruler) { c.ruler = "the government of " + c.name; c.title = "Government"; c.reign = "1914"; }
      if (!c.hook) c.hook = c.name + " in the year the old world went to war.";
      if (!c.mission) c.mission = { title: "Survive the Great War", desc: "Keep your land, your treasury and your throne through 1918." };
    });
    /* majors first in the picker */
    var order14 = ["ottoman", "germany", "uk", "france", "russia", "x040", "x380", "usa", "japan", "china", "india", "x688", "x056"];
    p14.countries.sort(function (a, b) {
      var ia = order14.indexOf(a.id), ib = order14.indexOf(b.id);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    packs.e1914 = p14;
  }
  if (window.ol) {
    window.ol["e1683:ottoman"] = ["Constantinople", 28.97, 41.01];
    window.ol["e1683:habsburg"] = ["Vienna", 16.37, 48.21];
    window.ol["e1683:poland"] = ["Warsaw", 21.01, 52.23];
    window.ol["e1914:ottoman"] = ["Constantinople", 28.97, 41.01];
    window.ol["e1914:x040"] = ["Vienna", 16.37, 48.21];
    window.ol["e1914:x380"] = ["Rome", 12.5, 41.9];
    window.ol["e1914:x688"] = ["Belgrade", 20.45, 44.82];
    window.ol["e1914:india"] = ["Delhi", 77.21, 28.61];
    if (!window.ol.ottoman) window.ol.ottoman = ["Constantinople", 28.97, 41.01];
  }
  if (window.ul) {
    window.ul.x040 = "Catholicism"; window.ul.x380 = "Catholicism";
    window.ul.x688 = "Orthodox Christianity"; window.ul.india = "Hinduism / Islam";
  }

  /* ============ custom scenario pack (rebuilt on load) ============ */
  var CUSTOM_KEY = "sovereign-sv10-custom";
  function buildCustom(def) {
    if (!def || !packs[def.base]) return null;
    var p = clone(packs[def.base]);
    p.id = "custom";
    p.label = def.year + " · Custom Scenario";
    p.sub = def.goalText || "Your own century, your own goal";
    p.startYear = def.year;
    p.mapNote = "Custom scenario · " + def.year + " · " + (packs[def.base].label || def.base);
    var c = byId(p, def.countryId);
    if (c && def.goalText) c.mission = { title: "Custom Goal", desc: def.goalText,
      captureRegion: def.captureRegion || undefined, captureFrom: def.captureFrom || undefined };
    packs.custom = p;
    return p;
  }
  try { buildCustom(JSON.parse(localStorage.getItem(CUSTOM_KEY) || "null")); } catch (e) {}

  /* ============ state ============ */
  function ensureSv10(g) {
    if (!g.sv10) g.sv10 = {
      regions: {}, missionaries: [], marriages: [], heirs: [], claims: [],
      vassals: {}, goal: null, goalDone: false, lastTickDay: g.day || 0, log: []
    };
    return g.sv10;
  }
  function log10(g, msg) {
    var s = ensureSv10(g);
    s.log.unshift("Day " + (g.day || 0) + " · " + msg);
    s.log = s.log.slice(0, 14);
    if (g.news) g.news.unshift(msg);
  }
  var FAITH_COLORS = [
    [/sunni|islam/i, "#0e9a6c"], [/shi/i, "#0e7a8a"], [/catholic/i, "#c9a227"],
    [/orthodox/i, "#7a4a9e"], [/protestant|anglican/i, "#4a7ab5"], [/hindu/i, "#e07a2a"],
    [/buddh/i, "#d94a6a"], [/jewish|judaism/i, "#3a6ad9"], [/shinto/i, "#c0392b"],
    [/traditional|folk/i, "#8a6d3b"], [/christian/i, "#b58a2a"]];
  function faithColor(f) {
    for (var i = 0; i < FAITH_COLORS.length; i++) if (FAITH_COLORS[i][0].test(f || "")) return FAITH_COLORS[i][1];
    return "#9e8a5a";
  }
  function faithOf(countryId, culture) {
    if (window.ul && window.ul[countryId]) return window.ul[countryId];
    var byCulture = { ottoman: "Sunni Islam", european: "Catholicism", eastern: "Sunni Islam",
      african: "traditional faith", modern: "national ideology" };
    return byCulture[culture] || "the old faith";
  }
  function cultureWord(c) {
    if (!c) return "local";
    var map = { ottoman: "Turkish", european: "European", eastern: "Persianate", african: "African", modern: "national" };
    return map[c.culture] || c.culture || "local";
  }
  function ideologyOf(g, c) {
    if (g.packId === "modern" || g.packId === "e1914") {
      var d = packOf(g) && packOf(g).doctrines && c.id === g.countryId
        ? (packOf(g).doctrines.find(function (x) { return x.id === g.doctrine; }) || {}).name : null;
      return d || faithOf(c.id, c.culture);
    }
    return faithOf(c.id, c.culture);
  }
  /* seed / read a region's faith + culture state */
  function regionState(g, pack, region, origCountry) {
    var s = ensureSv10(g), st = s.regions[region.id];
    var ownerId = (g.owners || {})[region.id] || origCountry.id;
    var owner = byId(pack, ownerId) || origCountry;
    if (!st) {
      var conquered = ownerId !== origCountry.id;
      var h = hashN(region.id + g.packId) % 18;
      st = {
        faith: faithOf(origCountry.id, origCountry.culture), faithPct: 62 + h,
        culture: cultureWord(origCountry), culturePct: 58 + (h % 14),
        ownerFaith: faithOf(owner.id, owner.culture), ownerFaithPct: conquered ? 8 + (h % 10) : 62 + h,
        ownerCulture: cultureWord(owner), ownerCulturePct: conquered ? 6 + (h % 9) : 58 + (h % 14),
        unrest: conquered ? 34 + (h % 20) : 6 + (h % 8)
      };
      s.regions[region.id] = st;
    }
    /* owner changed since seeding: reset the incoming share */
    if (st.ownerId && st.ownerId !== ownerId) {
      st.ownerFaith = faithOf(owner.id, owner.culture); st.ownerFaithPct = Math.min(st.ownerFaithPct, 14);
      st.ownerCulture = cultureWord(owner); st.ownerCulturePct = Math.min(st.ownerCulturePct, 12);
      st.unrest = clamp(st.unrest + 22, 0, 100);
    }
    st.ownerId = ownerId;
    return st;
  }
  function allRegions(g) {
    var pack = packOf(g); if (!pack) return [];
    var out = [];
    pack.countries.forEach(function (c) {
      c.regions.forEach(function (r) { out.push({ region: r, orig: c }); });
    });
    return out;
  }
  function myRegions(g) {
    return allRegions(g).filter(function (x) { return (g.owners || {})[x.region.id] === g.countryId; });
  }

  /* ============ styles: audit fixes + panel ============ */
  var css = document.createElement("style");
  css.textContent = [
    "#sv10-btn{background:linear-gradient(180deg,#6c3483,#351a42);color:#ffe9a3;border:1.5px solid #f6dc8a;box-shadow:0 6px 16px rgba(0,0,0,.45);cursor:pointer}",
    ".sv10-modal{position:fixed;inset:0;z-index:98;display:flex;align-items:center;justify-content:center;background:rgba(3,20,28,.55);padding:.7rem}",
    ".sv10-card{max-height:90dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;width:min(96vw,36rem);background:#f6e7c3;border:2.5px solid #c9a227;border-radius:20px;padding:1rem 1.05rem;color:#33270e;box-shadow:0 22px 50px rgba(0,0,0,.6);font-family:Georgia,serif}",
    ".sv10-card h3{margin:.05rem 0 .3rem;font-size:1.28rem;font-family:Cinzel,Georgia,serif}",
    ".sv10-tabs{display:flex;gap:.32rem;flex-wrap:wrap;margin:.45rem 0 .6rem}",
    ".sv10-tab{border:1.5px solid #b08d4f;background:rgba(255,255,255,.55);color:#33270e;border-radius:999px;padding:.34rem .62rem;font-weight:900;font-size:12px;cursor:pointer}",
    ".sv10-tab.on{background:linear-gradient(180deg,#6c3483,#351a42);color:#f6dc8a;border-color:#c9a227}",
    ".sv10-row{background:rgba(255,255,255,.55);border:1px solid rgba(201,162,39,.55);border-radius:13px;padding:.6rem .75rem;margin:.45rem 0;overflow:hidden}",
    ".sv10-row b{font-size:14.5px}.sv10-row small{display:block;color:#7c5f0e;font-weight:700;margin-top:.12rem;line-height:1.45}",
    ".sv10-act{float:right;background:linear-gradient(180deg,#177a68,#0a4a42);color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;padding:.42rem .8rem;font-weight:900;font-size:12.5px;cursor:pointer;margin-left:.4rem}",
    ".sv10-act:disabled{opacity:.45}.sv10-act.danger{background:linear-gradient(180deg,#b03a2e,#7c241a);color:#ffe9e3}",
    ".sv10-act.plum{background:linear-gradient(180deg,#6c3483,#351a42)}",
    ".sv10-bar{height:10px;border-radius:999px;background:rgba(51,39,14,.18);overflow:hidden;margin:.35rem 0}",
    ".sv10-bar i{display:block;height:100%;background:linear-gradient(90deg,#6c3483,#c9a227)}",
    ".sv10-close{float:right;background:#0a4a42;color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;width:2.2rem;height:2.2rem;font-weight:900;cursor:pointer}",
    ".sv10-note{font-size:12.5px;font-weight:700;color:#7c5f0e;line-height:1.5}",
    ".sv10-select,.sv10-input{width:100%;box-sizing:border-box;padding:.55rem;border:1.5px solid #b08d4f;border-radius:10px;background:#fffaf0;color:#33270e;font-weight:800;font-size:14px;margin:.3rem 0}",
    ".sv10-chip{display:inline-block;border:1.5px solid #b08d4f;border-radius:999px;padding:.18rem .55rem;font-size:11.5px;font-weight:900;margin:.12rem .12rem 0 0;background:rgba(255,255,255,.6)}",
    /* --- strict zoom label tiers: world = realms+oceans only --- */
    "body.sv10-z-world #sv6-overlay,body.sv10-z-world #sv8-overlay,body.sv10-z-world #sv9-overlay{display:none!important}",
    "body.sv10-z-mid #sv9-overlay{display:none!important}",
    /* --- left rail text never clipped --- */
    "div:has(>button[aria-label='Missions']){left:max(.45rem,env(safe-area-inset-left,0px))!important;overflow:visible!important}",
    "div:has(>button[aria-label='Missions']) .rail-btn{width:3.55rem!important;border-radius:16px!important;height:auto!important;min-height:2.9rem!important;padding:.3rem .08rem!important;overflow:visible!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px}",
    "div:has(>button[aria-label='Missions']) .rail-btn span{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;font-size:7.5px!important;line-height:1.05!important;max-width:3.4rem;text-align:center}",
    "@media (orientation:landscape) and (max-height:560px){div:has(>button[aria-label='Missions']) .rail-btn{width:2.6rem!important;min-height:2.35rem!important}div:has(>button[aria-label='Missions']) .rail-btn span{font-size:7.5px!important;max-width:2.5rem}}",
    /* --- panel header: icons never overlap the title --- */
    ".game-panel .panel-head{display:flex!important;align-items:center;gap:.5rem;padding-right:.7rem!important;min-height:3rem}",
    ".game-panel .panel-head h2,.game-panel .panel-head h3{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin:0}",
    ".game-panel .panel-head button,.game-panel .panel-head svg{flex:none!important;position:relative!important}",
    /* --- research cards: no overlap/ghost, room for cost line --- */
    ".panel-body .tech-node,.panel-body .p-card{position:relative;overflow:hidden;transform:none!important;animation:none!important}",
    ".panel-body .tech-node{min-height:4.6rem;padding:.55rem .5rem!important}",
    ".sv10-resmeta{display:block;margin-top:.3rem;font-size:11px;font-weight:900;color:#7c5f0e;line-height:1.4}",
    /* --- speed buttons + date box never clipped / overlapping --- */
    ".hud-bar{padding-right:max(.55rem,env(safe-area-inset-right,0px))!important;box-sizing:border-box;max-width:100vw}",
    "div[role=group][aria-label^='Game speed']{flex:none!important;flex-wrap:nowrap!important;margin-right:max(.15rem,env(safe-area-inset-right,0px));gap:.28rem!important}",
    ".speed-btn{flex:none!important;white-space:nowrap!important}",
    ".date-card{flex:none!important;position:relative;z-index:5;background:rgba(10,16,26,.92)!important;border-radius:12px}",
    ".date-card p{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "@media (orientation:portrait) and (max-width:480px){body .date-card{width:4.3rem!important}body .speed-btn{width:1.72rem!important}}",
    /* --- perf quality modes --- */
    "body.sv10-perf-low #sv6-overlay,body.sv10-perf-low #sv9-overlay{display:none!important}",
    "body.sv10-perf-low .advisor-in,body.sv10-perf-low .game-panel{animation:none!important}",
    "body.sv10-perf-balanced #sv9-overlay{opacity:.55}",
    "div[role=dialog][aria-label='Advisor briefing']{z-index:60!important}",
    "div[role=dialog][aria-label='Advisor briefing']>div:last-child{background:#f6e7c3!important;border-radius:18px}"
  ].join("\n");
  document.head.appendChild(css);

  /* ============ panel ============ */
  var modal = null, currentTab = "faith", selTarget = "", faithMode = false;
  var editor = { base: "e1453", countryId: "ottoman", year: 1453, goal: "conquer", target: "", armed: false };
  function closePanel() { if (modal) { modal.remove(); modal = null; } }
  function reopenSoon() { setTimeout(function () { if (modal) openPanel(currentTab); }, 60); }
  function targetOptions(g, selected, list) {
    return (list || aliveList(g)).map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (c.id === selected ? " selected" : "") + ">" +
        esc((c.title ? c.title + " " : "") + (c.ruler || c.name) + " — " + c.name) + "</option>";
    }).join("");
  }
  function openPanel(tab) {
    currentTab = tab || currentTab;
    var g = game(), pack = packOf(g);
    if (!g || !pack) return;
    closePanel();
    var me = meOf(g), t = terms(g.countryId, g.packId);
    modal = document.createElement("div");
    modal.className = "sv10-modal";
    modal.innerHTML = '<div class="sv10-card" role="dialog" aria-label="Faith, dynasty and vassals">' +
      '<button class="sv10-close" data-close type="button" aria-label="Close">✕</button>' +
      "<h3>🕊 Faith · Dynasty · Vassals</h3>" +
      '<p class="sv10-note">' + esc(t.advisor) + " reports to " + esc(t.address) + " · " +
      esc(me ? me.name : "") + " · " + esc(pack.label) + " · Day " + (g.day || 0) +
      " · Treasury " + esc(money(g, g.treasury)) + "</p>" +
      '<div class="sv10-tabs">' +
      [["faith", "🕊 Faith & Culture"], ["dynasty", "💍 Dynasty"], ["vassals", "👑 Vassals"],
       ["editor", "🗺 Scenario Editor"], ["sound", "🎵 Ambience"], ["perf", "⚙ Performance"]]
        .map(function (x) {
          return '<button type="button" class="sv10-tab' + (x[0] === currentTab ? " on" : "") +
            '" data-tab="' + x[0] + '">' + x[1] + "</button>";
        }).join("") + '</div><div id="sv10-body"></div>' +
      '<p class="sv10-note">Build v-passc-15 · faith spread · assimilation · marriages &amp; claims · vassals · scenario editor · ambience</p></div>';
    document.body.appendChild(modal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.hasAttribute("data-close")) closePanel();
    });
    modal.querySelectorAll(".sv10-tab").forEach(function (b) {
      b.addEventListener("click", function () { openPanel(b.dataset.tab); });
    });
    renderTab(modal.querySelector("#sv10-body"), g, pack);
  }
  function renderTab(body, g, pack) {
    if (currentTab === "faith") return renderFaith(body, g, pack);
    if (currentTab === "dynasty") return renderDynasty(body, g, pack);
    if (currentTab === "vassals") return renderVassals(body, g, pack);
    if (currentTab === "editor") return renderEditor(body, g, pack);
    if (currentTab === "sound") return renderSound(body, g, pack);
    return renderPerf(body, g, pack);
  }

  /* ---------- faith & culture ---------- */
  function renderFaith(body, g, pack) {
    var me = meOf(g), s = ensureSv10(g);
    var mine = myRegions(g).map(function (x) {
      return { x: x, st: regionState(g, pack, x.region, x.orig) };
    }).sort(function (a, b) { return b.st.unrest - a.st.unrest; });
    var conquered = mine.filter(function (m) { return m.x.orig.id !== g.countryId; });
    var avgFaith = mine.length ? Math.round(mine.reduce(function (a, m) { return a + m.st.ownerFaithPct; }, 0) / mine.length) : 0;
    var avgCult = mine.length ? Math.round(mine.reduce(function (a, m) { return a + m.st.ownerCulturePct; }, 0) / mine.length) : 0;
    var missionaryWord = pack.mode === "modern" ? "ideology missions" : (g.packId === "e1914" ? "chaplains & schoolmasters" : "missionaries & dervishes");
    var cost = me ? me.gdp * 0.012 : 10;
    var html = '<div class="sv10-row"><button class="sv10-act plum" data-act="mode" type="button">' +
      (faithMode ? "Hide map mode" : "Show on map") + "</button>" +
      "<b>" + esc(ideologyOf(g, me || {})) + " · " + esc(cultureWord(me)) + " culture</b>" +
      "<small>Your lands: " + avgFaith + "% your faith/ideology · " + avgCult + "% your culture/language · " +
      conquered.length + " conquered region" + (conquered.length === 1 ? "" : "s") +
      " assimilating. Map mode paints every region by its majority faith (disc size = share). " +
      "Send " + missionaryWord + " to speed conversion; schools and settlers follow.</small>" +
      '<div class="sv10-bar"><i style="width:' + avgFaith + '%"></i></div></div>';
    if (s.missionaries.length) {
      html += '<p class="sv10-note">Active missions: ' + s.missionaries.map(function (m) {
        return esc(m.regionName) + " (" + Math.max(0, m.untilDay - g.day) + "d)";
      }).join(" · ") + "</p>";
    }
    if (!conquered.length) {
      html += '<div class="sv10-row"><b>No conquered regions yet</b><small>Take a foreign region and its people keep their own faith, language and unrest — ' +
        missionaryWord + " and time will bind them to your realm. Assimilation lowers revolt risk and raises tax yield.</small></div>";
    }
    conquered.slice(0, 14).forEach(function (m) {
      var active = s.missionaries.some(function (mm) { return mm.regionId === m.x.region.id; });
      html += '<div class="sv10-row"><button class="sv10-act" data-mission="' + esc(m.x.region.id) + '" type="button"' +
        (active || g.treasury < cost ? " disabled" : "") + ">" +
        (active ? "Mission active" : "Send mission · " + esc(money(g, cost))) + "</button>" +
        "<b>" + esc(m.x.region.name) + "</b> <span class='sv10-chip' style='border-color:" + faithColor(m.st.faith) + "'>" +
        esc(m.st.faith) + " " + Math.round(m.st.faithPct) + "%</span>" +
        "<small>Was " + esc(m.x.orig.name) + " · your faith " + Math.round(m.st.ownerFaithPct) +
        "% · your culture/language " + Math.round(m.st.ownerCulturePct) + "% (" + esc(m.st.culture) +
        " still spoken) · unrest " + Math.round(m.st.unrest) + "%" +
        (m.st.unrest > 55 ? " — revolt risk high" : "") + "</small>" +
        '<div class="sv10-bar"><i style="width:' + Math.round(m.st.ownerCulturePct) + '%"></i></div></div>';
    });
    body.innerHTML = html;
    var modeBtn = body.querySelector("[data-act=mode]");
    if (modeBtn) modeBtn.addEventListener("click", function () {
      faithMode = !faithMode;
      if (faithMode) closePanel();
      drawFaith();
      if (!faithMode) reopenSoon();
    });
    body.querySelectorAll("[data-mission]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var rid = btn.dataset.mission;
        applyMain(function (gm) {
          var s2 = ensureSv10(gm), me2 = meOf(gm), pack2 = packOf(gm);
          var c2 = me2 ? me2.gdp * 0.012 : 10;
          if (gm.treasury < c2) return "Treasury too thin for a mission.";
          var found = allRegions(gm).find(function (x) { return x.region.id === rid; });
          if (!found) return "Region lost.";
          gm.treasury -= c2;
          s2.missionaries.push({ regionId: rid, regionName: found.region.name, untilDay: gm.day + 180 });
          regionState(gm, pack2, found.region, found.orig);
          log10(gm, "🕊 Mission sent to " + found.region.name);
          return "🕊 Missionaries ride for " + found.region.name + " — six months of preaching and schools.";
        });
        reopenSoon();
      });
    });
  }

  /* ---------- dynasty: marriages, heirs, claims ---------- */
  var HEIR_NAMES = {
    ottoman: ["Bayezid", "Murad", "Mustafa", "Selim", "Ahmed", "Mehmed"],
    european: ["Charles", "Philip", "Ferdinand", "Maximilian", "Henry", "Louis"],
    eastern: ["Abbas", "Husayn", "Ali", "Yusuf", "Ismail"],
    african: ["Askia", "Mansa", "Kongo", "Iyasu"],
    modern: ["Alex", "Jordan", "Sam", "Robin"]
  };
  function renderDynasty(body, g, pack) {
    var me = meOf(g), s = ensureSv10(g), alive = aliveList(g);
    if (!selTarget || !alive.some(function (c) { return c.id === selTarget; }))
      selTarget = alive.length ? alive[0].id : "";
    var dowry = me ? me.gdp * 0.02 : 10;
    var empire = pack.mode === "empire";
    var html = "";
    if (s.heirs.length) {
      html += s.heirs.map(function (h, i) {
        return '<div class="sv10-row">' +
          (h.designated ? "" : '<button class="sv10-act" data-heir="' + i + '" type="button">Designate heir</button>') +
          "<b>👑 " + esc(h.name) + "</b> <span class='sv10-chip'>" + (h.designated ? "designated heir" : "of the blood") + "</span>" +
          "<small>Born day " + h.bornDay + " to your house and " + esc(h.motherRealm) +
          " · carries a claim on " + esc(h.motherRealm) + "</small></div>";
      }).join("");
    } else {
      html += '<div class="sv10-row"><b>No heir of a foreign marriage yet</b><small>' +
        (empire ? "A royal marriage binds courts, and a child of two dynasties carries a claim on both thrones."
                : "A dynastic marriage still turns heads — and gives your house a claim abroad.") + "</small></div>";
    }
    if (s.marriages.length) {
      html += '<p class="sv10-note">Marriages: ' + s.marriages.map(function (m) {
        return esc(m.realmName) + (m.childDueDay && g.day < m.childDueDay ? " (child expected in " + (m.childDueDay - g.day) + "d)" : "");
      }).join(" · ") + "</p>";
    }
    if (s.claims.length) {
      html += s.claims.map(function (cl, i) {
        var targetAlive = alive.some(function (c) { return c.id === cl.realmId; });
        var atWar = (g.wars || []).some(function (w) { return w.enemy === cl.realmId; });
        return '<div class="sv10-row"><button class="sv10-act danger" data-claim="' + i + '" type="button"' +
          (!targetAlive || atWar ? " disabled" : "") + ">" + (atWar ? "At war" : "Press claim") + "</button>" +
          "<b>⚜ Claim on " + esc(cl.realmName) + "</b><small>Through " + esc(cl.through) +
          " · pressing it declares a justified war: your army fights with +morale, other courts judge you less harshly.</small></div>";
      }).join("");
    }
    html += '<div class="sv10-row"><b>' + (empire ? "💍 Arrange a royal marriage" : "💍 Arrange a dynastic marriage") + "</b>" +
      "<small>Dowry " + esc(money(g, dowry)) + " · relations +30 · a child within the year brings a claim on their throne. " +
      "Acceptance rises with relations and your power.</small>" +
      '<select class="sv10-select" id="sv10-target" aria-label="Marriage partner">' + targetOptions(g, selTarget, alive) + "</select>" +
      '<button class="sv10-act plum" data-act="marry" type="button" style="float:none">Propose marriage</button></div>';
    body.innerHTML = html;
    var sel = body.querySelector("#sv10-target");
    if (sel) sel.addEventListener("change", function () { selTarget = sel.value; });
    body.querySelectorAll("[data-heir]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = Number(btn.dataset.heir);
        applyMain(function (gm) {
          var s2 = ensureSv10(gm);
          s2.heirs.forEach(function (h, j) { h.designated = j === i; });
          gm.stability = clamp((gm.stability || 60) + 4, 0, 100);
          gm.approval = clamp(gm.approval + 2, 0, 100);
          log10(gm, "👑 " + s2.heirs[i].name + " designated heir");
          return "👑 " + s2.heirs[i].name + " is designated heir — the court breathes easier.";
        });
        reopenSoon();
      });
    });
    body.querySelectorAll("[data-claim]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = Number(btn.dataset.claim);
        applyMain(function (gm) {
          var s2 = ensureSv10(gm), cl = s2.claims[i];
          if (!cl) return "Claim faded.";
          if ((gm.wars || []).some(function (w) { return w.enemy === cl.realmId; })) return "Already at war.";
          gm.wars = gm.wars || [];
          gm.wars.push({ enemy: cl.realmId, progress: 0, enemyProgress: 0, stance: "advance",
            weariness: 0, casualties: 0, enemyCasualties: 0, started: gm.day, phase: "march",
            targetId: null, report: "The army marches to press the dynastic claim on " + cl.realmName + "." });
          gm.relations[cl.realmId] = -70;
          gm.army = Math.round((gm.army || 0) * 1.05);
          s2.claims.splice(i, 1);
          log10(gm, "⚜ Claim pressed on " + cl.realmName + " — war!");
          return "⚜ War for the claim on " + cl.realmName + "! Your host marches with right on its side.";
        });
        closePanel();
      });
    });
    var marry = body.querySelector("[data-act=marry]");
    if (marry) marry.addEventListener("click", function () {
      applyMain(function (gm) {
        var s2 = ensureSv10(gm), me2 = meOf(gm), pack2 = packOf(gm);
        var tgt = byId(pack2, selTarget);
        if (!tgt || !me2) return "No court chosen.";
        var d2 = me2.gdp * 0.02;
        if (gm.treasury < d2) return "The dowry is beyond the treasury.";
        if (s2.marriages.some(function (m) { return m.realmId === tgt.id; })) return "Already bound by marriage to " + tgt.name + ".";
        var rel = (gm.relations || {})[tgt.id] || 0;
        var power = (gm.army || 0) / Math.max(1, (gm.aiArmy && gm.aiArmy[tgt.id]) || tgt.army);
        var chance = clamp(42 + rel * 0.45 + (power - 1) * 22, 8, 94);
        gm.treasury -= d2;
        if (Math.random() * 100 > chance) {
          gm.relations[tgt.id] = clamp(rel - 8, -100, 100);
          log10(gm, "💍 " + tgt.name + " refused the marriage");
          return "💍 " + (tgt.ruler || tgt.name) + " refuses the match (" + Math.round(chance) + "% was judged). The dowry is spent on envoys.";
        }
        gm.relations[tgt.id] = clamp(rel + 30, -100, 100);
        gm.treaties = gm.treaties || {};
        gm.treaties[tgt.id] = Array.from(new Set([].concat(gm.treaties[tgt.id] || [], ["marriage"])));
        s2.marriages.push({ realmId: tgt.id, realmName: tgt.name, day: gm.day, childDueDay: gm.day + 270 });
        log10(gm, "💍 Royal marriage with " + tgt.name);
        return "💍 Wedding bells! Your house is bound to " + tgt.name + " (" + Math.round(chance) + "% judged). A child — and a claim — may follow.";
      });
      reopenSoon();
    });
  }

  /* ---------- vassals ---------- */
  function vassalList(g) {
    var s = ensureSv10(g), out = [];
    Object.keys(g.treaties || {}).forEach(function (cid) {
      var list = g.treaties[cid] || [];
      if (list.indexOf("vassal") >= 0 || list.indexOf("tribute") >= 0) {
        if (!s.vassals[cid]) s.vassals[cid] = { loyalty: 58, rate: 1, sinceDay: g.day || 0, kind: list.indexOf("vassal") >= 0 ? "vassal" : "tribute" };
        out.push(cid);
      }
    });
    return out;
  }
  function renderVassals(body, g, pack) {
    var me = meOf(g), s = ensureSv10(g), alive = aliveList(g);
    var vids = vassalList(g);
    var html = '<div class="sv10-row"><b>👑 Your tributaries</b><small>Standard tribute already flows into the treasury daily. ' +
      "Raise the rate for bonus gold at loyalty's cost, grant autonomy to bind them closer, call their levy in war — " +
      "let loyalty rot and they revolt.</small></div>";
    if (!vids.length) html += '<div class="sv10-row"><b>No vassals yet</b><small>Demand vassalage from a weaker neighbour below, or through Diplomacy.</small></div>';
    vids.forEach(function (cid) {
      var c = byId(pack, cid), v = s.vassals[cid];
      if (!c) return;
      var yearly = ((g.aiGdp && g.aiGdp[cid]) || c.gdp) * (v.kind === "vassal" ? 0.05 : 0.03) * v.rate;
      html += '<div class="sv10-row"><b>' + esc(c.name) + "</b> <span class='sv10-chip'>" + esc(v.kind) + "</span>" +
        "<small>" + esc(c.ruler || "") + " · loyalty " + Math.round(v.loyalty) + "%" +
        (v.loyalty < 30 ? " — revolt brewing" : "") + " · tribute rate ×" + v.rate.toFixed(2) +
        " · ≈" + esc(money(g, yearly)) + "/year · " + regionsHeld(g, cid) + " regions</small>" +
        '<div class="sv10-bar"><i style="width:' + clamp(v.loyalty, 0, 100) + '%"></i></div>' +
        '<button class="sv10-act" data-vact="raise" data-vid="' + esc(cid) + '" type="button" style="float:none">Raise tribute</button> ' +
        '<button class="sv10-act" data-vact="lower" data-vid="' + esc(cid) + '" type="button" style="float:none">Ease tribute</button> ' +
        '<button class="sv10-act plum" data-vact="levy" data-vid="' + esc(cid) + '" type="button" style="float:none">Call levy</button> ' +
        '<button class="sv10-act danger" data-vact="release" data-vid="' + esc(cid) + '" type="button" style="float:none">Release</button></div>';
    });
    var candidates = alive.filter(function (c) { return vids.indexOf(c.id) < 0; })
      .sort(function (a, b) { return ((g.aiArmy && g.aiArmy[a.id]) || a.army) - ((g.aiArmy && g.aiArmy[b.id]) || b.army); });
    if (candidates.length) {
      if (!selTarget || !candidates.some(function (c) { return c.id === selTarget; })) selTarget = candidates[0].id;
      html += '<div class="sv10-row"><b>Demand vassalage</b><small>Weaker courts bend; proud ones refuse and remember the insult. ' +
        "Your army vs theirs and relations decide.</small>" +
        '<select class="sv10-select" id="sv10-vtarget" aria-label="Vassalage target">' + targetOptions(g, selTarget, candidates) + "</select>" +
        '<button class="sv10-act plum" data-act="demand" type="button" style="float:none">Demand vassalage</button></div>';
    }
    body.innerHTML = html;
    var sel = body.querySelector("#sv10-vtarget");
    if (sel) sel.addEventListener("change", function () { selTarget = sel.value; });
    body.querySelectorAll("[data-vact]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = btn.dataset.vact, cid = btn.dataset.vid;
        applyMain(function (gm) {
          var s2 = ensureSv10(gm), pack2 = packOf(gm), c = byId(pack2, cid);
          var v = s2.vassals[cid];
          if (!c || !v) return "That bond is gone.";
          if (act === "raise") { v.rate = clamp(v.rate + 0.25, 0.5, 2); v.loyalty = clamp(v.loyalty - 9, 0, 100);
            return "Tribute from " + c.name + " raised to ×" + v.rate.toFixed(2) + " — their court grumbles."; }
          if (act === "lower") { v.rate = clamp(v.rate - 0.25, 0.5, 2); v.loyalty = clamp(v.loyalty + 10, 0, 100);
            gm.relations[cid] = clamp(((gm.relations || {})[cid] || 0) + 6, -100, 100);
            return "Tribute from " + c.name + " eased to ×" + v.rate.toFixed(2) + " — loyalty warms."; }
          if (act === "levy") {
            var levy = Math.max(2, Math.round(((gm.aiArmy && gm.aiArmy[cid]) || c.army) * 0.18));
            gm.army = (gm.army || 0) + levy; v.loyalty = clamp(v.loyalty - 7, 0, 100);
            log10(gm, "👑 Levy of " + levy + " called from " + c.name);
            return "👑 " + c.name + " sends a levy of " + levy + " to your host.";
          }
          if (act === "release") {
            gm.treaties[cid] = (gm.treaties[cid] || []).filter(function (x) { return x !== "vassal" && x !== "tribute"; });
            delete s2.vassals[cid];
            gm.relations[cid] = clamp(((gm.relations || {})[cid] || 0) + 25, -100, 100);
            log10(gm, "🕊 " + c.name + " released from vassalage");
            return "🕊 " + c.name + " is free — and grateful.";
          }
          return undefined;
        });
        reopenSoon();
      });
    });
    var demand = body.querySelector("[data-act=demand]");
    if (demand) demand.addEventListener("click", function () {
      applyMain(function (gm) {
        var s2 = ensureSv10(gm), pack2 = packOf(gm), tgt = byId(pack2, selTarget);
        if (!tgt) return "No court chosen.";
        var rel = (gm.relations || {})[tgt.id] || 0;
        var power = (gm.army || 0) / Math.max(1, (gm.aiArmy && gm.aiArmy[tgt.id]) || tgt.army);
        var chance = clamp(18 + (power - 1) * 38 + rel * 0.25, 4, 92);
        if (Math.random() * 100 > chance) {
          gm.relations[tgt.id] = clamp(rel - 16, -100, 100);
          log10(gm, "👑 " + tgt.name + " refused vassalage");
          return "👑 " + (tgt.ruler || tgt.name) + " refuses to kneel (" + Math.round(chance) + "% was judged).";
        }
        gm.treaties = gm.treaties || {};
        gm.treaties[tgt.id] = Array.from(new Set([].concat(gm.treaties[tgt.id] || [], ["vassal"])));
        s2.vassals[tgt.id] = { loyalty: 52, rate: 1, sinceDay: gm.day, kind: "vassal" };
        log10(gm, "👑 " + tgt.name + " kneels as your vassal");
        return "👑 " + tgt.name + " kneels! Tribute flows daily; keep their loyalty or face revolt.";
      });
      reopenSoon();
    });
  }

  /* ---------- scenario editor ---------- */
  var GOALS = [
    ["conquer", "Conquer a named realm's heartland"],
    ["regions", "Hold 12 regions"],
    ["treasury", "Amass a great treasury"],
    ["approval", "Reach 80% legitimacy/approval"],
    ["survive", "Survive 10 years on the throne"]];
  function renderEditor(body, g, pack) {
    var eraIds = Object.keys(packs).filter(function (id) { return id !== "custom"; });
    if (!packs[editor.base]) editor.base = "e1453";
    var basePack = packs[editor.base];
    if (!byId(basePack, editor.countryId)) editor.countryId = basePack.countries[0].id;
    var others = basePack.countries.filter(function (c) { return c.id !== editor.countryId; });
    if (!editor.target || !others.some(function (c) { return c.id === editor.target; }))
      editor.target = others.length ? others[0].id : "";
    var ruler = byId(basePack, editor.countryId);
    body.innerHTML =
      '<div class="sv10-row"><b>🗺 Build your own scenario</b><small>Pick a base era (its technology and courts), ' +
      "a ruler, a start year and a goal. Starting replaces the current campaign — save it first if you love it.</small>" +
      '<label class="sv10-note">Base era</label><select class="sv10-select" id="sv10-ed-base">' +
      eraIds.map(function (id) {
        return '<option value="' + id + '"' + (id === editor.base ? " selected" : "") + ">" + esc(packs[id].label) + "</option>";
      }).join("") + "</select>" +
      '<label class="sv10-note">Ruler</label><select class="sv10-select" id="sv10-ed-ruler">' +
      basePack.countries.map(function (c) {
        return '<option value="' + esc(c.id) + '"' + (c.id === editor.countryId ? " selected" : "") + ">" +
          esc((c.title ? c.title + " " : "") + (c.ruler || c.name) + " — " + c.name) + "</option>";
      }).join("") + "</select>" +
      '<label class="sv10-note">Start year (1200–2026)</label>' +
      '<input class="sv10-input" id="sv10-ed-year" type="number" min="1200" max="2026" value="' + editor.year + '">' +
      '<label class="sv10-note">Goal</label><select class="sv10-select" id="sv10-ed-goal">' +
      GOALS.map(function (x) {
        return '<option value="' + x[0] + '"' + (x[0] === editor.goal ? " selected" : "") + ">" + x[1] + "</option>";
      }).join("") + "</select>" +
      (editor.goal === "conquer"
        ? '<label class="sv10-note">Target realm</label><select class="sv10-select" id="sv10-ed-target">' +
          others.map(function (c) {
            return '<option value="' + esc(c.id) + '"' + (c.id === editor.target ? " selected" : "") + ">" + esc(c.name) + "</option>";
          }).join("") + "</select>" : "") +
      '<p class="sv10-note">You will rule as ' + esc(ruler ? (ruler.title + " " + ruler.ruler + " of " + ruler.name) : "") +
      " from " + editor.year + ".</p>" +
      '<button class="sv10-act ' + (editor.armed ? "danger" : "plum") + '" data-act="start" type="button" style="float:none">' +
      (editor.armed ? "⚠ Tap again — replace current campaign" : "▶ Start custom scenario") + "</button></div>";
    function bind(id, fn) { var el = body.querySelector(id); if (el) el.addEventListener("change", function () { fn(el.value); editor.armed = false; reopenSoon(); }); }
    bind("#sv10-ed-base", function (v) { editor.base = v; editor.year = packs[v].startYear; editor.countryId = packs[v].countries[0].id; });
    bind("#sv10-ed-ruler", function (v) { editor.countryId = v; });
    bind("#sv10-ed-year", function (v) { editor.year = clamp(Math.round(Number(v) || editor.year), 1200, 2026); });
    bind("#sv10-ed-goal", function (v) { editor.goal = v; });
    bind("#sv10-ed-target", function (v) { editor.target = v; });
    body.querySelector("[data-act=start]").addEventListener("click", function () {
      if (!editor.armed) { editor.armed = true; reopenSoon(); return; }
      editor.armed = false;
      startCustom();
    });
  }
  function startCustom() {
    var basePack = packs[editor.base];
    var ruler = byId(basePack, editor.countryId);
    var target = byId(basePack, editor.target);
    var goalText = {
      conquer: "Conquer the heartland of " + (target ? target.name : "your rival") + ".",
      regions: "Hold 12 regions under your banner.",
      treasury: "Amass a treasury of " + money({ packId: editor.base, countryId: editor.countryId, treasury: 0 }, (ruler ? ruler.gdp : 500) * 0.6) + ".",
      approval: "Reach 80% legitimacy/approval.",
      survive: "Survive 10 years on the throne."
    }[editor.goal];
    var def = { base: editor.base, countryId: editor.countryId, year: editor.year,
      goal: editor.goal, target: editor.target, goalText: goalText,
      captureRegion: editor.goal === "conquer" && target && target.regions[0] ? target.regions[0].id : null,
      captureFrom: editor.goal === "conquer" ? editor.target : null };
    try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(def)); } catch (e) {}
    var p = buildCustom(def);
    if (!p) return;
    var c = byId(p, def.countryId);
    applyMain(function (gm) {
      gm.packId = "custom";
      gm.countryId = c.id;
      gm.leaderName = c.ruler || c.name;
      gm.leaderTitle = c.title || "Sovereign";
      gm.portrait = p.countries.indexOf(c);
      gm.day = 0;
      gm.treasury = c.gdp * 0.09;
      gm.approval = 60; gm.stability = 62;
      gm.population = c.pop;
      gm.taxes = [20, 18, 12];
      gm.doctrine = p.doctrines && p.doctrines[0] ? p.doctrines[0].id : gm.doctrine;
      gm.laws = []; gm.buildings = {}; gm.queue = [];
      gm.researchIdx = 0; gm.researchProgress = 0;
      gm.researchActive = null; gm.researchCompleted = []; gm.researchFunding = 1;
      gm.army = c.army; gm.divisions = Math.round(c.army / 6);
      gm.owners = {}; gm.relations = {}; gm.aiGdp = {}; gm.aiArmy = {};
      p.countries.forEach(function (cc) {
        cc.regions.forEach(function (r) { gm.owners[r.id] = cc.id; });
        gm.relations[cc.id] = cc.id === c.id ? 100 : 0;
        gm.aiGdp[cc.id] = cc.gdp; gm.aiArmy[cc.id] = cc.army;
      });
      gm.treaties = {}; gm.wars = []; gm.occupied = []; gm.garrisoned = [];
      gm.embassies = {}; gm.contracts = []; gm.sanctions = []; gm.loans = []; gm.offers = [];
      gm.resources = {}; gm.eventIdx = null; gm.eventSinceDay = 0; gm.eventSnoozedUntilDay = undefined;
      gm.dailyClaimDay = 0; gm.dailyStreak = 0;
      gm.missionsClaimed = [];
      gm.stats = { built: 0, deals: 0, captured: 0, taxChanged: false, researched: 0 };
      gm.ledger = []; gm.over = null; gm.autoPause = null; gm.mandate = null; gm.world = null;
      gm.indicators = null; gm.policies = null;
      delete gm.sv6; delete gm.sv6Warehouse; delete gm.sv7; delete gm.sv8; delete gm.sv9;
      gm.sv10 = { regions: {}, missionaries: [], marriages: [], heirs: [], claims: [], vassals: {},
        goal: { kind: def.goal, target: def.target, text: goalText, startDay: 0,
          treasuryGoal: c.gdp * 0.6 }, goalDone: false, lastTickDay: 0, log: [] };
      gm.news = [(c.title || "Sovereign") + " " + (c.ruler || c.name) + " takes the throne of " + c.name + " — " + def.year,
        "Custom goal: " + goalText];
      return "🗺 Custom scenario begun: " + def.year + " · " + c.name + " · " + goalText;
    });
    closePanel();
    if (window.__SV_MAP_WAKE__) try { window.__SV_MAP_WAKE__(); } catch (e) {}
  }

  /* ---------- ambience: generated court / sea / battle layers ---------- */
  var audio = { ctx: null, layers: {}, master: null };
  function ensureAudio() {
    if (audio.ctx) { if (audio.ctx.state === "suspended") audio.ctx.resume(); return audio.ctx; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0.5;
    audio.master.connect(audio.ctx.destination);
    return audio.ctx;
  }
  function noiseBuffer(ctx) {
    if (audio._noise) return audio._noise;
    var len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    audio._noise = buf;
    return buf;
  }
  function startLayer(kind) {
    var ctx = ensureAudio(); if (!ctx || audio.layers[kind]) return;
    var out = ctx.createGain(); out.gain.value = 0; out.connect(audio.master);
    out.gain.linearRampToValueAtTime(kind === "battle" ? 0.16 : 0.11, ctx.currentTime + 1.2);
    var nodes = [out], timers = [];
    if (kind === "sea") {
      var src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx); src.loop = true;
      var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 520;
      var lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
      var lfoG = ctx.createGain(); lfoG.gain.value = 260;
      lfo.connect(lfoG); lfoG.connect(f.frequency);
      src.connect(f); f.connect(out); src.start(); lfo.start();
      nodes.push(src, lfo);
    } else if (kind === "court") {
      var drone = ctx.createOscillator(); drone.type = "sine"; drone.frequency.value = 110;
      var droneG = ctx.createGain(); droneG.gain.value = 0.35;
      drone.connect(droneG); droneG.connect(out); drone.start(); nodes.push(drone);
      var scale = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];
      var step = 0;
      var pluck = function () {
        if (!audio.layers.court) return;
        var o = ctx.createOscillator(); o.type = "triangle";
        o.frequency.value = scale[(step * 2 + (step % 3)) % scale.length];
        var og = ctx.createGain();
        og.gain.setValueAtTime(0.5, ctx.currentTime);
        og.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.6);
        o.connect(og); og.connect(out); o.start(); o.stop(ctx.currentTime + 1.7);
        step++;
        timers.push(setTimeout(pluck, 1400 + (step % 4) * 450));
      };
      pluck();
    } else if (kind === "battle") {
      var beat = 0;
      var drum = function () {
        if (!audio.layers.battle) return;
        var o = ctx.createOscillator(); o.type = "sine";
        o.frequency.setValueAtTime(96, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + 0.28);
        var og = ctx.createGain();
        og.gain.setValueAtTime(0.9, ctx.currentTime);
        og.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
        o.connect(og); og.connect(out); o.start(); o.stop(ctx.currentTime + 0.35);
        if (beat % 4 === 2) {
          var n = ctx.createBufferSource(); n.buffer = noiseBuffer(ctx);
          var nf = ctx.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 900;
          var ng = ctx.createGain();
          ng.gain.setValueAtTime(0.22, ctx.currentTime);
          ng.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
          n.connect(nf); nf.connect(ng); ng.connect(out); n.start(); n.stop(ctx.currentTime + 0.55);
        }
        beat++;
        timers.push(setTimeout(drum, beat % 2 ? 620 : 980));
      };
      drum();
    }
    audio.layers[kind] = { out: out, nodes: nodes, timers: timers };
  }
  function stopLayer(kind) {
    var layer = audio.layers[kind]; if (!layer) return;
    delete audio.layers[kind];
    layer.timers.forEach(clearTimeout);
    try {
      layer.out.gain.linearRampToValueAtTime(0, audio.ctx.currentTime + 0.5);
      setTimeout(function () { layer.nodes.forEach(function (n) { try { n.stop && n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} }); }, 600);
    } catch (e) {}
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) Object.keys(audio.layers).forEach(stopLayer);
  });
  function renderSound(body, g, pack) {
    var rows = [
      ["court", "🎵 Court ambience", pack.mode === "empire" ? "Ney-like plucked strings over a low drone — the divan at rest." : "Soft strings over a low drone — the cabinet at rest."],
      ["sea", "🌊 Sea ambience", "Waves on the hull — for fleets, ports and blockade watches."],
      ["battle", "🥁 Battle ambience", "War drums and distant clash — march to it."]];
    body.innerHTML = '<div class="sv10-row"><b>Generated ambience layers</b><small>Synthesised on-device, no downloads. ' +
      "Layers mix freely and stop when the app is hidden.</small></div>" +
      rows.map(function (r) {
        var on = !!audio.layers[r[0]];
        return '<div class="sv10-row"><button class="sv10-act ' + (on ? "danger" : "") + '" data-sound="' + r[0] + '" type="button">' +
          (on ? "Stop" : "Play") + "</button><b>" + r[1] + "</b><small>" + r[2] + "</small></div>";
      }).join("") +
      '<div class="sv10-row"><b>Master volume</b><input class="sv10-input" id="sv10-vol" type="range" min="0" max="100" value="' +
      Math.round((audio.master ? audio.master.gain.value : 0.5) * 100) + '" aria-label="Master volume"></div>';
    body.querySelectorAll("[data-sound]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var kind = btn.dataset.sound;
        if (audio.layers[kind]) stopLayer(kind); else startLayer(kind);
        reopenSoon();
      });
    });
    var vol = body.querySelector("#sv10-vol");
    if (vol) vol.addEventListener("input", function () {
      ensureAudio();
      if (audio.master) audio.master.gain.value = Number(vol.value) / 100;
    });
  }

  /* ---------- performance audit ---------- */
  var perfMode = "high";
  try { perfMode = localStorage.getItem("sovereign-sv10-perf") || "high"; } catch (e) {}
  function applyPerf() {
    document.body.classList.toggle("sv10-perf-low", perfMode === "low");
    document.body.classList.toggle("sv10-perf-balanced", perfMode === "balanced");
  }
  function renderPerf(body, g, pack) {
    var canvases = Array.from(document.querySelectorAll("canvas"));
    var canvasInfo = canvases.map(function (c) {
      return (c.id || "map") + " " + c.width + "×" + c.height;
    }).join(" · ") || "none";
    var heap = performance.memory
      ? Math.round(performance.memory.usedJSHeapSize / 1048576) + " MB JS heap"
      : "JS heap not exposed on this browser";
    var saveBytes = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        saveBytes += (localStorage.getItem(k) || "").length;
      }
    } catch (e) {}
    var dpr = window.devicePixelRatio || 1;
    body.innerHTML =
      '<div class="sv10-row"><b>⚙ Performance audit</b><small>' +
      "Viewport " + window.innerWidth + "×" + window.innerHeight + " · devicePixelRatio " + dpr.toFixed(2) +
      " · DOM nodes " + document.getElementsByTagName("*").length +
      "<br>Canvases: " + esc(canvasInfo) +
      "<br>" + heap + " · on-device saves ≈" + Math.round(saveBytes / 1024) + " KB" +
      "<br>Overlays redraw only when the camera moves; watchers run on slow timers; ambience stops when hidden. " +
      "Faith map discs are cached per region.</small></div>" +
      [["high", "High", "All painted overlays, full label detail at close zoom."],
       ["balanced", "Balanced", "Detail overlay softened; recommended for older iPhones."],
       ["low", "Low / Battery", "Decorative overlays off, animations off — fastest, coolest."]]
      .map(function (r) {
        return '<div class="sv10-row"><button class="sv10-act' + (perfMode === r[0] ? " plum" : "") +
          '" data-perf="' + r[0] + '" type="button">' + (perfMode === r[0] ? "Active" : "Use") +
          "</button><b>" + r[1] + "</b><small>" + r[2] + "</small></div>";
      }).join("");
    body.querySelectorAll("[data-perf]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        perfMode = btn.dataset.perf;
        try { localStorage.setItem("sovereign-sv10-perf", perfMode); } catch (e) {}
        applyPerf();
        if (window.__SV_MAP_WAKE__) try { window.__SV_MAP_WAKE__(); } catch (e) {}
        reopenSoon();
      });
    });
  }

  /* ============ faith map mode overlay ============ */
  var overlay = document.createElement("canvas");
  overlay.id = "sv10-overlay";
  overlay.style.cssText = "position:fixed;inset:0;z-index:28;pointer-events:none;display:none";
  document.body.appendChild(overlay);
  var centreCache = {};
  function regionCentre(pack, rid, orig) {
    if (centreCache[rid]) return centreCache[rid];
    var out = null;
    try {
      if (window.hl) {
        var polys = window.hl(rid);
        if (polys && polys.length) {
          var pts = polys[0].outer || polys[0], sx = 0, sy = 0, n = 0;
          var step = Math.max(1, Math.floor(pts.length / 48));
          for (var i = 0; i < pts.length; i += step) { sx += pts[i][0]; sy += pts[i][1]; n++; }
          if (n) out = [sx / n, sy / n];
        }
      }
    } catch (e) {}
    if (!out && orig) out = capital(pack.id, orig.id).slice(1);
    if (out && (out[0] || out[1])) centreCache[rid] = out;
    return out;
  }
  var lastFaithKey = "", lastFaithDraw = 0;
  function drawFaith() {
    var hud = document.querySelector(".hud-bar");
    var api = window.__SV_MAP_API__;
    if (!faithMode || !hud || !api || !api.camera || document.querySelector(".game-panel,.pc-overlay") || document.querySelector('[role="dialog"][aria-label="Advisor briefing"],[role="dialog"][aria-label="Advisor tutorial"]')) {
      overlay.style.display = "none"; return;
    }
    var cam = api.camera(), g = game(), pack = packOf(g);
    if (!g || !pack) { overlay.style.display = "none"; return; }
    var now = performance.now();
    var key = [cam.lon.toFixed(2), cam.lat.toFixed(2), cam.z.toFixed(2), g.day, g.countryId].join("|");
    if (key === lastFaithKey && now - lastFaithDraw < 900) return;
    lastFaithKey = key; lastFaithDraw = now;
    var W = window.innerWidth, H = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, perfMode === "low" ? 1 : 1.5);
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
    allRegions(g).forEach(function (x) {
      var st = regionState(g, pack, x.region, x.orig);
      var ctr = regionCentre(pack, x.region.id, x.orig);
      if (!ctr) return;
      var px = X(ctr[0]), py = Y(ctr[1]);
      if (px < 40 || px > W - 16 || py < 56 || py > H - 80) return;
      var majorityOwner = st.ownerFaithPct >= st.faithPct;
      var faith = majorityOwner ? st.ownerFaith : st.faith;
      var share = Math.max(st.ownerFaithPct, st.faithPct);
      var rad = clamp(3 + cam.z * 0.55, 4, 12) * (0.55 + share / 140);
      d.beginPath(); d.arc(px, py, rad, 0, 7);
      d.fillStyle = faithColor(faith); d.globalAlpha = 0.34 + share / 220; d.fill();
      d.globalAlpha = 0.95; d.lineWidth = 1.4; d.strokeStyle = "rgba(255,248,226,0.9)"; d.stroke();
      d.globalAlpha = 1;
      if (cam.z > 7.5) {
        d.font = "900 9.5px Georgia,serif"; d.textAlign = "center"; d.textBaseline = "middle";
        d.lineWidth = 3; d.strokeStyle = "rgba(255,248,226,0.88)"; d.lineJoin = "round";
        var label = faith + " " + Math.round(share) + "%";
        d.strokeText(label, px, py + rad + 8);
        d.fillStyle = "rgba(58,42,10,0.97)"; d.fillText(label, px, py + rad + 8);
      }
    });
    /* legend */
    d.font = "900 11px Georgia,serif"; d.textAlign = "left"; d.textBaseline = "middle";
    var legend = "🕊 Faith / ideology map — disc = majority share";
    var lw = d.measureText(legend).width + 22;
    d.fillStyle = "rgba(6,42,38,0.92)";
    d.beginPath();
    if (d.roundRect) d.roundRect(10, H - 118, lw, 26, 13); else d.rect(10, H - 118, lw, 26);
    d.fill();
    d.strokeStyle = "#c9a227"; d.lineWidth = 1.4; d.stroke();
    d.fillStyle = "#f6dc8a"; d.fillText(legend, 21, H - 104);
  }

  /* ============ watcher: assimilation, heirs, vassals, goal ============ */
  var watcherBusy = false;
  function watcher() {
    if (document.hidden || watcherBusy) return;
    var g = game(), pack = packOf(g);
    if (!g || !pack) return;
    /* grace period for old saves: no tribute/event ambush at day 0 */
    if ((g.day || 0) < 30 && g.dailyClaimDay === undefined) {
      watcherBusy = true;
      applyMain(function (gm) { if (gm.dailyClaimDay === undefined) { gm.dailyClaimDay = 0; gm.dailyStreak = gm.dailyStreak || 0; } });
      watcherBusy = false;
      return;
    }
    var s = g.sv10;
    if (!s) return;
    var elapsed = (g.day || 0) - (s.lastTickDay || 0);
    var childDue = (s.marriages || []).some(function (m) { return m.childDueDay && g.day >= m.childDueDay && !m.childBorn; });
    if (elapsed < 30 && !childDue) return;
    watcherBusy = true;
    applyMain(function (gm) {
      var s2 = ensureSv10(gm), pack2 = packOf(gm), me2 = meOf(gm);
      if (!pack2 || !me2) return undefined;
      var months = clamp(Math.floor(((gm.day || 0) - (s2.lastTickDay || 0)) / 30), childDue ? 0 : 1, 12);
      s2.lastTickDay = gm.day || 0;
      var notes = [];
      /* children of marriages -> heirs + claims */
      (s2.marriages || []).forEach(function (m) {
        if (m.childDueDay && gm.day >= m.childDueDay && !m.childBorn) {
          m.childBorn = true;
          var names = HEIR_NAMES[me2.culture] || HEIR_NAMES.european;
          var name = names[hashN(m.realmId + gm.day) % names.length];
          s2.heirs.push({ name: name, bornDay: gm.day, motherRealm: m.realmName, designated: s2.heirs.length === 0 });
          if (!s2.claims.some(function (c) { return c.realmId === m.realmId; }))
            s2.claims.push({ realmId: m.realmId, realmName: m.realmName, through: name + ", child of the marriage" });
          gm.approval = clamp(gm.approval + 4, 0, 100);
          gm.stability = clamp((gm.stability || 60) + 3, 0, 100);
          log10(gm, "👑 " + name + " is born — heir of two houses, claim on " + m.realmName);
          notes.push("👑 A child is born: " + name + " — claim on " + m.realmName);
        }
      });
      for (var i = 0; i < months; i++) {
        /* assimilation of conquered regions */
        var assimilatedBonus = 0;
        myRegions(gm).forEach(function (x) {
          if (x.orig.id === gm.countryId) return;
          var st = regionState(gm, pack2, x.region, x.orig);
          var mission = s2.missionaries.some(function (mm) { return mm.regionId === x.region.id && gm.day < mm.untilDay; });
          var faithRate = mission ? 2.6 : 0.55;
          var cultRate = mission ? 1.7 : 0.42;
          st.ownerFaithPct = clamp(st.ownerFaithPct + faithRate * (1 - st.ownerFaithPct / 130), 0, 96);
          st.ownerCulturePct = clamp(st.ownerCulturePct + cultRate * (1 - st.ownerCulturePct / 130), 0, 96);
          st.faithPct = clamp(100 - st.ownerFaithPct - 6, 2, 96);
          st.culturePct = clamp(100 - st.ownerCulturePct - 6, 2, 96);
          st.unrest = clamp(st.unrest - (mission ? 2.2 : 0.7) - st.ownerCulturePct * 0.012, 2, 100);
          if (st.ownerCulturePct > 55) assimilatedBonus += me2.gdp * 0.0006;
          if (st.unrest > 82 && Math.random() < 0.05) {
            st.unrest = 58;
            gm.approval = clamp(gm.approval - 3, 0, 100);
            gm.treasury = Math.max(0, gm.treasury - me2.gdp * 0.008);
            log10(gm, "🔥 Unrest flares in " + x.region.name + " — garrison costs paid");
            notes.push("🔥 Unrest in " + x.region.name);
          }
        });
        if (assimilatedBonus) gm.treasury += assimilatedBonus;
        s2.missionaries = s2.missionaries.filter(function (mm) { return gm.day < mm.untilDay; });
        /* vassals: bonus tribute above standard, loyalty drift, revolt */
        Object.keys(s2.vassals || {}).forEach(function (cid) {
          var v = s2.vassals[cid], c = byId(pack2, cid);
          var treaties = (gm.treaties || {})[cid] || [];
          if (!c || (treaties.indexOf("vassal") < 0 && treaties.indexOf("tribute") < 0)) { delete s2.vassals[cid]; return; }
          if (v.rate > 1) gm.treasury += ((gm.aiGdp && gm.aiGdp[cid]) || c.gdp) *
            (v.kind === "vassal" ? 0.05 : 0.03) * (v.rate - 1) / 12;
          var rel = (gm.relations || {})[cid] || 0;
          v.loyalty = clamp(v.loyalty + (rel > 20 ? 0.8 : rel < -20 ? -1.4 : -0.2) - (v.rate - 1) * 2.4, 0, 100);
          if (v.loyalty < 22 && Math.random() < 0.16) {
            gm.treaties[cid] = treaties.filter(function (x) { return x !== "vassal" && x !== "tribute"; });
            delete s2.vassals[cid];
            gm.relations[cid] = clamp(rel - 55, -100, 100);
            gm.approval = clamp(gm.approval - 3, 0, 100);
            log10(gm, "👑 " + c.name + " revolts and throws off your yoke");
            notes.push("👑 " + c.name + " revolts against your rule!");
          }
        });
      }
      /* custom goal */
      if (s2.goal && !s2.goalDone) {
        var goal = s2.goal, done = false;
        if (goal.kind === "conquer" && goal.target) {
          var tgt = byId(pack2, goal.target);
          done = !!(tgt && tgt.regions[0] && (gm.owners || {})[tgt.regions[0].id] === gm.countryId);
        } else if (goal.kind === "regions") done = regionsHeld(gm, gm.countryId) >= 12;
        else if (goal.kind === "treasury") done = gm.treasury >= (goal.treasuryGoal || Infinity);
        else if (goal.kind === "approval") done = gm.approval >= 80;
        else if (goal.kind === "survive") done = (gm.day || 0) - (goal.startDay || 0) >= 3650;
        if (done) {
          s2.goalDone = true;
          gm.treasury += me2.gdp * 0.08;
          gm.approval = clamp(gm.approval + 8, 0, 100);
          log10(gm, "🏆 Custom goal achieved: " + goal.text);
          notes.push("🏆 Custom goal achieved! " + goal.text);
        }
      }
      return notes.length ? notes[notes.length - 1] : undefined;
    });
    watcherBusy = false;
  }

  /* ============ Osman audit: titles + frontier companion portrait ============ */
  var COMPANION_SVG = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 320">' +
    '<rect width="200" height="320" fill="#2e2110"/>' +
    '<circle cx="100" cy="118" r="86" fill="#6b4d1c" opacity="0.55"/>' +
    '<path d="M38 320 Q46 232 100 224 Q154 232 162 320 Z" fill="#5a3a1a"/>' +
    '<path d="M62 320 Q70 252 100 244 Q130 252 138 320 Z" fill="#7c4a22"/>' +
    '<path d="M40 300 L160 236 L166 252 L48 316 Z" fill="#3a2a18"/>' +
    '<ellipse cx="100" cy="150" rx="42" ry="50" fill="#e0ac69"/>' +
    '<path d="M58 150 Q60 206 100 210 Q140 206 142 150 Q132 188 100 190 Q68 188 58 150Z" fill="#241a10"/>' +
    '<path d="M52 118 Q100 66 148 118 L140 96 Q100 58 60 96 Z" fill="#4a3220"/>' +
    '<path d="M52 118 Q100 92 148 118 L146 132 Q100 108 54 132 Z" fill="#6b4d2a"/>' +
    '<circle cx="84" cy="146" r="4" fill="#1a120b"/><circle cx="116" cy="146" r="4" fill="#1a120b"/>' +
    '<path d="M72 134 Q84 128 94 133 M106 133 Q116 128 128 134" stroke="#241a10" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<path d="M168 60 Q196 160 168 262" stroke="#8a5a2a" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<path d="M168 60 L168 262" stroke="#e8dcc0" stroke-width="2"/>' +
    '<path d="M30 250 L58 214 L66 224 L42 262 Z" fill="#c9a227"/>' +
    "</svg>");
  var lastOsmanSweep = 0;
  function osmanSweep() {
    var g = game();
    if (!g || g.packId !== "e1299" || g.countryId !== "ottoman") return;
    var now = performance.now();
    if (now - lastOsmanSweep < 1400) return;
    lastOsmanSweep = now;
    document.querySelectorAll('[role="dialog"][aria-label="Advisor briefing"] img, .advisor-in img').forEach(function (img) {
      if (img.dataset.sv10companion) return;
      img.dataset.sv10companion = "1";
      img.src = COMPANION_SVG;
      img.alt = "Chief Companion, a frontier alp of Osman Bey";
    });
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentElement;
        if (!p || p.closest("script,style")) return NodeFilter.FILTER_REJECT;
        return /Grand Vizier|My Sultan|The Divan|Divan of Rulers/.test(node.nodeValue)
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      node.nodeValue = node.nodeValue
        .split("Grand Vizier").join("Chief Companion")
        .split("My Sultan").join("My Bey")
        .split("The Divan").join("The Bey's Council")
        .split("Divan of Rulers").join("Council of Beys & Sovereigns");
    });
  }

  /* ============ research cards: cost + days + effect ============ */
  var lastResEnhance = 0;
  function researchEffect(r) {
    var n = (r.name + " " + r.desc).toLowerCase();
    if (/cannon|musket|gun|artillery|bayonet|flintlock|machine|howitzer|bombard|siege|tank|gas/.test(n)) return "Effect: military effectiveness ↑";
    if (/ship|galley|carrack|dreadnought|submarine|fleet|naval/.test(n)) return "Effect: sea power & trade ↑";
    if (/trade|silver|market|rail|wireless|telegraph/.test(n)) return "Effect: income & growth ↑";
    if (/fort|wall|defence|defense/.test(n)) return "Effect: defence & legitimacy ↑";
    if (/aviation|aeroplane|aircraft/.test(n)) return "Effect: reconnaissance & army ↑";
    return "Effect: realm capability ↑";
  }
  function enhanceResearch() {
    var panel = document.querySelector(".game-panel");
    if (!panel) return;
    var now = performance.now();
    if (now - lastResEnhance < 1100) return;
    lastResEnhance = now;
    var g = game(), pack = packOf(g), me = meOf(g);
    if (!g || !pack || !me || !pack.research) return;
    var cards = panel.querySelectorAll(".tech-node,.p-card");
    cards.forEach(function (card) {
      if (card.dataset.sv10meta) return;
      var text = card.textContent || "";
      var r = pack.research.find(function (x) { return text.indexOf(x.name) >= 0; });
      if (!r) return;
      card.dataset.sv10meta = "1";
      var totalCost = me.gdp * 0.012 * r.days / 365;
      var meta = document.createElement("span");
      meta.className = "sv10-resmeta";
      meta.textContent = "Cost ≈ " + money(g, totalCost) + " total funding · " + r.days +
        " days at normal funding · " + researchEffect(r);
      card.appendChild(meta);
    });
  }

  /* ============ zoom tiers + mount + loops ============ */
  function zoomTier() {
    var api = window.__SV_MAP_API__;
    if (!api || !api.camera || !document.querySelector(".hud-bar")) return;
    var z = api.camera().z;
    document.body.classList.toggle("sv10-z-world", z < 10.5);
    document.body.classList.toggle("sv10-z-mid", z >= 10.5 && z < 15);
    document.body.classList.toggle("sv10-z-close", z >= 15);
  }
  function mountButton() {
    if (document.getElementById("sv10-btn")) return true;
    var tools = document.getElementById("sv6-tools");
    if (!tools) return false;
    var btn = document.createElement("button");
    btn.id = "sv10-btn"; btn.type = "button";
    btn.className = "sv6-btn";
    btn.textContent = "🕊";
    btn.title = "Faith, dynasty, vassals, scenario editor, ambience, performance";
    btn.setAttribute("aria-label", "Faith and culture, dynasty marriages and claims, vassals, scenario editor, ambience, performance");
    btn.addEventListener("click", function () { openPanel("faith"); });
    var row = tools.querySelector(":scope > div:last-of-type");
    (row || tools).appendChild(btn);
    return true;
  }
  applyPerf();
  if (!mountButton()) {
    var tries = 0;
    var mountTimer = setInterval(function () {
      if (mountButton() || ++tries > 40) clearInterval(mountTimer);
    }, 500);
  }
  setInterval(function () { try { watcher(); } catch (e) {} }, 2600);
  setInterval(function () {
    if (document.hidden) return;
    try { mountButton(); } catch (e) {}
    try { zoomTier(); } catch (e) {}
    try { drawFaith(); } catch (e) {}
    try { osmanSweep(); } catch (e) {}
    try { enhanceResearch(); } catch (e) {}
  }, 260);

  window.__SOVEREIGN_PASSC10__ = {
    stamp: "v-passc-10",
    eras: Object.keys(packs),
    realms1683: packs.e1683 ? packs.e1683.countries.length : 0,
    realms1914: packs.e1914 ? packs.e1914.countries.length : 0,
    openPanel: openPanel,
    faithMode: function (on) { faithMode = !!on; drawFaith(); return faithMode; }
  };
})();

