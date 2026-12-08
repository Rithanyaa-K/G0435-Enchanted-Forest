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
  ];

  window.ENCHANTED_LEVELS = LEVELS;
})();
