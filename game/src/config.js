// Shared constants for The Last Light of Gull Rock: canvas size, palette and
// the fixed geometry of the painted scene. Nothing here changes at run time,
// so a screenshot staged from these numbers always looks the same.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// The scene is laid out in bands: title bar, sky, sea, land, dialogue,
// inventory. Characters stand with their feet on the ground line.
export const GROUND_Y = 520;
export const DIALOGUE_Y = 528;
export const DIALOGUE_HEIGHT = 112;
export const INVENTORY_Y = 648;
export const INVENTORY_HEIGHT = 64;

// One flat painted palette, used by every draw call: dusk before the lamp
// burns, and a warmer dawn once it does.
export const PALETTE = {
  dusk: {
    skyTop: '#2c3a5e',
    skyMid: '#6e5570',
    skyLow: '#e8a05c',
    sun: '#f7d08a',
    sea: '#2e6e73',
    seaLight: '#7fb5b0',
    grass: '#5c7a45',
    cliff: '#6e4f38',
    cliffDark: '#54382a',
    path: '#c9b083',
  },
  dawn: {
    skyTop: '#7a6aa8',
    skyMid: '#e8956b',
    skyLow: '#f7d08a',
    sun: '#fff3c4',
    sea: '#5e8fa8',
    seaLight: '#a8c8d8',
    grass: '#6d8a4e',
    cliff: '#7a5a40',
    cliffDark: '#5d4230',
    path: '#d8c096',
  },
  lighthouseCream: '#f2e7ce',
  lighthouseRed: '#b8433a',
  lampRoom: '#2b2b33',
  gallery: '#3a3a44',
  cottageStone: '#d8c9a8',
  cottageRoof: '#8a4a3a',
  cottageDoor: '#6b4426',
  windowGlow: '#f7c873',
  shedWood: '#7a5a3c',
  shedRoof: '#5a4030',
  maraCoat: '#c44536',
  maraHair: '#2e2118',
  maraSkin: '#e8b98f',
  maraScarf: '#f2e7ce',
  bramCoat: '#2e4a6b',
  bramBeard: '#e8e4da',
  gullWhite: '#f5f2ea',
  gullBeak: '#e8a13c',
  panel: '#f5e9c8',
  panelInk: '#2b2118',
  bar: '#3a2e22',
  gold: '#e8b84b',
  labelBg: '#241d16',
};

// Hotspot geometry, in canvas pixels. Each hotspot is a rectangle the player
// can click; labels are drawn above the rectangle when it is hovered,
// focused, or when a screenshot stages the labels on.
export const HOTSPOTS = [
  { id: 'lamp', label: 'The Lamp', x: 1004, y: 96, w: 128, h: 96 },
  { id: 'shed', label: 'Tool Shed', x: 348, y: 408, w: 150, h: 112 },
  { id: 'bram', label: 'Bram the Keeper', x: 268, y: 396, w: 92, h: 124 },
  { id: 'gull', label: 'Old Gull', x: 566, y: 356, w: 72, h: 88 },
  { id: 'sea', label: 'The Sea', x: 640, y: 272, w: 320, h: 56 },
];

// Where the two characters stand (feet on the ground line).
export const MARA_HOME = { x: 648, y: GROUND_Y };
export const BRAM_HOME = { x: 312, y: GROUND_Y };

// Inventory slots, left to right in the satchel strip. The gap leaves room
// for each item's name, drawn right of its slot.
export const SLOT_SIZE = 56;
export const SLOT_GAP = 96;
export const SLOT_X = 132;
export const SLOT_Y = INVENTORY_Y + 4;
