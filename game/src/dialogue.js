// Dialogue: what the people of Gull Rock say. Bram is the one NPC, and he
// remembers what Mara has done — his lines are chosen from the world's
// flags, so the same click gives a different answer after the lamp is oiled,
// after the gull has been pestered, and after the light comes back.

/**
 * Bram's answer when Mara talks to him. The order matters: the most recent
 * deed wins, so he always reacts to where the story stands now.
 */
export function lineFor(world) {
  const f = world.flags;
  if (world.won) {
    return 'The light is back, Mara. The ship will see us. You did it, keeper.';
  }
  if (f.lampOiled) {
    return 'She is oiled and ready. Light her, lass — one match, and the rock has a heart again.';
  }
  if (f.hasOil && f.hasMatches) {
    return 'Oil her first, then strike the match. A dry wick just smokes, and smoke saves no ship.';
  }
  if (f.hasOil && !f.hasMatches) {
    f.hasMatches = true;
    if (!world.inventory.includes('matches')) world.inventory.push('matches');
    return 'You found the oil — good hands. Take these matches. Strike them dry, mind, or they will sulk.';
  }
  if (!f.hasMatches) {
    // First meeting: the keeper hands over the matches and the whole job.
    f.hasMatches = true;
    if (!world.inventory.includes('matches')) world.inventory.push('matches');
    return 'The lamp is dark, Mara. The ship comes at dawn — no light, no ship. Take these matches. Strike them dry.';
  }
  if (f.talkedGull) {
    return 'Even the gull is impatient, and he has nowhere to be. The shed, Mara — the oil can is in the shed.';
  }
  return 'The lamp is dark, and the ship comes at dawn. The shed holds oil, if your hands are steady.';
}

/** The narration line under the scene when no one is speaking. */
export function narrationFor(world) {
  const f = world.flags;
  if (world.won) return 'Dawn breaks over Gull Rock. The lamp turns, the sea turns gold, and the ship comes home.';
  if (f.lampOiled) return 'The lamp is oiled and waiting. One match, and she will burn.';
  if (f.hasOil && f.hasMatches) return 'Oil in hand, matches in hand. The lamp room waits at the top of the tower.';
  if (f.hasOil) return 'The oil can is heavy with promise. Now — a flame.';
  if (f.hasMatches) return 'Matches, struck dry. The lamp still needs oil, and the shed still holds it.';
  return 'Dusk on Gull Rock. The lamp is dark, and the supply ship comes at dawn.';
}
