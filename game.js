// G0435: Enchanted Forest - Complete 2D HTML5 Game Engine & Renderer
(function () {
  const CANVAS_W = 960;
  const CANVAS_H = 600;
  const SAVE_KEY = "g0435_enchanted_forest_save_v1";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // Offscreen canvas for darkness mask (Level 7 & 10)
  const darkCanvas = document.createElement("canvas");
  darkCanvas.width = CANVAS_W;
  darkCanvas.height = CANVAS_H;
  const darkCtx = darkCanvas.getContext("2d");

  // UI Elements
  const hud = document.getElementById("hud");
  const hudLevel = document.getElementById("hud-level");
  const hudLevelName = document.getElementById("hud-level-name");
  const hudObjective = document.getElementById("hud-objective");
  const hudScore = document.getElementById("hud-score");
  const hudTimer = document.getElementById("hud-timer");
  const hudHealthWrap = document.getElementById("hud-health-wrap");
  const hudHealthLabel = document.getElementById("hud-health-label");
  const hudHealth = document.getElementById("hud-health");
  const hudCollectWrap = document.getElementById("hud-collect-wrap");
  const hudCollectLabel = document.getElementById("hud-collect-label");
  const hudCollect = document.getElementById("hud-collect");
  const hudProgressFill = document.getElementById("hud-progress-fill");
  const gameToast = document.getElementById("game-toast");
  const curtain = document.getElementById("transition-curtain");

  const screens = {
    menu: document.getElementById("screen-menu"),
    levels: document.getElementById("screen-levels"),
    instructions: document.getElementById("screen-instructions"),
    pause: document.getElementById("screen-pause"),
    win: document.getElementById("screen-win"),
    lose: document.getElementById("screen-lose"),
    victory: document.getElementById("screen-victory")
  };

  // Game State
  let gameState = "menu"; // menu | playing | paused | win | lose | victory | finale
  let currentLevelIdx = 0;
  let levelData = null;
  let lastTime = 0;
  let globalTime = 0;
  let toastTimer = 0;
  let finaleTimer = 0;

  // Player & Runtime Entities
  const keys = {};
  let player = null;
  let runtime = null;

  // Ambient Menu / Forest Particles
  const fireflies = Array.from({ length: 46 }, () => createFirefly());
  const decorFlowers = generateDecorFlowers();

  // Save Data
  let saveData = loadSave();

  function defaultSave() {
    return {
      unlockedLevel: 1,
      bestScores: {},
      stars: {},
      soundEnabled: true
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.max(1, Math.min(10, parsed.unlockedLevel || 1)),
        bestScores: parsed.bestScores || {},
        stars: parsed.stars || {},
        soundEnabled: parsed.soundEnabled !== false
      };
    } catch (_) {
      return defaultSave();
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (_) {}
  }

  function createFirefly() {
    return {
      x: Math.random() * CANVAS_W,
      y: Math.random() * CANVAS_H,
      vx: (Math.random() - 0.5) * 24,
      vy: (Math.random() - 0.5) * 18,
      r: 1.5 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() < 0.65 ? "#80ffd9" : "#ffe07d"
    };
  }

  function generateDecorFlowers() {
    const items = [];
    for (let i = 0; i < 42; i++) {
      items.push({
        x: 35 + ((i * 197) % (CANVAS_W - 70)),
        y: 35 + ((i * 131) % (CANVAS_H - 70)),
        color: i % 3 === 0 ? "#7bf7ff" : i % 3 === 1 ? "#ffd875" : "#d79eff",
        size: 2.5 + (i % 3),
        phase: i * 0.7
      });
    }
    return items;
  }

  // =========================================================================
  // UI / SCREEN MANAGEMENT
  // =========================================================================
  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle("hidden", key !== name);
    });
  }

  function hideAllScreens() {
    Object.values(screens).forEach((el) => el.classList.add("hidden"));
  }

  function withTransition(callback) {
    curtain.classList.add("active");
    setTimeout(() => {
      callback();
      setTimeout(() => curtain.classList.remove("active"), 80);
    }, 220);
  }

  function showToast(msg, isWarn = false, duration = 2.6) {
    gameToast.textContent = msg;
    gameToast.classList.remove("hidden");
    gameToast.classList.toggle("warn", isWarn);
    toastTimer = duration;
  }

  function updateSoundButtons() {
    const on = window.SoundEngine.enabled;
    document.getElementById("btn-menu-sound").textContent = on ? "🔊 Sound: ON" : "🔇 Sound: OFF";
    document.getElementById("btn-hud-sound").textContent = on ? "🔊" : "🔇";
  }

  function updateMenuSummary() {
    const totalBest = Object.values(saveData.bestScores).reduce((a, b) => a + b, 0);
    document.getElementById("menu-progress-summary").textContent =
      `Unlocked: ${saveData.unlockedLevel} / 10 Levels • Total Best: ${totalBest}`;
  }

  function renderLevelGrid() {
    const grid = document.getElementById("levels-grid");
    grid.innerHTML = "";
    window.ENCHANTED_LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= saveData.unlockedLevel;
      const best = saveData.bestScores[lvl.id] || 0;
      const stars = saveData.stars[lvl.id] || 0;
      const completed = stars > 0;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card" + (unlocked ? "" : " locked") + (completed ? " completed" : "");
      card.disabled = !unlocked;

      const starText = "★".repeat(stars) + "☆".repeat(3 - stars);
      card.innerHTML = `
        <div class="level-card-top">
          <span>LEVEL ${lvl.id}</span>
          <span>${unlocked ? (completed ? "✓" : "✦") : "🔒"}</span>
        </div>
        <div class="level-card-title">${lvl.name}</div>
        <div class="level-card-meta">
          <span class="level-card-stars">${unlocked ? starText : "Locked"}</span>
          <span>${best > 0 ? best + " pts" : "--"}</span>
        </div>
      `;

      if (unlocked) {
        card.addEventListener("click", () => {
          window.SoundEngine.init();
          window.SoundEngine.startMusic();
          withTransition(() => startLevel(idx));
        });
      }
      grid.appendChild(card);
    });
  }

  // =========================================================================
  // LEVEL INITIALIZATION
  // =========================================================================
  function startLevel(idx) {
    currentLevelIdx = idx;
    const template = window.ENCHANTED_LEVELS[idx];
    levelData = JSON.parse(JSON.stringify(template)); // Fresh deep clone

    player = {
      x: levelData.start.x,
      y: levelData.start.y,
      r: 14,
      speed: 215,
      dirX: 1,
      dirY: 0,
      walkPhase: 0,
      moving: false,
      invulnTimer: 0,
      lastSafeX: levelData.start.x,
      lastSafeY: levelData.start.y
    };

    runtime = {
      score: 0,
      timeLeft: levelData.timeLimit,
      timeUsed: 0,
      health: levelData.health,
      maxHealth: levelData.health,
      mistakes: 0,
      trueLights: (levelData.trueLights || []).map((l, i) => ({
        ...l,
        id: i,
        lit: false,
        pulseOffset: i * 0.7
      })),
      falseLights: (levelData.falseLights || []).map((l, i) => ({
        ...l,
        id: i,
        cooldown: 0,
        phase: i * 1.3
      })),
      collectibles: (levelData.collectibles || []).map((c) => ({
        ...c,
        collected: false
      })),
      lanterns: (levelData.lanterns || []).map((l) => ({
        ...l,
        lit: false
      })),
      runes: (levelData.runes || []).map((r) => ({
        ...r,
        active: false
      })),
      nextRuneOrder: 1,
      particles: [],
      ripples: [],
      shrineUnlocked: false,
      memoryState: null
    };

    // Initialize Level 9 Memory Puzzle
    if (levelData.memoryPuzzle) {
      runtime.memoryState = {
        phase: "wait", // wait -> demo -> input -> solved
        timer: 0.9,
        demoIdx: 0,
        demoLitOn: false,
        inputIdx: 0,
        activeAltar: -1,
        solvedAltars: new Set()
      };
    }

    // Check if Shrine starts unlocked
    runtime.shrineUnlocked = computeShrineUnlocked();

    gameState = "playing";
    hideAllScreens();
    hud.classList.remove("hidden");
    updateHUD();
    showToast(`Level ${levelData.id}: ${levelData.hint}`, false, 4.2);
  }

  function computeShrineUnlocked() {
    const s = levelData.shrine;
    if (s.requiresCollectibles) {
      const got = runtime.collectibles.filter((c) => c.collected).length;
      if (got < s.requiresCollectibles) return false;
    }
    if (s.requiresRunes) {
      const allRunes = runtime.runes.every((r) => r.active);
      if (!allRunes) return false;
    }
    if (s.requiresMemory && runtime.memoryState) {
      if (runtime.memoryState.phase !== "solved") return false;
    }
    return true;
  }

  function updateHUD() {
    if (!levelData || !runtime) return;
    hudLevel.textContent = `${levelData.id} / 10`;
    hudLevelName.textContent = levelData.name;
    hudObjective.textContent = levelData.objective;
    hudScore.textContent = Math.max(0, Math.round(runtime.score));

    const t = Math.max(0, Math.ceil(runtime.timeLeft));
    const mins = String(Math.floor(t / 60)).padStart(2, "0");
    const secs = String(t % 60).padStart(2, "0");
    hudTimer.textContent = `${mins}:${secs}`;
    hudTimer.style.color = t <= 15 ? "#ff7c8d" : "#f5d16c";

    // Health / Mistakes
    if (runtime.maxHealth > 0) {
      hudHealthWrap.classList.remove("hidden");
      hudHealthLabel.textContent = levelData.isMistakeHealth ? "TRIES" : "HEALTH";
      const full = "♥".repeat(Math.max(0, runtime.health));
      const empty = "♡".repeat(Math.max(0, runtime.maxHealth - runtime.health));
      hudHealth.textContent = full + empty;
    } else {
      hudHealthWrap.classList.add("hidden");
    }

    // Collectibles / Runes / Lanterns counter
    if (runtime.collectibles.length > 0) {
      hudCollectWrap.classList.remove("hidden");
      hudCollectLabel.textContent = "RELICS";
      const got = runtime.collectibles.filter((c) => c.collected).length;
      hudCollect.textContent = `${got} / ${runtime.collectibles.length}`;
    } else if (runtime.runes.length > 0) {
      hudCollectWrap.classList.remove("hidden");
      hudCollectLabel.textContent = "RUNES";
      const got = runtime.runes.filter((r) => r.active).length;
      hudCollect.textContent = `${got} / ${runtime.runes.length}`;
    } else if (runtime.lanterns.length > 0) {
      hudCollectWrap.classList.remove("hidden");
      hudCollectLabel.textContent = "LANTERNS";
      const got = runtime.lanterns.filter((l) => l.lit).length;
      hudCollect.textContent = `${got} / ${runtime.lanterns.length}`;
    } else if (runtime.memoryState) {
      hudCollectWrap.classList.remove("hidden");
      hudCollectLabel.textContent = "ALTARS";
      hudCollect.textContent = `${runtime.memoryState.inputIdx} / ${levelData.memoryPuzzle.sequence.length}`;
    } else {
      hudCollectWrap.classList.add("hidden");
    }

    // Progress bar (true lights attuned + shrine distance)
    const totalLights = Math.max(1, runtime.trueLights.length);
    const litCount = runtime.trueLights.filter((l) => l.lit).length;
    const pct = Math.min(100, Math.round((litCount / totalLights) * 100));
    hudProgressFill.style.width = `${pct}%`;
  }

  // =========================================================================
  // PARTICLES & EFFECTS
  // =========================================================================
  function spawnBurst(x, y, color, count = 16, speed = 95) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = speed * (0.4 + Math.random() * 0.8);
      runtime.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 3,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
        color
      });
    }
  }

  function spawnRipple(x, y, color, maxR = 46) {
    runtime.ripples.push({ x, y, r: 8, maxR, color, alpha: 0.9 });
  }

  // =========================================================================
  // COLLISION HELPERS
  // =========================================================================
  function dist(ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
  }

  function resolveCircleObstacle(px, py, pr, ox, oy, or) {
    const dx = px - ox;
    const dy = py - oy;
    const d = Math.hypot(dx, dy);
    const minDist = pr + or;
    if (d < minDist && d > 0.0001) {
      const push = minDist - d;
      return { x: px + (dx / d) * push, y: py + (dy / d) * push };
    }
    if (d <= 0.0001) {
      return { x: px + minDist, y: py };
    }
    return { x: px, y: py };
  }

  function resolveCircleRect(px, py, pr, rect) {
    const closestX = Math.max(rect.x, Math.min(px, rect.x + rect.w));
})();
