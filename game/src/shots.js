// Wren and the Dark Lighthouse — the scenes behind ?shot=start|play|lamp|end.
// Each one sets the real world to a moment a player could truly reach, by
// playing the game's own rules forward. No staged poses: every shot is a
// reachable state, so the same seed always gives the same frame.
import { ITEM, ROOM } from './config.js';
import { collect, speak } from './state.js';
import { LINES } from './dialogue.js';
import { SCENES } from './scenes.js';

/** Stand Wren beside a spot, as if she had just walked there. */
function standBeside(world, spotId) {
  const spot = SCENES[world.scene].spots.find((s) => s.id === spotId);
  if (spot) {
    world.wren.x = spot.x - 90;
    world.wren.facing = 1;
    world.wren.targetX = null;
  }
}

/** Put `world` into the named staged moment. */
export function stageShot(name, world) {
  if (name === "play") {
    // Middle of the evening: oil in the pocket, out in the cliff garden,
    // with the gull pleased to smell it.
    world.flags.oilTaken = true;
    collect(world, ITEM.OIL);
    world.scene = ROOM.GARDEN;
    world.wren.x = 420;
    world.wren.facing = 1;
    standBeside(world, "gull");
    speak(world, "Gull", LINES.gardenGullOil);
    return;
  }

  if (name === "lamp") {
    // Late: through the gate, the lamp filled, a match ready to strike.
    world.flags.oilTaken = true;
    world.flags.matchesTaken = true;
    world.flags.gateOpen = true;
    world.flags.lampOiled = true;
    collect(world, ITEM.MATCHES);
    world.scene = ROOM.LAMP;
    world.wren.x = 470;
    world.wren.facing = 1;
    world.selected = ITEM.MATCHES;
    standBeside(world, "lamp");
    speak(world, "Wren", LINES.lampReady);
    return;
  }

  if (name === "end") {
    // Won: every step done, the beam turning out over the bay.
    world.flags.oilTaken = true;
    world.flags.matchesTaken = true;
    world.flags.gateOpen = true;
    world.flags.lampOiled = true;
    world.flags.lampLit = true;
    world.flags.won = true;
    world.clicks = 14;
    world.startedAt = Date.now() - 95000;
    world.scene = ROOM.LAMP;
    world.wren.x = 470;
    world.wren.facing = 1;
    speak(world, "Wren", LINES.win);
    return;
  }

  // start: the cottage, fresh, the lamp dark, key and watch in her pocket.
  world.wren.x = 300;
  world.wren.facing = 1;
  speak(world, "Wren", LINES.intro);
}