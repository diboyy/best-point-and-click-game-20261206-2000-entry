// The world of The Lantern Keeper's Last Night: the state, the story puzzle chain, and the
// rules that move Wren. One fixed timestep (STEP) drives everything; nothing here reads
// the clock, so the same seed and the same clicks always play the same night.
import { FLOOR_Y, HOTSPOTS, STEP, WALK_SPEED, hotspotById } from './config.js';
import { lookText, marenLine, useLine, wrongUseText } from './dialogue.js';
import { addItem, hasItem, removeItem, startingInventory } from './inventory.js';
import { makeRng } from './random.js';

// The story steps, in the order the night asks for them; the totals screen counts these.
export const STORY_STEPS = [
  'talked', 'canTaken', 'canFilled', 'oilPoured', 'wickTrimmed',
  'drawerOpen', 'tinderPlaced', 'logbookGiven', 'flintTaken', 'lanternLit',
];

export function createWorld(seed) {
  const world = {
    seed,
    rng: makeRng(seed),
    screen: 'title',
    ticks: 0,
    wren: { x: 350, targetX: 350, walking: false, facing: 1, bob: 0 },
    selected: null,
    inventory: startingInventory(),
    flags: {},
    dialogue: null,
    linesSpoken: 0,
    hoverId: null,
    pendingAction: null,
    winTimer: 0,
    stars: [],
    waves: [],
  };
  resetWorld(world);
  return world;
}

export function resetWorld(world) {
  world.screen = 'title';
  world.ticks = 0;
  world.wren.x = 350;
  world.wren.targetX = 350;
  world.wren.walking = false;
  world.wren.facing = 1;
  world.wren.bob = 0;
  world.selected = null;
  world.inventory = startingInventory();
  world.flags = {};
  world.dialogue = null;
  world.linesSpoken = 0;
  world.hoverId = null;
  world.pendingAction = null;
  world.winTimer = 0;
  world.stars = [];
  world.waves = [];
  const rng = makeRng(world.seed);
  for (let i = 0; i < 90; i += 1) {
    world.stars.push({ x: rng.range(0, 1280), y: rng.range(0, 300), r: rng.range(0.6, 2.2), tw: rng.range(0, 6.28) });
  }
  for (let i = 0; i < 14; i += 1) {
    world.waves.push({ x: rng.range(0, 1280), y: rng.range(420, 500), len: rng.range(30, 90), ph: rng.range(0, 6.28) });
  }
}

export function stepsDone(world) {
  let done = 0;
  for (let i = 0; i < STORY_STEPS.length; i += 1) {
    if (world.flags[STORY_STEPS[i]]) done += 1;
  }
  return done;
}

export function playSeconds(world) {
  return world.ticks * STEP;
}

export function formatTime(world) {
  const total = Math.floor(playSeconds(world));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

// Hotspots the player can click right now: the logbook only after the window is looked
// through, the oil can and the flint only until they are taken.
export function visibleHotspots(world) {
  const out = [];
  for (let i = 0; i < HOTSPOTS.length; i += 1) {
    const h = HOTSPOTS[i];
    if (h.needs && !world.flags[h.needs]) continue;
    if (h.id === 'oilcan' && world.flags.canTaken) continue;
    if (h.id === 'flint' && world.flags.flintTaken) continue;
    if (h.id === 'logbook' && world.flags.logbookTaken) continue;
    out.push(h);
  }
  return out;
}

export function hotspotAt(world, x, y) {
  const list = visibleHotspots(world);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const r = list[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return list[i];
  }
  return null;
}

function say(world, speaker, text) {
  world.dialogue = { speaker, text };
  world.linesSpoken += 1;
}

// Wren walks to a floor point at once; the walk is visible, never a wait.
export function requestWalk(world, x) {
  world.wren.targetX = Math.max(60, Math.min(1220, x));
  world.pendingAction = null;
}

// Walk to a hotspot, then use it (with the selected inventory object, if any).
export function requestHotspot(world, hotspotId, itemId) {
  const h = hotspotById(hotspotId);
  if (!h) return;
  world.wren.targetX = h.standX;
  world.pendingAction = { hotspotId, itemId: itemId || null };
}

// One fixed step: walk, arrive, act, and count down to the mission-complete screen.
export function stepWorld(world, dt) {
  if (world.screen !== 'play') return;
  world.ticks += 1;
  const wren = world.wren;
  const dx = wren.targetX - wren.x;
  if (Math.abs(dx) > 2) {
    const move = Math.sign(dx) * WALK_SPEED * dt;
    wren.x += Math.abs(move) > Math.abs(dx) ? dx : move;
    wren.facing = dx > 0 ? 1 : -1;
    wren.walking = true;
    wren.bob += dt * 10;
  } else {
    wren.x = wren.targetX;
    wren.walking = false;
    if (world.pendingAction) {
      const action = world.pendingAction;
      world.pendingAction = null;
      actOn(world, action.hotspotId, action.itemId);
    }
  }
  if (world.flags.lanternLit && world.winTimer > 0) {
    world.winTimer -= 1;
    if (world.winTimer === 0) world.screen = 'complete';
  }
}

// The heart of the game: what happens when Wren reaches a hotspot, with or without an
// inventory object in hand. A wrong use answers in character and never strands the player.
export function actOn(world, hotspotId, itemId) {
  const f = world.flags;
  if (hotspotId === 'maren') {
    if (itemId === 'logbook' && hasItem(world.inventory, 'logbook')) {
      const line = useLine('logbook', 'maren', f);
      removeItem(world.inventory, 'logbook');
      f.logbookGiven = true;
      say(world, 'Maren', line);
      return;
    }
    if (itemId) {
      say(world, 'Wren', wrongUseText(itemId, 'maren'));
      return;
    }
    f.talked = true;
    say(world, 'Maren', marenLine(f));
    return;
  }
  if (hotspotId === 'oilcan') {
    if (itemId) {
      say(world, 'Wren', wrongUseText(itemId, 'oilcan'));
      return;
    }
    f.canTaken = true;
    addItem(world.inventory, 'oilcan');
    say(world, 'Wren', 'You take the oil can. It is light \u2014 empty as a promise.');
    return;
  }
  if (hotspotId === 'drum') {
    if (itemId === 'oilcan' && hasItem(world.inventory, 'oilcan')) {
      if (f.canFilled) {
        say(world, 'Wren', 'The can is already full to the brim.');
      } else {
        const line = useLine('oilcan', 'drum', f);
        f.canFilled = true;
        say(world, 'Wren', line);
      }
      return;
    }
    if (itemId) {
      say(world, 'Wren', wrongUseText(itemId, 'drum'));
      return;
    }
    say(world, 'Wren', lookText('drum', f));
    return;
  }
  if (hotspotId === 'drawer') {
    if (f.drawerOpen) {
      if (!f.tinderTaken) {
        f.tinderTaken = true;
        addItem(world.inventory, 'tinder');
        say(world, 'Wren', 'You take the bundle of dry tinder, wrapped in oilcloth. Dry as bone.');
      } else {
        say(world, 'Wren', lookText('drawer', f));
      }
      return;
    }
    if (itemId === 'brasskey') {
      const line = useLine('brasskey', 'drawer', f);
      f.drawerOpen = true;
      say(world, 'Wren', line);
      return;
    }
    if (itemId) {
      say(world, 'Wren', wrongUseText(itemId, 'drawer'));
      return;
    }
    say(world, 'Wren', 'Locked. The little brass lock wants the brass key Maren gave you.');
    return;
  }
  if (hotspotId === 'window') {
    if (itemId) {
      say(world, 'Wren', wrongUseText(itemId, 'window'));
      return;
    }
    f.windowLooked = true;
    say(world, 'Wren', lookText('window', f));
    return;
  }
  if (hotspotId === 'logbook') {
    if (itemId) {
      say(world, 'Wren', wrongUseText(itemId, 'logbook'));
      return;
    }
    f.logbookTaken = true;
    addItem(world.inventory, 'logbook');
    say(world, 'Wren', 'You take the logbook from the ledge. Its pages smell of salt and lamp oil.');
    return;
  }
  if (hotspotId === 'flint') {
    if (itemId) {
      say(world, 'Wren', wrongUseText(itemId, 'flint'));
      return;
    }
    f.flintTaken = true;
    addItem(world.inventory, 'flint');
    say(world, 'Wren', 'You pocket the flint stone. Grey, sharp, and cold as the sea.');
    return;
  }
  if (hotspotId === 'mechanism') {
    if (!itemId) {
      say(world, 'Wren', lookText('mechanism', f));
      return;
    }
    if (itemId === 'oilcan') {
      if (!f.canFilled) say(world, 'Wren', 'The can is empty. Fill it at the drum first.');
      else if (!f.oilPoured) {
        const line = useLine('oilcan', 'mechanism', f);
        f.oilPoured = true;
        say(world, 'Wren', line);
      } else say(world, 'Wren', 'The lamp\u2019s belly is full already.');
      return;
    }
    if (itemId === 'knife') {
      if (!f.oilPoured) say(world, 'Wren', 'Oil first, Maren always says \u2014 a trimmed wick with nothing to drink is just a thread.');
      else if (!f.wickTrimmed) {
        const line = useLine('knife', 'mechanism', f);
        f.wickTrimmed = true;
        say(world, 'Wren', line);
      } else say(world, 'Wren', 'The wick is trimmed straight already.');
      return;
    }
    if (itemId === 'tinder') {
      if (!f.wickTrimmed) say(world, 'Wren', 'Trim the wick first, or the tinder will only smoke.');
      else if (!f.tinderPlaced) {
        const line = useLine('tinder', 'mechanism', f);
        f.tinderPlaced = true;
        removeItem(world.inventory, 'tinder');
        say(world, 'Wren', line);
      } else say(world, 'Wren', 'The tinder is tucked beneath the wick already.');
      return;
    }
    if (itemId === 'flint') {
      if (!f.wickTrimmed) say(world, 'Wren', 'The flint strikes, but the wick is ragged \u2014 the spark finds nothing to hold.');
      else if (!f.tinderPlaced) say(world, 'Wren', 'The flint strikes, and the spark dies in the damp air. Something dry must catch it.');
      else {
        const line = useLine('flint', 'mechanism', f);
        f.lanternLit = true;
        world.winTimer = 90;
        say(world, 'Wren', line);
      }
      return;
    }
    say(world, 'Wren', wrongUseText(itemId, 'mechanism'));
    return;
  }
  say(world, 'Wren', lookText(hotspotId, f));
}

// A small deterministic snapshot, for the two-runs-agree check: same seed, same clicks,
// same snapshot.
export function snapshot(world) {
  return JSON.stringify({
    screen: world.screen,
    ticks: world.ticks,
    x: Math.round(world.wren.x),
    inventory: world.inventory.slice(),
    selected: world.selected,
    flags: world.flags,
    lines: world.linesSpoken,
    dialogue: world.dialogue ? world.dialogue.text : null,
  });
}
