// Wren and the Dark Lighthouse — the three rooms and every spot in them
// that answers a click: what it is called, when it shows, and what Wren
// does once she has walked there. The puzzles follow the story: oil feeds
// the lamp, matches spark it, the brass key opens the gate.
import { ITEM, ROOM } from './config.js';
import { carries, collect, speak, notify } from './state.js';
import { LINES } from './dialogue.js';
import { chime, clunk, spark, success } from './sound.js';

/** Build one clickable, glowing spot. */
function mark(id, label, verb, x, y, r, act, when) {
  return { id, label, verb, x, y, r, act, when };
}

/** The spots on screen right now, with their one-shot conditions applied. */
export function hotspotsFor(world) {
  return SCENES[world.scene].spots.filter((spot) => !spot.when || spot.when(world));
}

export const SCENES = {
  [ROOM.COTTAGE]: {
    name: "Keeper's Cottage",
    entry: 300,
    spots: [
      mark("oil", "Oil Can", "Take", 215, 165, 52, (w) => {
        if (w.flags.oilTaken) {
          speak(w, "Wren", LINES.alreadyHave);
          return;
        }
        w.flags.oilTaken = true;
        collect(w, ITEM.OIL);
        chime();
        speak(w, "Wren", LINES.cottageOil);
        notify(w, "Picked up the Oil Can");
      }, (w) => !w.flags.oilTaken),

      mark("fireplace", "Fireplace", "Look", 205, 330, 62, (w) => {
        speak(w, "Wren", w.flags.lampLit ? LINES.cottageFireplaceWarm : LINES.cottageFireplace);
      }),

      mark("portrait", "Grandad’s Portrait", "Look", 640, 190, 56, (w) => {
        if (w.flags.portraitRead) {
          speak(w, "Wren", LINES.cottagePortraitAgain);
        } else {
          w.flags.portraitRead = true;
          speak(w, "Wren", LINES.cottagePortrait);
        }
      }),

      mark("window", "Bay Window", "Look", 880, 200, 54, (w) => {
        speak(w, "Wren", LINES.cottageWindow);
      }),

      mark("door", "Garden Door", "Go", 1160, 400, 60, (w) => {
        clunk();
        w.scene = ROOM.GARDEN;
        w.wren.x = 180;
        w.wren.targetX = null;
        speak(w, "Wren", "Salt air, gulls, and the dark tower. The garden gate is the way through.");
      }),
    ],
  },

  [ROOM.GARDEN]: {
    name: "Cliff Garden",
    entry: 180,
    spots: [
      mark("pot", "Flowerpot", "Look under", 330, 400, 54, (w) => {
        if (w.flags.matchesTaken) {
          speak(w, "Wren", LINES.gardenPotEmpty);
          return;
        }
        w.flags.matchesTaken = true;
        collect(w, ITEM.MATCHES);
        chime();
        speak(w, "Wren", LINES.gardenPot);
        notify(w, "Picked up the Matchbox");
      }),

      mark("gull", "Seagull", "Talk", 560, 300, 56, (w) => {
        // The gull keeps the story: it speaks differently as the quest moves.
        if (w.flags.lampLit) {
          speak(w, "Gull", LINES.gardenGullLit);
        } else if (w.flags.oilTaken) {
          speak(w, "Gull", LINES.gardenGullOil);
        } else {
          w.flags.gullMet = true;
          speak(w, "Gull", LINES.gardenGullFirst);
        }
      }),

      mark("gate", "Rusty Gate", "Open", 830, 380, 58, (w) => {
        if (w.flags.gateOpen) {
          speak(w, "Wren", LINES.gardenGateOpen);
          return;
        }
        if (w.selected === ITEM.KEY) {
          w.flags.gateOpen = true;
          w.selected = null;
          clunk();
          speak(w, "Wren", "The brass key turns with a rusty groan — the gate swings open!");
          notify(w, "The gate is open");
        } else if (carries(w, ITEM.KEY)) {
          speak(w, "Wren", "Locked tight. (Tip: click the Brass Key in my pocket, then click the gate.)");
        } else {
          speak(w, "Wren", LINES.gardenGateLocked);
        }
      }),

      mark("tower", "Lighthouse Door", "Go", 1080, 400, 62, (w) => {
        if (!w.flags.gateOpen) {
          speak(w, "Wren", "The rusty gate blocks the way to the tower. It is locked.");
          return;
        }
        clunk();
        w.scene = ROOM.LAMP;
        w.wren.x = 300;
        w.wren.targetX = null;
        speak(w, "Wren", LINES.lampRoom);
      }),

      mark("sea", "The Bay", "Look", 120, 300, 56, (w) => {
        speak(w, "Wren", LINES.gardenSea);
      }),
    ],
  },

  [ROOM.LAMP]: {
    name: "Lamp Room",
    entry: 300,
    spots: [
      mark("lamp", "The Great Lamp", "Use", 640, 300, 74, (w) => {
        if (w.flags.lampLit) {
          speak(w, "Wren", LINES.lampAlreadyLit);
          return;
        }
        if (w.selected === ITEM.OIL && !w.flags.lampOiled) {
          w.flags.lampOiled = true;
          w.inventory = w.inventory.filter((id) => id !== ITEM.OIL);
          w.selected = null;
          chime();
          speak(w, "Wren", LINES.lampOiled);
          return;
        }
        if (w.selected === ITEM.MATCHES && w.flags.lampOiled) {
          w.flags.lampLit = true;
          w.flags.won = true;
          w.selected = null;
          spark();
          success();
          speak(w, "Wren", LINES.lampLit);
          return;
        }
        if (w.selected === ITEM.MATCHES && !w.flags.lampOiled) {
          speak(w, "Wren", LINES.needOilFirst);
          return;
        }
        if (!w.flags.lampOiled) {
          speak(w, "Wren", LINES.lampEmpty);
          return;
        }
        speak(w, "Wren", LINES.needMatches);
      }),

      mark("crank", "Lens Crank", "Turn", 220, 380, 54, (w) => {
        clunk();
        speak(w, "Wren", LINES.lampCrank);
      }),

      mark("lens", "Glass Lens", "Look", 900, 260, 56, (w) => {
        speak(w, "Wren", LINES.lampLens);
      }),

      mark("lampwindow", "Lamp-room Window", "Look", 1120, 220, 52, (w) => {
        speak(w, "Wren", LINES.lampWindow);
      }),
    ],
  },
};

/** The watch is company, not a tool: it only ever tells the time. */
export function watchLine(world) {
  const left = Math.max(0, 47 - Math.floor((Date.now() - world.startedAt) / 20000));
  return `Grandad's watch: ${left} minutes to dark. The bay is waiting.`;
}

/** An item pressed on a spot that is not its match: a gentle refusal. */
export function refuseUse(world, itemId) {
  if (itemId === ITEM.WATCH) speak(world, "Wren", watchLine(world));
  else speak(world, "Wren", LINES.wrongUse);
}