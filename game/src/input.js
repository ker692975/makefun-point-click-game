// Wren and the Dark Lighthouse — mouse and keyboard.
// A click on the ground becomes a walk; a click on a glowing spot becomes
// a walk and then a look, a take, a talk or an open; a click on a pocket
// item picks it up for use. The cursor always says what will answer.

import { VIEW_W, VIEW_H, INVENTORY_Y } from "./config.js";
import { ITEM_LABEL, ITEM_HINT, speak, notify } from "./state.js";
import { hotspotsFor, refuseUse } from "./scenes.js";
import { blip, fail, toggleMute } from "./sound.js";

const SLOT_W = 165;
const SLOT_H = 76;

/** The pocket's slots, left to right, in canvas coordinates. */
export function pocketSlots(world) {
  const total = world.inventory.length * SLOT_W;
  const start = (VIEW_W - total) / 2 + 60;
  return world.inventory.map((id, i) => ({
    id,
    x: start + i * SLOT_W,
    y: INVENTORY_Y + 14,
    w: SLOT_W - 10,
    h: SLOT_H,
  }));
}

function contains(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

/** The glowing spot under the pointer, if any. */
export function spotAt(world, px, py) {
  for (const spot of hotspotsFor(world)) {
    const dx = px - spot.x;
    const dy = py - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

/** Wire the canvas and the window to `hooks` (walkTo, restart). */
export function attachInput(canvas, world, hooks) {
  /** Canvas coordinates of a pointer event, at any on-screen size. */
  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  /** Update the name and the cursor for whatever is under the pointer. */
  function describe(p) {
    const spot = spotAt(world, p.x, p.y);
    world.hover = spot ? spot.id : null;
    world.hoverVerb = spot ? `${spot.verb} ${spot.label}` : "";
    const slot = pocketSlots(world).find((s) => contains(p.x, p.y, s));
    if (slot) {
      world.hover = `item:${slot.id}`;
      world.hoverVerb = `${ITEM_LABEL[slot.id]} — click to ${world.selected === slot.id ? "put away" : "use"}`;
    }
    canvas.style.cursor = world.hover ? "pointer" : "default";
  }

  canvas.addEventListener("pointermove", (event) => {
    const p = toView(event);
    world.cursor = p;
    describe(p);
  });

  canvas.addEventListener("pointerdown", (event) => {
    const p = toView(event);
    world.clicks += 1;
    if (world.flags.won) return;

    const slot = pocketSlots(world).find((s) => contains(p.x, p.y, s));
    if (slot) {
      world.selected = world.selected === slot.id ? null : slot.id;
      blip();
      if (world.selected) {
        speak(world, "Wren", `${ITEM_LABEL[slot.id]}: ${ITEM_HINT[slot.id]}`);
      }
      return;
    }

    const spot = spotAt(world, p.x, p.y);
    if (!spot) {
      hooks.walkTo(p.x, null);
      return;
    }
    hooks.walkTo(spot.x, () => {
      if (world.selected && spot.id !== "lamp" && spot.id !== "gate") {
        const item = world.selected;
        world.selected = null;
        fail();
        refuseUse(world, item);
        return;
      }
      spot.act(world);
    });
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "m" || event.key === "M") {
      notify(world, toggleMute() ? "Sound off (M to turn back on)" : "Sound on");
      return;
    }
    if (event.key === "r" || event.key === "R") {
      hooks.restart();
      return;
    }
    if (event.key >= "1" && event.key <= "9") {
      const id = world.inventory[Number(event.key) - 1];
      if (id) {
        world.selected = world.selected === id ? null : id;
        blip();
      }
      return;
    }
    if (event.key === "Escape") {
      world.selected = null;
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      const list = hotspotsFor(world);
      if (list.length === 0) return;
      const at = list.findIndex((s) => s.id === world.hover);
      const next = list[(at + 1) % list.length];
      world.hover = next.id;
      world.hoverVerb = `${next.verb} ${next.label} — Enter to use`;
      return;
    }
    if (event.key === "Enter") {
      const spot = hotspotsFor(world).find((s) => s.id === world.hover);
      if (spot) hooks.walkTo(spot.x, () => spot.act(world));
    }
  });
}