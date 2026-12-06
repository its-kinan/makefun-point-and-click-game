// Screenshot staging: four frozen tableaus of the real game, each reached by
// playing the real rules forward from a fresh world — no hand-placed pixels,
// so every shot is a frame the game itself can show. The frame counter is
// frozen at a fixed value per shot, so the gull, the sea and the beam hold
// still and the same shot always renders the same bytes.

import { newWorld, useHotspot, selectItem } from './world.js';

/**
 * Stage shot `name` on a fresh world and return it. Unknown names stage the
 * cover. The shots, in the order they are named in screenshots/:
 *  1-cover: mid-game, both satchel items, Bram mid-advice, every hotspot
 *    labelled, cursor on the lamp — the complete game at a glance.
 *  2-shed: the first find — the oil can, Mara at the shed.
 *  3-lamp: the lamp oiled, matches in hand, cursor on the lamp room.
 *  4-dawn: the lamp lit, dawn breaking, the ship in the light.
 */
export function stageShot(name, world) {
  const shot = name === '2-shed' || name === '3-lamp' || name === '4-dawn' ? name : '1-cover';

  if (shot === '2-shed') {
    useHotspot(world, 'shed', null);
    world.labelsOn = true;
    world.cursor = { x: 423, y: 460, over: true };
    world.mara.x = 520;
    world.frame = 40;
    world.frozen = true;
    return world;
  }

  if (shot === '3-lamp') {
    useHotspot(world, 'shed', null);
    useHotspot(world, 'bram', null);
    useHotspot(world, 'lamp', 'oil');
    selectItem(world, 1);
    world.labelsOn = true;
    world.cursor = { x: 1068, y: 132, over: true };
    world.mara.x = 920;
    world.frame = 90;
    world.frozen = true;
    return world;
  }

  if (shot === '4-dawn') {
    useHotspot(world, 'shed', null);
    useHotspot(world, 'bram', null);
    useHotspot(world, 'lamp', 'oil');
    useHotspot(world, 'lamp', 'matches');
    world.labelsOn = true;
    world.cursor = { x: 780, y: 300, over: true };
    world.mara.x = 700;
    world.frame = 140;
    world.frozen = true;
    return world;
  }

  // 1-cover: oil and matches in the satchel, Bram's key advice on screen.
  useHotspot(world, 'shed', null);
  useHotspot(world, 'bram', null);
  world.labelsOn = true;
  world.cursor = { x: 1068, y: 132, over: true };
  world.mara.x = 648;
  world.frame = 60;
  world.frozen = true;
  return world;
}

/** The world a fresh page shows when no shot is staged: the opening line. */
export function stageOpening() {
  const world = newWorld();
  world.dialogue = {
    speaker: 'BRAM',
    text: 'The lamp is dark, Mara. The ship comes at dawn — no light, no ship. Take these matches. Strike them dry.',
  };
  world.flags.hasMatches = true;
  world.flags.metBram = true;
  world.inventory.push('matches');
  return world;
}
