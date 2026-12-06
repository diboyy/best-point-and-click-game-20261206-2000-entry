// The painting of The Lantern Keeper's Last Night: one dusk scene on a 1280x720 canvas —
// the cliffside cottage, the lighthouse tower and its great lantern, Maren in her long
// grey coat, Wren in his red scarf — plus the dialogue panel, the inventory strip, and
// the title, paused and mission-complete screens. All art is drawn, never loaded.
import { CANVAS_H, CANVAS_W, DIALOGUE_BOTTOM, DIALOGUE_TOP, FLOOR_Y, INVENTORY_TOP, hotspotById } from './config.js';
import { formatTime, stepsDone, STORY_STEPS, visibleHotspots } from './world.js';
import { ITEM_DEFS } from './inventory.js';

const GOLD = '#e8b64c';
const PARCHMENT = '#f3e3c0';
const INK = '#241a10';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i += 1) {
    const trial = line === '' ? words[i] : line + ' ' + words[i];
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = words[i];
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

// ---- the painted scene ----

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, 460);
  g.addColorStop(0, '#141b38');
  g.addColorStop(0.55, '#2c3560');
  g.addColorStop(0.85, '#7a4a52');
  g.addColorStop(1, '#c97a4e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, 470);
  const tw = 0.5 + 0.5 * Math.sin(world.ticks * 0.05);
  for (let i = 0; i < world.stars.length; i += 1) {
    const s = world.stars[i];
    ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(s.tw + tw));
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.283);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(150, 110, 42, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = '#d9cba6';
  ctx.beginPath();
  ctx.arc(136, 100, 9, 0, 6.283);
  ctx.arc(162, 122, 7, 0, 6.283);
  ctx.fill();
}

function drawSea(ctx, world) {
  ctx.fillStyle = '#16263e';
  ctx.fillRect(0, 420, 470, 80);
  ctx.fillStyle = '#1e3a5c';
  ctx.fillRect(0, 420, 470, 10);
  ctx.strokeStyle = 'rgba(180, 210, 235, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < world.waves.length; i += 1) {
    const w = world.waves[i];
    const sway = Math.sin(world.ticks * 0.03 + w.ph) * 4;
    ctx.beginPath();
    ctx.moveTo(w.x, w.y + sway);
    ctx.lineTo(w.x + w.len, w.y + sway);
    ctx.stroke();
  }
  ctx.fillStyle = '#0d1526';
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.lineTo(60, 452);
  ctx.lineTo(120, 488);
  ctx.lineTo(190, 446);
  ctx.lineTo(260, 490);
  ctx.lineTo(330, 458);
  ctx.lineTo(420, 500);
  ctx.lineTo(0, 500);
  ctx.fill();
  ctx.fillStyle = '#22314a';
  ctx.beginPath();
  ctx.moveTo(40, 500);
  ctx.lineTo(90, 460);
  ctx.lineTo(150, 500);
  ctx.fill();
}

function drawCottage(ctx, world) {
  ctx.fillStyle = '#5d5348';
  ctx.fillRect(300, 330, 360, 230);
  ctx.fillStyle = '#6d6154';
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      if ((row + col) % 3 === 0) ctx.fillRect(304 + col * 40, 334 + row * 32, 36, 28);
    }
  }
  ctx.fillStyle = '#3a2c22';
  ctx.beginPath();
  ctx.moveTo(280, 340);
  ctx.lineTo(480, 250);
  ctx.lineTo(680, 340);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a382a';
  ctx.fillRect(300, 330, 360, 12);
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(610, 268, 34, 70);
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(596, 430, 56, 130);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(606, 444, 36, 8);
  // The dusty window, warm from the lamp inside.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(468, 276, 122, 112);
  ctx.fillStyle = world.flags.lanternLit ? '#ffd98a' : '#f7c95e';
  ctx.fillRect(478, 286, 102, 92);
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(529, 286);
  ctx.lineTo(529, 378);
  ctx.moveTo(478, 332);
  ctx.lineTo(580, 332);
  ctx.stroke();
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(462, 382, 134, 10);
  if (world.flags.windowLooked && !world.flags.logbookTaken) {
    ctx.fillStyle = '#7a4a26';
    ctx.fillRect(508, 356, 44, 26);
    ctx.fillStyle = '#f3e3c0';
    ctx.fillRect(512, 360, 36, 18);
    ctx.strokeStyle = '#7a4a26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(530, 360);
    ctx.lineTo(530, 378);
    ctx.stroke();
  }
}

function drawTower(ctx, world) {
  ctx.fillStyle = '#8a2f28';
  ctx.fillRect(1040, 130, 120, 430);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(1040, 200, 120, 70);
  ctx.fillRect(1040, 340, 120, 70);
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(1030, 118, 140, 16);
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(1052, 66, 96, 56);
  ctx.fillStyle = world.flags.lanternLit ? '#ffe9a8' : '#3a4a58';
  ctx.fillRect(1060, 74, 80, 40);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1100, 74);
  ctx.lineTo(1100, 114);
  ctx.moveTo(1073, 74);
  ctx.lineTo(1073, 114);
  ctx.moveTo(1127, 74);
  ctx.lineTo(1127, 114);
  ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.moveTo(1044, 66);
  ctx.lineTo(1156, 66);
  ctx.lineTo(1140, 44);
  ctx.lineTo(1060, 44);
  ctx.closePath();
  ctx.fill();
  if (world.flags.lanternLit) {
    const glow = ctx.createRadialGradient(1100, 94, 10, 1100, 94, 260);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.85)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(840, -160, 520, 520);
    ctx.fillStyle = 'rgba(255, 226, 150, 0.28)';
    ctx.beginPath();
    ctx.moveTo(1060, 94);
    ctx.lineTo(0, 190);
    ctx.lineTo(0, 330);
    ctx.lineTo(1060, 118);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 180, 0.18)';
    ctx.beginPath();
    ctx.moveTo(1060, 94);
    ctx.lineTo(0, 220);
    ctx.lineTo(0, 300);
    ctx.lineTo(1060, 112);
    ctx.closePath();
    ctx.fill();
  }
  // The crank of the lantern mechanism, at the tower's foot.
  ctx.fillStyle = '#4a382a';
  ctx.fillRect(1028, 412, 116, 108);
  ctx.fillStyle = '#6b5636';
  ctx.fillRect(1036, 420, 100, 92);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(1086, 466, 26, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(1086, 466, 10, 0, 6.283);
  ctx.fill();
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1086, 466);
  ctx.lineTo(1112, 438);
  ctx.stroke();
  ctx.fillStyle = '#c9a44a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP', 1086, 504);
}

function drawWorkbenchAndDrum(ctx, world) {
  ctx.fillStyle = '#7a3a2c';
  ctx.beginPath();
  ctx.ellipse(92, 412, 56, 14, 0, 0, 6.283);
  ctx.fill();
  ctx.fillRect(36, 412, 112, 104);
  ctx.fillStyle = '#5d2c20';
  ctx.fillRect(36, 440, 112, 8);
  ctx.fillRect(36, 480, 112, 8);
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 92, 460);
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(120, 430, 170, 16);
  ctx.fillRect(132, 446, 12, 54);
  ctx.fillRect(266, 446, 12, 54);
  ctx.fillStyle = '#8a6a3e';
  ctx.fillRect(120, 430, 170, 8);
  // The locked drawer, set into the bench's end.
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(330, 388, 92, 92);
  ctx.fillStyle = world.flags.drawerOpen ? '#2c1c10' : '#7a5a34';
  ctx.fillRect(338, 396, 76, 76);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(376, 434, 7, 0, 6.283);
  ctx.fill();
  if (world.flags.drawerOpen && !world.flags.tinderTaken) {
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(348, 412, 56, 40);
    ctx.strokeStyle = '#5d4126';
    ctx.lineWidth = 2;
    ctx.strokeRect(348, 412, 56, 40);
  }
  // The oil can, while it still sits on the bench.
  if (!world.flags.canTaken) {
    ctx.fillStyle = '#b03a2a';
    rr(ctx, 168, 398, 64, 46, 8);
    ctx.fill();
    ctx.fillStyle = '#8a2c20';
    ctx.fillRect(168, 398, 64, 10);
    ctx.fillStyle = '#d8d0c0';
    ctx.beginPath();
    ctx.moveTo(232, 406);
    ctx.lineTo(252, 390);
    ctx.lineTo(256, 398);
    ctx.lineTo(234, 416);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a2c20';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(190, 394, 12, 3.5, 5.6);
    ctx.stroke();
  }
  // The flint stone, among the rocks.
  if (!world.flags.flintTaken) {
    ctx.fillStyle = '#4a4a52';
    ctx.beginPath();
    ctx.moveTo(856, 512);
    ctx.lineTo(872, 472);
    ctx.lineTo(902, 466);
    ctx.lineTo(926, 496);
    ctx.lineTo(912, 516);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6a6a76';
    ctx.beginPath();
    ctx.moveTo(872, 472);
    ctx.lineTo(902, 466);
    ctx.lineTo(910, 484);
    ctx.lineTo(880, 490);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(0, 500, CANVAS_W, 136);
  ctx.fillStyle = '#3d2f1e';
  ctx.fillRect(0, 500, CANVAS_W, 6);
}

// ---- the people ----

function drawMaren(ctx, world) {
  const x = 740;
  const y = FLOOR_Y;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 34, 7, 0, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = '#7d838c';
  ctx.beginPath();
  ctx.moveTo(x - 26, y);
  ctx.lineTo(x - 18, y - 118);
  ctx.lineTo(x + 18, y - 118);
  ctx.lineTo(x + 26, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6a6f78';
  ctx.fillRect(x - 18, y - 118, 36, 12);
  ctx.fillStyle = '#e8cfa8';
  ctx.beginPath();
  ctx.arc(x, y - 132, 13, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(x, y - 140, 13, 3.4, 6.0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 2, y - 148, 6, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.arc(x - 5, y - 133, 1.8, 0, 6.283);
  ctx.arc(x + 5, y - 133, 1.8, 0, 6.283);
  ctx.fill();
  // Her little hand lantern, warm against the dusk.
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 96);
  ctx.lineTo(x + 30, y - 82);
  ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(x + 24, y - 84, 14, 20);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x + 27, y - 81, 8, 14);
  const glow = ctx.createRadialGradient(x + 31, y - 74, 2, x + 31, y - 74, 46);
  glow.addColorStop(0, 'rgba(255, 210, 120, 0.5)');
  glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x + 31, y - 74, 46, 0, 6.283);
  ctx.fill();
}

function drawWren(ctx, world) {
  const wren = world.wren;
  const x = wren.x;
  const y = FLOOR_Y;
  const bob = wren.walking ? Math.abs(Math.sin(wren.bob)) * 4 : 0;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 26, 6, 0, 0, 6.283);
  ctx.fill();
  const legSwing = wren.walking ? Math.sin(wren.bob) * 10 : 0;
  ctx.strokeStyle = '#2c2620';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x - 8 + legSwing, y);
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x + 8 - legSwing, y);
  ctx.stroke();
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 32);
  ctx.lineTo(x - 11, y - 84);
  ctx.lineTo(x + 11, y - 84);
  ctx.lineTo(x + 16, y - 32);
  ctx.closePath();
  ctx.fill();
  // The red scarf: the silhouette that reads at a glance.
  ctx.fillStyle = '#c1272d';
  ctx.fillRect(x - 12, y - 88, 24, 10);
  ctx.beginPath();
  ctx.moveTo(x - 4 * wren.facing, y - 80);
  ctx.lineTo(x - 26 * wren.facing, y - 58 + Math.sin(wren.bob * 0.5) * 3);
  ctx.lineTo(x - 18 * wren.facing, y - 56 + Math.sin(wren.bob * 0.5) * 3);
  ctx.lineTo(x + 4 * wren.facing, y - 78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8cfa8';
  ctx.beginPath();
  ctx.arc(x, y - 98 + -bob, 12, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(x, y - 104 - bob, 12, 3.2, 6.0);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.arc(x + 5 * wren.facing, y - 99 - bob, 1.8, 0, 6.283);
  ctx.fill();
}

// ---- hotspot labels, dialogue, inventory ----

function verbGlyph(ctx, verb, x, y) {
  ctx.fillStyle = INK;
  if (verb === 'talk') {
    ctx.beginPath();
    ctx.ellipse(x, y, 8, 6, 0, 0, 6.283);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 4);
    ctx.lineTo(x - 7, y + 11);
    ctx.lineTo(x + 1, y + 5);
    ctx.closePath();
    ctx.fill();
  } else if (verb === 'look') {
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 6, 0, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = '#f3e3c0';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, 6.283);
    ctx.fill();
  } else {
    ctx.fillRect(x - 2, y - 8, 4, 10);
    ctx.beginPath();
    ctx.arc(x, y + 4, 5, 0, 6.283);
    ctx.fill();
  }
}

function drawHotspotLabels(ctx, world, force) {
  const list = visibleHotspots(world);
  for (let i = 0; i < list.length; i += 1) {
    const h = list[i];
    const hovered = world.hoverId === h.id;
    const show = force || hovered;
    if (hovered) {
      ctx.strokeStyle = 'rgba(232, 182, 76, 0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(h.rect.x - 4, h.rect.y - 4, h.rect.w + 8, h.rect.h + 8);
      ctx.setLineDash([]);
    }
    if (!show) continue;
    ctx.font = 'bold 16px Georgia, serif';
    const w = ctx.measureText(h.label).width + 34;
    const x = Math.max(8, Math.min(CANVAS_W - w - 8, h.rect.x + h.rect.w / 2 - w / 2));
    const y = Math.max(8, h.rect.y - 34);
    ctx.fillStyle = 'rgba(20, 14, 8, 0.88)';
    rr(ctx, x, y, w, 26, 13);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.5;
    rr(ctx, x, y, w, 26, 13);
    ctx.stroke();
    verbGlyph(ctx, h.verb, x + 15, y + 13);
    ctx.fillStyle = PARCHMENT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, x + 26, y + 14);
    ctx.textBaseline = 'alphabetic';
  }
}

function drawDialogue(ctx, world) {
  if (!world.dialogue || !world.dialogue.text) return;
  ctx.fillStyle = 'rgba(16, 11, 6, 0.92)';
  ctx.fillRect(0, DIALOGUE_TOP, CANVAS_W, DIALOGUE_BOTTOM - DIALOGUE_TOP);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, DIALOGUE_TOP, CANVAS_W, 3);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  const speaker = world.dialogue.speaker === 'Maren' ? 'MAREN \u2014 THE KEEPER' : 'WREN';
  ctx.fillText(speaker, 28, DIALOGUE_TOP + 28);
  ctx.fillStyle = PARCHMENT;
  ctx.font = '21px Georgia, serif';
  const lines = wrapText(ctx, world.dialogue.text, CANVAS_W - 56);
  for (let i = 0; i < lines.length && i < 2; i += 1) {
    ctx.fillText(lines[i], 28, DIALOGUE_TOP + 58 + i * 26);
  }
}

export function drawIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 48, s / 48);
  if (id === 'brasskey') {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(14, 24, 9, 0, 6.283);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, 24);
    ctx.lineTo(40, 24);
    ctx.moveTo(34, 24);
    ctx.lineTo(34, 31);
    ctx.moveTo(40, 24);
    ctx.lineTo(40, 31);
    ctx.stroke();
  } else if (id === 'knife') {
    ctx.fillStyle = '#d8d0c0';
    ctx.beginPath();
    ctx.moveTo(8, 40);
    ctx.lineTo(30, 10);
    ctx.lineTo(36, 16);
    ctx.lineTo(16, 42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(6, 36, 14, 7);
    ctx.save();
    ctx.translate(13, 40);
    ctx.rotate(0.785);
    ctx.fillRect(-2, -2, 12, 5);
    ctx.restore();
  } else if (id === 'oilcan') {
    ctx.fillStyle = '#b03a2a';
    rr(ctx, 8, 18, 26, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#d8d0c0';
    ctx.beginPath();
    ctx.moveTo(34, 22);
    ctx.lineTo(44, 12);
    ctx.lineTo(46, 16);
    ctx.lineTo(36, 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a2c20';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(18, 16, 7, 3.5, 5.6);
    ctx.stroke();
  } else if (id === 'flint') {
    ctx.fillStyle = '#5a5a66';
    ctx.beginPath();
    ctx.moveTo(8, 38);
    ctx.lineTo(16, 12);
    ctx.lineTo(34, 10);
    ctx.lineTo(42, 30);
    ctx.lineTo(28, 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a7a88';
    ctx.beginPath();
    ctx.moveTo(16, 12);
    ctx.lineTo(34, 10);
    ctx.lineTo(36, 20);
    ctx.lineTo(20, 24);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'logbook') {
    ctx.fillStyle = '#7a4a26';
    ctx.fillRect(10, 8, 28, 32);
    ctx.fillStyle = '#f3e3c0';
    ctx.fillRect(14, 12, 20, 24);
    ctx.strokeStyle = '#7a4a26';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(24, 12);
    ctx.lineTo(24, 36);
    ctx.moveTo(17, 18);
    ctx.lineTo(22, 18);
    ctx.moveTo(17, 23);
    ctx.lineTo(22, 23);
    ctx.moveTo(26, 18);
    ctx.lineTo(31, 18);
    ctx.moveTo(26, 23);
    ctx.lineTo(31, 23);
    ctx.stroke();
  } else if (id === 'tinder') {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(12 + i * 5, 36);
      ctx.lineTo(16 + i * 5, 12);
      ctx.stroke();
    }
    ctx.strokeStyle = '#7a4a26';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, 24);
    ctx.lineTo(38, 24);
    ctx.stroke();
  }
  ctx.restore();
}

function drawInventory(ctx, world) {
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, INVENTORY_TOP, CANVAS_W, CANVAS_H - INVENTORY_TOP);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, INVENTORY_TOP, CANVAS_W, 3);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('WREN\u2019S PACK', 16, INVENTORY_TOP + 26);
  const slotW = 108;
  const gap = 12;
  const total = world.inventory.length * slotW + (world.inventory.length - 1) * gap;
  const startX = (CANVAS_W - total) / 2;
  for (let i = 0; i < world.inventory.length; i += 1) {
    const id = world.inventory[i];
    const sx = startX + i * (slotW + gap);
    const sy = INVENTORY_TOP + 8;
    const selected = world.selected === id;
    ctx.fillStyle = selected ? '#4a3410' : '#3a2c1c';
    rr(ctx, sx, sy, slotW, 68, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? GOLD : '#6b5636';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, sx, sy, slotW, 68, 8);
    ctx.stroke();
    drawIcon(ctx, id, sx + 14, sy + 12, 44);
    ctx.fillStyle = selected ? '#ffe9b0' : PARCHMENT;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_DEFS[id].short, sx + slotW / 2, sy + 62);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#b09a6a';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click an object, then click where to use it  \u00b7  P pauses', CANVAS_W - 16, INVENTORY_TOP + 26);
}

// ---- screens ----

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(10, 12, 28, 0.62)';
  ctx.fillRect(0, 0, CANVAS_W, INVENTORY_TOP);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Lantern Keeper\u2019s', CANVAS_W / 2, 240);
  ctx.fillText('Last Night', CANVAS_W / 2, 302);
  ctx.fillStyle = GOLD;
  ctx.fillRect(CANVAS_W / 2 - 90, 326, 180, 3);
  ctx.fillStyle = PARCHMENT;
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Wren, the keeper\u2019s apprentice, must light the great lantern before dawn \u2014', CANVAS_W / 2, 372);
  ctx.fillText('or the ships will wreck on the rocks.', CANVAS_W / 2, 400);
  const pulse = 0.6 + 0.4 * Math.sin(world.ticks * 0.08);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Click to begin', CANVAS_W / 2, 470);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#c9b890';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Click the floor to walk \u00b7 Click people and things to use them \u00b7 P pauses', CANVAS_W / 2, 512);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(10, 12, 28, 0.7)';
  ctx.fillRect(0, 0, CANVAS_W, INVENTORY_TOP);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Paused', CANVAS_W / 2, 340);
  ctx.fillStyle = PARCHMENT;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Press P or click to carry on with the night.', CANVAS_W / 2, 384);
}

function drawComplete(ctx, world) {
  ctx.fillStyle = 'rgba(10, 12, 28, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, INVENTORY_TOP);
  ctx.fillStyle = 'rgba(16, 11, 6, 0.92)';
  rr(ctx, 290, 150, 700, 330, 16);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  rr(ctx, 290, 150, 700, 330, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LANTERN IS LIT', 640, 222);
  ctx.fillStyle = PARCHMENT;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('The beam sweeps the black water, and the ships turn for home.', 640, 262);
  ctx.fillStyle = GOLD;
  ctx.fillRect(490, 282, 300, 2);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Steps done:  ' + stepsDone(world) + ' of ' + STORY_STEPS.length, 640, 330);
  ctx.fillText('Time:  ' + formatTime(world), 640, 366);
  ctx.fillText('Lines spoken:  ' + world.linesSpoken, 640, 402);
  const pulse = 0.6 + 0.4 * Math.sin(world.ticks * 0.08);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PARCHMENT;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click to play again', 640, 452);
  ctx.globalAlpha = 1;
}

// ---- the frame ----

export function drawFrame(ctx, world, forceLabels) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawSky(ctx, world);
  drawSea(ctx, world);
  drawCottage(ctx, world);
  drawTower(ctx, world);
  drawWorkbenchAndDrum(ctx, world);
  drawMaren(ctx, world);
  drawWren(ctx, world);
  drawHotspotLabels(ctx, world, forceLabels);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  else if (world.screen === 'paused') drawPaused(ctx);
  else if (world.screen === 'complete') drawComplete(ctx, world);
}
