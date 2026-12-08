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
  ];

  window.ENCHANTED_LEVELS = LEVELS;
})();
