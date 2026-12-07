// Wren and the Dark Lighthouse — the world's state.
// This file only remembers what is true and offers small helpers that
// change it. Nothing here draws anything.
import { ITEM, ROOM, WREN_START_X, GROUND_Y } from './config.js';
import { LINES } from './dialogue.js';

// What each pocket item is called, and what Wren says when she picks it.
export const ITEM_LABEL = Object.freeze({
  [ITEM.KEY]: "Brass Key",
  [ITEM.WATCH]: "Pocket Watch",
  [ITEM.OIL]: "Oil Can",
  [ITEM.MATCHES]: "Matchbox",
});

export const ITEM_HINT = Object.freeze({
  [ITEM.KEY]: "Heavy, warm from my pocket. It opens the old garden gate.",
  [ITEM.WATCH]: "Grandad Keeper’s watch. It still ticks — 47 minutes to dark.",
  [ITEM.OIL]: "Lamp oil, thick and gold. The lamp drinks this.",
  [ITEM.MATCHES]: "Dry matches, heads bright red. One spark is all the lamp needs.",
});

/** A brand-new evening: Wren in the cottage, key and watch in her pocket. */
export function makeWorld() {
  return {
    scene: ROOM.COTTAGE,
    wren: { x: WREN_START_X, y: GROUND_Y, targetX: null, facing: 1, bob: 0 },
    inventory: [ITEM.KEY, ITEM.WATCH],
    selected: null,
    flags: {
      oilTaken: false,
      matchesTaken: false,
      gateOpen: false,
      lampOiled: false,
      lampLit: false,
      gullMet: false,
      portraitRead: false,
      won: false,
    },
    dialogue: { speaker: "Wren", text: LINES.intro },
    objective: "Light the lighthouse lamp before dark.",
    clicks: 0,
    startedAt: Date.now(),
    hover: null,
    hoverVerb: "",
    toast: "",
    toastUntil: 0,
  };
}

/** Whether the pocket already holds `id`. */
export function carries(world, id) {
  return world.inventory.indexOf(id) !== -1;
}

/** Put `id` in the pocket once; false when it was already there. */
export function collect(world, id) {
  if (carries(world, id)) return false;
  world.inventory.push(id);
  return true;
}

/** Set the spoken line: who says it, and the words. */
export function speak(world, who, words) {
  world.dialogue = { speaker: who, text: words };
}

/** A short note that floats over the pocket (a pickup, a refusal). */
export function notify(world, words) {
  world.toast = words;
  world.toastUntil = Date.now() + 2600;
}

/** How far the quest has come, from 0 to 1. */
export function completion(world) {
  const f = world.flags;
  let steps = 0;
  if (f.oilTaken) steps += 1;
  if (f.matchesTaken) steps += 1;
  if (f.gateOpen) steps += 1;
  if (f.lampOiled) steps += 1;
  if (f.lampLit) steps += 1;
  return steps / 5;
}

/** Minutes left until dark, counted from the pocket watch. */
export function timeLeft(world) {
  const spent = Math.floor((Date.now() - world.startedAt) / 1000);
  return Math.max(0, 47 - Math.floor(spent / 20));
}