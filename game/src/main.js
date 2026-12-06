// Boot and game loop for The Last Light of Gull Rock. The page starts in the
// opening scene; `?shot=1-cover` (or 2-shed, 3-lamp, 4-dawn) stages one of
// the screenshot tableaus instead, frozen at a fixed frame. The loop advances
// the frame counter only while the game is live — a frozen shot never moves,
// and no wall clock or unseeded random is read anywhere.

import { newWorld, refreshNarration } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot, stageOpening } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const world = shot ? stageShot(shot, newWorld()) : stageOpening();

let slots = [];
attachInput(canvas, world, () => slots);

function frame() {
  if (!world.frozen) {
    world.frame += 1;
    refreshNarration(world);
  }
  slots = render(ctx, world);
  requestAnimationFrame(frame);
}

// A handle for play-testing from the browser console and for the screenshot
// driver: the world, the stager, and a readiness flag the driver waits on.
window.__game = { world, stageShot, newWorld };
window.__ready = true;
requestAnimationFrame(frame);
