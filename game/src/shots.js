// The screenshot scenes behind ?shot=start|play|use|end. Each one plays the real rules
// forward from a fresh world, clicking the way a player would — walk to a hotspot, then
// use it — so the frame is what a short game really looks like, and the same seed always
// gives the same frame.
import { STEP } from './config.js';
import { actOn, createWorld, requestHotspot, resetWorld, stepWorld } from './world.js';

const MAX_WALK_STEPS = 60 * 30;

// Walk to a hotspot and use it, stepping the fixed timestep until Wren arrives and the
// action is done (or the walk runs out of time, which never happens on this small floor).
function doHotspot(world, hotspotId, itemId) {
  if (itemId) world.selected = itemId;
  requestHotspot(world, hotspotId, itemId || null);
  for (let i = 0; i < MAX_WALK_STEPS; i += 1) {
    stepWorld(world, STEP);
    if (!world.wren.walking && !world.pendingAction) break;
  }
  world.selected = null;
}

// The full solve, in story order: talk, take the can, fill it, pour it, trim the wick,
// open the drawer, take the tinder, find the logbook, give it to Maren, take the flint,
// tuck the tinder, strike the flint.
export function solveGame(world) {
  doHotspot(world, 'maren', null);
  doHotspot(world, 'oilcan', null);
  doHotspot(world, 'drum', 'oilcan');
  doHotspot(world, 'mechanism', 'oilcan');
  doHotspot(world, 'mechanism', 'knife');
  doHotspot(world, 'drawer', 'brasskey');
  doHotspot(world, 'drawer', null);
  doHotspot(world, 'window', null);
  doHotspot(world, 'logbook', null);
  doHotspot(world, 'maren', 'logbook');
  doHotspot(world, 'flint', null);
  doHotspot(world, 'mechanism', 'tinder');
  doHotspot(world, 'mechanism', 'flint');
  for (let i = 0; i < 120; i += 1) stepWorld(world, STEP);
}

/**
 * Set `world` to the named scene and return the screen to draw and whether hotspot
 * labels are forced on. start: the title over the painted scene. play: mid-game, Wren
 * beside Maren after talking to her, the dialogue line showing, two objects in the pack.
 * use: the oil can just poured into the mechanism, still in hand. end: the lantern lit,
 * the beam across the sea, the mission-complete screen with its totals.
 */
export function stageShot(name, world) {
  resetWorld(world);
  world.screen = 'play';
  if (name === 'start') {
    world.screen = 'title';
    world.ticks = 120;
    return { screen: 'title', forceLabels: false };
  }
  if (name === 'play') {
    doHotspot(world, 'maren', null);
    world.hoverId = 'maren';
    return { screen: 'play', forceLabels: true };
  }
  if (name === 'use') {
    doHotspot(world, 'maren', null);
    doHotspot(world, 'oilcan', null);
    doHotspot(world, 'drum', 'oilcan');
    doHotspot(world, 'mechanism', 'oilcan');
    world.selected = 'oilcan';
    world.hoverId = 'mechanism';
    return { screen: 'play', forceLabels: true };
  }
  solveGame(world);
  return { screen: world.screen, forceLabels: false };
}

export { actOn, createWorld };
