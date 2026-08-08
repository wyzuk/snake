/**
 * RETRO ARCADE SNAKE GAME ENGINE
 * Deterministic Grid Physics, 60 FPS Canvas Rendering, Combo Multipliers,
 * Handcrafted Obstacles, Moving Hazards, Teleporters, and Powerups.
 */
class RetroSnakeGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // Grid Architecture (30x30 tiles)
    this.gridSize = 30;
    this.cellSize = 20; // 30 * 20 = 600px width/height
    this.canvas.width = 600;
    this.canvas.height = 600;

    // Game Mode: 'classic' or 'levels'
    this.mode = 'classic';
    this.currentLevelIndex = 0;

    // Game Lifecycle State: 'idle', 'countdown', 'playing', 'paused', 'gameover', 'victory'
    this.state = 'idle';

    // Snake State
    this.snake = [];
    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };
    this.inputQueue = [];
    this.growCounter = 0;
    this.skin = SNAKE_SKINS.classic;

    // Environment
    this.env = ENVIRONMENTS.arcade;

    // Obstacles & Level Layout
    this.obstacles = [];
    this.movingObstacles = [];
    this.spikes = [];
    this.teleporters = [];

    // Food State
    this.foods = []; // active food items on grid
    this.foodEatenCount = 0;
    this.targetFoodForLevel = 15;

    // Score & Combo System
    this.score = 0;
    this.highScore = 0;
    this.combo = 1;
    this.maxCombo = 1;
    this.comboTimer = 0;
    this.comboMaxTime = 3800; // ms to chain next food

    // Active Powerups: { speed: 0, slow: 0, ghost: 0 } (remaining ms)
    this.powerups = {
      speed: 0,
      slow: 0,
      ghost: 0
    };

    // Timing & Physics
    this.lastTickTime = 0;
    this.tickInterval = 120; // ms per grid movement
    this.baseSpeed = 120;
    this.screenShakeTime = 0;
    this.screenShakeIntensity = 0;

    // Countdown
    this.countdownTimer = 3;
    this.countdownLastTick = 0;

    // Animation Frame Loop
    this.rafId = null;
    this.lastFrameTime = performance.now();

    // Callbacks for UI updates
    this.onScoreUpdate = null;
    this.onGameOver = null;
    this.onLevelClear = null;
    this.onStateChange = null;
    this.onPowerupChange = null;
  }

  // --- Initialization & Setup ---

  init() {
    this.highScore = window.storageManager.getTopScore();
    this.startLoop();
  }

  setSkin(skinId) {
    if (SNAKE_SKINS[skinId]) {
      this.skin = SNAKE_SKINS[skinId];
    }
  }

  setEnvironment(envId) {
    if (ENVIRONMENTS[envId]) {
      this.env = ENVIRONMENTS[envId];
      window.particleEngine.initAmbient(envId, this.canvas.width, this.canvas.height);
    }
  }

  // --- Start / Reset Game Session ---

  startClassicGame(speedOption = 'normal') {
    this.mode = 'classic';
    let speedMs = 120;
    if (speedOption === 'casual') speedMs = 150;
    if (speedOption === 'turbo') speedMs = 90;
    if (speedOption === 'insane') speedMs = 65;

    this.baseSpeed = speedMs;
    this.tickInterval = speedMs;
    this.obstacles = [];
    this.movingObstacles = [];
    this.spikes = [];
    this.teleporters = [];

    this.resetSession();
    this.startCountdown();
  }

  startLevelGame(levelIndex) {
    this.mode = 'levels';
    this.currentLevelIndex = Math.max(0, Math.min(levelIndex, LEVEL_CONFIGS.length - 1));
    const config = LEVEL_CONFIGS[this.currentLevelIndex];

    this.baseSpeed = config.baseSpeed;
    this.tickInterval = config.baseSpeed;
    this.targetFoodForLevel = config.targetFood;

    // Deep clone obstacles so mutations don't corrupt configs
    this.obstacles = JSON.parse(JSON.stringify(config.obstacles || []));
    this.movingObstacles = JSON.parse(JSON.stringify(config.movingObstacles || []));
    this.spikes = JSON.parse(JSON.stringify(config.spikes || []));
    this.teleporters = JSON.parse(JSON.stringify(config.teleporters || []));

    this.resetSession();
    this.startCountdown();
  }

  resetSession() {
    // Initial Snake: 4 segments in middle of grid
    const midX = Math.floor(this.gridSize / 2);
    const midY = Math.floor(this.gridSize / 2);

    this.snake = [
      { x: midX, y: midY },
      { x: midX - 1, y: midY },
      { x: midX - 2, y: midY },
      { x: midX - 3, y: midY }
    ];

    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };
    this.inputQueue = [];
    this.growCounter = 0;

    this.score = 0;
    this.combo = 1;
    this.maxCombo = 1;
    this.comboTimer = 0;
    this.foodEatenCount = 0;

    this.powerups = { speed: 0, slow: 0, ghost: 0 };
    this.foods = [];

    window.particleEngine.clear();
    window.particleEngine.initAmbient(this.env.id, this.canvas.width, this.canvas.height);

    // Spawn primary normal apple
    this.spawnFood('normal');

    if (this.onScoreUpdate) {
      this.onScoreUpdate(this.getStats());
    }
  }

  startCountdown() {
    this.state = 'countdown';
    this.countdownTimer = 3;
    this.countdownLastTick = performance.now();
    window.retroAudio.playCountdown(3);

    if (this.onStateChange) {
      this.onStateChange(this.state, this.countdownTimer);
    }
  }

  // --- Input & Direction Buffer ---

  handleInput(dirX, dirY) {
    if (this.state !== 'playing') return;

    // Buffer maximum 2 pending directional inputs to prevent input drop
    if (this.inputQueue.length >= 2) return;

    // Determine the baseline direction to compare against
    const lastPending = this.inputQueue.length > 0
      ? this.inputQueue[this.inputQueue.length - 1]
      : this.direction;

    // Disallow instant 180° reverse into self
    if (dirX !== 0 && lastPending.x !== 0 && dirX === -lastPending.x) return;
    if (dirY !== 0 && lastPending.y !== 0 && dirY === -lastPending.y) return;

    // Disallow duplicate redundant direction
    if (dirX === lastPending.x && dirY === lastPending.y) return;

    this.inputQueue.push({ x: dirX, y: dirY });
  }

  // --- Main Animation Frame Loop (60 FPS) ---

  startLoop() {
    const loop = (time) => {
      const delta = time - this.lastFrameTime;
      this.lastFrameTime = time;

      this.update(time, delta);
      this.render(time);

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  // --- Core Game Tick & Physics Update ---

  update(time, delta) {
    // 1. Handle Countdown State
    if (this.state === 'countdown') {
      if (time - this.countdownLastTick >= 800) {
        this.countdownTimer--;
        this.countdownLastTick = time;
        window.retroAudio.playCountdown(this.countdownTimer);

        if (this.countdownTimer < 0) {
          this.state = 'playing';
          this.lastTickTime = time;
          window.retroAudio.playMusic('game');
        }

        if (this.onStateChange) {
          this.onStateChange(this.state, this.countdownTimer);
        }
      }
      return;
    }

    if (this.state !== 'playing') return;

    // 2. Update Active Powerup Clocks
    let powerupChanged = false;
    for (const key in this.powerups) {
      if (this.powerups[key] > 0) {
        this.powerups[key] -= delta;
        if (this.powerups[key] <= 0) {
          this.powerups[key] = 0;
          powerupChanged = true;
        }
      }
    }
    if (powerupChanged && this.onPowerupChange) {
      this.onPowerupChange(this.powerups);
    }

    // 3. Update Combo Clock
    if (this.comboTimer > 0) {
      this.comboTimer -= delta;
      if (this.comboTimer <= 0) {
        this.comboTimer = 0;
        this.combo = 1; // Reset combo multiplier
      }
      if (this.onScoreUpdate) {
        this.onScoreUpdate(this.getStats());
      }
    }

    // 4. Update Star Bonus Food Despawn Timer
    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i];
      if (f.expireTime) {
        f.remainingTime -= delta;
        if (f.remainingTime <= 0) {
          this.foods.splice(i, 1);
        }
      }
    }

    // 5. Update Screen Shake
    if (this.screenShakeTime > 0) {
      this.screenShakeTime -= delta;
    }

    // 6. Dynamic Grid Physics Ticks
    let effectiveInterval = this.baseSpeed;
    if (this.powerups.speed > 0) effectiveInterval *= 0.65;
    if (this.powerups.slow > 0) effectiveInterval *= 1.45;

    // Dynamic speed ramp in classic endless mode
    if (this.mode === 'classic') {
      const speedDecay = Math.min(50, Math.floor(this.snake.length * 1.2));
      effectiveInterval = Math.max(50, effectiveInterval - speedDecay);
    }

    if (time - this.lastTickTime >= effectiveInterval) {
      this.lastTickTime = time;
      this.tickPhysics(time);
    }

    // 7. Update Particles & Popups
    window.particleEngine.update(this.canvas.width, this.canvas.height, this.env.id);
  }

  // --- Grid Step Physics Execution ---

  tickPhysics(time) {
    // Process buffered input
    if (this.inputQueue.length > 0) {
      this.direction = this.inputQueue.shift();
    }

    // Calculate new Snake Head position
    const head = this.snake[0];
    let nextX = head.x + this.direction.x;
    let nextY = head.y + this.direction.y;

    // Check Boundary Collisions
    const hitWall = nextX < 0 || nextX >= this.gridSize || nextY < 0 || nextY >= this.gridSize;

    if (hitWall) {
      if (this.powerups.ghost > 0) {
        // Ghost mode wraps effortlessly around bounds
        nextX = (nextX + this.gridSize) % this.gridSize;
        nextY = (nextY + this.gridSize) % this.gridSize;
      } else {
        this.triggerGameOver('CRASHED INTO ARENA PERIMETER!');
        return;
      }
    }

    // Check Teleporters
    for (let i = 0; i < this.teleporters.length; i++) {
      const tp = this.teleporters[i];
      if (nextX === tp.entry.x && nextY === tp.entry.y) {
        nextX = tp.exit.x;
        nextY = tp.exit.y;
        window.retroAudio.playTone(800, 'sine', 0.15, 0.4, 0.01, -300);
        window.particleEngine.spawnFoodBurst(
          nextX * this.cellSize + 10,
          nextY * this.cellSize + 10,
          tp.color,
          14
        );
        break;
      }
    }

    // Check Static Obstacle Collisions
    for (let i = 0; i < this.obstacles.length; i++) {
      const obs = this.obstacles[i];
      if (nextX === obs.x && nextY === obs.y) {
        if (this.powerups.ghost > 0) {
          // Ghost mode phases through obstacles safely
        } else {
          this.triggerGameOver('CRASHED INTO SOLID WALL!');
          return;
        }
      }
    }

    // Check Deadly Spikes Collisions
    for (let i = 0; i < this.spikes.length; i++) {
      const spk = this.spikes[i];
      if (nextX === spk.x && nextY === spk.y) {
        this.triggerGameOver('IMPALED ON DEADLY SPIKE TRAP!');
        return;
      }
    }

    // Update & Check Moving Obstacles
    this.updateMovingObstacles();
    for (let i = 0; i < this.movingObstacles.length; i++) {
      const mo = this.movingObstacles[i];
      if (nextX === mo.x && nextY === mo.y) {
        if (this.powerups.ghost <= 0) {
          this.triggerGameOver('COLLIDED WITH MOVING HAZARD!');
          return;
        }
      }
    }

    // Check Self-Collision (avoiding tail tip if it is going to move)
    const willGrow = this.growCounter > 0;
    const bodyLimit = willGrow ? this.snake.length : this.snake.length - 1;
    for (let i = 0; i < bodyLimit; i++) {
      const seg = this.snake[i];
      if (nextX === seg.x && nextY === seg.y) {
        if (this.powerups.ghost <= 0) {
          this.triggerGameOver('BIT YOUR OWN TAIL!');
          return;
        }
      }
    }

    // Move Snake: Insert new head
    const newHead = { x: nextX, y: nextY };
    this.snake.unshift(newHead);

    // Snake movement trail particle
    window.particleEngine.spawnSnakeTrail(
      newHead.x * this.cellSize + 10,
      newHead.y * this.cellSize + 10,
      this.skin.trail
    );

    // Handle Tail Shrink or Growth
    if (this.growCounter > 0) {
      this.growCounter--;
    } else {
      this.snake.pop();
    }

    // Check Food Consumption
    this.checkFoodEaten(newHead, time);

    // Check Level Mode Victory Condition
    if (this.mode === 'levels') {
      if (this.foodEatenCount >= this.targetFoodForLevel) {
        this.triggerLevelVictory();
        return;
      }
    }

    // Update UI Stats
    if (this.onScoreUpdate) {
      this.onScoreUpdate(this.getStats());
    }
  }

  // --- Moving Obstacles Oscillator ---

  updateMovingObstacles() {
    for (let i = 0; i < this.movingObstacles.length; i++) {
      const mo = this.movingObstacles[i];
      mo.stepCounter = (mo.stepCounter || 0) + 1;
      if (mo.stepCounter >= (mo.stepInterval || 2)) {
        mo.stepCounter = 0;
        mo.x += mo.vx;
        mo.y += mo.vy;

        if (mo.x <= mo.minX || mo.x >= mo.maxX) mo.vx = -mo.vx;
        if (mo.y <= mo.minY || mo.y >= mo.maxY) mo.vy = -mo.vy;
      }
    }
  }

  // --- Food Spawning & Eating ---

  spawnFood(specificType = null) {
    const types = ['normal', 'gold', 'speed', 'slow', 'ghost', 'bonus'];
    let chosenType = specificType;

    if (!chosenType) {
      const rand = Math.random();
      if (rand < 0.60) chosenType = 'normal';
      else if (rand < 0.75) chosenType = 'gold';
      else if (rand < 0.85) chosenType = 'speed';
      else if (rand < 0.92) chosenType = 'slow';
      else if (rand < 0.97) chosenType = 'ghost';
      else chosenType = 'bonus';
    }

    const pos = this.getRandomFreeTile();
    if (!pos) return;

    const foodObj = {
      x: pos.x,
      y: pos.y,
      type: chosenType,
      def: FOOD_TYPES[chosenType]
    };

    if (foodObj.def.lifetimeMs) {
      foodObj.expireTime = true;
      foodObj.totalTime = foodObj.def.lifetimeMs;
      foodObj.remainingTime = foodObj.def.lifetimeMs;
    }

    this.foods.push(foodObj);
  }

  getRandomFreeTile() {
    const occupied = new Set();

    // Snake tiles
    for (const seg of this.snake) {
      occupied.add(`${seg.x},${seg.y}`);
    }
    // Obstacle tiles
    for (const obs of this.obstacles) {
      occupied.add(`${obs.x},${obs.y}`);
    }
    // Spike tiles
    for (const spk of this.spikes) {
      occupied.add(`${spk.x},${spk.y}`);
    }
    // Moving obstacle tiles
    for (const mo of this.movingObstacles) {
      occupied.add(`${mo.x},${mo.y}`);
    }
    // Existing foods
    for (const f of this.foods) {
      occupied.add(`${f.x},${f.y}`);
    }

    const freeSlots = [];
    for (let x = 1; x < this.gridSize - 1; x++) {
      for (let y = 1; y < this.gridSize - 1; y++) {
        if (!occupied.has(`${x},${y}`)) {
          freeSlots.push({ x, y });
        }
      }
    }

    if (freeSlots.length === 0) return null;
    return freeSlots[Math.floor(Math.random() * freeSlots.length)];
  }

  checkFoodEaten(head, time) {
    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i];
      if (head.x === f.x && head.y === f.y) {
        // Food consumed!
        this.foodEatenCount++;
        this.growCounter += f.def.grow;

        // Combo Logic
        if (this.comboTimer > 0) {
          this.combo = Math.min(10, this.combo + 1);
          if (this.combo > this.maxCombo) this.maxCombo = this.combo;
          window.retroAudio.playCombo(this.combo);
        } else {
          this.combo = 1;
          window.retroAudio.playFoodEat(f.type);
        }
        this.comboTimer = this.comboMaxTime;

        // Calculate Points
        const earnedPoints = f.def.points * this.combo;
        this.score += earnedPoints;

        // Visual & Audio Feedback
        const px = f.x * this.cellSize + 10;
        const py = f.y * this.cellSize + 10;
        window.particleEngine.spawnFoodBurst(px, py, f.def.color, 20);

        const popupText = this.combo > 1 ? `+${earnedPoints} (x${this.combo})` : `+${earnedPoints}`;
        window.particleEngine.addPopup(popupText, px, py - 10, f.def.color);

        // Apply Powerup
        if (f.def.durationMs) {
          this.powerups[f.type] = f.def.durationMs;
          if (this.onPowerupChange) this.onPowerupChange(this.powerups);
        }

        // Remove eaten food
        this.foods.splice(i, 1);

        // Spawn replacement food
        this.spawnFood('normal');

        // Chance to spawn special bonus food
        if (Math.random() < 0.4 && this.foods.length < 3) {
          this.spawnFood();
        }

        break;
      }
    }
  }

  // --- End States: Game Over & Level Victory ---

  triggerGameOver(reason = 'CRASHED!') {
    this.state = 'gameover';
    this.screenShakeTime = 400;
    this.screenShakeIntensity = 8;
    window.retroAudio.stopMusic();
    window.retroAudio.playCrash();

    const head = this.snake[0];
    if (head) {
      window.particleEngine.spawnCrashExplosion(
        head.x * this.cellSize + 10,
        head.y * this.cellSize + 10
      );
    }

    if (this.onGameOver) {
      this.onGameOver({
        reason: reason,
        finalScore: this.score,
        length: this.snake.length,
        maxCombo: this.maxCombo,
        applesEaten: this.foodEatenCount,
        isHighScore: window.storageManager.isHighScore(this.score)
      });
    }
  }

  triggerLevelVictory() {
    this.state = 'victory';
    window.retroAudio.stopMusic();
    window.retroAudio.playLevelClear();
    window.particleEngine.spawnLevelClearCelebration(this.canvas.width, this.canvas.height);

    // Calculate Victory Bonus Points
    const bonusPoints = 500 * (this.currentLevelIndex + 1);
    this.score += bonusPoints;

    // Unlock next level in storage
    const nextLevelId = this.currentLevelIndex + 2;
    if (nextLevelId <= LEVEL_CONFIGS.length) {
      window.storageManager.unlockLevel(nextLevelId);
    }

    if (this.onLevelClear) {
      this.onLevelClear({
        levelIndex: this.currentLevelIndex,
        levelConfig: LEVEL_CONFIGS[this.currentLevelIndex],
        bonusPoints: bonusPoints,
        totalScore: this.score,
        nextLevelUnlocked: nextLevelId <= LEVEL_CONFIGS.length
      });
    }
  }

  pause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      window.retroAudio.stopMusic();
      if (this.onStateChange) this.onStateChange(this.state);
    }
  }

  resume() {
    if (this.state === 'paused') {
      this.state = 'playing';
      this.lastTickTime = performance.now();
      window.retroAudio.playMusic('game');
      if (this.onStateChange) this.onStateChange(this.state);
    }
  }

  getStats() {
    return {
      score: this.score,
      highScore: Math.max(this.highScore, this.score),
      level: this.mode === 'levels' ? this.currentLevelIndex + 1 : 'CLASSIC',
      length: this.snake.length,
      combo: this.combo,
      comboRatio: this.comboTimer / this.comboMaxTime,
      foodEaten: this.foodEatenCount,
      targetFood: this.targetFoodForLevel,
      powerups: this.powerups
    };
  }

  // --- Canvas Rendering (60 FPS) ---

  render(time) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.save();

    // 1. Screen Shake Offset
    if (this.screenShakeTime > 0) {
      const shakeX = (Math.random() - 0.5) * this.screenShakeIntensity;
      const shakeY = (Math.random() - 0.5) * this.screenShakeIntensity;
      ctx.translate(shakeX, shakeY);
    }

    // 2. Draw Environment Background
    this.env.drawBackground(ctx, w, h, time);

    // 3. Draw Grid Lines
    ctx.strokeStyle = this.env.gridColor;
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += this.cellSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += this.cellSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 4. Draw Static Obstacle Walls
    ctx.fillStyle = this.env.wallColor;
    for (let i = 0; i < this.obstacles.length; i++) {
      const obs = this.obstacles[i];
      const ox = obs.x * this.cellSize;
      const oy = obs.y * this.cellSize;

      ctx.fillRect(ox + 1, oy + 1, this.cellSize - 2, this.cellSize - 2);

      // Pixel Inset Border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(ox + 2, oy + 2, this.cellSize - 4, this.cellSize - 4);
    }

    // 5. Draw Deadly Spikes
    for (let i = 0; i < this.spikes.length; i++) {
      const spk = this.spikes[i];
      const sx = spk.x * this.cellSize;
      const sy = spk.y * this.cellSize;

      ctx.fillStyle = '#ff3344';
      // Draw Spike Diamond / Star
      ctx.fillRect(sx + 8, sy + 2, 4, 16);
      ctx.fillRect(sx + 2, sy + 8, 16, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 9, sy + 9, 2, 2);
    }

    // 6. Draw Moving Hazards
    for (let i = 0; i < this.movingObstacles.length; i++) {
      const mo = this.movingObstacles[i];
      const mx = mo.x * this.cellSize;
      const my = mo.y * this.cellSize;

      ctx.fillStyle = '#ff007f';
      ctx.fillRect(mx + 1, my + 1, this.cellSize - 2, this.cellSize - 2);

      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(mx + 2, my + 2, this.cellSize - 4, this.cellSize - 4);
    }

    // 7. Draw Teleporters
    for (let i = 0; i < this.teleporters.length; i++) {
      const tp = this.teleporters[i];
      const tx = tp.entry.x * this.cellSize;
      const ty = tp.entry.y * this.cellSize;

      // Pulsing Vortex Ring
      const tpPulse = Math.sin(time * 0.01) * 2;
      ctx.strokeStyle = tp.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(tx + 2, ty + 2, this.cellSize - 4, this.cellSize - 4);

      ctx.fillStyle = tp.color;
      ctx.fillRect(tx + 7 - tpPulse / 2, ty + 7 - tpPulse / 2, 6 + tpPulse, 6 + tpPulse);
    }

    // 8. Draw Active Food Items
    for (let i = 0; i < this.foods.length; i++) {
      const f = this.foods[i];
      const fx = f.x * this.cellSize;
      const fy = f.y * this.cellSize;

      if (f.def && f.def.draw) {
        const timeRatio = f.expireTime ? f.remainingTime / f.totalTime : 1;
        f.def.draw(ctx, fx, fy, this.cellSize, time, timeRatio);
      }
    }

    // 9. Draw Snake (Tail to Head)
    for (let i = this.snake.length - 1; i >= 0; i--) {
      const seg = this.snake[i];
      const sx = seg.x * this.cellSize;
      const sy = seg.y * this.cellSize;
      const isHead = i === 0;
      const isTail = i === this.snake.length - 1;

      this.skin.draw(
        ctx,
        sx,
        sy,
        this.cellSize,
        i,
        isHead,
        isTail,
        this.direction,
        time
      );
    }

    // 10. Draw Particles & Popups
    window.particleEngine.render(ctx);

    // 11. Draw Environment Outer Border
    this.env.drawBorder(ctx, w, h, time);

    ctx.restore();
  }
}

window.RetroSnakeGame = RetroSnakeGame;
