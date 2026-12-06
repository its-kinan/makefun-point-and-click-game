// Input: mouse and keyboard for a point-and-click game. Clicking a hotspot
// uses it (with the selected satchel item, if any); clicking a satchel slot
// picks the item up; Tab cycles the hotspots and Enter uses the focused one.
// The cursor is drawn by render.js, so the page hides the system pointer.

import { HOTSPOTS } from './config.js';
import { hotspotAt, slotAt, useHotspot, selectItem } from './world.js';

/** Canvas pixel coordinates of a pointer event, honouring CSS scaling. */
function eventPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

/**
 * Wire the canvas and the keyboard to the world. `slots` is a getter that
 * returns the inventory slot rectangles from the last render, so clicks on
 * the satchel hit the slots as drawn.
 */
export function attachInput(canvas, world, slots) {
  canvas.addEventListener('mousemove', (event) => {
    const point = eventPoint(canvas, event);
    world.cursor.x = point.x;
    world.cursor.y = point.y;
    const spot = hotspotAt(point.x, point.y);
    world.hover = spot ? spot.id : null;
    world.cursor.over = Boolean(spot) || slotAt(point.x, point.y, slots()) >= 0;
  });

  canvas.addEventListener('click', (event) => {
    const point = eventPoint(canvas, event);
    const slot = slotAt(point.x, point.y, slots());
    if (slot >= 0) {
      selectItem(world, slot);
      return;
    }
    const spot = hotspotAt(point.x, point.y);
    if (spot) {
      useHotspot(world, spot.id, world.selected);
      return;
    }
    // A click anywhere else dismisses the open dialogue line.
    if (world.dialogue) {
      world.dialogue = null;
    }
  });

  canvas.addEventListener('mouseleave', () => {
    world.hover = null;
    world.cursor.over = false;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const current = HOTSPOTS.findIndex((s) => s.id === world.focused);
      const next = event.shiftKey
        ? (current - 1 + HOTSPOTS.length) % HOTSPOTS.length
        : (current + 1) % HOTSPOTS.length;
      const spot = HOTSPOTS[next];
      world.focused = spot.id;
      world.cursor.x = spot.x + spot.w / 2;
      world.cursor.y = spot.y + spot.h / 2;
      world.cursor.over = true;
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (world.focused) useHotspot(world, world.focused, world.selected);
      return;
    }
    if (event.key === 'Escape') {
      world.selected = null;
      world.focused = null;
      return;
    }
    if (event.key === '1') selectItem(world, 0);
    if (event.key === '2') selectItem(world, 1);
  });
}
