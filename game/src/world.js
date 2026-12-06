// The world: game state, the puzzle rules, and what happens when the player
// uses a hotspot. The story is a small chain solved from the fiction, not by
// combining everything with everything: oil first, then a match, and the
// keeper remembers every step.

import { HOTSPOTS, MARA_HOME, BRAM_HOME } from './config.js';
import { lineFor, narrationFor } from './dialogue.js';

export const ITEM_OIL = 'oil';
export const ITEM_MATCHES = 'matches';

export const ITEM_NAMES = {
  [ITEM_OIL]: 'Oil Can',
  [ITEM_MATCHES]: 'Matches',
};

/** A fresh world: Mara has just stepped onto Gull Rock at dusk. */
export function newWorld() {
  return {
    frame: 0,
    frozen: false,
    lit: false,
    dawn: false,
    won: false,
    // Puzzle flags. Bram's dialogue reads these, so he remembers.
    flags: {
      metBram: false,
      hasOil: false,
      hasMatches: false,
      lampOiled: false,
      talkedGull: false,
      lookedAtSea: false,
    },
    inventory: [],
    selected: null,
    // Where Mara stands; she walks to the hotspot she uses.
    mara: { x: MARA_HOME.x, y: MARA_HOME.y },
    bram: { x: BRAM_HOME.x, y: BRAM_HOME.y },
    dialogue: null,
    narration: 'Dusk on Gull Rock. The lamp is dark, and the supply ship comes at dawn.',
    hover: null,
    focused: null,
    labelsOn: false,
    cursor: { x: 640, y: 300, over: false },
    hint: 'Click something in the scene — the shed, the keeper, the lamp.',
  };
}

/** The hotspot whose rectangle holds point (x, y), or null. */
export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

/** The inventory slot whose square holds point (x, y), or -1. */
export function slotAt(x, y, slots) {
  for (let i = 0; i < slots.length; i += 1) {
    const s = slots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return i;
  }
  return -1;
}

function giveItem(world, item) {
  if (!world.inventory.includes(item)) world.inventory.push(item);
}

function say(world, speaker, text) {
  world.dialogue = { speaker, text };
}

function narrate(world, text) {
  world.dialogue = null;
  world.narration = text;
}

/** Move Mara to stand in front of a hotspot, facing it. */
function walkTo(world, spot) {
  const cx = spot.x + spot.w / 2;
  world.mara.x = Math.max(120, Math.min(980, cx - 90));
}

/**
 * Use a hotspot. `item` is the selected inventory item, or null for a plain
 * look / talk. Every branch answers in the fiction and updates the flags
 * Bram's later lines read.
 */
export function useHotspot(world, spotId, item) {
  const world_ = world;
  const flags = world_.flags;
  const spot = HOTSPOTS.find((s) => s.id === spotId);
  if (!spot) return;
  walkTo(world_, spot);
  world_.selected = null;

  if (spotId === 'shed') {
    if (item) {
      say(world_, 'MARA', 'Nothing in the shed wants oil or matches. The can is already in my satchel.');
      return;
    }
    if (!flags.hasOil) {
      flags.hasOil = true;
      giveItem(world_, ITEM_OIL);
      say(world_, 'MARA', 'An oil can, still half full. The lamp drinks oil like a thirsty sailor.');
    } else {
      say(world_, 'MARA', 'The shed is bare now — cobwebs, a broken oar, and the smell of old rope.');
    }
    return;
  }

  if (spotId === 'bram') {
    if (item === ITEM_OIL) {
      say(world_, 'BRAM', 'Keep the oil, lass — the lamp needs it, not me.');
      return;
    }
    if (item === ITEM_MATCHES) {
      say(world_, 'BRAM', 'No, no. Strike those at the lamp, not at an old man.');
      return;
    }
    flags.metBram = true;
    const line = lineFor(world_);
    say(world_, 'BRAM', line);
    return;
  }

  if (spotId === 'lamp') {
    if (item === ITEM_OIL && !flags.lampOiled) {
      flags.lampOiled = true;
      say(world_, 'MARA', 'I oil the lamp. The wick drinks it in, dark and ready.');
      return;
    }
    if (item === ITEM_OIL && flags.lampOiled) {
      say(world_, 'MARA', 'She is oiled already. What she needs now is a flame.');
      return;
    }
    if (item === ITEM_MATCHES && !flags.lampOiled) {
      say(world_, 'MARA', 'Strike a match now and the wick just smokes. She needs oil first.');
      return;
    }
    if (item === ITEM_MATCHES && flags.lampOiled) {
      flags.lampOiled = true;
      world_.lit = true;
      world_.dawn = true;
      world_.won = true;
      say(world_, 'BRAM', 'The light is back, Mara. The ship will see us. You did it, keeper.');
      return;
    }
    if (flags.lampOiled) {
      say(world_, 'MARA', 'The lamp is oiled and waiting. One match, and she will burn.');
    } else {
      say(world_, 'MARA', 'The lamp room, dark and cold. The wick is dry as bone.');
    }
    return;
  }

  if (spotId === 'gull') {
    if (item) {
      say(world_, 'MARA', 'The gull is not interested in that. It is interested in fish, and in my hurry.');
      return;
    }
    flags.talkedGull = true;
    say(world_, 'OLD GULL', '“Kreee.” Translation, more or less: hurry up.');
    return;
  }

  if (spotId === 'sea') {
    if (item) {
      say(world_, 'MARA', 'I will not throw that into the sea. The lamp needs it more.');
      return;
    }
    flags.lookedAtSea = true;
    if (world_.won) {
      say(world_, 'MARA', 'There she is — the supply ship, safe in the light. Dawn over Gull Rock.');
    } else {
      say(world_, 'MARA', 'Grey water, grey sky. Somewhere out there the supply ship is coming.');
    }
  }
}

/** Pick (or unpick) an inventory item by index. */
export function selectItem(world, index) {
  const item = world.inventory[index];
  if (!item) return;
  world.selected = world.selected === item ? null : item;
  if (world.selected) {
    world.hint = `${ITEM_NAMES[item]} in hand — now click where to use it.`;
  } else {
    world.hint = 'Click something in the scene — the shed, the keeper, the lamp.';
  }
}

/** The one-line objective shown in the title bar. */
export function objective(world) {
  if (world.won) return 'The lamp burns — the ship is safe.';
  if (world.flags.lampOiled) return 'Light the lamp with a match.';
  if (world.flags.hasOil && world.flags.hasMatches) return 'Oil the lamp, then light it.';
  if (world.flags.hasOil) return 'Find something to light the lamp with.';
  return 'Relight the lamp before dawn.';
}

/** The narration line under the scene, kept fresh from the flags. */
export function refreshNarration(world) {
  if (!world.dialogue) world.narration = narrationFor(world);
}
