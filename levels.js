/**
 * 10 HANDCRAFTED LEVEL PROGRESSION ARCHITECTURE & OBSTACLE ENGINE
 * Hand-tuned obstacle layouts, moving hazards, teleporters, spike blocks, and win targets.
 */
const LEVEL_CONFIGS = [
  {
    id: 1,
    name: 'TRAINING ARENA',
    subtitle: 'THE BEGINNING',
    desc: 'An open arcade court to master your reflexes. Munch initial apples to advance.',
    targetFood: 12,
    baseSpeed: 130, // ms per tick
    obstacles: [],
    movingObstacles: [],
    teleporters: [],
    spikes: []
  },

  {
    id: 2,
    name: 'CORNER BARRIERS',
    subtitle: 'STATIC PILLARS',
    desc: 'Concrete corner columns and central divider barriers have been installed.',
    targetFood: 15,
    baseSpeed: 120,
    obstacles: [
      // 4 Corner brackets
      { x: 5, y: 5 }, { x: 6, y: 5 }, { x: 5, y: 6 },
      { x: 23, y: 5 }, { x: 24, y: 5 }, { x: 24, y: 6 },
      { x: 5, y: 24 }, { x: 5, y: 23 }, { x: 6, y: 24 },
      { x: 24, y: 24 }, { x: 24, y: 23 }, { x: 23, y: 24 }
    ],
    movingObstacles: [],
    teleporters: [],
    spikes: []
  },

  {
    id: 3,
    name: 'LABYRINTH MAZE',
    subtitle: 'MAZE RUNNER',
    desc: 'Intricate maze corridors demanding quick turns and acute spatial awareness.',
    targetFood: 18,
    baseSpeed: 115,
    obstacles: [
      // Horizontal & vertical maze walls
      { x: 8, y: 8 }, { x: 9, y: 8 }, { x: 10, y: 8 }, { x: 11, y: 8 }, { x: 12, y: 8 },
      { x: 17, y: 8 }, { x: 18, y: 8 }, { x: 19, y: 8 }, { x: 20, y: 8 }, { x: 21, y: 8 },
      { x: 8, y: 21 }, { x: 9, y: 21 }, { x: 10, y: 21 }, { x: 11, y: 21 }, { x: 12, y: 21 },
      { x: 17, y: 21 }, { x: 18, y: 21 }, { x: 19, y: 21 }, { x: 20, y: 21 }, { x: 21, y: 21 },
      { x: 8, y: 14 }, { x: 8, y: 15 },
      { x: 21, y: 14 }, { x: 21, y: 15 }
    ],
    movingObstacles: [],
    teleporters: [],
    spikes: []
  },

  {
    id: 4,
    name: 'THE CROSSROADS',
    subtitle: 'CENTRAL HAZARDS',
    desc: 'Four intersecting sectors divided by heavy barrier crosses and narrow choke points.',
    targetFood: 20,
    baseSpeed: 110,
    obstacles: [
      // Cross center
      { x: 14, y: 6 }, { x: 15, y: 6 }, { x: 14, y: 7 }, { x: 15, y: 7 },
      { x: 14, y: 22 }, { x: 15, y: 22 }, { x: 14, y: 23 }, { x: 15, y: 23 },
      { x: 6, y: 14 }, { x: 6, y: 15 }, { x: 7, y: 14 }, { x: 7, y: 15 },
      { x: 22, y: 14 }, { x: 22, y: 15 }, { x: 23, y: 14 }, { x: 23, y: 15 },
      // Center box ring
      { x: 12, y: 12 }, { x: 17, y: 12 }, { x: 12, y: 17 }, { x: 17, y: 17 }
    ],
    movingObstacles: [],
    teleporters: [],
    spikes: []
  },

  {
    id: 5,
    name: 'THE INNER BOX',
    subtitle: 'CONFINED FORTRESS',
    desc: 'A fortress with a tight inner courtyard with only two small entrance gates.',
    targetFood: 22,
    baseSpeed: 105,
    obstacles: [
      // Outer square with top/bottom gates
      { x: 10, y: 10 }, { x: 11, y: 10 }, { x: 12, y: 10 }, { x: 17, y: 10 }, { x: 18, y: 10 }, { x: 19, y: 10 },
      { x: 10, y: 19 }, { x: 11, y: 19 }, { x: 12, y: 19 }, { x: 17, y: 19 }, { x: 18, y: 19 }, { x: 19, y: 19 },
      { x: 10, y: 11 }, { x: 10, y: 12 }, { x: 10, y: 13 }, { x: 10, y: 14 }, { x: 10, y: 15 }, { x: 10, y: 16 }, { x: 10, y: 17 }, { x: 10, y: 18 },
      { x: 19, y: 11 }, { x: 19, y: 12 }, { x: 19, y: 13 }, { x: 19, y: 14 }, { x: 19, y: 15 }, { x: 19, y: 16 }, { x: 19, y: 17 }, { x: 19, y: 18 }
    ],
    movingObstacles: [],
    teleporters: [],
    spikes: []
  },

  {
    id: 6,
    name: 'PATROL VANGUARD',
    subtitle: 'MOVING HAZARDS',
    desc: 'Beware! Autonomous laser barrier blocks slide continuously back and forth across the arena.',
    targetFood: 25,
    baseSpeed: 100,
    obstacles: [
      { x: 7, y: 7 }, { x: 22, y: 7 }, { x: 7, y: 22 }, { x: 22, y: 22 }
    ],
    movingObstacles: [
      { x: 10, y: 12, vx: 1, vy: 0, minX: 6, maxX: 23, minY: 12, maxY: 12, stepInterval: 2 },
      { x: 20, y: 17, vx: -1, vy: 0, minX: 6, maxX: 23, minY: 17, maxY: 17, stepInterval: 2 }
    ],
    teleporters: [],
    spikes: []
  },

  {
    id: 7,
    name: 'WARP & SPIKES',
    subtitle: 'PORTAL MATRIX',
    desc: 'Quantum teleporter portals! Enter the Blue portal to emerge instantaneously from the Orange portal.',
    targetFood: 28,
    baseSpeed: 95,
    obstacles: [
      { x: 14, y: 14 }, { x: 15, y: 14 }, { x: 14, y: 15 }, { x: 15, y: 15 }
    ],
    movingObstacles: [],
    spikes: [
      { x: 8, y: 8 }, { x: 21, y: 8 }, { x: 8, y: 21 }, { x: 21, y: 21 }
    ],
    teleporters: [
      { entry: { x: 5, y: 14 }, exit: { x: 24, y: 14 }, color: '#00f0ff' },
      { entry: { x: 24, y: 15 }, exit: { x: 5, y: 15 }, color: '#ff9100' }
    ]
  },

  {
    id: 8,
    name: 'THE GAUNTLET',
    subtitle: 'NARROW ESCAPE',
    desc: 'Narrow winding corridors with deadly spike traps placed along sharp turns.',
    targetFood: 30,
    baseSpeed: 90,
    obstacles: [
      { x: 6, y: 10 }, { x: 7, y: 10 }, { x: 8, y: 10 }, { x: 9, y: 10 }, { x: 10, y: 10 },
      { x: 19, y: 10 }, { x: 20, y: 10 }, { x: 21, y: 10 }, { x: 22, y: 10 }, { x: 23, y: 10 },
      { x: 6, y: 19 }, { x: 7, y: 19 }, { x: 8, y: 19 }, { x: 9, y: 19 }, { x: 10, y: 19 },
      { x: 19, y: 19 }, { x: 20, y: 19 }, { x: 21, y: 19 }, { x: 22, y: 19 }, { x: 23, y: 19 }
    ],
    movingObstacles: [
      { x: 14, y: 6, vx: 0, vy: 1, minX: 14, maxX: 14, minY: 6, maxY: 23, stepInterval: 2 }
    ],
    spikes: [
      { x: 11, y: 10 }, { x: 18, y: 10 }, { x: 11, y: 19 }, { x: 18, y: 19 }
    ],
    teleporters: []
  },

  {
    id: 9,
    name: 'CITADEL ARENA',
    subtitle: 'FORTIFIED SECTOR',
    desc: 'Multi-room fortress incorporating dual teleporter links and perimeter defense lasers.',
    targetFood: 35,
    baseSpeed: 85,
    obstacles: [
      { x: 9, y: 5 }, { x: 9, y: 6 }, { x: 9, y: 7 }, { x: 9, y: 8 },
      { x: 20, y: 5 }, { x: 20, y: 6 }, { x: 20, y: 7 }, { x: 20, y: 8 },
      { x: 9, y: 21 }, { x: 9, y: 22 }, { x: 9, y: 23 }, { x: 9, y: 24 },
      { x: 20, y: 21 }, { x: 20, y: 22 }, { x: 20, y: 23 }, { x: 20, y: 24 }
    ],
    movingObstacles: [
      { x: 10, y: 14, vx: 1, vy: 0, minX: 6, maxX: 23, minY: 14, maxY: 14, stepInterval: 1 }
    ],
    spikes: [
      { x: 14, y: 10 }, { x: 15, y: 10 }, { x: 14, y: 19 }, { x: 15, y: 19 }
    ],
    teleporters: [
      { entry: { x: 4, y: 4 }, exit: { x: 25, y: 25 }, color: '#00e5ff' },
      { entry: { x: 25, y: 4 }, exit: { x: 4, y: 25 }, color: '#e040fb' }
    ]
  },

  {
    id: 10,
    name: 'THE DRAGON LAIR',
    subtitle: 'FINAL SHOWDOWN',
    desc: 'The ultimate arcade championship! Moving hazard beams, deadly spike rings, and high-speed food.',
    targetFood: 40,
    baseSpeed: 80,
    obstacles: [
      { x: 8, y: 8 }, { x: 21, y: 8 }, { x: 8, y: 21 }, { x: 21, y: 21 },
      { x: 14, y: 14 }, { x: 15, y: 14 }, { x: 14, y: 15 }, { x: 15, y: 15 }
    ],
    movingObstacles: [
      { x: 6, y: 11, vx: 1, vy: 0, minX: 6, maxX: 23, minY: 11, maxY: 11, stepInterval: 1 },
      { x: 23, y: 18, vx: -1, vy: 0, minX: 6, maxX: 23, minY: 18, maxY: 18, stepInterval: 1 }
    ],
    spikes: [
      { x: 11, y: 11 }, { x: 18, y: 11 }, { x: 11, y: 18 }, { x: 18, y: 18 }
    ],
    teleporters: [
      { entry: { x: 3, y: 14 }, exit: { x: 26, y: 15 }, color: '#ffd700' },
      { entry: { x: 26, y: 14 }, exit: { x: 3, y: 15 }, color: '#ff007f' }
    ]
  }
];

window.LEVEL_CONFIGS = LEVEL_CONFIGS;
