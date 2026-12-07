// Wren and the Dark Lighthouse — the shared measuring stick.
// Everything is painted on one 1280x720 canvas: the world on top, the
// spoken line in the middle, the pocket at the bottom. A click on the
// ground moves Wren; a click on a marked spot walks her there first.

export const VIEW_W = 1280, VIEW_H = 720;
export const SCENE_H = 512, DIALOGUE_Y = 512, DIALOGUE_H = 104;
export const INVENTORY_Y = 616, INVENTORY_H = 104;
export const WALK_SPEED = 340, GROUND_Y = 452, WREN_START_X = 300;

// The four things that can sit in the pocket.
export const ITEM = Object.freeze({
  KEY: 'key', WATCH: 'watch', OIL: 'oil', MATCHES: 'matches',
});

// The three painted rooms.
export const ROOM = Object.freeze({
  COTTAGE: 'cottage', GARDEN: 'garden', LAMP: 'lamp',
});