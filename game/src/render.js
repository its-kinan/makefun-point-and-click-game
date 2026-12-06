// Render: every pixel of Gull Rock, painted on one canvas with flat shapes
// and a single palette. Animation comes only from the world's frame counter
// (a gull's bob, the sea's shimmer, the lamp's beam), so a frozen frame is
// always the same picture.

import {
  CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, DIALOGUE_Y, DIALOGUE_HEIGHT,
  INVENTORY_Y, INVENTORY_HEIGHT, PALETTE, HOTSPOTS, SLOT_SIZE, SLOT_GAP, SLOT_X, SLOT_Y,
} from './config.js';
import { ITEM_NAMES } from './world.js';
import { objective } from './world.js';

function skyGradient(ctx, dawn) {
  const p = dawn ? PALETTE.dawn : PALETTE.dusk;
  const g = ctx.createLinearGradient(0, 0, 0, 280);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(0.55, p.skyMid);
  g.addColorStop(1, p.skyLow);
  return g;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function pill(ctx, x, y, text) {
  ctx.font = '600 13px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = PALETTE.labelBg;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y, w, 24, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#f5e9c8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 13);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawSky(ctx, world) {
  const dawn = world.dawn;
  const p = dawn ? PALETTE.dawn : PALETTE.dusk;
  ctx.fillStyle = skyGradient(ctx, dawn);
  ctx.fillRect(0, 36, CANVAS_WIDTH, 244);
  // The low sun, sinking at dusk and risen at dawn.
  ctx.fillStyle = p.sun;
  ctx.beginPath();
  ctx.arc(dawn ? 240 : 180, dawn ? 120 : 168, dawn ? 34 : 26, 0, Math.PI * 2);
  ctx.fill();
  // Flat painted clouds.
  ctx.fillStyle = dawn ? '#f2c9a0' : '#4a4a6e';
  const clouds = [[420, 90, 120], [760, 70, 150], [1080, 110, 100]];
  for (const [cx, cy, cw] of clouds) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 30, cy - 8, cw / 4, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Early stars at dusk, gone by dawn.
  if (!dawn) {
    ctx.fillStyle = '#e8e4da';
    const stars = [[60, 60], [330, 55], [540, 80], [900, 50], [1180, 60], [700, 110]];
    for (const [sx, sy] of stars) {
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
}

function drawSea(ctx, world) {
  const p = world.dawn ? PALETTE.dawn : PALETTE.dusk;
  ctx.fillStyle = p.sea;
  ctx.fillRect(0, 280, CANVAS_WIDTH, 52);
  // Shimmering wave strokes, placed by the frame counter.
  ctx.strokeStyle = p.seaLight;
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const wx = 60 + i * 180;
    const wy = 292 + (i % 3) * 12;
    const sway = Math.sin(world.frame * 0.03 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(wx + sway - 26, wy);
    ctx.quadraticCurveTo(wx + sway, wy - 5, wx + sway + 26, wy);
    ctx.stroke();
  }
  // The supply ship, only once the lamp burns.
  if (world.won) {
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(742, 296, 72, 10);
    ctx.fillRect(770, 276, 5, 22);
    ctx.fillStyle = '#f2e7ce';
    ctx.beginPath();
    ctx.moveTo(775, 276);
    ctx.lineTo(798, 282);
    ctx.lineTo(775, 288);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.seaLight;
    ctx.beginPath();
    ctx.moveTo(730, 308);
    ctx.quadraticCurveTo(778, 302, 826, 308);
    ctx.stroke();
  }
}

function drawLand(ctx, world) {
  const p = world.dawn ? PALETTE.dawn : PALETTE.dusk;
  // Grass shelf.
  ctx.fillStyle = p.grass;
  ctx.fillRect(0, 332, CANVAS_WIDTH, 40);
  // Cliff face down to the ground line.
  ctx.fillStyle = p.cliff;
  ctx.fillRect(0, 372, CANVAS_WIDTH, GROUND_Y - 372);
  ctx.fillStyle = p.cliffDark;
  ctx.fillRect(0, 372, CANVAS_WIDTH, 8);
  // Rock strata.
  ctx.strokeStyle = p.cliffDark;
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const ry = 400 + i * 24;
    ctx.beginPath();
    ctx.moveTo(40 + i * 30, ry);
    ctx.lineTo(300 + i * 160, ry + 6);
    ctx.stroke();
  }
  // The winding path from the cottage to the lighthouse.
  ctx.strokeStyle = p.path;
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(180, GROUND_Y);
  ctx.quadraticCurveTo(420, 470, 640, GROUND_Y - 6);
  ctx.quadraticCurveTo(880, 486, 1068, GROUND_Y);
  ctx.stroke();
  ctx.lineCap = 'butt';
  // Tufts of grass along the shelf.
  ctx.strokeStyle = p.grass;
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const gx = 30 + i * 104;
    ctx.beginPath();
    ctx.moveTo(gx, 340);
    ctx.lineTo(gx - 4, 330);
    ctx.moveTo(gx + 6, 340);
    ctx.lineTo(gx + 10, 329);
    ctx.stroke();
  }
}

function drawLighthouse(ctx, world) {
  const x0 = 1004;
  const base = GROUND_Y;
  // Tower, tapering upward, cream with two red bands.
  ctx.fillStyle = PALETTE.lighthouseCream;
  ctx.beginPath();
  ctx.moveTo(x0, base);
  ctx.lineTo(x0 + 14, 176);
  ctx.lineTo(x0 + 114, 176);
  ctx.lineTo(x0 + 128, base);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.fillRect(x0 + 6, 400, 116, 30);
  ctx.fillRect(x0 + 10, 268, 108, 30);
  // Gallery and lamp room.
  ctx.fillStyle = PALETTE.gallery;
  ctx.fillRect(x0 - 8, 168, 144, 10);
  ctx.fillStyle = PALETTE.lampRoom;
  ctx.fillRect(x0 + 8, 96, 112, 72);
  // Lamp glass: dark until lit, then burning gold.
  if (world.lit) {
    ctx.fillStyle = '#ffd977';
    ctx.fillRect(x0 + 20, 106, 88, 52);
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(x0 + 34, 114, 60, 36);
  } else {
    ctx.fillStyle = '#454552';
    ctx.fillRect(x0 + 20, 106, 88, 52);
    ctx.strokeStyle = '#2b2b33';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0 + 64, 106);
    ctx.lineTo(x0 + 64, 158);
    ctx.stroke();
  }
  // Roof cap.
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(x0 + 4, 96);
  ctx.lineTo(x0 + 64, 68);
  ctx.lineTo(x0 + 124, 96);
  ctx.closePath();
  ctx.fill();
  // The beam, turning slowly once the lamp burns.
  if (world.lit) {
    const angle = -0.5 + Math.sin(world.frame * 0.02) * 0.35;
    ctx.save();
    ctx.translate(x0 + 64, 132);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255, 217, 119, 0.55)');
    beam.addColorStop(1, 'rgba(255, 217, 119, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-560, -90);
    ctx.lineTo(-560, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Warm glow spilling onto the cliff.
    ctx.fillStyle = 'rgba(255, 217, 119, 0.12)';
    ctx.beginPath();
    ctx.ellipse(x0 + 64, 300, 260, 130, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCottage(ctx, world) {
  const x0 = 70;
  const base = GROUND_Y;
  // Stone walls and roof.
  ctx.fillStyle = PALETTE.cottageStone;
  ctx.fillRect(x0, 420, 220, base - 420);
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(x0 - 12, 420);
  ctx.lineTo(x0 + 110, 372);
  ctx.lineTo(x0 + 232, 420);
  ctx.closePath();
  ctx.fill();
  // Chimney with a lazy curl of smoke.
  ctx.fillStyle = '#8a7a68';
  ctx.fillRect(x0 + 168, 372, 22, 34);
  ctx.strokeStyle = 'rgba(232, 228, 218, 0.7)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x0 + 179, 368);
  ctx.quadraticCurveTo(x0 + 190 + Math.sin(world.frame * 0.04) * 4, 348, x0 + 182, 330);
  ctx.stroke();
  // Door, warm window, and a flower box.
  ctx.fillStyle = PALETTE.cottageDoor;
  ctx.fillRect(x0 + 56, 448, 52, base - 448);
  ctx.fillStyle = PALETTE.windowGlow;
  ctx.fillRect(x0 + 138, 448, 56, 44);
  ctx.strokeStyle = PALETTE.cottageDoor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0 + 166, 448);
  ctx.lineTo(x0 + 166, 492);
  ctx.moveTo(x0 + 138, 470);
  ctx.lineTo(x0 + 194, 470);
  ctx.stroke();
  ctx.fillStyle = '#5c7a45';
  ctx.fillRect(x0 + 134, 494, 64, 10);
  ctx.fillStyle = '#c44536';
  ctx.beginPath();
  ctx.arc(x0 + 146, 492, 5, 0, Math.PI * 2);
  ctx.arc(x0 + 164, 490, 5, 0, Math.PI * 2);
  ctx.arc(x0 + 182, 492, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawShed(ctx, world) {
  const x0 = 348;
  const base = GROUND_Y;
  ctx.fillStyle = PALETTE.shedWood;
  ctx.fillRect(x0, 424, 150, base - 424);
  ctx.fillStyle = PALETTE.shedRoof;
  ctx.beginPath();
  ctx.moveTo(x0 - 10, 424);
  ctx.lineTo(x0 + 75, 392);
  ctx.lineTo(x0 + 160, 424);
  ctx.closePath();
  ctx.fill();
  // Open door: dark inside, with the oil can's glint while it waits.
  ctx.fillStyle = '#241d16';
  ctx.fillRect(x0 + 56, 452, 44, base - 452);
  if (!world.flags.hasOil) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(x0 + 78, 486, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Plank lines.
  ctx.strokeStyle = 'rgba(36, 29, 22, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x0 + i * 30, 424);
    ctx.lineTo(x0 + i * 30, base);
    ctx.stroke();
  }
}

function drawGullPost(ctx, world) {
  const bob = Math.sin(world.frame * 0.05) * 2;
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(596, 420, 10, GROUND_Y - 420);
  ctx.fillRect(584, 412, 34, 10);
  // Old Gull, white as the foam, watching everything.
  ctx.fillStyle = PALETTE.gullWhite;
  ctx.beginPath();
  ctx.ellipse(601, 396 + bob, 22, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(620, 386 + bob, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gullBeak;
  ctx.beginPath();
  ctx.moveTo(628, 384 + bob);
  ctx.lineTo(640, 388 + bob);
  ctx.lineTo(628, 391 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(622, 384 + bob, 1.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawMara(ctx, world) {
  const x = world.mara.x;
  const feet = world.mara.y;
  const bob = Math.sin(world.frame * 0.06) * 1.5;
  // Boots and legs.
  ctx.fillStyle = '#3a2e22';
  ctx.fillRect(x - 12, feet - 22, 9, 22);
  ctx.fillRect(x + 3, feet - 22, 9, 22);
  // Red coat, flared at the hem.
  ctx.fillStyle = PALETTE.maraCoat;
  ctx.beginPath();
  ctx.moveTo(x - 16, feet - 20);
  ctx.lineTo(x - 12, feet - 78 + bob);
  ctx.lineTo(x + 12, feet - 78 + bob);
  ctx.lineTo(x + 16, feet - 20);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.fillStyle = PALETTE.maraCoat;
  ctx.fillRect(x - 20, feet - 72 + bob, 7, 34);
  ctx.fillRect(x + 13, feet - 72 + bob, 7, 34);
  // Cream scarf.
  ctx.fillStyle = PALETTE.maraScarf;
  ctx.fillRect(x - 12, feet - 82 + bob, 24, 7);
  ctx.fillRect(x + 6, feet - 76 + bob, 6, 22);
  // Head, hair bun, face.
  ctx.fillStyle = PALETTE.maraSkin;
  ctx.beginPath();
  ctx.arc(x, feet - 94 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.maraHair;
  ctx.beginPath();
  ctx.arc(x, feet - 98 + bob, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, feet - 108 + bob, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawBram(ctx, world) {
  const x = world.bram.x;
  const feet = world.bram.y;
  const bob = Math.sin(world.frame * 0.05 + 2) * 1.2;
  // Boots, navy coat, arms.
  ctx.fillStyle = '#241d16';
  ctx.fillRect(x - 12, feet - 20, 9, 20);
  ctx.fillRect(x + 3, feet - 20, 9, 20);
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.moveTo(x - 17, feet - 18);
  ctx.lineTo(x - 12, feet - 76 + bob);
  ctx.lineTo(x + 12, feet - 76 + bob);
  ctx.lineTo(x + 17, feet - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 21, feet - 70 + bob, 7, 30);
  ctx.fillRect(x + 14, feet - 70 + bob, 7, 30);
  // White beard and face.
  ctx.fillStyle = PALETTE.maraSkin;
  ctx.beginPath();
  ctx.arc(x, feet - 90 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.bramBeard;
  ctx.beginPath();
  ctx.moveTo(x - 11, feet - 88 + bob);
  ctx.lineTo(x + 11, feet - 88 + bob);
  ctx.lineTo(x, feet - 62 + bob);
  ctx.closePath();
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#3a2e22';
  ctx.beginPath();
  ctx.arc(x, feet - 96 + bob, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 13, feet - 97 + bob, 26, 4);
  // Lantern in his left hand, glowing warm.
  ctx.fillStyle = '#2b2b33';
  ctx.fillRect(x - 30, feet - 46 + bob, 10, 14);
  ctx.fillStyle = PALETTE.windowGlow;
  ctx.fillRect(x - 28, feet - 43 + bob, 6, 8);
  ctx.fillStyle = 'rgba(247, 200, 115, 0.25)';
  ctx.beginPath();
  ctx.arc(x - 25, feet - 39 + bob, 16, 0, Math.PI * 2);
  ctx.fill();
}

function drawHotspots(ctx, world) {
  for (const spot of HOTSPOTS) {
    const active = world.hover === spot.id || world.focused === spot.id || world.labelsOn;
    if (!active) continue;
    const pulse = 0.55 + Math.sin(world.frame * 0.08) * 0.2;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.roundRect(spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 14);
    ctx.stroke();
    ctx.restore();
    ctx.setLineDash([]);
    pill(ctx, spot.x + spot.w / 2, spot.y - 34, spot.label);
  }
}

function drawOilCanIcon(ctx, x, y, size) {
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(x + size * 0.2, y + size * 0.35, size * 0.55, size * 0.5);
  ctx.fillStyle = '#6e7278';
  ctx.beginPath();
  ctx.moveTo(x + size * 0.75, y + size * 0.4);
  ctx.lineTo(x + size * 0.95, y + size * 0.15);
  ctx.lineTo(x + size * 0.95, y + size * 0.3);
  ctx.lineTo(x + size * 0.8, y + size * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6e7278';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + size * 0.2, y + size * 0.5, size * 0.16, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x + size * 0.45, y + size * 0.6, size * 0.08, 0, Math.PI * 2);
  ctx.fill();
}

function drawMatchesIcon(ctx, x, y, size) {
  ctx.fillStyle = '#b8433a';
  ctx.fillRect(x + size * 0.12, y + size * 0.3, size * 0.76, size * 0.45);
  ctx.fillStyle = '#f5e9c8';
  ctx.fillRect(x + size * 0.2, y + size * 0.4, size * 0.6, size * 0.25);
  ctx.fillStyle = '#2b2118';
  ctx.font = `600 ${Math.round(size * 0.18)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MATCH', x + size * 0.5, y + size * 0.53);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + size * 0.2, y + size * 0.2);
  ctx.lineTo(x + size * 0.3, y + size * 0.32);
  ctx.moveTo(x + size * 0.4, y + size * 0.16);
  ctx.lineTo(x + size * 0.5, y + size * 0.3);
  ctx.stroke();
}

function drawInventory(ctx, world) {
  ctx.fillStyle = PALETTE.bar;
  ctx.fillRect(40, INVENTORY_Y, 1200, INVENTORY_HEIGHT);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('SATCHEL', 56, INVENTORY_Y + 38);
  const slots = [];
  for (let i = 0; i < 2; i += 1) {
    const sx = SLOT_X + i * (SLOT_SIZE + SLOT_GAP);
    const sy = SLOT_Y;
    slots.push({ x: sx, y: sy, w: SLOT_SIZE, h: SLOT_SIZE });
    const item = world.inventory[i];
    ctx.fillStyle = '#241d16';
    ctx.beginPath();
    ctx.roundRect(sx, sy, SLOT_SIZE, SLOT_SIZE, 8);
    ctx.fill();
    ctx.strokeStyle = item === world.selected ? PALETTE.gold : '#5a4a38';
    ctx.lineWidth = item === world.selected ? 3 : 1.5;
    ctx.stroke();
    if (item === 'oil') drawOilCanIcon(ctx, sx + 4, sy + 4, SLOT_SIZE - 8);
    if (item === 'matches') drawMatchesIcon(ctx, sx + 4, sy + 4, SLOT_SIZE - 8);
    if (item) {
      // The name sits right of its slot, clear of the strip's bottom edge.
      ctx.fillStyle = '#f5e9c8';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(ITEM_NAMES[item], sx + SLOT_SIZE + 8, sy + SLOT_SIZE / 2);
      ctx.textBaseline = 'alphabetic';
    }
  }
  // The hint, right-aligned in the strip.
  ctx.fillStyle = '#c9b083';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(world.hint, 1224, INVENTORY_Y + 38);
  ctx.textAlign = 'left';
  return slots;
}

function drawDialogue(ctx, world) {
  // Narration line above the panel when nobody is speaking.
  ctx.fillStyle = '#c9b083';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(world.dialogue ? '' : world.narration, CANVAS_WIDTH / 2, DIALOGUE_Y - 10);
  ctx.textAlign = 'left';
  if (!world.dialogue) return;
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(40, DIALOGUE_Y, 1200, DIALOGUE_HEIGHT, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(46, DIALOGUE_Y + 6, 1188, DIALOGUE_HEIGHT - 12, 7);
  ctx.stroke();
  ctx.fillStyle = '#8a4a3a';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(world.dialogue.speaker, 64, DIALOGUE_Y + 30);
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = '20px Georgia, serif';
  const lines = wrapText(ctx, world.dialogue.text, 1120);
  lines.forEach((line, i) => {
    ctx.fillText(line, 64, DIALOGUE_Y + 62 + i * 26);
  });
  ctx.fillStyle = '#8a4a3a';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', 1216, DIALOGUE_Y + DIALOGUE_HEIGHT - 14);
  ctx.textAlign = 'left';
}

function drawTitleBar(ctx, world) {
  ctx.fillStyle = '#241d16';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 36);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('THE LAST LIGHT OF GULL ROCK', 16, 23);
  ctx.fillStyle = '#f5e9c8';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(objective(world), CANVAS_WIDTH - 16, 23);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 36, CANVAS_WIDTH, 2);
}

function drawCursor(ctx, world) {
  const { x, y, over } = world.cursor;
  ctx.fillStyle = over ? PALETTE.gold : '#f5f2ea';
  ctx.strokeStyle = '#241d16';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + 18);
  ctx.lineTo(x + 5, y + 13);
  ctx.lineTo(x + 9, y + 21);
  ctx.lineTo(x + 12, y + 19);
  ctx.lineTo(x + 8, y + 12);
  ctx.lineTo(x + 14, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/** Paint one frame of the game. Returns the inventory slot rectangles. */
export function render(ctx, world) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawTitleBar(ctx, world);
  drawSky(ctx, world);
  drawSea(ctx, world);
  drawLand(ctx, world);
  drawCottage(ctx, world);
  drawShed(ctx, world);
  drawLighthouse(ctx, world);
  drawGullPost(ctx, world);
  drawBram(ctx, world);
  drawMara(ctx, world);
  drawHotspots(ctx, world);
  drawDialogue(ctx, world);
  const slots = drawInventory(ctx, world);
  drawCursor(ctx, world);
  return slots;
}
