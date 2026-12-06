// Input for The Lantern Keeper's Last Night: mouse clicks that walk and use, a cursor that
// answers what each hotspot does, inventory clicks that pick an object up, and P / Escape
// to pause. All coordinates are converted from the page into the 1280x720 game space.
import { CANVAS_H, CANVAS_W, INVENTORY_TOP, VERB_LOOK, VERB_TALK } from './config.js';
import { hotspotAt, requestHotspot, requestWalk } from './world.js';
import { ITEM_DEFS } from './inventory.js';

// Tiny drawn cursors, as data URIs, so the cursor itself says what a hotspot answers:
// a speech bubble over Maren, an eye over things to look at, a hand over things to take
// or use.
const CURSORS = {
  talk: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Cpath d='M4 6h24v14H16l-6 6v-6H4z' fill='%23ffe9b0' stroke='%23221c10' stroke-width='2'/%3E%3Ccircle cx='11' cy='13' r='1.6' fill='%23221c10'/%3E%3Ccircle cx='16' cy='13' r='1.6' fill='%23221c10'/%3E%3Ccircle cx='21' cy='13' r='1.6' fill='%23221c10'/%3E%3C/svg%3E\") 6 6, pointer",
  look: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Cpath d='M2 16C8 8 24 8 30 16 24 24 8 24 2 16z' fill='%23ffe9b0' stroke='%23221c10' stroke-width='2'/%3E%3Ccircle cx='16' cy='16' r='5' fill='%23221c10'/%3E%3C/svg%3E\") 16 16, pointer",
  hand: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Cpath d='M10 16V7a2.5 2.5 0 015 0v7V5a2.5 2.5 0 015 0v8 0a2.5 2.5 0 015 0v6a9 9 0 01-9 9h-1a9 9 0 01-7-3.3L4 19a2.4 2.4 0 013.7-3L10 18z' fill='%23ffe9b0' stroke='%23221c10' stroke-width='2'/%3E%3C/svg%3E\") 10 6, pointer",
};

function toGame(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

// Which inventory slot, if any, sits under a game-space point. Slots are laid out in the
// same order and size as render.js draws them, so clicks and pictures always agree.
export function inventorySlotAt(world, x, y) {
  if (y < INVENTORY_TOP + 8 || y > CANVAS_H - 8) return -1;
  const slotW = 108;
  const gap = 12;
  const total = world.inventory.length * slotW + (world.inventory.length - 1) * gap;
  const startX = (CANVAS_W - total) / 2;
  for (let i = 0; i < world.inventory.length; i += 1) {
    const sx = startX + i * (slotW + gap);
    if (x >= sx && x <= sx + slotW) return i;
  }
  return -1;
}

export function attachInput(canvas, world, hooks) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toGame(canvas, event);
    if (world.screen !== 'play') {
      canvas.style.cursor = 'pointer';
      world.hoverId = null;
      return;
    }
    if (p.y >= INVENTORY_TOP) {
      const slot = inventorySlotAt(world, p.x, p.y);
      canvas.style.cursor = slot >= 0 ? 'pointer' : 'default';
      world.hoverId = null;
      return;
    }
    const hot = hotspotAt(world, p.x, p.y);
    world.hoverId = hot ? hot.id : null;
    if (!hot) {
      canvas.style.cursor = 'default';
      return;
    }
    canvas.style.cursor = hot.verb === VERB_TALK ? CURSORS.talk : hot.verb === VERB_LOOK ? CURSORS.look : CURSORS.hand;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toGame(canvas, event);
    if (world.screen === 'title') {
      hooks.startGame();
      return;
    }
    if (world.screen === 'complete') {
      hooks.restart();
      return;
    }
    if (world.screen === 'paused') {
      hooks.resume();
      return;
    }
    if (world.screen !== 'play') return;
    if (p.y >= INVENTORY_TOP) {
      const slot = inventorySlotAt(world, p.x, p.y);
      if (slot >= 0) {
        const id = world.inventory[slot];
        world.selected = world.selected === id ? null : id;
        world.dialogue = { speaker: 'Wren', text: world.selected ? ITEM_DEFS[id].name + ' \u2014 in hand.' : '' };
        if (!world.selected) world.dialogue = null;
      }
      return;
    }
    const hot = hotspotAt(world, p.x, p.y);
    if (hot) {
      const item = world.selected;
      world.selected = null;
      requestHotspot(world, hot.id, item);
      return;
    }
    world.selected = null;
    requestWalk(world, p.x);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') {
      if (world.screen === 'play') hooks.pause();
      else if (world.screen === 'paused') hooks.resume();
    }
  });
}
