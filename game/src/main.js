// The Lantern Keeper's Last Night: boot, the fixed-timestep loop, and the screens.
// ?seed=N picks the night (default 1). ?shot=start|play|use|end stages a screenshot
// scene from the real rules and sets window.__shotReady after painting twice.
import { CANVAS_H, CANVAS_W, STEP } from './config.js';
import { attachInput } from './input.js';
import { drawFrame } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, resetWorld, snapshot, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot') || '';

const world = createWorld(seed);
let forceLabels = false;
let shotMode = false;

const hooks = {
  startGame() {
    world.screen = 'play';
    world.ticks = 0;
  },
  restart() {
    resetWorld(world);
    world.screen = 'play';
  },
  pause() {
    world.screen = 'paused';
  },
  resume() {
    world.screen = 'play';
  },
};
attachInput(canvas, world, hooks);

if (shot !== '') {
  shotMode = true;
  const staged = stageShot(shot, world);
  world.screen = staged.screen;
  forceLabels = staged.forceLabels;
}

let last = 0;
let acc = 0;
let painted = 0;

function frame(now) {
  const dt = last === 0 ? STEP : Math.min(0.1, (now - last) / 1000);
  last = now;
  if (world.screen === 'play') {
    acc += dt;
    let guard = 0;
    while (acc >= STEP && guard < 8) {
      stepWorld(world, STEP);
      acc -= STEP;
      guard += 1;
    }
    if (guard === 8) acc = 0;
  } else {
    world.ticks += 1;
  }
  drawFrame(ctx, world, forceLabels);
  painted += 1;
  if (shotMode && painted >= 2 && !window.__shotReady) {
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

// For the two-runs-agree check: the same seed and the same clicks give the same snapshot.
window.__lanternState = () => snapshot(world);
window.__lanternWorld = world;

requestAnimationFrame(frame);
