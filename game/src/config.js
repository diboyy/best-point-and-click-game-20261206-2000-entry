// The fixed numbers of The Lantern Keeper's Last Night: canvas size, the fixed timestep,
// the floor Wren walks on, walk speed, and every hotspot's place in the painted scene.
// Nothing here changes at run time, so the scene is the same for every seed.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const STEP = 1 / 60;
export const FLOOR_Y = 500;
export const WALK_SPEED = 170;
export const INVENTORY_TOP = 636;
export const DIALOGUE_TOP = 528;
export const DIALOGUE_BOTTOM = 628;

// Verbs decide the cursor and the first thing a click does: talk shows a speech bubble,
// take and use show a hand, look shows an eye.
export const VERB_TALK = 'talk';
export const VERB_TAKE = 'take';
export const VERB_USE = 'use';
export const VERB_LOOK = 'look';

// Hotspots, in the order they are checked (later ones win when rects overlap).
// standX is where Wren stops to use the hotspot; the floor is FLOOR_Y.
export const HOTSPOTS = [
  {
    id: 'drum', label: 'Oil Drum', verb: VERB_USE,
    rect: { x: 36, y: 408, w: 112, h: 112 }, standX: 92,
    hint: 'Fill the oil can',
  },
  {
    id: 'oilcan', label: 'Oil Can', verb: VERB_TAKE,
    rect: { x: 148, y: 388, w: 104, h: 74 }, standX: 200,
    hint: 'Take the oil can',
  },
  {
    id: 'drawer', label: 'Locked Drawer', verb: VERB_USE,
    rect: { x: 330, y: 388, w: 92, h: 92 }, standX: 376,
    hint: 'Open with the brass key',
  },
  {
    id: 'window', label: 'Dusty Window', verb: VERB_LOOK,
    rect: { x: 468, y: 276, w: 122, h: 112 }, standX: 529,
    hint: 'Look inside',
  },
  {
    id: 'logbook', label: 'Logbook', verb: VERB_TAKE,
    rect: { x: 500, y: 372, w: 64, h: 34 }, standX: 529,
    hint: 'Take the logbook',
    needs: 'windowLooked',
  },
  {
    id: 'maren', label: 'Maren, the Keeper', verb: VERB_TALK,
    rect: { x: 688, y: 320, w: 104, h: 190 }, standX: 696,
    hint: 'Talk to Maren',
  },
  {
    id: 'flint', label: 'Flint Stone', verb: VERB_TAKE,
    rect: { x: 848, y: 462, w: 84, h: 58 }, standX: 890,
    hint: 'Take the flint',
  },
  {
    id: 'mechanism', label: 'Lantern Mechanism', verb: VERB_USE,
    rect: { x: 1028, y: 412, w: 116, h: 108 }, standX: 1086,
    hint: 'Work the lantern',
  },
];

export function hotspotById(id) {
  for (let i = 0; i < HOTSPOTS.length; i += 1) {
    if (HOTSPOTS[i].id === id) return HOTSPOTS[i];
  }
  return null;
}
