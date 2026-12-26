
/* SOVEREIGN v-passc-17 — Loop 17: ONE CAMERA, locked labels, declutter.
   His video (1299, iPhone): label soup at region zoom and names/things
   swimming, freezing then jumping at different times while swiping.
   Root cause: the base map pans instantly every frame, but nine stacked
   overlay canvases (v8-v16) each redrew on their own 180-700ms timer, so
   every layer lagged the land by a different amount and caught up with a
   jump. Fix: this layer records the camera each overlay was drawn with
   (every overlay draw begins with a full clearRect) and, on every
   animation frame, CSS-transforms each overlay by the exact camera delta
   since its draw — translate + scale about screen centre, the same math
   the overlays use to project lon/lat. Labels, ships, caravans, weather
   and fronts now move pixel-locked with the geography during pan and
   pinch; when a layer redraws, its transform resets to identity in the
   same task, so there is no flash, trail or ghost. sv6 is excluded: its
   season tint and cirrus are screen-space and it already redraws at
   120ms. Minimap canvases are excluded. Screen-fixed art that could not
   ride the transform (v10 faith legend, v12 compass, v13 season badge —
   the badge also duplicated the HUD season pill) was removed.
   Declutter (zoom z = px per degree, 1.1-42): world z<3.2 realms +
   oceans; region 3.2-9 adds seas, major ranges, desert/steppe names,
   leading capitals; close z>9-13 cities, province dots, river names,
   straits minor, oases, river ports, cranes, locks, ice roads, monsoon
   arrows; deep z>14-17 province/river-port/oasis/ice-road/monsoon/
   current/fault/forest/delta/volcano labels. Duplicate label owners
   killed: v9 straits + volcano names (v15 owns them), v8 river names
   below close zoom. Icon sizes capped smaller (cranes, oases, river
   ports, ships, camels, grass blades); Savanna grass field shrunk off
   the Mozambique Channel. Overlay catch-up intervals shortened
   (480/520/550/700 -> 260/280/300/350ms) so pinch stretch is brief.
   Label caps: leading capitals 5/8/12/16 by zoom, province labels
   12/8/5 by perf tier, city labels 14, all collision-checked per layer.
   10 WRONG: 1 nine timers, nine different lags; 2 minor labels gated at
   z>5-6.5 so region zoom showed close-zoom soup; 3 duplicate straits,
   volcano and river names from two layers each; 4 province labels at
   region zoom shouting over realm names; 5 cranes/oases/ports drawn at
   region zoom, huge; 6 grass streaks over the Mozambique Channel;
   7 season badge duplicated the HUD pill; 8 compass/legend screen-fixed
   inside geographic canvases; 9 animated ships/dots jumped on redraw
   instead of riding the land; 10 capital labels 22 at region zoom.
   10 BETTER: 1 one camera transform for all geographic overlays;
   2 labels locked during pan/pinch, no swimming; 3 strict zoom tiers
   above; 4 single owner per label family; 5 smaller capped icons;
   6 grass field back on land; 7 HUD-only season; 8 no screen-fixed art
   in map canvases; 9 ships/caravans/weather glued to geography;
   10 faster catch-up redraws, terrain beauty kept. */
(function () {
  "use strict";
  var IDS = {
    "sv8-overlay": 1, "sv9-overlay": 1, "sv10-overlay": 1,
    "sv11-overlay": 1, "sv12-overlay": 1, "sv13-overlay": 1,
    "sv14-overlay": 1, "sv15-overlay": 1, "sv16-overlay": 1
  };
  var drawn = {}; /* id -> camera the layer was last drawn with */
  function cam() {
    var api = window.__SV_MAP_API__;
    try { return api && api.camera ? api.camera() : null; } catch (e) { return null; }
  }
  var proto = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (proto && proto.clearRect && !proto.__sv17) {
    var origClear = proto.clearRect;
    proto.clearRect = function (x, y, w, h) {
      try {
        var id = this.canvas && this.canvas.id;
        if (id && IDS[id] && w >= window.innerWidth * 0.9 && h >= window.innerHeight * 0.9) {
          var c = cam();
          if (c) drawn[id] = { lon: c.lon, lat: c.lat, z: c.z };
          if (this.canvas.style.transform) this.canvas.style.transform = "";
        }
      } catch (e) {}
      return origClear.apply(this, arguments);
    };
    proto.__sv17 = true;
  }
  var lastT = {}, lastVis = {};
  function frame() {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    var c = cam();
    if (!c) return;
    /* a modal/panel/loading screen pauses overlay redraws in several
       layers; never let stale content ride the transform over it */
    var blocked = !!document.querySelector(
      '.pc-overlay,button[aria-label="Loading \u2014 tap to continue"]');
    if (!blocked) {
      var dlgs = document.querySelectorAll('[role="dialog"]');
      for (var di = 0; di < dlgs.length; di++) {
        var r = dlgs[di].getBoundingClientRect();
        if (r.width > window.innerWidth * 0.6 && r.height > window.innerHeight * 0.6) {
          blocked = true; break;
        }
      }
    }
    for (var id in IDS) {
      var el = document.getElementById(id);
      if (!el || el.style.display === "none") continue;
      var d0 = drawn[id];
      if (!d0 || !d0.z) continue;
      /* same projection the overlays draw with:
         x = W/2 + (lon - cam.lon) * z,  y = H/2 - (lat - cam.lat) * z */
      var dx = (d0.lon - c.lon) * c.z;
      var dy = (c.lat - d0.lat) * c.z;
      var sc = c.z / d0.z;
      var t = (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05 && Math.abs(sc - 1) < 0.0005)
        ? ""
        : "translate(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px) scale(" + sc.toFixed(5) + ")";
      if (lastT[id] !== t) {
        lastT[id] = t;
        el.style.transformOrigin = "50% 50%";
        el.style.transform = t;
      }
      /* stale-layer guard: extreme scale means this layer has not
         redrawn through a big zoom; hide it until it catches up
         instead of showing giant stretched glyphs */
      var vis = (blocked || sc > 2.2 || sc < 0.45) ? "hidden" : "";
      if (lastVis[id] !== vis) { lastVis[id] = vis; el.style.visibility = vis; }
    }
  }
  requestAnimationFrame(frame);
  window.__SOVEREIGN_PASSC17__ = {
    stamp: "v-passc-17",
    layers: Object.keys(IDS),
    drawn: function () { return drawn; },
    camera: cam
  };
})();
