
/* SOVEREIGN v-passc-12 — Loop 12: bundle diet (artwork extracted from inline
   base64 to lazy assets/, index 5.23MB -> ~2.2MB, images lazy+async decode,
   overlays render only on camera change, hidden tab pauses watchers);
   1939 WWII era (Poland & Finland restored, Austria absorbed, era-true
   rulers/courts/currencies, blitzkrieg research); Cold War 1947 (Pakistan
   born, India & Pakistan playable, superpower doctrines, atomic research);
   victory paths for every mode; world rankings; player profile & level;
   daily missions with streaks; map detail overlay (capitals, fronts,
   graticule, sea names, compass) zoom-tiered. */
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
  function regionsHeld(g, id) { return Object.keys(g.owners || {}).filter(function (k) { return g.owners[k] === id; }).length; }
  function totalRegions(g) { var p = packOf(g); return p ? p.countries.reduce(function (a, c) { return a + c.regions.length; }, 0) : 1; }
  function capital(packId, id) { try { return window.y1(packId, id); } catch (e) { return ["Capital", 0, 0]; } }
  function money(g, v) { var b = bridge(), p = packOf(g);
    if (b && b.money && p) return b.money(p, v, g.countryId);
    return Math.round(v * 1000).toLocaleString("en-US"); }
  function yearOf(g) { var p = packOf(g); return (p ? p.startYear : 1453) + Math.floor((g.day || 0) / 365); }
  function rule(c, name, ruler, title, reign, hook, reputation, pop, gdp, army, mission) {
    if (!c) return c;
    if (name) c.name = name; if (ruler) c.ruler = ruler; if (title) c.title = title;
    if (reign) c.reign = reign; if (hook) c.hook = hook; if (reputation) c.reputation = reputation;
    if (pop != null) c.pop = pop; if (gdp != null) c.gdp = gdp; if (army != null) c.army = army;
    if (mission) c.mission = mission; return c;
  }
  function absorb(pack, fromId, toId, prefix) {
    var from = byId(pack, fromId), to = byId(pack, toId);
    if (!from || !to || from === to) return;
    from.regions.forEach(function (r) {
      if (prefix && r.name.indexOf(prefix) !== 0) r.name = prefix + " — " + r.name;
      to.regions.push(r);
    });
    pack.countries = pack.countries.filter(function (c) { return c.id !== fromId; });
  }
  /* pull regions back out of an absorber into a reborn realm */
  function extract(pack, fromId, match, templateId, newId, stripPrefix) {
    var from = byId(pack, fromId); if (!from || byId(pack, newId)) return null;
    var taken = from.regions.filter(match);
    if (!taken.length) return null;
    from.regions = from.regions.filter(function (r) { return taken.indexOf(r) < 0; });
    taken.forEach(function (r) {
      if (stripPrefix && r.name.indexOf(stripPrefix) === 0) r.name = r.name.slice(stripPrefix.length);
    });
    var c = clone(byId(pack, templateId) || from);
    c.id = newId; c.regions = taken;
    pack.countries.unshift(c);
    return c;
  }
  function sortFirst(pack, order) {
    pack.countries.sort(function (a, b) {
      var ia = order.indexOf(a.id), ib = order.indexOf(b.id);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  }
  function cleanEra(pack, year, fallbackMission) {
    pack.countries.forEach(function (c) {
      if (!c.mission || /1914|Great War|Sarajevo/.test(c.mission.desc || "")) c.mission = fallbackMission;
      if (c.reign && /(1[0-8]\d\d|191[0-8]|20\d\d)/.test(c.reign) && c.ruler && c.ruler.indexOf("government") < 0
          && !c._sv12ruled) {
        c.ruler = "the government of " + c.name; c.title = "Government"; c.reign = "c. " + year;
        c.hook = c.name + " in " + year + " — a world remade by war, ideology and industry.";
        c.reputation = "The government of " + c.name + ", c. " + year;
      }
    });
  }
  function markRuled(pack, ids) { ids.forEach(function (id) { var c = byId(pack, id); if (c) c._sv12ruled = 1; }); }

  /* ============ culture law: 1939 / 1947 courts ============ */
  var TERMS12 = {
    "e1939:germany": { court: "Reich Chancellery", courtTitle: "The Reich Chancellery", advisor: "Chief of the OKW", address: "Mein Führer", currency: "Reichsmark", rail: "Chancellery", council: "Council of Sovereigns" },
    "e1939:russia": { court: "The Kremlin", courtTitle: "The Kremlin", advisor: "Chairman of the Council of People's Commissars", address: "Comrade General Secretary", currency: "ruble", rail: "Kremlin", council: "Council of Sovereigns" },
    "e1939:uk": { court: "War Cabinet", courtTitle: "The War Cabinet", advisor: "Prime Minister", address: "Your Majesty", currency: "pound sterling", rail: "Cabinet", council: "Council of Sovereigns" },
    "e1939:france": { court: "Council of Ministers", courtTitle: "Conseil des Ministres", advisor: "President of the Council", address: "Monsieur le Président", currency: "franc", rail: "Council", council: "Council of Sovereigns" },
    "e1939:usa": { court: "The Cabinet", courtTitle: "The Cabinet Room", advisor: "Secretary of State", address: "Mr President", currency: "dollar", rail: "Cabinet", council: "Council of Sovereigns" },
    "e1939:ottoman": { court: "Grand National Assembly", courtTitle: "The Assembly at Ankara", advisor: "Prime Minister", address: "Sayın Cumhurbaşkanı", currency: "Turkish lira", rail: "Assembly", council: "Council of Sovereigns" },
    "e1939:india": { court: "Viceroy's Council", courtTitle: "The Council at New Delhi", advisor: "Viceroy", address: "Your Excellency", currency: "rupee", rail: "Council", council: "Council of Sovereigns" },
    "e1939:poland": { court: "Council of Ministers", courtTitle: "The Council at Warsaw", advisor: "Prime Minister", address: "Panie Prezydencie", currency: "złoty", rail: "Council", council: "Council of Sovereigns" },
    "e1947:usa": { court: "The Cabinet", courtTitle: "The Cabinet Room", advisor: "Secretary of State", address: "Mr President", currency: "dollar", rail: "Cabinet", council: "United Nations" },
    "e1947:russia": { court: "The Kremlin", courtTitle: "The Kremlin", advisor: "Chairman of the Council of Ministers", address: "Comrade General Secretary", currency: "ruble", rail: "Kremlin", council: "United Nations" },
    "e1947:uk": { court: "The Cabinet", courtTitle: "The Cabinet", advisor: "Prime Minister", address: "Your Majesty", currency: "pound sterling", rail: "Cabinet", council: "United Nations" },
    "e1947:india": { court: "Union Cabinet", courtTitle: "The Cabinet at New Delhi", advisor: "Prime Minister", address: "Prime Minister", currency: "rupee", rail: "Cabinet", council: "United Nations" },
    "e1947:pakistan": { court: "Federal Cabinet", courtTitle: "The Cabinet at Karachi", advisor: "Prime Minister", address: "Quaid-e-Azam", currency: "rupee", rail: "Cabinet", council: "United Nations" },
    "e1947:ottoman": { court: "Grand National Assembly", courtTitle: "The Assembly at Ankara", advisor: "Prime Minister", address: "Sayın Cumhurbaşkanı", currency: "Turkish lira", rail: "Assembly", council: "United Nations" },
    "e1947:china": { court: "Executive Yuan", courtTitle: "The Executive Yuan", advisor: "Premier", address: "Generalissimo", currency: "yuan", rail: "Yuan", council: "United Nations" }
  };
  var PRE12 = {
    pakistan: TERMS12["e1947:pakistan"], poland: TERMS12["e1939:poland"],
    finland: { court: "Council of State", courtTitle: "The Council of State", advisor: "Prime Minister", address: "Herra Presidentti", currency: "markka", rail: "Council", council: "Council of Sovereigns" },
    india: TERMS12["e1947:india"], usa: TERMS12["e1947:usa"], uk: TERMS12["e1947:uk"],
    france: TERMS12["e1939:france"], russia: TERMS12["e1947:russia"],
    germany: { court: "Reich Chancellery", courtTitle: "The Reich Chancellery", advisor: "Chancellor", address: "Your Excellency", currency: "mark", rail: "Chancellery", council: "Council of Sovereigns" },
    china: TERMS12["e1947:china"]
  };
  var origTerms = window.__SV_T;
  window.__SV_T = function (id) {
    var g = game(), pid = g && g.packId;
    if (pid && TERMS12[pid + ":" + id]) return TERMS12[pid + ":" + id];
    if (!pid && PRE12[id]) return PRE12[id];
    if (pid === "e1939" || pid === "e1947")
      return { court: "Council of Ministers", courtTitle: "The Council of Ministers", advisor: "Prime Minister",
        address: "Your Excellency", currency: "coin", rail: "Council",
        council: pid === "e1947" ? "United Nations" : "Council of Sovereigns" };
    return origTerms ? origTerms(id)
      : { court: "Royal Council", courtTitle: "Royal Council", advisor: "Chancellor", address: "Your Majesty", currency: "ducat", rail: "Council", council: "Council of Sovereigns" };
  };

  function modernPack(base, id, label, sub, year, note, goods) {
    var p = clone(base);
    p.id = id; p.mode = "empire"; p.label = label; p.sub = sub; p.startYear = year;
    p.mapNote = note; p.tradeGoods = goods; p.currency = "coin";
    p.approvalLabel = "Legitimacy & Mandate";
    p.buildings = [
      { id: "farm", name: "Collective Farms & Silos", icon: "🌾", cost: 0.9, days: 20, desc: "Tractors, fertiliser and grain reserves.", effect: "+Food, +Approval" },
      { id: "factory", name: "Armaments & Steel Plants", icon: "🏭", cost: 2.2, days: 36, desc: "Tanks, aircraft and shells off the line.", effect: "+Income, +Army" },
      { id: "power", name: "Power Grid & Oilfields", icon: "⚡", cost: 2.4, days: 40, desc: "Dams, coal and the oil modern war drinks.", effect: "+Energy, +Income" },
      { id: "hospital", name: "Hospitals & Sanitation", icon: "🏥", cost: 1.6, days: 32, desc: "Penicillin, surgeons and clean water.", effect: "+Health, +Approval" },
      { id: "school", name: "Universities & Laboratories", icon: "🎓", cost: 1.5, days: 40, desc: "Physicists and engineers win modern wars.", effect: "+Education, faster research" },
      { id: "barracks", name: "Barracks & Airfields", icon: "🪖", cost: 1.8, days: 26, desc: "Depots, runways and training grounds.", effect: "+Army capacity" },
      { id: "fortress", name: "Fortified Line & AA Belt", icon: "🏰", cost: 2.0, days: 50, desc: "Bunkers, anti-tank ditches, flak towers.", effect: "+Defence, +Stability" },
      { id: "foundry", name: "Tank & Artillery Works", icon: "🔥", cost: 2.2, days: 44, desc: "Armour plate and heavy guns.", effect: "+Army strength in sieges" },
      { id: "shipyard", name: "Naval Yards & Sub Pens", icon: "⚓", cost: 2.6, days: 55, desc: "Carriers, destroyers and U-boat pens.", effect: "+Fleet, +Trade" },
      { id: "palace", name: "Capital & Monuments", icon: "🏛️", cost: 2.4, days: 60, desc: "Ministries, parades and victory arches.", effect: "++Legitimacy" }];
    p.diplomacy = [
      { id: "improve", name: "Send Envoy & Credits", desc: "Ambassadors, loans and trade missions." },
      { id: "marriage", name: "State Visit & Pact", desc: "Bind two governments by treaty." },
      { id: "tribute", name: "Demand Reparations", desc: "Payments each year, or face the army." },
      { id: "vassal", name: "Demand Satellite Status", desc: "They keep their flag — under your orders." },
      { id: "alliance", name: "Mutual Defence Pact", desc: "Sworn alliance against a common enemy." },
      { id: "holywar", name: "Call to Nation & Ideology", desc: "The cause rallies soldiers and factories." },
      { id: "war", name: "Declare War", desc: "Armour rolls; cities must be taken." },
      { id: "peace", name: "Offer Armistice", desc: "End the war, keep conquered land." }];
    return p;
  }

  /* ============ 1939 · The Second World War ============ */
  if (packs.e1914 && !packs.e1939) {
    var p39 = modernPack(packs.e1914, "e1939", "1939 · The Second World War",
      "1 September 1939 — armour on the Polish frontier, empires at the brink", 1939,
      "Stylised world map, 1939 — Axis, Allies and the uncommitted, borders simplified for play",
      "oil, steel, rubber, grain and coal");
    p39.briefingLabel = "War Cabinet Briefing"; p39.missionsLabel = "War Aims";
    p39.researchLabel = "Armaments Ministry"; p39.leaderLabel = "Head of State";
    p39.taxLabels = ["Income tax", "War loans & industry", "Customs & tariffs"];
    extract(p39, "russia", function (r) { return r.name.indexOf("Congress Poland") === 0; }, "germany", "poland", "Congress Poland — ");
    extract(p39, "russia", function (r) { return r.name.indexOf("Grand Duchy of Finland") === 0; }, "x752", "finland", "Grand Duchy of Finland — ");
    absorb(p39, "x040", "germany", "Ostmark");           /* Austria, annexed 1938 */
    p39.laws = [
      { id: "conscription39", name: "General Mobilisation", desc: "Every reservist to the colours.", approval: -5, income: -0.01, stability: 3 },
      { id: "warbonds39", name: "War Bonds & Savings", desc: "Patriotic loans fill the war chest.", approval: 2, income: 0.04, stability: 1 },
      { id: "rationing39", name: "Rationing & Price Controls", desc: "Butter, petrol and cloth by coupon.", approval: -2, income: 0.01, stability: 4 },
      { id: "censorship39", name: "Propaganda Ministry", desc: "One voice on the wireless.", approval: -3, income: 0, stability: 3 },
      { id: "womenwork39", name: "Women in the Factories", desc: "Rivets and shells keep the nation armed.", approval: 4, income: 0.03, stability: 2 },
      { id: "blackout39", name: "Blackout & Civil Defence", desc: "Wardens, shelters and darkened cities.", approval: -1, income: -0.01, stability: 4 },
      { id: "autarky39", name: "Autarky & Synthetics", desc: "Synthetic fuel and rubber against blockade.", approval: 1, income: 0.02, stability: 2 },
      { id: "evacuation39", name: "Evacuate the Children", desc: "City children to the countryside.", approval: 5, income: -0.02, stability: 3 }];
    p39.doctrines = [
      { id: "blitz", name: "Blitzkrieg", desc: "Armour, Stukas and radio — speed is armour.", income: -0.02, approval: 2, army: 0.18 },
      { id: "fascism39", name: "Fascism", desc: "The state above all.", income: 0, approval: -2, army: 0.12 },
      { id: "communism39", name: "Communism", desc: "The party, the plan, the people.", income: -0.04, approval: 4, army: 0.08 },
      { id: "democracy39", name: "Liberal Democracy", desc: "Parliaments and free presses, even now.", income: 0.07, approval: 4, army: -0.04 },
      { id: "appeasement39", name: "Appeasement", desc: "Peace in our time — at a price.", income: 0.04, approval: 3, army: -0.14 },
      { id: "neutrality39", name: "Armed Neutrality", desc: "Trade with all, fight for none.", income: 0.05, approval: 2, army: 0.02 }];
    p39.research = [
      { id: "panzer39", name: "Panzer Divisions", desc: "Concentrated armour with motorised infantry and radio control.", days: 50 },
      { id: "radar39", name: "Radar & Fighter Control", desc: "Chain Home stations see the bombers coming.", days: 45 },
      { id: "uboat39", name: "U-Boat Wolfpacks", desc: "Type VII boats against the Atlantic lifeline.", days: 50 },
      { id: "strategic39", name: "Strategic Bombing", desc: "Four-engined bombers over enemy industry.", days: 60 },
      { id: "penicillin39", name: "Penicillin at Scale", desc: "The mould that saves armies from infected wounds.", days: 40 },
      { id: "enigma39", name: "Signals Intelligence", desc: "Codebreakers at Bletchley and their rivals.", days: 55 }];
    p39.units = {
      ottoman: [{ name: "Infantry Division", desc: "Anatolian conscripts, German and British kit alike." },
        { name: "Cavalry & Motorised Brigade", desc: "Horsemen giving way to trucks." },
        { name: "Field Artillery", desc: "Guns guarding the Straits." }],
      european: [{ name: "Infantry Division", desc: "Rifles, mortars and anti-tank guns." },
        { name: "Armoured Division", desc: "Tanks, half-tracks and radios." },
        { name: "Heavy Artillery", desc: "Howitzers and rocket launchers." }],
      eastern: [{ name: "Rifle Division", desc: "Mass infantry of the steppe and monsoon." },
        { name: "Tank Corps", desc: "Armour in depth." },
        { name: "Field Artillery", desc: "Quick-firing guns." }],
      african: [{ name: "Colonial Battalions", desc: "Askari and tirailleurs of the empires." },
        { name: "Motorised Rifles", desc: "Desert columns and armoured cars." },
        { name: "Mountain Guns", desc: "Pack artillery for bush and highland." }],
      modern: [{ name: "Infantry Division", desc: "Boots on the ground." },
        { name: "Armoured Brigade", desc: "Tanks and carriers." },
        { name: "Artillery Regiment", desc: "Field and heavy guns." }] };
    p39.events = [
      { title: "Refugees on the roads", body: "Columns of families flee the frontier fighting, blocking the army's supply routes.", choices: [
        { label: "Open camps and granaries", cost: "Treasury −, Legitimacy +", treasury: -0.015, approval: 5, stability: 2 },
        { label: "Clear the roads for the army", cost: "Legitimacy −", treasury: 0, approval: -6, stability: 1 }] },
      { title: "Blockade and shortages", body: "Enemy cruisers and U-boats strangle trade. Oil, rubber and bread grow dear.", choices: [
        { label: "Ration fairly, subsidise bread", cost: "Treasury −, Legitimacy ++", treasury: -0.025, approval: 6, stability: 3 },
        { label: "Let prices find their level", cost: "Legitimacy −−", treasury: 0.01, approval: -7, stability: -4 }] },
      { title: "Air raids on the capital", body: "Bombers come by night. Fires light the docks; the people demand shelters and guns.", choices: [
        { label: "Build shelters, mount AA", cost: "Treasury −, Stability +", treasury: -0.02, approval: 4, stability: 3 },
        { label: "Endure and retaliate", cost: "Legitimacy −", treasury: 0, approval: -4, stability: -2 }] },
      { title: "War loan triumph", body: "Banks and widows subscribe to the patriotic loan; the treasury breathes again.", choices: [
        { label: "Spend on tanks and aircraft", cost: "Treasury +, Army +", treasury: 0.03, approval: 2, stability: 1 },
        { label: "Hoard for a long war", cost: "Treasury ++", treasury: 0.045, approval: 0, stability: 2 }] }];
    p39.newsTemplates = [
      "Ultimatums from {a} land on the desk of {b}",
      "{a} masses armour on the frontier of {b}",
      "U-boats of {a} sink shipping bound for {b}",
      "Bombers of {a} cross the coast of {b} by night",
      "{b} protests the blockade declared by {a}",
      "Envoys of {a} and {b} meet in secret",
      "Tank production in {a} doubles; {b} answers in kind",
      "Wireless voices in {a} denounce {b}"];
    rule(byId(p39, "germany"), "German Reich", "Adolf Hitler", "Führer", "1933–1945",
      "Austria and the Sudetenland absorbed, Danzig demanded. The panzers are fuelled and Poland is next — unless you choose otherwise.",
      "Führer of the German Reich", 69, 1500, 120,
      { title: "Lebensraum or Ruin", desc: "Dominate Europe before Britain, France and the USSR combine against you." });
    rule(byId(p39, "russia"), "Soviet Union", "Joseph Stalin", "General Secretary", "1924–1953",
      "The purges have gutted the officer corps; the pact with Berlin buys time. Finland and the Baltic tempt — and warn.",
      "General Secretary of the Communist Party", 170, 1300, 130,
      { title: "Shield of Socialism", desc: "Push the frontier west, rebuild the Red Army, and be ready when the pact breaks." });
    rule(byId(p39, "uk"), "United Kingdom", "Neville Chamberlain", "Prime Minister", "1937–1940",
      "Appeasement has failed at Prague. The guarantee to Poland is given; the RAF scrambles to rearm and Churchill waits.",
      "Prime Minister of the United Kingdom", 48, 1700, 78,
      { title: "Hold the Island, Win the Sea", desc: "Keep the Atlantic lifeline open and outlast the Reich." });
    rule(byId(p39, "france"), "French Republic", "Édouard Daladier", "President of the Council", "1938–1940",
      "The Maginot Line faces east; the Ardennes is 'impassable'. France has the largest army in Europe — and doubts.",
      "Head of the French government", 42, 1100, 92,
      { title: "They Shall Not Pass — Again", desc: "Hold the frontier and keep Paris free." });
    rule(byId(p39, "usa"), "United States", "Franklin D. Roosevelt", "President", "1933–1945",
      "Neutrality Acts bind his hands, but Roosevelt sees the storm. Cash-and-carry, then arsenals of democracy.",
      "32nd President of the United States", 132, 3600, 60,
      { title: "Arsenal of Democracy", desc: "Arm the democracies, then enter the war on your terms." });
    rule(byId(p39, "ottoman"), "Republic of Türkiye", "İsmet İnönü", "President", "1938–1950",
      "Atatürk is a year dead. İnönü plays London, Berlin and Moscow against each other — neutrality is survival.",
      "Second President of the Turkish Republic", 17, 260, 44,
      { title: "Neutrality Is Survival", desc: "Keep Anatolia out of the fire and the Straits in Turkish hands." });
    rule(byId(p39, "india"), "British India", "Lord Linlithgow", "Viceroy", "1936–1943",
      "Delhi declares war without asking India's leaders. Jinnah and Gandhi watch London's empire strain.",
      "Viceroy of India", 380, 700, 52,
      { title: "Empire's Arsenal", desc: "Feed the war in Africa and Burma — and face the freedom movement at home." });
    rule(byId(p39, "poland"), "Republic of Poland", "Ignacy Mościcki", "President", "1926–1939",
      "Between Hitler and Stalin, Poland trusts its cavalry, its allies' guarantees, and its honour. September is coming.",
      "President of Poland", 35, 300, 58,
      { title: "Hold the Corridor", desc: "Survive September: keep Warsaw and a Polish government alive." });
    rule(byId(p39, "finland"), "Republic of Finland", "Kyösti Kallio", "President", "1937–1940",
      "Moscow demands border rectifications. Mannerheim builds his line in the snow and waits.",
      "President of Finland", 3.7, 110, 30,
      { title: "The Winter War", desc: "Make the Red Army bleed for every kilometre of Karelia." });
    rule(byId(p39, "japan"), "Empire of Japan", "Hirohito", "Emperor", "1926–1989",
      "China bleeds Japan white; the army eyes Siberia, the navy eyes the southern oil. America embargoes by degrees.",
      "Emperor of Japan", 72, 900, 96,
      { title: "Greater East Asia", desc: "Secure oil and rubber before the American fleet can stop you." });
    rule(byId(p39, "china"), "Republic of China", "Chiang Kai-shek", "Generalissimo", "1928–1949",
      "Chongqing endures Japanese bombs; Communists and Nationalists circle each other behind the front.",
      "Leader of Nationalist China", 450, 650, 84,
      { title: "Endure and Prevail", desc: "Outlast Japan without losing China to the Communists." });
    rule(byId(p39, "x380"), "Kingdom of Italy", "Benito Mussolini", "Duce", "1922–1943",
      "Ethiopia taken, Albania seized, the Pact of Steel signed. Mussolini wants a parallel war — cheaply.",
      "Duce of Fascist Italy", 44, 700, 66,
      { title: "Mare Nostrum", desc: "Make the Mediterranean an Italian lake." });
    rule(byId(p39, "x724"), "Spain", "Francisco Franco", "Caudillo", "1939–1975",
      "The Civil War ended in April. Spain is ruined, indebted to Berlin and Rome, and determined to stay out — mostly.",
      "Caudillo of Spain", 26, 300, 40,
      { title: "Stay Out, Grow Strong", desc: "Rebuild Spain while Europe burns around you." });
    rule(byId(p39, "iran"), "Imperial State of Iran", "Reza Shah", "Shah", "1925–1941",
      "Reza Shah modernises by decree and trades with Germany — London and Moscow watch the oilfields.",
      "Shah of Iran", 15, 180, 30,
      { title: "Keep the Oil, Keep the Throne", desc: "Balance Britain, Germany and the USSR over Abadan." });
    rule(byId(p39, "egypt"), "Kingdom of Egypt", "Farouk I", "King", "1936–1952",
      "British troops guard Suez; Italian Libya glares across the wire. Egypt is the hinge of empire.",
      "King of Egypt", 16, 200, 26,
      { title: "Hinge of Empire", desc: "Keep the Canal and Cairo out of Axis hands." });
    rule(byId(p39, "canada"), "Dominion of Canada", "William Lyon Mackenzie King", "Prime Minister", "1935–1948",
      "Canada declares war a week after Britain — its own decision, its own army, the Atlantic convoys to guard.",
      "Prime Minister of Canada", 11, 450, 30,
      { title: "The Atlantic Lifeline", desc: "Escort the convoys and arm the Commonwealth." });
    rule(byId(p39, "australia"), "Commonwealth of Australia", "Robert Menzies", "Prime Minister", "1939–1941",
      "'Britain is at war, therefore Australia is at war.' The diggers sail for Egypt; Japan watches the north.",
      "Prime Minister of Australia", 7, 350, 26,
      { title: "Hold the North", desc: "Defend the continent and the road to Singapore." });
    rule(byId(p39, "brazil"), "United States of Brazil", "Getúlio Vargas", "President", "1930–1945",
      "Vargas plays Washington against Berlin for steel mills and arms. Brazil's rubber and iron are courted by both.",
      "President of Brazil", 41, 320, 30,
      { title: "Steel for Loyalty", desc: "Sell Brazil's friendship dearly and industrialise." });
    markRuled(p39, ["germany","russia","uk","france","usa","ottoman","india","poland","finland","japan","china","x380","x724","iran","egypt","canada","australia","brazil"]);
    cleanEra(p39, 1939, { title: "Survive the World War", desc: "Keep your land, your treasury and your government through 1945." });
    sortFirst(p39, ["germany","uk","russia","france","usa","poland","ottoman","india","japan","china"]);
    packs.e1939 = p39;
  }

  /* ============ 1947 · The Cold War begins ============ */
  if (packs.e1914 && !packs.e1947) {
    var p47 = modernPack(packs.e1914, "e1947", "1947 · Cold War & Partition",
      "August 1947 — India and Pakistan are born, Europe splits, the atom looms", 1947,
      "Stylised world map, 1947 — superpowers, new nations and fading empires, borders simplified for play",
      "oil, steel, uranium, grain and dollars");
    p47.briefingLabel = "Cabinet Briefing"; p47.missionsLabel = "National Aims";
    p47.researchLabel = "Scientific Programme"; p47.leaderLabel = "Head of State";
    p47.taxLabels = ["Income tax", "Reconstruction loans", "Customs & tariffs"];
    extract(p47, "russia", function (r) { return r.name.indexOf("Congress Poland") === 0; }, "germany", "poland", "Congress Poland — ");
    extract(p47, "russia", function (r) { return r.name.indexOf("Grand Duchy of Finland") === 0; }, "x752", "finland", "Grand Duchy of Finland — ");
    extract(p47, "india", function (r) { return r.id.indexOf("pk-") === 0; }, "india", "pakistan", "British India — ");
    absorb(p47, "x040", "russia", "Soviet Zone");        /* Austria occupied, stylised */
    p47.laws = [
      { id: "marshal47", name: "Reconstruction Programme", desc: "Marshall dollars or Soviet planners rebuild the ruins.", approval: 5, income: 0.04, stability: 2 },
      { id: "nationalise47", name: "Nationalise Key Industries", desc: "Coal, steel and railways to the state.", approval: 4, income: -0.01, stability: 2 },
      { id: "rationing47", name: "Postwar Rationing", desc: "Bread still by coupon in victorious Britain.", approval: -3, income: 0.01, stability: 3 },
      { id: "demob47", name: "Demobilisation & Housing", desc: "Homes fit for heroes, this time.", approval: 6, income: -0.03, stability: 3 },
      { id: "purge47", name: "Purge the Old Regime", desc: "Trials, bans and new constitutions.", approval: 2, income: 0, stability: -2 },
      { id: "landreform47", name: "Land Reform", desc: "Break the great estates for the peasants.", approval: 6, income: -0.02, stability: 2 },
      { id: "refugee47", name: "Resettle the Refugees", desc: "Millions displaced; give them roofs and papers.", approval: 5, income: -0.025, stability: 3 },
      { id: "austerity47", name: "Austerity Budget", desc: "Balance the books before the creditors call.", approval: -5, income: 0.05, stability: 1 }];
    p47.doctrines = [
      { id: "containment47", name: "Containment", desc: "Draw the line; hold it everywhere.", income: -0.02, approval: 2, army: 0.14 },
      { id: "communism47", name: "Marxism-Leninism", desc: "The camp of socialism expands.", income: -0.04, approval: 4, army: 0.1 },
      { id: "socialdem47", name: "Social Democracy", desc: "Welfare states and mixed economies.", income: 0.04, approval: 6, army: -0.04 },
      { id: "nonaligned47", name: "Non-Alignment", desc: "Neither Washington nor Moscow.", income: 0.03, approval: 4, army: -0.02 },
      { id: "anticolonial47", name: "Anti-Colonialism", desc: "Empires out; nations in.", income: 0.02, approval: 6, army: 0.02 },
      { id: "isolation47", name: "Isolationism", desc: "Bring the boys home and stay home.", income: 0.05, approval: 3, army: -0.12 }];
    p47.research = [
      { id: "atom47", name: "Atomic Programme", desc: "Uranium piles and implosion lenses — the ultimate argument.", days: 90 },
      { id: "jet47", name: "Jet Aircraft", desc: "Meteors, MiGs and Sabres replace propellers.", days: 50 },
      { id: "rocket47", name: "Ballistic Rockets", desc: "V-2 scientists now work for you.", days: 60 },
      { id: "radar47", name: "Radar & Air Defence", desc: "Early warning against the bomber fleets.", days: 45 },
      { id: "antibiotics47", name: "Antibiotics & Vaccines", desc: "Penicillin and streptomycin for the masses.", days: 40 },
      { id: "computer47", name: "Electronic Computers", desc: "Valves and punched cards crunch the atom's sums.", days: 55 }];
    p47.units = {
      ottoman: [{ name: "Infantry Division", desc: "NATO-bound Anatolian infantry." },
        { name: "Armoured Brigade", desc: "American tanks on the Thracian plain." },
        { name: "Field Artillery", desc: "Guns guarding the Straits." }],
      european: [{ name: "Infantry Division", desc: "Rebuilt armies of a divided continent." },
        { name: "Armoured Division", desc: "Centurions and T-34s face off." },
        { name: "Heavy Artillery", desc: "Howitzers and Katyushas." }],
      eastern: [{ name: "Rifle Division", desc: "Mass infantry of Asia's new nations." },
        { name: "Tank Corps", desc: "Armour in depth." },
        { name: "Field Artillery", desc: "Quick-firing guns." }],
      african: [{ name: "Colonial Battalions", desc: "Empires' last African armies." },
        { name: "Motorised Rifles", desc: "Desert columns and armoured cars." },
        { name: "Mountain Guns", desc: "Pack artillery." }],
      modern: [{ name: "Infantry Division", desc: "Boots on the ground." },
        { name: "Armoured Brigade", desc: "Tanks and carriers." },
        { name: "Artillery Regiment", desc: "Field and heavy guns." }] };
    p47.events = [
      { title: "Refugee columns", body: "Partition, expulsion and war send millions walking with bundles on their heads.", choices: [
        { label: "Camps, trains and rations", cost: "Treasury −, Legitimacy +", treasury: -0.02, approval: 6, stability: 3 },
        { label: "Seal the frontier", cost: "Legitimacy −−", treasury: 0, approval: -7, stability: -2 }] },
      { title: "Dollar shortage", body: "Reserves drain; imports of food and machinery hang on American credit.", choices: [
        { label: "Accept aid with conditions", cost: "Treasury +, Stability −", treasury: 0.04, approval: 2, stability: -2 },
        { label: "Austerity and self-reliance", cost: "Legitimacy −", treasury: 0.01, approval: -5, stability: 2 }] },
      { title: "Communist insurgency", body: "Guerrillas ambush convoys; the party in the capital denies everything.", choices: [
        { label: "Amnesty plus land reform", cost: "Treasury −, Legitimacy +", treasury: -0.02, approval: 5, stability: 3 },
        { label: "Emergency powers", cost: "Legitimacy −, Stability +", treasury: -0.01, approval: -4, stability: 3 }] },
      { title: "Atomic secrets", body: "Physicists whisper of uranium and heavy water. The programme will cost a fortune.", choices: [
        { label: "Fund the pile", cost: "Treasury −−", treasury: -0.04, approval: 2, stability: 1 },
        { label: "Atoms for peace only", cost: "Legitimacy +", treasury: 0, approval: 3, stability: 1 }] }];
    p47.newsTemplates = [
      "{a} accuses {b} at the United Nations",
      "Aid convoys from {a} reach {b}",
      "Partisans in {b} are armed, {a} alleges, by foreign hands",
      "Atomic tests by {a} shake the chancelleries of {b}",
      "Refugees stream from {b} toward {a}",
      "{a} recognises the new government of {b}",
      "Jets of {a} intercept bombers near {b}",
      "Elections in {b} are denounced by {a} as rigged"];
    rule(byId(p47, "usa"), "United States", "Harry S. Truman", "President", "1945–1953",
      "The Truman Doctrine is proclaimed, Marshall aid is offered, and the Soviet bomb is two years away. America leads the West.",
      "33rd President of the United States", 144, 4500, 110,
      { title: "Contain and Rebuild", desc: "Hold Western Europe and Japan in your camp; keep the atom a monopoly as long as you can." });
    rule(byId(p47, "russia"), "Soviet Union", "Joseph Stalin", "General Secretary", "1924–1953",
      "From the Elbe to the Pacific, the Red Army's shadow. Eastern Europe is being remade; Berlin is an island inside your zone.",
      "General Secretary of the Communist Party", 170, 1600, 150,
      { title: "The Socialist Camp", desc: "Lock Eastern Europe into your bloc and break the American atomic monopoly." });
    rule(byId(p47, "uk"), "United Kingdom", "Clement Attlee", "Prime Minister", "1945–1951",
      "India is let go, the NHS is born, coal is nationalised — and Britain is nearly bankrupt. Empire into Commonwealth.",
      "Prime Minister of the United Kingdom", 50, 1800, 70,
      { title: "New Jerusalem, Old Empire", desc: "Build the welfare state without losing Britain's seat at the top table." });
    rule(byId(p47, "india"), "Dominion of India", "Jawaharlal Nehru", "Prime Minister", "1947–1964",
      "Midnight, 14–15 August: 'a tryst with destiny.' Partition's trains run red; Kashmir, Hyderabad and Junagadh await decision.",
      "First Prime Minister of India", 340, 600, 58,
      { title: "Tryst with Destiny", desc: "Hold the Union together, settle Kashmir, and keep India non-aligned and whole." });
    rule(byId(p47, "pakistan"), "Dominion of Pakistan", "Muhammad Ali Jinnah", "Governor-General", "1947–1948",
      "14 August 1947: a new state carved from British India, two wings a thousand miles apart, refugees flooding Karachi and Lahore.",
      "Quaid-e-Azam, founder of Pakistan", 75, 220, 42,
      { title: "A State Is Born", desc: "Survive partition: settle the refugees, secure Kashmir's road, and build Pakistan from nothing." });
    rule(byId(p47, "ottoman"), "Republic of Türkiye", "İsmet İnönü", "President", "1938–1950",
      "Stalin demands the Straits; Truman answers with aid. Türkiye turns west and multi-party politics begins.",
      "Second President of the Turkish Republic", 19, 320, 48,
      { title: "The Western Anchor", desc: "Keep the Straits, win American aid, and hold the Soviet frontier." });
    rule(byId(p47, "france"), "French Fourth Republic", "Vincent Auriol", "President", "1947–1954",
      "Indochina burns, Madagascar revolts, communists strike at home. France rebuilds with Marshall dollars.",
      "President of the Fourth Republic", 41, 1050, 62,
      { title: "Empire or Europe", desc: "Hold Indochina and Algeria, or build a new France in Europe." });
    rule(byId(p47, "china"), "Republic of China", "Chiang Kai-shek", "Generalissimo", "1928–1949",
      "The civil war resumes: Mao's armies grow in Manchuria while inflation devours Nationalist China.",
      "Leader of Nationalist China", 460, 700, 90,
      { title: "Hold the Mainland", desc: "Beat the Communists before American patience and money run out." });
    rule(byId(p47, "germany"), "Occupied Germany", "the Allied Control Council", "Occupation", "1945–1949",
      "Four zones, one ruined capital. Germans queue for coal while East and West harden into two states.",
      "Germany under four-power occupation", 65, 700, 20,
      { title: "From Ruins", desc: "Rebuild a German state without rearming the world's fears." });
    rule(byId(p47, "poland"), "Republic of Poland", "Bolesław Bierut", "President", "1947–1952",
      "Borders shifted west, communists rigging the state into Moscow's camp. Poland endures, as always.",
      "President of Poland", 24, 320, 46,
      { title: "Between Hammer and Anvil", desc: "Keep Poland Polish inside the Soviet shadow." });
    rule(byId(p47, "japan"), "Occupied Japan", "Douglas MacArthur", "Supreme Commander", "1945–1951",
      "MacArthur rules from the Dai-Ichi building; a pacifist constitution is imposed and industry restarts.",
      "Supreme Commander for the Allied Powers", 78, 800, 18,
      { title: "Rebirth Without Arms", desc: "Rebuild Japan as a trading nation under the American shield." });
    rule(byId(p47, "iran"), "Imperial State of Iran", "Mohammad Reza Shah", "Shah", "1941–1979",
      "Soviet troops have left Azerbaijan; oil nationalism rises and the young Shah balances Majlis and majesty.",
      "Shah of Iran", 17, 240, 34,
      { title: "Oil and Sovereignty", desc: "Keep Iran whole and its oil Iranian." });
    rule(byId(p47, "egypt"), "Kingdom of Egypt", "Farouk I", "King", "1936–1952",
      "British troops still hold Suez; Palestine's fate is decided at the UN and Arab armies gather.",
      "King of Egypt", 19, 240, 30,
      { title: "Evacuate the Canal", desc: "End the British occupation and lead the Arab cause." });
    rule(byId(p47, "canada"), "Dominion of Canada", "William Lyon Mackenzie King", "Prime Minister", "1935–1948",
      "Canada emerges a middle power: UN founder, NATO architect in waiting, uranium in Saskatchewan.",
      "Prime Minister of Canada", 12, 600, 34,
      { title: "Middle Power", desc: "Punch above your weight between Washington and London." });
    rule(byId(p47, "australia"), "Commonwealth of Australia", "Ben Chifley", "Prime Minister", "1945–1949",
      "'Populate or perish': migration ships fill, Snowy Mountains scheme dreams, and Asia's revolutions approach.",
      "Prime Minister of Australia", 8, 450, 28,
      { title: "Populate or Perish", desc: "Fill the continent and anchor the Pacific alliance." });
    rule(byId(p47, "brazil"), "United States of Brazil", "Eurico Gaspar Dutra", "President", "1946–1951",
      "Democracy returns, communists are banned, and Brazil aligns with Washington in the new cold war.",
      "President of Brazil", 47, 420, 34,
      { title: "Order and Progress", desc: "Industrialise under democracy and American friendship." });
    rule(byId(p47, "x724"), "Spain", "Francisco Franco", "Caudillo", "1939–1975",
      "Ostracised by the UN, hungry and autarkic — but anti-communism will soon make Franco respectable again.",
      "Caudillo of Spain", 28, 340, 42,
      { title: "Outlast the Ostracism", desc: "Survive isolation until the Cold War rehabilitates you." });
    markRuled(p47, ["usa","russia","uk","india","pakistan","ottoman","france","china","germany","poland","japan","iran","egypt","canada","australia","brazil","x724"]);
    cleanEra(p47, 1947, { title: "Survive the Cold War's Birth", desc: "Keep your land, your treasury and your government through 1953." });
    sortFirst(p47, ["usa","russia","uk","india","pakistan","ottoman","france","china","germany","poland"]);
    packs.e1947 = p47;
  }
  if (window.ol) {
    window.ol["e1939:germany"] = ["Berlin", 13.4, 52.52];
    window.ol["e1939:poland"] = ["Warsaw", 21.01, 52.23];
    window.ol["e1939:ottoman"] = ["Ankara", 32.86, 39.93];
    window.ol["e1939:india"] = ["New Delhi", 77.21, 28.61];
    window.ol["e1947:pakistan"] = ["Karachi", 67.0, 24.86];
    window.ol["e1947:india"] = ["New Delhi", 77.21, 28.61];
    window.ol["e1947:ottoman"] = ["Ankara", 32.86, 39.93];
    window.ol["e1947:russia"] = ["Moscow", 37.62, 55.76];
    window.ol["e1947:usa"] = ["Washington", -77.04, 38.9];
  }

  /* ============ player profile, level, daily missions ============ */
  var PROF_KEY = "sovereign-profile-v12";
  function loadProfile() {
    var p = { xp: 0, victories: 0, missionsDone: 0, streak: 0, lastDay: "", claimed: {} };
    try { Object.assign(p, JSON.parse(localStorage.getItem(PROF_KEY) || "{}")); } catch (e) {}
    return p;
  }
  function saveProfile(p) { try { localStorage.setItem(PROF_KEY, JSON.stringify(p)); } catch (e) {} }
  var profile = loadProfile();
  function levelOf(xp) { return Math.floor(Math.sqrt(xp / 100)) + 1; }
  function levelProgress(xp) {
    var l = levelOf(xp), cur = (l - 1) * (l - 1) * 100, next = l * l * 100;
    return { level: l, into: xp - cur, span: next - cur, pct: Math.round((xp - cur) / (next - cur) * 100) };
  }
  var TITLES = ["Village Elder", "Bey of the Frontier", "Sanjak Governor", "Pasha", "Grand Vizier",
    "Sultan", "Padishah", "Emperor", "Khan of Khans", "Sovereign of the World"];
  function titleOf(level) { return TITLES[Math.min(TITLES.length - 1, Math.floor((level - 1) / 2))]; }
  function addXP(n, why) {
    profile.xp += n; saveProfile(profile);
    return "+" + n + " XP" + (why ? " · " + why : "") + " · Level " + levelOf(profile.xp) + " " + titleOf(levelOf(profile.xp));
  }
  function todayKey() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function seedOf(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
  var DAILY_POOL = [
    { id: "regions", icon: "🗺️", name: "Hold the Map", desc: "Hold at least {n} regions when you claim.", xp: 40,
      target: function (g) { return Math.max(3, regionsHeld(g, g.countryId)); },
      value: function (g) { return regionsHeld(g, g.countryId); } },
    { id: "approval", icon: "❤️", name: "Beloved Ruler", desc: "Reach {n}% approval / legitimacy.", xp: 40,
      target: function () { return 65; }, value: function (g) { return Math.round(g.approval || 0); } },
    { id: "treasury", icon: "💰", name: "Full Coffers", desc: "Hold a treasury of at least {n} (in thousands of coin).", xp: 50,
      target: function (g) { var me = meOf(g); return Math.round((me ? me.gdp : 500) * 0.12); },
      value: function (g) { return Math.round(g.treasury || 0); } },
    { id: "army", icon: "⚔️", name: "Mighty Host", desc: "Field an army of at least {n}.", xp: 40,
      target: function (g) { var me = meOf(g); return Math.round((me ? me.army : 50) * 1.1); },
      value: function (g) { return Math.round(g.army || 0); } },
    { id: "peace", icon: "🕊️", name: "A Quiet Realm", desc: "Have no active wars when you claim.", xp: 30,
      target: function () { return 1; }, value: function (g) { return (g.wars || []).length === 0 ? 1 : 0; } },
    { id: "endure", icon: "⏳", name: "Endurance", desc: "Reach day {n} of your reign.", xp: 30,
      target: function (g) { return (g.day || 0) + 30; }, value: function (g) { return g.day || 0; } }
  ];
  function dailyMissions(g) {
    var key = todayKey(), seed = seedOf(key), out = [], used = {};
    for (var i = 0; i < 3; i++) {
      var idx = (seed + i * 7) % DAILY_POOL.length;
      while (used[idx]) idx = (idx + 1) % DAILY_POOL.length;
      used[idx] = 1;
      var m = DAILY_POOL[idx];
      var storeKey = key + ":" + m.id;
      if (!profile.claimed[storeKey] || profile.claimed[storeKey].target == null) {
        if (g && !profile.claimed[storeKey]) {
          profile.claimed[storeKey] = { target: m.target(g), done: false };
          saveProfile(profile);
        }
      }
      var rec = profile.claimed[storeKey] || { target: g ? m.target(g) : 1, done: false };
      out.push({ def: m, key: storeKey, target: rec.target, done: !!rec.done,
        value: g ? m.value(g) : 0 });
    }
    return out;
  }
  function touchStreak() {
    var key = todayKey();
    if (profile.lastDay === key) return;
    var y = new Date(Date.now() - 864e5);
    var yKey = y.getFullYear() + "-" + (y.getMonth() + 1) + "-" + y.getDate();
    profile.streak = profile.lastDay === yKey ? (profile.streak || 0) + 1 : 1;
    profile.lastDay = key; saveProfile(profile);
  }

  /* ============ rankings + victory paths (all modes) ============ */
  var rankCache = { key: "", at: 0, rows: [] };
  function rankings(g) {
    var p = packOf(g); if (!p) return [];
    var key = g.packId + "|" + g.countryId + "|" + Math.floor((g.day || 0) / 7);
    var now = performance.now();
    if (rankCache.key === key && now - rankCache.at < 4000) return rankCache.rows;
    var held = {};
    Object.keys(g.owners || {}).forEach(function (k) { held[g.owners[k]] = (held[g.owners[k]] || 0) + 1; });
    var rows = p.countries
      .filter(function (c) { return held[c.id] > 0 || c.id === g.countryId; })
      .map(function (c) {
        var army = c.id === g.countryId ? (g.army || c.army) : ((g.aiArmy && g.aiArmy[c.id]) || c.army || 0);
        var rel = c.id === g.countryId ? 0 : ((g.relations || {})[c.id] || 0);
        return { c: c, held: held[c.id] || 0,
          score: Math.round((held[c.id] || 0) * 120 + army * 4 + (c.gdp || 0) / 8 + (c.pop || 0) * 0.6 + rel * 0.5) };
      })
      .sort(function (a, b) { return b.score - a.score; });
    rankCache = { key: key, at: now, rows: rows };
    return rows;
  }
  function victoryPaths(g) {
    var me = meOf(g), total = totalRegions(g), held = regionsHeld(g, g.countryId);
    var share = held / Math.max(1, total);
    var ranks = rankings(g);
    var myRank = ranks.findIndex(function (r) { return r.c.id === g.countryId; }) + 1;
    var gdp = me ? me.gdp : 500;
    return [
      { id: "domination", icon: "👑", name: "Domination", xp: 500,
        desc: "Hold 40% of all regions on the map.",
        pct: clamp(share / 0.4 * 100, 0, 100), done: share >= 0.4,
        progress: held + " regions · " + Math.round(share * 100) + "% of the map" },
      { id: "hegemony", icon: "🌍", name: "Hegemony", xp: 400,
        desc: "Rank #1 in the world and hold 20% of regions.",
        pct: clamp((myRank === 1 ? 50 : Math.max(0, 50 - myRank * 4)) + share / 0.2 * 50, 0, 100),
        done: myRank === 1 && share >= 0.2,
        progress: "Rank #" + myRank + " · " + Math.round(share * 100) + "% of regions" },
      { id: "prosperity", icon: "🏦", name: "Prosperity", xp: 300,
        desc: "Treasury worth half your realm's yearly product, with 75% approval.",
        pct: clamp(Math.min((g.treasury || 0) / Math.max(1, gdp * 0.5), 1) * 60 +
          Math.min((g.approval || 0) / 75, 1) * 40, 0, 100),
        done: (g.treasury || 0) >= gdp * 0.5 && (g.approval || 0) >= 75,
        progress: "Treasury " + money(g, g.treasury || 0) + " · approval " + Math.round(g.approval || 0) + "%" },
      { id: "endurance", icon: "🏛️", name: "Endurance", xp: 300,
        desc: "Rule ten years and keep approval at 50% or above.",
        pct: clamp(Math.min((g.day || 0) / 3650, 1) * 70 + Math.min((g.approval || 0) / 50, 1) * 30, 0, 100),
        done: (g.day || 0) >= 3650 && (g.approval || 0) >= 50,
        progress: "Year " + yearOf(g) + " · day " + (g.day || 0) + " · approval " + Math.round(g.approval || 0) + "%" },
      { id: "mission", icon: "🎯", name: me && me.mission ? me.mission.title : "Realm Mission", xp: 350,
        desc: me && me.mission ? me.mission.desc : "Fulfil your realm's historic mission.",
        pct: clamp(share * 200 + (g.approval || 0) * 0.4, 0, 100),
        done: share >= 0.25 && (g.approval || 0) >= 60,
        progress: Math.round(share * 100) + "% of regions · approval " + Math.round(g.approval || 0) + "% (needs 25% + 60%)" }
    ];
  }
  function ensureSv12(g) {
    if (!g.sv12) g.sv12 = { victories: {}, log: [], mapDetail: true };
    return g.sv12;
  }
  function log12(g, msg) {
    var s = ensureSv12(g);
    s.log.unshift("Day " + (g.day || 0) + " · " + msg);
    s.log = s.log.slice(0, 14);
    if (g.news) g.news.unshift(msg);
  }

  /* ============ performance: lazy images, hidden-tab pause ============ */
  function lazyImages(root) {
    (root || document).querySelectorAll("img:not([data-sv12])").forEach(function (img) {
      img.dataset.sv12 = "1";
      if (!img.loading) img.loading = "lazy";
      img.decoding = "async";
    });
  }
  lazyImages(document);
  if (window.MutationObserver) {
    var moTimer = null;
    new MutationObserver(function () {
      if (moTimer) return;
      moTimer = setTimeout(function () { moTimer = null; lazyImages(document); }, 2500);
    }).observe(document.body, { childList: true, subtree: true });
  }
  var fps = 0;
  function measureFps() {
    var frames = 0, start = performance.now();
    function tick(now) {
      frames++;
      if (now - start < 1000) requestAnimationFrame(tick);
      else { fps = frames; var el = document.getElementById("sv12-fps");
        if (el) el.textContent = fps + " fps on this device"; }
    }
    requestAnimationFrame(tick);
  }

  /* ============ styles + panel ============ */
  var css = document.createElement("style");
  css.textContent = [
    "#sv12-btn{background:linear-gradient(180deg,#5b2a86,#2c1247);color:#ffe9a3;border:1.5px solid #f6dc8a;box-shadow:0 6px 16px rgba(0,0,0,.45);cursor:pointer}",
    ".sv12-modal{position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:rgba(3,20,28,.55);padding:.7rem}",
    ".sv12-card{max-height:90dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;width:min(96vw,36rem);background:#f6e7c3;border:2.5px solid #c9a227;border-radius:20px;padding:1rem 1.05rem;color:#33270e;box-shadow:0 22px 50px rgba(0,0,0,.6);font-family:Georgia,serif}",
    ".sv12-card h3{margin:.05rem 0 .3rem;font-size:1.28rem;font-family:Cinzel,Georgia,serif}",
    ".sv12-tabs{display:flex;gap:.32rem;flex-wrap:wrap;margin:.45rem 0 .6rem}",
    ".sv12-tab{border:1.5px solid #b08d4f;background:rgba(255,255,255,.55);color:#33270e;border-radius:999px;padding:.34rem .62rem;font-weight:900;font-size:12px;cursor:pointer}",
    ".sv12-tab.on{background:linear-gradient(180deg,#5b2a86,#2c1247);color:#f6dc8a;border-color:#c9a227}",
    ".sv12-row{background:rgba(255,255,255,.55);border:1px solid rgba(201,162,39,.55);border-radius:13px;padding:.6rem .75rem;margin:.45rem 0;overflow:hidden}",
    ".sv12-row.me{border:2px solid #5b2a86;background:rgba(91,42,134,.12)}",
    ".sv12-row b{font-size:14.5px}.sv12-row small{display:block;color:#7c5f0e;font-weight:700;margin-top:.12rem;line-height:1.45}",
    ".sv12-act{float:right;background:linear-gradient(180deg,#177a68,#0a4a42);color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;padding:.42rem .8rem;font-weight:900;font-size:12.5px;cursor:pointer;margin-left:.4rem}",
    ".sv12-act:disabled{opacity:.45}.sv12-act.bronze{background:linear-gradient(180deg,#8a5a12,#4a2f06)}",
    ".sv12-bar{height:10px;border-radius:999px;background:rgba(51,39,14,.18);overflow:hidden;margin:.35rem 0}",
    ".sv12-bar i{display:block;height:100%;background:linear-gradient(90deg,#5b2a86,#c9a227)}",
    ".sv12-close{float:right;background:#0a4a42;color:#f6dc8a;border:1.5px solid #c9a227;border-radius:999px;width:2.2rem;height:2.2rem;font-weight:900;cursor:pointer}",
    ".sv12-note{font-size:12.5px;font-weight:700;color:#7c5f0e;line-height:1.5}"
  ].join("\n");
  document.head.appendChild(css);

  var modal = null, currentTab = "victory";
  function closePanel() { if (modal) { modal.remove(); modal = null; } }
  function reopenSoon() { setTimeout(function () { if (modal) openPanel(currentTab); }, 60); }
  function openPanel(tab) {
    currentTab = tab || currentTab;
    var g = game(), pack = packOf(g);
    if (!g || !pack) return;
    touchStreak();
    closePanel();
    var me = meOf(g), lp = levelProgress(profile.xp);
    modal = document.createElement("div");
    modal.className = "sv12-modal";
    modal.innerHTML = '<div class="sv12-card" role="dialog" aria-label="Victory paths, rankings, profile and daily missions">' +
      '<button class="sv12-close" data-close type="button" aria-label="Close">✕</button>' +
      "<h3>🏆 Victory · Rankings · Profile</h3>" +
      '<p class="sv12-note">' + esc(me ? me.name : "") + " · " + esc(pack.label) + " · Year " + yearOf(g) +
      " · Level " + lp.level + " " + esc(titleOf(lp.level)) + " · " + profile.xp + " XP" +
      (profile.streak > 1 ? " · 🔥 " + profile.streak + "-day streak" : "") + "</p>" +
      '<div class="sv12-tabs">' +
      [["victory", "🏆 Victory Paths"], ["rankings", "🌍 Rankings"], ["daily", "📅 Daily Missions"],
       ["profile", "👤 Profile & Speed"]]
        .map(function (x) {
          return '<button type="button" class="sv12-tab' + (x[0] === currentTab ? " on" : "") +
            '" data-tab="' + x[0] + '">' + x[1] + "</button>";
        }).join("") + '</div><div id="sv12-body"></div>' +
      '<p class="sv12-note">Build v-passc-14 · 1939 WWII · 1947 Cold War &amp; Partition · victory paths · rankings · profile · daily missions · leaner bundle</p></div>';
    document.body.appendChild(modal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.hasAttribute("data-close")) closePanel();
    });
    modal.querySelectorAll(".sv12-tab").forEach(function (b) {
      b.addEventListener("click", function () { openPanel(b.dataset.tab); });
    });
    renderTab(modal.querySelector("#sv12-body"), g, pack);
  }
  function renderTab(body, g, pack) {
    if (currentTab === "rankings") return renderRankings(body, g, pack);
    if (currentTab === "daily") return renderDaily(body, g, pack);
    if (currentTab === "profile") return renderProfile(body, g, pack);
    return renderVictory(body, g, pack);
  }
  function renderVictory(body, g, pack) {
    var s = ensureSv12(g);
    var html = '<div class="sv12-row"><b>Five roads to victory — every era, every realm</b>' +
      "<small>Progress is live from your campaign. Claim a finished path for XP and a place in the chronicle; the campaign continues either way.</small></div>";
    victoryPaths(g).forEach(function (v) {
      var claimed = !!(s.victories && s.victories[v.id]);
      html += '<div class="sv12-row">' +
        (claimed ? '<button class="sv12-act bronze" type="button" disabled>Claimed ✓</button>'
          : '<button class="sv12-act" data-victory="' + v.id + '" type="button"' + (v.done ? "" : " disabled") +
            ">Claim +" + v.xp + " XP</button>") +
        "<b>" + v.icon + " " + esc(v.name) + "</b><small>" + esc(v.desc) + "<br>" + esc(v.progress) +
        " · " + Math.round(v.pct) + "%</small>" +
        '<div class="sv12-bar"><i style="width:' + Math.round(v.pct) + '%"></i></div></div>';
    });
    body.innerHTML = html;
    body.querySelectorAll("[data-victory]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.dataset.victory;
        var v = victoryPaths(game()).find(function (x) { return x.id === id; });
        if (!v || !v.done) return;
        applyMain(function (gm) {
          var s2 = ensureSv12(gm);
          if (s2.victories[id]) return "Already claimed.";
          s2.victories[id] = gm.day || 0;
          log12(gm, "🏆 Victory claimed: " + v.name);
          return "🏆 " + v.name + " victory! The chroniclers write your name in gold.";
        });
        profile.victories = (profile.victories || 0) + 1;
        addXP(v.xp, v.name + " victory");
        reopenSoon();
      });
    });
  }
  function renderRankings(body, g, pack) {
    var ranks = rankings(g);
    var myRank = ranks.findIndex(function (r) { return r.c.id === g.countryId; }) + 1;
    var html = '<div class="sv12-row"><b>🌍 World rankings — you are #' + myRank + " of " + ranks.length + "</b>" +
      "<small>Score blends regions held, army strength, economy, population and standing with you.</small></div>";
    ranks.slice(0, 15).forEach(function (r, i) {
      html += '<div class="sv12-row' + (r.c.id === g.countryId ? " me" : "") + '"><b>#' + (i + 1) + " " +
        esc(r.c.flag || "") + " " + esc(r.c.name) + (r.c.id === g.countryId ? " (you)" : "") + "</b>" +
        "<small>" + esc(r.c.ruler || "") + " · " + r.held + " regions · score " + r.score.toLocaleString("en-US") + "</small></div>";
    });
    if (myRank > 15) {
      var mine = ranks[myRank - 1];
      html += '<div class="sv12-row me"><b>#' + myRank + " " + esc(mine.c.name) + " (you)</b><small>" +
        mine.held + " regions · score " + mine.score.toLocaleString("en-US") + "</small></div>";
    }
    body.innerHTML = html;
  }
  function renderDaily(body, g, pack) {
    var html = '<div class="sv12-row"><b>📅 Today\'s missions</b><small>Three fresh orders every real day, judged on your live campaign — each one feeds a Victory Path (conquest, wealth, prestige, faith or endurance). Claim for XP and treasury; streaks multiply pride, not math.</small></div>';
    dailyMissions(g).forEach(function (m) {
      var ready = m.value >= m.target && !m.done;
      html += '<div class="sv12-row">' +
        (m.done ? '<button class="sv12-act bronze" type="button" disabled>Done ✓</button>'
          : '<button class="sv12-act" data-daily="' + esc(m.key) + '" type="button"' + (ready ? "" : " disabled") +
            ">Claim +" + m.def.xp + " XP</button>") +
        "<b>" + m.def.icon + " " + esc(m.def.name) + "</b><small>" +
        esc(m.def.desc.replace("{n}", m.target)) + "<br>Now: " + m.value + " / " + m.target + "</small>" +
        '<div class="sv12-bar"><i style="width:' + clamp(m.value / Math.max(1, m.target) * 100, 0, 100) + '%"></i></div></div>';
    });
    body.innerHTML = html;
    body.querySelectorAll("[data-daily]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.dataset.daily;
        var m = dailyMissions(game()).find(function (x) { return x.key === key; });
        if (!m || m.done || m.value < m.target) return;
        profile.claimed[key] = { target: m.target, done: true };
        profile.missionsDone = (profile.missionsDone || 0) + 1;
        touchStreak();
        var msg = addXP(m.def.xp, m.def.name);
        applyMain(function (gm) {
          var me2 = meOf(gm);
          gm.treasury = (gm.treasury || 0) + (me2 ? me2.gdp : 500) * 0.01;
          gm.approval = clamp((gm.approval || 50) + 1, 0, 100);
          log12(gm, "📅 Daily mission complete: " + m.def.name);
          return "📅 " + m.def.name + " complete! " + msg;
        });
        reopenSoon();
      });
    });
  }
  function renderProfile(body, g, pack) {
    var lp = levelProgress(profile.xp), s = ensureSv12(g);
    var html = '<div class="sv12-row"><b>👤 Level ' + lp.level + " — " + esc(titleOf(lp.level)) + "</b>" +
      "<small>" + profile.xp + " XP · " + lp.into + " / " + lp.span + " to level " + (lp.level + 1) +
      " · " + (profile.victories || 0) + " victories claimed · " + (profile.missionsDone || 0) +
      " daily missions done · 🔥 " + (profile.streak || 0) + "-day streak</small>" +
      '<div class="sv12-bar"><i style="width:' + lp.pct + '%"></i></div></div>';
    html += '<div class="sv12-row"><b>⚡ Speed &amp; bundle</b><small id="sv12-fps">Measuring…</small>' +
      "<small>Loop 12 diet: artwork moved out of the page into lazy-loaded files (index 5.23 MB → about 2.2 MB), " +
      "images decode async, map overlays redraw only when the camera moves, watchers sleep in a hidden tab. " +
      "First paint no longer waits on 3 MB of paintings.</small>" +
      '<button class="sv12-act' + (s.mapDetail ? " bronze" : "") + '" data-mapdetail type="button" style="float:none">' +
      "Map detail overlay: " + (s.mapDetail ? "ON" : "OFF") + "</button></div>";
    if (s.log && s.log.length)
      html += '<div class="sv12-row"><b>📜 Recent honours</b><small>' +
        s.log.slice(0, 6).map(esc).join("<br>") + "</small></div>";
    body.innerHTML = html;
    measureFps();
    var btn = body.querySelector("[data-mapdetail]");
    if (btn) btn.addEventListener("click", function () {
      applyMain(function (gm) {
        var s2 = ensureSv12(gm); s2.mapDetail = !s2.mapDetail;
        return "🗺️ Map detail overlay " + (s2.mapDetail ? "on — capitals, fronts and seas named" : "off");
      });
      lastKey = ""; reopenSoon();
    });
  }

  /* ============ map detail overlay (zoom-tiered, camera-change only) ============ */
  var overlay = document.createElement("canvas");
  overlay.id = "sv12-overlay";
  overlay.style.cssText = "position:fixed;inset:0;z-index:26;pointer-events:none;display:none";
  document.body.appendChild(overlay);
  var lastKey = "", lastDraw = 0;
  var SEAS = [["ATLANTIC OCEAN", -32, 18], ["PACIFIC OCEAN", -150, 5], ["INDIAN OCEAN", 78, -22],
    ["MEDITERRANEAN SEA", 16, 35.5], ["ARABIAN SEA", 63, 14], ["SOUTH CHINA SEA", 114, 14],
    ["CARIBBEAN SEA", -76, 15], ["ARCTIC OCEAN", 60, 78], ["BAY OF BENGAL", 89, 15]];
  function drawMap() {
    var hud = document.querySelector(".hud-bar");
    var api = window.__SV_MAP_API__;
    if (!hud || !api || !api.camera || document.querySelector(".game-panel,.pc-overlay,.sv12-modal,.sv11-modal")) {
      overlay.style.display = "none"; return;
    }
    var cam = api.camera(), g = game(), pack = packOf(g);
    if (!g || !pack || (g.sv12 && g.sv12.mapDetail === false)) { overlay.style.display = "none"; return; }
    var now = performance.now();
    var key = [cam.lon.toFixed(2), cam.lat.toFixed(2), cam.z.toFixed(2), g.day, g.countryId,
      (g.wars || []).length, window.innerWidth, window.innerHeight].join("|");
    if (key === lastKey) return;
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
    function label(text, px, py, size, color, spacing) {
      d.font = "900 " + size + "px Georgia,serif"; d.textAlign = "center"; d.textBaseline = "middle";
      try { d.letterSpacing = (spacing || 0) + "px"; } catch (e) {}
      d.lineWidth = 3; d.strokeStyle = "rgba(255,248,226,0.85)"; d.lineJoin = "round";
      d.strokeText(text, px, py); d.fillStyle = color; d.fillText(text, px, py);
      try { d.letterSpacing = "0px"; } catch (e) {}
    }
    /* graticule every 20 degrees, only when zoomed in enough to read as cartography */
    if (cam.z > 2.2) {
      d.strokeStyle = "rgba(20,70,90,0.13)"; d.lineWidth = 1;
      for (var lon = -180; lon <= 180; lon += 20) {
        var gx = X(lon); if (gx < -40 || gx > W + 40) continue;
        d.beginPath(); d.moveTo(gx, 0); d.lineTo(gx, H); d.stroke();
      }
      for (var lat = -60; lat <= 80; lat += 20) {
        var gy = Y(lat); if (gy < -40 || gy > H + 40) continue;
        d.beginPath(); d.moveTo(0, gy); d.lineTo(W, gy); d.stroke();
      }
    }
    /* sea names at world/continent zoom */
    if (cam.z < 7) SEAS.forEach(function (s) {
      var px = X(s[1]), py = Y(s[2]);
      if (px < 40 || px > W - 40 || py < 60 || py > H - 80) return;
      label(s[0], px, py, cam.z < 3.5 ? 11 : 10, "rgba(18,74,104,0.75)", 3);
    });
    /* capitals of the leading realms, tiered by zoom */
    var ranks = rankings(g);
    var show = cam.z < 3 ? 6 : cam.z < 6 ? 12 : 22;
    ranks.slice(0, show).forEach(function (r) {
      var cap = capital(g.packId, r.c.id);
      if (!cap[1] && !cap[2]) return;
      var px = X(cap[1]), py = Y(cap[2]);
      if (px < 24 || px > W - 24 || py < 52 || py > H - 76) return;
      var mine = r.c.id === g.countryId;
      d.beginPath(); d.arc(px, py, mine ? 4.5 : 3, 0, Math.PI * 2);
      d.fillStyle = mine ? "#f6dc8a" : "rgba(255,248,226,0.95)"; d.fill();
      d.lineWidth = 1.6; d.strokeStyle = mine ? "#8a5a12" : "rgba(58,42,10,0.85)"; d.stroke();
      if (cam.z > 3.2 || mine)
        label((mine ? "★ " : "") + cap[0], px, py - 11, mine ? 11 : 10,
          mine ? "rgba(90,58,6,0.98)" : "rgba(58,42,10,0.92)");
    });
    /* war fronts: arrow from your capital toward each enemy capital */
    var myCap = capital(g.packId, g.countryId);
    (g.wars || []).forEach(function (w) {
      var ec = byId(pack, w.enemy); if (!ec) return;
      var eCap = capital(g.packId, w.enemy);
      if (!myCap[1] || !eCap[1]) return;
      var x1 = X(myCap[1]), y1 = Y(myCap[2]), x2 = X(eCap[1]), y2 = Y(eCap[2]);
      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 24;
      d.strokeStyle = "rgba(176,58,46,0.8)"; d.lineWidth = 2.2; d.setLineDash([7, 5]);
      d.beginPath(); d.moveTo(x1, y1); d.quadraticCurveTo(mx, my, x2, y2); d.stroke(); d.setLineDash([]);
      var ang = Math.atan2(y2 - my, x2 - mx);
      d.fillStyle = "rgba(176,58,46,0.95)";
      d.beginPath();
      d.moveTo(x2, y2);
      d.lineTo(x2 - 11 * Math.cos(ang - 0.42), y2 - 11 * Math.sin(ang - 0.42));
      d.lineTo(x2 - 11 * Math.cos(ang + 0.42), y2 - 11 * Math.sin(ang + 0.42));
      d.closePath(); d.fill();
      label("⚔ " + ec.name + " " + Math.round(w.progress || 0) + "%", mx, my - 8, 10, "rgba(124,36,26,0.97)");
    });
    /* compass, bottom-left above the safe area */
    var cx = 34, cy = H - 118;
    d.beginPath(); d.arc(cx, cy, 17, 0, Math.PI * 2);
    d.fillStyle = "rgba(246,231,195,0.82)"; d.fill();
    d.lineWidth = 1.4; d.strokeStyle = "rgba(138,90,18,0.9)"; d.stroke();
    d.fillStyle = "#b03a2e";
    d.beginPath(); d.moveTo(cx, cy - 14); d.lineTo(cx - 4.5, cy); d.lineTo(cx + 4.5, cy); d.closePath(); d.fill();
    d.fillStyle = "rgba(58,42,10,0.8)";
    d.beginPath(); d.moveTo(cx, cy + 14); d.lineTo(cx - 4.5, cy); d.lineTo(cx + 4.5, cy); d.closePath(); d.fill();
    label("N", cx, cy - 24, 10, "rgba(58,42,10,0.95)");
  }

  /* ============ mount ============ */
  function mountButton() {
    if (document.getElementById("sv12-btn")) return true;
    var tools = document.getElementById("sv6-tools");
    if (!tools) return false;
    var btn = document.createElement("button");
    btn.id = "sv12-btn"; btn.type = "button";
    btn.className = "sv6-btn";
    btn.textContent = "🏆";
    btn.title = "Victory paths, world rankings, player profile and daily missions";
    btn.setAttribute("aria-label", "Victory paths, rankings, profile, daily missions");
    btn.addEventListener("click", function () { openPanel("victory"); });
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
    if (document.hidden) return;
    try { mountButton(); } catch (e) {}
    try { drawMap(); } catch (e) {}
  }, 700);

  window.__SOVEREIGN_PASSC12__ = {
    stamp: "v-passc-12",
    eras: Object.keys(packs),
    realms1939: packs.e1939 ? packs.e1939.countries.length : 0,
    realms1947: packs.e1947 ? packs.e1947.countries.length : 0,
    profile: function () { return profile; },
    rankings: function () { var g = game(); return g ? rankings(g).slice(0, 5).map(function (r) { return r.c.name; }) : []; },
    victory: function () { var g = game(); return g ? victoryPaths(g).map(function (v) { return v.id + ":" + Math.round(v.pct); }) : []; },
    openPanel: openPanel
  };
})();
