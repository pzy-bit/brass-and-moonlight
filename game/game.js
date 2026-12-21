// Brass & Moonlight — a one-room escape game.
//
// You wake in a clockmaker's moonlit parlour. Three locks hold the door:
// a brass-locked glass cabinet, a chained silver padlock, and a plate of
// three symbol dials. The way out is a chain of small discoveries, each
// clue hiding in plain sight:
//   painting (count what shines) -> keypad drawer -> brass key + tea note
//   -> cabinet -> screwdriver -> floor vent -> winding crank
//   -> clock set to tea time -> cuckoo drops the silver key
//   -> chain off -> dials read off the stained glass -> dawn.
//
// Mouse: click anything. Keyboard: arrows cycle focus, Enter uses,
// digits type on the keypad, 1/2/3 turn dials, H hint, Esc closes, R restarts.

import { HOTSPOTS, ITEM_NAMES, SYMBOLS, W, H, drawItemIcon, drawRoom, drawSymbol, rr } from "./room.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const DRAWER_CODE = "419"; // four stars, one moon, nine waves
const TEA_TIME = 6 * 60 + 30; // half past six
const DIAL_TARGET = [0, 2, 1]; // moon, bell, star — the stained glass

function freshState() {
  return {
    inv: [],
    selected: null,
    drawerOpen: false,
    cabinetOpen: false,
    ventOpen: false,
    clockWound: false,
    clockSet: false,
    padlockOpen: false,
    dialOpen: false,
    escaped: false,
    overlay: null,
    code: "",
    codeShake: 0,
    clockMinutes: 4 * 60 + 15,
    dials: [1, 1, 3],
    message: "Locked in. Three locks on the door, moonlight on the floor — and a cat who is no help at all.",
    focus: 4, // the door
    hover: null,
    hints: 0,
    clicks: 0,
    startedAt: null,
    finishedIn: null,
    confetti: [],
  };
}

let state = freshState();
let buttons = [];
let mouse = { x: -99, y: -99 };

function locksOpen() {
  return (state.cabinetOpen ? 1 : 0) + (state.padlockOpen ? 1 : 0) + (state.dialOpen ? 1 : 0);
}

function objective() {
  if (state.escaped) return "Out — into the dawn garden.";
  if (!state.drawerOpen) return "Objective: find a way into the desk drawer.";
  if (!state.cabinetOpen) return "Objective: the brass key must fit something brass.";
  if (!state.ventOpen) return "Objective: a screwdriver wants screws. Look low.";
  if (!state.clockWound) return "Objective: something in here is missing its crank.";
  if (!state.clockSet) return "Objective: set the wound clock to the hour in the note.";
  if (!state.padlockOpen) return "Objective: silver key, silver padlock, chained door.";
  if (!state.dialOpen) return "Objective: three dials — the room itself shows the order.";
  return "Objective: push the door.";
}

function say(text) {
  state.message = text;
}

function give(id, text) {
  if (!state.inv.includes(id)) state.inv.push(id);
  state.selected = id;
  sfx.pickup();
  say(text);
}

function touch() {
  if (!state.startedAt && !shot) state.startedAt = performance.now();
  state.clicks++;
}

function elapsed() {
  if (state.finishedIn != null) return state.finishedIn;
  if (!state.startedAt) return 0;
  return Math.floor((performance.now() - state.startedAt) / 1000);
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// ---------------------------------------------------------------- actions

function activate(id, px = 0, py = 0) {
  touch();
  if (state.escaped && id !== "door") {
    say("The garden is waiting. The cat, pointedly, is not coming.");
    return;
  }
  switch (id) {
    case "window":
      sfx.examine();
      say("A fat moon over the rooftops. Somewhere out there is breakfast. The latch is painted shut — of course it is.");
      break;
    case "painting":
      sfx.examine();
      state.overlay = "painting";
      break;
    case "shelf":
      sfx.examine();
      state.overlay = "book";
      break;
    case "plant":
      sfx.examine();
      say("A fern, thriving on neglect. Nothing hidden in the pot but soil — though something low and metallic glints across the room.");
      break;
    case "tea":
      sfx.examine();
      say("A teapot, still warm, and one cup. A card under the saucer reads: “Tea at half past six. Do not be late.”");
      break;
    case "desk":
      if (!state.drawerOpen) {
        sfx.click();
        state.overlay = "keypad";
        say("The drawer has a three-digit keypad. Someone has polished the keys with use.");
      } else {
        sfx.examine();
        say("The drawer is empty now, except for the smell of cedar and secrets.");
      }
      break;
    case "cabinet":
      if (state.cabinetOpen) {
        sfx.examine();
        say("Jars of clock oil, spare gears, one very small ship in a bottle. The screwdriver was the useful thing.");
      } else if (state.inv.includes("brassKey")) {
        state.cabinetOpen = true;
        sfx.unlock();
        give("screwdriver", "Lock one — click. The brass key turns, the glass door swings, and a red-handled screwdriver is yours.");
      } else {
        sfx.denied();
        say("A glass cabinet with a brass lock. Inside: jars, gears… and a screwdriver, taunting you through the glass.");
      }
      break;
    case "vent":
      if (state.ventOpen) {
        sfx.examine();
        say("Dust, a lost button, and the ghost of the winding crank. Nothing else down there.");
      } else if (state.inv.includes("screwdriver")) {
        state.ventOpen = true;
        sfx.screw();
        setTimeout(() => give("crank", "Four screws out, cover off — and hidden in the vent, a brass winding crank."), 350);
        say("The screwdriver bites. One… two… three… four screws.");
      } else {
        sfx.denied();
        say("A floor vent held by four cross-head screws. Behind the slats, something brass catches the light.");
      }
      break;
    case "clock":
      if (!state.clockWound && state.inv.includes("crank")) {
        state.clockWound = true;
        sfx.wind();
        state.overlay = "clock";
        say("The crank fits the square hole. You wind — tick, tick, tick — the pendulum wakes up.");
      } else if (!state.clockWound) {
        sfx.denied();
        say("The grandfather clock is silent, hands stuck at quarter past four. There is a square winding hole, and no crank in sight.");
      } else if (!state.clockSet) {
        sfx.click();
        state.overlay = "clock";
        say("Tick. Tock. The clock is awake but set to the wrong hour. The cuckoo door stays shut.");
      } else {
        sfx.cuckoo();
        say("Half past six, and the cuckoo looks extremely pleased with itself.");
      }
      break;
    case "door": {
      const onDials = px > 1032 && px < 1206 && py > 368 && py < 452;
      const onChain = px > 1040 && px < 1140 && py > 262 && py < 356;
      if (state.dialOpen) {
        say("Dawn, wet grass, birdsong. You made it out of the clockmaker's parlour.");
      } else if (onDials) {
        sfx.click();
        state.overlay = "dials";
        say("Three brass dials: moon, star, bell, wave. The stained glass above the door shows an order — in plain sight.");
      } else if (onChain && !state.padlockOpen) {
        if (state.inv.includes("silverKey")) {
          state.padlockOpen = true;
          sfx.unlock();
          say("Lock two — the silver key turns, the chain slithers to the floor. Only the dials remain.");
        } else {
          sfx.denied();
          say("A heavy chain and a silver padlock. It wants a silver key, and the room is keeping it somewhere.");
        }
      } else if (!state.padlockOpen) {
        sfx.denied();
        say("Chained, padlocked, and dial-locked. Three locks, one door, no shortcuts.");
      } else {
        sfx.click();
        state.overlay = "dials";
        say("The chain is off. The three symbol dials are the last thing between you and dawn.");
      }
      break;
    }
    default:
      break;
  }
}

function pressDigit(d) {
  touch();
  if (state.code.length >= 3) return;
  state.code += d;
  sfx.keypad();
  if (state.code.length === 3) {
    if (state.code === DRAWER_CODE) {
      state.drawerOpen = true;
      state.overlay = null;
      state.code = "";
      sfx.unlock();
      setTimeout(() => sfx.drawer(), 180);
      if (!state.inv.includes("brassKey")) state.inv.push("brassKey");
      if (!state.inv.includes("note")) state.inv.push("note");
      state.selected = "brassKey";
      say("4-1-9. The drawer sighs open: a brass key, and a note — “Tea at half past six. Wind me kindly.”");
    } else {
      state.codeShake = performance.now();
      sfx.denied();
      say("Three dull beeps. Not that combination. Count what shines, perhaps.");
      setTimeout(() => { state.code = ""; }, 450);
    }
  }
}

function nudgeClock(delta) {
  touch();
  state.clockMinutes = (state.clockMinutes + delta + 720) % 720;
  sfx.dial();
}

function listenClock() {
  touch();
  if (state.clockMinutes === TEA_TIME) {
    state.clockSet = true;
    state.overlay = null;
    sfx.chime();
    setTimeout(() => sfx.cuckoo(), 500);
    setTimeout(() => give("silverKey", "Half past six! The cuckoo bursts out — and drops a silver key at your feet."), 900);
    say("The clock strikes the tea hour…");
  } else {
    sfx.denied();
    const hh = Math.floor(state.clockMinutes / 60) || 12;
    const mm = String(state.clockMinutes % 60).padStart(2, "0");
    say(`The hands say ${hh}:${mm}. The cuckoo door does not so much as twitch. Tea time, remember?`);
  }
}

function turnDial(i) {
  touch();
  state.dials[i] = (state.dials[i] + 1) % SYMBOLS.length;
  sfx.dial();
}

function tryDoor() {
  touch();
  const right = state.dials.every((d, i) => d === DIAL_TARGET[i]);
  if (!right) {
    sfx.denied();
    say("Moon, bell, star is what the glass shows. These dials are not that — the plate just clunks.");
    return;
  }
  if (!state.padlockOpen) {
    sfx.unlock();
    say("The dials click home — moon, bell, star — but the chain still holds the door. Silver padlock first.");
    return;
  }
  state.dialOpen = true;
  state.escaped = true;
  state.overlay = null;
  state.finishedIn = elapsed();
  sfx.escape();
  for (let i = 0; i < 130; i++) {
    state.confetti.push({
      x: 980 + Math.random() * 260,
      y: 90 + Math.random() * 200,
      vx: -160 + Math.random() * 120,
      vy: 30 + Math.random() * 130,
      r: Math.random() * Math.PI,
      color: ["#f2c14e", "#e88ca0", "#8fe3a8", "#b48ce0", "#f6e8be"][i % 5],
    });
  }
  say("Moon, bell, star — lock three springs open. The door swings wide on a dawn garden. You are out!");
}

function hint() {
  touch();
  state.hints++;
  sfx.examine();
  if (!state.drawerOpen) say("Hint: the painting's caption says “Count what shines.” Stars, moon, waves — in that order, three digits.");
  else if (!state.cabinetOpen) say("Hint: brass key, brass lock. The glass cabinet is practically labelled.");
  else if (!state.ventOpen) say("Hint: four cross-head screws hold the floor vent. You own a screwdriver now.");
  else if (!state.clockWound) say("Hint: a winding crank belongs in the silent grandfather clock.");
  else if (!state.clockSet) say("Hint: the note and the tea card agree — half past six. Set the hands, then listen.");
  else if (!state.padlockOpen) say("Hint: the cuckoo's silver key fits the chained padlock on the door.");
  else if (!state.dialOpen) say("Hint: read the stained glass left to right — moon, bell, star — and set the dials to match.");
  else say("Hint: walk through the door. Mind the cat.");
}

// ---------------------------------------------------------------- drawing

function panel(x, y, w, h) {
  ctx.fillStyle = "rgba(8,12,19,.62)";
  ctx.fillRect(0, 0, W, 602);
  ctx.fillStyle = gradPanel(x, y, h);
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = "#c9a45c";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = "rgba(201,164,92,.35)";
  ctx.lineWidth = 1;
  rr(ctx, x + 7, y + 7, w - 14, h - 14, 12);
  ctx.stroke();
}

function gradPanel(x, y, h) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "#26364a");
  g.addColorStop(1, "#17222f");
  return g;
}

function button(x, y, w, h, label, action, opts = {}) {
  const hot = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  ctx.fillStyle = opts.primary ? (hot ? "#d8a84e" : "#c9a45c") : hot ? "#3d5875" : "#2c405a";
  rr(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = opts.primary ? "#8a6a35" : "rgba(201,164,92,.65)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = opts.primary ? "#2e2113" : "#efe3c2";
  ctx.font = `${opts.bold ? "bold " : ""}${opts.size || 17}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  buttons.push({ x, y, w, h, action });
}

function closeButton(x, y) {
  button(x, y, 40, 40, "✕", () => { state.overlay = null; sfx.click(); }, { size: 18 });
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

function drawHud() {
  // title plaque
  ctx.fillStyle = "rgba(14,20,29,.78)";
  rr(ctx, 248, 14, 330, 46, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(201,164,92,.7)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawSymbol(ctx, "moon", 276, 37, 12, "#f6e8be");
  ctx.fillStyle = "#f6e8be";
  ctx.font = "bold 23px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Brass & Moonlight", 298, 32);
  ctx.font = "italic 12.5px Georgia, serif";
  ctx.fillStyle = "#b9c4cf";
  ctx.fillText("one room · three locks · one cat", 299, 51);

  // status pills
  const pill = (x, text) => {
    ctx.font = "bold 15px Georgia, serif";
    const w = ctx.measureText(text).width + 28;
    ctx.fillStyle = "rgba(14,20,29,.78)";
    rr(ctx, x, 14, w, 36, 18);
    ctx.fill();
    ctx.strokeStyle = "rgba(201,164,92,.55)";
    ctx.stroke();
    ctx.fillStyle = "#efe3c2";
    ctx.textAlign = "center";
    ctx.fillText(text, x + w / 2, 33);
    return w;
  };
  let x = 604;
  x += pill(x, `🔒 locks ${locksOpen()}/3`) + 10;
  x += pill(x, `⏱ ${fmtTime(elapsed())}`) + 10;
  pill(x, `clicks ${state.clicks}`);
  button(1052, 14, 96, 36, "💡 Hint", hint, { size: 15 });
  button(1158, 14, 96, 36, "↺ Restart", () => { state = freshState(); sfx.click(); }, { size: 15 });

  // objective
  ctx.fillStyle = "rgba(14,20,29,.66)";
  rr(ctx, 248, 566, 560, 30, 8);
  ctx.fill();
  ctx.fillStyle = "#d8c9a3";
  ctx.font = "italic 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(objective(), 264, 582);
}

function drawMessageAndInventory() {
  // message strip
  ctx.fillStyle = "#101722";
  ctx.fillRect(0, 602, W, 38);
  ctx.fillStyle = "#c9a45c";
  ctx.fillRect(0, 602, W, 2);
  ctx.fillStyle = "#efe3c2";
  ctx.font = "17px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(state.message, 22, 622, W - 44);

  // inventory tray
  ctx.fillStyle = gradPanel(0, 640, 80);
  ctx.fillRect(0, 640, W, 80);
  ctx.fillStyle = "#c9a45c";
  ctx.fillRect(0, 640, W, 2);
  ctx.fillStyle = "#d8c9a3";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("INVENTORY", 22, 662);
  ctx.font = "italic 12.5px Georgia, serif";
  ctx.fillStyle = "#93a5b5";
  ctx.fillText("what you have found", 22, 684);
  ctx.fillText("click an item to hold it", 22, 702);

  const slots = 6;
  const slotW = 150;
  const startX = 196;
  for (let i = 0; i < slots; i++) {
    const x = startX + i * (slotW + 12);
    const id = state.inv[i];
    const selected = id && state.selected === id;
    ctx.fillStyle = selected ? "#3d3423" : "rgba(255,255,255,.045)";
    rr(ctx, x, 650, slotW, 60, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? "#f2c14e" : "rgba(201,164,92,.4)";
    ctx.lineWidth = selected ? 2.5 : 1.4;
    ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, x + 34, 680, 1.0);
      ctx.fillStyle = "#efe3c2";
      ctx.font = "bold 14px Georgia, serif";
      ctx.textAlign = "left";
      ctx.fillText(ITEM_NAMES[id], x + 66, 674);
      ctx.font = "italic 12px Georgia, serif";
      ctx.fillStyle = "#93a5b5";
      const usedFor = {
        brassKey: "cabinet lock",
        screwdriver: "four screws",
        crank: "the clock",
        silverKey: "the padlock",
        note: "tea at 6:30",
      }[id];
      ctx.fillText(usedFor, x + 66, 694);
      buttons.push({
        x, y: 650, w: slotW, h: 60,
        action: () => {
          state.selected = id;
          sfx.click();
          if (id === "note") state.overlay = "note";
          else say(`You hold the ${ITEM_NAMES[id].toLowerCase()}. Now — where does it belong?`);
        },
      });
    } else {
      ctx.fillStyle = "rgba(147,165,181,.5)";
      ctx.font = "italic 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("· empty ·", x + slotW / 2, 681);
    }
  }
}

function drawHotspotHints() {
  if (state.overlay || state.escaped) return;
  HOTSPOTS.forEach((hs, i) => {
    const active = state.hover === hs.id || state.focus === i;
    if (!active) return;
    ctx.strokeStyle = state.hover === hs.id ? "rgba(242,193,78,.95)" : "rgba(246,232,190,.65)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash(state.focus === i && state.hover !== hs.id ? [8, 6] : []);
    rr(ctx, hs.x, hs.y, hs.w, hs.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = "bold 15px Georgia, serif";
    const w = ctx.measureText(hs.label).width + 26;
    const lx = Math.min(Math.max(hs.x + hs.w / 2 - w / 2, 8), W - w - 8);
    const ly = hs.y > 90 ? hs.y - 40 : hs.y + hs.h + 10;
    ctx.fillStyle = "rgba(14,20,29,.9)";
    rr(ctx, lx, ly, w, 32, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(201,164,92,.7)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = "#f6e8be";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(hs.label, lx + w / 2, ly + 17);
  });
}

function drawPaintingOverlay() {
  panel(290, 66, 700, 470);
  closeButton(928, 84);
  ctx.fillStyle = "#f6e8be";
  ctx.font = "bold 27px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("“Count What Shines”", 640, 112);
  // big seascape
  const x = 370, y = 136, w = 540, h = 270;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "#10263f"); g.addColorStop(0.55, "#1d4266");
  g.addColorStop(0.56, "#14405a"); g.addColorStop(1, "#0d2c40");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  [[90, 52], [196, 34], [352, 60], [462, 38]].forEach(([sx, sy]) =>
    drawSymbol(ctx, "star", x + sx, y + sy, 17, "#ffe9a8"));
  drawSymbol(ctx, "moon", x + 276, y + 92, 36, "#f6e8be");
  ctx.fillStyle = "#08131f";
  ctx.beginPath();
  ctx.moveTo(x + 196, y + 196); ctx.lineTo(x + 348, y + 196);
  ctx.lineTo(x + 322, y + 224); ctx.lineTo(x + 222, y + 224);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#08131f"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 272, y + 196); ctx.lineTo(x + 272, y + 116); ctx.stroke();
  ctx.fillStyle = "#e8ddc4";
  ctx.beginPath();
  ctx.moveTo(x + 278, y + 120); ctx.lineTo(x + 278, y + 190); ctx.lineTo(x + 338, y + 190);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffca7a";
  ctx.beginPath(); ctx.arc(x + 214, y + 180, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(190,225,240,.9)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const wx = x + 52 + (i % 5) * 112;
    const wy = y + 238 + Math.floor(i / 5) * 26;
    ctx.beginPath();
    ctx.arc(wx, wy, 27, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = "#efe3c2";
  ctx.font = "italic 19px Georgia, serif";
  ctx.fillText("Four bright stars. One moon. Nine wave crests.", 640, 452);
  ctx.font = "16px Georgia, serif";
  ctx.fillStyle = "#b9c4cf";
  ctx.fillText("Hidden in plain sight all along — a three-digit number, in that order.", 640, 484);
}

function drawBookOverlay() {
  panel(340, 76, 600, 450);
  closeButton(878, 94);
  ctx.fillStyle = "#f6e8be";
  ctx.font = "bold 27px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("TIDES — a clockmaker's margins", 640, 122);
  ctx.fillStyle = "#efe3c2";
  ctx.font = "18px Georgia, serif";
  ctx.textAlign = "left";
  const lines = [
    "“The sea keeps better time than any clock.",
    "Count what shines above it, and the desk",
    "will open. Wind me kindly, and set me to",
    "the tea hour — the bird keeps the silver.”",
    "",
    "“What the glass above the door shows,",
    "left to right, the dials must repeat.”",
    "",
    "— pencilled inside the front cover,",
    "   in a hand that expected to be locked in",
  ];
  lines.forEach((line, i) => ctx.fillText(line, 420, 176 + i * 32));
  drawSymbol(ctx, "wave", 640, 496, 26, "#8fc3dd");
}

function drawNoteOverlay() {
  panel(430, 130, 420, 340);
  closeButton(788, 148);
  ctx.fillStyle = "#efe3c2";
  rr(ctx, 500, 180, 280, 210, 6);
  ctx.fill();
  ctx.fillStyle = "#3a2e1e";
  ctx.font = "italic 21px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Tea at half past six.", 640, 242);
  ctx.fillText("Wind me kindly.", 640, 282);
  ctx.fillText("The bird keeps the silver.", 640, 322);
  ctx.fillStyle = "#a83e4e";
  ctx.beginPath(); ctx.arc(724, 356, 15, 0, Math.PI * 2); ctx.fill();
  drawSymbol(ctx, "moon", 724, 356, 8, "#f6e8be");
}

function drawKeypadOverlay() {
  const shake = performance.now() - state.codeShake < 420
    ? Math.sin(performance.now() / 28) * 7 : 0;
  panel(430 + shake, 66, 420, 478);
  closeButton(788 + shake, 84);
  ctx.fillStyle = "#f6e8be";
  ctx.font = "bold 27px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Desk drawer keypad", 640 + shake, 112);
  ctx.font = "italic 15.5px Georgia, serif";
  ctx.fillStyle = "#b9c4cf";
  ctx.fillText("three digits · count what shines", 640 + shake, 140);
  // display
  ctx.fillStyle = "#0d141d";
  rr(ctx, 520 + shake, 158, 240, 62, 10);
  ctx.fill();
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const cx = 578 + shake + i * 62;
    ctx.fillStyle = "#efe3c2";
    ctx.font = "bold 40px Georgia, serif";
    ctx.textBaseline = "middle";
    ctx.fillText(state.code[i] || "·", cx, 191);
  }
  const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "C"];
  digits.forEach((d, i) => {
    const x = 520 + shake + (i % 3) * 84;
    const y = 240 + Math.floor(i / 3) * 68;
    button(x, y, 72, 56, d, () => {
      if (d === "⌫") { state.code = state.code.slice(0, -1); sfx.click(); }
      else if (d === "C") { state.code = ""; sfx.click(); }
      else pressDigit(d);
    }, { size: 24, bold: true });
  });
}

function drawClockOverlay() {
  panel(390, 66, 500, 478);
  closeButton(828, 84);
  ctx.fillStyle = "#f6e8be";
  ctx.font = "bold 27px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Set the clock", 640, 112);
  ctx.font = "italic 15.5px Georgia, serif";
  ctx.fillStyle = "#b9c4cf";
  ctx.fillText("wound and ticking · the bird keeps the silver", 640, 140);
  const cx = 640, cy = 262, r = 92;
  ctx.fillStyle = "#efe3c2";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a35"; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = "#2e2113";
  ctx.font = "bold 20px Georgia, serif";
  ctx.textBaseline = "middle";
  ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * 68, cy + Math.sin(a) * 68);
  });
  const hourA = ((state.clockMinutes / 60) % 12) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = (state.clockMinutes % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#241a10"; ctx.lineCap = "round";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 48, cy + Math.sin(hourA) * 48); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * 72, cy + Math.sin(minA) * 72); ctx.stroke();
  ctx.fillStyle = "#8a6a35";
  ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
  const hh = Math.floor(state.clockMinutes / 60) || 12;
  const mm = String(state.clockMinutes % 60).padStart(2, "0");
  ctx.fillStyle = "#f6e8be";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText(`${hh}:${mm}`, 640, 392);
  button(452, 424, 82, 52, "−1 h", () => nudgeClock(-60), { size: 17 });
  button(544, 424, 82, 52, "−5 m", () => nudgeClock(-5), { size: 17 });
  button(654, 424, 82, 52, "+5 m", () => nudgeClock(5), { size: 17 });
  button(746, 424, 82, 52, "+1 h", () => nudgeClock(60), { size: 17 });
  button(540, 488, 200, 48, "🔔 Listen", listenClock, { primary: true, bold: true, size: 19 });
}

function drawDialsOverlay() {
  panel(330, 76, 620, 450);
  closeButton(888, 94);
  ctx.fillStyle = "#f6e8be";
  ctx.font = "bold 27px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("The three symbol dials", 640, 122);
  ctx.font = "italic 15.5px Georgia, serif";
  ctx.fillStyle = "#b9c4cf";
  ctx.fillText("click a dial to turn it · the stained glass shows the order", 640, 150);
  // reminder strip of the glass
  const order = ["moon", "bell", "star"];
  order.forEach((kind, i) => {
    const x = 520 + i * 84;
    ctx.fillStyle = ["#33526e", "#5b4470", "#2e5e4e"][i];
    rr(ctx, x, 168, 72, 58, 8);
    ctx.fill();
    drawSymbol(ctx, kind, x + 36, 197, 18, "#f6e8be");
  });
  ctx.fillStyle = "#93a5b5";
  ctx.font = "italic 13px Georgia, serif";
  ctx.fillText("stained glass, left to right", 640, 246);
  state.dials.forEach((d, i) => {
    const cx = 480 + i * 160;
    const cy = 340;
    const hot = Math.hypot(mouse.x - cx, mouse.y - cy) < 62;
    ctx.fillStyle = hot ? "#3d5875" : "#2c405a";
    ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 3; ctx.stroke();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      ctx.strokeStyle = "rgba(201,164,92,.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52);
      ctx.lineTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58);
      ctx.stroke();
    }
    drawSymbol(ctx, SYMBOLS[d], cx, cy - 8, 30, "#f6e8be");
    ctx.fillStyle = "#efe3c2";
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillText(SYMBOLS[d].toUpperCase(), cx, cy + 40);
    buttons.push({ x: cx - 62, y: cy - 62, w: 124, h: 124, action: () => turnDial(i) });
  });
  if (!state.padlockOpen) {
    ctx.fillStyle = "#ffca7a";
    ctx.font = "italic 15px Georgia, serif";
    ctx.fillText("⚠ the chain and silver padlock still hold the door", 640, 432);
  }
  button(500, 452, 280, 54, "Try the door handle", tryDoor, { primary: true, bold: true, size: 19 });
}

function drawEscapeBanner() {
  if (!state.escaped) return;
  ctx.fillStyle = "rgba(14,20,29,.86)";
  rr(ctx, 300, 196, 680, 208, 18);
  ctx.fill();
  ctx.strokeStyle = "#f2c14e";
  ctx.lineWidth = 3;
  ctx.stroke();
  drawSymbol(ctx, "moon", 380, 262, 26, "#f6e8be");
  drawSymbol(ctx, "bell", 640, 248, 24, "#ffd98a");
  drawSymbol(ctx, "star", 900, 262, 26, "#ffe9a8");
  ctx.fillStyle = "#f6e8be";
  ctx.font = "bold 44px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("You escaped!", 640, 282);
  ctx.font = "19px Georgia, serif";
  ctx.fillStyle = "#efe3c2";
  const mins = Math.floor(elapsed() / 60);
  const secs = elapsed() % 60;
  ctx.fillText(
    `Out in ${mins}m ${String(secs).padStart(2, "0")}s · ${state.clicks} clicks · ${state.hints} hints · three locks, one cat, zero doors harmed.`,
    640, 326);
  button(520, 344, 240, 48, "↺ Play again", () => { state = freshState(); sfx.click(); },
    { primary: true, bold: true, size: 18 });
}

function drawOverlay() {
  if (state.overlay === "painting") drawPaintingOverlay();
  else if (state.overlay === "book") drawBookOverlay();
  else if (state.overlay === "note") drawNoteOverlay();
  else if (state.overlay === "keypad") drawKeypadOverlay();
  else if (state.overlay === "clock") drawClockOverlay();
  else if (state.overlay === "dials") drawDialsOverlay();
}

// ---------------------------------------------------------------- staged shots

function stageShot(name) {
  if (name === "cover") {
    state.inv = ["brassKey", "screwdriver", "crank", "note"];
    state.selected = "crank";
    state.drawerOpen = true;
    state.cabinetOpen = true;
    state.ventOpen = true;
    state.clockWound = true;
    state.clockMinutes = TEA_TIME;
    state.clicks = 14;
    say("Two discoveries in: the crank fits the silent clock. Tea at half past six…");
  } else if (name === "keypad") {
    state.overlay = "keypad";
    state.code = "41";
    state.clicks = 5;
    say("Four stars, one moon, nine waves. The keypad waits for the third digit.");
  } else if (name === "dials") {
    state.inv = ["brassKey", "screwdriver", "crank", "silverKey", "note"];
    state.selected = "silverKey";
    state.drawerOpen = true;
    state.cabinetOpen = true;
    state.ventOpen = true;
    state.clockWound = true;
    state.clockSet = true;
    state.clockMinutes = TEA_TIME;
    state.padlockOpen = true;
    state.dials = [0, 2, 3];
    state.overlay = "dials";
    state.clicks = 27;
    say("Chain off. Moon, bell — and one dial left to turn. Dawn is close.");
  } else if (name === "escape") {
    state.inv = ["brassKey", "screwdriver", "crank", "silverKey", "note"];
    state.drawerOpen = true;
    state.cabinetOpen = true;
    state.ventOpen = true;
    state.clockWound = true;
    state.clockSet = true;
    state.clockMinutes = TEA_TIME;
    state.padlockOpen = true;
    state.dialOpen = true;
    state.escaped = true;
    state.dials = [...DIAL_TARGET];
    state.clicks = 31;
    state.hints = 1;
    state.finishedIn = 214;
    for (let i = 0; i < 90; i++) {
      state.confetti.push({
        x: 760 + ((i * 53) % 480),
        y: 70 + ((i * 71) % 300),
        vx: 0, vy: 0,
        r: i * 0.7,
        color: ["#f2c14e", "#e88ca0", "#8fe3a8", "#b48ce0", "#f6e8be"][i % 5],
      });
    }
    say("Moon, bell, star — lock three springs open. The door swings wide on a dawn garden. You are out!");
  }
}

if (shot) stageShot(shot);

// ---------------------------------------------------------------- input

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener("pointermove", (event) => {
  mouse = toCanvas(event);
  const hs = HOTSPOTS.find((h) => mouse.x >= h.x && mouse.x <= h.x + h.w && mouse.y >= h.y && mouse.y <= h.y + h.h);
  state.hover = hs ? hs.id : null;
  canvas.style.cursor = hs || buttons.some((b) => mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h)
    ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  mouse = toCanvas(event);
  const btn = [...buttons].reverse().find(
    (b) => mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
  if (btn) {
    btn.action();
    return;
  }
  if (state.overlay) return;
  // smallest hotspot wins, so the vent beats the tea table's shadow, etc.
  const hits = HOTSPOTS
    .filter((h) => mouse.x >= h.x && mouse.x <= h.x + h.w && mouse.y >= h.y && mouse.y <= h.y + h.h)
    .sort((a, b) => a.w * a.h - b.w * b.h);
  if (hits.length) {
    state.focus = HOTSPOTS.indexOf(hits[0]);
    activate(hits[0].id, mouse.x, mouse.y);
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key;
  if (key === "Escape") { state.overlay = null; return; }
  if (key === "h" || key === "H") { hint(); return; }
  if (key === "r" || key === "R") { state = freshState(); return; }
  if (state.overlay === "keypad" && /^[0-9]$/.test(key)) { pressDigit(key); return; }
  if (state.overlay === "keypad" && key === "Backspace") { state.code = state.code.slice(0, -1); return; }
  if (state.overlay === "dials" && ["1", "2", "3"].includes(key)) { turnDial(Number(key) - 1); return; }
  if (state.overlay === "dials" && key === "Enter") { tryDoor(); return; }
  if (state.overlay === "clock" && key === "ArrowLeft") { nudgeClock(event.shiftKey ? -60 : -5); return; }
  if (state.overlay === "clock" && key === "ArrowRight") { nudgeClock(event.shiftKey ? 60 : 5); return; }
  if (state.overlay === "clock" && key === "Enter") { listenClock(); return; }
  if (state.overlay) return;
  if (key === "ArrowRight" || key === "ArrowDown" || key === "Tab") {
    event.preventDefault();
    state.focus = (state.focus + 1) % HOTSPOTS.length;
    sfx.click();
  } else if (key === "ArrowLeft" || key === "ArrowUp") {
    event.preventDefault();
    state.focus = (state.focus - 1 + HOTSPOTS.length) % HOTSPOTS.length;
    sfx.click();
  } else if (key === "Enter" || key === " ") {
    event.preventDefault();
    const hs = HOTSPOTS[state.focus];
    activate(hs.id, hs.x + hs.w / 2, hs.y + hs.h / 2);
  }
});

// ---------------------------------------------------------------- loop

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  buttons = [];
  drawRoom(ctx, state, t);
  drawHotspotHints();
  drawHud();
  drawEscapeBanner();
  drawOverlay();
  drawMessageAndInventory();
  // confetti
  if (state.confetti.length) {
    for (const p of state.confetti) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 60 * dt;
      p.r += dt * 3;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.color;
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
    state.confetti = state.confetti.filter((p) => p.y < 620);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
