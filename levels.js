// All 10 Playable Levels for G0435: Enchanted Forest (960x600 coordinate space)
(function () {
  const LEVELS = [
    // =========================================================================
    // LEVEL 1 – The First Magical Light
    // =========================================================================
    {
      id: 1,
      name: "The First Magical Light",
      objective: "Follow the glowing golden-cyan lights to the hidden shrine.",
      hint: "Use Arrow Keys or WASD. Walk along the steady glowing lights to reach the Shrine!",
      timeLimit: 75,
      health: 0, // No health hazard in tutorial level
      theme: {
        bgTop: "#0c2b1f",
        bgBottom: "#071a13",
        pathColor: "rgba(125, 168, 130, 0.22)",
        fogColor: "rgba(95, 240, 195, 0.06)",
        ambientColor: "#78ffd6"
      },
      start: { x: 100, y: 495 },
      shrine: { x: 845, y: 120, radius: 30 },
      pathWaypoints: [
        { x: 100, y: 495 },
        { x: 240, y: 440 },
        { x: 390, y: 390 },
        { x: 520, y: 300 },
        { x: 670, y: 220 },
        { x: 845, y: 120 }
      ],
      trueLights: [
        { x: 200, y: 455 },
        { x: 325, y: 410 },
        { x: 455, y: 345 },
        { x: 590, y: 260 },
        { x: 720, y: 185 }
      ],
      falseLights: [],
      trees: [
        { x: 65, y: 100, r: 34 }, { x: 155, y: 80, r: 30 }, { x: 265, y: 110, r: 36 },
        { x: 370, y: 85, r: 32 }, { x: 510, y: 90, r: 34 }, { x: 640, y: 75, r: 30 },
        { x: 110, y: 230, r: 34 }, { x: 210, y: 260, r: 32 }, { x: 330, y: 215, r: 30 },
        { x: 630, y: 460, r: 36 }, { x: 750, y: 440, r: 34 }, { x: 865, y: 470, r: 38 },
        { x: 480, y: 520, r: 34 }, { x: 870, y: 310, r: 34 }, { x: 90, y: 360, r: 28 }
      ],
      rocks: [
        { x: 295, y: 510, r: 22 }, { x: 590, y: 145, r: 20 }, { x: 755, y: 335, r: 22 }
      ],
      walls: [],
      thorns: [],
      mushrooms: [],
      branches: [],
      collectibles: [],
      river: null,
      darkness: false,
      lanterns: [],
      shadows: [],
      runes: [],
      guardian: null,
      memoryPuzzle: null
    },

    // =========================================================================
    // LEVEL 2 – The Winding Trail
    // =========================================================================
    {
      id: 2,
      name: "The Winding Trail",
      objective: "Navigate the winding turns around trees and mossy boulders.",
      hint: "Follow the winding chain of true lights around each bend to locate the Shrine.",
      timeLimit: 90,
      health: 0,
      theme: {
        bgTop: "#0b2824",
        bgBottom: "#061614",
        pathColor: "rgba(116, 175, 160, 0.2)",
        fogColor: "rgba(90, 225, 255, 0.06)",
        ambientColor: "#7be8ff"
      },
      start: { x: 85, y: 110 },
      shrine: { x: 865, y: 485, radius: 30 },
      pathWaypoints: [
        { x: 85, y: 110 },
        { x: 230, y: 110 },
        { x: 230, y: 480 },
        { x: 480, y: 480 },
        { x: 480, y: 120 },
        { x: 730, y: 120 },
        { x: 730, y: 485 },
        { x: 865, y: 485 }
      ],
      trueLights: [
        { x: 185, y: 110 },
        { x: 230, y: 235 },
        { x: 230, y: 385 },
        { x: 350, y: 480 },
        { x: 480, y: 390 },
        { x: 480, y: 225 },
        { x: 590, y: 120 },
        { x: 730, y: 215 },
        { x: 730, y: 380 },
        { x: 800, y: 485 }
      ],
      falseLights: [],
      trees: [
        // Barrier 1 between x=85 and x=230..480
        { x: 105, y: 240, r: 34 }, { x: 105, y: 345, r: 34 }, { x: 105, y: 455, r: 36 },
        { x: 355, y: 115, r: 36 }, { x: 355, y: 215, r: 38 }, { x: 355, y: 320, r: 36 },
        { x: 355, y: 395, r: 28 },
        // Barrier 2 between x=480 and x=730
        { x: 605, y: 225, r: 36 }, { x: 605, y: 325, r: 38 }, { x: 605, y: 430, r: 36 },
        { x: 605, y: 525, r: 34 },
        // Outer scenic trees
        { x: 865, y: 110, r: 34 }, { x: 865, y: 220, r: 36 }, { x: 865, y: 335, r: 34 },
        { x: 355, y: 35, r: 28 }, { x: 230, y: 565, r: 28 }, { x: 480, y: 30, r: 28 }
      ],
      rocks: [
        { x: 155, y: 185, r: 20 }, { x: 295, y: 270, r: 22 }, { x: 415, y: 175, r: 20 },
        { x: 545, y: 365, r: 22 }, { x: 665, y: 275, r: 20 }, { x: 805, y: 165, r: 24 }
      ],
      walls: [],
      thorns: [],
      mushrooms: [],
      branches: [],
      collectibles: [],
      river: null,
      darkness: false,
      lanterns: [],
      shadows: [],
      runes: [],
      guardian: null,
      memoryPuzzle: null
    },

    // =========================================================================
    // LEVEL 3 – The False Lights
    // =========================================================================
    {
      id: 3,
      name: "The False Lights",
      objective: "Tell true lights apart from deceptive flickering illusions.",
      hint: "True lights pulse calmly in gold-cyan with orbiting fireflies. False lights flicker erratically!",
      timeLimit: 95,
      health: 0,
      theme: {
        bgTop: "#13222e",
        bgBottom: "#080f18",
        pathColor: "rgba(130, 145, 200, 0.18)",
        fogColor: "rgba(165, 130, 255, 0.08)",
        ambientColor: "#b89bff"
      },
      start: { x: 90, y: 300 },
      shrine: { x: 860, y: 300, radius: 30 },
      pathWaypoints: [
        { x: 90, y: 300 },
        { x: 230, y: 300 },
        { x: 350, y: 155 },
        { x: 520, y: 155 },
        { x: 650, y: 340 },
        { x: 770, y: 300 },
        { x: 860, y: 300 }
      ],
      trueLights: [
        { x: 190, y: 300 },
        { x: 295, y: 215 },
        { x: 410, y: 150 },
        { x: 535, y: 175 },
        { x: 645, y: 305 },
        { x: 760, y: 300 }
      ],
      falseLights: [
        // Lower false fork
        { x: 290, y: 395 },
        { x: 410, y: 470 },
        { x: 545, y: 470 },
        // Upper-right false fork
        { x: 640, y: 130 },
        { x: 765, y: 120 },
        // Bottom-right false lure
        { x: 730, y: 455 }
      ],
      trees: [
        { x: 150, y: 110, r: 34 }, { x: 250, y: 75, r: 32 },
        { x: 380, y: 300, r: 38 }, { x: 475, y: 305, r: 40 },
        { x: 560, y: 310, r: 34 },
        { x: 150, y: 495, r: 34 }, { x: 260, y: 520, r: 32 },
        { x: 645, y: 520, r: 34 }, { x: 855, y: 115, r: 36 },
        { x: 860, y: 490, r: 36 }, { x: 470, y: 60, r: 30 }
      ],
      rocks: [
        { x: 635, y: 425, r: 26 }, { x: 685, y: 205, r: 24 },
        { x: 330, y: 305, r: 22 }, { x: 825, y: 200, r: 22 }
      ],
      walls: [],
      thorns: [],
      mushrooms: [],
      branches: [],
      collectibles: [],
      river: null,
      darkness: false,
      lanterns: [],
      shadows: [],
      runes: [],
      guardian: null,
      memoryPuzzle: null
    },

    // =========================================================================
    // LEVEL 4 – The Dangerous Forest
    // =========================================================================
    {
      id: 4,
      name: "The Dangerous Forest",
      objective: "Follow the magical lights while avoiding thorns, spores, and moving branches.",
      hint: "Watch moving thorny branches and glowing purple spore mushrooms—your health is limited!",
      timeLimit: 105,
      health: 4,
      theme: {
        bgTop: "#1a2314",
        bgBottom: "#0b1208",
        pathColor: "rgba(145, 160, 105, 0.2)",
        fogColor: "rgba(130, 235, 110, 0.06)",
        ambientColor: "#a9ff75"
      },
      start: { x: 85, y: 500 },
      shrine: { x: 865, y: 105, radius: 30 },
      pathWaypoints: [
        { x: 85, y: 500 },
        { x: 280, y: 500 },
        { x: 280, y: 270 },
        { x: 520, y: 270 },
        { x: 520, y: 460 },
        { x: 750, y: 460 },
        { x: 750, y: 170 },
        { x: 865, y: 105 }
      ],
      trueLights: [
        { x: 185, y: 500 },
        { x: 280, y: 390 },
        { x: 350, y: 270 },
        { x: 520, y: 345 },
        { x: 625, y: 460 },
        { x: 750, y: 325 },
        { x: 790, y: 175 }
      ],
      falseLights: [
        { x: 180, y: 250 },
        { x: 640, y: 145 }
      ],
      trees: [
        { x: 165, y: 375, r: 34 }, { x: 165, y: 140, r: 36 },
        { x: 395, y: 395, r: 36 }, { x: 395, y: 140, r: 34 },
        { x: 635, y: 285, r: 36 }, { x: 870, y: 345, r: 36 },
        { x: 870, y: 485, r: 36 }, { x: 75, y: 85, r: 32 }
      ],
      rocks: [
        { x: 75, y: 295, r: 22 }, { x: 520, y: 120, r: 24 }, { x: 640, y: 540, r: 22 }
      ],
      walls: [],
      thorns: [
        { x: 225, y: 430, r: 24 },
        { x: 335, y: 335, r: 24 },
        { x: 465, y: 205, r: 24 },
        { x: 580, y: 395, r: 24 },
        { x: 690, y: 385, r: 24 },
        { x: 815, y: 245, r: 24 }
      ],
      mushrooms: [
        { x: 225, y: 315, r: 22 },
        { x: 445, y: 335, r: 22 },
        { x: 585, y: 525, r: 22 },
        { x: 695, y: 215, r: 22 }
      ],
      branches: [
        { x: 280, y: 330, length: 78, angleBase: 0, swingAmp: 1.05, speed: 1.9 },
        { x: 520, y: 400, length: 78, angleBase: Math.PI, swingAmp: 1.0, speed: 2.1 },
        { x: 750, y: 255, length: 82, angleBase: 0, swingAmp: 1.1, speed: 2.25 }
      ],
      collectibles: [],
      river: null,
      darkness: false,
      lanterns: [],
      shadows: [],
      runes: [],
      guardian: null,
      memoryPuzzle: null
    },

    // =========================================================================
    // LEVEL 5 – The Forgotten Forest
    // =========================================================================
    {
      id: 5,
      name: "The Forgotten Forest",
      objective: "Collect 3 Ancient Relics marked by pillar clues to unseal the shrine.",
      hint: "Ancient pillars point toward 3 glowing Forest Relics. Gather all 3 to break the shrine seal!",
      timeLimit: 115,
      health: 4,
      theme: {
        bgTop: "#15252b",
        bgBottom: "#081014",
        pathColor: "rgba(150, 175, 185, 0.18)",
        fogColor: "rgba(110, 240, 230, 0.06)",
        ambientColor: "#75f5ff"
      },
      start: { x: 95, y: 300 },
      shrine: { x: 855, y: 300, radius: 32, requiresCollectibles: 3 },
      pathWaypoints: [
        { x: 95, y: 300 },
        { x: 260, y: 300 },
        { x: 260, y: 120 },
        { x: 480, y: 300 },
        { x: 480, y: 500 },
        { x: 690, y: 120 },
        { x: 690, y: 300 },
        { x: 855, y: 300 }
      ],
      trueLights: [
        { x: 185, y: 300 },
        { x: 260, y: 205 },
        { x: 370, y: 300 },
        { x: 480, y: 405 },
        { x: 590, y: 225 },
        { x: 690, y: 200 },
        { x: 765, y: 300 }
      ],
      falseLights: [
        { x: 350, y: 460 },
        { x: 610, y: 470 }
      ],
      collectibles: [
        { id: 1, name: "Moon Relic", x: 260, y: 105, r: 16, color: "#79f2ff" },
        { id: 2, name: "Verdant Seed", x: 480, y: 515, r: 16, color: "#88ff9e" },
        { id: 3, name: "Sun Shard", x: 690, y: 105, r: 16, color: "#ffd86b" }
      ],
      pillars: [
        { x: 215, y: 235, symbol: "☾", clue: "North Pillar: Moon Relic above" },
        { x: 435, y: 380, symbol: "❀", clue: "South Pillar: Verdant Seed below" },
        { x: 645, y: 185, symbol: "☀", clue: "East Pillar: Sun Shard north" }
      ],
      trees: [
        { x: 155, y: 120, r: 34 }, { x: 155, y: 475, r: 34 },
        { x: 365, y: 135, r: 34 }, { x: 365, y: 385, r: 32 },
        { x: 585, y: 115, r: 34 }, { x: 585, y: 380, r: 34 },
        { x: 810, y: 125, r: 34 }, { x: 810, y: 475, r: 34 }
      ],
      rocks: [
        { x: 260, y: 430, r: 22 }, { x: 480, y: 145, r: 24 }, { x: 715, y: 430, r: 24 }
      ],
      walls: [],
      thorns: [
        { x: 315, y: 225, r: 22 }, { x: 540, y: 450, r: 22 }, { x: 750, y: 215, r: 22 }
      ],
      mushrooms: [
        { x: 195, y: 380, r: 20 }, { x: 425, y: 225, r: 20 }, { x: 635, y: 320, r: 20 }
      ],
      branches: [],
      river: null,
      darkness: false,
      lanterns: [],
      shadows: [],
      runes: [],
      guardian: null,
      memoryPuzzle: null
    },

    // =========================================================================
    // LEVEL 6 – The Enchanted River
    // =========================================================================
    {
      id: 6,
      name: "The Enchanted River",
      objective: "Cross the magical river using bridges and lit stepping stones.",
      hint: "Stay on wooden bridges and lit stepping stones! Deep water drains health and washes you back.",
      timeLimit: 115,
      health: 4,
      theme: {
        bgTop: "#0b272a",
        bgBottom: "#061519",
        pathColor: "rgba(110, 195, 195, 0.2)",
        fogColor: "rgba(80, 235, 255, 0.08)",
        ambientColor: "#6beeff"
      },
      start: { x: 95, y: 300 },
      shrine: { x: 865, y: 300, radius: 30 },
      pathWaypoints: [
        { x: 95, y: 300 },
        { x: 255, y: 155 },
        { x: 475, y: 155 },
        { x: 475, y: 300 },
        { x: 675, y: 445 },
        { x: 865, y: 300 }
      ],
      trueLights: [
        { x: 175, y: 225 },
        { x: 270, y: 155 },
        { x: 480, y: 155 },
        { x: 480, y: 300 },
        { x: 675, y: 445 },
        { x: 785, y: 365 }
      ],
      falseLights: [
        { x: 275, y: 455 },
        { x: 665, y: 155 }
      ],
      river: {
        // Two flowing streams creating an island in the middle!
        streams: [
          { x: 295, y: 0, w: 120, h: 600 },
          { x: 545, y: 0, w: 120, h: 600 }
        ],
        // Safe crossing points (bridges + stepping stones)
        safeZones: [
          // West river crossings: Bridge at top, stepping stones across middle
          { type: "bridge", x: 285, y: 125, w: 140, h: 64, label: "North Bridge" },
          { type: "stone", x: 300, y: 300, r: 34 },
          { type: "stone", x: 355, y: 300, r: 34 },
          { type: "stone", x: 410, y: 300, r: 34 },
          // East river crossings: Stepping stones across middle + bridge at south
          { type: "stone", x: 550, y: 300, r: 34 },
          { type: "stone", x: 605, y: 315, r: 34 },
          { type: "stone", x: 660, y: 335, r: 34 },
          { type: "bridge", x: 535, y: 415, w: 140, h: 64, label: "South Bridge" }
        ],
        // Moving magical lights gliding across the safe sequence
        movingLights: [
          { points: [{ x: 285, y: 157 }, { x: 425, y: 157 }], speed: 0.7 },
          { points: [{ x: 300, y: 300 }, { x: 410, y: 300 }, { x: 480, y: 300 }, { x: 550, y: 300 }, { x: 660, y: 335 }], speed: 0.42 },
          { points: [{ x: 535, y: 447 }, { x: 675, y: 447 }], speed: 0.7 }
        ]
      },
      trees: [
        { x: 115, y: 95, r: 34 }, { x: 115, y: 495, r: 36 },
        { x: 220, y: 525, r: 32 }, { x: 480, y: 65, r: 30 },
        { x: 480, y: 535, r: 30 }, { x: 845, y: 95, r: 36 },
        { x: 845, y: 505, r: 36 }
      ],
      rocks: [
        { x: 210, y: 330, r: 22 }, { x: 480, y: 225, r: 20 }, { x: 755, y: 235, r: 22 }
      ],
      walls: [],
      thorns: [
        { x: 480, y: 390, r: 22 }, { x: 755, y: 455, r: 22 }
      ],
      mushrooms: [
        { x: 205, y: 115, r: 20 }, { x: 760, y: 135, r: 20 }
      ],
      branches: [],
      collectibles: [],
      darkness: false,
      lanterns: [],
      shadows: [],
      runes: [],
      guardian: null,
      memoryPuzzle: null
    },

    // =========================================================================
    // LEVEL 7 – The Shadow Forest
    // =========================================================================
    {
      id: 7,
      name: "The Shadow Forest",
      objective: "Light the magical lanterns to push back the darkness and avoid shadow wraiths.",
      hint: "Approach glowing Lanterns to ignite them and reveal the hidden trail. Dodge moving shadow wraiths!",
      timeLimit: 120,
      health: 4,
      darkness: true,
      visionRadius: 115,
      theme: {
        bgTop: "#0e1120",
        bgBottom: "#05060d",
        pathColor: "rgba(120, 125, 195, 0.16)",
        fogColor: "rgba(135, 110, 255, 0.06)",
        ambientColor: "#9f9cff"
      },
      start: { x: 85, y: 505 },
      shrine: { x: 865, y: 105, radius: 30 },
      pathWaypoints: [
        { x: 85, y: 505 },
        { x: 245, y: 470 },
        { x: 255, y: 245 },
        { x: 480, y: 220 },
        { x: 515, y: 445 },
        { x: 735, y: 430 },
        { x: 755, y: 165 },
        { x: 865, y: 105 }
      ],
      trueLights: [
        { x: 170, y: 485 },
        { x: 250, y: 350 },
        { x: 375, y: 230 },
        { x: 500, y: 340 },
        { x: 635, y: 440 },
        { x: 745, y: 285 },
        { x: 810, y: 140 }
      ],
      falseLights: [
        { x: 110, y: 245 },
        { x: 625, y: 125 }
      ],
      lanterns: [
        { id: 1, x: 250, y: 465, lightRadius: 185, lit: false },
        { id: 2, x: 265, y: 225, lightRadius: 185, lit: false },
        { id: 3, x: 505, y: 445, lightRadius: 190, lit: false },
        { id: 4, x: 745, y: 200, lightRadius: 205, lit: false }
      ],
      shadows: [
        { x1: 185, y1: 315, x2: 335, y2: 315, speed: 1.4, r: 18 },
        { x1: 425, y1: 175, x2: 575, y2: 330, speed: 1.35, r: 18 },
        { x1: 650, y1: 330, x2: 830, y2: 330, speed: 1.6, r: 18 }
      ],
      trees: [
        { x: 135, y: 375, r: 34 }, { x: 140, y: 115, r: 34 },
        { x: 375, y: 385, r: 36 }, { x: 385, y: 105, r: 32 },
        { x: 625, y: 255, r: 36 }, { x: 870, y: 480, r: 38 },
        { x: 485, y: 545, r: 32 }
      ],
      rocks: [
        { x: 355, y: 510, r: 22 }, { x: 605, y: 540, r: 20 }, { x: 870, y: 265, r: 22 }
      ],
      walls: [],
      thorns: [
        { x: 405, y: 465, r: 20 }, { x: 645, y: 185, r: 22 }
      ],
      mushrooms: [],
      branches: [],
      collectibles: [],
      river: null,
      runes: [],
      guardian: null,
      memoryPuzzle: null
    },

    // =========================================================================
    // LEVEL 8 – The Ancient Maze
    // =========================================================================
    {
      id: 8,
      name: "The Ancient Maze",
      objective: "Solve the Sun-Moon-Star rune sequence inside the ancient stone maze.",
      hint: "Follow true lights through the stone maze and touch Runes in order: 1: Sun (☀) → 2: Moon (☾) → 3: Star (★)!",
      timeLimit: 135,
      health: 4,
      theme: {
        bgTop: "#1a2026",
        bgBottom: "#0a0e12",
        pathColor: "rgba(165, 175, 185, 0.16)",
        fogColor: "rgba(120, 230, 200, 0.05)",
        ambientColor: "#9efce0"
      },
      start: { x: 75, y: 520 },
      shrine: { x: 875, y: 85, radius: 28, requiresRunes: true },
      pathWaypoints: [
        { x: 75, y: 520 },
        { x: 245, y: 520 },
        { x: 245, y: 295 },
        { x: 480, y: 295 },
        { x: 480, y: 515 },
        { x: 715, y: 515 },
        { x: 715, y: 220 },
        { x: 875, y: 85 }
      ],
      trueLights: [
        { x: 165, y: 520 },
        { x: 245, y: 405 },
        { x: 245, y: 185 },
        { x: 375, y: 295 },
        { x: 480, y: 410 },
        { x: 605, y: 515 },
        { x: 715, y: 365 },
        { x: 745, y: 120 }
      ],
      falseLights: [
        { x: 105, y: 145 },
        { x: 520, y: 105 },
        { x: 865, y: 465 }
      ],
      // Clean stone wall corridors with generous 85px+ walkways
      walls: [
        // Left vertical divider
        { x: 155, y: 60, w: 30, h: 375 },
        // Top-left pocket horizontal
        { x: 55, y: 240, w: 100, h: 28 },
        // Mid-left vertical split with center doorway at y=255..345
        { x: 315, y: 155, w: 30, h: 95 },
        { x: 315, y: 345, w: 30, h: 175 },
        // Top center barrier
        { x: 315, y: 155, w: 285, h: 28 },
        // Center divider
        { x: 410, y: 355, w: 30, h: 175 },
        // Mid-right vertical
        { x: 575, y: 60, w: 30, h: 375 },
        // East corridor divider
        { x: 785, y: 165, w: 30, h: 365 },
        // Lower bridge wall
        { x: 575, y: 405, w: 120, h: 28 }
      ],
      runes: [
        { id: 1, order: 1, symbol: "☀", label: "Sun", x: 245, y: 105, r: 22, color: "#ffd86b", active: false },
        { id: 2, order: 2, symbol: "☾", label: "Moon", x: 495, y: 515, r: 22, color: "#79f2ff", active: false },
        { id: 3, order: 3, symbol: "★", label: "Star", x: 715, y: 225, r: 22, color: "#d59eff", active: false }
      ],
      trees: [
        { x: 55, y: 60, r: 28 }, { x: 895, y: 535, r: 30 }
      ],
      rocks: [
        { x: 495, y: 235, r: 20 }
      ],
      thorns: [
        { x: 95, y: 345, r: 20 }, { x: 875, y: 345, r: 20 }
      ],
      mushrooms: [],
      branches: [],
      collectibles: [],
      river: null,
      darkness: false,
      lanterns: [],
      shadows: [],
      guardian: null,
      memoryPuzzle: null
    },

    // =========================================================================
    // LEVEL 9 – The Guardian's Forest
    // =========================================================================
    {
      id: 9,
      name: "The Guardian's Forest",
      objective: "Memorize the Guardian's 4-color light pattern and activate the altars in order.",
      hint: "Watch the Ancient Guardian flash the 4 altars, then step onto them in the exact same order! Max 3 mistakes.",
      timeLimit: 135,
      health: 3, // Serves as max 3 mistakes!
      isMistakeHealth: true,
      theme: {
        bgTop: "#1c152e",
        bgBottom: "#0a0714",
        pathColor: "rgba(180, 145, 255, 0.16)",
        fogColor: "rgba(195, 130, 255, 0.08)",
        ambientColor: "#df9eff"
      },
      start: { x: 95, y: 300 },
      shrine: { x: 865, y: 300, radius: 32, requiresMemory: true },
      pathWaypoints: [
        { x: 95, y: 300 },
        { x: 305, y: 150 },
        { x: 645, y: 150 },
        { x: 645, y: 450 },
        { x: 305, y: 450 },
        { x: 865, y: 300 }
      ],
      trueLights: [
        { x: 195, y: 255 },
        { x: 480, y: 140 },
        { x: 745, y: 300 }
      ],
      falseLights: [],
      guardian: {
        x: 475,
        y: 300,
        r: 36,
        pulseInterval: 4.5,
        orbCount: 3,
        orbRadius: 115,
        orbSpeed: 1.05
      },
      memoryPuzzle: {
        sequence: [0, 2, 1, 3], // Emerald -> Amethyst -> Sapphire -> Gold
        altars: [
          { id: 0, name: "Emerald", symbol: "❖", x: 295, y: 145, r: 24, color: "#5cff9d" },
          { id: 1, name: "Sapphire", symbol: "◈", x: 655, y: 145, r: 24, color: "#68d8ff" },
          { id: 2, name: "Amethyst", symbol: "✦", x: 655, y: 455, r: 24, color: "#cf8cff" },
          { id: 3, name: "Gold", symbol: "☀", x: 295, y: 455, r: 24, color: "#ffd86b" }
        ]
      },
      trees: [
        { x: 95, y: 105, r: 36 }, { x: 95, y: 495, r: 36 },
        { x: 475, y: 65, r: 30 }, { x: 475, y: 535, r: 30 },
        { x: 855, y: 105, r: 36 }, { x: 855, y: 495, r: 36 }
      ],
      rocks: [
        { x: 215, y: 120, r: 20 }, { x: 215, y: 480, r: 20 },
        { x: 745, y: 120, r: 20 }, { x: 745, y: 480, r: 20 }
      ],
      walls: [],
      thorns: [],
      mushrooms: [],
      branches: [],
      collectibles: [],
      river: null,
      darkness: false,
      lanterns: [],
      shadows: [],
      runes: []
    },

    // =========================================================================
    // LEVEL 10 – The Ultimate Hidden Shrine
    // =========================================================================
    {
      id: 10,
      name: "The Ultimate Hidden Shrine",
      objective: "Gather 3 Energy Orbs, ignite the Lantern, cross the stream & awaken the Final Shrine!",
      hint: "Unite every skill: follow true lights, light the Shadow Lantern, cross lit stones, collect 3 Energy Orbs & activate Runes 1→2→3!",
      timeLimit: 180,
      health: 5,
      darkness: true,
      visionRadius: 155,
      theme: {
        bgTop: "#132927",
        bgBottom: "#061011",
        pathColor: "rgba(215, 195, 130, 0.18)",
        fogColor: "rgba(120, 255, 220, 0.08)",
        ambientColor: "#ffe48f"
      },
      start: { x: 75, y: 515 },
      shrine: {
        x: 480,
        y: 85,
        radius: 34,
        requiresCollectibles: 3,
        requiresRunes: true,
        isUltimate: true
      },
      pathWaypoints: [
        { x: 75, y: 515 },
        { x: 235, y: 470 },
        { x: 235, y: 245 },
        { x: 480, y: 265 },
        { x: 735, y: 470 },
        { x: 750, y: 210 },
        { x: 480, y: 85 }
      ],
      trueLights: [
        { x: 155, y: 500 },
        { x: 235, y: 365 },
        { x: 350, y: 270 },
        { x: 605, y: 270 },
        { x: 735, y: 365 },
        { x: 720, y: 155 },
        { x: 585, y: 105 }
      ],
      falseLights: [
        { x: 110, y: 170 },
        { x: 480, y: 485 },
        { x: 865, y: 470 }
      ],
      // Central enchanted stream with safe stones, island & bridge
      river: {
        streams: [{ x: 435, y: 205, w: 90, h: 395 }],
        safeZones: [
          { type: "bridge", x: 425, y: 235, w: 110, h: 58, label: "Crystal Bridge" },
          { type: "stone", x: 428, y: 495, r: 34 },
          { type: "stone", x: 480, y: 495, r: 38 },
          { type: "stone", x: 532, y: 495, r: 34 }
        ],
        movingLights: [
          { points: [{ x: 425, y: 264 }, { x: 535, y: 264 }], speed: 0.8 },
          { points: [{ x: 428, y: 495 }, { x: 480, y: 495 }, { x: 532, y: 495 }], speed: 0.65 }
        ]
      },
      // Stone ruins around the sanctuary
      walls: [
        { x: 145, y: 135, w: 26, h: 250 },
        { x: 790, y: 135, w: 26, h: 250 },
        { x: 325, y: 135, w: 95, h: 24 },
        { x: 540, y: 135, w: 95, h: 24 }
      ],
      collectibles: [
        { id: 1, name: "Dawn Energy", x: 235, y: 105, r: 16, color: "#ffd86b" },
        { id: 2, name: "Tide Energy", x: 480, y: 495, r: 16, color: "#6ef7ff" },
        { id: 3, name: "Spirit Energy", x: 735, y: 105, r: 16, color: "#df9eff" }
      ],
      lanterns: [
        { id: 1, x: 235, y: 460, lightRadius: 230, lit: false },
        { id: 2, x: 735, y: 460, lightRadius: 230, lit: false },
        { id: 3, x: 480, y: 225, lightRadius: 250, lit: false }
      ],
      runes: [
        { id: 1, order: 1, symbol: "☀", label: "Sun", x: 235, y: 245, r: 20, color: "#ffd86b", active: false },
        { id: 2, order: 2, symbol: "☾", label: "Moon", x: 735, y: 245, r: 20, color: "#79f2ff", active: false },
        { id: 3, order: 3, symbol: "★", label: "Star", x: 480, y: 165, r: 20, color: "#df9eff", active: false }
      ],
      thorns: [
        { x: 315, y: 375, r: 20 }, { x: 645, y: 375, r: 20 }
      ],
      mushrooms: [
        { x: 315, y: 545, r: 19 }, { x: 645, y: 545, r: 19 }
      ],
      branches: [
        { x: 235, y: 315, length: 68, angleBase: 0, swingAmp: 0.95, speed: 1.9 },
        { x: 735, y: 315, length: 68, angleBase: Math.PI, swingAmp: 0.95, speed: 1.9 }
      ],
      shadows: [
        { x1: 310, y1: 195, x2: 405, y2: 195, speed: 1.25, r: 16 },
        { x1: 555, y1: 195, x2: 650, y2: 195, speed: 1.25, r: 16 }
      ],
      trees: [
        { x: 65, y: 80, r: 32 }, { x: 895, y: 80, r: 32 },
        { x: 65, y: 315, r: 30 }, { x: 895, y: 315, r: 30 },
        { x: 895, y: 525, r: 32 }
      ],
      rocks: [
        { x: 315, y: 80, r: 18 }, { x: 645, y: 80, r: 18 }
      ],
      guardian: {
        x: 480,
        y: 345,
        r: 22,
        passive: true,
        orbCount: 2,
        orbRadius: 56,
        orbSpeed: 1.25
      },
      memoryPuzzle: null
    }
  ];

  window.ENCHANTED_LEVELS = LEVELS;
})();
