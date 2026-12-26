
/* SOVEREIGN v-passc-5 — living hosts layer.
   Terra incognita cartography, curved realm labels, War Room deployment
   map + march risk + chance breakdown, diplomacy consequence previews,
   treasury mini-ledger, chip overflow expand, rail label toggle,
   richer era music. No animation loops; observers are throttled and
   only act when their panel is actually on screen. */
(function () {
  "use strict";

  /* ---------- curved realm labels along the land ---------- */
  window.__SV_CURVED__ = function (d, L, x, y) {
    var text = L.text, size = L.size || 12;
    var bend = 0;
    for (var i = 0; i < text.length; i++) bend = (bend * 31 + text.charCodeAt(i)) % 997;
    var arc = ((bend % 7) - 3) * 0.011; /* gentle, realm-specific curve */
    var widths = [], total = 0;
    for (i = 0; i < text.length; i++) { var w = d.measureText(text[i]).width; widths.push(w); total += w; }
    var cursor = -total / 2;
    d.save(); d.translate(x, y);
    for (i = 0; i < text.length; i++) {
      var cx = cursor + widths[i] / 2;
      var cy = -arc * cx * cx * 0.055;
      var ang = -arc * cx * 0.11;
      d.save(); d.translate(cx, cy); d.rotate(ang);
      d.lineWidth = Math.max(3.4, size * 0.24);
      d.strokeStyle = "rgba(255,250,230,0.98)"; d.lineJoin = "round";
      d.strokeText(text[i], 0, 0); d.fillText(text[i], 0, 0);
      d.restore();
      cursor += widths[i];
    }
    d.restore();
  };

  /* ---------- terra incognita: monsters, cartouche, unknown routes ---------- */
  function serpent(d, x, y, s, flip) {
    d.save(); d.translate(x, y); d.scale(flip * s, s);
    d.strokeStyle = "rgba(122,90,40,0.78)"; d.lineWidth = 2.6; d.lineCap = "round";
    for (var i = 0; i < 3; i++) {
      d.beginPath(); d.arc(-26 + i * 24, 2, 13 - i * 2, Math.PI * 1.05, Math.PI * 1.95); d.stroke();
      d.beginPath(); d.moveTo(-38 + i * 24, 4);
      d.quadraticCurveTo(-26 + i * 24, -3, -14 + i * 24, 4); d.stroke();
    }
    /* neck + head */
    d.beginPath(); d.moveTo(34, 2); d.quadraticCurveTo(46, -16, 40, -30); d.stroke();
    d.fillStyle = "rgba(122,90,40,0.85)";
    d.beginPath(); d.moveTo(34, -34); d.lineTo(50, -30); d.lineTo(42, -24); d.lineTo(33, -27);
    d.closePath(); d.fill();
    d.beginPath(); d.moveTo(38, -34); d.lineTo(34, -42); d.lineTo(42, -36); d.closePath(); d.fill();
    d.fillStyle = "rgba(248,238,212,0.95)";
    d.beginPath(); d.arc(41, -30.5, 1.7, 0, 7); d.fill();
    /* fins + spray */
    d.strokeStyle = "rgba(122,90,40,0.6)"; d.lineWidth = 2;
    [-26, -2, 22].forEach(function (fx) {
      d.beginPath(); d.moveTo(fx, -10); d.lineTo(fx + 5, -19); d.lineTo(fx + 9, -10); d.stroke();
    });
    d.strokeStyle = "rgba(122,90,40,0.45)";
    for (var j = 0; j < 4; j++) {
      d.beginPath(); d.moveTo(-44 + j * 8, 8);
      d.quadraticCurveTo(-40 + j * 8, 5, -36 + j * 8, 8); d.stroke();
    }
    d.restore();
  }
  function kraken(d, x, y, s) {
    d.save(); d.translate(x, y); d.scale(s, s);
    d.strokeStyle = "rgba(122,90,40,0.75)"; d.lineWidth = 3; d.lineCap = "round";
    [-30, -14, 14, 30].forEach(function (tx, i) {
      d.beginPath(); d.moveTo(tx * 0.4, 0);
      d.quadraticCurveTo(tx, -16 - (i % 2) * 7, tx * 1.25, -4 + (i % 2) * 9); d.stroke();
      d.beginPath(); d.arc(tx * 1.25, -6 + (i % 2) * 9, 4.4, 0.4, 5.4); d.stroke();
    });
    d.fillStyle = "rgba(122,90,40,0.8)";
    d.beginPath(); d.ellipse(0, -6, 13, 10, 0, Math.PI, 0); d.fill();
    d.fillStyle = "rgba(248,238,212,0.95)";
    [-5, 5].forEach(function (ex) { d.beginPath(); d.arc(ex, -8, 2, 0, 7); d.fill(); });
    d.restore();
  }
  function compassRose(d, x, y, r) {
    d.save(); d.translate(x, y);
    d.strokeStyle = "rgba(122,90,40,0.65)"; d.lineWidth = 1.3;
    d.beginPath(); d.arc(0, 0, r, 0, 7); d.stroke();
    d.beginPath(); d.arc(0, 0, r * 0.72, 0, 7); d.stroke();
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * Math.PI * 2, len = i % 4 === 0 ? r : i % 2 === 0 ? r * 0.66 : r * 0.4;
      d.fillStyle = i % 2 ? "rgba(122,90,40,0.35)" : "rgba(122,90,40,0.8)";
      d.beginPath();
      d.moveTo(Math.cos(a) * len, Math.sin(a) * len);
      d.lineTo(Math.cos(a + 0.16) * r * 0.16, Math.sin(a + 0.16) * r * 0.16);
      d.lineTo(Math.cos(a - 0.16) * r * 0.16, Math.sin(a - 0.16) * r * 0.16);
      d.closePath(); d.fill();
    }
    d.fillStyle = "rgba(90,64,24,0.9)";
    d.font = "800 " + Math.round(r * 0.52) + "px Cinzel, Georgia, serif";
    d.textAlign = "center"; d.textBaseline = "middle";
    d.fillText("N", 0, -r - r * 0.34);
    d.restore();
  }
  window.__SV_TERRA__ = function (d, X, Y, z, W, H) {
    function on(lon, lat, m) {
      var x = X(lon), y = Y(lat);
      return x > 70 && x < W - 30 && y > 74 && y < H - 100 ? [x, y] : null;
    }
    var s = Math.min(1.25, 0.55 + z * 0.09);
    var p;
    if ((p = on(-52, 14))) serpent(d, p[0], p[1], s, 1);
    if ((p = on(-96, -6))) serpent(d, p[0], p[1], s * 0.9, -1);
    if ((p = on(-72, -42))) kraken(d, p[0], p[1], s);
    if ((p = on(128, -34))) serpent(d, p[0], p[1], s * 0.85, 1);
    if ((p = on(-118, 52))) compassRose(d, p[0], p[1], 26 * s);
    if ((p = on(-44, -24))) compassRose(d, p[0], p[1], 20 * s);
    /* unknown routes: dashed guesses ending in ? */
    d.save();
    d.strokeStyle = "rgba(122,90,40,0.55)"; d.lineWidth = 1.7; d.setLineDash([6, 6]);
    [[-30, 38, -66, 30, -84, 40], [-28, 8, -50, -6, -62, -20], [-32, -30, -48, -38, -58, -34]]
      .forEach(function (r) {
        var a = [X(r[0]), Y(r[1])], b = [X(r[2]), Y(r[3])], c = [X(r[4]), Y(r[5])];
        if (c[0] < 60 || c[0] > W || c[1] < 60 || c[1] > H - 80) return;
        d.beginPath(); d.moveTo(a[0], a[1]);
        d.quadraticCurveTo(b[0], b[1], c[0], c[1]); d.stroke();
        d.setLineDash([]);
        d.fillStyle = "rgba(90,64,24,0.9)";
        d.font = "900 " + Math.round(15 * s) + "px Cinzel, Georgia, serif";
        d.textAlign = "center"; d.textBaseline = "middle";
        d.fillText("?", c[0] + 10, c[1] - 4);
        d.setLineDash([6, 6]);
      });
    d.restore();
    /* cartouche */
    if ((p = on(-88, 26)) && z > 1.6) {
      var w = 196 * s, h = 64 * s, x = p[0] - w / 2, y = p[1] - h / 2;
      d.save();
      d.fillStyle = "rgba(248,238,212,0.92)";
      d.strokeStyle = "rgba(122,90,40,0.9)"; d.lineWidth = 2;
      d.beginPath(); d.roundRect(x, y, w, h, 7); d.fill(); d.stroke();
      d.lineWidth = 0.9; d.beginPath(); d.roundRect(x + 4, y + 4, w - 8, h - 8, 5); d.stroke();
      [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(function (c) {
        d.beginPath(); d.arc(c[0], c[1], 4.4 * s, 0, 7);
        d.fillStyle = "rgba(201,162,39,0.95)"; d.fill();
        d.strokeStyle = "rgba(122,90,40,0.9)"; d.stroke();
      });
      d.fillStyle = "#5a4018"; d.textAlign = "center"; d.textBaseline = "middle";
      d.font = "900 " + Math.round(14.5 * s) + "px Cinzel, Georgia, serif";
      d.fillText("TERRA INCOGNITA", p[0], y + h * 0.34);
      d.font = "italic 700 " + Math.round(10.5 * s) + "px Georgia, serif";
      d.fillText("no court knows these shores", p[0], y + h * 0.68);
      d.restore();
    }
  };

  /* ---------- shared helpers ---------- */
  function game() {
    var b = window.__SOVEREIGN_BRIDGE__;
    if (b && b.get && b.get()) return b.get();
    try {
      var saves = JSON.parse(localStorage.getItem("sovereign-homescreen-saves-v1") || "{}");
      var best = null;
      Object.keys(saves).forEach(function (k) {
        if (!best || String(saves[k].updatedAt) > String(best.updatedAt)) best = saves[k];
      });
      return best && best.state ? JSON.parse(best.state) : null;
    } catch (e) { return null; }
  }
  function pack() {
    var b = window.__SOVEREIGN_BRIDGE__, g = game();
    return b && b.packs && g ? b.packs[g.packId] : null;
  }
  function money(v) {
    var b = window.__SOVEREIGN_BRIDGE__, p = pack(), g = game();
    if (b && b.money && p) return b.money(p, v, g && g.countryId);
    return Math.round(v * 1000).toLocaleString("en-US");
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var css = document.createElement("style");
  css.textContent = [
    ".sv5-card{background:linear-gradient(180deg,#fff8e2,#f3e3ba);border:1.5px solid #c9a227;border-radius:14px;padding:.6rem .75rem;margin:.55rem 0;color:#33270e;box-shadow:0 4px 14px rgba(60,40,4,.22)}",
    ".sv5-card h4{margin:.05rem 0 .4rem;font-family:Cinzel,Georgia,serif;font-size:.92rem;letter-spacing:.03em}",
    ".sv5-bar{display:flex;align-items:center;gap:.45rem;font-size:12px;font-weight:700;margin:.22rem 0}",
    ".sv5-bar .lab{flex:0 0 8.6rem}.sv5-bar .track{flex:1;height:9px;border-radius:99px;background:rgba(90,64,24,.18);overflow:hidden}",
    ".sv5-bar .fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#8a6d14,#c9a227)}",
    ".sv5-bar .fill.bad{background:linear-gradient(90deg,#b03a2e,#e67e22)}",
    ".sv5-bar .fill.good{background:linear-gradient(90deg,#0e7a5f,#1d9e80)}",
    ".sv5-bar .val{flex:0 0 3.2rem;text-align:right}",
    "#sv5-deploy{width:100%;height:auto;display:block;border-radius:12px;border:1.5px solid #a8842c}",
    ".sv5-delta{display:block;margin-top:.3rem;font-size:11px;font-weight:800;line-height:1.35;color:#5a4018;background:rgba(246,220,138,.55);border:1px solid rgba(168,132,44,.55);border-radius:8px;padding:.24rem .42rem}",
    ".sv5-delta .up{color:#0e7a5f}.sv5-delta .down{color:#b03a2e}",
    ".res-pill[title='Treasury']{cursor:pointer}",
    ".res-pill[title='Treasury']:active{transform:scale(.96)}",
    "#sv5-ledger{position:fixed;inset:0;z-index:240;background:rgba(3,20,17,.55);display:flex;align-items:flex-start;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 3.4rem) .8rem 1rem}",
    "#sv5-ledger .sheet{width:min(26rem,100%);max-height:82dvh;overflow:auto;background:linear-gradient(180deg,#fff8e2,#f0dcab);border:2px solid #c9a227;border-radius:18px;padding:1rem 1.05rem;color:#33270e;box-shadow:0 22px 60px rgba(0,0,0,.55);font-family:Georgia,serif}",
    "#sv5-ledger h3{margin:.1rem 0 .55rem;font-family:Cinzel,Georgia,serif;font-size:1.12rem}",
    "#sv5-ledger .row{display:flex;justify-content:space-between;gap:1rem;padding:.3rem 0;border-bottom:1px dashed rgba(122,90,40,.35);font-size:.92rem;font-weight:700}",
    "#sv5-ledger .row.total{border-bottom:none;border-top:2px solid #c9a227;margin-top:.35rem;padding-top:.5rem;font-size:1rem}",
    "#sv5-ledger .neg{color:#b03a2e}#sv5-ledger .pos{color:#0e7a5f}",
    "#sv5-ledger button{margin-top:.8rem;width:100%;padding:.65rem;border-radius:12px;border:1.5px solid #8a6d14;background:linear-gradient(180deg,#14685a,#06302a);color:#f6dc8a;font-weight:900;font-size:.95rem}",
    ".sv5-chip-extra{animation:sv5in .18s ease-out both}",
    "@keyframes sv5in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}",
    "body.sv5-rail-labels .rail-btn{height:auto!important;min-height:2.55rem;flex-direction:column;gap:1px;padding:.28rem .1rem!important}",
    ".sv5-rail-lab{display:none;font-size:8px;font-weight:900;letter-spacing:.02em;line-height:1;text-align:center;max-width:3.4rem}",
    "body.sv5-rail-labels .sv5-rail-lab{display:block}",
    "@media (prefers-reduced-motion:reduce){.sv5-chip-extra{animation:none}}"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------- War Room: deployment map, march risk, chance why ---------- */
  function terrainOf(name) {
    var n = (name || "").toLowerCase();
    if (/constantinople|byzant|rhodes|venice|wall/.test(n))
      return { label: "Sea walls & straits", risk: 34, chance: -14, note: "Walls and water do half the defending. Bombards and galleys earn their pay here." };
    if (/egypt|arab|mamluk|levant|syria|jerusalem/.test(n))
      return { label: "Desert & river", risk: 30, chance: -8, note: "Heat and thirst march with you. Water skins and grain decide more than swords." };
    if (/hungary|albania|wallachia|persia|safavid|georgia|armenia/.test(n))
      return { label: "Mountains & passes", risk: 28, chance: -10, note: "Passes choke a host into a column. Ambush country — scouts ahead, always." };
    if (/steppe|horde|moscow|poland|lithuania|qara|aq qoyunlu|timur/.test(n))
      return { label: "Open steppe", risk: 18, chance: -4, note: "Horse country. Supply wagons crawl while raiders circle the flanks." };
    if (/india|delhi|lodi|babur/.test(n))
      return { label: "River plains", risk: 16, chance: -3, note: "Rich plains feed an army — and every ford is a battle waiting." };
    if (/france|england|castile|portugal|habsburg|austria|italy|papal/.test(n))
      return { label: "Fortified heartland", risk: 22, chance: -9, note: "Castles on every hill. Each one left behind you is a knife at your supply line." };
    return { label: "Mixed country", risk: 15, chance: -4, note: "Roads, rivers and villages — a fair march if the wagons keep up." };
  }
  function drawDeployment(cv, youStr, foeStr, foeName, terrain) {
    var d = cv.getContext("2d"), W = cv.width, H = cv.height;
    var g = d.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#e9d9ae"); g.addColorStop(0.55, "#dcc488"); g.addColorStop(1, "#c8ab68");
    d.fillStyle = g; d.fillRect(0, 0, W, H);
    /* contour hills */
    d.strokeStyle = "rgba(122,90,40,0.4)"; d.lineWidth = 1.6;
    [[0.16, 0.2, 90], [0.3, 0.14, 64], [0.78, 0.18, 96], [0.64, 0.1, 58], [0.5, 0.88, 110]].forEach(function (h) {
      for (var r = 1; r <= 3; r++) {
        d.beginPath();
        d.ellipse(h[0] * W, h[1] * H, h[2] * r / 3, h[2] * 0.42 * r / 3, 0, 0, 7);
        d.stroke();
      }
    });
    /* river between the hosts */
    d.strokeStyle = "rgba(46,110,150,0.85)"; d.lineWidth = 9; d.lineCap = "round";
    d.beginPath(); d.moveTo(W * 0.52, -8);
    d.bezierCurveTo(W * 0.44, H * 0.3, W * 0.6, H * 0.62, W * 0.5, H + 8); d.stroke();
    d.strokeStyle = "rgba(190,225,245,0.8)"; d.lineWidth = 2.6;
    d.beginPath(); d.moveTo(W * 0.52, -8);
    d.bezierCurveTo(W * 0.44, H * 0.3, W * 0.6, H * 0.62, W * 0.5, H + 8); d.stroke();
    /* road + ford */
    d.strokeStyle = "rgba(90,64,24,0.65)"; d.lineWidth = 3; d.setLineDash([8, 6]);
    d.beginPath(); d.moveTo(W * 0.04, H * 0.56);
    d.quadraticCurveTo(W * 0.5, H * 0.46, W * 0.96, H * 0.52); d.stroke();
    d.setLineDash([]);
    /* hosts: blocks sized by strength */
    function host(cx, str, col, flip, label) {
      var blocks = Math.max(3, Math.min(9, Math.round(str / 14)));
      for (var i = 0; i < blocks; i++) {
        var bx = cx + (i % 3 - 1) * 44 * flip, by = H * 0.3 + Math.floor(i / 3) * 52;
        d.save(); d.translate(bx, by);
        d.fillStyle = "rgba(60,40,10,0.25)";
        d.beginPath(); d.ellipse(0, 16, 22, 5, 0, 0, 7); d.fill();
        if (window.__SV_SPRITE__) {
          window.__SV_SPRITE__(d, "war", true, 0, 2, 1.05, flip, i * 1.7, [0, 0], [10, 0]);
        } else {
          for (var f = -1; f <= 1; f++) {
            var fx = f * 13;
            d.strokeStyle = "#4a3418"; d.lineWidth = 2.2;
            d.beginPath(); d.moveTo(fx + 6 * flip, 12); d.lineTo(fx + 10 * flip, -20); d.stroke();
            d.fillStyle = col;
            d.beginPath(); d.moveTo(fx - 5, 13); d.lineTo(fx - 4, -6); d.lineTo(fx + 4, -6); d.lineTo(fx + 5, 13); d.closePath(); d.fill();
            d.fillStyle = "#e0ac69"; d.beginPath(); d.arc(fx, -10, 4.4, 0, 7); d.fill();
            d.fillStyle = "#8a8f96"; d.beginPath(); d.arc(fx, -12, 4.6, Math.PI, 0); d.fill();
            d.fillStyle = col; d.beginPath(); d.ellipse(fx - 6 * flip, 2, 4, 7, 0, 0, 7); d.fill();
            d.strokeStyle = "#f6dc8a"; d.lineWidth = 1.2; d.stroke();
          }
        }
        d.restore();
      }
      /* standard */
      d.strokeStyle = "#3a2a10"; d.lineWidth = 3;
      d.beginPath(); d.moveTo(cx, H * 0.3 - 18); d.lineTo(cx, H * 0.3 - 66); d.stroke();
      d.fillStyle = col;
      d.beginPath(); d.moveTo(cx, H * 0.3 - 66);
      d.quadraticCurveTo(cx + 26 * flip, H * 0.3 - 60, cx + 44 * flip, H * 0.3 - 64);
      d.quadraticCurveTo(cx + 26 * flip, H * 0.3 - 50, cx, H * 0.3 - 46);
      d.closePath(); d.fill();
      d.strokeStyle = "#c9a227"; d.lineWidth = 1.6; d.stroke();
      d.fillStyle = "#33270e"; d.textAlign = "center"; d.textBaseline = "middle";
      d.font = "900 17px Cinzel, Georgia, serif";
      d.fillText(label, cx, H * 0.3 - 84);
      d.font = "800 14px Georgia, serif";
      d.fillText("strength " + Math.round(str), cx, H * 0.86);
    }
    host(W * 0.24, youStr, "#0e7a5f", 1, "YOUR HOST");
    host(W * 0.76, foeStr, "#a93226", -1, (foeName || "ENEMY").toUpperCase().slice(0, 22));
    /* advance arrows */
    d.strokeStyle = "rgba(14,122,95,0.9)"; d.lineWidth = 4; d.lineCap = "round";
    [0.36, 0.52, 0.68].forEach(function (fy) {
      d.beginPath(); d.moveTo(W * 0.37, H * fy);
      d.quadraticCurveTo(W * 0.46, H * (fy - 0.03), W * 0.55, H * fy); d.stroke();
      d.beginPath(); d.moveTo(W * 0.55, H * fy);
      d.lineTo(W * 0.52, H * fy - 8); d.moveTo(W * 0.55, H * fy);
      d.lineTo(W * 0.52, H * fy + 8); d.stroke();
    });
    d.fillStyle = "rgba(90,64,24,0.92)"; d.textAlign = "center";
    d.font = "italic 800 14px Georgia, serif";
    d.fillText(terrain.label + " — the ground between you", W / 2, H * 0.95);
  }
  var warHash = "";
  function enhanceWarRoom() {
    var summary = document.getElementById("pc-summary");
    var info = document.getElementById("pc-target-info");
    if (!summary || !info) { warHash = ""; return; }
    var hash = summary.textContent + "|" + info.textContent;
    if (hash === warHash) return;
    warHash = hash;
    var nums = (summary.textContent.match(/[\d,]+/g) || []).map(function (n) {
      return Number(n.replace(/,/g, ""));
    });
    var youStr = nums[0] || 0;
    var vs = summary.parentElement.querySelector("p");
    var foeStr = 0, foeName = "";
    var m = info.textContent.match(/^(.+?)\s*·\s*army strength\s*([\d,]+)/);
    if (m) { foeName = m[1].trim(); foeStr = Number(m[2].replace(/,/g, "")); }
    var daysM = summary.textContent.match(/March\s*(\d+)\s*d/);
    var days = daysM ? Number(daysM[1]) : 7;
    var terrain = terrainOf(foeName);
    var supplyRisk = Math.min(92, Math.round(terrain.risk + days * 4.2 +
      (youStr > 120 ? 10 : youStr > 70 ? 5 : 0)));
    var ratio = youStr / Math.max(1, youStr + foeStr);
    var base = Math.round(ratio * 100);
    var supplyHit = -Math.round(supplyRisk / 6);
    var morale = youStr >= foeStr ? 6 : -6;
    var rawChance = base + terrain.chance + supplyHit + morale;
    var chance = Math.max(4, Math.min(96, rawChance));
    var box = document.getElementById("sv5-war");
    if (!box) {
      box = document.createElement("div");
      box.id = "sv5-war";
      summary.parentElement.insertBefore(box, document.getElementById("pc-sliders"));
    }
    function bar(label, val, cls, suffix) {
      var w = Math.max(3, Math.min(100, Math.abs(val)));
      return '<div class="sv5-bar"><span class="lab">' + label + '</span>' +
        '<span class="track"><span class="fill ' + cls + '" style="display:block;width:' + w + '%"></span></span>' +
        '<span class="val">' + val + (suffix || "") + "</span></div>";
    }
    box.innerHTML =
      '<div class="sv5-card"><h4>⚔ Deployment — before the first arrow</h4>' +
      '<canvas id="sv5-deploy" width="760" height="400" aria-label="Deployment map"></canvas>' +
      bar("Victory chance", chance, chance >= 60 ? "good" : chance >= 42 ? "" : "bad", "%") +
      '<p style="margin:.35rem 0 .1rem;font-size:12.5px"><b>Why:</b> strength share ' + base +
      "% " + (terrain.chance < 0 ? "− ground " + Math.abs(terrain.chance) : "+ ground " + terrain.chance) +
      " − supply risk " + Math.abs(supplyHit) +
      (morale >= 0 ? " + morale " + morale : " − morale " + Math.abs(morale)) +
      " = <b>" + rawChance + "%</b>" +
      (rawChance !== chance ? " (held to " + chance + "% — no battle is certain)" : "") + "</p></div>" +
      '<div class="sv5-card"><h4>🧭 March &amp; supply risk — ' + days + " days over " +
      esc(terrain.label.toLowerCase()) + "</h4>" +
      bar("Supply risk", supplyRisk, supplyRisk >= 60 ? "bad" : supplyRisk >= 38 ? "" : "good", "%") +
      bar("Terrain danger", terrain.risk, terrain.risk >= 28 ? "bad" : "", "%") +
      '<p style="margin:.35rem 0 .1rem;font-size:12.5px">' + esc(terrain.note) +
      (supplyRisk >= 60 ? " <b>Shorten the march or shrink the host — hunger will thin these ranks.</b>"
        : supplyRisk >= 38 ? " Wagons must keep pace; a stalled column starves in place."
        : " The wagons can feed this host on the road.") + "</p></div>";
    var cv = box.querySelector("#sv5-deploy");
    if (cv) drawDeployment(cv, youStr, foeStr, foeName, terrain);
  }

  /* ---------- diplomacy consequence previews ---------- */
  var DELTAS = [
    [/alliance|marriage|bind/i, '<span class="up">relations +25</span> · <span class="down">treasury −gift</span> · war aid owed both ways'],
    [/trade|deal|market|caravan/i, '<span class="up">income +daily</span> · <span class="up">relations +8</span> · embargo risk if war comes'],
    [/tribute|vassal|submit/i, '<span class="up">income +monthly</span> · <span class="down">their pride −relations over time</span>'],
    [/gift|aid|donate|subsid/i, '<span class="down">treasury −now</span> · <span class="up">relations +15</span> · approval +1'],
    [/envoy|ambassador|improve|visit/i, '<span class="down">treasury −envoy cost</span> · <span class="up">relations +10</span>'],
    [/insult|denounce|threaten|ultimatum/i, '<span class="down">relations −25</span> · <span class="up">approval +2 at home</span> · war risk ↑'],
    [/spy|agent|assassin|sabotage|steal/i, '<span class="up">intel / damage if unseen</span> · <span class="down">relations −30 if caught</span>'],
    [/peace|truce|ceasefire/i, '<span class="up">war cost stops</span> · <span class="down">weariness stays</span> · borders freeze'],
    [/declare|attack|war|invade/i, '<span class="down">relations −80</span> · <span class="down">daily war cost</span> · loot only at the fall'],
    [/embargo|sanction|blockade/i, '<span class="down">their income −</span> · <span class="down">your trade −small</span> · relations −12'],
    [/loan|borrow|credit/i, '<span class="up">treasury +now</span> · <span class="down">interest −daily</span> until repaid'],
    [/holy war|crusade|jihad|blessing|mandate/i, '<span class="up">morale +</span> · <span class="down">faith rivals −relations</span>']
  ];
  function enhanceTiles() {
    var panelEl = document.querySelector(".game-panel");
    if (!panelEl) return;
    var tiles = panelEl.querySelectorAll("button.tile:not(.sv5-done)");
    tiles.forEach(function (tile) {
      tile.classList.add("sv5-done");
      var text = tile.textContent || "";
      var hit = null;
      for (var i = 0; i < DELTAS.length; i++) if (DELTAS[i][0].test(text)) { hit = DELTAS[i][1]; break; }
      var pct = text.match(/(\d{1,3})\s*%/);
      if (!hit && !pct) return;
      var line = document.createElement("span");
      line.className = "sv5-delta";
      line.innerHTML = (hit ? "If you tap: " + hit : "") +
        (pct ? (hit ? "<br>" : "") + "Chance " + pct[1] + "% — why: relations, relative power and the price on the tile." : "");
      tile.appendChild(line);
    });
  }

  /* ---------- treasury mini-ledger on tap ---------- */
  function ledgerRows() {
    var g = game(), p = pack();
    if (!g || !p) return null;
    var value = 0, regions = 0;
    p.countries.forEach(function (nation) {
      var totalPop = nation.regions.reduce(function (a, r) { return a + Math.max(0, r.pop); }, 0) || 1;
      nation.regions.forEach(function (r) {
        if (g.owners && g.owners[r.id] === g.countryId) {
          regions++;
          value += nation.gdp * Math.max(0, r.pop) / totalPop * (nation.id === g.countryId ? 1 : 0.72);
        }
      });
    });
    var taxAvg = (g.taxes ? g.taxes[0] * 0.5 + g.taxes[1] * 0.32 + g.taxes[2] * 0.18 : 20);
    var taxIncome = value / 365 * taxAvg / 100;
    var treaty = 0;
    Object.keys(g.treaties || {}).forEach(function (cid) {
      var list = g.treaties[cid] || [];
      if (list.indexOf("trade") >= 0) treaty += ((g.aiGdp || {})[cid] || 0) * 0.006 / 365 + value * 0.008 / 365;
      if (list.indexOf("tribute") >= 0) treaty += ((g.aiGdp || {})[cid] || 0) * 0.03 / 365;
      if (list.indexOf("vassal") >= 0) treaty += ((g.aiGdp || {})[cid] || 0) * 0.05 / 365;
    });
    var b = g.buildings || {};
    var buildingIncome = ((b.factory || 0) * 0.035 + (b.power || 0) * 0.03 + (b.bazaar || 0) * 0.035 +
      (b.caravanserai || 0) * 0.03 + (b.shipyard || 0) * 0.025) * value / 365;
    var policy = g.policies || { welfare: 0.4, infrastructure: 0.4 };
    var services = value * (0.045 + (policy.welfare || 0) * 0.055 + (policy.infrastructure || 0) * 0.045) / 365;
    var upkeep = (g.army || 0) * value * 0.00030 / 365;
    var warCost = (g.wars || []).reduce(function (a, w) {
      return a + value * (w.phase === "siege" || w.phase === "assault" ? 0.062 : 0.032) / 365;
    }, 0);
    var loans = (g.loans || []).reduce(function (a, l) { return a + l.principal * l.rate / 36500; }, 0);
    var buildingUpkeep = Object.keys(b).reduce(function (a, k) { return a + (b[k] || 0); }, 0) * value * 0.0016 / 365;
    var income = taxIncome + treaty + buildingIncome;
    var expenses = services + upkeep + warCost + loans + buildingUpkeep;
    return { g: g, regions: regions, taxIncome: taxIncome, treaty: treaty,
      buildingIncome: buildingIncome, services: services, upkeep: upkeep,
      warCost: warCost, loans: loans, buildingUpkeep: buildingUpkeep,
      net: income - expenses };
  }
  function openLedger() {
    var L = ledgerRows();
    if (!L) return;
    closeLedger();
    var terms = window.__SV_T ? window.__SV_T(L.g.countryId) : { court: "Court", currency: "" };
    var empire = L.g.packId && L.g.packId !== "modern";
    function row(label, v, cls) {
      return '<div class="row"><span>' + label + '</span><span class="' + (cls || (v >= 0 ? "pos" : "neg")) + '">' +
        (v >= 0 ? "+" : "−") + money(Math.abs(v)) + "</span></div>";
    }
    var ov = document.createElement("div");
    ov.id = "sv5-ledger";
    ov.innerHTML = '<div class="sheet" role="dialog" aria-label="Treasury ledger">' +
      "<h3>🪙 " + esc(empire ? terms.court + " Ledger" : "Treasury Ledger") + "</h3>" +
      '<div class="row"><span>Treasury held</span><span>' + money(L.g.treasury) + "</span></div>" +
      '<div class="row"><span>Regions ruled</span><span>' + L.regions + "</span></div>" +
      row("Taxes (daily)", L.taxIncome) +
      (L.treaty ? row("Trade & tribute (daily)", L.treaty) : "") +
      (L.buildingIncome ? row("Markets & works (daily)", L.buildingIncome) : "") +
      row(empire ? "Court & services" : "Services", -L.services) +
      row("Army upkeep", -L.upkeep) +
      (L.warCost ? row("War — the bleeding line", -L.warCost) : "") +
      (L.buildingUpkeep ? row("Building upkeep", -L.buildingUpkeep) : "") +
      (L.loans ? row("Loan interest", -L.loans) : "") +
      '<div class="row total"><span>Daily balance</span><span class="' +
      (L.net >= 0 ? "pos" : "neg") + '">' + (L.net >= 0 ? "+" : "−") + money(Math.abs(L.net)) + "</span></div>" +
      '<p style="font-size:.85rem;margin:.55rem 0 0">' +
      (L.warCost > Math.abs(L.net) && L.net < 0
        ? "The war is eating the treasury. End it, loot it, or tax for it — those are the doors."
        : L.net >= 0 ? "The coffers grow while you rule. Spend on walls, works or war — idle gold earns nothing."
        : "Spending outruns income. Raise taxes, sign trade, or cut the army before the coffers empty.") +
      '</p><button type="button" id="sv5-ledger-close">Close the ledger</button></div>';
    document.body.appendChild(ov);
    ov.addEventListener("pointerdown", function (e) { if (e.target === ov) closeLedger(); });
    ov.querySelector("#sv5-ledger-close").addEventListener("click", closeLedger);
  }
  function closeLedger() {
    var ov = document.getElementById("sv5-ledger");
    if (ov) ov.remove();
  }
  document.addEventListener("click", function (e) {
    var pill = e.target && e.target.closest ? e.target.closest(".res-pill[title='Treasury']") : null;
    if (!pill) return;
    e.preventDefault(); e.stopPropagation();
    openLedger();
  }, true);

  /* ---------- chip overflow: expand inline ---------- */
  var chipsOpen = false;
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!btn) return;
    var label = btn.getAttribute("aria-label") || "";
    if (!/more notices$/.test(label) && !btn.classList.contains("sv5-chip-more")) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    var host = btn.parentElement;
    if (!host) return;
    if (chipsOpen) {
      host.querySelectorAll(".sv5-chip-extra").forEach(function (n) { n.remove(); });
      chipsOpen = false;
      btn.textContent = btn.dataset.sv5label || btn.textContent;
      return;
    }
    var all = window.__SV_CHIPS__ || [];
    var extra = all.slice(2);
    if (!extra.length) return;
    chipsOpen = true;
    btn.dataset.sv5label = btn.textContent;
    btn.textContent = "▴ fewer";
    btn.classList.add("sv5-chip-more");
    extra.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = btn.className.replace("sv5-chip-more", "") + " sv5-chip-extra";
      b.setAttribute("aria-label", c.label);
      b.textContent = c.label;
      b.addEventListener("click", function () {
        var goMap = { military: "Military", economy: "Economy", diplomacy: "Diplomacy",
          world: "Missions", trade: null, govern: null };
        var target = goMap[c.go];
        var dock = null;
        document.querySelectorAll(".dock-btn").forEach(function (db) {
          if (target && (db.textContent || "").indexOf(target) >= 0) dock = db;
        });
        if (!dock && c.go === "trade") {
          dock = document.querySelector("button[aria-label*='Trade'], button[aria-label*='trade']");
        }
        if (!dock) dock = document.querySelector("button[aria-label='Missions']");
        chipsOpen = false;
        if (dock) dock.click();
      });
      host.insertBefore(b, btn);
    });
  }, true);

  /* ---------- rail labels toggle ---------- */
  function shortLabel(btn) {
    var raw = (btn.getAttribute("aria-label") || btn.title || "").split("—")[0].trim();
    var words = raw.split(/\s+/);
    return words.length > 2 ? words.slice(0, 2).join(" ") : raw;
  }
  function enhanceRail() {
    var missions = document.querySelector("button[aria-label='Missions']");
    if (!missions || !missions.parentElement) return;
    var host = missions.parentElement;
    host.querySelectorAll(".rail-btn").forEach(function (btn) {
      if (btn.querySelector(".sv5-rail-lab")) return;
      var lab = document.createElement("span");
      lab.className = "sv5-rail-lab";
      lab.textContent = shortLabel(btn);
      btn.appendChild(lab);
    });
    if (!document.getElementById("sv5-rail-toggle")) {
      var t = document.createElement("button");
      t.type = "button"; t.id = "sv5-rail-toggle";
      t.className = "rail-btn";
      t.setAttribute("aria-label", "Toggle rail labels");
      t.title = "Rail labels on/off";
      t.innerHTML = "Aa<span class='sv5-rail-lab'>Labels</span>";
      t.addEventListener("click", function () {
        document.body.classList.toggle("sv5-rail-labels");
        try {
          localStorage.setItem("sovereign-rail-labels",
            document.body.classList.contains("sv5-rail-labels") ? "1" : "0");
        } catch (e) {}
        if (window.__SV_MAP_WAKE__) setTimeout(window.__SV_MAP_WAKE__, 80);
      });
      host.appendChild(t);
      try {
        if (localStorage.getItem("sovereign-rail-labels") === "1")
          document.body.classList.add("sv5-rail-labels");
      } catch (e) {}
    }
  }

  /* ---------- era music: ney & kudum / lute / modern pulse ---------- */
  var music = { on: false, timer: null, step: 0, ac: null, master: null };
  function musicKind() {
    var g = game();
    if (!g || !g.packId || g.packId === "modern") return "modern";
    var europe = { habsburg: 1, france: 1, england: 1, byzantium: 1, papal: 1, hungary: 1,
      poland: 1, moscow: 1, wallachia: 1, albania: 1, venice: 1, castile: 1, portugal: 1, rhodes: 1 };
    return europe[g.countryId] ? "lute" : "ney";
  }
  function note(freq, dur, type, gain, when, glide) {
    var ac = music.ac; if (!ac) return;
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, when);
    if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, when + dur * 0.7);
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(gain, when + Math.min(0.09, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g); g.connect(music.master);
    o.start(when); o.stop(when + dur + 0.05);
  }
  function breath(when, dur, gain) {
    var ac = music.ac; if (!ac) return;
    var len = Math.floor(ac.sampleRate * dur);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var ch = buf.getChannelData(0);
    for (var i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
    var src = ac.createBufferSource(); src.buffer = buf;
    var f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1150; f.Q.value = 2.2;
    var g = ac.createGain(); g.gain.value = gain;
    src.connect(f); f.connect(g); g.connect(music.master); src.start(when);
  }
  function drum(when, deep) {
    note(deep ? 82 : 118, deep ? 0.34 : 0.2, "sine", deep ? 0.5 : 0.3, when, 0.55);
  }
  var NEY = [293.7, 311.1, 370, 392, 440, 466.2, 587.3, 466.2, 440, 392, 370, 311.1];
  var LUTE = [220, 261.6, 329.6, 392, 329.6, 261.6, 246.9, 293.7, 349.2, 293.7, 220, 196];
  var PULSE = [110, 110, 130.8, 98, 110, 110, 164.8, 146.8];
  function musicTick() {
    var ac = music.ac; if (!ac || !music.on) return;
    var when = ac.currentTime + 0.06, step = music.step++;
    var kind = musicKind();
    if (kind === "ney") {
      if (step % 2 === 0) {
        var f = NEY[(step / 2) % NEY.length];
        note(f, 1.15, "sine", 0.16, when, 1.012);
        note(f * 2, 0.9, "sine", 0.035, when);
        breath(when, 0.8, 0.028);
      }
      if (step % 8 === 0 || step % 8 === 3) drum(when, true);
      if (step % 8 === 6) drum(when, false);
      if (step % 16 === 0) note(73.4, 3.4, "sine", 0.12, when);
    } else if (kind === "lute") {
      var lf = LUTE[step % LUTE.length];
      note(lf, 0.62, "triangle", 0.15, when);
      note(lf * 2, 0.3, "sine", 0.045, when);
      if (step % 4 === 0) note(lf / 2, 1.5, "sine", 0.1, when);
      if (step % 8 === 4) note(523.3, 0.5, "triangle", 0.06, when);
    } else {
      var pf = PULSE[step % PULSE.length];
      note(pf, 0.42, "sine", 0.2, when, 0.94);
      if (step % 4 === 0) {
        [220, 261.6, 329.6].forEach(function (cf) { note(cf, 1.9, "triangle", 0.035, when); });
      }
      if (step % 2 === 1) breath(when, 0.07, 0.012);
    }
  }
  function setMusic(on) {
    music.on = !!on;
    var btn = document.getElementById("pc-rail-sound");
    if (btn) btn.firstChild.textContent = on ? "🔊" : "🔇";
    if (music.timer) { clearInterval(music.timer); music.timer = null; }
    if (!on) {
      if (music.master) { try { music.master.disconnect(); } catch (e) {} music.master = null; }
      return;
    }
    try {
      if (!music.ac) music.ac = new (window.AudioContext || window.webkitAudioContext)();
      if (music.ac.state === "suspended") music.ac.resume();
      music.master = music.ac.createGain();
      music.master.gain.value = 0.16;
      music.master.connect(music.ac.destination);
      music.step = 0;
      musicTick();
      music.timer = setInterval(musicTick, musicKind() === "modern" ? 430 : 520);
    } catch (e) { music.on = false; }
  }
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("#pc-rail-sound") : null;
    if (!btn) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    setMusic(!music.on);
  }, true);
  window.__SV_MUSIC__ = { set: setMusic, kind: musicKind };

  /* ---------- throttled observer: panels only, never the map loop ---------- */
  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { enhanceWarRoom(); } catch (e) {}
      try { enhanceTiles(); } catch (e) {}
      try { enhanceRail(); } catch (e) {}
    });
  }
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", function () { setTimeout(schedule, 90); }, true);
  schedule();
  window.__SOVEREIGN_PASSC5__ = { stamp: "v-passc-6", openLedger: openLedger, music: setMusic };
})();
