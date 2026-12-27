// SOVEREIGN v22 Graphics Edition — Daniyal's 10 prompts adapted honestly to
// our 2D canvas flat top-view bright-daylight map (no night/tilt/360 law).
// LEVEL 0 = v21 exactly (all hooks no-op). Default LEVEL 5 (phone balanced).
// 1 level switch+seed+grade pipeline  2 seeded instanced detail
// 3 textured materials/grain          4 directional light+shadow relief
// 5 contact shadows / AO              6 water reflection shimmer
// 7 emissive daylight glow (no night) 8 mist depth
// 9 weather + subtle motion           10 ACES-ish grade+vignette+grain, FPS
window.SVGraphics = (() => {
  const KEY = 'sovereign-graphics-level';
  let level = 5;
  try { const v = localStorage.getItem(KEY); if (v !== null) level = Math.max(0, Math.min(9, +v || 0)); } catch (e) {}
  let frames = 0, fps = 0, lastFpsT = 0;
  const NAMES = ['v21 exact','Seed+pipeline','Instanced detail','Materials','Light+shadow','Contact AO','Water shimmer','Daylight glow','Mist depth','Weather+motion+grade'];
  // seeded RNG (prompt 1: same seed -> same world detail)
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const cellSeed = (cx, cy, k) => (cx * 374761393 + cy * 668265263 + k * 1442695041) >>> 0;
  // rough biome by lat/lon (detail placement only, never labels)
  function biome(lon, lat) {
    const a = Math.abs(lat);
    if (a > 62) return 'snow';
    if (lat > 12 && lat < 33 && lon > -18 && lon < 60) return 'desert';
    if (lat > -32 && lat < -16 && lon > 112 && lon < 142) return 'desert';
    if (a < 14) return 'jungle';
    if (a > 44) return 'pine';
    return 'field';
  }
  // Static layer: drawn into cartography's own back canvas (single system).
  function decorate(g, X, Y, z, W, H, cam, year) {
    if (level < 2 || z < 3) return;
    const step = z >= 14 ? 1.1 : z >= 8 ? 2.2 : 4.5; // degrees per detail cell
    const max = level >= 7 ? 900 : level >= 5 ? 550 : 320; // instance budget (perf)
    let drawn = 0;
    const lon0 = Math.floor((cam.lon - W / 2 / z) / step), lon1 = Math.ceil((cam.lon + W / 2 / z) / step);
    const lat0 = Math.floor((cam.lat - H / 2 / z) / step), lat1 = Math.ceil((cam.lat + H / 2 / z) / step);
    g.save();
    for (let cx = lon0; cx <= lon1 && drawn < max; cx++) for (let cy = lat0; cy <= lat1 && drawn < max; cy++) {
      const r = rng(cellSeed(cx, cy, 7));
      const n = 2 + Math.floor(r() * (level >= 5 ? 5 : 3));
      for (let i = 0; i < n && drawn < max; i++) {
        const lon = (cx + r()) * step, lat = (cy + r()) * step;
        if (lat < -58 || lat > 78) continue;
        if (year < 1492 && (lon < -28 || (lon > 110 && lat < -8))) continue; // terra incognita stays veiled
        const x = X(lon), y = Y(lat), s = Math.max(1.6, Math.min(7, z * .32)) * (.7 + r() * .6);
        const b = biome(lon, lat);
        // LEVEL4 directional light: offset shadow SE; LEVEL5 contact AO ellipse
        if (level >= 5) { g.globalAlpha = .16; g.fillStyle = '#1c2b1e'; g.beginPath(); g.ellipse(x + s * .35, y + s * .55, s * .9, s * .32, 0, 0, 7); g.fill(); }
        else if (level >= 4) { g.globalAlpha = .13; g.fillStyle = '#1c2b1e'; g.beginPath(); g.ellipse(x + s * .5, y + s * .5, s * .8, s * .3, 0, 0, 7); g.fill(); }
        g.globalAlpha = .5;
        if (b === 'desert') { // dune arc
          g.strokeStyle = level >= 3 ? '#c9a45c' : '#bfa05e'; g.lineWidth = Math.max(1, s * .28);
          g.beginPath(); g.arc(x, y + s * .4, s * 1.15, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
          if (level >= 3) { g.globalAlpha = .28; g.strokeStyle = '#fff0c0'; g.beginPath(); g.arc(x - s * .2, y + s * .28, s * 1.05, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
        } else if (b === 'snow') {
          g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * .8, y + s * .6); g.lineTo(x - s * .8, y + s * .6); g.closePath(); g.fill();
        } else if (b === 'field') { // field patch
          g.fillStyle = r() > .5 ? '#8fae56' : '#c2b06a'; g.globalAlpha = .3;
          g.fillRect(x - s, y - s * .55, s * 2, s * 1.1);
          if (level >= 3) { g.globalAlpha = .22; g.strokeStyle = '#6d7f3a'; g.lineWidth = 1; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x - s, y + k * s * .35); g.lineTo(x + s, y + k * s * .35); g.stroke(); } }
        } else { // forest tree: pine triangle / jungle blob, lit side NW (LEVEL4)
          g.fillStyle = b === 'pine' ? '#2f5d3a' : '#2e6b34';
          g.beginPath(); g.moveTo(x, y - s * 1.25); g.lineTo(x + s * .72, y + s * .55); g.lineTo(x - s * .72, y + s * .55); g.closePath(); g.fill();
          if (level >= 3) { g.globalAlpha = .35; g.fillStyle = '#7fae5a'; g.beginPath(); g.moveTo(x, y - s * 1.25); g.lineTo(x, y + s * .55); g.lineTo(x - s * .72, y + s * .55); g.closePath(); g.fill(); }
        }
        drawn++;
      }
    }
    // LEVEL3 material grain: seeded speckle, cheap
    if (level >= 3) {
      const r = rng(1234567); g.globalAlpha = .05; g.fillStyle = '#3a2f18';
      const n = Math.min(700, W * H / 2600);
      for (let i = 0; i < n; i++) g.fillRect(r() * W, r() * H, 1.6, 1.6);
    }
    g.restore(); g.globalAlpha = 1;
    return drawn;
  }
  // Dynamic overlay: same canvas/transform, after arcs. Daylight only.
  function overlay(d, W, H, z, now, state, year) {
    frames++; const t = now || performance.now();
    if (!lastFpsT) lastFpsT = t;
    if (t - lastFpsT >= 1000) { fps = Math.round(frames * 1000 / (t - lastFpsT)); frames = 0; lastFpsT = t; }
    if (level < 6) return;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    d.save();
    if (level >= 6 && !calm) { // water shimmer: seeded glints drifting slowly
      const r = rng(987654); d.globalAlpha = .16; d.strokeStyle = '#eaf7ff'; d.lineWidth = 1.4;
      for (let i = 0; i < 46; i++) {
        const x = (r() * W + (t / 90) * (0.4 + r())) % W, y = r() * H, len = 7 + r() * 16;
        d.beginPath(); d.moveTo(x, y); d.lineTo(x + len, y); d.stroke();
      }
    }
    if (level >= 7) { // emissive daylight glow: warm sun wash top, capital-gold vignette tint (no night)
      const gr = d.createRadialGradient(W / 2, H * .32, 10, W / 2, H * .5, Math.max(W, H) * .75);
      gr.addColorStop(0, 'rgba(255,214,120,.13)'); gr.addColorStop(1, 'rgba(255,214,120,0)');
      d.globalAlpha = 1; d.fillStyle = gr; d.fillRect(0, 0, W, H);
    }
    if (level >= 8 && z < 9) { // mist depth at far zoom: soft bright haze bands
      d.globalAlpha = .1; d.fillStyle = '#f4f8f2';
      for (let i = 0; i < 4; i++) { const y = H * (.16 + i * .22) + Math.sin(t / 5200 + i * 2) * 6; d.beginPath(); d.ellipse(W / 2, y, W * .62, H * .075, 0, 0, 7); d.fill(); }
    }
    if (level >= 9 && !calm) { // weather: seasonal rain/snow/dust by month, bright-safe
      const month = Math.floor(((state?.elapsed || 0) % 365) / 30.4);
      const winter = month === 11 || month <= 1, monsoon = month >= 5 && month <= 8;
      const r = rng(424242); d.lineWidth = 1.2;
      if (winter) { d.globalAlpha = .5; d.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { const x = (r() * W + t / 60 * r()) % W, y = (r() * H + t / 26 * (.4 + r())) % H; d.beginPath(); d.arc(x, y, 1.5, 0, 7); d.fill(); } }
      else if (monsoon) { d.globalAlpha = .28; d.strokeStyle = '#bcd9ea'; for (let i = 0; i < 80; i++) { const x = (r() * W + t / 9) % W, y = (r() * H + t / 4.5) % H; d.beginPath(); d.moveTo(x, y); d.lineTo(x - 3, y + 11); d.stroke(); } }
      else { d.globalAlpha = .12; d.fillStyle = '#e8d9a8'; for (let i = 0; i < 50; i++) { const x = (r() * W + t / 34 * r()) % W, y = r() * H; d.beginPath(); d.arc(x, y, 2, 0, 7); d.fill(); } }
      // ACES-ish grade + vignette + grain (LEVEL9/10 prompt)
      d.globalAlpha = 1;
      const vg = d.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .42, W / 2, H / 2, Math.max(W, H) * .78);
      vg.addColorStop(0, 'rgba(20,30,20,0)'); vg.addColorStop(1, 'rgba(20,30,20,.20)');
      d.fillStyle = vg; d.fillRect(0, 0, W, H);
      const gr2 = rng((t / 90) | 0); d.globalAlpha = .045; d.fillStyle = '#201808';
      for (let i = 0; i < 260; i++) d.fillRect(gr2() * W, gr2() * H, 1.4, 1.4);
    }
    d.restore(); d.globalAlpha = 1;
  }
  function setLevel(v) {
    level = Math.max(0, Math.min(9, v | 0));
    try { localStorage.setItem(KEY, String(level)); } catch (e) {}
    const el = typeof document!=='undefined' && document.getElementById('sv22-level'); if (el) el.textContent = 'Graphics L' + level + ' · ' + NAMES[level] + (fps ? ' · ' + fps + ' fps' : '');
    window.dispatchEvent(new Event('resize')); // wake renderer
    return level;
  }
  function mountUI() {
    if (typeof document === 'undefined' || !document.body || document.getElementById('sv22-btn')) return;
    const btn = document.createElement('button'); btn.id = 'sv22-btn';
    btn.textContent = '✦ Graphics';
    btn.style.cssText = 'display:none;position:fixed;right:10px;top:calc(env(safe-area-inset-top,0px) + 112px);z-index:60;padding:9px 13px;border-radius:999px;background:#06332e;color:#ebcc8c;border:1px solid #c9a227;font:600 13px Georgia,serif;box-shadow:0 4px 14px rgba(0,0,0,.4)';
    const panel = document.createElement('div'); panel.id = 'sv22-panel';
    panel.style.cssText = 'position:fixed;inset:160px 10px auto 10px;max-width:520px;margin:auto;z-index:61;display:none;background:#f7ecd2;color:#21302f;border:2px solid #c9a227;border-radius:16px;padding:16px;font-family:Georgia,serif;box-shadow:0 18px 50px rgba(0,0,0,.5)';
    function render() {
      panel.innerHTML = '<h2 style="margin:0">✦ Graphics LEVEL</h2>' +
        '<p id="sv22-level">Graphics L' + level + ' · ' + NAMES[level] + (fps ? ' · ' + fps + ' fps' : '') + '</p>' +
        '<p style="font-size:13px">L0 = v21 exactly. Higher = seeded detail, materials, light, shadows, water, glow, mist, weather, grade. Daylight flat map always.</p>' +
        Array.from({ length: 10 }, (_, i) => `<button data-lvl="${i}" style="margin:3px;padding:10px 13px;border-radius:9px;${i === level ? 'background:#06332e;color:#ebcc8c' : ''}">L${i}</button>`).join('') +
        '<div style="margin-top:10px"><button id="sv22-close" style="padding:9px 14px">✕ Close</button></div>';
      panel.querySelectorAll('[data-lvl]').forEach(b => b.onclick = () => { setLevel(+b.dataset.lvl); render(); });
      panel.querySelector('#sv22-close').onclick = () => panel.style.display = 'none';
    }
    setInterval(()=>{const inGame=!!window.__SV_GAME__||(!!document.querySelector('canvas')&&/Provinces|More/.test(document.body.innerText||''));btn.style.display=inGame?'block':'none';if(!inGame)panel.style.display='none';},400);
    btn.onclick = () => { panel.style.display = panel.style.display === 'none' ? 'block' : 'none'; render(); };
    document.body.append(btn, panel);
    window.addEventListener('keydown', e => { if (e.key >= '0' && e.key <= '9' && !e.metaKey && !e.ctrlKey) setLevel(+e.key); });
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountUI); else mountUI();
  }
  return { decorate, overlay, setLevel, getLevel: () => level, getFps: () => fps, NAMES, rng, biome, _test: { cellSeed } };
})();
