/**
 * LOCAL STORAGE & PERSISTENCE MANAGER
 * Saves high scores, player preferences, unlocked campaign levels, and arcade stats.
 */
class RetroStorageManager {
  constructor() {
    this.STORAGE_KEY_SCORES = 'retro_snake_high_scores_v1';
    this.STORAGE_KEY_SETTINGS = 'retro_snake_settings_v1';
    this.STORAGE_KEY_PROGRESS = 'retro_snake_progress_v1';
    this.STORAGE_KEY_STATS = 'retro_snake_stats_v1';

    this.defaultSettings = {
      crt: true,
      scanlines: true,
      screenShake: true,
      particles: 'med', // 'low', 'med', 'high'
      sfx: true,
      music: true,
      sfxVolume: 80,
      musicVolume: 60,
      baseSpeed: 'normal', // 'casual', 'normal', 'turbo', 'insane'
      showDpad: 'auto', // 'auto', 'always', 'never'
      selectedSnake: 'classic',
      selectedEnv: 'arcade'
    };

    this.defaultHighScores = [
      { rank: 1, name: 'WYZUK', score: 98250, snake: 'royal', env: 'arcade', level: 10, date: '1995-08-08' },
      { rank: 2, name: 'RETRO', score: 72100, snake: 'classic', env: 'arcade', level: 9, date: '1995-08-01' },
      { rank: 3, name: 'VIPER', score: 58420, snake: 'cyber', env: 'cyber', level: 8, date: '1995-07-24' },
      { rank: 4, name: 'ARCADE', score: 42100, snake: 'gold', env: 'volcano', level: 7, date: '1995-07-15' },
      { rank: 5, name: 'COBRA', score: 31900, snake: 'red', env: 'desert', level: 6, date: '1995-06-30' },
      { rank: 6, name: 'SHADOW', score: 24500, snake: 'shadow', env: 'night', level: 5, date: '1995-06-18' },
      { rank: 7, name: 'GLITCH', score: 18200, snake: 'toxic', env: 'factory', level: 4, date: '1995-05-12' },
      { rank: 8, name: 'PIXEL', score: 12400, snake: 'blue', env: 'ice', level: 3, date: '1995-04-20' },
      { rank: 9, name: 'NOOB', score: 8500, snake: 'classic', env: 'forest', level: 2, date: '1995-03-05' },
      { rank: 10, name: 'GUEST', score: 5000, snake: 'classic', env: 'ocean', level: 1, date: '1995-01-01' }
    ];
  }

  // --- High Scores ---

  getHighScores() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY_SCORES);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {}
    return [...this.defaultHighScores];
  }

  saveHighScore(name, score, snake, env, level) {
    const scores = this.getHighScores();
    const entry = {
      rank: 1,
      name: (name || 'PLAYER').trim().toUpperCase().substring(0, 8),
      score: score,
      snake: snake || 'classic',
      env: env || 'arcade',
      level: level || 1,
      date: new Date().toISOString().split('T')[0]
    };

    scores.push(entry);
    scores.sort((a, b) => b.score - a.score);
    const top10 = scores.slice(0, 10);
    top10.forEach((item, idx) => {
      item.rank = idx + 1;
    });

    try {
      localStorage.setItem(this.STORAGE_KEY_SCORES, JSON.stringify(top10));
    } catch (e) {}

    return top10;
  }

  isHighScore(score) {
    const scores = this.getHighScores();
    if (scores.length < 10) return true;
    return score > scores[scores.length - 1].score;
  }

  getTopScore() {
    const scores = this.getHighScores();
    return scores.length > 0 ? scores[0].score : 0;
  }

  // --- Settings ---

  getSettings() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY_SETTINGS);
      if (data) {
        return { ...this.defaultSettings, ...JSON.parse(data) };
      }
    } catch (e) {}
    return { ...this.defaultSettings };
  }

  saveSettings(settings) {
    try {
      localStorage.setItem(this.STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch (e) {}
  }

  // --- Campaign Level Progress ---

  getUnlockedLevels() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY_PROGRESS);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {}
    return [1]; // Level 1 is always unlocked
  }

  unlockLevel(levelId) {
    const levels = this.getUnlockedLevels();
    if (!levels.includes(levelId)) {
      levels.push(levelId);
      levels.sort((a, b) => a - b);
      try {
        localStorage.setItem(this.STORAGE_KEY_PROGRESS, JSON.stringify(levels));
      } catch (e) {}
    }
  }

  // --- Reset All Data ---

  clearAllData() {
    try {
      localStorage.removeItem(this.STORAGE_KEY_SCORES);
      localStorage.removeItem(this.STORAGE_KEY_SETTINGS);
      localStorage.removeItem(this.STORAGE_KEY_PROGRESS);
      localStorage.removeItem(this.STORAGE_KEY_STATS);
    } catch (e) {}
  }
}

window.storageManager = new RetroStorageManager();
