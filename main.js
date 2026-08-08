/**
 * RETRO SNAKE - ARCADE 1995 MAIN APPLICATION CONTROLLER
 * Screen transitions, interactive previews, keyboard/mobile controls, HUD binding, and settings.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Screen Elements ---
  const screens = {
    title: document.getElementById('screen-title'),
    modeSelect: document.getElementById('screen-mode-select'),
    snakeSelect: document.getElementById('screen-snake-select'),
    envSelect: document.getElementById('screen-env-select'),
    levelSelect: document.getElementById('screen-level-select'),
    game: document.getElementById('screen-game'),
    highScores: document.getElementById('screen-high-scores'),
    settings: document.getElementById('screen-settings'),
    credits: document.getElementById('screen-credits')
  };

  // Modals
  const modals = {
    pause: document.getElementById('modal-pause'),
    gameOver: document.getElementById('modal-game-over'),
    levelClear: document.getElementById('modal-level-clear'),
    highScoreEntry: document.getElementById('modal-high-score-entry')
  };

  // HUD Elements
  const hud = {
    score: document.getElementById('hud-score-val'),
    high: document.getElementById('hud-high-val'),
    level: document.getElementById('hud-level-val'),
    modeLabel: document.getElementById('hud-mode-label'),
    length: document.getElementById('hud-length-val'),
    combo: document.getElementById('hud-combo-val'),
    comboBar: document.getElementById('hud-combo-bar'),
    powerups: document.getElementById('active-powerups-hud'),
    goalTracker: document.getElementById('level-goal-tracker'),
    goalProgress: document.getElementById('level-goal-progress'),
    countdownOverlay: document.getElementById('game-countdown-overlay'),
    introTitle: document.getElementById('intro-level-title'),
    introSubtitle: document.getElementById('intro-level-subtitle'),
    introCountdown: document.getElementById('intro-countdown-text'),
    btnMute: document.getElementById('btn-quick-mute'),
    btnPause: document.getElementById('btn-quick-pause')
  };

  // Canvas
  const gameCanvas = document.getElementById('game-canvas');
  const snakePreviewCanvas = document.getElementById('canvas-snake-preview');
  const envPreviewCanvas = document.getElementById('canvas-env-preview');

  // Initialize Game Engine
  const game = new RetroSnakeGame(gameCanvas);
  let savedSettings = window.storageManager.getSettings();

  // Active Selections State
  let currentSnakeId = savedSettings.selectedSnake || 'classic';
  let currentEnvId = savedSettings.selectedEnv || 'arcade';
  let selectedLevelId = 1;
  let snakeKeys = Object.keys(SNAKE_SKINS);
  let snakeIndex = Math.max(0, snakeKeys.indexOf(currentSnakeId));
  let envKeys = Object.keys(ENVIRONMENTS);
  let envIndex = Math.max(0, envKeys.indexOf(currentEnvId));

  // Preview Loop Timers
  let previewRafId = null;

  // --- Screen Routing Function ---
  function showScreen(targetScreenName) {
    window.retroAudio.playMenuSelect();

    // Hide all screens
    Object.values(screens).forEach(scr => {
      if (scr) {
        scr.classList.remove('active');
        scr.classList.add('hidden');
      }
    });

    // Hide all open modals
    Object.values(modals).forEach(m => {
      if (m) m.classList.add('hidden');
    });

    const target = screens[targetScreenName];
    if (target) {
      target.classList.remove('hidden');
      // Trigger reflow for transition
      void target.offsetWidth;
      target.classList.add('active');
    }

    // Music routing
    if (targetScreenName === 'title' || targetScreenName === 'credits') {
      window.retroAudio.playMusic('menu');
    } else if (targetScreenName !== 'game') {
      window.retroAudio.playMusic('menu');
    }

    // Specific screen setup hooks
    if (targetScreenName === 'snakeSelect') {
      updateSnakeSelectorUI();
    } else if (targetScreenName === 'envSelect') {
      updateEnvSelectorUI();
    } else if (targetScreenName === 'levelSelect') {
      renderLevelGrid();
    } else if (targetScreenName === 'highScores') {
      renderHighScoresTable();
    } else if (targetScreenName === 'settings') {
      syncSettingsUI();
    }
  }

  // --- Toast Notification Helper ---
  function showToast(msg) {
    const toast = document.getElementById('retro-toast');
    const toastText = document.getElementById('toast-text');
    if (!toast || !toastText) return;

    toastText.textContent = msg;
    toast.classList.remove('hidden');
    setTimeout(() => {
      toast.classList.add('hidden');
    }, 2000);
  }

  // --- Snake Selector Screen Logic & Live Preview ---
  function buildSnakeCarousel() {
    const container = document.getElementById('snake-carousel-container');
    if (!container) return;
    container.innerHTML = '';

    snakeKeys.forEach((key, idx) => {
      const s = SNAKE_SKINS[key];
      const card = document.createElement('div');
      card.className = `roster-card ${key === currentSnakeId ? 'selected' : ''}`;
      card.dataset.index = idx;
      card.dataset.key = key;

      card.innerHTML = `
        <div class="roster-card-icon" style="background-color: ${s.primary}; color: ${s.eye};">🐍</div>
        <div class="roster-card-name">${s.name}</div>
        <div class="roster-card-tag">${s.rarity}</div>
      `;

      card.addEventListener('click', () => {
        snakeIndex = idx;
        window.retroAudio.playMenuMove();
        updateSnakeSelectorUI();
      });

      container.appendChild(card);
    });
  }

  function updateSnakeSelectorUI() {
    const key = snakeKeys[snakeIndex];
    const s = SNAKE_SKINS[key];
    if (!s) return;

    // Update counter
    document.getElementById('snake-counter').textContent = `${String(snakeIndex + 1).padStart(2, '0')} / ${String(snakeKeys.length).padStart(2, '0')}`;
    document.getElementById('snake-preview-name').textContent = s.name;
    document.getElementById('snake-detail-desc').textContent = `"${s.desc}"`;

    document.getElementById('snake-stat-head').textContent = s.subtitle;
    document.getElementById('snake-stat-trail').textContent = s.rarity;
    document.getElementById('snake-stat-rarity').textContent = key === currentSnakeId ? 'SELECTED ✓' : 'EQUIP';

    // Highlight selected card
    const cards = document.querySelectorAll('#snake-carousel-container .roster-card');
    cards.forEach((c, idx) => {
      c.classList.toggle('selected', idx === snakeIndex);
    });
  }

  // Live Canvas Preview Sandbox for Snake
  function startSnakePreviewLoop() {
    if (!snakePreviewCanvas) return;
    const pctx = snakePreviewCanvas.getContext('2d');
    let t = 0;
    let angle = 0;

    const previewLoop = () => {
      t += 16;
      angle += 0.035;

      pctx.fillStyle = '#06090e';
      pctx.fillRect(0, 0, snakePreviewCanvas.width, snakePreviewCanvas.height);

      // Draw preview grid
      pctx.strokeStyle = 'rgba(57, 255, 20, 0.08)';
      pctx.lineWidth = 1;
      for (let x = 0; x < snakePreviewCanvas.width; x += 15) {
        pctx.beginPath();
        pctx.moveTo(x, 0);
        pctx.lineTo(x, snakePreviewCanvas.height);
        pctx.stroke();
      }
      for (let y = 0; y < snakePreviewCanvas.height; y += 15) {
        pctx.beginPath();
        pctx.moveTo(0, y);
        pctx.lineTo(snakePreviewCanvas.width, y);
        pctx.stroke();
      }

      const activeKey = snakeKeys[snakeIndex];
      const s = SNAKE_SKINS[activeKey] || SNAKE_SKINS.classic;

      // Draw Slithering Snake in a smooth figure-8 loop
      const centerX = snakePreviewCanvas.width / 2;
      const centerY = snakePreviewCanvas.height / 2;
      const radiusX = 80;
      const radiusY = 40;
      const segCount = 12;

      for (let i = segCount - 1; i >= 0; i--) {
        const segAngle = angle - i * 0.18;
        const sx = centerX + Math.sin(segAngle) * radiusX - 10;
        const sy = centerY + Math.sin(segAngle * 2) * radiusY - 10;
        const isHead = i === 0;
        const isTail = i === segCount - 1;
        const dir = { x: Math.cos(segAngle) > 0 ? 1 : -1, y: 0 };

        s.draw(pctx, sx, sy, 20, i, isHead, isTail, dir, t);
      }

      previewRafId = requestAnimationFrame(previewLoop);
    };
    previewRafId = requestAnimationFrame(previewLoop);
  }

  // --- Environment Selector Screen Logic & Live Preview ---
  function buildEnvCarousel() {
    const container = document.getElementById('env-carousel-container');
    if (!container) return;
    container.innerHTML = '';

    envKeys.forEach((key, idx) => {
      const e = ENVIRONMENTS[key];
      const card = document.createElement('div');
      card.className = `roster-card ${key === currentEnvId ? 'selected' : ''}`;
      card.dataset.index = idx;
      card.dataset.key = key;

      card.innerHTML = `
        <div class="roster-card-icon" style="background-color: ${e.bgColor}; border: 2px solid ${e.borderColor};">🌎</div>
        <div class="roster-card-name">${e.name}</div>
        <div class="roster-card-tag">${e.atmo}</div>
      `;

      card.addEventListener('click', () => {
        envIndex = idx;
        window.retroAudio.playMenuMove();
        updateEnvSelectorUI();
      });

      container.appendChild(card);
    });
  }

  function updateEnvSelectorUI() {
    const key = envKeys[envIndex];
    const e = ENVIRONMENTS[key];
    if (!e) return;

    document.getElementById('env-counter').textContent = `${String(envIndex + 1).padStart(2, '0')} / ${String(envKeys.length).padStart(2, '0')}`;
    document.getElementById('env-preview-name').textContent = e.name;
    document.getElementById('env-detail-desc').textContent = `"${e.desc}"`;

    document.getElementById('env-stat-atmo').textContent = e.atmo;
    document.getElementById('env-stat-particles').textContent = e.particles;
    document.getElementById('env-stat-lighting').textContent = e.lighting;

    const cards = document.querySelectorAll('#env-carousel-container .roster-card');
    cards.forEach((c, idx) => {
      c.classList.toggle('selected', idx === envIndex);
    });
  }

  // Live Canvas Preview for Environments
  function startEnvPreviewLoop() {
    if (!envPreviewCanvas) return;
    const ectx = envPreviewCanvas.getContext('2d');
    let t = 0;

    const envLoop = () => {
      t += 16;
      const key = envKeys[envIndex];
      const e = ENVIRONMENTS[key] || ENVIRONMENTS.arcade;

      ectx.save();
      e.drawBackground(ectx, envPreviewCanvas.width, envPreviewCanvas.height, t);

      // Draw Grid
      ectx.strokeStyle = e.gridColor;
      ectx.lineWidth = 1;
      for (let x = 0; x < envPreviewCanvas.width; x += 20) {
        ectx.beginPath();
        ectx.moveTo(x, 0);
        ectx.lineTo(x, envPreviewCanvas.height);
        ectx.stroke();
      }
      for (let y = 0; y < envPreviewCanvas.height; y += 20) {
        ectx.beginPath();
        ectx.moveTo(0, y);
        ectx.lineTo(envPreviewCanvas.width, y);
        ectx.stroke();
      }

      // Draw Mini Sample Walls
      ectx.fillStyle = e.wallColor;
      ectx.fillRect(30, 30, 40, 20);
      ectx.fillRect(230, 180, 40, 20);

      // Draw sample food item in center
      FOOD_TYPES.normal.draw(ectx, 140, 110, 20, t);

      e.drawBorder(ectx, envPreviewCanvas.width, envPreviewCanvas.height, t);
      ectx.restore();

      requestAnimationFrame(envLoop);
    };
    requestAnimationFrame(envLoop);
  }

  // --- Level Selector Screen Logic ---
  function renderLevelGrid() {
    const gridContainer = document.getElementById('level-grid-container');
    if (!gridContainer) return;
    gridContainer.innerHTML = '';

    const unlocked = window.storageManager.getUnlockedLevels();

    LEVEL_CONFIGS.forEach((cfg, idx) => {
      const isUnlocked = unlocked.includes(cfg.id);
      const isSelected = cfg.id === selectedLevelId;

      const tile = document.createElement('div');
      tile.className = `level-tile ${isUnlocked ? '' : 'locked'} ${isSelected ? 'selected' : ''}`;
      tile.dataset.id = cfg.id;

      tile.innerHTML = `
        <div class="level-tile-num">${String(cfg.id).padStart(2, '0')}</div>
        <div class="level-tile-name">${cfg.name}</div>
        <div class="level-tile-stars">${isUnlocked ? '★★★' : '🔒'}</div>
      `;

      tile.addEventListener('click', () => {
        if (!isUnlocked) {
          window.retroAudio.playTone(180, 'sawtooth', 0.1, 0.2, 0.01, -40);
          showToast(`LEVEL ${cfg.id} IS LOCKED! COMPLETE PREVIOUS LEVELS.`);
          return;
        }
        selectedLevelId = cfg.id;
        window.retroAudio.playMenuMove();
        renderLevelGrid();
        updateSelectedLevelDetails(cfg);
      });

      gridContainer.appendChild(tile);
    });

    const activeConfig = LEVEL_CONFIGS.find(l => l.id === selectedLevelId) || LEVEL_CONFIGS[0];
    updateSelectedLevelDetails(activeConfig);
  }

  function updateSelectedLevelDetails(cfg) {
    document.getElementById('level-badge-title').textContent = `LEVEL ${String(cfg.id).padStart(2, '0')}: ${cfg.name}`;
    document.getElementById('level-badge-desc').textContent = cfg.desc;
    document.getElementById('level-target-food').textContent = `${cfg.targetFood} APPLES`;

    const hazards = [];
    if (cfg.obstacles && cfg.obstacles.length > 0) hazards.push('STATIC WALLS');
    if (cfg.movingObstacles && cfg.movingObstacles.length > 0) hazards.push('MOVING HAZARDS');
    if (cfg.spikes && cfg.spikes.length > 0) hazards.push('DEADLY SPIKES');
    if (cfg.teleporters && cfg.teleporters.length > 0) hazards.push('TELEPORTERS');

    document.getElementById('level-hazards').textContent = hazards.length > 0 ? hazards.join(' • ') : 'NONE';
  }

  // --- High Scores Screen Logic ---
  function renderHighScoresTable() {
    const tableBody = document.getElementById('scores-table-rows');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    const scores = window.storageManager.getHighScores();

    scores.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = `scores-row ${idx === 0 ? 'top-rank' : ''}`;
      row.innerHTML = `
        <span class="col-rank">${String(item.rank).padStart(2, '0')}</span>
        <span class="col-name">${item.name}</span>
        <span class="col-score text-gold">${String(item.score).padStart(6, '0')}</span>
        <span class="col-snake">${(item.snake || 'CLASSIC').toUpperCase()}</span>
        <span class="col-env">${(item.env || 'ARCADE').toUpperCase()}</span>
        <span class="col-level">LV ${item.level || 1}</span>
      `;
      tableBody.appendChild(row);
    });
  }

  // --- Settings UI Sync ---
  function syncSettingsUI() {
    savedSettings = window.storageManager.getSettings();

    // CRT
    const btnCrt = document.getElementById('toggle-crt');
    btnCrt.textContent = savedSettings.crt ? 'ON' : 'OFF';
    btnCrt.classList.toggle('active', savedSettings.crt);
    document.body.classList.toggle('crt-enabled', savedSettings.crt);

    // Scanlines
    const btnScan = document.getElementById('toggle-scanlines');
    btnScan.textContent = savedSettings.scanlines ? 'ON' : 'OFF';
    btnScan.classList.toggle('active', savedSettings.scanlines);
    document.body.classList.toggle('scanlines-enabled', savedSettings.scanlines);

    // Shake
    const btnShake = document.getElementById('toggle-shake');
    btnShake.textContent = savedSettings.screenShake ? 'ON' : 'OFF';
    btnShake.classList.toggle('active', savedSettings.screenShake);

    // SFX
    const btnSfx = document.getElementById('toggle-sfx');
    btnSfx.textContent = savedSettings.sfx ? 'ON' : 'OFF';
    btnSfx.classList.toggle('active', savedSettings.sfx);
    window.retroAudio.setSfxEnabled(savedSettings.sfx);

    // Music
    const btnMusic = document.getElementById('toggle-music');
    btnMusic.textContent = savedSettings.music ? 'ON' : 'OFF';
    btnMusic.classList.toggle('active', savedSettings.music);
    window.retroAudio.setMusicEnabled(savedSettings.music);

    // Sliders
    document.getElementById('slider-sfx').value = savedSettings.sfxVolume;
    window.retroAudio.setSfxVolume(savedSettings.sfxVolume / 100);
    document.getElementById('slider-music').value = savedSettings.musicVolume;
    window.retroAudio.setMusicVolume(savedSettings.musicVolume / 100);

    // Particles
    document.querySelectorAll('#group-particles .arcade-option-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.val === savedSettings.particles);
    });
    window.particleEngine.setDensity(savedSettings.particles);

    // Speed
    document.querySelectorAll('#group-speed .arcade-option-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.val === savedSettings.baseSpeed);
    });
  }

  // --- Gameplay Callbacks & HUD Sync ---
  game.onScoreUpdate = (stats) => {
    hud.score.textContent = String(stats.score).padStart(6, '0');
    hud.high.textContent = String(stats.highScore).padStart(6, '0');
    hud.length.textContent = String(stats.length).padStart(2, '0');
    hud.combo.textContent = `x${stats.combo}`;
    hud.comboBar.style.width = `${Math.floor(stats.comboRatio * 100)}%`;

    if (game.mode === 'levels') {
      hud.modeLabel.textContent = 'STAGE';
      hud.level.textContent = String(stats.level).padStart(2, '0');
      hud.goalTracker.classList.remove('hidden');
      hud.goalProgress.textContent = `${stats.foodEaten} / ${stats.targetFood}`;
    } else {
      hud.modeLabel.textContent = 'MODE';
      hud.level.textContent = 'ENDLESS';
      hud.goalTracker.classList.add('hidden');
    }
  };

  game.onPowerupChange = (powerups) => {
    hud.powerups.innerHTML = '';
    for (const p in powerups) {
      if (powerups[p] > 0) {
        const badge = document.createElement('div');
        badge.className = 'powerup-badge';
        const secs = (powerups[p] / 1000).toFixed(1);
        badge.innerHTML = `<span>★ ${p.toUpperCase()}</span> <strong>${secs}s</strong>`;
        hud.powerups.appendChild(badge);
      }
    }
  };

  game.onStateChange = (state, countdownNum) => {
    if (state === 'countdown') {
      hud.countdownOverlay.classList.remove('hidden');
      hud.introCountdown.textContent = countdownNum > 0 ? countdownNum : 'GO!';
      if (game.mode === 'levels') {
        const lvlCfg = LEVEL_CONFIGS[game.currentLevelIndex];
        hud.introTitle.textContent = `LEVEL ${String(lvlCfg.id).padStart(2, '0')}`;
        hud.introSubtitle.textContent = lvlCfg.name;
      } else {
        hud.introTitle.textContent = 'CLASSIC MODE';
        hud.introSubtitle.textContent = 'ENDLESS ARCADE';
      }
    } else if (state === 'playing') {
      hud.countdownOverlay.classList.add('hidden');
    } else if (state === 'paused') {
      modals.pause.classList.remove('hidden');
    }
  };

  game.onGameOver = (info) => {
    document.getElementById('game-over-reason').textContent = info.reason;
    document.getElementById('go-final-score').textContent = String(info.finalScore).padStart(6, '0');
    document.getElementById('go-final-length').textContent = String(info.length).padStart(2, '0');
    document.getElementById('go-max-combo').textContent = `x${info.maxCombo}`;
    document.getElementById('go-apples-eaten').textContent = String(info.applesEaten).padStart(2, '0');

    if (info.isHighScore && info.finalScore > 0) {
      // Prompt for High Score Name Entry!
      setTimeout(() => {
        document.getElementById('hs-score-val').textContent = `${info.finalScore} PTS`;
        modals.highScoreEntry.classList.remove('hidden');
        document.getElementById('input-arcade-name').focus();
      }, 700);
    } else {
      modals.gameOver.classList.remove('hidden');
    }
  };

  game.onLevelClear = (res) => {
    document.getElementById('clear-level-title').textContent = `LEVEL ${String(res.levelIndex + 1).padStart(2, '0')} CLEAR!`;
    document.getElementById('clear-target-val').textContent = `${res.levelConfig.targetFood} / ${res.levelConfig.targetFood}`;
    document.getElementById('clear-bonus-score').textContent = `+${res.bonusPoints} PTS`;
    document.getElementById('clear-total-score').textContent = String(res.totalScore).padStart(6, '0');

    modals.levelClear.classList.remove('hidden');
  };

  // --- Global Event Listeners & Button Bindings ---

  // Start Insert Coin / Title Screen Button
  document.getElementById('btn-insert-coin').addEventListener('click', () => {
    window.retroAudio.init();
    showScreen('modeSelect');
  });

  // Title Menu Buttons
  document.querySelectorAll('.arcade-menu-list .menu-btn').forEach(btn => {
    btn.addEventListener('mouseenter', () => window.retroAudio.playMenuMove());
    btn.addEventListener('click', (e) => {
      window.retroAudio.init();
      const target = btn.dataset.target;
      if (target === 'mode-select') showScreen('modeSelect');
      if (target === 'snake-select') showScreen('snakeSelect');
      if (target === 'env-select') showScreen('envSelect');
      if (target === 'level-select') showScreen('levelSelect');
      if (target === 'high-scores') showScreen('highScores');
      if (target === 'settings') showScreen('settings');
      if (target === 'credits') showScreen('credits');
    });
  });

  // Universal Back Buttons
  document.querySelectorAll('.btn-back').forEach(btn => {
    btn.addEventListener('click', () => {
      const backTarget = btn.dataset.back;
      if (backTarget === 'title') showScreen('title');
      if (backTarget === 'mode-select') showScreen('modeSelect');
    });
  });

  // Mode Selection Cards
  document.querySelectorAll('.btn-play-mode').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const mode = btn.dataset.mode;
      if (mode === 'classic') {
        launchClassicGame();
      } else {
        showScreen('levelSelect');
      }
    });
  });

  document.getElementById('mode-card-classic').addEventListener('click', () => launchClassicGame());
  document.getElementById('mode-card-levels').addEventListener('click', () => showScreen('levelSelect'));

  function launchClassicGame() {
    game.setSkin(currentSnakeId);
    game.setEnvironment(currentEnvId);
    showScreen('game');
    game.startClassicGame(savedSettings.baseSpeed);
  }

  function launchLevelGame(lvlId) {
    game.setSkin(currentSnakeId);
    game.setEnvironment(currentEnvId);
    showScreen('game');
    game.startLevelGame(lvlId - 1);
  }

  // Snake Selector Controls
  document.getElementById('btn-snake-prev').addEventListener('click', () => {
    snakeIndex = (snakeIndex - 1 + snakeKeys.length) % snakeKeys.length;
    window.retroAudio.playMenuMove();
    updateSnakeSelectorUI();
  });
  document.getElementById('btn-snake-next').addEventListener('click', () => {
    snakeIndex = (snakeIndex + 1) % snakeKeys.length;
    window.retroAudio.playMenuMove();
    updateSnakeSelectorUI();
  });
  document.getElementById('btn-select-snake').addEventListener('click', () => {
    currentSnakeId = snakeKeys[snakeIndex];
    savedSettings.selectedSnake = currentSnakeId;
    window.storageManager.saveSettings(savedSettings);
    game.setSkin(currentSnakeId);
    window.retroAudio.playMenuSelect();
    showToast(`EQUIPPED ${SNAKE_SKINS[currentSnakeId].name}!`);
    updateSnakeSelectorUI();
  });

  // Environment Selector Controls
  document.getElementById('btn-env-prev').addEventListener('click', () => {
    envIndex = (envIndex - 1 + envKeys.length) % envKeys.length;
    window.retroAudio.playMenuMove();
    updateEnvSelectorUI();
  });
  document.getElementById('btn-env-next').addEventListener('click', () => {
    envIndex = (envIndex + 1) % envKeys.length;
    window.retroAudio.playMenuMove();
    updateEnvSelectorUI();
  });
  document.getElementById('btn-select-env').addEventListener('click', () => {
    currentEnvId = envKeys[envIndex];
    savedSettings.selectedEnv = currentEnvId;
    window.storageManager.saveSettings(savedSettings);
    game.setEnvironment(currentEnvId);
    window.retroAudio.playMenuSelect();
    showToast(`SELECTED ${ENVIRONMENTS[currentEnvId].name}!`);
    updateEnvSelectorUI();
  });

  // Level Start Button
  document.getElementById('btn-start-selected-level').addEventListener('click', () => {
    launchLevelGame(selectedLevelId);
  });

  // High Score Initials Submission
  document.getElementById('btn-submit-high-score').addEventListener('click', () => {
    const input = document.getElementById('input-arcade-name');
    const name = input.value.trim().toUpperCase() || 'PLAYER';
    window.storageManager.saveHighScore(
      name,
      game.score,
      currentSnakeId,
      currentEnvId,
      game.mode === 'levels' ? game.currentLevelIndex + 1 : 1
    );
    window.retroAudio.playHighScoreFanfare();
    modals.highScoreEntry.classList.add('hidden');
    showScreen('highScores');
  });

  // Reset High Scores
  document.getElementById('btn-reset-scores').addEventListener('click', () => {
    if (confirm('RESET ALL ARCADE HIGH SCORES TO DEFAULT?')) {
      window.storageManager.clearAllData();
      renderHighScoresTable();
      showToast('SCORES RESET TO DEFAULT ARCADE RECORDS!');
    }
  });

  // Pause Modal Buttons
  document.getElementById('btn-pause-resume').addEventListener('click', () => {
    modals.pause.classList.add('hidden');
    game.resume();
  });
  document.getElementById('btn-pause-restart').addEventListener('click', () => {
    modals.pause.classList.add('hidden');
    if (game.mode === 'levels') {
      launchLevelGame(selectedLevelId);
    } else {
      launchClassicGame();
    }
  });
  document.getElementById('btn-pause-settings').addEventListener('click', () => {
    modals.pause.classList.add('hidden');
    showScreen('settings');
  });
  document.getElementById('btn-pause-quit').addEventListener('click', () => {
    modals.pause.classList.add('hidden');
    showScreen('title');
  });

  // Game Over Modal Buttons
  document.getElementById('btn-go-retry').addEventListener('click', () => {
    modals.gameOver.classList.add('hidden');
    if (game.mode === 'levels') {
      launchLevelGame(selectedLevelId);
    } else {
      launchClassicGame();
    }
  });
  document.getElementById('btn-go-levels').addEventListener('click', () => {
    modals.gameOver.classList.add('hidden');
    showScreen('levelSelect');
  });
  document.getElementById('btn-go-scores').addEventListener('click', () => {
    modals.gameOver.classList.add('hidden');
    showScreen('highScores');
  });
  document.getElementById('btn-go-menu').addEventListener('click', () => {
    modals.gameOver.classList.add('hidden');
    showScreen('title');
  });

  // Level Clear Modal Buttons
  document.getElementById('btn-clear-next').addEventListener('click', () => {
    modals.levelClear.classList.add('hidden');
    const nextLvl = game.currentLevelIndex + 2;
    if (nextLvl <= LEVEL_CONFIGS.length) {
      selectedLevelId = nextLvl;
      launchLevelGame(nextLvl);
    } else {
      showToast('CONGRATULATIONS! ALL 10 LEVELS CONQUERED!');
      showScreen('highScores');
    }
  });
  document.getElementById('btn-clear-retry').addEventListener('click', () => {
    modals.levelClear.classList.add('hidden');
    launchLevelGame(game.currentLevelIndex + 1);
  });
  document.getElementById('btn-clear-menu').addEventListener('click', () => {
    modals.levelClear.classList.add('hidden');
    showScreen('levelSelect');
  });

  // HUD Quick Actions
  hud.btnMute.addEventListener('click', () => {
    const isMuted = window.retroAudio.sfxEnabled;
    window.retroAudio.setSfxEnabled(!isMuted);
    window.retroAudio.setMusicEnabled(!isMuted);
    hud.btnMute.textContent = !isMuted ? '🔊' : '🔇';
  });

  hud.btnPause.addEventListener('click', () => {
    if (game.state === 'playing') {
      game.pause();
    } else if (game.state === 'paused') {
      modals.pause.classList.add('hidden');
      game.resume();
    }
  });

  // Settings Toggles & Sliders
  document.getElementById('toggle-crt').addEventListener('click', () => {
    savedSettings.crt = !savedSettings.crt;
    window.storageManager.saveSettings(savedSettings);
    syncSettingsUI();
  });
  document.getElementById('toggle-scanlines').addEventListener('click', () => {
    savedSettings.scanlines = !savedSettings.scanlines;
    window.storageManager.saveSettings(savedSettings);
    syncSettingsUI();
  });
  document.getElementById('toggle-shake').addEventListener('click', () => {
    savedSettings.screenShake = !savedSettings.screenShake;
    window.storageManager.saveSettings(savedSettings);
    syncSettingsUI();
  });
  document.getElementById('toggle-sfx').addEventListener('click', () => {
    savedSettings.sfx = !savedSettings.sfx;
    window.storageManager.saveSettings(savedSettings);
    syncSettingsUI();
  });
  document.getElementById('toggle-music').addEventListener('click', () => {
    savedSettings.music = !savedSettings.music;
    window.storageManager.saveSettings(savedSettings);
    syncSettingsUI();
  });

  document.getElementById('slider-sfx').addEventListener('input', (e) => {
    savedSettings.sfxVolume = parseInt(e.target.value, 10);
    window.storageManager.saveSettings(savedSettings);
    window.retroAudio.setSfxVolume(savedSettings.sfxVolume / 100);
  });
  document.getElementById('slider-music').addEventListener('input', (e) => {
    savedSettings.musicVolume = parseInt(e.target.value, 10);
    window.storageManager.saveSettings(savedSettings);
    window.retroAudio.setMusicVolume(savedSettings.musicVolume / 100);
  });

  document.querySelectorAll('#group-particles .arcade-option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      savedSettings.particles = btn.dataset.val;
      window.storageManager.saveSettings(savedSettings);
      syncSettingsUI();
    });
  });

  document.querySelectorAll('#group-speed .arcade-option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      savedSettings.baseSpeed = btn.dataset.val;
      window.storageManager.saveSettings(savedSettings);
      syncSettingsUI();
    });
  });

  document.getElementById('btn-clear-storage').addEventListener('click', () => {
    if (confirm('RESET ALL DATA INCLUDING UNLOCKED LEVELS & PREFERENCES?')) {
      window.storageManager.clearAllData();
      savedSettings = window.storageManager.getSettings();
      syncSettingsUI();
      showToast('ALL DATA RESET TO FACTORY DEFAULTS!');
    }
  });

  // --- Keyboard Controller ---
  window.addEventListener('keydown', (e) => {
    window.retroAudio.init();

    // Prevent default scrolling for arrow keys & space
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    // Gameplay Controls
    if (screens.game.classList.contains('active')) {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          game.handleInput(0, -1);
          window.retroAudio.playSnakeMove();
          break;

        case 'ArrowDown':
        case 's':
        case 'S':
          game.handleInput(0, 1);
          window.retroAudio.playSnakeMove();
          break;

        case 'ArrowLeft':
        case 'a':
        case 'A':
          game.handleInput(-1, 0);
          window.retroAudio.playSnakeMove();
          break;

        case 'ArrowRight':
        case 'd':
        case 'D':
          game.handleInput(1, 0);
          window.retroAudio.playSnakeMove();
          break;

        case ' ':
        case 'Escape':
          if (game.state === 'playing') {
            game.pause();
          } else if (game.state === 'paused') {
            modals.pause.classList.add('hidden');
            game.resume();
          }
          break;

        case 'r':
        case 'R':
          if (game.mode === 'levels') {
            launchLevelGame(selectedLevelId);
          } else {
            launchClassicGame();
          }
          break;
      }
      return;
    }

    // Title / Selector Screen navigation with keyboard
    if (screens.title.classList.contains('active')) {
      if (e.key === 'Enter' || e.key === ' ') {
        showScreen('modeSelect');
      }
    } else if (screens.snakeSelect.classList.contains('active')) {
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        snakeIndex = (snakeIndex - 1 + snakeKeys.length) % snakeKeys.length;
        window.retroAudio.playMenuMove();
        updateSnakeSelectorUI();
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        snakeIndex = (snakeIndex + 1) % snakeKeys.length;
        window.retroAudio.playMenuMove();
        updateSnakeSelectorUI();
      } else if (e.key === 'Enter') {
        document.getElementById('btn-select-snake').click();
      }
    } else if (screens.envSelect.classList.contains('active')) {
      if (e.key === 'ArrowLeft' || e.key === 'a') {
        envIndex = (envIndex - 1 + envKeys.length) % envKeys.length;
        window.retroAudio.playMenuMove();
        updateEnvSelectorUI();
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        envIndex = (envIndex + 1) % envKeys.length;
        window.retroAudio.playMenuMove();
        updateEnvSelectorUI();
      } else if (e.key === 'Enter') {
        document.getElementById('btn-select-env').click();
      }
    }
  });

  // --- Mobile Touch D-Pad Binding ---
  const bindTouch = (elemId, dirX, dirY) => {
    const el = document.getElementById(elemId);
    if (!el) return;
    const trigger = (e) => {
      e.preventDefault();
      window.retroAudio.init();
      game.handleInput(dirX, dirY);
      window.retroAudio.playSnakeMove();
    };
    el.addEventListener('pointerdown', trigger);
    el.addEventListener('touchstart', trigger, { passive: false });
  };

  bindTouch('btn-dpad-up', 0, -1);
  bindTouch('btn-dpad-down', 0, 1);
  bindTouch('btn-dpad-left', -1, 0);
  bindTouch('btn-dpad-right', 1, 0);

  document.getElementById('btn-touch-pause').addEventListener('click', () => {
    if (game.state === 'playing') game.pause();
    else if (game.state === 'paused') {
      modals.pause.classList.add('hidden');
      game.resume();
    }
  });

  document.getElementById('btn-touch-turbo').addEventListener('click', () => {
    // Temporary mini boost
    window.retroAudio.playTone(600, 'sawtooth', 0.08, 0.25, 0.01, 200);
    game.powerups.speed = 2500;
  });

  // Touch Swipe Handler on Canvas
  let touchStartX = 0;
  let touchStartY = 0;
  gameCanvas.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  gameCanvas.addEventListener('touchend', (e) => {
    if (e.changedTouches.length > 0) {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      if (Math.max(absDx, absDy) > 25) {
        if (absDx > absDy) {
          game.handleInput(dx > 0 ? 1 : -1, 0);
        } else {
          game.handleInput(0, dy > 0 ? 1 : -1);
        }
      }
    }
  }, { passive: true });

  // --- Title Screen Snake Mascot Loop ---
  function startTitleMascotLoop() {
    const mascotCanvas = document.getElementById('canvas-title-mascot');
    if (!mascotCanvas) return;
    const mctx = mascotCanvas.getContext('2d');
    let x = 0;
    let t = 0;

    const mascotLoop = () => {
      t += 16;
      x = (x + 1.2) % (mascotCanvas.width + 80);

      mctx.clearRect(0, 0, mascotCanvas.width, mascotCanvas.height);

      const snakeX = x - 50;
      const snakeY = 16 + Math.sin(t * 0.008) * 6;

      // Draw little pixel apple ahead of snake
      const appleX = (x + 40) % mascotCanvas.width;
      const appleY = 16 + Math.cos(t * 0.008) * 4;
      FOOD_TYPES.normal.draw(mctx, appleX - 6, appleY - 6, 12, t);

      // Draw 6-segment Classic Green Snake chasing apple
      const activeSkin = SNAKE_SKINS[currentSnakeId] || SNAKE_SKINS.classic;
      for (let i = 5; i >= 0; i--) {
        const segX = snakeX - i * 10;
        const segY = 16 + Math.sin((t * 0.008) - i * 0.3) * 6;
        if (segX >= -12 && segX <= mascotCanvas.width + 12) {
          activeSkin.draw(mctx, segX, segY, 12, i, i === 0, i === 5, { x: 1, y: 0 }, t);
        }
      }

      requestAnimationFrame(mascotLoop);
    };
    requestAnimationFrame(mascotLoop);
  }

  // --- Initial Launch Setup ---
  buildSnakeCarousel();
  buildEnvCarousel();
  startSnakePreviewLoop();
  startEnvPreviewLoop();
  startTitleMascotLoop();
  syncSettingsUI();
  game.init();

  // Show Title screen initially
  showScreen('title');
});
