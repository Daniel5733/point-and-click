// The three places of the story, in scene coordinates (960 by 500; the inventory strip sits
// below). Each scene has a walkable floor, a depth scale for the characters on it and its
// hotspots in priority order: the first whose shape holds the pointer answers. A hotspot's
// `stand` is where Tamsin walks to use it; `when` hides it in some states.

export const SCENE_W = 960;
export const SCENE_H = 500;

const rect = (x, y, w, h) => ({ rect: [x, y, w, h] });

export const SCENES = {
  quay: {
    title: 'Gullmere Quay',
    floor: { x0: 40, x1: 920, y0: 410, y1: 492 },
    depth: [0.86, 1.04],
    hotspots: [
      {
        id: 'hesk', name: 'Old Hesk', kind: 'npc', ...rect(712, 318, 96, 128),
        stand: { x: 640, y: 456 }, face: 1, label: [762, 474],
      },
      {
        id: 'bucket', name: 'Bait Bucket', ...rect(818, 404, 56, 56),
        stand: { x: 790, y: 476 }, face: 1, label: [846, 392],
      },
      {
        id: 'bosun', name: 'The Bosun', kind: 'npc', ...rect(462, 246, 78, 176),
        stand: { x: 440, y: 440 }, face: 1, label: [500, 230],
        when: (s) => !s.flags.gullFed,
      },
      {
        id: 'bosunMast', name: 'The Bosun', kind: 'npc', ...rect(838, 84, 96, 74),
        stand: { x: 840, y: 440 }, face: 1, label: [890, 180],
        when: (s) => Boolean(s.flags.gullFed),
      },
      {
        id: 'door', name: 'Lighthouse Door', kind: 'exit', ...rect(108, 286, 66, 112),
        stand: { x: 150, y: 424 }, face: -1, label: [141, 270], exitTo: 'storeroom',
      },
      {
        id: 'boat', name: 'Little Bother', ...rect(812, 322, 148, 62),
        stand: { x: 860, y: 432 }, face: 1, label: [890, 310],
      },
      {
        id: 'lighthouse', name: 'Gullmere Light', scenery: true, ...rect(84, 14, 116, 270),
        stand: { x: 230, y: 440 }, face: -1, label: [142, 120],
      },
      {
        id: 'sea', name: 'The Fog', scenery: true, ...rect(250, 150, 560, 210),
        stand: { x: 560, y: 420 }, face: 1, label: [620, 200],
      },
    ],
  },
  storeroom: {
    title: 'Oil Store',
    floor: { x0: 70, x1: 880, y0: 418, y1: 492 },
    depth: [0.9, 1.04],
    hotspots: [
      {
        id: 'logbook', name: 'Keeper\'s Logbook', ...rect(582, 292, 132, 60),
        stand: { x: 640, y: 440 }, face: 1, label: [648, 276],
      },
      {
        id: 'hook', name: 'Oil Can', ...rect(196, 196, 64, 92),
        stand: { x: 230, y: 436 }, face: -1, label: [228, 180],
        when: (s) => !s.flags.tookCan,
      },
      {
        id: 'barrelFlower', name: 'Flower Barrel', ...rect(286, 292, 96, 136),
        stand: { x: 332, y: 446 }, face: 1, label: [334, 276],
      },
      {
        id: 'barrelFish', name: 'Fish Barrel', ...rect(398, 292, 96, 136),
        stand: { x: 446, y: 446 }, face: 1, label: [446, 276],
      },
      {
        id: 'stairs', name: 'Stairs Up', kind: 'exit', ...rect(760, 96, 170, 330),
        stand: { x: 820, y: 440 }, face: 1, label: [846, 84], exitTo: 'lamproom',
      },
      {
        id: 'storeDoor', name: 'Out to the Quay', kind: 'exit', ...rect(28, 214, 96, 200),
        stand: { x: 96, y: 450 }, face: -1, label: [76, 198], exitTo: 'quay',
      },
      {
        id: 'window', name: 'Window', scenery: true, ...rect(600, 120, 92, 110),
        stand: { x: 640, y: 440 }, face: 1, label: [646, 106],
      },
    ],
  },
  lamproom: {
    title: 'Lamp Room',
    floor: { x0: 80, x1: 880, y0: 424, y1: 492 },
    depth: [0.92, 1.04],
    hotspots: [
      {
        id: 'crank', name: 'Clockwork Crank', ...rect(640, 300, 86, 126),
        stand: { x: 620, y: 450 }, face: 1, label: [684, 284],
      },
      {
        id: 'lamp', name: 'The Great Lamp', ...rect(380, 96, 200, 324),
        stand: { x: 480, y: 444 }, face: 1, label: [480, 80],
      },
      {
        id: 'ferry', name: 'Light in the Fog', ...rect(748, 104, 180, 190),
        stand: { x: 800, y: 440 }, face: 1, label: [838, 92],
      },
      {
        id: 'hatch', name: 'Hatch Down', kind: 'exit', ...rect(90, 424, 150, 70),
        stand: { x: 165, y: 458 }, face: -1, label: [165, 412], exitTo: 'storeroom',
      },
      {
        id: 'town', name: 'Gullmere Town', scenery: true, ...rect(36, 104, 250, 190),
        stand: { x: 200, y: 440 }, face: -1, label: [160, 92],
      },
    ],
  },
};

/** Where Tamsin stands when she arrives in `to` from `from`. */
export const ARRIVALS = {
  'quay<storeroom': { x: 168, y: 428, face: 1 },
  'storeroom<quay': { x: 120, y: 452, face: 1 },
  'storeroom<lamproom': { x: 800, y: 450, face: -1 },
  'lamproom<storeroom': { x: 200, y: 460, face: 1 },
};
