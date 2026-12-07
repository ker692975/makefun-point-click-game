// Wren and the Dark Lighthouse — every pixel is painted here, in code:
// three dusk-lit rooms, Wren herself, the glowing spots, the spoken line,
// the pocket and the win screen. No images, no downloaded fonts.

import {
  VIEW_W, VIEW_H, SCENE_H, DIALOGUE_Y, DIALOGUE_H, INVENTORY_Y, INVENTORY_H, GROUND_Y,
} from "./config.js";
import { ITEM_LABEL } from "./state.js";
import { hotspotsFor } from "./scenes.js";

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const TAU = Math.PI * 2;

/* ---------------------------------------------------------------- shapes */

function box(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function oval(c, x, y, rx, ry, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fill();
}

function shape(c, points, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) c.lineTo(points[i][0], points[i][1]);
  c.closePath();
  c.fill();
}

function stroke(c, points, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) c.lineTo(points[i][0], points[i][1]);
  c.stroke();
}

function roundPath(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function roundFill(c, x, y, w, h, r, color) {
  roundPath(c, x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}

function roundStroke(c, x, y, w, h, r, color, width) {
  roundPath(c, x, y, w, h, r);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

/** Break `words` into short lines that fit `maxWidth`, at most three. */
function wrapText(c, words, maxWidth) {
  const chunks = words.split(" ");
  const rows = [];
  let row = "";
  for (const chunk of chunks) {
    const trial = row === "" ? chunk : `${row} ${chunk}`;
    if (row !== "" && c.measureText(trial).width > maxWidth) {
      rows.push(row);
      row = chunk;
    } else {
      row = trial;
    }
  }
  if (row !== "") rows.push(row);
  return rows.slice(0, 3);
}

/* ---------------------------------------------------------------- sky */

function dusk(c, top, bottom) {
  const grad = c.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, top);
  grad.addColorStop(0.7, bottom);
  grad.addColorStop(1, "#2c3a5e");
  c.fillStyle = grad;
  c.fillRect(0, 0, VIEW_W, SCENE_H);
}

function starField(c, seed) {
  c.fillStyle = "#fff8d6";
  for (let i = 0; i < 26; i += 1) {
    const sx = ((seed * 97 + i * 211) % 1240) + 20;
    const sy = ((seed * 31 + i * 137) % 150) + 16;
    c.globalAlpha = 0.35 + ((i * 7) % 10) / 18;
    c.fillRect(sx, sy, 2.5, 2.5);
  }
  c.globalAlpha = 1;
}

/* ---------------------------------------------------------------- cottage */

function paintCottage(c, world, clock) {
  // Plaster wall, plank floor, a braided rug.
  box(c, 0, 0, VIEW_W, 380, "#e8cfa8");
  box(c, 0, 380, VIEW_W, SCENE_H - 380, "#8a5a33");
  for (let px = 0; px < VIEW_W; px += 90) box(c, px, 380, 4, SCENE_H - 380, "#a06a3c");
  oval(c, 640, 470, 260, 26, "#b8452f");
  oval(c, 640, 468, 210, 18, "#d96a4a");

  // The bay window, with dusk sea and a fishing boat behind the glass.
  roundFill(c, 820, 110, 180, 210, 12, "#5a3a22");
  c.save();
  c.beginPath();
  c.rect(832, 122, 156, 186);
  c.clip();
  dusk(c, "#3a4a7a", "#e88a4a");
  oval(c, 910, 250, 46, 46, "#f4a259");
  box(c, 832, 268, 156, 40, "#33507a");
  box(c, 880, 250, 60, 10, "#2c2c34");
  box(c, 905, 232, 6, 20, "#2c2c34");
  c.restore();
  stroke(c, [[910, 122], [910, 308]], "#5a3a22", 8);
  stroke(c, [[832, 215], [988, 215]], "#5a3a22", 8);

  // The cold hearth, its brass kettle and a thin curl of smoke.
  roundFill(c, 120, 190, 190, 230, 10, "#7a4a3a");
  roundFill(c, 150, 280, 130, 140, 8, "#2c2118");
  oval(c, 215, 400, 42, 14, "#3a3a3a");
  c.fillStyle = "#c9a227";
  c.beginPath();
  c.arc(215, 372, 16, 0, TAU);
  c.fill();
  box(c, 209, 356, 12, 10, "#c9a227");
  c.strokeStyle = "rgba(220,220,220,0.5)";
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(215, 350);
  c.quadraticCurveTo(205 + Math.sin(clock * 1.4) * 8, 320, 220, 292);
  c.stroke();

  // Grandad Keeper's portrait above the mantel.
  roundFill(c, 560, 110, 160, 130, 6, "#c9a227");
  box(c, 570, 120, 140, 110, "#33415e");
  oval(c, 640, 168, 26, 30, "#e8cfa8");
  oval(c, 640, 208, 34, 22, "#f0f0f0");
  oval(c, 640, 142, 30, 12, "#2c2c34");

  // The mantel, where the oil can waits.
  box(c, 120, 178, 190, 12, "#6a4526");
  if (!world.flags.oilTaken) drawItemIcon(c, "oil", 215, 152, 1.15);

  // The garden door, with its brass knob.
  roundFill(c, 1130, 180, 110, 240, 10, "#5a3a22");
  box(c, 1142, 192, 86, 216, "#6e4a2c");
  oval(c, 1152, 300, 8, 8, "#c9a227");
}

/* ---------------------------------------------------------------- garden */

function paintGarden(c, world, clock) {
  dusk(c, "#2e3d6b", "#e88a4a");
  starField(c, 3);

  // The low sun, the grey bay, and a boat turning for home.
  oval(c, 260, 290, 52, 52, "#f4a259");
  box(c, 0, 330, VIEW_W, 182, "#33507a");
  for (let i = 0; i < 8; i += 1) box(c, 60 + i * 160, 350 + (i % 3) * 30, 90, 4, "#4a6a96");
  box(c, 640, 360, 90, 14, "#22303f");
  box(c, 678, 336, 7, 26, "#22303f");
  shape(c, [[685, 338], [685, 362], [720, 362]], "#f4e3c2");

  // The cliff and the sandy path.
  shape(c, [[0, SCENE_H], [0, 420], [520, 400], [900, 420], [1280, 400], [1280, SCENE_H]], "#5e6b4a");
  shape(c, [[300, SCENE_H], [420, 430], [860, 430], [1000, SCENE_H]], "#c9b183");
  for (let i = 0; i < 5; i += 1) oval(c, 480 + i * 110, 470 - (i % 2) * 12, 26, 8, "#8a7a55");

  // The flowerpot and its geranium.
  shape(c, [[300, 400], [360, 400], [350, 452], [310, 452]], "#b8452f");
  oval(c, 330, 388, 34, 16, "#3f7a3a");
  oval(c, 318, 378, 9, 9, "#e85d75");
  oval(c, 340, 372, 9, 9, "#e85d75");
  oval(c, 330, 386, 9, 9, "#e85d75");

  // The seagull on its post, head bobbing.
  box(c, 548, 330, 14, 90, "#6a4526");
  const bob = Math.sin(clock * 2) * 3;
  oval(c, 555, 312 + bob, 30, 18, "#f4f4f0");
  oval(c, 580, 300 + bob, 12, 10, "#f4f4f0");
  shape(c, [[590, 298], [604, 302], [590, 306]], "#f4a259");
  oval(c, 584, 296, 2.5, 2.5, "#22303f");
  c.strokeStyle = "#f4f4f0";
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(540, 320);
  c.quadraticCurveTo(520, 300, 512, 306);
  c.stroke();

  // The rusty gate: wide open, or barred and locked.
  c.save();
  c.translate(830, 380);
  if (world.flags.gateOpen) c.rotate(-0.5);
  for (let i = -2; i <= 2; i += 1) stroke(c, [[i * 22, -70], [i * 22, 40]], "#4a3a2c", 7);
  stroke(c, [[-56, -60], [56, -60]], "#4a3a2c", 7);
  stroke(c, [[-56, 20], [56, 20]], "#4a3a2c", 7);
  c.restore();
  if (!world.flags.gateOpen) oval(c, 830, 380, 10, 10, "#c9a227");

  // The tower, its lamp dark until the end.
  shape(c, [[1030, 420], [1048, 150], [1112, 150], [1130, 420]], "#e8ddc8");
  box(c, 1042, 230, 76, 26, "#b8452f");
  box(c, 1036, 320, 88, 26, "#b8452f");
  box(c, 1040, 118, 80, 34, "#22303f");
  box(c, 1050, 124, 60, 22, world.flags.lampLit ? "#ffe9a8" : "#3a3a44");
  shape(c, [[1036, 118], [1080, 92], [1124, 118]], "#b8452f");
  roundFill(c, 1062, 360, 36, 60, 6, "#3a3a44");
  if (world.flags.lampLit) {
    c.save();
    c.globalAlpha = 0.25 + Math.sin(clock * 1.2) * 0.08;
    shape(c, [[1080, 135], [1280, 60], [1280, 210]], "#ffe9a8");
    c.restore();
  }
}

/* ---------------------------------------------------------------- lamp room */

function paintLampRoom(c, world, clock) {
  const lit = world.flags.lampLit;

  // The round stone room: warm when lit, cold dusk when dark.
  const wall = c.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, lit ? "#8a6a3a" : "#4a4a62");
  wall.addColorStop(1, lit ? "#e8b45a" : "#2c2c3e");
  c.fillStyle = wall;
  c.fillRect(0, 0, VIEW_W, SCENE_H);
  c.fillStyle = lit ? "#8a6a3a" : "#45455c";
  c.beginPath();
  c.ellipse(640, 240, 560, 200, 0, Math.PI, TAU);
  c.fill();

  // Two arched windows onto the bay.
  for (const wx of [150, 1130]) {
    roundFill(c, wx - 60, 120, 120, 200, 60, "#2c2c3e");
    box(c, wx - 48, 132, 96, 176, "#e88a4a");
    box(c, wx - 48, 240, 96, 68, "#33507a");
  }
  box(c, 0, 420, VIEW_W, SCENE_H - 420, "#8a5a33");

  // The great lamp: brass bowl, glass chimney, and flame when lit.
  shape(c, [[580, 420], [700, 420], [680, 330], [600, 330]], "#c9a227");
  oval(c, 640, 420, 70, 14, "#8a6a1a");

  c.fillStyle = lit ? "rgba(255, 233, 168, 0.35)" : "rgba(170, 190, 220, 0.16)";
  c.strokeStyle = "rgba(200, 220, 255, 0.8)";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(580, 330);
  c.lineTo(580, 220);
  c.quadraticCurveTo(580, 168, 640, 168);
  c.quadraticCurveTo(700, 168, 700, 220);
  c.lineTo(700, 330);
  c.closePath();
  c.fill();
  c.stroke();

  shape(c, [[612, 168], [668, 168], [656, 148], [624, 148]], "#c9a227");

  if (lit) {
    const flicker = Math.sin(clock * 7) * 4;
    c.save();
    c.globalAlpha = 0.3;
    oval(c, 640, 250, 150 + flicker, 120 + flicker, "#ffe9a8");
    c.restore();
    c.fillStyle = "#ffdf6b";
    c.beginPath();
    c.moveTo(640, 220 + flicker);
    c.quadraticCurveTo(666, 258, 640, 296);
    c.quadraticCurveTo(614, 258, 640, 220 + flicker);
    c.fill();
    c.fillStyle = "#ff9a3c";
    c.beginPath();
    c.moveTo(640, 244);
    c.quadraticCurveTo(654, 268, 640, 292);
    c.quadraticCurveTo(626, 268, 640, 244);
    c.fill();
  } else {
    oval(c, 640, 322, 16, 7, "#3a3a44");
  }

  // The lens facets across the glass.
  for (let i = -2; i <= 2; i += 1) {
    stroke(c, [[640 + i * 30, 330], [640 + i * 30, 190]], "rgba(200, 220, 255, 0.65)", 3);
  }

  // The turning beam, sweeping gently over the sea.
  if (lit) {
    c.save();
    c.globalAlpha = 0.28;
    c.translate(640, 250);
    c.rotate(-0.5 + Math.sin(clock * 0.5) * 0.35);
    c.fillStyle = "#ffe9a8";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(560, -26);
    c.lineTo(560, 26);
    c.closePath();
    c.fill();
    c.restore();
  }

  // The lens crank on the left, with its wooden wheel.
  c.fillStyle = "#6a4526";
  c.beginPath();
  c.arc(220, 380, 44, 0, TAU);
  c.fill();
  c.fillStyle = "#8a5a33";
  c.beginPath();
  c.arc(220, 380, 34, 0, TAU);
  c.fill();
  stroke(c, [[220, 380], [220 + 30 * Math.cos(clock * 0.4), 380 + 30 * Math.sin(clock * 0.4)]], "#c9a227", 6);
  oval(c, 220, 380, 8, 8, "#c9a227");

  // The brass oil gauge: full once the lamp is oiled.
  roundFill(c, 880, 330, 60, 110, 8, "#3a3a44");
  const full = world.flags.lampOiled || lit;
  box(c, 888, 432 - (full ? 88 : 8), 44, full ? 88 : 8, full ? "#f4a259" : "#22303f");
  c.fillStyle = "#e8ddc8";
  c.font = `bold 15px ${SANS}`;
  c.textAlign = "center";
  c.fillText("OIL", 910, 462);
}

/* ---------------------------------------------------------------- Wren */

/** Wren, the keeper's apprentice: red coat, yellow scarf, brown bun. */
function paintWren(c, world, clock) {
  const w = world.wren;
  const walking = w.targetX !== null;
  const bob = walking ? Math.abs(Math.sin(clock * 10)) * 5 : Math.sin(clock * 1.6) * 1.5;
  const x = w.x;
  const y = GROUND_Y - bob;

  c.save();
  c.translate(x, y);
  c.scale(w.facing, 1);

  box(c, -14, -8, 12, 8, "#4a3226");
  box(c, 2, -8, 12, 8, "#4a3226");

  shape(c, [[-18, -6], [-13, -58], [13, -58], [18, -6]], "#b8452f");

  box(c, -12, -58, 24, 9, "#f4c542");
  c.fillStyle = "#f4c542";
  c.beginPath();
  c.moveTo(10, -52);
  c.quadraticCurveTo(26 + Math.sin(clock * 3) * 4, -46, 30, -54);
  c.lineTo(28, -44);
  c.quadraticCurveTo(16, -44, 8, -48);
  c.closePath();
  c.fill();

  oval(c, 0, -72, 14, 15, "#f0c8a0");
  c.fillStyle = "#5a3a22";
  c.beginPath();
  c.arc(0, -76, 14, Math.PI, TAU);
  c.fill();
  oval(c, -6, -90, 8, 7, "#5a3a22");
  oval(c, 6, -72, 2.2, 3, "#22303f");

  c.strokeStyle = "#b8452f";
  c.lineWidth = 7;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(8, -50);
  c.lineTo(18 + (walking ? Math.sin(clock * 10) * 5 : 0), -38);
  c.stroke();

  c.restore();

  c.fillStyle = "rgba(0,0,0,0.25)";
  c.beginPath();
  c.ellipse(x, GROUND_Y + 4, 26, 6, 0, 0, TAU);
  c.fill();
}

/* ---------------------------------------------------------------- spots */

function paintSpots(c, world, clock) {
  for (const spot of hotspotsFor(world)) {
    const pulse = 1 + Math.sin(clock * 3 + spot.x) * 0.08;
    const hot = world.hover === spot.id;
    const radius = spot.r * pulse;

    c.save();
    c.globalAlpha = hot ? 0.95 : 0.55;
    c.strokeStyle = "#ffd94a";
    c.lineWidth = hot ? 5 : 3.5;
    c.beginPath();
    c.arc(spot.x, spot.y, radius, 0, TAU);
    c.stroke();
    c.globalAlpha = hot ? 0.35 : 0.18;
    c.fillStyle = "#ffd94a";
    c.beginPath();
    c.arc(spot.x, spot.y, radius, 0, TAU);
    c.fill();
    c.restore();

    c.font = `bold 19px ${SANS}`;
    const label = spot.label;
    const tw = c.measureText(label).width;
    const lx = Math.max(8, Math.min(VIEW_W - tw - 28, spot.x - tw / 2 - 10));
    const ly = spot.y - spot.r - 40;
    roundFill(c, lx, ly, tw + 20, 30, 15, "rgba(20, 24, 40, 0.88)");
    c.fillStyle = "#ffe9a8";
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText(label, lx + 10, ly + 16);

    c.fillStyle = "#ffd94a";
    c.save();
    c.translate(spot.x, spot.y);
    c.rotate(Math.PI / 4);
    c.fillRect(-5, -5, 10, 10);
    c.restore();
  }
}

/* ---------------------------------------------------------------- icons */

/** Vector icons for the pocket: key, watch, oil can, matchbox. */
export function drawItemIcon(c, id, cx, cy, scale = 1) {
  c.save();
  c.translate(cx, cy);
  c.scale(scale, scale);

  if (id === "key") {
    c.strokeStyle = "#f4c542";
    c.lineWidth = 6;
    c.lineCap = "round";
    c.beginPath();
    c.arc(-8, -4, 9, 0, TAU);
    c.stroke();
    stroke(c, [[0, 0], [18, 10]], "#f4c542", 6);
    stroke(c, [[12, 6], [16, 12]], "#f4c542", 6);
    stroke(c, [[17, 2], [21, 8]], "#f4c542", 6);
  } else if (id === "watch") {
    oval(c, 0, 0, 14, 14, "#f4c542");
    oval(c, 0, 0, 11, 11, "#fff8e6");
    stroke(c, [[0, 0], [0, -7]], "#22303f", 2);
    stroke(c, [[0, 0], [6, 2]], "#22303f", 2);
    stroke(c, [[0, -14], [0, -19]], "#22303f", 2);
  } else if (id === "oil") {
    roundFill(c, -14, -8, 28, 22, 5, "#8a6a2a");
    box(c, -4, -16, 10, 10, "#c9a227");
    shape(c, [[6, -12], [20, -20], [22, -14], [8, -6]], "#c9a227");
    oval(c, -2, 4, 7, 4, "#f4a259");
  } else if (id === "matches") {
    roundFill(c, -15, -9, 30, 18, 3, "#b8452f");
    box(c, -15, -9, 30, 7, "#f4e3c2");
    c.strokeStyle = "#f4c542";
    c.lineWidth = 3;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-8, 12);
    c.lineTo(2, 2);
    c.stroke();
    c.beginPath();
    c.moveTo(2, 12);
    c.lineTo(12, 2);
    c.stroke();
    oval(c, 2, 1, 2.5, 2.5, "#e85d3c");
    oval(c, 12, 1, 2.5, 2.5, "#e85d3c");
  }

  c.restore();
}

/* ---------------------------------------------------------------- pocket */

function paintPocket(c, world) {
  box(c, 0, INVENTORY_Y, VIEW_W, INVENTORY_H, "#1c2233");
  box(c, 0, INVENTORY_Y, VIEW_W, 3, "#2c3450");
  c.fillStyle = "#8a94b8";
  c.font = `bold 17px ${SANS}`;
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.fillText("POCKET", 24, INVENTORY_Y + 30);
  c.fillStyle = "#c9d2ea";
  c.font = `16px ${SANS}`;
  c.fillText("Click an item, then click where to use it", 24, INVENTORY_Y + 62);

  const total = world.inventory.length * 165;
  const start = (VIEW_W - total) / 2 + 60;
  world.inventory.forEach((id, i) => {
    const x = start + i * 165;
    const y = INVENTORY_Y + 14;
    const chosen = world.selected === id;
    roundFill(c, x, y, 155, 76, 12, chosen ? "#3a2f14" : "#2c3450");
    roundStroke(c, x, y, 155, 76, 12, chosen ? "#ffd94a" : "#4a5578", chosen ? 3.5 : 2);
    drawItemIcon(c, id, x + 28, y + 38, 1);
    c.fillStyle = chosen ? "#ffe9a8" : "#e8ecf8";
    c.font = `bold 14px ${SANS}`;
    c.textAlign = "left";
    c.fillText(ITEM_LABEL[id], x + 48, y + 40);
    if (chosen) {
      c.fillStyle = "#ffd94a";
      c.font = `bold 14px ${SANS}`;
      c.fillText("IN USE", x + 48, y + 62);
    }
  });
}

/* ---------------------------------------------------------------- bars */

function paintDialogue(c, world) {
  box(c, 0, DIALOGUE_Y, VIEW_W, DIALOGUE_H, "rgba(16, 20, 36, 0.96)");
  box(c, 0, DIALOGUE_Y, VIEW_W, 3, "#ffd94a");
  c.fillStyle = "#ffd94a";
  c.font = `bold 20px ${SANS}`;
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  c.fillText(world.dialogue.speaker, 28, DIALOGUE_Y + 32);
  c.fillStyle = "#f4f6ff";
  c.font = `26px ${SERIF}`;
  wrapText(c, world.dialogue.text, VIEW_W - 56).forEach((line, i) => {
    c.fillText(line, 28, DIALOGUE_Y + 66 + i * 32);
  });
}

function paintGoal(c, world) {
  roundFill(c, 16, 12, 560, 40, 20, "rgba(16, 20, 36, 0.72)");
  c.fillStyle = "#ffe9a8";
  c.font = `bold 19px ${SANS}`;
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.fillText(`Goal: ${world.objective}`, 32, 33);

  const steps = [
    world.flags.oilTaken, world.flags.matchesTaken, world.flags.gateOpen,
    world.flags.lampOiled, world.flags.lampLit,
  ];
  roundFill(c, VIEW_W - 316, 12, 300, 40, 20, "rgba(16, 20, 36, 0.72)");
  c.fillStyle = "#c9d2ea";
  c.font = `bold 17px ${SANS}`;
  c.fillText("Light the lamp", VIEW_W - 300, 33);
  steps.forEach((done, i) => {
    oval(c, VIEW_W - 116 + i * 22, 32, 7, 7, done ? "#ffd94a" : "#4a5578");
  });
}

function paintToast(c, world) {
  if (!world.toast || Date.now() > world.toastUntil) return;
  c.font = `bold 20px ${SANS}`;
  const tw = c.measureText(world.toast).width;
  const x = (VIEW_W - tw) / 2 - 16;
  roundFill(c, x, INVENTORY_Y - 46, tw + 32, 34, 17, "rgba(20, 24, 40, 0.9)");
  c.fillStyle = "#ffe9a8";
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.fillText(world.toast, x + 16, INVENTORY_Y - 28);
}

function paintTip(c, world) {
  if (!world.hoverVerb || !world.cursor) return;
  c.font = `bold 18px ${SANS}`;
  const tw = c.measureText(world.hoverVerb).width;
  const x = Math.max(8, Math.min(VIEW_W - tw - 28, world.cursor.x + 18));
  const y = Math.max(8, Math.min(VIEW_H - 40, world.cursor.y + 20));
  roundFill(c, x, y, tw + 20, 30, 15, "rgba(20, 24, 40, 0.92)");
  c.fillStyle = "#ffffff";
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.fillText(world.hoverVerb, x + 10, y + 16);
}

/* ---------------------------------------------------------------- win */

function paintWin(c, world, clock) {
  box(c, 0, 0, VIEW_W, VIEW_H, "rgba(10, 14, 30, 0.82)");

  // A soft halo behind the words, never over them.
  c.save();
  c.globalAlpha = 0.2 + Math.sin(clock * 1.2) * 0.04;
  oval(c, 640, 300, 430, 190, "#ffe9a8");
  c.restore();

  c.fillStyle = "#ffd94a";
  c.font = `bold 64px ${SERIF}`;
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.fillText("The light is back!", 640, 250);

  c.fillStyle = "#f4f6ff";
  c.font = `28px ${SERIF}`;
  wrapText(c, "Out on the bay, the ferry sounds its horn — one long, glad note. The rocks are safe tonight.", 860)
    .forEach((line, i) => c.fillText(line, 640, 310 + i * 38));

  const seconds = Math.round((Date.now() - world.startedAt) / 1000);
  c.fillStyle = "#c9d2ea";
  c.font = `21px ${SANS}`;
  c.fillText(`Solved in ${world.clicks} clicks and ${seconds} seconds — Wren, Keeper of the Light`, 640, 440);

  c.fillStyle = "#ffd94a";
  c.font = `bold 24px ${SANS}`;
  c.fillText("Press R to play again", 640, 500);
}

/* ---------------------------------------------------------------- frame */

/** Paint one whole frame: room, spots, Wren, the bars, and the win screen. */
export function render(c, world, clock) {
  c.clearRect(0, 0, VIEW_W, VIEW_H);
  if (world.scene === "cottage") paintCottage(c, world, clock);
  else if (world.scene === "garden") paintGarden(c, world, clock);
  else paintLampRoom(c, world, clock);

  paintGoal(c, world);
  paintSpots(c, world, clock);
  paintWren(c, world, clock);
  paintDialogue(c, world);
  paintPocket(c, world);
  paintToast(c, world);
  paintTip(c, world);
  if (world.flags.won) paintWin(c, world, clock);
}