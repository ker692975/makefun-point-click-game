// Wren and the Dark Lighthouse — the engine: one canvas, one loop.
// Wren walks where you click, then does what you asked; the walk answers
// at once and never leaves you waiting.
import { VIEW_W, VIEW_H, WALK_SPEED } from "./config.js";
import { makeWorld } from "./state.js";
import { render } from "./paint.js";
import { attachInput } from "./input.js";
import { stageShot } from "./shots.js";
import { hotspotsFor } from "./scenes.js";

const canvas = document.getElementById("game");
const ink = canvas.getContext("2d");
const status = document.getElementById("status");

const query = new URLSearchParams(location.search);
const posed = query.has("shot");

const world = makeWorld();
let queued = null;
let previous = performance.now();

/** Ask Wren to walk to x, then run `after` when she arrives. */
function walkTo(x, after) {
  const goal = Math.max(48, Math.min(VIEW_W - 48, x));
  world.wren.targetX = goal;
  world.wren.facing = goal >= world.wren.x ? 1 : -1;
  queued = after;
}

/** Begin the evening again, pockets as they started. */
function restart() {
  const fresh = makeWorld();
  for (const key of Object.keys(world)) world[key] = fresh[key];
  queued = null;
  if (query.has("shot")) stageShot(query.get("shot"), world);
  announce();
}

/** The line screen readers read, kept in step with the game. */
function announce() {
  if (!status) return;
  status.textContent = `${world.dialogue.speaker}: ${world.dialogue.text} Pocket: ${world.inventory.join(", ")}.`;
}

function frame(now) {
  const dt = Math.min(0.05, (now - previous) / 1000);
  previous = now;

  const w = world.wren;
  if (w.targetX !== null) {
    const gap = w.targetX - w.x;
    const stride = WALK_SPEED * dt;
    if (Math.abs(gap) <= stride) {
      w.x = w.targetX;
      w.targetX = null;
      if (queued) {
        const run = queued;
        queued = null;
        run();
        announce();
      }
    } else {
      w.x += Math.sign(gap) * stride;
      w.facing = Math.sign(gap);
    }
  }

  // A ?shot= frame is posed and frozen, so the same seed always gives
  // the same picture; an ordinary play session animates with the clock.
  render(ink, world, posed ? 0 : now / 1000);
  requestAnimationFrame(frame);
}

function fit() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}

window.addEventListener("resize", fit);
fit();

// Pose the scene before the very first frame.
if (query.has("shot")) stageShot(query.get("shot"), world);

attachInput(canvas, world, { walkTo, restart });
announce();
requestAnimationFrame(frame);

// A small handle for headless play-tests.
window.__wren = {
  state: world,
  walkTo,
  restart,
  spots: () => hotspotsFor(world),
  pick: (id) => { world.selected = id; },
};