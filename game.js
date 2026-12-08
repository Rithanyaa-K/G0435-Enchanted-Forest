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
    const closestY = Math.max(rect.y, Math.min(py, rect.y + rect.h));
    const dx = px - closestX;
    const dy = py - closestY;
    const d2 = dx * dx + dy * dy;
    if (d2 < pr * pr) {
      const d = Math.sqrt(d2);
      if (d > 0.0001) {
        const push = pr - d;
        return { x: px + (dx / d) * push, y: py + (dy / d) * push };
      } else {
        // Inside rect center fallback
        return { x: px, y: rect.y - pr };
      }
    }
    return { x: px, y: py };
  }

  function distPointToSegment(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const len2 = vx * vx + vy * vy;
    if (len2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * vx + (py - y1) * vy) / len2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
  }

  function isPointInSafeZone(px, py, river) {
    for (const z of river.safeZones) {
      if (z.type === "bridge") {
        if (px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
          return true;
        }
      } else if (z.type === "stone") {
        if (dist(px, py, z.x, z.y) <= z.r + 5) {
          return true;
        }
      }
    }
    return false;
  }

  function isPointInRiverWater(px, py, river) {
    if (!river) return false;
    let inStream = false;
    for (const st of river.streams) {
      if (px >= st.x && px <= st.x + st.w && py >= st.y && py <= st.y + st.h) {
        inStream = true;
        break;
      }
    }
    if (!inStream) return false;
    return !isPointInSafeZone(px, py, river);
  }

  function damagePlayer(reasonMsg, knockX = 0, knockY = 0) {
    if (player.invulnTimer > 0) return;
    player.invulnTimer = 1.25;
    runtime.mistakes += 1;
    runtime.score = Math.max(0, runtime.score - 45);
    window.SoundEngine.playHit();
    spawnBurst(player.x, player.y, "#ff6b7d", 14, 90);
    spawnRipple(player.x, player.y, "#ff6b7d", 42);

    if (knockX !== 0 || knockY !== 0) {
      player.x = Math.max(24, Math.min(CANVAS_W - 24, player.x + knockX));
      player.y = Math.max(24, Math.min(CANVAS_H - 24, player.y + knockY));
    }

    if (runtime.maxHealth > 0) {
      runtime.health -= 1;
      showToast(reasonMsg, true, 2.2);
      updateHUD();
      if (runtime.health <= 0) {
        triggerGameOver(
          levelData.isMistakeHealth
            ? "Too many wrong altar sequences! The Guardian sealed the grove."
            : "Your spirit light faded from forest hazards."
        );
      }
    } else {
      showToast(reasonMsg, true, 2.2);
    }
  }

  // =========================================================================
  // UPDATE LOOP
  // =========================================================================
  function update(dt) {
    globalTime += dt;

    // Update ambient fireflies always (menu + game)
    for (const f of fireflies) {
      f.x += f.vx * dt + Math.sin(globalTime * 0.9 + f.phase) * 8 * dt;
      f.y += f.vy * dt + Math.cos(globalTime * 0.8 + f.phase) * 8 * dt;
      if (f.x < -10) f.x = CANVAS_W + 10;
      if (f.x > CANVAS_W + 10) f.x = -10;
      if (f.y < -10) f.y = CANVAS_H + 10;
      if (f.y > CANVAS_H + 10) f.y = -10;
    }

    if (gameState === "finale") {
      finaleTimer -= dt;
      if (Math.random() < 0.75) {
        spawnBurst(
          levelData.shrine.x + (Math.random() - 0.5) * 80,
          levelData.shrine.y + (Math.random() - 0.5) * 60,
          Math.random() < 0.5 ? "#ffe27a" : "#78ffd6",
          4,
          120
        );
      }
      updateParticles(dt);
      if (finaleTimer <= 0) {
        showFinalVictoryScreen();
      }
      return;
    }

    if (gameState !== "playing") return;

    // Toast timeout
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) {
        gameToast.classList.add("hidden");
      }
    }

    // Timer countdown
    runtime.timeLeft -= dt;
    runtime.timeUsed += dt;
    if (runtime.timeLeft <= 0) {
      runtime.timeLeft = 0;
      updateHUD();
      triggerGameOver("Time ran out before you awakened the hidden shrine!");
      return;
    }

    if (player.invulnTimer > 0) {
      player.invulnTimer -= dt;
    }

    // Player input movement
    let mx = 0;
    let my = 0;
    if (keys["ArrowUp"] || keys["KeyW"]) my -= 1;
    if (keys["ArrowDown"] || keys["KeyS"]) my += 1;
    if (keys["ArrowLeft"] || keys["KeyA"]) mx -= 1;
    if (keys["ArrowRight"] || keys["KeyD"]) mx += 1;

    player.moving = mx !== 0 || my !== 0;
    if (player.moving) {
      const len = Math.hypot(mx, my);
      mx /= len;
      my /= len;
      player.dirX = mx;
      player.dirY = my;
      player.walkPhase += dt * 11;
      player.x += mx * player.speed * dt;
      player.y += my * player.speed * dt;

      if (Math.random() < 0.35) {
        runtime.particles.push({
          x: player.x - mx * 8 + (Math.random() - 0.5) * 8,
          y: player.y + 8,
          vx: (Math.random() - 0.5) * 14,
          vy: -10 - Math.random() * 14,
          r: 1.8,
          life: 0.4,
          maxLife: 0.4,
          color: "#8bffdc"
        });
      }
    }

    // World bounds
    player.x = Math.max(22, Math.min(CANVAS_W - 22, player.x));
    player.y = Math.max(22, Math.min(CANVAS_H - 22, player.y));

    // Solid obstacle collisions
    for (const t of levelData.trees) {
      const res = resolveCircleObstacle(player.x, player.y, player.r, t.x, t.y, t.r * 0.62);
      player.x = res.x;
      player.y = res.y;
    }
    for (const r of levelData.rocks) {
      const res = resolveCircleObstacle(player.x, player.y, player.r, r.x, r.y, r.r * 0.85);
      player.x = res.x;
      player.y = res.y;
    }
    for (const w of levelData.walls) {
      const res = resolveCircleRect(player.x, player.y, player.r, w);
      player.x = res.x;
      player.y = res.y;
    }
    if (levelData.pillars) {
      for (const p of levelData.pillars) {
        const res = resolveCircleObstacle(player.x, player.y, player.r, p.x, p.y, 16);
        player.x = res.x;
        player.y = res.y;
      }
    }
    if (levelData.guardian && !levelData.guardian.passive) {
      const g = levelData.guardian;
      const res = resolveCircleObstacle(player.x, player.y, player.r, g.x, g.y, g.r);
      player.x = res.x;
      player.y = res.y;
    }

    // River water check (Level 6 & 10)
    if (levelData.river) {
      if (isPointInRiverWater(player.x, player.y, levelData.river)) {
        // Fell into deep water -> splash, hurt, restore to lastSafePos
        spawnBurst(player.x, player.y, "#68e6ff", 18, 110);
        player.x = player.lastSafeX;
        player.y = player.lastSafeY;
        damagePlayer("Fell into the enchanted river! Stay on bridges & lit stones.");
        if (gameState !== "playing") return;
      } else {
        // Record safe ground position slightly inset
        player.lastSafeX = player.x;
        player.lastSafeY = player.y;
      }
    }

    // True Lights interaction
    for (const tl of runtime.trueLights) {
      if (!tl.lit && dist(player.x, player.y, tl.x, tl.y) <= 34) {
        tl.lit = true;
        runtime.score += 60;
        const litCount = runtime.trueLights.filter((x) => x.lit).length;
        window.SoundEngine.playLightStep(litCount);
        spawnBurst(tl.x, tl.y, "#ffe484", 16, 85);
        spawnRipple(tl.x, tl.y, "#74ffd6", 44);
      }
    }

    // False Lights interaction
    for (const fl of runtime.falseLights) {
      if (fl.cooldown > 0) fl.cooldown -= dt;
      if (fl.cooldown <= 0 && dist(player.x, player.y, fl.x, fl.y) <= 30) {
        fl.cooldown = 3.0;
        runtime.mistakes += 1;
        runtime.score = Math.max(0, runtime.score - 25);
        window.SoundEngine.playWrongPath();
        spawnBurst(fl.x, fl.y, "#ff5e7e", 14, 70);
        spawnRipple(fl.x, fl.y, "#ff5e7e", 40);
        showToast("False light! Follow the steady golden-cyan pulse instead.", true, 2.5);
      }
    }

    // Hazards: Thorns
    for (const th of levelData.thorns) {
      if (dist(player.x, player.y, th.x, th.y) <= player.r + th.r * 0.72) {
        const dx = player.x - th.x;
        const dy = player.y - th.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        damagePlayer("Ouch! Pricked by enchanted thorns!", (dx / d) * 26, (dy / d) * 26);
        if (gameState !== "playing") return;
      }
    }

    // Hazards: Poisonous Mushrooms
    for (const m of levelData.mushrooms) {
      const sporeR = m.r * (0.88 + 0.16 * Math.sin(globalTime * 3.2 + m.x));
      if (dist(player.x, player.y, m.x, m.y) <= player.r + sporeR) {
        const dx = player.x - m.x;
        const dy = player.y - m.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        damagePlayer("Toxic mushroom spores drained your health!", (dx / d) * 26, (dy / d) * 26);
        if (gameState !== "playing") return;
      }
    }

    // Hazards: Moving Branches
    for (const b of levelData.branches) {
      const ang = b.angleBase + Math.sin(globalTime * b.speed) * b.swingAmp;
      const tipX = b.x + Math.cos(ang) * b.length;
      const tipY = b.y + Math.sin(ang) * b.length;
      if (distPointToSegment(player.x, player.y, b.x, b.y, tipX, tipY) <= player.r + 7) {
        damagePlayer("Struck by a swaying thorny branch!");
        if (gameState !== "playing") return;
      }
    }

    // Hazards: Moving Shadow Wraiths (Level 7 & 10)
    for (const sh of levelData.shadows) {
      const t = 0.5 + 0.5 * Math.sin(globalTime * sh.speed);
      const sx = sh.x1 + (sh.x2 - sh.x1) * t;
      const sy = sh.y1 + (sh.y2 - sh.y1) * t;
      if (dist(player.x, player.y, sx, sy) <= player.r + sh.r) {
        damagePlayer("Touched by a wandering Shadow Wraith!");
        if (gameState !== "playing") return;
      }
    }

    // Hazards: Guardian Orbiting Wisps (Level 9 & 10)
    if (levelData.guardian) {
      const g = levelData.guardian;
      const solved =
        (runtime.memoryState && runtime.memoryState.phase === "solved") ||
        (g.passive && runtime.shrineUnlocked);
      if (!solved) {
        for (let i = 0; i < g.orbCount; i++) {
          const ang = globalTime * g.orbSpeed + (i * Math.PI * 2) / g.orbCount;
          const ox = g.x + Math.cos(ang) * g.orbRadius;
          const oy = g.y + Math.sin(ang) * g.orbRadius;
          if (dist(player.x, player.y, ox, oy) <= player.r + 11) {
            damagePlayer("Struck by a Guardian Sentinel orb!");
            if (gameState !== "playing") return;
          }
        }
      }
    }

    // Collectibles (Level 5 & 10)
    for (const c of runtime.collectibles) {
      if (!c.collected && dist(player.x, player.y, c.x, c.y) <= player.r + c.r + 6) {
        c.collected = true;
        runtime.score += 180;
        window.SoundEngine.playCollect();
        spawnBurst(c.x, c.y, c.color, 24, 125);
        spawnRipple(c.x, c.y, c.color, 55);
        const got = runtime.collectibles.filter((x) => x.collected).length;
        showToast(`Collected ${c.name}! (${got}/${runtime.collectibles.length})`, false, 2.4);
      }
    }

    // Lanterns (Level 7 & 10)
    for (const l of runtime.lanterns) {
      if (!l.lit && dist(player.x, player.y, l.x, l.y) <= 38) {
        l.lit = true;
        runtime.score += 110;
        window.SoundEngine.playLantern();
        spawnBurst(l.x, l.y, "#ffd97d", 22, 110);
        spawnRipple(l.x, l.y, "#ffd97d", 68);
        showToast("Magical Lantern ignited! The hidden path is revealed.", false, 2.2);
      }
    }

    // Runes Sequence (Level 8 & 10)
    for (const r of runtime.runes) {
      if (!r.active && dist(player.x, player.y, r.x, r.y) <= player.r + r.r + 4) {
        if (r.order === runtime.nextRuneOrder) {
          r.active = true;
          runtime.nextRuneOrder += 1;
          runtime.score += 150;
          window.SoundEngine.playRune(r.order);
          spawnBurst(r.x, r.y, r.color, 22, 110);
          spawnRipple(r.x, r.y, r.color, 56);
          showToast(`Rune ${r.order} (${r.label}) attuned!`, false, 2.0);
        } else if (player.invulnTimer <= 0) {
          player.invulnTimer = 0.95;
          runtime.score = Math.max(0, runtime.score - 20);
          window.SoundEngine.playWrongPath();
          spawnRipple(r.x, r.y, "#ff6b7d", 42);
          showToast(
            `Wrong Rune order! Activate Rune ${runtime.nextRuneOrder} next (☀ → ☾ → ★).`,
            true,
            2.4
          );
        }
      }
    }

    // Level 9 Light-Pattern Memory Puzzle
    if (runtime.memoryState && levelData.memoryPuzzle) {
      updateMemoryPuzzle(dt);
      if (gameState !== "playing") return;
    }

    // Check Shrine Unlock Transition
    if (!runtime.shrineUnlocked && computeShrineUnlocked()) {
      runtime.shrineUnlocked = true;
      window.SoundEngine.playShrineUnlock();
      spawnBurst(levelData.shrine.x, levelData.shrine.y, "#ffe484", 32, 140);
      spawnRipple(levelData.shrine.x, levelData.shrine.y, "#78ffd6", 85);
      showToast("The Shrine seal is broken! Enter the glowing Shrine!", false, 3.5);
    }

    // Shrine Arrival Check
    const sh = levelData.shrine;
    if (dist(player.x, player.y, sh.x, sh.y) <= player.r + sh.radius - 4) {
      if (runtime.shrineUnlocked) {
        completeCurrentLevel();
        return;
      } else if (player.invulnTimer <= 0) {
        player.invulnTimer = 1.0;
        window.SoundEngine.playWrongPath();
        const missing = [];
        if (sh.requiresCollectibles) {
          const got = runtime.collectibles.filter((c) => c.collected).length;
          if (got < sh.requiresCollectibles) missing.push(`${sh.requiresCollectibles - got} Relics`);
        }
        if (sh.requiresRunes && !runtime.runes.every((r) => r.active)) {
          missing.push("Rune Sequence (☀→☾→★)");
        }
        if (sh.requiresMemory && runtime.memoryState.phase !== "solved") {
          missing.push("Guardian Altar Pattern");
        }
        showToast(`Shrine sealed! Still needed: ${missing.join(" & ")}`, true, 2.6);
      }
    }

    updateParticles(dt);
    updateHUD();
  }

  function updateMemoryPuzzle(dt) {
    const ms = runtime.memoryState;
    const mp = levelData.memoryPuzzle;
    if (ms.phase === "solved") return;

    if (ms.phase === "wait") {
      ms.timer -= dt;
      if (ms.timer <= 0) {
        ms.phase = "demo";
        ms.demoIdx = 0;
        ms.demoLitOn = true;
        ms.timer = 0.72;
        const targetAltar = mp.altars[mp.sequence[0]];
        ms.activeAltar = targetAltar.id;
        window.SoundEngine.playRune(1);
        showToast("Watch the Guardian's 4-altar light sequence carefully!", false, 3.0);
      }
      return;
    }

    if (ms.phase === "demo") {
      ms.timer -= dt;
      if (ms.timer <= 0) {
        if (ms.demoLitOn) {
          ms.demoLitOn = false;
          ms.activeAltar = -1;
          ms.timer = 0.28;
        } else {
          ms.demoIdx += 1;
          if (ms.demoIdx >= mp.sequence.length) {
            ms.phase = "input";
            ms.inputIdx = 0;
            ms.activeAltar = -1;
            showToast("Your turn! Step onto the 4 altars in the same order.", false, 3.2);
          } else {
            ms.demoLitOn = true;
            const altId = mp.sequence[ms.demoIdx];
            ms.activeAltar = altId;
            ms.timer = 0.72;
            window.SoundEngine.playRune(ms.demoIdx + 1);
          }
        }
      }
      return;
    }

    if (ms.phase === "input") {
      for (const alt of mp.altars) {
        if (
          !ms.solvedAltars.has(alt.id) &&
          dist(player.x, player.y, alt.x, alt.y) <= player.r + alt.r
        ) {
          const expectedId = mp.sequence[ms.inputIdx];
          if (alt.id === expectedId) {
            ms.solvedAltars.add(alt.id);
            ms.inputIdx += 1;
            runtime.score += 140;
            window.SoundEngine.playRune(ms.inputIdx);
            spawnBurst(alt.x, alt.y, alt.color, 20, 105);
            spawnRipple(alt.x, alt.y, alt.color, 52);

            if (ms.inputIdx >= mp.sequence.length) {
              ms.phase = "solved";
              showToast("Guardian satisfied! The Shrine is now unlocked!", false, 3.0);
            } else {
              showToast(`Correct (${ms.inputIdx}/${mp.sequence.length})!`, false, 1.5);
            }
          } else if (player.invulnTimer <= 0) {
            ms.solvedAltars.clear();
            ms.inputIdx = 0;
            ms.phase = "wait";
            ms.timer = 1.2;
            damagePlayer("Wrong altar! Watch the Guardian replay the sequence.");
          }
          break;
        }
      }
    }
  }

  function updateParticles(dt) {
    for (let i = runtime.particles.length - 1; i >= 0; i--) {
      const p = runtime.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) runtime.particles.splice(i, 1);
    }
    for (let i = runtime.ripples.length - 1; i >= 0; i--) {
      const rp = runtime.ripples[i];
      rp.r += 75 * dt;
      rp.alpha = Math.max(0, 1 - rp.r / rp.maxR);
      if (rp.r >= rp.maxR) runtime.ripples.splice(i, 1);
    }
  }

  // =========================================================================
  // WIN / LOSE / PROGRESSION
  // =========================================================================
  function completeCurrentLevel() {
    const timeBonus = Math.round(runtime.timeLeft * 6);
    const completionBonus = 250 + levelData.id * 50;
    const accuracyBonus = runtime.mistakes === 0 ? 150 : 0;
    const finalScore = Math.max(100, Math.round(runtime.score + timeBonus + completionBonus + accuracyBonus));
    runtime.score = finalScore;

    const timeRatio = runtime.timeLeft / levelData.timeLimit;
    let stars = 1;
    if (timeRatio >= 0.45 && runtime.mistakes <= 1) stars = 3;
    else if (timeRatio >= 0.2) stars = 2;

    const prevBest = saveData.bestScores[levelData.id] || 0;
    saveData.bestScores[levelData.id] = Math.max(prevBest, finalScore);
    saveData.stars[levelData.id] = Math.max(saveData.stars[levelData.id] || 0, stars);
    if (levelData.id >= saveData.unlockedLevel && levelData.id < 10) {
      saveData.unlockedLevel = levelData.id + 1;
    }
    persistSave();

    if (levelData.id === 10) {
      // Grand Level 10 Victory Animation!
      gameState = "finale";
      finaleTimer = 2.6;
      hud.classList.add("hidden");
      gameToast.classList.add("hidden");
      window.SoundEngine.playVictory();
      spawnBurst(levelData.shrine.x, levelData.shrine.y, "#ffe27a", 50, 175);
      spawnRipple(levelData.shrine.x, levelData.shrine.y, "#78ffd6", 260);
      return;
    }

    gameState = "win";
    window.SoundEngine.playLevelComplete();
    hud.classList.add("hidden");
    gameToast.classList.add("hidden");

    document.getElementById("win-title").textContent = `Level ${levelData.id}: ${levelData.name}`;
    document.getElementById("win-stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    document.getElementById("win-score").textContent = finalScore;
    document.getElementById("win-time").textContent = formatTime(runtime.timeUsed);
    document.getElementById("win-collected").textContent =
      runtime.collectibles.length > 0
        ? `${runtime.collectibles.filter((c) => c.collected).length} / ${runtime.collectibles.length}`
        : `${runtime.trueLights.filter((l) => l.lit).length} / ${runtime.trueLights.length} Lights`;
    document.getElementById("win-best").textContent = saveData.bestScores[levelData.id];

    showScreen("win");
  }

  function showFinalVictoryScreen() {
    gameState = "victory";
    const totalScore = Object.values(saveData.bestScores).reduce((a, b) => a + b, 0);
    const totalStars = Object.values(saveData.stars).reduce((a, b) => a + b, 0);
    document.getElementById("vic-score").textContent = runtime.score;
    document.getElementById("vic-total").textContent = totalScore;
    document.getElementById("vic-stars").textContent = `${totalStars} / 30`;
    document.getElementById("vic-time").textContent = formatTime(runtime.timeUsed);
    showScreen("victory");
  }

  function triggerGameOver(reason) {
    gameState = "lose";
    window.SoundEngine.playGameOver();
    hud.classList.add("hidden");
    gameToast.classList.add("hidden");
    document.getElementById("lose-reason").textContent = reason;
    showScreen("lose");
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.round(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  // =========================================================================
  // CANVAS RENDERING
  // =========================================================================
  function render() {
    if (gameState === "menu" || gameState === "levels" || gameState === "instructions") {
      renderMenuBackdrop();
      return;
    }
    if (!levelData || !runtime) return;

    renderLevelScene();
  }

  function renderMenuBackdrop() {
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    grad.addColorStop(0, "#0b291e");
    grad.addColorStop(0.6, "#061812");
    grad.addColorStop(1, "#030b08");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Soft glowing horizon mist
    const mist = ctx.createRadialGradient(480, 260, 40, 480, 280, 440);
    mist.addColorStop(0, "rgba(105, 247, 200, 0.14)");
    mist.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Distant silhouette shrine
    drawShrine(480, 200, 28, true, false);

    // Decorative surrounding trees
    const menuTrees = [
      { x: 90, y: 120, r: 42 }, { x: 165, y: 260, r: 38 }, { x: 85, y: 470, r: 45 },
      { x: 245, y: 495, r: 36 }, { x: 870, y: 120, r: 42 }, { x: 795, y: 265, r: 38 },
      { x: 875, y: 475, r: 46 }, { x: 715, y: 500, r: 36 }
    ];
    for (const t of menuTrees) drawTree(t.x, t.y, t.r);

    // Fireflies
    drawFireflies();
  }

  function renderLevelScene() {
    const th = levelData.theme;
    // 1. Lush forest floor gradient
    const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    bg.addColorStop(0, th.bgTop);
    bg.addColorStop(1, th.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle mossy grass patches
    ctx.fillStyle = th.fogColor;
    for (let i = 0; i < 8; i++) {
      const gx = 90 + ((i * 223) % 800);
      const gy = 80 + ((i * 157) % 440);
      ctx.beginPath();
      ctx.ellipse(gx, gy, 110, 62, (i * 0.4) % Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Winding stone/moss path along pathWaypoints
    if (levelData.pathWaypoints && levelData.pathWaypoints.length > 1) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = th.pathColor;
      ctx.lineWidth = 44;
      ctx.beginPath();
      levelData.pathWaypoints.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      // Inner stepping dust line
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 18;
      ctx.setLineDash([10, 14]);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Glowing flowers
    for (const fl of decorFlowers) {
      if (isPointInRiverWater(fl.x, fl.y, levelData.river)) continue;
      const glow = 0.45 + 0.35 * Math.sin(globalTime * 2.2 + fl.phase);
      ctx.fillStyle = fl.color;
      ctx.globalAlpha = glow;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, fl.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 4. Enchanted River (Level 6 & 10)
    if (levelData.river) {
      drawRiver(levelData.river);
    }

    // 5. Ancient Stone Walls (Level 8 & 10)
    for (const w of levelData.walls) {
      drawStoneWall(w);
    }

    // 6. Ancient Pillars (Level 5)
    if (levelData.pillars) {
      for (const p of levelData.pillars) {
        drawPillar(p);
      }
    }

    // 7. Rocks
    for (const r of levelData.rocks) {
      drawRock(r.x, r.y, r.r);
    }

    // 8. Hazards: Thorns, Poison Mushrooms, Moving Branches
    for (const thn of levelData.thorns) drawThorns(thn.x, thn.y, thn.r);
    for (const m of levelData.mushrooms) drawMushroom(m.x, m.y, m.r);
    for (const b of levelData.branches) drawMovingBranch(b);

    // 9. Illuminated path ribbon between lit true lights
    drawLitPathRibbon();

    // 10. True & False Magical Lights
    for (const fl of runtime.falseLights) drawFalseLight(fl);
    for (const tl of runtime.trueLights) drawTrueLight(tl);

    // 11. Lanterns (Level 7 & 10)
    for (const l of runtime.lanterns) drawLantern(l);

    // 12. Runes (Level 8 & 10)
    for (const r of runtime.runes) drawRune(r);

    // 13. Memory Puzzle Altars & Guardian Beam (Level 9)
    if (levelData.memoryPuzzle) {
      drawMemoryAltars();
    }
    if (levelData.guardian) {
      drawGuardian(levelData.guardian);
    }

    // 14. Collectibles (Level 5 & 10)
    for (const c of runtime.collectibles) {
      if (!c.collected) drawCollectible(c);
    }

    // 15. Hidden Shrine
    drawShrine(
      levelData.shrine.x,
      levelData.shrine.y,
      levelData.shrine.radius,
      runtime.shrineUnlocked,
      levelData.shrine.isUltimate
    );

    // 16. Shadow Wraiths (Level 7 & 10)
    for (const sh of levelData.shadows) {
      const t = 0.5 + 0.5 * Math.sin(globalTime * sh.speed);
      const sx = sh.x1 + (sh.x2 - sh.x1) * t;
      const sy = sh.y1 + (sh.y2 - sh.y1) * t;
      drawShadowWraith(sx, sy, sh.r);
    }

    // 17. Player Sprite
    drawPlayer();

    // 18. Trees (drawn after player slightly for lush canopy depth)
    for (const t of levelData.trees) {
      drawTree(t.x, t.y, t.r);
    }

    // 19. Ripples & Burst Particles
    drawEffects();

    // 20. Darkness Mask (Level 7 & 10)
    if (levelData.darkness) {
      drawDarknessMask();
    }

    // 21. Ambient Fireflies (always visible on top for magical glow)
    drawFireflies();

    // 22. Grand Level 10 Victory Beam
    if (gameState === "finale") {
      drawFinaleAurora();
    }
  }

  // =========================================================================
  // ENTITY ART RENDERERS (NO PLAIN PLACEHOLDERS)
  // =========================================================================
  function drawTree(x, y, r) {
    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
    ctx.beginPath();
    ctx.ellipse(x + 4, y + r * 0.45, r * 0.85, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = "#3a2719";
    ctx.beginPath();
    ctx.roundRect(x - r * 0.2, y - r * 0.1, r * 0.4, r * 0.65, 5);
    ctx.fill();

    // Layered sway canopy
    const sway = Math.sin(globalTime * 1.4 + x * 0.05) * 2.2;
    const layers = [
      { dx: -r * 0.28 + sway * 0.5, dy: -r * 0.15, rad: r * 0.72, col: "#124231" },
      { dx: r * 0.28 + sway * 0.5, dy: -r * 0.12, rad: r * 0.68, col: "#17523c" },
      { dx: sway, dy: -r * 0.38, rad: r * 0.78, col: "#1e664a" },
      { dx: sway * 1.2, dy: -r * 0.5, rad: r * 0.46, col: "#2a8460" }
    ];
    for (const l of layers) {
      ctx.fillStyle = l.col;
      ctx.beginPath();
      ctx.arc(x + l.dx, y + l.dy, l.rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawRock(x, y, r) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.beginPath();
    ctx.ellipse(x + 3, y + r * 0.38, r * 0.95, r * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 3, x, y, r);
    grad.addColorStop(0, "#708580");
    grad.addColorStop(1, "#364542");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.82, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Moss highlight
    ctx.fillStyle = "rgba(74, 168, 114, 0.55)";
    ctx.beginPath();
    ctx.ellipse(x - r * 0.22, y - r * 0.28, r * 0.48, r * 0.26, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStoneWall(w) {
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(w.x + 4, w.y + 5, w.w, w.h);

    const grad = ctx.createLinearGradient(w.x, w.y, w.x + w.w, w.y + w.h);
    grad.addColorStop(0, "#4c5c63");
    grad.addColorStop(1, "#2a353b");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(w.x, w.y, w.w, w.h, 6);
    ctx.fill();

    ctx.strokeStyle = "rgba(130, 235, 200, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Carved stone brick lines
    ctx.strokeStyle = "rgba(15, 22, 26, 0.45)";
    ctx.lineWidth = 1;
    if (w.w > w.h) {
      for (let bx = w.x + 28; bx < w.x + w.w - 8; bx += 32) {
        ctx.beginPath();
        ctx.moveTo(bx, w.y + 3);
        ctx.lineTo(bx, w.y + w.h - 3);
        ctx.stroke();
      }
    } else {
      for (let by = w.y + 28; by < w.y + w.h - 8; by += 32) {
        ctx.beginPath();
        ctx.moveTo(w.x + 3, by);
        ctx.lineTo(w.x + w.w - 3, by);
        ctx.stroke();
      }
    }
  }

  function drawPillar(p) {
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 12, 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#485963";
    ctx.beginPath();
    ctx.roundRect(p.x - 13, p.y - 22, 26, 36, 5);
    ctx.fill();
    ctx.strokeStyle = "#7cf5ff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#8cf8ff";
    ctx.font = "bold 16px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.symbol, p.x, p.y - 4);
  }

  function drawRiver(river) {
    for (const st of river.streams) {
      const wg = ctx.createLinearGradient(st.x, 0, st.x + st.w, 0);
      wg.addColorStop(0, "#0b3b4c");
      wg.addColorStop(0.5, "#156d82");
      wg.addColorStop(1, "#0b3b4c");
      ctx.fillStyle = wg;
      ctx.fillRect(st.x, st.y, st.w, st.h);

      // Animated water current lines
      ctx.strokeStyle = "rgba(130, 245, 255, 0.32)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const lx = st.x + 16 + ((i * 21) % (st.w - 28));
        const offset = (globalTime * 55 + i * 95) % (st.h + 60) - 30;
        ctx.beginPath();
        ctx.moveTo(lx, offset);
        ctx.quadraticCurveTo(lx + 6, offset + 18, lx, offset + 36);
        ctx.stroke();
      }

      // Riverbanks
      ctx.fillStyle = "rgba(175, 245, 220, 0.25)";
      ctx.fillRect(st.x, st.y, 4, st.h);
      ctx.fillRect(st.x + st.w - 4, st.y, 4, st.h);
    }

    // Safe Bridges & Stepping Stones
    for (const z of river.safeZones) {
      if (z.type === "bridge") {
        ctx.fillStyle = "#5c3c24";
        ctx.beginPath();
        ctx.roundRect(z.x, z.y, z.w, z.h, 6);
        ctx.fill();
        ctx.strokeStyle = "#9d7048";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Wooden planks
        ctx.strokeStyle = "#3a2414";
        for (let px = z.x + 14; px < z.x + z.w - 6; px += 16) {
          ctx.beginPath();
          ctx.moveTo(px, z.y + 3);
          ctx.lineTo(px, z.y + z.h - 3);
          ctx.stroke();
        }
      } else if (z.type === "stone") {
        const glow = 0.65 + 0.35 * Math.sin(globalTime * 2.5 + z.x);
        ctx.fillStyle = "rgba(110, 247, 255, 0.2)";
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r + 4, 0, Math.PI * 2);
        ctx.fill();

        const sg = ctx.createRadialGradient(z.x - 6, z.y - 6, 4, z.x, z.y, z.r);
        sg.addColorStop(0, "#9ab3b5");
        sg.addColorStop(1, "#4e6366");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(125, 250, 255, ${glow})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Moving guide lights over the river
    if (river.movingLights) {
      for (const ml of river.movingLights) {
        const pts = ml.points;
        const segCount = pts.length - 1;
        const cycle = (globalTime * ml.speed) % 2;
        const progress = cycle <= 1 ? cycle : 2 - cycle;
        const scaled = progress * segCount;
        const idx = Math.min(segCount - 1, Math.floor(scaled));
        const frac = scaled - idx;
        const lx = pts[idx].x + (pts[idx + 1].x - pts[idx].x) * frac;
        const ly = pts[idx].y + (pts[idx + 1].y - pts[idx].y) * frac;

        const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 22);
        g.addColorStop(0, "rgba(255, 244, 168, 0.95)");
        g.addColorStop(0.5, "rgba(110, 247, 255, 0.45)");
        g.addColorStop(1, "rgba(110, 247, 255, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, 22, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawThorns(x, y, r) {
    ctx.fillStyle = "#1c2d17";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Briars & red thorn tips
    ctx.strokeStyle = "#4d6b38";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 + 0.2;
      const tx = x + Math.cos(ang) * r;
      const ty = y + Math.sin(ang) * r;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.fillStyle = "#ff5b77";
      ctx.beginPath();
      ctx.arc(tx, ty, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMushroom(x, y, r) {
    const pulse = 0.88 + 0.16 * Math.sin(globalTime * 3.2 + x);
    // Toxic spore aura
    const aura = ctx.createRadialGradient(x, y, 4, x, y, r * 1.45 * pulse);
    aura.addColorStop(0, "rgba(175, 92, 255, 0.38)");
    aura.addColorStop(1, "rgba(175, 92, 255, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.45 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Stem
    ctx.fillStyle = "#d9d0e8";
    ctx.fillRect(x - 4, y, 8, 12);

    // Cap
    ctx.fillStyle = "#a24cff";
    ctx.beginPath();
    ctx.arc(x, y + 1, r * 0.72, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Glowing spots
    ctx.fillStyle = "#a9ff7d";
    ctx.beginPath();
    ctx.arc(x - 5, y - 4, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 4, y - 6, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMovingBranch(b) {
    const ang = b.angleBase + Math.sin(globalTime * b.speed) * b.swingAmp;
    const tipX = b.x + Math.cos(ang) * b.length;
    const tipY = b.y + Math.sin(ang) * b.length;

    // Pivot stump
    ctx.fillStyle = "#3f2a19";
    ctx.beginPath();
    ctx.arc(b.x, b.y, 10, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping branch
    ctx.strokeStyle = "#5c3b21";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Glowing crimson warning thorns along branch
    ctx.fillStyle = "#ff687c";
    for (let f = 0.35; f <= 1; f += 0.3) {
      ctx.beginPath();
      ctx.arc(b.x + (tipX - b.x) * f, b.y + (tipY - b.y) * f, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLitPathRibbon() {
    const lit = runtime.trueLights.filter((l) => l.lit);
    if (lit.length < 2) return;
    ctx.save();
    ctx.strokeStyle = "rgba(128, 255, 217, 0.35)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    lit.forEach((l, i) => {
      if (i === 0) ctx.moveTo(l.x, l.y);
      else ctx.lineTo(l.x, l.y);
    });
    ctx.stroke();
    ctx.restore();
  }

  function drawTrueLight(tl) {
    // Calm, steady double-pulse golden-cyan light
    const pulse = 0.78 + 0.22 * Math.sin(globalTime * 2.6 + tl.pulseOffset);
    const radius = tl.lit ? 34 : 28 * pulse;

    const grad = ctx.createRadialGradient(tl.x, tl.y, 2, tl.x, tl.y, radius);
    if (tl.lit) {
      grad.addColorStop(0, "rgba(255, 246, 175, 0.98)");
      grad.addColorStop(0.45, "rgba(115, 255, 210, 0.58)");
      grad.addColorStop(1, "rgba(115, 255, 210, 0)");
    } else {
      grad.addColorStop(0, "rgba(255, 232, 130, 0.95)");
      grad.addColorStop(0.5, "rgba(102, 242, 255, 0.48)");
      grad.addColorStop(1, "rgba(102, 242, 255, 0)");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(tl.x, tl.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Steady core orb
    ctx.fillStyle = "#fff8cf";
    ctx.beginPath();
    ctx.arc(tl.x, tl.y, tl.lit ? 6 : 5, 0, Math.PI * 2);
    ctx.fill();

    // 2 calm orbiting fireflies (recognizable true-light signature!)
    for (let i = 0; i < 2; i++) {
      const a = globalTime * 2.2 + i * Math.PI + tl.pulseOffset;
      const fx = tl.x + Math.cos(a) * 14;
      const fy = tl.y + Math.sin(a) * 14;
      ctx.fillStyle = "#88ffe0";
      ctx.beginPath();
      ctx.arc(fx, fy, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFalseLight(fl) {
    // Erratic flickering crimson-violet illusion
    const flicker = 0.45 + 0.55 * Math.abs(Math.sin(globalTime * 11 + fl.phase) * Math.cos(globalTime * 6.5));
    const jitterX = Math.sin(globalTime * 19 + fl.phase) * 2.5;
    const jitterY = Math.cos(globalTime * 17 + fl.phase) * 2.5;
    const dim = fl.cooldown > 0 ? 0.3 : 1;
    const radius = 25 * flicker * dim;

    const grad = ctx.createRadialGradient(
      fl.x + jitterX,
      fl.y + jitterY,
      1,
      fl.x + jitterX,
      fl.y + jitterY,
      Math.max(4, radius)
    );
    grad.addColorStop(0, `rgba(255, 130, 175, ${0.9 * dim})`);
    grad.addColorStop(0.5, `rgba(195, 70, 220, ${0.42 * dim})`);
    grad.addColorStop(1, "rgba(195, 70, 220, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(fl.x + jitterX, fl.y + jitterY, Math.max(4, radius), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 165, 195, ${flicker * dim})`;
    ctx.beginPath();
    ctx.arc(fl.x + jitterX, fl.y + jitterY, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCollectible(c) {
    const bob = Math.sin(globalTime * 3.2 + c.id) * 4;
    const cy = c.y + bob;

    const g = ctx.createRadialGradient(c.x, cy, 3, c.x, cy, 28);
    g.addColorStop(0, c.color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, cy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Diamond crystal
    ctx.save();
    ctx.translate(c.x, cy);
    ctx.rotate(Math.sin(globalTime * 2 + c.id) * 0.25);
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(10, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawLantern(l) {
    // Post
    ctx.fillStyle = "#4b3828";
    ctx.fillRect(l.x - 4, l.y - 4, 8, 18);

    if (l.lit) {
      const g = ctx.createRadialGradient(l.x, l.y - 8, 3, l.x, l.y - 8, 44);
      g.addColorStop(0, "rgba(255, 236, 145, 0.95)");
      g.addColorStop(1, "rgba(255, 200, 90, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, l.y - 8, 44, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lantern housing
    ctx.fillStyle = l.lit ? "#ffe788" : "#5e7482";
    ctx.beginPath();
    ctx.roundRect(l.x - 9, l.y - 18, 18, 18, 4);
    ctx.fill();
    ctx.strokeStyle = l.lit ? "#fff7d0" : "#9cb8c9";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawRune(r) {
    const pulse = r.active ? 1.12 : 0.9 + 0.1 * Math.sin(globalTime * 3 + r.order);
    const g = ctx.createRadialGradient(r.x, r.y, 4, r.x, r.y, r.r * 1.65 * pulse);
    g.addColorStop(0, r.active ? r.color : "rgba(180, 210, 230, 0.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r * 1.65 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = r.active ? "rgba(25, 65, 58, 0.95)" : "rgba(28, 38, 48, 0.9)";
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = r.active ? "#ffffff" : r.color;
    ctx.lineWidth = r.active ? 3 : 2;
    ctx.stroke();

    ctx.fillStyle = r.active ? "#ffffff" : r.color;
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(r.symbol, r.x, r.y);

    // Order number badge
    ctx.fillStyle = "#e8f8f5";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText(String(r.order), r.x, r.y + r.r + 10);
  }

  function drawMemoryAltars() {
    const mp = levelData.memoryPuzzle;
    const ms = runtime.memoryState;
    for (const alt of mp.altars) {
      const isLit = ms.activeAltar === alt.id || ms.solvedAltars.has(alt.id) || ms.phase === "solved";
      const rad = isLit ? alt.r * 1.9 : alt.r * 1.25;
      const g = ctx.createRadialGradient(alt.x, alt.y, 4, alt.x, alt.y, rad);
      g.addColorStop(0, isLit ? alt.color : "rgba(150, 170, 200, 0.25)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(alt.x, alt.y, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isLit ? alt.color : "#232a3d";
      ctx.beginPath();
      ctx.arc(alt.x, alt.y, alt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isLit ? "#ffffff" : alt.color;
      ctx.lineWidth = isLit ? 3 : 2;
      ctx.stroke();

      ctx.fillStyle = isLit ? "#0b1218" : alt.color;
      ctx.font = "bold 18px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(alt.symbol, alt.x, alt.y);

      // Guardian beam during demo
      if (ms.phase === "demo" && ms.activeAltar === alt.id && levelData.guardian) {
        ctx.save();
        ctx.strokeStyle = alt.color;
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(levelData.guardian.x, levelData.guardian.y);
        ctx.lineTo(alt.x, alt.y);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawGuardian(g) {
    const solved =
      (runtime.memoryState && runtime.memoryState.phase === "solved") ||
      (g.passive && runtime.shrineUnlocked);
    const pulse = 1 + 0.08 * Math.sin(globalTime * 2.8);

    // Aura
    const aura = ctx.createRadialGradient(g.x, g.y, 6, g.x, g.y, g.r * 2.2 * pulse);
    aura.addColorStop(0, solved ? "rgba(120, 255, 205, 0.5)" : "rgba(195, 130, 255, 0.45)");
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.r * 2.2 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Guardian Spirit Stone / Stag Core
    ctx.fillStyle = solved ? "#2b6e57" : "#3a2559";
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = solved ? "#8bffdc" : "#df9eff";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Glowing eyes
    ctx.fillStyle = solved ? "#a8ffe4" : "#ffd86b";
    ctx.beginPath();
    ctx.arc(g.x - 8, g.y - 4, 3.5, 0, Math.PI * 2);
    ctx.arc(g.x + 8, g.y - 4, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting sentinel wisps (while active)
    if (!solved) {
      for (let i = 0; i < g.orbCount; i++) {
        const ang = globalTime * g.orbSpeed + (i * Math.PI * 2) / g.orbCount;
        const ox = g.x + Math.cos(ang) * g.orbRadius;
        const oy = g.y + Math.sin(ang) * g.orbRadius;

        const og = ctx.createRadialGradient(ox, oy, 2, ox, oy, 16);
        og.addColorStop(0, "#ffd2ff");
        og.addColorStop(0.5, "rgba(255, 95, 155, 0.6)");
        og.addColorStop(1, "rgba(255, 95, 155, 0)");
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(ox, oy, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff0f8";
        ctx.beginPath();
        ctx.arc(ox, oy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawShadowWraith(x, y, r) {
    const g = ctx.createRadialGradient(x, y, 3, x, y, r * 1.7);
    g.addColorStop(0, "rgba(20, 10, 35, 0.98)");
    g.addColorStop(0.6, "rgba(135, 65, 225, 0.55)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#160a26";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.78, 0, Math.PI * 2);
    ctx.fill();

    // Piercing crimson eyes
    ctx.fillStyle = "#ff5e8a";
    ctx.beginPath();
    ctx.arc(x - 5, y - 2, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 5, y - 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawShrine(x, y, r, unlocked, isUltimate) {
    const pulse = 1 + 0.1 * Math.sin(globalTime * 3);

    // Radiant aura
    const auraRad = unlocked ? r * 2.5 * pulse : r * 1.6;
    const aura = ctx.createRadialGradient(x, y, 5, x, y, auraRad);
    if (unlocked) {
      aura.addColorStop(0, isUltimate ? "rgba(255, 232, 128, 0.9)" : "rgba(128, 255, 217, 0.8)");
      aura.addColorStop(0.5, "rgba(110, 247, 255, 0.35)");
      aura.addColorStop(1, "rgba(110, 247, 255, 0)");
    } else {
      aura.addColorStop(0, "rgba(255, 110, 140, 0.35)");
      aura.addColorStop(1, "rgba(255, 110, 140, 0)");
    }
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, auraRad, 0, Math.PI * 2);
    ctx.fill();

    // Stone pedestal steps
    ctx.fillStyle = "#4d6166";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = unlocked ? "#ffe484" : "#92a8ad";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Rotating rune ring
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(globalTime * (unlocked ? 1.1 : 0.35));
    ctx.strokeStyle = unlocked ? "#7dffdb" : "#ff859e";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Glowing Shrine Crystal Core
    ctx.fillStyle = unlocked ? "#fff4b8" : "#ff7e9c";
    ctx.beginPath();
    ctx.moveTo(x, y - 14);
    ctx.lineTo(x + 10, y);
    ctx.lineTo(x, y + 14);
    ctx.lineTo(x - 10, y);
    ctx.closePath();
    ctx.fill();

    if (!unlocked) {
      // Seal barrier ring
      ctx.strokeStyle = "rgba(255, 115, 145, 0.85)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, r + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawPlayer() {
    if (player.invulnTimer > 0 && Math.floor(globalTime * 16) % 2 === 0) {
      return; // Invulnerability blink
    }
    const bob = player.moving ? Math.sin(player.walkPhase) * 2.2 : Math.sin(globalTime * 2.5) * 1;
    const px = player.x;
    const py = player.y + bob;

    // Soft player lantern aura
    const aura = ctx.createRadialGradient(px, py, 4, px, py, 34);
    aura.addColorStop(0, "rgba(140, 255, 220, 0.35)");
    aura.addColorStop(1, "rgba(140, 255, 220, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(px, py, 34, 0, Math.PI * 2);
    ctx.fill();

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 13, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Forest cloak body
    ctx.fillStyle = "#268a68";
    ctx.beginPath();
    ctx.moveTo(px, py - 14);
    ctx.lineTo(px + 12, py + 11);
    ctx.lineTo(px - 12, py + 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8bffdc";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Hood & face
    ctx.fillStyle = "#1c6b50";
    ctx.beginPath();
    ctx.arc(px, py - 7, 9, 0, Math.PI * 2);
    ctx.fill();

    // Facing eyes
    ctx.fillStyle = "#fff6cf";
    ctx.beginPath();
    ctx.arc(px + player.dirX * 4 - 2, py - 7 + player.dirY * 2, 1.8, 0, Math.PI * 2);
    ctx.arc(px + player.dirX * 4 + 2, py - 7 + player.dirY * 2, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Staff Tip held in front direction
    const sx = px + player.dirX * 13;
    const sy = py + player.dirY * 10;
    ctx.fillStyle = "#ffe588";
    ctx.beginPath();
    ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDarknessMask() {
    darkCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    darkCtx.fillStyle = "rgba(4, 6, 15, 0.93)";
    darkCtx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    darkCtx.globalCompositeOperation = "destination-out";

    // Player vision cone
    const vr = levelData.visionRadius || 120;
    const pg = darkCtx.createRadialGradient(player.x, player.y, vr * 0.25, player.x, player.y, vr);
    pg.addColorStop(0, "rgba(0,0,0,1)");
    pg.addColorStop(1, "rgba(0,0,0,0)");
    darkCtx.fillStyle = pg;
    darkCtx.beginPath();
    darkCtx.arc(player.x, player.y, vr, 0, Math.PI * 2);
    darkCtx.fill();

    // Lit Lanterns & faint unlit lantern glimmers
    for (const l of runtime.lanterns) {
      const r = l.lit ? l.lightRadius : 46;
      const lg = darkCtx.createRadialGradient(l.x, l.y, r * 0.18, l.x, l.y, r);
      lg.addColorStop(0, l.lit ? "rgba(0,0,0,1)" : "rgba(0,0,0,0.45)");
      lg.addColorStop(1, "rgba(0,0,0,0)");
      darkCtx.fillStyle = lg;
      darkCtx.beginPath();
      darkCtx.arc(l.x, l.y, r, 0, Math.PI * 2);
      darkCtx.fill();
    }

    // Lit True Lights softly glow through darkness
    for (const tl of runtime.trueLights) {
      if (!tl.lit) continue;
      const tg = darkCtx.createRadialGradient(tl.x, tl.y, 12, tl.x, tl.y, 75);
      tg.addColorStop(0, "rgba(0,0,0,0.75)");
      tg.addColorStop(1, "rgba(0,0,0,0)");
      darkCtx.fillStyle = tg;
      darkCtx.beginPath();
      darkCtx.arc(tl.x, tl.y, 75, 0, Math.PI * 2);
      darkCtx.fill();
    }

    darkCtx.globalCompositeOperation = "source-over";
    ctx.drawImage(darkCanvas, 0, 0);
  }

  function drawEffects() {
    for (const rp of runtime.ripples) {
      ctx.save();
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = rp.alpha;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of runtime.particles) {
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawFireflies() {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const f of fireflies) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(globalTime * 3 + f.phase));
      ctx.fillStyle = f.hue;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFinaleAurora() {
    const sh = levelData.shrine;
    const progress = 1 - finaleTimer / 2.6;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const beamW = 30 + progress * 150;
    const grad = ctx.createLinearGradient(sh.x - beamW, 0, sh.x + beamW, 0);
    grad.addColorStop(0, "rgba(110, 247, 216, 0)");
    grad.addColorStop(0.5, "rgba(255, 232, 130, 0.72)");
    grad.addColorStop(1, "rgba(110, 247, 216, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(sh.x - beamW, 0, beamW * 2, CANVAS_H);
    ctx.restore();
  }

  // =========================================================================
  // EVENT LISTENERS & LOOP
  // =========================================================================
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === "KeyM") {
      window.SoundEngine.toggle();
      saveData.soundEnabled = window.SoundEngine.enabled;
      persistSave();
      updateSoundButtons();
    }

    if (e.code === "KeyR" && (gameState === "playing" || gameState === "paused")) {
      withTransition(() => startLevel(currentLevelIdx));
    }

    if (e.code === "Escape" || e.code === "KeyP") {
      if (gameState === "playing") {
        pauseGame();
      } else if (gameState === "paused") {
        resumeGame();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  function pauseGame() {
    if (gameState !== "playing") return;
    gameState = "paused";
    document.getElementById("pause-level-info").textContent =
      `Level ${levelData.id} – ${levelData.name}`;
    showScreen("pause");
  }

  function resumeGame() {
    if (gameState !== "paused") return;
    gameState = "playing";
    hideAllScreens();
  }

  function goToMenu() {
    gameState = "menu";
    hud.classList.add("hidden");
    gameToast.classList.add("hidden");
    updateMenuSummary();
    showScreen("menu");
  }

  // Button Bindings
  document.getElementById("btn-play").addEventListener("click", () => {
    window.SoundEngine.init();
    window.SoundEngine.startMusic();
    const targetIdx = Math.min(9, Math.max(0, saveData.unlockedLevel - 1));
    withTransition(() => startLevel(targetIdx));
  });

  document.getElementById("btn-level-select").addEventListener("click", () => {
    window.SoundEngine.init();
    window.SoundEngine.startMusic();
    renderLevelGrid();
    gameState = "levels";
    showScreen("levels");
  });

  document.getElementById("btn-instructions").addEventListener("click", () => {
    window.SoundEngine.init();
    gameState = "instructions";
    showScreen("instructions");
  });

  document.getElementById("btn-levels-back").addEventListener("click", goToMenu);
  document.getElementById("btn-instructions-back").addEventListener("click", goToMenu);

  const toggleAudioHandler = () => {
    window.SoundEngine.toggle();
    saveData.soundEnabled = window.SoundEngine.enabled;
    persistSave();
    updateSoundButtons();
  };
  document.getElementById("btn-menu-sound").addEventListener("click", toggleAudioHandler);
  document.getElementById("btn-hud-sound").addEventListener("click", toggleAudioHandler);

  document.getElementById("btn-hud-pause").addEventListener("click", pauseGame);
  document.getElementById("btn-hud-restart").addEventListener("click", () => {
    withTransition(() => startLevel(currentLevelIdx));
  });

  document.getElementById("btn-resume").addEventListener("click", resumeGame);
  document.getElementById("btn-pause-restart").addEventListener("click", () => {
    withTransition(() => startLevel(currentLevelIdx));
  });
  document.getElementById("btn-pause-levels").addEventListener("click", () => {
    hud.classList.add("hidden");
    renderLevelGrid();
    gameState = "levels";
    showScreen("levels");
  });
  document.getElementById("btn-pause-menu").addEventListener("click", () => {
    withTransition(goToMenu);
  });

  document.getElementById("btn-next-level").addEventListener("click", () => {
    const nextIdx = Math.min(9, currentLevelIdx + 1);
    withTransition(() => startLevel(nextIdx));
  });
  document.getElementById("btn-win-replay").addEventListener("click", () => {
    withTransition(() => startLevel(currentLevelIdx));
  });
  document.getElementById("btn-win-levels").addEventListener("click", () => {
    renderLevelGrid();
    gameState = "levels";
    showScreen("levels");
  });

  document.getElementById("btn-retry").addEventListener("click", () => {
    withTransition(() => startLevel(currentLevelIdx));
  });
  document.getElementById("btn-lose-levels").addEventListener("click", () => {
    renderLevelGrid();
    gameState = "levels";
    showScreen("levels");
  });
  document.getElementById("btn-lose-menu").addEventListener("click", () => {
    withTransition(goToMenu);
  });

  document.getElementById("btn-vic-replay").addEventListener("click", () => {
    withTransition(() => startLevel(9));
  });
  document.getElementById("btn-vic-levels").addEventListener("click", () => {
    renderLevelGrid();
    gameState = "levels";
    showScreen("levels");
  });
  document.getElementById("btn-vic-menu").addEventListener("click", () => {
    withTransition(goToMenu);
  });

  // Expose minimal debug/test hook for automated verification without breaking gameplay
  window.__ENCHANTED_GAME__ = {
    getState: () => ({ gameState, currentLevelIdx, player, runtime, saveData }),
    jumpToLevel: (num) => startLevel(Math.max(0, Math.min(9, num - 1)))
  };

  function mainLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
    lastTime = timestamp;

    update(dt);
    render();
    requestAnimationFrame(mainLoop);
  }

  // Boot
  window.SoundEngine.setEnabled(saveData.soundEnabled);
  updateSoundButtons();
  updateMenuSummary();
  showScreen("menu");
  requestAnimationFrame(mainLoop);
})();
