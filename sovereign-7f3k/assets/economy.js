// SOVEREIGN v21 Economy Edition — production buildings, population needs,
// dynamic trade and city governance, layered on Daniyal's v20 cartography.
// State lives in g.v21 inside the normal campaign save (migration-safe:
// v20 saves simply gain the field on first tick). Pure engine functions are
// exported for Node tests; the panel is plain DOM, no overlay canvases.
window.SVEconomy = (() => {
  const B = (id, name, good, out, cost, days, upkeep, workers) =>
    ({ id, name, good, out, cost, days, upkeep, workers });
  // Era catalogues. Goods are era-true; costs are in treasury units
  // (empire: 1 = 1,000 coin; modern: 1 = $1B), scaled by realm size at buy time.
  const CATALOG = {
    e1206: [B('pasture','Horse Pastures','horses',14,1.2,20,.01,400),B('felt','Felt Workshops','cloth',10,1,18,.01,300),
      B('tribute','Tribute Camps','silver',9,1.4,24,.012,250),B('siege','Siege Workshops','iron',8,1.8,30,.02,500),
      B('tradepost','Steppe Trade Posts','spice',7,1.5,22,.012,200),B('herds','Sheep Herds','meat',16,1,16,.008,350),
      B('grain','River Grain Lands','grain',20,1.1,20,.01,600)],
    e1299: [B('grain','Grain Fields','grain',22,1,18,.008,500),B('timber','Timber Camps','timber',14,1,16,.008,350),
      B('ironmine','Iron Mine','iron',9,1.6,28,.015,450),B('pasture','Horse Pastures','horses',12,1.2,20,.01,300),
      B('bazaar','Bazaar','cloth',10,1.3,22,.01,250),B('caravan','Caravanserai','spice',8,1.6,30,.012,200),
      B('smith','Blacksmiths','iron',7,1.4,24,.014,300),B('herds','Sheep Herds','meat',15,1,16,.008,350)],
    e1453: [B('grain','Grain Estates','grain',30,1.6,24,.015,900),B('foundry','Imperial Foundries','iron',14,2.6,40,.03,800),
      B('cannon','Cannon Foundry','gunpowder',12,3.2,50,.04,700),B('shipyard','Imperial Shipyards','timber',16,2.8,45,.03,900),
      B('silk','Silk Workshops','silk',11,2.2,32,.02,600),B('spicewh','Spice Warehouses','spice',10,2,30,.018,400),
      B('barracks','Janissary Barracks','horses',10,2.4,36,.03,500),B('aqueduct','Aqueducts','water',40,2.6,48,.02,700),
      B('bazaar','Grand Bazaar','cloth',14,2,28,.016,500)],
    e1481: [B('grain','Grain Estates','grain',30,1.6,24,.015,900),B('shipyard','Imperial Shipyards','timber',16,2.8,45,.03,900),
      B('silk','Silk Workshops','silk',12,2.2,32,.02,600),B('madrasa','Madrasas','cloth',8,1.8,30,.014,300),
      B('caravan','Caravanserais','spice',10,1.8,30,.014,300),B('customs','Customs Houses','silver',11,2,28,.012,350),
      B('foundry','Foundries','iron',13,2.4,38,.028,750),B('aqueduct','Aqueducts','water',40,2.6,48,.02,700)],
    e1512: [B('grain','Grain Estates','grain',30,1.6,24,.015,900),B('dock','Dockyards','timber',16,2.8,45,.03,900),
      B('powder','Gunpowder Mills','gunpowder',13,2.8,42,.035,650),B('mint','Imperial Mints','silver',12,2.4,34,.016,400),
      B('granary','Imperial Granaries','grain',18,1.8,28,.012,500),B('silk','Silk Workshops','silk',11,2.2,32,.02,600),
      B('foundry','Foundries','iron',13,2.4,38,.028,750)],
    e1520: [B('grain','Grain Estates','grain',32,1.7,24,.016,950),B('dock','Imperial Dockyards','timber',17,3,46,.032,950),
      B('powder','Gunpowder Mills','gunpowder',14,3,44,.038,700),B('coffee','Coffee Houses','spice',10,1.6,24,.012,350),
      B('aqueduct','Aqueducts','water',44,2.8,50,.022,750),B('madrasa','Madrasas','cloth',9,1.9,32,.015,320),
      B('silk','Silk Workshops','silk',12,2.3,33,.021,620),B('foundry','Cannon Foundries','iron',14,2.7,42,.032,800)],
    e1526: [B('garden','Charbagh Gardens','fruit',16,1.4,26,.012,500),B('horse','Horse Breeding','horses',14,1.6,26,.014,450),
      B('matchlock','Matchlock Workshops','gunpowder',10,2.2,36,.028,550),B('bazaar','Bazaars','cloth',12,1.5,24,.012,400),
      B('grain','Grain Lands','grain',28,1.5,22,.014,850),B('mint','Mints','silver',10,2,30,.014,350)],
    e1566: [B('grain','Grain Estates','grain',32,1.7,24,.016,950),B('dock','Imperial Dockyards','timber',17,3,46,.032,950),
      B('silk','Silk Workshops','silk',12,2.3,33,.021,620),B('spice','Spice Depots','spice',11,2.1,30,.018,420),
      B('works','Imperial Works','stone',15,2.6,44,.026,800),B('powder','Gunpowder Mills','gunpowder',14,3,44,.038,700),
      B('aqueduct','Aqueducts','water',44,2.8,50,.022,750)],
    e1683: [B('grain','Grain Estates','grain',32,1.8,24,.017,950),B('artillery','Artillery Foundries','iron',15,3,46,.04,850),
      B('coffee','Coffee Trade Houses','spice',12,1.8,26,.014,400),B('shipyard','Shipyards','timber',16,3,46,.032,900),
      B('textile','Textile Mills','cloth',15,2.2,34,.02,700),B('powder','Gunpowder Mills','gunpowder',14,3,44,.038,700),
      B('customs','Customs Houses','silver',12,2.1,30,.013,380)],
    e1800: [B('factory','Factories','equipment',16,3,50,.04,1500),B('coal','Coal Mines','coal',20,2.4,40,.03,1200),
      B('steam','Steam Mills','cloth',16,2.8,44,.035,1100),B('port','Ports','spice',12,2.6,42,.025,800),
      B('bank','Banks','silver',12,2.4,36,.015,400),B('grain','Grain Farms','grain',36,1.8,26,.018,1200),
      B('ironworks','Ironworks','iron',15,3,48,.04,1300)],
    e1914: [B('steel','Steel Mills','iron',22,4,60,.06,2500),B('coal','Coal Mines','coal',28,3,46,.04,2000),
      B('oil','Oil Fields','oil',18,4.5,55,.05,1500),B('rail','Railways','equipment',14,4,58,.045,1800),
      B('arms','Arms Factories','gunpowder',16,4.2,56,.06,2200),B('power','Power Plants','electricity',30,4,54,.05,1200),
      B('grain','Grain Farms','grain',42,2.2,30,.022,1600)],
    e1939: [B('panzer','Panzer Plants','equipment',20,5,64,.08,3000),B('aircraft','Aircraft Factories','equipment',16,5.5,68,.085,3200),
      B('oil','Oil Refineries','oil',24,5,60,.06,2000),B('radar','Radar Stations','electricity',18,3.5,48,.04,900),
      B('steel','Steel Mills','iron',26,4.5,62,.07,2800),B('coal','Coal Mines','coal',32,3.4,50,.045,2300),
      B('grain','Grain Farms','grain',46,2.5,32,.025,1800)],
    e1947: [B('textile','Textile Mills','cloth',20,3,50,.04,2200),B('dam','Dams','electricity',34,5,72,.04,1800),
      B('port','Ports','spice',14,3,48,.03,1100),B('steel','Steel Mills','iron',20,4.2,60,.06,2600),
      B('fert','Fertilizer Plants','grain',26,3.2,46,.035,1400),B('grain','Grain Farms','grain',44,2.4,32,.024,1700),
      B('oil','Oil Fields','oil',16,4.2,56,.05,1400)],
    modern: [B('coal','Coal Mines','coal',26,3.5,50,.05,2500),B('oil','Oil Derricks','oil',24,5,58,.06,1800),
      B('wind','Windmills','electricity',28,4,52,.03,900),B('solar','Solar Farms','electricity',30,4.5,54,.028,800),
      B('factory','Factories','equipment',22,4.5,60,.07,3200),B('port','Ports','spice',16,3.5,52,.035,1400),
      B('arms','Arms Industry','gunpowder',16,5,62,.075,2600),B('tech','Tech Parks','silver',18,5.5,66,.05,2000),
      B('grain','Grain Farms','grain',52,2.8,34,.028,2000),B('water','Water Plants','water',60,3.2,46,.035,1200)],
  };
  // Daily consumption per million population, era goods.
  const NEEDS = {
    empire: { grain: 6, meat: 1.6, cloth: 1.1, water: 3.2, timber: .7 },
    industrial: { grain: 5.2, meat: 1.8, cloth: 1.5, coal: 1.4, iron: .8 },
    modern: { grain: 4.6, meat: 2, cloth: 1.6, electricity: 2.6, oil: 1.7, water: 4 },
  };
  const BASE_PRICE = { grain: .004, meat: .009, cloth: .011, water: .002, timber: .006, iron: .012,
    horses: .014, silk: .03, spice: .028, silver: .02, gunpowder: .016, stone: .005, fruit: .008,
    coal: .008, oil: .018, electricity: .01, equipment: .02 };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eraKey = pack => CATALOG[pack.id] ? pack.id : (pack.mode === 'modern' ? 'modern' : 'e1453');
  const needsOf = pack => pack.mode === 'modern' ? NEEDS.modern
    : (pack.startYear >= 1800 ? NEEDS.industrial : NEEDS.empire);
  const scaleOf = g => clamp(Math.sqrt(Math.max(.1, g.population || 1) / 10), .35, 5);

  function ensure(g) {
    if (!g.v21) g.v21 = { buildings: {}, queue: [], stock: {}, contracts: [], cities: {},
      ledger: [], month: null, inflation: 1, recruitFactor: 1, lastReport: null };
    const v = g.v21;
    v.buildings = v.buildings || {}; v.queue = v.queue || []; v.stock = v.stock || {};
    v.contracts = v.contracts || []; v.cities = v.cities || {}; v.ledger = v.ledger || [];
    if (!v.month) v.month = { produced: {}, consumed: {}, exported: 0, imported: 0, treasuryStart: g.treasury, days: 0 };
    return v;
  }
  function price(g, pack, good) {
    const v = ensure(g), need = (needsOf(pack)[good] || 0) * Math.max(.1, g.population || 1);
    const stock = v.stock[good] || 0;
    const scarcity = need > 0 ? clamp(need * 20 / Math.max(1, stock + need), .55, 2.4) : 1;
    const war = (g.wars && g.wars.length) ? 1.25 : 1;
    const embargo = Object.values(g.treaties || {}).some(t => t.includes && t.includes('sanction')) ? 1.35 : 1;
    return (BASE_PRICE[good] || .01) * scarcity * war * embargo * (v.inflation || 1) * scaleOf(g);
  }
  function production(g, pack) {
    const v = ensure(g), out = {}, s = scaleOf(g);
    for (const def of CATALOG[eraKey(pack)]) {
      const lvl = v.buildings[def.id] || 0;
      if (lvl) out[def.good] = (out[def.good] || 0) + def.out * lvl * s;
    }
    return out;
  }
  function consumption(g, pack) {
    const out = {}, pop = Math.max(.05, g.population || 1);
    for (const [good, rate] of Object.entries(needsOf(pack))) out[good] = rate * pop;
    return out;
  }
  const GOVERNORS = {
    empire: ['Sancak Beyi','Subaşı','Kadı','Defterdar','Voyvoda','Emir','Wali','Hakim'],
    modern: ['Governor','Mayor','Commissioner','Prefect','Administrator'],
  };
  function cities(g, pack, me) {
    const v = ensure(g), titles = GOVERNORS[pack.mode === 'modern' ? 'modern' : 'empire'];
    const held = (me.regions || []).filter(r => (g.owners || {})[r.id] === me.id);
    return held.slice(0, 12).map((r, i) => {
      if (!v.cities[r.id]) v.cities[r.id] = { loyalty: 58 + (i * 7) % 25, prosperity: 45 + (i * 11) % 35,
        infra: 1 + i % 3, governor: titles[i % titles.length] };
      return { id: r.id, name: r.name || r.id, pop: r.pop || 0, ...v.cities[r.id] };
    });
  }
  function tick(g, pack, me) {
    try {
      const v = ensure(g), s = scaleOf(g);
      // Construction progress
      for (const q of [...v.queue]) {
        q.daysLeft -= 1;
        if (q.daysLeft <= 0) {
          v.buildings[q.id] = (v.buildings[q.id] || 0) + 1;
          v.queue = v.queue.filter(x => x !== q);
          const def = CATALOG[eraKey(pack)].find(d => d.id === q.id);
          if (def && g.news) g.news.unshift(`${def.name} completed (level ${v.buildings[q.id]})`);
        }
      }
      // Production into stock (+ mirror into legacy resources where present)
      const prod = production(g, pack), cons = consumption(g, pack);
      let upkeep = 0;
      for (const def of CATALOG[eraKey(pack)]) upkeep += (v.buildings[def.id] || 0) * def.upkeep * s;
      for (const [good, amt] of Object.entries(prod)) {
        v.stock[good] = (v.stock[good] || 0) + amt;
        if (g.resources && g.resources[good] !== undefined) g.resources[good] += amt;
        v.month.produced[good] = (v.month.produced[good] || 0) + amt;
      }
      // Population needs
      let deficitRatio = 0, goods = 0;
      for (const [good, amt] of Object.entries(cons)) {
        const have = v.stock[good] || 0, used = Math.min(have, amt);
        v.stock[good] = have - used;
        v.month.consumed[good] = (v.month.consumed[good] || 0) + used;
        if (amt > 0) { deficitRatio += (amt - used) / amt; goods++; }
      }
      deficitRatio = goods ? deficitRatio / goods : 0;
      v.recruitFactor = clamp(1 - deficitRatio * .8, .2, 1.15);
      if (deficitRatio > .05) {
        g.approval = clamp((g.approval ?? 55) - deficitRatio * .35, 0, 100);
        g.population = Math.max(.01, (g.population || 1) * (1 - deficitRatio * .0006));
      } else {
        g.approval = clamp((g.approval ?? 55) + .04, 0, 100);
        g.population = (g.population || 1) * 1.00008;
      }
      v.inflation = clamp((v.inflation || 1) * (1 + deficitRatio * .002 - .0004), .8, 2.2);
      g.treasury -= upkeep;
      // Trade contracts delivery
      for (const c of [...v.contracts]) {
        c.daysLeft -= 1;
        if (c.daysLeft > 0) continue;
        v.contracts = v.contracts.filter(x => x !== c);
        if (c.kind === 'export') { g.treasury += c.value; v.month.exported += c.value; }
        else { v.stock[c.good] = (v.stock[c.good] || 0) + c.qty; v.month.imported += c.value; }
        if (g.news) g.news.unshift(`${c.kind === 'export' ? 'Export' : 'Import'} of ${c.qty} ${c.good} delivered`);
      }
      // Cities drift with economy
      for (const city of cities(g, pack, me)) {
        const c = v.cities[city.id];
        c.prosperity = clamp(c.prosperity + (deficitRatio > .1 ? -.15 : .08) + c.infra * .01, 0, 100);
        c.loyalty = clamp(c.loyalty + (c.prosperity > 55 ? .05 : -.06) - deficitRatio * .2, 0, 100);
      }
      // Monthly ledger
      v.month.days += 1;
      if (v.month.days >= 30) {
        v.ledger = [...v.ledger, { day: g.day, produced: v.month.produced, consumed: v.month.consumed,
          exported: +v.month.exported.toFixed(2), imported: +v.month.imported.toFixed(2),
          treasuryChange: +(g.treasury - v.month.treasuryStart).toFixed(2),
          deficit: +(deficitRatio * 100).toFixed(1), inflation: +v.inflation.toFixed(3) }].slice(-24);
        v.month = { produced: {}, consumed: {}, exported: 0, imported: 0, treasuryStart: g.treasury, days: 0 };
      }
      v.lastReport = { prod, cons, deficitRatio, upkeep };
      if (typeof window !== 'undefined') window.__SV_GAME__ = g;
    } catch (e) { /* economy must never break the campaign tick */ }
  }
  function buy(g, pack, id) {
    const v = ensure(g), def = CATALOG[eraKey(pack)].find(d => d.id === id);
    if (!def) return { ok: false, why: 'Unknown building' };
    const lvl = v.buildings[id] || 0, cost = def.cost * scaleOf(g) * (1 + lvl * .6);
    if (g.treasury < cost) return { ok: false, why: 'Treasury too low', cost };
    g.treasury -= cost;
    v.queue.push({ id, daysLeft: def.days, total: def.days });
    return { ok: true, cost, days: def.days };
  }
  function trade(g, pack, good, kind, qty = 100) {
    const v = ensure(g), p = price(g, pack, good), value = +(p * qty).toFixed(2);
    const embargoed = Object.values(g.treaties || {}).some(t => t.includes && t.includes('sanction'));
    if (kind === 'export') {
      if ((v.stock[good] || 0) < qty) return { ok: false, why: 'Not enough stock' };
      v.stock[good] -= qty;
    } else if (g.treasury < value) return { ok: false, why: 'Treasury too low' };
    else g.treasury -= value;
    const days = embargoed ? 21 : 10;
    v.contracts.push({ good, kind, qty, value, daysLeft: days, total: days });
    return { ok: true, value, days, embargoed };
  }
  function investCity(g, pack, regionId) {
    const v = ensure(g), c = v.cities[regionId];
    if (!c) return { ok: false, why: 'Unknown city' };
    const cost = 1.2 * scaleOf(g) * c.infra;
    if (g.treasury < cost) return { ok: false, why: 'Treasury too low', cost };
    g.treasury -= cost; c.infra += 1;
    c.prosperity = clamp(c.prosperity + 6, 0, 100); c.loyalty = clamp(c.loyalty + 4, 0, 100);
    return { ok: true, cost };
  }

  // ---- Panel UI (plain DOM, front panel, no canvas overlays) ----
  function mount() {
    if (typeof document === 'undefined' || !document.body || !document.body.append || document.getElementById('sv21-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'sv21-btn'; btn.textContent = '⚖ Economy'; btn.style.display='none';
    btn.style.cssText = 'display:none;position:fixed;right:10px;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:60;background:#06332e;color:#ebcc8c;' +
      'border:2px solid #c9a227;border-radius:12px;padding:10px 14px;font:700 14px Georgia,serif;cursor:pointer';
    const panel = document.createElement('div');
    panel.id = 'sv21-panel';
    panel.style.cssText = 'position:fixed;inset:4% 3%;z-index:9999;display:none;overflow:auto;background:#f3e5c3;' +
      'color:#2a1d08;border:3px solid #c9a227;border-radius:16px;padding:16px;font:15px Georgia,serif;box-shadow:0 12px 40px rgba(0,0,0,.5)';
    document.body.append(btn, panel);
    let tab = 'buildings';
    const game = () => window.__SV_GAME__;
    function render() {
      const g = game();
      if (!g || !window.C3) { panel.innerHTML = '<h2>Economy v21</h2><p>Start or continue a campaign first, then open Economy.</p>' +
        '<button onclick="document.getElementById(\'sv21-panel\').style.display=\'none\'">Close</button>'; return; }
      const pack = window.C3[g.packId], me = pack.countries.find(c => c.id === g.countryId);
      const v = ensure(g), s = scaleOf(g), prod = production(g, pack), cons = consumption(g, pack);
      const money = x => pack.mode === 'empire' ? Math.round(x * 1000).toLocaleString() : '$' + x.toFixed(1) + 'B';
      let h = `<h2 style="margin:0">⚖ Economy — ${me.name}</h2><p>Treasury ${money(g.treasury)} · Day ${g.day} · ` +
        `Inflation ×${(v.inflation || 1).toFixed(2)} · Recruitment ×${(v.recruitFactor || 1).toFixed(2)}</p>`;
      h += ['buildings','needs','trade','cities','ledger'].map(t =>
        `<button data-tab="${t}" style="margin:2px;padding:8px 12px;border-radius:8px;${tab === t ? 'background:#06332e;color:#ebcc8c' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('');
      h += '<button id="sv21-close" style="float:right;padding:8px 12px">✕ Close</button><hr>';
      if (tab === 'buildings') {
        for (const q of v.queue) { const d = CATALOG[eraKey(pack)].find(x => x.id === q.id);
          h += `<p>🏗 ${d ? d.name : q.id}: ${q.daysLeft} days left <progress value="${q.total - q.daysLeft}" max="${q.total}"></progress></p>`; }
        for (const d of CATALOG[eraKey(pack)]) {
          const lvl = v.buildings[d.id] || 0, cost = d.cost * s * (1 + lvl * .6);
          h += `<div style="display:flex;justify-content:space-between;gap:8px;padding:8px;border-bottom:1px solid #c9a227">
            <span><b>${d.name}</b> Lv${lvl}<br>+${(d.out * s).toFixed(0)} ${d.good}/day · upkeep ${money(d.upkeep * s)}/day · ${d.workers} workers · ${d.days} days</span>
            <button data-buy="${d.id}" style="padding:10px">${lvl ? 'Upgrade' : 'Build'}<br>${money(cost)}</button></div>`;
        }
      } else if (tab === 'needs') {
        h += '<table width="100%"><tr><th align="left">Good</th><th>Produced/day</th><th>Needed/day</th><th>Stock</th><th>Balance</th></tr>';
        for (const good of new Set([...Object.keys(cons), ...Object.keys(prod)])) {
          const p = prod[good] || 0, c = cons[good] || 0, bal = p - c;
          h += `<tr><td>${good}</td><td align="center">${p.toFixed(1)}</td><td align="center">${c.toFixed(1)}</td>` +
            `<td align="center">${(v.stock[good] || 0).toFixed(0)}</td><td align="center" style="color:${bal >= 0 ? 'green' : 'red'}">${bal >= 0 ? '+' : ''}${bal.toFixed(1)}</td></tr>`;
        }
        h += '</table><p>Deficits lower approval, shrink population and cut recruitment. Surplus grows all three.</p>';
      } else if (tab === 'trade') {
        for (const c of v.contracts) h += `<p>🚢 ${c.kind} ${c.qty} ${c.good} — arrives in ${c.daysLeft} days (${money(c.value)})</p>`;
        for (const good of Object.keys(BASE_PRICE)) {
          h += `<div style="display:flex;justify-content:space-between;padding:6px;border-bottom:1px solid #c9a227">
            <span><b>${good}</b> stock ${(v.stock[good] || 0).toFixed(0)} · price ${money(price(g, pack, good) * 100)}/100</span>
            <span><button data-export="${good}">Export 100</button> <button data-import="${good}">Import 100</button></span></div>`;
        }
        h += '<p>Prices move with scarcity, war and embargo. Delivery takes 10 days, 21 under sanction.</p>';
      } else if (tab === 'cities') {
        for (const c of cities(g, pack, me))
          h += `<div style="display:flex;justify-content:space-between;padding:8px;border-bottom:1px solid #c9a227">
            <span><b>${c.name}</b> — ${c.governor}<br>Loyalty ${c.loyalty.toFixed(0)} · Prosperity ${c.prosperity.toFixed(0)} · Infrastructure Lv${c.infra}</span>
            <button data-invest="${c.id}">Invest</button></div>`;
      } else {
        if (!v.ledger.length) h += '<p>First monthly ledger after 30 days of play.</p>';
        for (const L of [...v.ledger].reverse())
          h += `<p><b>Day ${L.day}</b> · Treasury ${L.treasuryChange >= 0 ? '+' : ''}${money(L.treasuryChange)} · ` +
            `Exports ${money(L.exported)} · Imports ${money(L.imported)} · Deficit ${L.deficit}% · Inflation ×${L.inflation}</p>`;
      }
      panel.innerHTML = h;
      panel.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
      const close = panel.querySelector('#sv21-close'); if (close) close.onclick = () => panel.style.display = 'none';
      panel.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const r = buy(g, pack, b.dataset.buy); if (!r.ok) alert(r.why); render(); });
      panel.querySelectorAll('[data-export]').forEach(b => b.onclick = () => { const r = trade(g, pack, b.dataset.export, 'export'); if (!r.ok) alert(r.why); render(); });
      panel.querySelectorAll('[data-import]').forEach(b => b.onclick = () => { const r = trade(g, pack, b.dataset.import, 'import'); if (!r.ok) alert(r.why); render(); });
      panel.querySelectorAll('[data-invest]').forEach(b => b.onclick = () => { const r = investCity(g, pack, b.dataset.invest); if (!r.ok) alert(r.why); render(); });
    }
    setInterval(()=>{btn.style.display=window.__SV_GAME__?'block':'none';if(!window.__SV_GAME__)panel.style.display='none';},400);
    btn.onclick = () => { panel.style.display = panel.style.display === 'none' ? 'block' : 'none'; render(); };
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    else mount();
  }
  return { CATALOG, NEEDS, ensure, tick, buy, trade, investCity, production, consumption, price, cities, eraKey, scaleOf };
})();
