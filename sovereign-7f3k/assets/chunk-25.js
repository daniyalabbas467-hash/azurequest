
/* SOVEREIGN v-passc-18 — NUCLEAR declutter. One canvas.
   His second video: v17's transform-lock still showed label soup, giant
   cranes/palms sliding, duplicate Tibesti/Caucasus, oasis / river-port /
   fault / monsoon labels at every zoom. Verdict: the stacked overlay
   canvases (v13-v17) are DELETED ENTIRELY — code, labels, icons, timers.
   The older geographic overlays (sv6 season tint, sv8 ranges/rivers,
   sv9 straits/volcanoes, sv10 faith wash, sv11 fleets, sv12 detail) are
   switched off at their draw entry points too, and a CSS kill-switch
   below guarantees none can ever paint again. The map is now ONE canvas:
   painted terrain, borders, realm labels (once each, curved, collision-
   checked, hard cap 25 on screen), sea labels, capital flag pins, city
   dots + names at close zoom, armies on the march. Nothing else moves,
   because there is nothing else. No oasis, river port, fault, monsoon,
   current, delta, ice road, crane, palm or leader-line label/icon at
   ANY zoom. Pan/pinch is the core canvas's single transform, so every
   label is glued to the land by construction.
   Kept from the deleted blocks (non-map only): 1939/1947 balance,
   advisor-briefing snooze + fat targets, rankings tap-to-fly,
   save-code import whitespace strip.
   10 WRONG: 1 nine timers, nine lags; 2 transform-lock kept the soup,
   just glued it; 3 duplicate range names from core + overlays;
   4 minor labels gated at region zoom; 5 giant cranes/palms;
   6 oasis/port/fault/monsoon names at world zoom; 7 season tint +
   cirrus drifting over the land; 8 faith wash lagging the borders;
   9 fleet/detail layers redrawing on their own clocks;
   10 no hard cap on labels per screen.
   10 BETTER: 1 one canvas, one transform; 2 v13-v17 code deleted;
   3 older overlays off + CSS kill-switch; 4 realm label once, curved;
   5 collision cap 25 labels/screen; 6 sea labels survive to close zoom;
   7 capital flag pins + close-zoom cities only; 8 mountain/port-anchor
   clutter stripped from the core draw; 9 balance/briefing/rankings
   fixes preserved; 10 cache-busted assets + v18 stamp. */
(function () {
  "use strict";
  /* CSS kill-switch: no overlay canvas can paint, whatever calls it */
  var style = document.createElement("style");
  style.id = "sv18-one-canvas";
  style.textContent =
    "#sv6-overlay,#sv8-overlay,#sv9-overlay,#sv10-overlay,#sv11-overlay," +
    "#sv12-overlay,#sv13-overlay,#sv14-overlay,#sv15-overlay,#sv16-overlay," +
    "#sv15-mini{display:none!important}";
  document.head.appendChild(style);
  ["sv13-overlay", "sv14-overlay", "sv15-overlay", "sv16-overlay", "sv15-mini"]
    .forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.remove();
    });

  function bridge() { return window.__SOVEREIGN_BRIDGE__ || null; }
  function game() { var b = bridge(); try { return b && b.get ? b.get() : null; } catch (e) { return null; } }
  function packs() { var b = bridge(); return (b && b.packs) || window.C3 || {}; }
  function packOf(g) { return g ? packs()[g.packId] || null : null; }
  function capital(packId, id) { try { return window.y1(packId, id); } catch (e) { return ["Capital", 0, 0]; } }
  function byId(pack, id) { return pack && pack.countries ? pack.countries.find(function (c) { return c.id === id; }) : null; }

  /* 1939 / 1947 balance (preserved from v14, applied once) */
  function balance() {
    var P = packs(), done = 0;
    function tune(pid, id, pop, gdp, army) {
      var c = byId(P[pid], id); if (!c) return;
      if (!c._sv14bal) {
        if (pop != null) c.pop = pop;
        if (gdp != null) c.gdp = gdp;
        if (army != null) c.army = army;
        c._sv14bal = 1;
      }
      done++;
    }
    tune("e1939", "germany", null, null, 126);
    tune("e1939", "france", null, null, 84);
    tune("e1939", "uk", null, null, 82);
    tune("e1939", "poland", null, null, 62);
    tune("e1939", "finland", null, null, 36);
    tune("e1939", "japan", null, null, 92);
    tune("e1939", "india", null, 620, null);
    tune("e1939", "china", null, null, 88);
    tune("e1947", "usa", null, 4300, null);
    tune("e1947", "uk", null, 1650, null);
    tune("e1947", "russia", null, null, 142);
    tune("e1947", "pakistan", null, 260, null);
    tune("e1947", "india", null, null, 56);
    tune("e1947", "germany", null, null, 14);
    tune("e1947", "japan", null, null, 12);
    tune("e1947", "china", null, null, 86);
    return done;
  }

  /* advisor briefing: fat targets + idle snooze (preserved from v13) */
  var briefingSeenAt = 0, briefingKey = "";
  function fixBriefing() {
    var dlg = document.querySelector('[role="dialog"][aria-label="Advisor briefing"],[role="dialog"][aria-label="Advisor tutorial"]');
    if (!dlg) { briefingKey = ""; briefingSeenAt = 0; return; }
    var txt = (dlg.textContent || "").slice(0, 120);
    if (txt !== briefingKey) { briefingKey = txt; briefingSeenAt = Date.now(); }
    dlg.querySelectorAll("button").forEach(function (b) {
      if (!b.dataset.sv18) {
        b.dataset.sv18 = "1";
        b.style.minHeight = "46px"; b.style.minWidth = "76px";
        b.style.fontSize = "15px"; b.style.touchAction = "manipulation";
        b.addEventListener("pointerdown", function () { briefingSeenAt = Date.now(); }, { passive: true });
      }
    });
    if (Date.now() - briefingSeenAt > 22000) {
      var btns = Array.prototype.slice.call(dlg.querySelectorAll("button"));
      var later = btns.find(function (b) { return /later|end|close|dismiss/i.test(b.textContent || ""); });
      briefingSeenAt = Date.now();
      if (later) later.click();
    }
  }

  /* rankings rows tap-to-fly (preserved from v13) */
  function fixRankings() {
    var rows = document.querySelectorAll(".sv12-modal .sv12-row");
    if (!rows.length) return;
    var g = game(), pack = packOf(g);
    if (!g || !pack) return;
    rows.forEach(function (row) {
      if (row.dataset.sv18rank) return;
      var rowText = row.textContent || "";
      if (!/^#\d+/.test(rowText.trim())) return;
      var c = pack.countries.slice().sort(function (a, b) { return b.name.length - a.name.length; })
        .find(function (x) { return rowText.indexOf(x.name) >= 0; });
      if (!c) return;
      row.dataset.sv18rank = c.id;
      row.style.cursor = "pointer";
      row.title = "Tap to fly to " + c.name + "'s capital";
      var hint = document.createElement("small");
      hint.textContent = "🗺 Tap to fly to its capital";
      row.appendChild(hint);
      row.addEventListener("click", function () {
        var cp = capital(g.packId, c.id);
        var modal = document.querySelector(".sv12-modal");
        if (modal) modal.remove();
        var api = window.__SV_MAP_API__;
        if (api && api.focus && cp[1]) {
          var cam = api.camera ? api.camera() : { z: 6 };
          api.focus(cp[1], cp[2], Math.max(cam.z || 6, 6.5));
        }
        if (api && api.tapCentre) setTimeout(function () { try { api.tapCentre(); } catch (e) {} }, 650);
      });
    });
  }

  /* save-code import: strip whitespace (preserved from v14) */
  function fixImportBox() {
    var ta = document.getElementById("sv11-import");
    if (!ta || ta.dataset.sv18) return;
    ta.dataset.sv18 = "1";
    ta.addEventListener("input", function () {
      var clean = ta.value.replace(/\s+/g, "");
      if (clean !== ta.value) ta.value = clean;
    });
  }

  var balanceTries = 0;
  var timer = setInterval(function () {
    if (document.hidden) return;
    try {
      if (balanceTries < 20 && balance() >= 16) balanceTries = 20;
      else balanceTries++;
    } catch (e) {}
    try { fixBriefing(); } catch (e) {}
    try { fixRankings(); } catch (e) {}
    try { fixImportBox(); } catch (e) {}
  }, 500);
  try { balance(); } catch (e) {}

  window.__SOVEREIGN_PASSC18__ = {
    stamp: "v-passc-18",
    oneCanvas: true,
    labelCap: 25,
    overlaysDeleted: ["sv13", "sv14", "sv15", "sv16", "sv17"],
    overlaysOff: ["sv6", "sv8", "sv9", "sv10", "sv11", "sv12"],
    balance: balance
  };
})();
