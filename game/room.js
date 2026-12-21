// The room itself: one moonlit conservatory-clockmaker's parlour, drawn
// fresh every frame on a 1280x720 canvas. No images, no fonts beyond the
// system serif — wallpaper, moonbeams, books, plants, the painting with
// its countable clue, three locks on the door, all procedural.

export const W = 1280;
export const H = 720;
export const SYMBOLS = ["moon", "star", "bell", "wave"];

export const HOTSPOTS = [
  { id: "window", label: "Arched window", x: 36, y: 54, w: 196, h: 386 },
  { id: "painting", label: "Seascape painting", x: 268, y: 76, w: 228, h: 152 },
  { id: "clock", label: "Grandfather clock", x: 536, y: 62, w: 118, h: 408 },
  { id: "shelf", label: "Bookshelf", x: 692, y: 96, w: 168, h: 374 },
  { id: "door", label: "Locked door — three locks", x: 956, y: 58, w: 268, h: 502 },
  { id: "plant", label: "Potted fern", x: 52, y: 438, w: 150, h: 150 },
  { id: "desk", label: "Desk drawer · keypad", x: 238, y: 392, w: 348, h: 168 },
  { id: "cabinet", label: "Glass cabinet · brass lock", x: 624, y: 378, w: 190, h: 182 },
  { id: "tea", label: "Tea table", x: 826, y: 368, w: 110, h: 150 },
  { id: "vent", label: "Floor vent", x: 846, y: 492, w: 92, h: 62 },
];

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function wood(ctx, x, y, w, h, base = "#6b4630", dark = "#4c2f1f") {
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, base], [1, dark]]);
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(0,0,0,.18)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + (h / 5) * i + Math.sin(i * 7 + x) * 2);
    ctx.bezierCurveTo(x + w * 0.3, y + (h / 5) * i - 3, x + w * 0.7, y + (h / 5) * i + 3, x + w, y + (h / 5) * i);
    ctx.stroke();
  }
}

export function drawSymbol(ctx, kind, cx, cy, s, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.14);
  ctx.lineCap = "round";
  if (kind === "moon") {
    ctx.beginPath();
    ctx.arc(cx, cy, s, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(cx + s * 0.55, cy, s * 0.78, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (kind === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.45 : s;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (kind === "bell") {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.75, cy + s * 0.65);
    ctx.quadraticCurveTo(cx - s * 0.7, cy - s * 0.55, cx, cy - s * 0.8);
    ctx.quadraticCurveTo(cx + s * 0.7, cy - s * 0.55, cx + s * 0.75, cy + s * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.9, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - s * 0.12, cy - s * 1.05, s * 0.24, s * 0.3);
  } else {
    ctx.beginPath();
    for (let row = -1; row <= 1; row++) {
      ctx.moveTo(cx - s, cy + row * s * 0.55);
      ctx.bezierCurveTo(cx - s * 0.4, cy + row * s * 0.55 - s * 0.5, cx + s * 0.1, cy + row * s * 0.55 + s * 0.5, cx + s, cy + row * s * 0.55);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawWalls(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 600, [[0, "#2c3e50"], [0.65, "#223244"], [1, "#1a2839"]]);
  ctx.fillRect(0, 0, W, 602);
  // damask stripes + dots
  for (let x = 0; x < W; x += 64) {
    ctx.fillStyle = x % 128 ? "rgba(255,255,255,.025)" : "rgba(0,0,0,.07)";
    ctx.fillRect(x, 0, 32, 500);
  }
  ctx.fillStyle = "rgba(216,178,106,.10)";
  for (let x = 32; x < W; x += 64) {
    for (let y = 36; y < 480; y += 64) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
    }
  }
  // wainscot
  wood(ctx, 0, 470, W, 34, "#4a3423", "#33241a");
  ctx.fillStyle = "#5d4330";
  ctx.fillRect(0, 466, W, 6);
  for (let x = 24; x < W; x += 118) {
    ctx.strokeStyle = "rgba(0,0,0,.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 478, 92, 20);
  }
  // floorboards in perspective
  ctx.fillStyle = grad(ctx, 0, 504, 0, 602, [[0, "#5a4030"], [1, "#3d2b20"]]);
  ctx.fillRect(0, 504, W, 98);
  ctx.strokeStyle = "rgba(0,0,0,.3)";
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 512 + i * 12);
    ctx.lineTo(W, 512 + i * 12);
    ctx.stroke();
  }
  for (let x = -200; x < W + 200; x += 150) {
    ctx.beginPath();
    ctx.moveTo(x + 640 * 0.12, 504);
    ctx.lineTo(x, 602);
    ctx.stroke();
  }
  // rug
  ctx.save();
  ctx.translate(560, 562);
  ctx.scale(1, 0.24);
  const rug = ctx.createRadialGradient(0, 0, 20, 0, 0, 330);
  rug.addColorStop(0, "#7a3b46");
  rug.addColorStop(0.75, "#5e2c38");
  rug.addColorStop(1, "#47222c");
  ctx.fillStyle = rug;
  ctx.beginPath(); ctx.arc(0, 0, 330, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, 300, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(201,164,92,.55)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 240, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    drawSymbol(ctx, SYMBOLS[i % 4], Math.cos(a) * 270, Math.sin(a) * 270, 22, "rgba(232,205,150,.75)");
  }
  ctx.restore();
  // drifting dust in the moonlight
  ctx.fillStyle = "rgba(240,230,200,.5)";
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 + t * (6 + (i % 5))) % 900) + 60;
    const y = 90 + ((i * 97 + Math.sin(t * 0.7 + i) * 18) % 420);
    ctx.globalAlpha = 0.12 + (i % 4) * 0.06;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWindow(ctx, t) {
  const x = 36, y = 54, w = 196, h = 386;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, "#0d1b33"], [0.6, "#17304f"], [1, "#23405e"]]);
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 46; i++) {
    const sx = x + ((i * 61) % w);
    const sy = y + ((i * 83) % 300);
    ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.3 + i));
    ctx.fillStyle = "#f4ead0";
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon + halo
  const halo = ctx.createRadialGradient(x + 138, y + 92, 8, x + 138, y + 92, 92);
  halo.addColorStop(0, "rgba(246,232,190,.75)");
  halo.addColorStop(1, "rgba(246,232,190,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(x, y, w, 220);
  ctx.fillStyle = "#f6e8be";
  ctx.beginPath(); ctx.arc(x + 138, y + 92, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(210,190,150,.55)";
  [[128, 80, 7], [150, 104, 5], [140, 70, 4]].forEach(([cx, cy, r]) => {
    ctx.beginPath(); ctx.arc(x + cx - 36 + 36, y + cy - 54 + 54 - 54, r, 0, Math.PI * 2); ctx.fill();
  });
  // rooftops + a lit attic window
  ctx.fillStyle = "#0a1424";
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 330); ctx.lineTo(x + 52, y + 298); ctx.lineTo(x + 104, y + 330);
  ctx.lineTo(x + 140, y + 308); ctx.lineTo(x + w, y + 338); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffca7a";
  ctx.fillRect(x + 44, y + 336, 13, 17);
  ctx.fillRect(x + 146, y + 346, 11, 14);
  ctx.restore();
  // frame + mullions
  ctx.strokeStyle = "#3d2b1d";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 6); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x + 4, y + 190); ctx.lineTo(x + w - 4, y + 190);
  ctx.moveTo(x + 4, y + 300); ctx.lineTo(x + w - 4, y + 300);
  ctx.stroke();
  // moonbeam
  ctx.fillStyle = "rgba(246,232,190,.07)";
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 120); ctx.lineTo(x + w, y + 60);
  ctx.lineTo(x + 560, 590); ctx.lineTo(x + 240, 596);
  ctx.closePath(); ctx.fill();
}

function drawPainting(ctx) {
  const x = 268, y = 76, w = 228, h = 152;
  ctx.fillStyle = "#8a6a35";
  rr(ctx, x - 8, y - 8, w + 16, h + 16, 6); ctx.fill();
  ctx.fillStyle = "#c9a45c";
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 4); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, "#10263f"], [0.55, "#1d4266"], [0.56, "#14405a"], [1, "#0d2c40"]]);
  ctx.fillRect(x, y, w, h);
  // exactly four bright stars — the clue hides in plain sight
  [[42, 30], [88, 18], [150, 34], [196, 20]].forEach(([sx, sy]) =>
    drawSymbol(ctx, "star", x + sx, y + sy, 8, "#ffe9a8"));
  drawSymbol(ctx, "moon", x + 118, y + 46, 17, "#f6e8be");
  // a little boat with a lantern
  ctx.fillStyle = "#08131f";
  ctx.beginPath();
  ctx.moveTo(x + 84, y + 104); ctx.lineTo(x + 152, y + 104); ctx.lineTo(x + 140, y + 118); ctx.lineTo(x + 96, y + 118);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#08131f"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 118, y + 104); ctx.lineTo(x + 118, y + 66); ctx.stroke();
  ctx.fillStyle = "#e8ddc4";
  ctx.beginPath();
  ctx.moveTo(x + 120, y + 68); ctx.lineTo(x + 120, y + 100); ctx.lineTo(x + 146, y + 100);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffca7a";
  ctx.beginPath(); ctx.arc(x + 92, y + 96, 4, 0, Math.PI * 2); ctx.fill();
  // exactly nine wave crests
  ctx.strokeStyle = "rgba(190,225,240,.85)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 9; i++) {
    const wx = x + 16 + (i % 5) * 46;
    const wy = y + 126 + Math.floor(i / 5) * 16;
    ctx.beginPath();
    ctx.arc(wx, wy, 13, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  ctx.restore();
  // brass caption plate
  ctx.fillStyle = "#a8834a";
  rr(ctx, x + 44, y + h + 12, 140, 17, 3); ctx.fill();
  ctx.fillStyle = "#2e2113";
  ctx.font = "italic 11px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("“Count what shines”", x + w / 2, y + h + 24);
}

function drawClock(ctx, state, t) {
  const x = 536, y = 62, w = 118, h = 408;
  wood(ctx, x, y, w, h, "#5d3d27", "#3c2718");
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 2;
  ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);
  // pediment + finials
  ctx.fillStyle = "#4c2f1f";
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 26); ctx.lineTo(x + w / 2, y - 12); ctx.lineTo(x + w + 6, y + 26);
  ctx.closePath(); ctx.fill();
  [-2, w / 2, w + 2].forEach((fx) => {
    ctx.fillStyle = "#c9a45c";
    ctx.beginPath(); ctx.arc(x + fx, y - (fx === w / 2 ? 16 : 2), 6, 0, Math.PI * 2); ctx.fill();
  });
  // cuckoo door
  ctx.fillStyle = state.clockSet ? "#1d2c1e" : "#33241a";
  rr(ctx, x + 39, y + 30, 40, 34, 16); ctx.fill();
  ctx.strokeStyle = "#c9a45c"; ctx.stroke();
  if (state.clockSet) {
    ctx.fillStyle = "#d96f4e";
    ctx.beginPath(); ctx.ellipse(x + 59, y + 50, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.moveTo(x + 67, y + 47); ctx.lineTo(x + 76, y + 50); ctx.lineTo(x + 67, y + 53);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#14100c";
    ctx.beginPath(); ctx.arc(x + 62, y + 47, 2, 0, Math.PI * 2); ctx.fill();
  }
  // face
  const cx = x + w / 2, cy = y + 122, r = 46;
  ctx.fillStyle = "#efe3c2";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a35"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#2e2113";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const numerals = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
  });
  const mins = state.clockMinutes;
  const hourA = ((mins / 60) % 12) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = (mins % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#241a10"; ctx.lineCap = "round";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 24, cy + Math.sin(hourA) * 24); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * 36, cy + Math.sin(minA) * 36); ctx.stroke();
  ctx.fillStyle = "#8a6a35";
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  // glass trunk, pendulum, weights
  ctx.fillStyle = "rgba(160,200,225,.13)";
  rr(ctx, x + 18, y + 188, w - 36, 196, 8); ctx.fill();
  ctx.strokeStyle = "rgba(201,164,92,.6)"; ctx.lineWidth = 2; ctx.stroke();
  const swing = state.clockWound ? Math.sin(t * 2.4) * 0.32 : 0.1;
  const px = cx + Math.sin(swing) * 128;
  const py = y + 196 + Math.cos(swing) * 128;
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, y + 196); ctx.lineTo(px, py); ctx.stroke();
  ctx.fillStyle = "#d8b26a";
  ctx.beginPath(); ctx.arc(px, py + 12, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a35"; ctx.stroke();
  [x + 30, x + w - 30].forEach((wx) => {
    ctx.strokeStyle = "rgba(220,220,220,.5)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(wx, y + 196); ctx.lineTo(wx, y + 300); ctx.stroke();
    ctx.fillStyle = "#7d8894";
    rr(ctx, wx - 7, y + 300, 14, 44, 6); ctx.fill();
  });
  if (!state.clockWound) {
    ctx.fillStyle = "rgba(10,14,20,.45)";
    rr(ctx, x + 18, y + 188, w - 36, 196, 8); ctx.fill();
    ctx.fillStyle = "#e8ddc4";
    ctx.font = "italic 12px Georgia, serif";
    ctx.fillText("silent…", cx, y + 286);
  }
}

const BOOK_COLORS = ["#7a3b46", "#2e5e4e", "#33526e", "#8a6a35", "#5b4470", "#94502e", "#3d6b7a", "#6e2f35"];

function drawShelf(ctx) {
  const x = 692, y = 96, w = 168, h = 374;
  wood(ctx, x, y, w, h, "#54382a", "#38251a");
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 14 + shelf * 90;
    ctx.fillStyle = "#241812";
    ctx.fillRect(x + 10, sy, w - 20, 76);
    let bx = x + 16;
    let i = shelf * 7;
    while (bx < x + w - 30) {
      const bw = 13 + ((i * 37) % 10);
      const bh = 52 + ((i * 53) % 18);
      if (i % 11 === 5) { bx += 16; i++; continue; } // a gap where a book leans
      ctx.fillStyle = BOOK_COLORS[i % BOOK_COLORS.length];
      ctx.fillRect(bx, sy + 76 - bh, bw, bh);
      ctx.fillStyle = "rgba(232,205,150,.8)";
      ctx.fillRect(bx + 2, sy + 76 - bh + 7, bw - 4, 2);
      ctx.fillRect(bx + 2, sy + 76 - 12, bw - 4, 2);
      bx += bw + 2;
      i++;
    }
    if (shelf === 1) {
      // one book pulled proud of the row: "TIDES"
      ctx.fillStyle = "#2e5e4e";
      ctx.fillRect(x + 58, sy + 8, 22, 68);
      ctx.fillStyle = "#e8ddc4";
      ctx.save();
      ctx.translate(x + 72, sy + 62);
      ctx.rotate(-Math.PI / 2);
      ctx.font = "bold 11px Georgia, serif";
      ctx.textAlign = "left";
      ctx.fillText("TIDES", 0, 0);
      ctx.restore();
    }
    wood(ctx, x + 6, sy + 76, w - 12, 9, "#6b4630", "#4c2f1f");
  }
  // a small globe on top
  ctx.fillStyle = "#33526e";
  ctx.beginPath(); ctx.arc(x + w / 2, y - 26, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7fae7a";
  ctx.beginPath(); ctx.ellipse(x + w / 2 - 8, y - 32, 11, 7, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + w / 2 + 10, y - 16, 8, 5, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a35"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + w / 2, y - 26, 27, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
}

function drawDesk(ctx, state) {
  const x = 238, y = 392, w = 348;
  // legs + body
  wood(ctx, x + 14, y + 118, 16, 50, "#4c2f1f", "#33241a");
  wood(ctx, x + w - 30, y + 118, 16, 50, "#4c2f1f", "#33241a");
  wood(ctx, x, y + 26, w, 96, "#6b4630", "#4c2f1f");
  wood(ctx, x - 8, y + 14, w + 16, 16, "#7d5538", "#54382a");
  // left cupboard doors
  ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 2;
  ctx.strokeRect(x + 18, y + 42, 150, 66);
  ctx.beginPath(); ctx.moveTo(x + 93, y + 42); ctx.lineTo(x + 93, y + 108); ctx.stroke();
  ctx.fillStyle = "#c9a45c";
  [x + 84, x + 102].forEach((kx) => { ctx.beginPath(); ctx.arc(kx, y + 76, 4, 0, Math.PI * 2); ctx.fill(); });
  // the keypad drawer, right side
  const dx = x + 186, dy = y + 40, dw = 142, dh = 68;
  if (state.drawerOpen) {
    ctx.fillStyle = "#241812";
    ctx.fillRect(dx, dy, dw, dh);
    ctx.fillStyle = "#8a6a4a";
    ctx.beginPath();
    ctx.moveTo(dx + 6, dy + dh); ctx.lineTo(dx + 22, dy + dh + 26);
    ctx.lineTo(dx + dw + 16, dy + dh + 26); ctx.lineTo(dx + dw, dy + dh);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#efe3c2";
    ctx.fillRect(dx + 34, dy + dh + 4, 74, 18);
    if (!state.inv.includes("brassKey")) drawItemIcon(ctx, "brassKey", dx + 52, dy + dh + 13, 0.8);
  } else {
    wood(ctx, dx, dy, dw, dh, "#75502f", "#54382a");
    ctx.strokeStyle = "rgba(0,0,0,.45)";
    ctx.strokeRect(dx + 6, dy + 6, dw - 12, dh - 12);
    // keypad plate
    ctx.fillStyle = "#1c2733";
    rr(ctx, dx + 42, dy + 10, 58, 48, 6); ctx.fill();
    ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 1.5; ctx.stroke();
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = "#31465c";
        ctx.beginPath();
        ctx.arc(dx + 54 + c * 17, dy + 21 + r * 14, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = state.drawerOpen ? "#8fe3a8" : "#ff9d7a";
    ctx.beginPath(); ctx.arc(dx + 92, dy + 16, 3, 0, Math.PI * 2); ctx.fill();
  }
  // desktop: lamp, papers, inkwell, stacked books
  ctx.strokeStyle = "#2e2113"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 52, y + 14); ctx.quadraticCurveTo(x + 56, y - 34, x + 88, y - 40); ctx.stroke();
  ctx.fillStyle = "#2e5e4e";
  ctx.beginPath();
  ctx.moveTo(x + 66, y - 26); ctx.lineTo(x + 112, y - 26); ctx.lineTo(x + 100, y - 52); ctx.lineTo(x + 78, y - 52);
  ctx.closePath(); ctx.fill();
  const glow = ctx.createRadialGradient(x + 89, y - 18, 4, x + 89, y - 18, 120);
  glow.addColorStop(0, "rgba(255,202,122,.5)");
  glow.addColorStop(1, "rgba(255,202,122,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 40, y - 140, 260, 220);
  ctx.fillStyle = "#efe3c2";
  ctx.save();
  ctx.translate(x + 150, y + 2); ctx.rotate(-0.06);
  ctx.fillRect(-42, -8, 84, 20);
  ctx.strokeStyle = "rgba(60,50,40,.6)"; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-34, -3 + i * 6); ctx.lineTo(30 - i * 9, -3 + i * 6); ctx.stroke(); }
  ctx.restore();
  BOOK_COLORS.slice(0, 3).forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + 252 + i * 4, y - 2 - i * 13, 74 - i * 8, 12);
  });
  ctx.fillStyle = "#1c2733";
  rr(ctx, x + 216, y - 6, 18, 18, 3); ctx.fill();
}

function drawCabinet(ctx, state) {
  const x = 624, y = 378, w = 190, h = 182;
  wood(ctx, x, y, w, h, "#5d3d27", "#3c2718");
  wood(ctx, x - 6, y - 10, w + 12, 14, "#75502f", "#54382a");
  const gx = x + 16, gy = y + 16, gw = w - 32, gh = h - 44;
  ctx.fillStyle = "#182635";
  ctx.fillRect(gx, gy, gw, gh);
  // shelves of jars, bottles, a tiny ship
  for (let s = 0; s < 3; s++) {
    const sy = gy + 14 + s * 46;
    for (let i = 0; i < 4; i++) {
      const jx = gx + 14 + i * 40 + (s % 2) * 8;
      ctx.fillStyle = ["#7fae7a", "#c98a4b", "#5b84a8", "#a85b6e"][(i + s) % 4];
      rr(ctx, jx, sy + 8, 20, 28, 5); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.fillRect(jx + 4, sy + 12, 4, 20);
      ctx.fillStyle = "#3c2718";
      ctx.fillRect(jx + 6, sy + 2, 8, 7);
    }
    wood(ctx, gx + 4, sy + 38, gw - 8, 6, "#6b4630", "#4c2f1f");
  }
  if (state.cabinetOpen && !state.inv.includes("screwdriver")) {
    ctx.fillStyle = "rgba(255,232,170,.16)";
    ctx.fillRect(gx, gy, gw, gh);
    drawItemIcon(ctx, "screwdriver", x + w / 2, y + h - 34, 1.15);
  }
  // glass + frame (door swings when open)
  ctx.save();
  if (state.cabinetOpen) {
    ctx.translate(gx, 0);
    ctx.transform(0.32, 0, -0.06, 1, 0, 10);
    ctx.translate(-gx, 0);
  }
  ctx.fillStyle = "rgba(170,210,235,.14)";
  ctx.fillRect(gx, gy, gw, gh);
  ctx.strokeStyle = "#8a6a35"; ctx.lineWidth = 4;
  ctx.strokeRect(gx, gy, gw, gh);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(gx + gw / 2, gy); ctx.lineTo(gx + gw / 2, gy + gh); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.28)";
  ctx.beginPath();
  ctx.moveTo(gx + 22, gy + gh - 12); ctx.lineTo(gx + 66, gy + 10);
  ctx.moveTo(gx + 44, gy + gh - 12); ctx.lineTo(gx + 88, gy + 10);
  ctx.stroke();
  ctx.restore();
  // brass lock
  if (!state.cabinetOpen) {
    ctx.fillStyle = "#c9a45c";
    rr(ctx, x + w - 34, y + 74, 22, 26, 4); ctx.fill();
    ctx.strokeStyle = "#8a6a35"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + w - 23, y + 74, 8, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = "#2e2113";
    ctx.beginPath(); ctx.arc(x + w - 23, y + 85, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w - 24.5, y + 85, 3, 7);
  } else {
    ctx.fillStyle = "#8fe3a8";
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("✓ open", x + w / 2, y + h - 8);
  }
}

function drawPlantTeaVent(ctx, state, t) {
  // fern
  const sway = Math.sin(t * 0.9) * 3;
  ctx.strokeStyle = "#3f7a4e";
  ctx.lineWidth = 4; ctx.lineCap = "round";
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.24;
    const len = 86 + ((i * 41) % 44);
    const ex = 127 + Math.cos(a) * len + sway;
    const ey = 508 + Math.sin(a) * len + 26;
    ctx.beginPath();
    ctx.moveTo(127, 512);
    ctx.quadraticCurveTo(127 + Math.cos(a) * len * 0.5, 512 + Math.sin(a) * len * 0.8, ex, ey);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? "#4c8a5a" : "#35704a";
    for (let j = 1; j <= 4; j++) {
      const lx = 127 + (ex - 127) * (j / 5);
      const ly = 512 + (ey - 512) * (j / 5) - j * 2;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 13 - j, 4.5, a + 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(lx, ly, 13 - j, 4.5, a - 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = "#a85b3e";
  ctx.beginPath();
  ctx.moveTo(92, 512); ctx.lineTo(162, 512); ctx.lineTo(152, 578); ctx.lineTo(102, 578);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c06a48";
  ctx.fillRect(88, 500, 78, 15);
  ctx.fillStyle = "rgba(0,0,0,.2)";
  ctx.fillRect(88, 511, 78, 4);

  // tea table
  const tx = 826, ty = 368;
  wood(ctx, tx + 12, ty + 74, 10, 76, "#4c2f1f", "#33241a");
  wood(ctx, tx + 88, ty + 74, 10, 76, "#4c2f1f", "#33241a");
  ctx.fillStyle = "#75502f";
  ctx.beginPath(); ctx.ellipse(tx + 55, ty + 70, 58, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8a6238";
  ctx.beginPath(); ctx.ellipse(tx + 55, ty + 66, 58, 13, 0, 0, Math.PI * 2); ctx.fill();
  // teapot with steam
  ctx.fillStyle = "#33526e";
  ctx.beginPath(); ctx.ellipse(tx + 42, ty + 48, 24, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(tx + 62, ty + 42); ctx.lineTo(tx + 82, ty + 30); ctx.lineTo(tx + 66, ty + 52);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#33526e"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(tx + 16, ty + 46, 11, Math.PI * 0.5, Math.PI * 1.6); ctx.stroke();
  ctx.fillStyle = "#c9a45c";
  ctx.beginPath(); ctx.arc(tx + 42, ty + 28, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(240,240,240,.55)"; ctx.lineWidth = 2.4;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    const sx = tx + 74 + i * 7;
    ctx.moveTo(sx, ty + 24);
    ctx.bezierCurveTo(sx - 6, ty + 10 + Math.sin(t * 2 + i) * 3, sx + 6, ty - 2, sx, ty - 16);
    ctx.stroke();
  }
  // cup + saucer + a folded note card
  ctx.fillStyle = "#efe3c2";
  ctx.beginPath(); ctx.ellipse(tx + 84, ty + 62, 15, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(tx + 74, ty + 48, 20, 13);
  ctx.fillStyle = "#7a4a26";
  ctx.beginPath(); ctx.ellipse(tx + 84, ty + 48, 10, 3, 0, 0, Math.PI * 2); ctx.fill();

  // floor vent
  const vx = 846, vy = 492, vw = 92, vh = 62;
  ctx.fillStyle = "#10161f";
  ctx.fillRect(vx, vy, vw, vh);
  if (state.ventOpen) {
    if (!state.inv.includes("crank")) drawItemIcon(ctx, "crank", vx + vw / 2, vy + vh / 2, 1.05);
    // cover leaning beside it
    ctx.save();
    ctx.translate(vx + vw + 16, vy + vh);
    ctx.rotate(0.5);
    ctx.fillStyle = "#5d6b78";
    ctx.fillRect(-6, -52, 52, 52);
    ctx.fillStyle = "#39434e";
    for (let i = 0; i < 4; i++) ctx.fillRect(0, -44 + i * 11, 40, 5);
    ctx.restore();
  } else {
    ctx.fillStyle = "#5d6b78";
    ctx.fillRect(vx, vy, vw, vh);
    ctx.fillStyle = "#39434e";
    for (let i = 0; i < 5; i++) ctx.fillRect(vx + 8, vy + 8 + i * 11, vw - 16, 5);
    ctx.fillStyle = "#c9d4dd";
    [[vx + 7, vy + 7], [vx + vw - 7, vy + 7], [vx + 7, vy + vh - 7], [vx + vw - 7, vy + vh - 7]].forEach(([sx, sy]) => {
      ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#39434e"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(sx - 2.4, sy); ctx.lineTo(sx + 2.4, sy); ctx.stroke();
    });
  }
  ctx.strokeStyle = "#2b333d"; ctx.lineWidth = 3;
  ctx.strokeRect(vx, vy, vw, vh);
}

function drawDoor(ctx, state, t) {
  const x = 956, y = 58, w = 268, h = 502;
  // frame
  wood(ctx, x - 12, y - 12, w + 24, h + 12, "#4c2f1f", "#33241a");
  if (state.dialOpen) {
    // open doorway: dawn garden beyond
    ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, "#ffe3ae"], [0.45, "#bfe3c8"], [1, "#5e9a6e"]]);
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(x + 190, y + 96, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4c8a5a";
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + 360);
    ctx.quadraticCurveTo(x + 90, y + 300, x + 170, y + 356);
    ctx.quadraticCurveTo(x + 230, y + 396, x + w, y + 372);
    ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 22; i++) {
      const fx = x + 18 + ((i * 67) % (w - 36));
      const fy = y + 392 + ((i * 41) % 88);
      ctx.fillStyle = ["#e88ca0", "#f2c14e", "#ffffff", "#b48ce0"][i % 4];
      ctx.beginPath(); ctx.arc(fx, fy, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,243,207,.35)";
    ctx.beginPath();
    ctx.moveTo(x + 40, y + h); ctx.lineTo(x + w - 20, y + 120);
    ctx.lineTo(x + w + 90, 602); ctx.lineTo(x - 190, 602);
    ctx.closePath(); ctx.fill();
    // the door itself, swung toward us
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(0.34, 0.05, 0, 1, 0, 0);
    wood(ctx, 0, 0, w, h, "#6b4630", "#4c2f1f");
    ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 3;
    ctx.strokeRect(26, 120, w - 52, 150);
    ctx.strokeRect(26, 300, w - 52, 150);
    ctx.restore();
  } else {
    wood(ctx, x, y, w, h, "#6b4630", "#4c2f1f");
    ctx.strokeStyle = "rgba(0,0,0,.38)"; ctx.lineWidth = 3;
    ctx.strokeRect(x + 26, y + 118, w - 52, 150);
    ctx.strokeRect(x + 26, y + 300, w - 52, 160);
    ctx.strokeStyle = "rgba(255,220,170,.14)"; ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 32, y + 124, w - 64, 138);
    ctx.strokeRect(x + 32, y + 306, w - 64, 148);
  }
  // stained-glass transom: moon · bell · star, in that order
  const gx = x + 30, gy = y + 18, gw = w - 60, gh = 78;
  ctx.fillStyle = "#14263c";
  rr(ctx, gx, gy, gw, gh, 10); ctx.fill();
  const paneColors = ["#33526e", "#5b4470", "#2e5e4e"];
  const order = ["moon", "bell", "star"];
  order.forEach((kind, i) => {
    const px = gx + 8 + i * ((gw - 16) / 3);
    ctx.fillStyle = paneColors[i];
    rr(ctx, px, gy + 8, (gw - 16) / 3 - 6, gh - 16, 7); ctx.fill();
    drawSymbol(ctx, kind, px + ((gw - 16) / 3 - 6) / 2, gy + gh / 2, 19,
      ["#f6e8be", "#ffd98a", "#ffe9a8"][i]);
  });
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 2.5;
  rr(ctx, gx, gy, gw, gh, 10); ctx.stroke();

  if (!state.dialOpen) {
    // chain + silver padlock (lock two)
    if (!state.padlockOpen) {
      ctx.strokeStyle = "#9aa7b4"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.setLineDash([13, 7]);
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 216);
      ctx.quadraticCurveTo(x + w / 2, y + 258, x + w - 8, y + 216);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#c7d2dc";
      rr(ctx, x + w / 2 - 24, y + 238, 48, 44, 7); ctx.fill();
      ctx.strokeStyle = "#7d8894"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(x + w / 2, y + 238, 17, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = "#2b333d";
      ctx.beginPath(); ctx.arc(x + w / 2, y + 256, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x + w / 2 - 2.5, y + 256, 5, 12);
    } else {
      ctx.fillStyle = "#8fe3a8";
      ctx.font = "bold 16px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("✓ chain off", x + w / 2, y + 248);
    }
    // symbol dial plate (lock three)
    const px = x + w / 2 - 82, py = y + 318;
    ctx.fillStyle = "#1c2733";
    rr(ctx, px, py, 164, 62, 10); ctx.fill();
    ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 2.5; ctx.stroke();
    state.dials.forEach((d, i) => {
      const cx = px + 30 + i * 52;
      ctx.fillStyle = "#31465c";
      ctx.beginPath(); ctx.arc(cx, py + 31, 22, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8a6a35"; ctx.lineWidth = 2; ctx.stroke();
      drawSymbol(ctx, SYMBOLS[d], cx, py + 31, 12, "#f6e8be");
    });
    ctx.fillStyle = "#e8ddc4";
    ctx.font = "italic 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("three dials", x + w / 2, py + 80);
    // handle
    ctx.fillStyle = "#c9a45c";
    ctx.beginPath(); ctx.arc(x + w - 34, y + 300, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w - 38, y + 300, 8, 26);
  }
  void t;
}

function drawCat(ctx, t) {
  // a cat asleep on the rug, tail tip twitching — pure morale
  const x = 356, y = 566;
  const breathe = Math.sin(t * 1.6) * 1.6;
  ctx.fillStyle = "#2b333d";
  ctx.beginPath(); ctx.ellipse(x, y, 44, 17 + breathe * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 40, y - 8, 15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 20); ctx.lineTo(x + 34, y - 32); ctx.lineTo(x + 42, y - 21);
  ctx.moveTo(x + 44, y - 21); ctx.lineTo(x + 52, y - 31); ctx.lineTo(x + 54, y - 18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2b333d"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 4);
  ctx.quadraticCurveTo(x - 66, y + 8, x - 62, y - 10 + Math.sin(t * 2.2) * 4);
  ctx.stroke();
  ctx.strokeStyle = "rgba(232,221,196,.75)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 44, y - 9, 4, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.fillStyle = "rgba(232,221,196,.8)";
  ctx.font = "italic 14px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("z", x + 58, y - 26 + Math.sin(t * 1.6) * 2);
  ctx.font = "italic 18px Georgia, serif";
  ctx.fillText("z", x + 70, y - 40 + Math.sin(t * 1.6 + 1) * 2);
}

export function drawItemIcon(ctx, id, cx, cy, s = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  if (id === "brassKey" || id === "silverKey") {
    const metal = id === "brassKey" ? "#d8a84e" : "#c7d2dc";
    const dark = id === "brassKey" ? "#8a6a35" : "#7d8894";
    ctx.strokeStyle = metal; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-13, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(22, 0); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 0); ctx.lineTo(14, 9);
    ctx.moveTo(21, 0); ctx.lineTo(21, 12);
    ctx.stroke();
    ctx.strokeStyle = dark; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-13, 0, 5, 0, Math.PI * 2); ctx.stroke();
  } else if (id === "screwdriver") {
    ctx.rotate(-0.5);
    ctx.fillStyle = "#b0483e";
    rr(ctx, -24, -6, 24, 12, 6); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.3)";
    ctx.fillRect(-20, -4, 16, 3);
    ctx.fillStyle = "#9aa7b4";
    ctx.fillRect(0, -2.5, 26, 5);
    ctx.fillStyle = "#c7d2dc";
    ctx.beginPath();
    ctx.moveTo(26, -4); ctx.lineTo(33, 0); ctx.lineTo(26, 4);
    ctx.closePath(); ctx.fill();
  } else if (id === "crank") {
    ctx.strokeStyle = "#c98a4b"; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-20, 12); ctx.lineTo(-4, 12); ctx.lineTo(-4, -10); ctx.lineTo(14, -10);
    ctx.stroke();
    ctx.fillStyle = "#6b4630";
    rr(ctx, 12, -16, 16, 12, 5); ctx.fill();
    ctx.fillStyle = "#8a6a35";
    ctx.beginPath(); ctx.arc(-20, 12, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2e2113";
    ctx.fillRect(-23, 9.5, 6, 5);
  } else if (id === "note") {
    ctx.rotate(-0.08);
    ctx.fillStyle = "#efe3c2";
    ctx.fillRect(-17, -21, 34, 42);
    ctx.strokeStyle = "rgba(60,50,40,.65)"; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-11, -12 + i * 7);
      ctx.lineTo(11 - (i % 3) * 4, -12 + i * 7);
      ctx.stroke();
    }
    ctx.fillStyle = "#a83e4e";
    ctx.beginPath(); ctx.arc(9, 14, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export const ITEM_NAMES = {
  brassKey: "Brass key",
  screwdriver: "Screwdriver",
  crank: "Winding crank",
  silverKey: "Silver key",
  note: "Tea note",
};

export function drawRoom(ctx, state, t) {
  drawWalls(ctx, t);
  drawWindow(ctx, t);
  drawPainting(ctx);
  drawClock(ctx, state, t);
  drawShelf(ctx);
  drawDoor(ctx, state, t);
  drawPlantTeaVent(ctx, state, t);
  drawDesk(ctx, state);
  drawCabinet(ctx, state);
  drawCat(ctx, t);
  // warm vignette
  const v = ctx.createRadialGradient(640, 300, 320, 640, 330, 880);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(4,8,14,.42)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, 602);
}
