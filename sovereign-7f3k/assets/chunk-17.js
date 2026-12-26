
// SOVEREIGN v-passc-3 — Pass C layer: loading screen, War Room force
// selection, tactical battle, UN/Divan council, laws, dated inbox.
// Self-contained classic script; persists its own state on-device and
// reads the campaign save (era, treasury, army, relations) for context.
(function () {
  "use strict";
  var STAMP = "v-passc-15";
  var MEDIA = window.__SOVEREIGN_MEDIA__ || {};
  var PC_KEY = "sovereign-passc-v1";
  function loadPC() {
    try { return JSON.parse(localStorage.getItem(PC_KEY) || "{}"); } catch (e) { return {}; }
  }
  function savePC() { try { localStorage.setItem(PC_KEY, JSON.stringify(pc)); } catch (e) {} }
  var pc = loadPC();
  pc.xp = pc.xp || 0; pc.reports = pc.reports || []; pc.council = pc.council || [];
  pc.resolved = pc.resolved || {}; pc.laws = pc.laws || []; pc.mandate = pc.mandate || null;
  pc.embargo = pc.embargo || null; pc.peaceUntil = pc.peaceUntil || 0; pc.volunteers = pc.volunteers || 0;
  pc.balance = pc.balance || 0;

  var _campCache = { raw: null, game: null };
  function campaign() {
    try {
      var b = window.__SOVEREIGN_BRIDGE__;
      if (b && b.get && b.get()) return b.get();
      var raw = localStorage.getItem("sovereign-homescreen-saves-v1") || "{}";
      if (_campCache.raw === raw) return _campCache.game;
      var saves = JSON.parse(raw);
      var best = null;
      Object.keys(saves).forEach(function (k) {
        if (!best || String(saves[k].updatedAt) > String(best.updatedAt)) best = saves[k];
      });
      var game = best && best.state ? JSON.parse(best.state) : null;
      _campCache = { raw: raw, game: game };
      return game;
    } catch (e) {}
    return null;
  }
  function terms() {
    var g = campaign();
    return window.__SV_T ? window.__SV_T(g && g.countryId) : { court: "Divan", advisor: "Grand Vizier", address: "My Sultan", currency: "akçe", rail: "Divan", council: "Divan of Rulers" };
  }
  function era() {
    var g = campaign();
    if (g && g.packId && g.packId !== "modern") return "empire";
    /* no innerText scan: it forces layout on every rail refresh */
    return "modern";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  /* ---- v-passc-2: responsiveness instrumentation + instant press feedback ---- */
  var perfLog = [];
  window.__SOVEREIGN_PERF__ = perfLog;
  document.addEventListener("pointerdown", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!btn) return;
    var t0 = performance.now();
    btn.classList.add("pc-pressed");
    requestAnimationFrame(function () {
      perfLog.push({ label: (btn.textContent || btn.getAttribute("aria-label") || "button").trim().slice(0, 40),
        pressMs: Math.round(performance.now() - t0) });
      if (perfLog.length > 60) perfLog.shift();
    });
    setTimeout(function () { btn.classList.remove("pc-pressed"); }, 170);
  }, { capture: true, passive: true });
  /* v-passc-3: no busy-guard — a tap is never swallowed. */

  /* ---- procedural sound: UI click, drums, cannon, era ambient (toggle) ---- */
  pc.muted = !!pc.muted; pc.ambient = !!pc.ambient;
  var AC = null, ambientNodes = null;
  function audio() {
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
      return AC;
    } catch (e) { return null; }
  }
  function tone(f0, f1, dur, type, gain, delay) {
    var ac = audio(); if (!ac || pc.muted) return;
    var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(28, f1), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain || 0.05, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function noiseBurst(dur, gain, freq) {
    var ac = audio(); if (!ac || pc.muted) return;
    var len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource(); src.buffer = buf;
    var f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = freq || 420;
    var g = ac.createGain(); g.gain.value = gain || 0.16;
    src.connect(f); f.connect(g); g.connect(ac.destination); src.start();
  }
  function sfx(name) {
    if (pc.muted) return;
    if (name === "click") tone(720, 480, 0.08, "triangle", 0.045);
    else if (name === "drum") { tone(96, 52, 0.32, "sine", 0.22); noiseBurst(0.12, 0.05, 900); }
    else if (name === "cannon") { tone(64, 30, 0.7, "sine", 0.3); noiseBurst(0.55, 0.22, 300); }
    else if (name === "fanfare") { [392, 523, 659, 784].forEach(function (f, i) { tone(f, f, 0.34, "triangle", 0.07, i * 0.13); }); }
    else if (name === "defeat") { [330, 262, 196].forEach(function (f, i) { tone(f, f * 0.94, 0.42, "triangle", 0.06, i * 0.17); }); }
  }
  function setAmbient(on) {
    pc.ambient = !!on; savePC();
    if (ambientNodes) {
      ambientNodes.forEach(function (n) { try { n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} });
      ambientNodes = null;
    }
    if (!on || pc.muted) return;
    var ac = audio(); if (!ac) return;
    var empire = era() === "empire";
    var master = ac.createGain(); master.gain.value = 0.028; master.connect(ac.destination);
    var notes = empire ? [98, 147, 196] : [110, 165, 220];
    ambientNodes = [master];
    notes.forEach(function (f, i) {
      var o = ac.createOscillator(); o.type = i ? "triangle" : "sine"; o.frequency.value = f;
      var g = ac.createGain(); g.gain.value = i ? 0.32 : 0.6;
      var lfo = ac.createOscillator(); lfo.frequency.value = 0.07 + i * 0.05;
      var lg = ac.createGain(); lg.gain.value = 0.16;
      lfo.connect(lg); lg.connect(g.gain);
      o.connect(g); g.connect(master); o.start(); lfo.start();
      ambientNodes.push(o, lfo);
    });
  }

  /* ---- v-passc-2 wiring: every outcome writes into the MAIN simulation ---- */
  function bridge() { return window.__SOVEREIGN_BRIDGE__ || null; }
  function liveGame() { return campaign(); }
  function clampN(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function toInternal(display) { return era() === "empire" ? display / 1000 : display / 10000; }
  function moneyLabel(internal) {
    var b = bridge(), g = liveGame();
    if (b && b.money && g && b.packs && b.packs[g.packId]) return b.money(b.packs[g.packId], internal);
    return era() === "empire" ? fmt(internal * 1000) + " " + terms().currency : "$" + fmt(internal * 1000) + "M";
  }
  function levelOf(xp) { return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1; }
  function applyMain(fn) {
    var b = bridge();
    if (b && b.get && b.get()) return b.apply(fn);
    try {
      var saves = JSON.parse(localStorage.getItem("sovereign-homescreen-saves-v1") || "{}");
      var slot = null, best = null;
      Object.keys(saves).forEach(function (k) {
        if (!best || String(saves[k].updatedAt) > String(best.updatedAt)) { best = saves[k]; slot = k; }
      });
      if (!best) return null;
      var g = JSON.parse(best.state), out = fn(g);
      saves[slot] = { state: JSON.stringify(g), updatedAt: new Date().toISOString() };
      localStorage.setItem("sovereign-homescreen-saves-v1", JSON.stringify(saves));
      _campCache = { raw: null, game: null };
      return out;
    } catch (e) { return null; }
  }
  function packCountry(id) {
    var b = bridge(), g = liveGame();
    if (!b || !b.packs || !g || !b.packs[g.packId]) return null;
    return b.packs[g.packId].countries.find(function (c) { return c.id === id; }) || null;
  }
  function regionFor(targetId) {
    var g = liveGame(), c = packCountry(targetId);
    if (!g || !c) return null;
    var owned = c.regions.filter(function (r) { return g.owners && g.owners[r.id] === targetId; });
    return owned[0] || null;
  }
  function nextRegionId(targetId) { var r = regionFor(targetId); return r ? r.id : null; }
  function openDeferred(title, fn) {
    sfx("click");
    var body = panel(title, '<p style="margin:.4rem 0"><b>Mustering…</b></p><div class="pc-skel"></div><div class="pc-skel" style="width:72%"></div>');
    requestAnimationFrame(function () { setTimeout(fn, 0); });
    return body;
  }


  /* ---------------- styles: loading, home fit, slim HUD, Pass C UI ---------------- */
  var css = document.createElement("style");
  css.textContent = [
    "/* v-passc-2: MA3-beating loading, painted map support, slim HUD, War Room */",
    "#pc-loading{position:fixed;inset:0;z-index:220;overflow:hidden;background:#04211e;cursor:pointer;font-family:Georgia,serif}",
    "#pc-loading img.art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 32%;animation:pcZoom 2.4s ease-out both}",
    "#pc-loading img.art.right{clip-path:polygon(56% 0,100% 0,100% 100%,44% 100%);object-position:50% 22%}",
    "#pc-loading .seam{position:absolute;top:0;bottom:0;left:50%;width:3px;transform:translateX(-50%) rotate(4deg) scaleY(1.2);background:linear-gradient(180deg,transparent,#f6dc8a 25%,#f6dc8a 75%,transparent);opacity:.85}",
    "#pc-loading .stage{color:#ffe9a3;font-weight:900;font-size:.82rem;letter-spacing:.14em;text-transform:uppercase;text-shadow:0 1px 8px #000;margin-bottom:.45rem}",
    "@keyframes pcZoom{from{transform:scale(1.09)}to{transform:scale(1.01)}}",
    "#pc-loading .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(2,16,20,.55),rgba(2,16,20,0) 32%,rgba(2,16,20,.18) 55%,rgba(2,16,20,.94))}",
    "#pc-loading .top{position:absolute;left:0;right:0;top:max(4.5%,env(safe-area-inset-top));text-align:center;padding:0 1rem}",
    "#pc-loading .crown{width:62px;height:62px;margin:0 auto;border:2px solid #f6dc8a;border-radius:50%;background:rgba(6,48,42,.88);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 34px rgba(0,0,0,.6),0 0 26px rgba(246,220,138,.35)}",
    "#pc-loading h1{margin:.35rem 0 0;font-family:Cinzel,Georgia,serif;font-size:clamp(2.4rem,9vw,4.2rem);letter-spacing:.14em;line-height:1;background:linear-gradient(180deg,#fff3c4,#f6dc8a 45%,#c9a227 70%,#8a6d14);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 3px 10px rgba(0,0,0,.75))}",
    "#pc-loading .sub{color:#f3e3ba;font-style:italic;font-size:clamp(.95rem,2.6vw,1.25rem);text-shadow:0 2px 12px #000;margin-top:.3rem}",
    "#pc-loading .bottom{position:absolute;left:0;right:0;bottom:0;padding:0 1.2rem calc(1.6rem + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center}",
    "#pc-loading .tip{color:#f7ecd2;font-weight:700;font-size:.92rem;text-align:center;max-width:34rem;text-shadow:0 1px 10px #000;min-height:2.4em}",
    "#pc-loading .barwrap{width:min(84vw,28rem);height:14px;border:1.5px solid rgba(246,220,138,.9);border-radius:999px;background:rgba(0,0,0,.62);overflow:hidden;box-shadow:inset 0 2px 6px rgba(0,0,0,.8),0 4px 18px rgba(0,0,0,.5)}",
    "#pc-loading .bar{height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#8a6d14,#f6dc8a 55%,#fff3c4);transition:width .12s linear}",
    "#pc-loading .pct{margin-top:.5rem;color:#e8f2ec;font-size:11px;font-weight:800;letter-spacing:.24em;text-transform:uppercase;text-shadow:0 1px 8px #000}",
    "#pc-loading .stamp{margin-top:.55rem;background:rgba(4,26,22,.85);border:1px solid #c9a227;color:#f6dc8a;border-radius:999px;padding:.22rem .8rem;font-size:11px;font-weight:900;letter-spacing:.06em}",
    "@media (prefers-reduced-motion:reduce){#pc-loading img.art{animation:none}}",
    /* restyle the in-game React loading screen to match */
    "button[aria-label='Loading — tap to continue'] img{animation:pcZoom 2s ease-out both;object-position:50% 16%!important}",
    ".loading-bar-fill{animation-timing-function:cubic-bezier(.12,.55,.3,1)!important}",
    /* home fits one screen, buttons never cut (portrait + landscape) */
    "main:has(>section[aria-label='Choose mode']){height:100dvh;overflow:hidden}",
    "@media (orientation:landscape) and (max-height:560px){",
    " main:has(>section[aria-label='Choose mode']){padding:.3rem .9rem calc(.3rem + env(safe-area-inset-bottom,0px))!important}",
    " main:has(>section[aria-label='Choose mode']) h1{font-size:1.5rem!important}",
    " main:has(>section[aria-label='Choose mode']) section[aria-label='Choose mode']>button>img{height:clamp(34px,12dvh,62px)!important}",
    " main:has(>section[aria-label='Choose mode']) section[aria-label='Choose mode']>button p{-webkit-line-clamp:1!important}",
    " main:has(>section[aria-label='Choose mode']) section[aria-label='Continue campaigns']>div{padding:.32rem .6rem!important}",
    "}",
    "@media (max-width:640px){main:has(>section[aria-label='Choose mode']) section[aria-label='Choose mode']>button>img{height:clamp(52px,11dvh,96px)!important}}",
    /* slim MA3-style HUD / dock / one rail feel */
    ".hud-bar{padding-bottom:.15rem!important}.news-ticker{font-size:10px!important}",
    ".res-pill{padding:.1rem .5rem .1rem .25rem!important;font-size:12px!important}",
    ".rail-btn{width:2.55rem!important;height:2.55rem!important}",
    ".zoom-rail .rail-btn{width:2.2rem!important;height:2.2rem!important}",
    ".dock-btn{width:3.25rem!important;height:3.25rem!important;border-radius:14px!important;font-size:9.5px!important}",
    ".speed-btn{width:2.35rem!important;height:2.35rem!important}",
    "@media (orientation:landscape) and (max-height:560px){.dock-btn{width:2.9rem!important;height:2.75rem!important}.rail-btn{width:2.3rem!important;height:2.3rem!important}.speed-btn{width:2.05rem!important;height:2.05rem!important}}",
    /* Pass C rail + panels */
    "#pc-rail{pointer-events:none;position:fixed;left:50%;transform:translateX(-50%);top:calc(6.9rem + env(safe-area-inset-top,0px));z-index:45;display:none;flex-direction:row;gap:.32rem;white-space:nowrap;max-width:98vw}@media (orientation:landscape) and (max-height:560px){#pc-rail{top:calc(3.35rem + env(safe-area-inset-top,0px))}}@media (max-width:430px){#pc-rail button{padding:.34rem .52rem!important;font-size:10px!important}}",
    "#pc-rail button{pointer-events:auto;position:relative;display:flex;align-items:center;gap:.35rem;background:linear-gradient(180deg,#177a68,#06302a);border:1.5px solid #c9a227;color:#f6dc8a;border-radius:999px;padding:.42rem .75rem;font:800 11px Georgia,serif;box-shadow:0 6px 18px rgba(0,0,0,.5);cursor:pointer}",
    "#pc-rail button:active{transform:scale(.94)}",
    "#pc-rail .badge{position:absolute;top:-6px;right:-4px;background:#c0392b;color:#fff;border:1.5px solid #f5eedd;border-radius:999px;min-width:18px;height:18px;font-size:10px;display:flex;align-items:center;justify-content:center;padding:0 4px}",
    ".pc-overlay{position:fixed;inset:0;z-index:120;background:rgba(3,18,24,.45);display:flex;align-items:center;justify-content:center;padding:.6rem}",
    ".pc-panel{width:min(96vw,64rem);max-height:calc(100dvh - 1.2rem);display:flex;flex-direction:column;border-radius:22px;overflow:hidden;border:2px solid #b08d4f;background:linear-gradient(165deg,#f8eed4,#ecd9ae 60%,#e2c98f);color:#33270e;box-shadow:0 24px 70px rgba(0,0,0,.65);font-family:Georgia,serif}",
    ".pc-head{background:linear-gradient(180deg,#177a68,#0a4a42 70%,#07332d);color:#f7ecd2;padding:.65rem 1rem;display:flex;align-items:center;justify-content:space-between;gap:.6rem;border-bottom:3px double #c9a227}",
    ".pc-head h2{margin:0;font-size:1.25rem;font-weight:900}",
    ".pc-body{overflow-y:auto;padding:.9rem 1rem 1.1rem;font-size:14.5px;line-height:1.45}",
    ".pc-close{background:linear-gradient(180deg,#f6dc8a,#c9a227);border:1px solid #7c5f0e;color:#2a1e02;border-radius:999px;padding:.35rem .9rem;font-weight:900;cursor:pointer}",
    ".pc-card{background:linear-gradient(165deg,rgba(255,252,242,.85),rgba(246,230,192,.6));border:1.5px solid rgba(176,141,79,.8);border-radius:16px;padding:.75rem .85rem;margin:.55rem 0}",
    ".pc-chips{display:flex;flex-wrap:wrap;gap:.4rem;margin:.5rem 0}",
    ".pc-chip{border:1.5px solid #b08d4f;background:#fff8e6;color:#33270e;border-radius:999px;padding:.3rem .62rem;font-weight:800;font-size:12px;cursor:pointer}",
    ".pc-chip.on{background:linear-gradient(180deg,#f6dc8a,#c9a227);border-color:#7c5f0e}",
    ".pc-slider{display:grid;grid-template-columns:1fr auto;gap:.05rem .8rem;align-items:center;margin:.4rem 0;padding:.5rem .8rem}",
    ".pc-slider input[type=range]{grid-column:1/-1;width:100%;accent-color:#0a6b57;height:24px}",
    ".pc-attack{position:sticky;bottom:0;width:100%;padding:.95rem;z-index:2;border-radius:16px;border:1.5px solid #5e1408;background:linear-gradient(180deg,#c0392b,#7c1d12);color:#fff;font:900 1.05rem Georgia,serif;cursor:pointer;box-shadow:0 10px 26px rgba(124,29,18,.45)}",
    ".pc-attack:disabled{opacity:.45;cursor:not-allowed}",
    ".pc-btn{padding:.6rem 1rem;border-radius:13px;border:1.5px solid #7c5f0e;background:linear-gradient(180deg,#f6dc8a,#c9a227);color:#2a1e02;font-weight:900;cursor:pointer}",
    ".pc-btn.teal{background:linear-gradient(180deg,#177a68,#06302a);color:#f6dc8a;border-color:#c9a227}",
    ".pc-btn:disabled{opacity:.45}",
    ".pc-warn{background:#fbe9e7;border:1.5px solid #c0392b;color:#6e1408;border-radius:14px;padding:.6rem .8rem;font-weight:700;margin:.55rem 0}",
    ".pc-ok{background:#e6f4ea;border:1.5px solid #1e7a46;color:#0d3d22;border-radius:14px;padding:.6rem .8rem;font-weight:700;margin:.55rem 0}",
    ".pc-vs{height:16px;border-radius:999px;overflow:hidden;display:flex;border:1.5px solid #7c5f0e;background:#7c1d12}",
    ".pc-vs>div{background:linear-gradient(90deg,#0a6b57,#17a589);transition:width .5s}",
    ".pc-log{max-height:9rem;overflow-y:auto;font-size:13px;background:rgba(51,39,14,.07);border-radius:12px;padding:.55rem .75rem}",
    ".pc-log p{margin:.22rem 0}",
    ".pc-grid{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}@media(max-width:640px){.pc-grid{grid-template-columns:1fr}}",
    ".pc-advisor{display:flex;gap:.8rem;align-items:flex-start}.pc-advisor img{width:84px;height:112px;object-fit:cover;object-position:top;border-radius:16px;border:2px solid #c9a227}",
    "#pc-battle-canvas{width:min(100%,calc(52dvh * 1.777));aspect-ratio:16/9;height:auto;margin:0 auto;display:block;border-radius:16px;border:2px solid #b08d4f;background:#87bfe8;touch-action:manipulation}",
    ".pc-orders{display:flex;flex-wrap:wrap;gap:.45rem;margin:.6rem 0}",
    ".pc-table{width:100%;border-collapse:collapse;font-size:13.5px}.pc-table td,.pc-table th{padding:.35rem .45rem;border-bottom:1px solid rgba(176,141,79,.5);text-align:left}",
    /* v-passc-2 responsiveness: instant press, no blur over animated map, cheap panels */
    "button{-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .06s ease}",
    "button:active,button.pc-pressed{transform:scale(.97)!important}",
    "button.pc-busy{opacity:.85}",
    ".game-panel,.pc-panel,.hud-bar,.news-ticker,.backdrop-blur,.backdrop-blur-sm{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
    ".game-panel{box-shadow:0 10px 34px rgba(0,0,0,.5)!important;animation-duration:.16s!important}",
    ".game-panel .p-card,.pc-card{}",
    "body.pc-panel-open .ticker-track{animation-play-state:paused!important}",
    ".pc-skel{height:52px;border-radius:14px;margin:.55rem 0;background:linear-gradient(100deg,rgba(176,141,79,.25),rgba(255,250,230,.75),rgba(176,141,79,.25));background-size:200% 100%;animation:pcSkel .8s linear infinite}",
    "@keyframes pcSkel{to{background-position:-200% 0}}",
    "@media (prefers-reduced-motion:reduce){.pc-skel{animation:none}button{transition:none}}"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------------- loading screen (never stuck) ---------------- */
  (function loading() {
    var empire = era() === "empire";
    var art = empire ? (MEDIA["art-02"] || MEDIA["art-01"]) : (MEDIA["art-01"] || MEDIA["art-02"]);
    var art2 = empire ? MEDIA["art-01"] : MEDIA["art-02"];
    var tips = empire
      ? ["Tip: Constantinople's walls fall to great bombards — raise a foundry first.",
         "Tip: in the War Room, set your force with the sliders — then command the battle yourself.",
         "Tip: winter slows sieges. Campaign in spring, like the great captains did.",
         "Tip: the council of sovereigns can bless a war — or forbid one."]
      : ["Tip: trade deals pay you every single day — sign two early.",
         "Tip: in the War Room, set your force with the sliders — then command the battle yourself.",
         "Tip: invade without a UN mandate and relations burn. Win the vote first.",
         "Tip: wars are won region by region. Garrison what you capture, or it revolts."];
    var el = document.createElement("div");
    el.id = "pc-loading"; el.setAttribute("role", "button"); el.setAttribute("aria-label", "Loading — tap to continue");
    el.innerHTML =
      (art ? '<img class="art" alt="" decoding="async" src="' + art + '">' : "") +
      '<div class="shade"></div>' +
      '<div class="top"><div class="crown"><svg width="34" height="34" viewBox="0 0 24 24" fill="#f6dc8a" aria-hidden="true"><path d="M3 18h18l-1.6-9.2-4.9 3.6L12 5l-2.5 7.4-4.9-3.6L3 18zm0 2h18v1.6H3V20z"/></svg></div>' +
      "<h1>SOVEREIGN</h1><div class=\"sub\">" + (empire ? "Sultan of Empires · The Conquest Era" : "President of the World · Sultan of Empires") + "</div></div>" +
      '<div class="bottom"><div class="stage">Raising the banners</div><div class="tip"></div>' +
      '<div class="barwrap" role="progressbar" aria-label="Loading progress" aria-valuemin="0" aria-valuemax="100"><div class="bar"></div></div>' +
      '<div class="pct">Loading your realm · <span>0</span>% · tap to continue</div>' +
      '<div class="stamp">☀ Build ' + STAMP + " · rivers by discharge · snowline seasons · straits · volcanoes · border glow</div></div>";
    document.body.appendChild(el);
    var bar = el.querySelector(".bar"), pctEl = el.querySelector(".pct span"),
        tipEl = el.querySelector(".tip"), wrap = el.querySelector(".barwrap");
    var tip = Math.floor(Math.random() * tips.length);
    tipEl.textContent = tips[tip];
    var started = Date.now(), DURATION = 650, done = false;
    var stages = ["Raising the banners", "Painting the living map", "Summoning the council", "Opening the gates"];
    var stageEl = el.querySelector(".stage");
    var timer = setInterval(function () {
      var t = Math.min(1, (Date.now() - started) / DURATION);
      var eased = 1 - Math.pow(1 - t, 3);
      var pct = Math.round(eased * 100);
      bar.style.width = pct + "%"; pctEl.textContent = pct;
      if (stageEl) stageEl.textContent = stages[Math.min(stages.length - 1, Math.floor(t * stages.length))];
      wrap.setAttribute("aria-valuenow", pct);
      if (t >= 1) finish();
    }, 50);
    var tipTimer = setInterval(function () { tip = (tip + 1) % tips.length; tipEl.textContent = tips[tip]; }, 2600);
    function finish() {
      if (done) return; done = true;
      var reactLoader = document.querySelector("button[aria-label='Loading — tap to continue']");
      if (reactLoader) { try { reactLoader.click(); } catch (e) {} }
      clearInterval(timer); clearInterval(tipTimer);
      bar.style.width = "100%"; pctEl.textContent = "100";
      el.style.pointerEvents = "none";
      el.style.transition = "opacity .18s"; el.style.opacity = "0";
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 60);
    }
    el.addEventListener("pointerdown", finish);
    setTimeout(finish, 900);             // auto-dismiss
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1600); // hard failsafe
  })();

  /* ---------------- shared panel helpers ---------------- */
  var openOverlay = null;
  function closePanel() { if (openOverlay) { openOverlay.remove(); openOverlay = null; } document.body.classList.remove("pc-panel-open"); }
  function panel(title, bodyHtml) {
    closePanel();
    var ov = document.createElement("div");
    ov.className = "pc-overlay";
    ov.innerHTML = '<div class="pc-panel" role="dialog" aria-label="' + esc(title) + '">' +
      '<div class="pc-head"><h2>' + esc(title) + '</h2><button class="pc-close" type="button">✕ Map</button></div>' +
      '<div class="pc-body">' + bodyHtml + "</div></div>";
    ov.querySelector(".pc-close").addEventListener("pointerdown", closePanel);
    ov.querySelector(".pc-close").addEventListener("click", closePanel);
    ov.addEventListener("pointerdown", function (e) { if (e.target === ov) closePanel(); });
    document.body.appendChild(ov);
    document.body.classList.add("pc-panel-open");
    openOverlay = ov;
    return ov.querySelector(".pc-body");
  }
  var NAMES = { ottoman: "Ottoman Empire", byzantium: "Byzantine Empire", hungary: "Kingdom of Hungary",
    mamluks: "Mamluk Sultanate", aqqoyunlu: "Aq Qoyunlu", qaraqoyunlu: "Qara Qoyunlu", timurids: "Timurid Empire",
    france: "Kingdom of France", england: "Kingdom of England", castile: "Crown of Castile", portugal: "Kingdom of Portugal",
    venice: "Republic of Venice", papal: "Papal States", moscow: "Grand Duchy of Moscow", poland: "Poland–Lithuania",
    habsburg: "Habsburg Empire", safavid: "Safavid Persia", lodi: "Delhi Sultanate", babur: "Babur's Kabul",
    pakistan: "Pakistan", turkiye: "Türkiye", usa: "United States", india: "India", china: "China", russia: "Russia",
    uk: "United Kingdom", germany: "Germany", saudi: "Saudi Arabia", iran: "Iran", egypt: "Egypt", brazil: "Brazil",
    japan: "Japan", canada: "Canada", indonesia: "Indonesia", australia: "Australia" };
  function nameOf(id) { return NAMES[id] || String(id).replace(/^x/, "").replace(/[-_]/g, " ")
    .replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }
  function targets() {
    var g = campaign(), out = [], seen = {};
    if (g) {
      var ids = {};
      Object.keys(g.aiArmy || {}).forEach(function (id) { ids[id] = 1; });
      Object.keys(g.relations || {}).forEach(function (id) { ids[id] = 1; });
      var alive = {};
      Object.keys(g.owners || {}).forEach(function (r) { alive[g.owners[r]] = 1; });
      Object.keys(ids).forEach(function (id) {
        if (id === g.countryId || seen[id] || /^x?\d+$/.test(id)) return; seen[id] = 1;
        if (g.owners && Object.keys(g.owners).length && !alive[id]) return; // fallen realm: no court, no target
        out.push({ id: id, name: nameOf(id), army: Math.max(8, Math.round((g.aiArmy || {})[id] || 30)),
          rel: Math.round((g.relations || {})[id] || 0) });
      });
      out.sort(function (a, b) { var pri = { byzantium: -2, hungary: -1, india: -2, iran: -1 }; return ((pri[a.id] || 0) - (pri[b.id] || 0)) || (a.rel - b.rel) || (b.army - a.army); });
      return out.slice(0, 10);
    }
    return era() === "empire"
      ? [{ id: "byzantium", name: "Byzantine Empire", army: 22, rel: -60 }, { id: "hungary", name: "Kingdom of Hungary", army: 58, rel: -20 },
         { id: "mamluks", name: "Mamluk Sultanate", army: 62, rel: 10 }, { id: "aqqoyunlu", name: "Aq Qoyunlu", army: 55, rel: -10 }]
      : [{ id: "india", name: "India", army: 70, rel: -20 }, { id: "iran", name: "Iran", army: 55, rel: 15 },
         { id: "turkiye", name: "Türkiye", army: 60, rel: 40 }, { id: "egypt", name: "Egypt", army: 48, rel: 20 }];
  }
  function units() {
    var cid = (campaign() || {}).countryId || "";
    var EUROPE = { habsburg:1, france:1, england:1, byzantium:1, papal:1, hungary:1, poland:1,
      moscow:1, wallachia:1, albania:1, venice:1, castile:1, portugal:1, rhodes:1 };
    if (era() === "empire" && EUROPE[cid])
      return [{ id: "menatarms", name: "Men-at-Arms", max: 40, str: 2.2, cost: 420, desc: "Armoured knights and retainers" },
         { id: "crossbow", name: "Crossbow Company", max: 40, str: 2.4, cost: 460, desc: "Steel crossbows of the field" },
         { id: "bombard", name: "Bombard Battery", max: 20, str: 4.2, cost: 1850, desc: "Wall-breaking bronze bombards" },
         { id: "galley", name: "War Galleys", max: 20, str: 1.8, cost: 650, desc: "Oared warships of the straits" }];
    if (era() === "empire" && cid !== "ottoman")
      return [{ id: "guard", name: cid === "safavid" ? "Qizilbash Guard" : cid === "mamluks" ? "Mamluk Faris" : "Household Guard", max: 40, str: 2.3, cost: 440, desc: "The ruler's own elite" },
         { id: "horse", name: "Horse Archers", max: 40, str: 2.5, cost: 500, desc: "Swift cavalry of the east" },
         { id: "bombard", name: "Siege Train", max: 20, str: 4.0, cost: 1350, desc: "Bombards and engineers" },
         { id: "galley", name: "War Galleys", max: 20, str: 1.8, cost: 650, desc: "Oared warships of the straits" }];
    return era() === "empire"
      ? [{ id: "janissary", name: "Janissary Orta", max: 40, str: 2.2, cost: 560, desc: "Elite household infantry" },
         { id: "sipahi", name: "Sipahi Cavalry", max: 40, str: 2.6, cost: 690, desc: "Timar horsemen of the provinces" },
         { id: "bombard", name: "Great Bombard Battery", max: 20, str: 4.2, cost: 1400, desc: "Wall-breaking bronze bombards" },
         { id: "galley", name: "War Galleys", max: 20, str: 1.8, cost: 650, desc: "Oared warships of the straits" }]
      : [{ id: "infantry", name: "Infantry Brigades", max: 40, str: 2.0, cost: 510, desc: "Boots on the ground" },
         { id: "tanks", name: "Armoured Divisions", max: 30, str: 3.4, cost: 1470, desc: "Tanks and APCs" },
         { id: "jets", name: "Jet Squadrons", max: 20, str: 4.0, cost: 2150, desc: "Air superiority" },
         { id: "ships", name: "Warships", max: 16, str: 2.6, cost: 1740, desc: "Frigates and destroyers" }];
  }
  function capitalXY(id) {
    var c = packCountry(id);
    if (!c || !c.regions || !c.regions.length) return null;
    var pts = String(c.regions[0].pts || "").trim().split(/\s+/).map(function (p) {
      var q = p.split(","); return [Number(q[0]), Number(q[1])]; }).filter(function (p) { return isFinite(p[0]); });
    if (!pts.length) return null;
    var sx = 0, sy = 0; pts.forEach(function (p) { sx += p[0]; sy += p[1]; });
    return [sx / pts.length, sy / pts.length];
  }
  function marchDays(target) {
    var g = liveGame(), a = g && capitalXY(g.countryId), b = capitalXY(target.id);
    if (a && b) {
      var deg = Math.hypot(b[0] - a[0], (b[1] - a[1]) * 1.6) / 2.78; // map units -> degrees
      return Math.max(3, Math.min(14, Math.round(deg / 3.2)));
    }
    var h = 0, s = target.id;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
    return 4 + (h % 9);
  }

  /* ---------------- War Room: force selection sliders ---------------- */
  function openWarRoom(presetId) {
    var empire = era() === "empire", g = liveGame();
    var list = targets(), sel = list.find(function (t) { return t.id === presetId; }) || list[0], us = units();
    if (presetId && !list.some(function (t) { return t.id === presetId; })) {
      var pc0 = packCountry(presetId);
      sel = { id: presetId, name: pc0 ? pc0.name : nameOf(presetId),
        army: Math.max(8, Math.round(((g || {}).aiArmy || {})[presetId] || (pc0 ? pc0.army : 30))),
        rel: Math.round(((g || {}).relations || {})[presetId] || 0) };
      list = [sel].concat(list);
    }
    var counts = {}; us.forEach(function (u, i) { counts[u.id] = i === 0 ? 12 : i === 1 ? 8 : i === 2 ? 4 : 3; });
    var body = panel(empire ? "War Council — Muster the Host" : "Military Command — Force Selection",
      '<p style="margin:.1rem 0"><b>Choose the target, then set your force.</b> Cost, strength and march time update live. ' +
      (empire ? "The host marches for days; walls must be besieged." : "Forces deploy over days; regions fall one by one.") + "</p>" +
      '<div class="pc-chips" id="pc-targets"></div><div id="pc-target-info"></div><div id="pc-summary"></div>' +
      '<div id="pc-sliders"></div><div id="pc-advice"></div>' +
      '<button class="pc-attack" id="pc-attack" type="button"></button>' +
      '<p style="font-size:12px;opacity:.85;margin:.5rem 0 0">Treasury: <b>' + moneyLabel(g ? g.treasury : 0) +
      "</b> · Commander level <b>" + levelOf((g && g.passcXp) || pc.xp) + "</b> · XP <b>" + fmt((g && g.passcXp) || pc.xp) + "</b>" +
      (pc.volunteers ? " · Volunteers ready: <b>+" + pc.volunteers + " strength</b>" : "") +
      " · Muster cost is charged to the treasury when you march.</p>");
    var chips = body.querySelector("#pc-targets");
    list.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pc-chip" + (t === sel ? " on" : "");
      b.innerHTML = (empire && window.__SV_BANNER_SVG__ ? '<span style="display:inline-block;width:20px;height:20px;vertical-align:-5px;margin-right:.3rem">' + window.__SV_BANNER_SVG__(t.id) + "</span>" : "") + esc(t.name) + ' <span style="opacity:.65">' + (t.rel > 0 ? "+" : "") + t.rel + "</span>";
      b.addEventListener("click", function () {
        sel = t;
        chips.querySelectorAll(".pc-chip").forEach(function (c) { c.classList.remove("on"); });
        b.classList.add("on"); render();
      });
      chips.appendChild(b);
    });
    var sliders = body.querySelector("#pc-sliders");
    us.forEach(function (u) {
      var row = document.createElement("div");
      row.className = "pc-slider pc-card";
      row.innerHTML = "<div><b>" + esc(u.name) + '</b> <span style="opacity:.7;font-size:12.5px">' + esc(u.desc) +
        " · " + moneyLabel(toInternal(u.cost)) + " each · +" + u.str + " strength" +
        '</span></div><b id="n-' + u.id + '"></b>' +
        '<input type="range" min="0" max="' + u.max + '" step="1" value="' + counts[u.id] +
        '" aria-label="' + esc(u.name) + '">';
      row.querySelector("input").addEventListener("input", function (e) {
        counts[u.id] = Number(e.target.value); render();
      });
      sliders.appendChild(row);
    });
    function totals() {
      var str = pc.volunteers || 0, cost = 0;
      us.forEach(function (u) { str += counts[u.id] * u.str; cost += counts[u.id] * u.cost; });
      return { str: Math.round(str), cost: cost, supply: Math.round(cost * 0.018) };
    }
    function render() {
      us.forEach(function (u) { body.querySelector("#n-" + u.id).textContent = counts[u.id] + " ×"; });
      var t = totals(), days = marchDays(sel);
      var enemy = sel.army * (pc.embargo === sel.id ? 0.85 : 1);
      body.querySelector("#pc-target-info").innerHTML =
        '<div class="pc-card"><b>' + esc(sel.name) + "</b> · army strength <b>" + fmt(enemy) + "</b>" +
        (pc.embargo === sel.id ? " (embargoed, −15%)" : "") +
        " · relations <b>" + (sel.rel > 0 ? "+" : "") + sel.rel + "</b>" +
        (g && g.wars && g.wars.some(function (w) { return w.enemy === sel.id; }) ? " · <b>already at war</b>" : "") + "</div>";
      body.querySelector("#pc-summary").innerHTML =
        '<div class="pc-card" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:.4rem">' +
        "<span>Your strength <b>" + fmt(t.str) + "</b></span><span>Muster cost <b>" + moneyLabel(toInternal(t.cost)) +
        "</b></span><span>Treasury <b>" + moneyLabel(g ? g.treasury : 0) + "</b></span><span>March <b>" + days + " d.</b></span></div>" +
        '<div class="pc-vs" aria-label="Strength comparison"><div style="width:' +
        Math.round(100 * t.str / Math.max(1, t.str + enemy)) + '%"></div></div>' +
        '<p style="font-size:12px;margin:.25rem 0 0">You ' + fmt(t.str) + " vs " + esc(sel.name) + " " + fmt(enemy) + "</p>";
      var advice = "";
      if (t.str < enemy * 0.75)
        advice += '<div class="pc-warn">⚠ Advisor: “' + (empire ? terms().address : "Mr. President") +
          ", this force is too weak. " + esc(sel.name) + " will annihilate it. Raise more troops or choose a softer target.”</div>";
      else if (t.str < enemy * 1.1)
        advice += '<div class="pc-warn">Advisor: “A hard fight. Victory is possible, but casualties will be heavy.”</div>';
      else
        advice += '<div class="pc-ok">Advisor: “The host is ready. ' + esc(sel.name) + " cannot match this strength.”</div>";
      if (!empire && !(pc.mandate && pc.mandate.target === sel.id))
        advice += '<div class="pc-warn">🏛 UN warning: invading ' + esc(sel.name) +
          " without a Security Council mandate will burn relations worldwide. Win the vote in the UN panel first.</div>";
      if (empire && sel.rel > 25)
        advice += '<div class="pc-warn">' + esc(terms().court) + ' warning: ' + esc(sel.name) +
          " is well-disposed toward you. Attacking a friend costs legitimacy.</div>";
      if (pc.peaceUntil && g && g.day < pc.peaceUntil)
        advice += '<div class="pc-warn">A council peace holds until day ' + pc.peaceUntil +
          ". Attacking now defies the council.</div>";
      body.querySelector("#pc-advice").innerHTML = advice;
      var afford = !g || toInternal(t.cost) <= g.treasury;
      if (!afford) body.querySelector("#pc-advice").innerHTML +=
        '<div class="pc-warn">The treasury cannot pay this muster (' + moneyLabel(toInternal(t.cost)) +
        " needed, " + moneyLabel(g.treasury) + " held). Shrink the force or raise revenue first.</div>";
      var atk = body.querySelector("#pc-attack");
      var region = regionFor(sel.id);
      atk.textContent = (empire ? "⚔ March on " : "⚔ Attack ") + (region ? region.name + " (" + sel.name + ")" : sel.name) + " · " + days + " d. march · muster " + moneyLabel(toInternal(t.cost));
      atk.disabled = t.str <= 0 || !afford;
    }
    body.querySelector("#pc-attack").addEventListener("click", function () {
      var t = totals(), region = regionFor(sel.id);
      var costInternal = toInternal(t.cost), mandate = !!(pc.mandate && pc.mandate.target === sel.id);
      var gg = liveGame();
      if (gg && costInternal > gg.treasury) return;
      applyMain(function (gm) {
        gm.treasury -= costInternal;
        if (gm.passcXp === undefined) gm.passcXp = pc.xp || 0;
        gm.relations[sel.id] = mandate ? -45 : -80;
        if (!mandate && !empire) {
          Object.keys(gm.relations).forEach(function (id) {
            if (id !== gm.countryId && id !== sel.id) gm.relations[id] = clampN((gm.relations[id] || 0) - 6, -100, 100);
          });
          gm.approval = clampN(gm.approval - 2, 0, 100);
        }
        if (empire && sel.rel > 25 && !mandate) gm.stability = clampN((gm.stability || 62) - 3, 0, 100);
        var war = (gm.wars || []).find(function (w) { return w.enemy === sel.id; });
        if (!war) {
          war = { enemy: sel.id, progress: 0, enemyProgress: 0, stance: "advance", weariness: 0,
            casualties: 0, enemyCasualties: 0, started: gm.day, eventsDone: {} };
          gm.wars.push(war);
        }
        war.phase = "tactical"; war.targetId = region ? region.id : null;
        war.targetName = region ? region.name : sel.name;
        war.report = "The host stands before " + war.targetName + " — the battle is yours to command.";
        gm.news.unshift((empire ? "⚔ The banners march on " : "⚔ Forces attack ") + war.targetName +
          " (" + sel.name + ") — muster cost " + moneyLabel(costInternal) + " charged to the treasury");
        return "War on " + sel.name + " — " + moneyLabel(costInternal) + " charged. Command the battle.";
      });
      var b = bridge(); if (b && b.setSpeed) b.setSpeed(0);
      sfx("drum");
      startBattle({ target: sel, counts: Object.assign({}, counts), strength: t.str, cost: t.cost,
        costInternal: costInternal, days: marchDays(sel), regionId: region ? region.id : null,
        regionName: region ? region.name : sel.name, mandate: mandate });
    });
    render();
  }

  /* ---------------- Tactical battle mode ---------------- */
  function startBattle(plan) {
    var empire = era() === "empire", us = units();
    var siege = empire && (plan.target.id === "byzantium" || plan.target.id === "hungary" || plan.target.id === "mamluks");
    var enemyStr = plan.target.army * (pc.embargo === plan.target.id ? 0.85 : 1) *
      (plan.regionId === "byz-constantinople" ? 1.75 : siege ? 1.3 : 1);
    var mine = us.filter(function (u) { return plan.counts[u.id] > 0; }).map(function (u, i) {
      return { name: u.name, side: "me", hp: 100, maxHp: 100, str: plan.counts[u.id] * u.str,
        count: plan.counts[u.id], x: 0.16, y: 0.22 + i * 0.18, order: "hold", kind: u.id, losses: 0 };
    });
    if (!mine.length) mine = [{ name: us[0].name, side: "me", hp: 100, maxHp: 100, str: plan.strength,
      count: 1, x: 0.16, y: 0.45, order: "hold", kind: us[0].id, losses: 0 }];
    var foeNames = empire ? ["Garrison Infantry", "City Militia", "Wall Archers", "Relief Cavalry"]
                          : ["Infantry Corps", "Armoured Brigade", "Air Defence", "Reserve Division"];
    var foes = foeNames.map(function (n, i) {
      return { name: n, side: "foe", hp: 100, maxHp: 100, str: enemyStr * [0.34, 0.26, 0.22, 0.18][i],
        count: Math.max(1, Math.round(enemyStr / 6)), x: 0.84, y: 0.22 + i * 0.18, order: "hold", kind: "foe" + i, losses: 0 };
    });
    var battle = { plan: plan, mine: mine, foes: foes, round: 0, over: false, auto: null,
      selected: mine[0], reinforcements: 0, log: [], smoke: [] };
    var body = panel((siege ? "Siege of " : "Battle for ") + plan.target.name,
      '<p style="margin:.1rem 0">Your host marched <b>' + plan.days + " days</b> and stands before <b>" +
      esc(plan.regionName || plan.target.name) + "</b> (" + esc(plan.target.name) + "). Muster cost <b>" +
      moneyLabel(plan.costInternal || toInternal(plan.cost)) + "</b> already charged to the treasury. " +
      "<b>Start</b> to command detachment by detachment, <b>Automatic</b> to let your generals fight, or <b>Retreat</b>.</p>" +
      '<div class="pc-vs" id="pc-bvs"><div></div></div><p id="pc-bvs-label" style="font-size:12px;margin:.25rem 0"></p>' +
      '<canvas id="pc-battle-canvas" width="960" height="540" aria-label="Tactical battlefield"></canvas>' +
      '<div class="pc-orders" id="pc-borders"></div><div id="pc-bsel"></div>' +
      '<div class="pc-log" id="pc-blog" aria-live="polite"></div>');
    var canvas = body.querySelector("#pc-battle-canvas");
    if (window.innerWidth < 640 && window.innerHeight > window.innerWidth) {
      canvas.width = 780; canvas.height = 940;
      canvas.style.width = "100%"; canvas.style.aspectRatio = "780/940";
    }
    var ctx = canvas.getContext("2d");
    var logEl = body.querySelector("#pc-blog");
    function log(msg) {
      battle.log.unshift(msg);
      logEl.innerHTML = battle.log.slice(0, 30).map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("");
    }
    function alive(list) { return list.filter(function (d) { return d.hp > 0; }); }
    function strength(list) { return alive(list).reduce(function (a, d) { return a + d.str * d.hp / 100; }, 0); }
    function drawSprite(ctx, d, x, y, empire) {
      var dir = d.side === "me" ? 1 : -1, wave = Math.sin(Date.now() / 240 + y) * 3;
      // banner
      ctx.strokeStyle = "#33270e"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(x - dir * 14, y + 16); ctx.lineTo(x - dir * 14, y - 34); ctx.stroke();
      ctx.fillStyle = d.side === "me" ? "#0a6b57" : "#a93226";
      ctx.beginPath(); ctx.moveTo(x - dir * 14, y - 34);
      ctx.lineTo(x - dir * 14 + dir * 24, y - 28 + wave); ctx.lineTo(x - dir * 14, y - 20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f6dc8a"; ctx.beginPath(); ctx.arc(x - dir * 14 + dir * 9, y - 27 + wave * 0.5, 3, 0, 7); ctx.fill();
      var kind = d.kind || "";
      ctx.lineWidth = 3; ctx.lineCap = "round";
      if (/bombard|artillery/.test(kind) || (empire && /bombard/.test(d.name.toLowerCase()))) {
        ctx.fillStyle = "#4a3a26"; ctx.beginPath(); ctx.arc(x - 9, y + 13, 8, 0, 7); ctx.arc(x + 11, y + 13, 8, 0, 7); ctx.fill();
        ctx.strokeStyle = "#2e2a26"; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(x - 8, y + 6); ctx.lineTo(x + dir * 24, y - 8); ctx.stroke();
        ctx.fillStyle = "#1c1a18"; ctx.beginPath(); ctx.arc(x + dir * 26, y - 9, 6, 0, 7); ctx.fill();
      } else if (/tank|armour/.test(kind) || /armoured/i.test(d.name)) {
        ctx.fillStyle = "#3f4a3a"; ctx.fillRect(x - 22, y + 2, 44, 13);
        ctx.fillRect(x - 10, y - 9, 22, 12);
        ctx.strokeStyle = "#2c352a"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x + dir * 10, y - 5); ctx.lineTo(x + dir * 32, y - 8); ctx.stroke();
        ctx.fillStyle = "#22281f"; for (var wi = -16; wi <= 16; wi += 8) { ctx.beginPath(); ctx.arc(x + wi, y + 16, 4.6, 0, 7); ctx.fill(); }
      } else if (/jet|air/.test(kind) || /jet|air/i.test(d.name)) {
        ctx.fillStyle = "#5a6b7a"; ctx.beginPath();
        ctx.moveTo(x + dir * 26, y); ctx.lineTo(x - dir * 6, y - 5); ctx.lineTo(x - dir * 18, y - 16);
        ctx.lineTo(x - dir * 14, y); ctx.lineTo(x - dir * 18, y + 16); ctx.lineTo(x - dir * 6, y + 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#bfe3f5"; ctx.beginPath(); ctx.ellipse(x + dir * 8, y - 2, 7, 3.4, 0, 0, 7); ctx.fill();
      } else if (/galley|ship/.test(kind) || /galley|warship/i.test(d.name)) {
        ctx.fillStyle = "#6b4a2c"; ctx.beginPath();
        ctx.moveTo(x - 24, y + 8); ctx.lineTo(x + 24, y + 8); ctx.lineTo(x + 15, y + 19); ctx.lineTo(x - 15, y + 19); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#4a3a26"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x, y - 26); ctx.stroke();
        ctx.fillStyle = "#f5eedd"; ctx.beginPath();
        ctx.moveTo(x, y - 26); ctx.lineTo(x + dir * 20, y - 4); ctx.lineTo(x, y - 4); ctx.closePath(); ctx.fill();
      } else if (/sipahi|cavalry/.test(kind) || /cavalry|horsemen/i.test(d.name)) {
        ctx.strokeStyle = "#4a3421"; ctx.lineWidth = 4.4;
        [[-13,10,-16,20],[13,10,17,20],[-6,11,-4,20],[7,11,5,20]].forEach(function (leg) {
          ctx.beginPath(); ctx.moveTo(x + leg[0], y + leg[1]); ctx.lineTo(x + leg[2], y + leg[3]); ctx.stroke(); });
        ctx.fillStyle = "#6b4a2c"; ctx.beginPath(); ctx.ellipse(x, y + 4, 19, 9, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = "#6b4a2c"; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(x + dir * 15, y); ctx.lineTo(x + dir * 24, y - 11); ctx.stroke();
        ctx.fillStyle = d.side === "me" ? "#0e7a5f" : "#8c2b20";
        ctx.beginPath(); ctx.arc(x, y - 13, 6.4, 0, 7); ctx.fill(); ctx.fillRect(x - 5, y - 9, 10, 13);
        ctx.strokeStyle = "#d9d9d9"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x + dir * 5, y - 8); ctx.lineTo(x + dir * 22, y - 18); ctx.stroke();
      } else {
        // infantry rank: three figures with shields / rifles
        for (var fi = -1; fi <= 1; fi++) {
          var fx = x + fi * 14, fy = y + (fi === 0 ? -3 : 3);
          ctx.fillStyle = d.side === "me" ? "#0e7a5f" : "#8c2b20";
          ctx.beginPath(); ctx.arc(fx, fy - 10, 5.6, 0, 7); ctx.fill();
          ctx.fillRect(fx - 4.6, fy - 5, 9.2, 15);
          ctx.fillStyle = empire ? "#f5eedd" : "#2c3e50";
          if (empire) { ctx.beginPath(); ctx.arc(fx, fy - 14, 6.4, Math.PI, 0); ctx.fill(); }
          else ctx.fillRect(fx - 6, fy - 16, 12, 4);
          ctx.strokeStyle = "#3a3a3a"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(fx + dir * 5, fy - 2); ctx.lineTo(fx + dir * 16, fy - 12); ctx.stroke();
          ctx.fillStyle = d.side === "me" ? "#c9a227" : "#5d6d7e";
          ctx.beginPath(); ctx.ellipse(fx + dir * 8, fy + 3, 5, 8, 0, 0, 7); ctx.fill();
        }
      }
    }
    function draw() {
      var W = canvas.width, H = canvas.height;
      var sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#8ec9ee"); sky.addColorStop(0.35, "#cfe8c8"); sky.addColorStop(1, "#5d9c46");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      // sun + clouds
      var sun = ctx.createRadialGradient(W * 0.82, H * 0.12, 8, W * 0.82, H * 0.12, 120);
      sun.addColorStop(0, "rgba(255,244,190,.95)"); sun.addColorStop(1, "rgba(255,244,190,0)");
      ctx.fillStyle = sun; ctx.fillRect(W * 0.6, 0, W * 0.4, H * 0.4);
      ctx.fillStyle = "rgba(255,255,255,.82)";
      [[0.18,0.1,46],[0.42,0.07,34],[0.66,0.14,40]].forEach(function (cl) {
        for (var ci = 0; ci < 4; ci++) { ctx.beginPath();
          ctx.ellipse(cl[0] * W + ci * cl[2] * 0.55, cl[1] * H + (ci % 2) * 6, cl[2] * (0.7 + ci * 0.14), cl[2] * 0.34, 0, 0, 7); ctx.fill(); }
      });
      // distant city / fortress skyline behind the enemy
      ctx.fillStyle = "rgba(96,84,74,.75)";
      for (var bi = 0; bi < 9; bi++) {
        var bx = W * (0.86 + (bi % 3) * 0.04), by = H * (0.16 + Math.floor(bi / 3) * 0.24), bh = 34 + (bi * 13) % 30;
        ctx.fillRect(bx, by, 22, bh);
        ctx.beginPath(); ctx.moveTo(bx - 3, by); ctx.lineTo(bx + 11, by - 16); ctx.lineTo(bx + 25, by); ctx.closePath();
        ctx.fillStyle = empire ? "rgba(70,90,96,.85)" : "rgba(60,70,84,.85)"; ctx.fill(); ctx.fillStyle = "rgba(96,84,74,.75)";
      }
      // ground texture patches + road
      var gseed = 31; function grnd() { gseed = (gseed * 16807) % 2147483647; return gseed / 2147483647; }
      for (var gi = 0; gi < 90; gi++) {
        ctx.fillStyle = gi % 3 ? "rgba(46,110,40,.20)" : "rgba(214,190,120,.20)";
        ctx.beginPath(); ctx.ellipse(grnd() * W, H * 0.34 + grnd() * H * 0.62, 18 + grnd() * 46, 6 + grnd() * 12, grnd(), 0, 7); ctx.fill();
      }
      ctx.strokeStyle = "rgba(150,118,74,.55)"; ctx.lineWidth = 13; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, H * 0.86); ctx.bezierCurveTo(W * 0.3, H * 0.72, W * 0.62, H * 0.9, W, H * 0.78); ctx.stroke();
      // hills
      ctx.fillStyle = "rgba(90,130,70,.55)";
      [[0.2, 0.3, 150], [0.55, 0.22, 190], [0.82, 0.3, 140]].forEach(function (h) {
        ctx.beginPath(); ctx.ellipse(h[0] * W, h[1] * H, h[2], h[2] * 0.42, 0, Math.PI, 0); ctx.fill();
      });
      // river
      ctx.strokeStyle = "rgba(24,130,200,.85)"; ctx.lineWidth = 16; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(W * 0.5, 0);
      ctx.bezierCurveTo(W * 0.44, H * 0.35, W * 0.57, H * 0.6, W * 0.5, H); ctx.stroke();
      ctx.strokeStyle = "rgba(200,240,255,.7)"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(W * 0.5, 0);
      ctx.bezierCurveTo(W * 0.44, H * 0.35, W * 0.57, H * 0.6, W * 0.5, H); ctx.stroke();
      // forest
      var seed = 7;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      for (var i = 0; i < 74; i++) {
        var fx = (i < 37 ? 0.05 + rnd() * 0.32 : 0.63 + rnd() * 0.3) * W, fy = (0.1 + rnd() * 0.82) * H, r = 4 + rnd() * 6;
        ctx.fillStyle = "rgba(10,84,30,.75)"; ctx.beginPath(); ctx.arc(fx, fy, r, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(90,180,80,.65)"; ctx.beginPath(); ctx.arc(fx - r * 0.3, fy - r * 0.35, r * 0.5, 0, 7); ctx.fill();
      }
      // siege walls
      if (siege) {
        var wallGrad = ctx.createLinearGradient(W * 0.885, 0, W * 0.96, 0);
        wallGrad.addColorStop(0, "#a49a88"); wallGrad.addColorStop(0.55, "#7d7466"); wallGrad.addColorStop(1, "#5d564b");
        ctx.fillStyle = wallGrad; ctx.fillRect(W * 0.9, H * 0.08, W * 0.055, H * 0.84);
        ctx.strokeStyle = "rgba(40,34,26,.4)"; ctx.lineWidth = 1.4;
        for (var wy = 0; wy < 14; wy++) { ctx.beginPath(); ctx.moveTo(W * 0.9, H * (0.1 + wy * 0.06)); ctx.lineTo(W * 0.955, H * (0.1 + wy * 0.06)); ctx.stroke(); }
        for (var t = 0; t < 7; t++) { ctx.fillStyle = "#6e675c"; ctx.fillRect(W * 0.896, H * (0.08 + t * 0.12), W * 0.063, 10); }
        [0.14, 0.5, 0.86].forEach(function (ty) {
          ctx.fillStyle = "#8d8578"; ctx.fillRect(W * 0.888, H * ty - 26, W * 0.075, 52);
          ctx.fillStyle = "#4c463c"; ctx.beginPath();
          ctx.moveTo(W * 0.884, H * ty - 26); ctx.lineTo(W * 0.925, H * ty - 52); ctx.lineTo(W * 0.967, H * ty - 26); ctx.closePath(); ctx.fill();
          var wave = Math.sin(Date.now() / 280 + ty * 9) * 4;
          ctx.strokeStyle = "#33270e"; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(W * 0.925, H * ty - 52); ctx.lineTo(W * 0.925, H * ty - 84); ctx.stroke();
          ctx.fillStyle = "#7c1d12"; ctx.beginPath();
          ctx.moveTo(W * 0.925, H * ty - 84); ctx.lineTo(W * 0.925 + 30, H * ty - 76 + wave); ctx.lineTo(W * 0.925, H * ty - 66); ctx.closePath(); ctx.fill();
        });
        ctx.fillStyle = "#3d362c"; ctx.fillRect(W * 0.885, H * 0.42, W * 0.03, H * 0.16);
        ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 2; ctx.strokeRect(W * 0.885, H * 0.42, W * 0.03, H * 0.16);
        ctx.font = "800 " + (W < 900 ? 21 : 17) + "px Georgia"; ctx.textAlign = "center";
        ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,250,230,.92)"; ctx.lineJoin = "round";
        ctx.strokeText("THE WALLS", W * 0.845, H * 0.042);
        ctx.fillStyle = "#33270e"; ctx.fillText("THE WALLS", W * 0.845, H * 0.042);
      }
      // smoke particles
      battle.smoke = battle.smoke.filter(function (sm) { return sm.a > 0.02; });
      battle.smoke.forEach(function (sm) {
        sm.y -= 0.0016; sm.x += 0.0007; sm.r += 0.35; sm.a *= 0.94;
        ctx.fillStyle = "rgba(70,66,62," + sm.a.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(sm.x * W, sm.y * H, sm.r, 0, 7); ctx.fill();
      });
      // detachments
      var portrait = W < 900, u = portrait ? 1.5 : 1;
      mine.concat(foes).forEach(function (d) {
        if (d.hp <= 0) return;
        var x = (portrait && d.side === "foe" ? 0.75 : d.x) * W, y = d.y * H, sel = battle.selected === d;
        ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(x, y + 20 * u, 30 * u, 8 * u, 0, 0, 7); ctx.fill();
        ctx.fillStyle = d.side === "me" ? "#0a6b57" : "#a93226";
        ctx.strokeStyle = sel ? "#fff3c4" : "#f6dc8a"; ctx.lineWidth = sel ? 4 : 2;
        ctx.beginPath(); ctx.arc(x, y, 24 * u, 0, 7); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(x, y); ctx.scale(u, u); ctx.translate(-x, -y);
        drawSprite(ctx, d, x, y, empire); ctx.restore();
        // health bar
        ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(x - 34 * u, y - 46 * u, 68 * u, 9 * u);
        ctx.fillStyle = d.hp > 55 ? "#2ecc71" : d.hp > 28 ? "#f1c40f" : "#e74c3c";
        ctx.fillRect(x - 33 * u, y - 45 * u, 66 * u * d.hp / 100, 7 * u);
        var lx = Math.max(96, Math.min(W - 96, x));
        ctx.font = "800 " + (portrait ? 19 : 12.5) + "px Georgia"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,250,230,.94)"; ctx.lineJoin = "round";
        ctx.strokeText(d.name, lx, y + 44 * u); ctx.fillStyle = "#1c1406"; ctx.fillText(d.name, lx, y + 44 * u);
        ctx.font = "700 " + (portrait ? 16 : 11) + "px Georgia";
        var sub = Math.round(d.str * d.hp / 100) + " str · " + d.order;
        ctx.strokeText(sub, lx, y + 44 * u + (portrait ? 22 : 14)); ctx.fillText(sub, lx, y + 44 * u + (portrait ? 22 : 14));
      });
      var ms = strength(mine), fs = strength(foes);
      body.querySelector("#pc-bvs > div").style.width = Math.round(100 * ms / Math.max(1, ms + fs)) + "%";
      body.querySelector("#pc-bvs-label").textContent =
        "You " + fmt(ms) + "  vs  " + plan.target.name + " " + fmt(fs) + " · day " + battle.round + " of battle";
      var s = battle.selected;
      body.querySelector("#pc-bsel").innerHTML = s && s.hp > 0
        ? '<div class="pc-card" style="margin:.3rem 0"><b>Selected:</b> ' + esc(s.name) + " · strength " +
          fmt(s.str * s.hp / 100) + " · health " + Math.round(s.hp) + "% · order: <b>" + esc(s.order) +
          "</b>. Tap a detachment on the field, then give an order.</div>" : "";
    }
    canvas.addEventListener("pointerdown", function (e) {
      var r = canvas.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      var best = null, bd = 0.14;
      alive(mine).forEach(function (d) {
        var dist = Math.hypot(d.x - x, d.y - y);
        if (dist < bd) { bd = dist; best = d; }
      });
      if (best) { battle.selected = best; draw(); }
    });
    function damage(attacker, defender, mult) {
      var raw = attacker.str * (attacker.hp / 100) * 0.16 * mult * (0.75 + Math.random() * 0.6);
      var wallBonus = siege && defender.side === "foe" ? 0.55 : 1;
      var dealt = raw * wallBonus;
      defender.hp = Math.max(0, defender.hp - dealt * 100 / Math.max(10, defender.str * 2.2));
      defender.losses += Math.round(dealt * 14);
      for (var si = 0; si < 3; si++) battle.smoke.push({ x: defender.x + (Math.random() - 0.5) * 0.05,
        y: defender.y - 0.03, r: 5 + Math.random() * 7, a: 0.32 });
      return dealt;
    }
    function round(order) {
      if (battle.over) return;
      battle.round++;
      if (order === "artillery") sfx("cannon"); else sfx("drum");
      var s = battle.selected && battle.selected.hp > 0 ? battle.selected : alive(mine)[0];
      if (s && order) s.order = order;
      // my detachments act
      alive(mine).forEach(function (d) {
        var foe = alive(foes).sort(function (a, b) { return Math.abs(a.y - d.y) - Math.abs(b.y - d.y); })[0];
        if (!foe) return;
        if (d.order === "advance") {
          d.x = Math.min(0.8, d.x + 0.07);
          log(d.name + " advances" + (d.x > 0.44 && d.x < 0.58 ? " across the river" : "") + " and strikes " + foe.name + ".");
          damage(d, foe, d.x > 0.44 && d.x < 0.58 ? 0.8 : 1.15);
        } else if (d.order === "artillery") {
          log((empire ? "Bombards thunder" : "Artillery and jets strike") + " — " + d.name + " fires on " + foe.name + ".");
          damage(d, foe, 1.35);
        } else if (d.order === "retreat") {
          d.x = Math.max(0.07, d.x - 0.08);
          log(d.name + " falls back in good order.");
        } else {
          log(d.name + " holds the line and trades fire with " + foe.name + ".");
          damage(d, foe, 0.85);
        }
      });
      // enemy acts
      alive(foes).forEach(function (d) {
        var target = alive(mine).sort(function (a, b) { return Math.abs(a.y - d.y) - Math.abs(b.y - d.y); })[0];
        if (!target) return;
        if (!siege && Math.random() < 0.45) d.x = Math.max(0.58, d.x - 0.04);
        damage(d, target, siege ? 1.3 : 1.0);
      });
      mine.concat(foes).forEach(function (d) {
        if (d.hp <= 0 && !d.dead) { d.dead = true; log("💀 " + d.name + " is destroyed."); }
      });
      draw();
      if (!alive(foes).length) endBattle(true);
      else if (!alive(mine).length) endBattle(false);
      else if (battle.round >= 40) endBattle(strength(mine) > strength(foes));
    }
    function endBattle(won, retreated) {
      if (battle.over) return;
      battle.over = true;
      if (battle.auto) clearInterval(battle.auto);
      var myLoss = mine.reduce(function (a, d) { return a + d.losses; }, 0);
      var foeLoss = foes.reduce(function (a, d) { return a + d.losses; }, 0);
      var xp = Math.round((won ? 60 : 18) + battle.round * 3 + foeLoss / 90);
      var loot = won ? Math.round(plan.cost * (0.5 + Math.random() * 0.7)) : 0;
      var integration = won ? Math.round(plan.cost * 0.22) : 0;
      pc.volunteers = 0;
      /* ---- write the outcome into the MAIN simulation ---- */
      var menPerPoint = empire ? 900 : 14000;
      var myArmyLoss = myLoss / menPerPoint, foeArmyLoss = foeLoss / menPerPoint;
      var capturedName = null, treasuryAfter = null, armyAfter = null, xpAfter = null;
      applyMain(function (gm) {
        if (gm.passcXp === undefined) gm.passcXp = pc.xp || 0;
        gm.passcXp += xp; xpAfter = gm.passcXp;
        gm.treasury += toInternal(loot - integration);
        gm.army = Math.max(0, (gm.army || 0) - myArmyLoss);
        gm.divisions = Math.max(0, Math.round(gm.army / 6));
        if (gm.aiArmy && gm.aiArmy[plan.target.id] !== undefined)
          gm.aiArmy[plan.target.id] = Math.max(2, gm.aiArmy[plan.target.id] - foeArmyLoss);
        var war = (gm.wars || []).find(function (w) { return w.enemy === plan.target.id; });
        if (war) {
          war.casualties = (war.casualties || 0) + myLoss;
          war.enemyCasualties = (war.enemyCasualties || 0) + foeLoss;
          war.weariness = Math.min(60, (war.weariness || 0) + battle.round * 0.4);
        }
        if (won && plan.regionId && gm.owners && gm.owners[plan.regionId] === plan.target.id) {
          gm.owners[plan.regionId] = gm.countryId;
          capturedName = plan.regionName;
          gm.occupied = gm.occupied || [];
          if (!gm.occupied.includes(plan.regionId)) gm.occupied.push(plan.regionId);
          gm.integration = gm.integration || {};
          gm.integration[plan.regionId] = gm.day + 180;
          gm.stats = gm.stats || {}; gm.stats.captured = (gm.stats.captured || 0) + 1;
          gm.approval = clampN(gm.approval + (plan.regionId === "byz-constantinople" ? 9 : 4), 0, 100);
          gm.stability = clampN((gm.stability || 62) + 2, 0, 100);
        } else if (!won) {
          gm.approval = clampN(gm.approval - (retreated ? 1 : 4), 0, 100);
          gm.stability = clampN((gm.stability || 62) - (retreated ? 1 : 3), 0, 100);
        }
        gm.relations[plan.target.id] = won ? -100 : -70;
        var nextId = null;
        var tc = packCountry(plan.target.id);
        if (tc && gm.owners) {
          var nxt = tc.regions.find(function (r) { return gm.owners[r.id] === plan.target.id; });
          nextId = nxt ? nxt.id : null;
          if (war && nextId) {
            war.phase = "orders"; war.targetId = nextId; war.targetName = nxt.name;
            war.report = (capturedName ? capturedName + " is yours. " : "") +
              "The host awaits orders before " + nxt.name + " — open the War Room to strike again, or offer peace.";
          }
        }
        if (war && !nextId) {
          gm.wars = gm.wars.filter(function (w) { return w.enemy !== plan.target.id; });
          gm.news.unshift(plan.target.name + " is fully conquered!");
        }
        gm.news.unshift(won
          ? "🏆 " + (capturedName || plan.regionName || plan.target.name) + " HAS FALLEN — loot " +
            moneyLabel(toInternal(loot)) + ", integration " + moneyLabel(toInternal(integration)) +
            ", losses " + fmt(myLoss) + " vs " + fmt(foeLoss)
          : retreated ? "The host withdraws from " + (plan.regionName || plan.target.name) + " — losses " + fmt(myLoss)
          : "💀 Defeat before " + (plan.regionName || plan.target.name) + " — losses " + fmt(myLoss) + " vs " + fmt(foeLoss));
        treasuryAfter = gm.treasury; armyAfter = gm.army;
        return won ? "🏆 " + (capturedName || plan.target.name) + " captured — loot " + moneyLabel(toInternal(loot))
                   : "Battle over — losses written to the campaign";
      });
      pc.xp = xpAfter !== null ? xpAfter : pc.xp + xp; savePC();
      sfx(won ? "fanfare" : "defeat");
      var report = { day: (campaign() || {}).day || 0, target: plan.target.name, won: !!won,
        retreated: !!retreated, rounds: battle.round, myLoss: myLoss, foeLoss: foeLoss, xp: xp, loot: loot };
      pc.reports.unshift(report); pc.reports = pc.reports.slice(0, 12); savePC();
      var rows = mine.map(function (d) {
        return "<tr><td>" + esc(d.name) + "</td><td>" + fmt(d.losses) + "</td><td>" + Math.round(d.hp) + "%</td></tr>";
      }).join("") + foes.map(function (d) {
        return "<tr><td>" + esc(plan.target.name) + " — " + esc(d.name) + "</td><td>" + fmt(d.losses) +
          "</td><td>" + Math.round(d.hp) + "%</td></tr>";
      }).join("");
      var body2 = panel(won ? "🏆 VICTORY — Battle Report" : retreated ? "Retreat — Battle Report" : "💀 DEFEAT — Battle Report",
        '<div class="' + (won ? "pc-ok" : "pc-warn") + '">' +
        (won ? esc(capturedName || plan.regionName || plan.target.name) + " falls after " + battle.round + " days of battle. Loot " + moneyLabel(toInternal(loot)) +
               ", integration cost " + moneyLabel(toInternal(integration)) + " — garrison what you take, or it revolts."
             : retreated ? "Your host withdraws. The enemy keeps the field."
             : "Your force was annihilated by " + esc(plan.target.name) +
               ". A weak host sent against a strong realm pays in blood — muster larger, or win allies first.") + "</div>" +
        '<table class="pc-table"><tr><th>Detachment</th><th>Losses</th><th>Health left</th></tr>' + rows + "</table>" +
        '<div class="pc-card">Total losses — you <b>' + fmt(myLoss) + "</b> · enemy <b>" + fmt(foeLoss) +
        "</b> · Experience <b>+" + xp + " XP</b> (level " + levelOf(pc.xp) + ", " + fmt(pc.xp) + " XP)</div>" +
        '<div class="pc-card"><b>Written into your campaign:</b> ' +
        (capturedName ? esc(capturedName) + " now flies your banner (180-day integration) · " : "") +
        "treasury <b>" + moneyLabel(treasuryAfter !== null ? treasuryAfter : 0) + "</b> · army strength <b>" +
        (armyAfter !== null ? armyAfter.toFixed(1) : "—") + "</b> · relations with " + esc(plan.target.name) +
        " <b>" + (won ? "−100" : "−70") + "</b>. The war continues in Military — strike the next region from the War Room.</div>" +
        '<button class="pc-btn teal" id="pc-back-war" type="button">Back to the War Room</button> ' +
        '<button class="pc-btn" id="pc-back-map" type="button">Return to map</button>');
      body2.querySelector("#pc-back-war").addEventListener("click", openWarRoom);
      body2.querySelector("#pc-back-map").addEventListener("click", closePanel);
      refreshRail();
    }
    var orders = body.querySelector("#pc-borders");
    function addBtn(label, fn, cls) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pc-btn " + (cls || ""); b.textContent = label;
      b.addEventListener("click", fn); orders.appendChild(b); return b;
    }
    addBtn("▶ Start — Advance", function () { round("advance"); }, "teal");
    addBtn("Hold", function () { round("hold"); });
    addBtn(empire ? "💣 Bombard fire" : "✈ Artillery / jets", function () { round("artillery"); });
    addBtn("Fall back", function () { round("retreat"); });
    addBtn("Automatic", function () {
      if (battle.auto) { clearInterval(battle.auto); battle.auto = null; log("Generals halted. Command is yours again."); return; }
      log("Your generals take command — automatic battle.");
      battle.auto = setInterval(function () {
        var s = alive(mine)[0]; if (s) battle.selected = s;
        round(strength(mine) > strength(foes) * 0.9 ? "advance" : "hold");
        if (battle.over && battle.auto) { clearInterval(battle.auto); battle.auto = null; }
      }, 750);
    });
    addBtn("Reinforcements · " + moneyLabel(toInternal(Math.round(plan.cost * 0.25))), function () {
      if (battle.reinforcements >= 2) { log("No more reserves can reach the field."); return; }
      var rCost = toInternal(Math.round(plan.cost * 0.25)), gg = liveGame();
      if (gg && rCost > gg.treasury) { log("The treasury cannot pay for reinforcements (" + moneyLabel(rCost) + " needed)."); return; }
      battle.reinforcements++;
      applyMain(function (gm) {
        gm.treasury -= rCost;
        gm.news.unshift("Reinforcements reach the field before " + (plan.regionName || plan.target.name) +
          " — " + moneyLabel(rCost) + " from the treasury");
      });
      sfx("drum");
      mine.push({ name: empire ? "Reserve Orta" : "Reserve Brigade", side: "me", hp: 100, maxHp: 100,
        str: Math.max(18, plan.strength * 0.22), count: 6, x: 0.1, y: 0.5, order: "advance", kind: "reserve", losses: 0 });
      log("Reinforcements arrive on the field!");
      draw();
    });
    addBtn("Retreat", function () { endBattle(false, true); });
    var animTimer = setInterval(function () {
      if (!canvas.isConnected) { clearInterval(animTimer); return; }
      if (!battle.over && !document.hidden) draw();
    }, 150);
    log("Armies face each other" + (siege ? " before the walls" : " across the river") +
        ". Advisor: “" + (plan.strength < enemyStr * 0.75
          ? "We are outmatched — bombard, hold, or retreat before we are annihilated."
          : "Advance on the flanks, keep the bombards firing, and the day is ours.") + "”");
    draw();
  }

  /* ---------------- UN / Divan council + laws ---------------- */
  function openCouncil() {
    var empire = era() === "empire", g = campaign(), list = targets();
    var body = panel(empire ? terms().council : "United Nations — Security Council",
      '<p style="margin:.1rem 0">' + (empire
        ? "The great courts vote. A blessed war costs no legitimacy; a forbidden one burns it."
        : "Win a mandate before you invade, embargo a rival's arms, or prohibit wars altogether. Votes follow relations.") + "</p>" +
      '<div id="pc-resolutions"></div><h3 style="margin:.8rem 0 .2rem">' + (empire ? "Firmans & Laws" : "Laws of the Republic") +
      '</h3><p style="font-size:12.5px;margin:.1rem 0">Every law is a trade-off. Toggle to enact or repeal.</p><div id="pc-laws"></div>' +
      '<h3 style="margin:.8rem 0 .2rem">Council record</h3><div id="pc-council-log"></div>');
    var resolutions = empire
      ? [{ id: "holy", title: "Bless a holy war", desc: "The " + terms().council + " blesses your next campaign: no legitimacy loss, volunteers flock in (+15 strength).", target: list[0] },
         { id: "peace", title: "Prohibit wars for 30 days", desc: "All courts swear peace. Attacking defies the " + terms().council + ".", target: null },
         { id: "tribute", title: "Demand council tribute", desc: "Weaker courts pay tribute to the strongest throne.", target: list[1] || list[0] }]
      : [{ id: "mandate", title: "Invasion mandate", desc: "Authorise force against the target. No relations burn.", target: list[0] },
         { id: "embargo", title: "Arms embargo", desc: "Target's army weakens by 15% while embargoed.", target: list[0] },
         { id: "peace", title: "Prohibit wars for 30 days", desc: "The Council forbids new wars. Attacking defies the UN.", target: null },
         { id: "aid", title: "Humanitarian aid package", desc: "Relations and approval rise worldwide.", target: null }];
    var wrap = body.querySelector("#pc-resolutions");
    resolutions.forEach(function (r) {
      var card = document.createElement("div");
      card.className = "pc-card";
      var support = 42 + Math.round(Math.random() * 30) + (r.target ? Math.max(-18, Math.min(18, -r.target.rel / 3)) : 8);
      support = Math.round(Math.max(8, Math.min(94, support)));
      card.innerHTML = "<b>" + esc(r.title) + (r.target ? " — " + esc(r.target.name) : "") + "</b><br>" +
        '<span style="font-size:13px">' + esc(r.desc) + "</span><br>" +
        '<span style="font-size:12.5px">Projected support: <b>' + support + "%</b></span> " +
        '<button class="pc-btn teal" type="button" style="float:right;padding:.45rem .9rem">Call the vote</button>' +
        '<div class="pc-result" style="clear:both"></div>';
      card.querySelector("button").addEventListener("click", function () {
        var passed = support >= 65 ? true : support <= 35 ? false : Math.random() * 100 < support;
        var msg = "";
        if (passed) {
          if (r.id === "mandate" || r.id === "holy") {
            pc.mandate = { target: r.target.id, kind: r.id };
            if (r.id === "holy") pc.volunteers = (pc.volunteers || 0) + 15;
            applyMain(function (gm) {
              gm.approval = clampN(gm.approval + 3, 0, 100);
              if (r.id === "holy") { gm.army = (gm.army || 0) + 2; gm.stability = clampN((gm.stability || 62) + 2, 0, 100); }
              Object.keys(gm.relations).forEach(function (id) {
                if (id !== gm.countryId && id !== r.target.id) gm.relations[id] = clampN((gm.relations[id] || 0) + 4, -100, 100);
              });
              gm.news.unshift((empire ? "The " + terms().council + " blesses war against " : "UN mandate granted against ") + r.target.name);
            });
            msg = "✅ Passed. " + (empire ? "The banners are blessed against " : "Mandate granted against ") + r.target.name + ". Approval +3, world relations +4.";
          } else if (r.id === "embargo") {
            pc.embargo = r.target.id;
            applyMain(function (gm) {
              if (gm.aiArmy && gm.aiArmy[r.target.id]) gm.aiArmy[r.target.id] = Math.max(2, gm.aiArmy[r.target.id] * 0.85);
              gm.sanctions = gm.sanctions || [];
              if (!gm.sanctions.includes(r.target.id)) gm.sanctions.push(r.target.id);
              gm.relations[r.target.id] = clampN((gm.relations[r.target.id] || 0) - 20, -100, 100);
              gm.news.unshift("Arms embargo on " + r.target.name + " — their army weakens");
            });
            msg = "✅ Passed. " + r.target.name + " is embargoed — army −15%, relations −20, sanctions in force.";
          }
          else if (r.id === "peace") {
            pc.peaceUntil = ((liveGame() || {}).day || 0) + 30;
            applyMain(function (gm) {
              Object.keys(gm.relations).forEach(function (id) {
                if (id !== gm.countryId) gm.relations[id] = clampN((gm.relations[id] || 0) + 5, -100, 100);
              });
              gm.approval = clampN(gm.approval + 2, 0, 100);
              gm.news.unshift((empire ? "The " + terms().council : "The Security Council") + " prohibits new wars for 30 days");
            });
            msg = "✅ Passed. Wars are prohibited for 30 days. Relations +5 worldwide, approval +2.";
          }
          else if (r.id === "tribute") {
            var amt = 2400 + Math.round(Math.random() * 2400);
            applyMain(function (gm) { gm.treasury += toInternal(amt);
              gm.news.unshift("Council tribute of " + moneyLabel(toInternal(amt)) + " reaches the treasury"); });
            msg = "✅ Passed. Tribute of " + moneyLabel(toInternal(amt)) + " reaches your treasury.";
          }
          else {
            applyMain(function (gm) {
              gm.treasury += toInternal(1200); gm.approval = clampN(gm.approval + 3, 0, 100);
              Object.keys(gm.relations).forEach(function (id) {
                if (id !== gm.countryId) gm.relations[id] = clampN((gm.relations[id] || 0) + 3, -100, 100);
              });
              gm.news.unshift("Humanitarian aid package approved — the world approves");
            });
            msg = "✅ Passed. Aid " + moneyLabel(toInternal(1200)) + ", approval +3, relations +3 worldwide.";
          }
          sfx("fanfare");
        } else {
          applyMain(function (gm) { gm.approval = clampN(gm.approval - 1, 0, 100); });
          msg = "❌ Rejected. The " + (empire ? "courts" : "Council") + " will not back this — improve relations and try again.";
        }
        pc.council.unshift({ day: (g || {}).day || 0, title: r.title + (r.target ? " — " + r.target.name : ""), passed: passed });
        pc.council = pc.council.slice(0, 10); savePC();
        card.querySelector(".pc-result").innerHTML =
          '<div class="' + (passed ? "pc-ok" : "pc-warn") + '" style="margin-top:.5rem">' + esc(msg) + "</div>";
        renderLog(); refreshRail();
      });
      wrap.appendChild(card);
    });
    var cid2 = (liveGame() || {}).countryId || "";
    var laws = empire
      ? (cid2 === "ottoman"
        ? [{ id: "devsirme", real: "devsirme", name: "Devşirme Levy", desc: "+Janissary strength, −legitimacy with the provinces" },
           { id: "timar", real: "muster", name: "Timar Reform", desc: "+Sipahi loyalty, −treasury income" },
           { id: "guilds", real: "roads", name: "Guild Charters", desc: "+Trade income, −court control" },
           { id: "tolerance", real: "tolerance", name: "Millet Tolerance", desc: "+Stability in conquered lands, −zeal" }]
        : [{ id: "levy", real: "devsirme", name: "Household Levy", desc: "+Guard strength, −legitimacy with the provinces" },
           { id: "muster", real: "muster", name: "Feudal Muster", desc: "+Cavalry loyalty, −treasury income" },
           { id: "guilds", real: "roads", name: "Guild Charters", desc: "+Trade income, −court control" },
           { id: "tolerance", real: "tolerance", name: "Tolerance Edict", desc: "+Stability in conquered lands, −zeal" }])
      : [{ id: "conscription", real: "conscription", name: "Conscription", desc: "+Army size, −approval" },
         { id: "freetrade", real: "smallbiz", name: "Free Trade Act", desc: "+Trade income, −industry protection" },
         { id: "welfare", real: "welfare", name: "Welfare State", desc: "+Approval, −treasury" },
         { id: "press", real: "freepress", name: "Free Press", desc: "+Innovation, −stability in crises" }];
    var liveLaws = (liveGame() || {}).laws || [];
    pc.laws = laws.filter(function (l) { return liveLaws.includes(l.real); }).map(function (l) { return l.id; });
    var lawWrap = body.querySelector("#pc-laws");
    laws.forEach(function (law) {
      var on = pc.laws.indexOf(law.id) >= 0;
      var row = document.createElement("div");
      row.className = "pc-card";
      row.innerHTML = "<b>" + esc(law.name) + '</b> <span style="font-size:13px">' + esc(law.desc) + "</span>" +
        '<button class="pc-btn ' + (on ? "" : "teal") + '" type="button" style="float:right;padding:.4rem .85rem">' +
        (on ? "Repeal" : "Enact") + "</button><div style='clear:both'></div>";
      row.querySelector("button").addEventListener("click", function () {
        var i = pc.laws.indexOf(law.id), enacting = i < 0;
        if (enacting) pc.laws.push(law.id); else pc.laws.splice(i, 1);
        applyMain(function (gm) {
          gm.laws = gm.laws || [];
          var j = gm.laws.indexOf(law.real);
          if (enacting && j < 0) gm.laws.push(law.real);
          if (!enacting && j >= 0) gm.laws.splice(j, 1);
          gm.approval = clampN(gm.approval + (enacting ? 1 : -1), 0, 100);
          gm.stability = clampN((gm.stability || 62) + (enacting ? 1 : -1), 0, 100);
          if (enacting && (law.id === "conscription" || law.id === "devsirme")) gm.army = (gm.army || 0) + 2;
          gm.news.unshift((enacting ? "Law enacted: " : "Law repealed: ") + law.name);
          return (enacting ? "Enacted: " : "Repealed: ") + law.name + " — economy and approval now reflect it daily";
        });
        sfx("click"); savePC(); setTimeout(openCouncil, 90);
      });
      lawWrap.appendChild(row);
    });
    function renderLog() {
      body.querySelector("#pc-council-log").innerHTML = pc.council.length
        ? pc.council.map(function (c) {
            return '<p style="margin:.25rem 0;font-size:13px">Day ' + c.day + " · " + esc(c.title) +
              " — <b>" + (c.passed ? "passed" : "rejected") + "</b></p>";
          }).join("")
        : '<p style="font-size:13px;opacity:.75">No votes called yet.</p>';
    }
    renderLog();
  }

  /* ---------------- Inbox: dated requests ---------------- */
  function inboxItems() {
    var empire = era() === "empire", g = campaign(), day = (g || {}).day || 0;
    var list = targets();
    var items = [
      { id: "aid-" + Math.floor(day / 30), kind: "aid", from: (list[2] || list[0]).name, fromId: (list[2] || list[0]).id, day: day,
        title: empire ? "Petition for aid" : "Financial assistance request",
        body: (list[2] || list[0]).name + (empire
          ? " begs grain and coin after a failed harvest. Aid buys gratitude; refusal is remembered."
          : " requests emergency financial assistance. Confirm to send aid and win goodwill, or refuse and keep the treasury full."),
        cost: 1800 },
      { id: "trade-" + Math.floor(day / 30), kind: "trade", from: (list[1] || list[0]).name, fromId: (list[1] || list[0]).id, day: Math.max(0, day - 2),
        title: empire ? "Merchant offer" : "Trade offer",
        body: (list[1] || list[0]).name + (empire
          ? " offers silk and spice at a fair price if its merchants get safe passage."
          : " offers a discounted resource contract. Confirm to profit, refuse to stay independent."),
        cost: -1400 },
      { id: "vol-" + Math.floor(day / 45), kind: "volunteers", fromId: null, from: empire ? ((campaign()||{}).countryId === "ottoman" ? "Frontier beys" : "Frontier lords") : "Volunteer corps",
        day: Math.max(0, day - 4), title: empire ? "Volunteers for the host" : "Volunteers enlist",
        body: empire ? "Frontier horsemen offer their swords for your next campaign (+12 strength)."
                     : "Volunteers enlist for the next campaign (+12 strength).",
        cost: 0 }
    ];
    var _seenL = {};
    return items.filter(function (i) {
      if (pc.resolved[i.id]) return false;
      var key = i.id + "|" + i.title;
      if (_seenL[key]) return false;
      _seenL[key] = 1; return true;
    });
  }
  function openInbox() {
    var empire = era() === "empire";
    var art = empire ? MEDIA["art-04"] : MEDIA["art-03"];
    var items = inboxItems();
    var body = panel(empire ? "Letters & Petitions" : "Messages — Inbox",
      '<div class="pc-advisor">' + (art ? '<img alt="Your advisor" src="' + art + '">' : "") +
      "<div><b>" + (empire ? "The " + terms().advisor + ":" : "Chief of Staff:") + "</b> “" +
      (items.length ? items.length + (empire ? " letters await your seal." : " messages need your decision.")
                    : empire ? "No petitions, " + terms().address + ". The " + terms().court.toLowerCase() + " is quiet." : "Inbox zero, Mr. President.") +
      "”</div></div>" +
      '<div id="pc-inbox-list"></div>' +
      (pc.reports.length ? '<h3 style="margin:.8rem 0 .2rem">Battle reports</h3>' + pc.reports.filter(function (r, ix, arr) {
        return arr.findIndex(function (x) { return x.day === r.day && x.target === r.target && x.won === r.won; }) === ix;
      }).slice(0, 5).map(function (r) {
        return '<div class="pc-card" style="margin:.4rem 0">Day ' + r.day + " · " + esc(r.target) + " — <b>" +
          (r.won ? "VICTORY" : r.retreated ? "retreat" : "DEFEAT") + "</b> · losses " + fmt(r.myLoss) +
          " vs " + fmt(r.foeLoss) + " · +" + r.xp + " XP</div>";
      }).join("") : ""));
    var wrap = body.querySelector("#pc-inbox-list");
    items.forEach(function (item) {
      var card = document.createElement("div");
      card.className = "pc-card";
      card.innerHTML = "<b>" + esc(item.title) + "</b> · from " + esc(item.from) +
        ' <span style="opacity:.7;font-size:12px">day ' + item.day + "</span><br>" +
        '<span style="font-size:13.5px">' + esc(item.body) + "</span>" +
        (item.cost > 0 ? "<br><b>Cost: " + moneyLabel(toInternal(item.cost)) + "</b>"
          : item.cost < 0 ? "<br><b>Profit: " + moneyLabel(toInternal(-item.cost)) + "</b>" : "") +
        '<div style="margin-top:.55rem;display:flex;gap:.5rem;flex-wrap:wrap">' +
        '<button class="pc-btn teal" data-act="confirm" type="button">Confirm</button>' +
        '<button class="pc-btn" data-act="refuse" type="button">Refuse</button></div>' +
        '<div class="pc-result"></div>';
      card.querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () {
          var confirm = b.getAttribute("data-act") === "confirm";
          pc.resolved[item.id] = confirm ? "confirmed" : "refused";
          var msg;
          if (confirm) {
            if (item.kind === "volunteers") pc.volunteers = (pc.volunteers || 0) + 12;
            applyMain(function (gm) {
              gm.treasury -= toInternal(item.cost);
              if (item.fromId && gm.relations[item.fromId] !== undefined)
                gm.relations[item.fromId] = clampN(gm.relations[item.fromId] + (item.kind === "aid" ? 18 : 8), -100, 100);
              if (item.kind === "volunteers") gm.army = (gm.army || 0) + 1.5;
              if (item.kind === "aid") gm.approval = clampN(gm.approval + 1, 0, 100);
              gm.news.unshift(item.kind === "volunteers" ? "Volunteers join the host — army strength rises"
                : item.cost > 0 ? "Aid sent to " + item.from + " (" + moneyLabel(toInternal(item.cost)) + ")"
                : "Trade deal sealed with " + item.from + " — profit " + moneyLabel(toInternal(-item.cost)));
            });
            sfx("click");
            msg = item.kind === "volunteers" ? "✅ Volunteers join the host (+12 strength next battle, army +1.5)."
              : item.cost > 0 ? "✅ Aid sent (" + moneyLabel(toInternal(item.cost)) + "). " + item.from + " relations +18."
              : "✅ Deal sealed. Profit " + moneyLabel(toInternal(-item.cost)) + " to the treasury, relations +8.";
          } else {
            applyMain(function (gm) {
              if (item.fromId && gm.relations[item.fromId] !== undefined)
                gm.relations[item.fromId] = clampN(gm.relations[item.fromId] - 8, -100, 100);
            });
            msg = "Refused. " + item.from + " bows and withdraws — relations −8.";
          }
          savePC();
          card.querySelector(".pc-result").innerHTML =
            '<div class="' + (confirm ? "pc-ok" : "pc-warn") + '" style="margin-top:.5rem">' + esc(msg) + "</div>";
          card.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
          refreshRail();
        });
      });
      wrap.appendChild(card);
    });
  }

  /* ---------------- rail injection (only in game) ---------------- */
  var rail = document.createElement("div");
  rail.id = "pc-rail";
  rail.innerHTML =
    '<button type="button" id="pc-rail-war" class="rail-btn pc-rail-btn" aria-label="War Room — muster the host" title="War Room">⚔</button>' +
    '<button type="button" id="pc-rail-council" class="rail-btn pc-rail-btn" aria-label="Council" title="Council">🏛</button>' +
    '<button type="button" id="pc-rail-inbox" class="rail-btn pc-rail-btn" aria-label="Inbox — letters and petitions" title="Inbox">✉<span class="badge" id="pc-inbox-badge" style="display:none"></span></button>' +
    '<button type="button" id="pc-rail-sound" class="rail-btn pc-rail-btn" aria-label="Toggle era ambient sound" title="Era ambient sound">' + (pc.ambient ? "🔊" : "🔇") + "</button>";
  document.body.appendChild(rail);
  rail.querySelector("#pc-rail-war").addEventListener("click", function () {
    openDeferred(era() === "empire" ? "War Council" : "Military Command", function () { openWarRoom(); });
  });
  rail.querySelector("#pc-rail-council").addEventListener("click", function () {
    var _cb = document.getElementById("pc-rail-council");
    _cb.title = era() === "empire" ? terms().council : "United Nations";
    _cb.setAttribute("aria-label", _cb.title);
    openDeferred(era() === "empire" ? terms().council : "United Nations", openCouncil);
  });
  rail.querySelector("#pc-rail-inbox").addEventListener("click", function () {
    openDeferred(era() === "empire" ? "Letters & Petitions" : "Messages — Inbox", openInbox);
  });
  rail.querySelector("#pc-rail-sound").addEventListener("click", function () {
    var on = !pc.ambient;
    setAmbient(on);
    this.textContent = on ? "🔊" : "🔇";
    if (on) sfx("click");
  });

  /* ---- one war system: main Attack / Declare War routes into the War Room ---- */
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!btn || btn.closest(".pc-overlay, #pc-rail, #pc-loading")) return;
    var txt = (btn.textContent || "").trim();
    if (!/^(⚔\s*)?(Attack|Declare War)\b/.test(txt)) return;
    if (/Attack (Realm|Country)/.test(txt)) return; // navigation card -> country list
    if (!liveGame()) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    var list = targets(), found = null, node = btn;
    for (var depth = 0; depth < 6 && node && !found; depth++) {
      var hay = node.textContent || "";
      found = list.filter(function (t) { return hay.indexOf(t.name) >= 0; })
        .sort(function (a, b) { return b.name.length - a.name.length; })[0] || null;
      node = node.parentElement;
    }
    openDeferred(era() === "empire" ? "War Council" : "Military Command", function () {
      openWarRoom(found ? found.id : undefined);
    });
  }, true);
  var _railBadgeAt = 0, _railBadgeN = 0;
  function refreshRail() {
    var inGame = !!document.querySelector(".hud-bar") && !document.querySelector(".game-panel, #pc-loading, .pc-overlay") && !document.querySelector("button[aria-label='Loading — tap to continue']");
    rail.style.display = "none";
    ["pc-rail-war","pc-rail-council","pc-rail-inbox","pc-rail-sound"].forEach(function (id) {
      var b = document.getElementById(id); if (b) b.style.display = inGame ? "" : "none";
    });
    if (!inGame) return;
    var now = Date.now();
    if (now - _railBadgeAt > 2500) {
      _railBadgeAt = now;
      try { _railBadgeN = inboxItems().length; } catch (e) {}
    }
    var n = _railBadgeN;
    var badge = document.getElementById("pc-inbox-badge");
    if (badge) { badge.style.display = n ? "flex" : "none"; badge.textContent = n; }
    var councilBtn = document.getElementById("pc-rail-council");
    if (councilBtn) {
      councilBtn.title = era() === "empire" ? terms().council : "United Nations";
      councilBtn.setAttribute("aria-label", councilBtn.title);
    }
    /* ONE slim left rail: merge War Room/Council/Inbox/Ambient into the game rail */
    var host = document.querySelector('button[aria-label="Missions"]');
    if (host && host.parentElement) {
      ["pc-rail-war", "pc-rail-council", "pc-rail-inbox", "pc-rail-sound"].forEach(function (id) {
        var b = rail.querySelector("#" + id) || document.getElementById(id);
        if (b && b.parentElement !== host.parentElement) host.parentElement.appendChild(b);
      });
    }
  }
  new MutationObserver(function () { refreshRail(); })
    .observe(document.body, { childList: true, subtree: false });
  document.addEventListener("click", function () {
    setTimeout(refreshRail, 60); setTimeout(refreshRail, 340);
  }, true);
  setInterval(refreshRail, 1600);
  refreshRail();
  window.__SOVEREIGN_PASSC__ = { stamp: STAMP, openWarRoom: openWarRoom, openCouncil: openCouncil,
    openInbox: openInbox, perf: perfLog, applyMain: applyMain, liveGame: liveGame };
})();

