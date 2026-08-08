/**
 * RETRO PARTICLE & FLOATING TEXT ENGINE
 * High-performance 2D Canvas particle system running at 60 FPS.
 * Provides custom atmospheric effects, snake trails, food explosions, and floating popups.
 */
class RetroParticleEngine {
  constructor() {
    this.particles = [];
    this.popups = [];
    this.ambientParticles = [];
    this.particleDensity = 'med'; // 'low', 'med', 'high'
  }

  setDensity(level) {
    this.particleDensity = level;
  }

  getMultiplier() {
    if (this.particleDensity === 'low') return 0.4;
    if (this.particleDensity === 'high') return 1.6;
    return 1.0;
  }

  clear() {
    this.particles = [];
    this.popups = [];
    this.ambientParticles = [];
  }

  initAmbient(envId, width, height) {
    this.ambientParticles = [];
    const count = Math.floor(35 * this.getMultiplier());

    for (let i = 0; i < count; i++) {
      this.ambientParticles.push(this.createAmbientParticle(envId, width, height, true));
    }
  }

  createAmbientParticle(envId, width, height, randomY = false) {
    const startY = randomY ? Math.random() * height : height + 5;
    const startX = Math.random() * width;

    let p = {
      x: startX,
      y: startY,
      size: 2,
      vx: 0,
      vy: 0,
      alpha: 1,
      color: '#39ff14',
      life: 1,
      type: envId
    };

    switch (envId) {
      case 'ice':
        p.color = Math.random() > 0.4 ? '#e0f7fa' : '#80deea';
        p.size = Math.random() > 0.6 ? 3 : 2;
        p.vx = (Math.random() - 0.5) * 0.8 + 0.4;
        p.vy = Math.random() * 0.8 + 0.5;
        p.y = randomY ? Math.random() * height : -5;
        break;

      case 'volcano':
        p.color = Math.random() > 0.5 ? '#ff3d00' : '#ffea00';
        p.size = Math.random() > 0.5 ? 3 : 2;
        p.vx = (Math.random() - 0.5) * 0.7;
        p.vy = -(Math.random() * 0.9 + 0.5);
        p.y = randomY ? Math.random() * height : height + 5;
        break;

      case 'space':
        p.color = Math.random() > 0.3 ? '#ffffff' : '#00e5ff';
        p.size = Math.random() > 0.8 ? 3 : (Math.random() > 0.4 ? 2 : 1);
        p.vx = 0;
        p.vy = 0;
        p.twinkle = Math.random() * Math.PI * 2;
        p.twinkleSpeed = Math.random() * 0.05 + 0.02;
        break;

      case 'cyber':
        p.color = Math.random() > 0.5 ? '#00f0ff' : '#ff007f';
        p.size = Math.random() > 0.5 ? 3 : 2;
        p.vx = (Math.random() - 0.5) * 0.6;
        p.vy = (Math.random() - 0.5) * 0.6;
        break;

      case 'ocean':
        p.color = '#4fc3f7';
        p.size = Math.random() > 0.7 ? 4 : 2;
        p.vx = Math.sin(Math.random() * 5) * 0.4;
        p.vy = -(Math.random() * 0.7 + 0.4);
        p.y = randomY ? Math.random() * height : height + 5;
        break;

      case 'forest':
        p.color = Math.random() > 0.5 ? '#76ff03' : '#aeea00';
        p.size = 2;
        p.vx = (Math.random() - 0.5) * 0.5;
        p.vy = Math.sin(Math.random() * 3) * 0.4;
        break;

      case 'desert':
        p.color = Math.random() > 0.4 ? '#ffd54f' : '#ffb74d';
        p.size = 2;
        p.vx = Math.random() * 1.2 + 0.5;
        p.vy = (Math.random() - 0.5) * 0.3;
        p.x = randomY ? Math.random() * width : -5;
        break;

      case 'night':
        p.color = Math.random() > 0.6 ? '#69f0ae' : '#b388ff';
        p.size = Math.random() > 0.5 ? 3 : 2;
        p.vx = (Math.random() - 0.5) * 0.4;
        p.vy = (Math.random() - 0.5) * 0.4;
        break;

      case 'factory':
        p.color = Math.random() > 0.6 ? '#ff9100' : '#b0bec5';
        p.size = Math.random() > 0.5 ? 3 : 2;
        p.vx = (Math.random() - 0.5) * 0.5;
        p.vy = -(Math.random() * 0.8 + 0.3);
        p.y = randomY ? Math.random() * height : height + 5;
        break;

      case 'arcade':
      default:
        p.color = '#39ff14';
        p.size = 2;
        p.vx = 0;
        p.vy = Math.random() * 0.4 + 0.2;
        p.y = randomY ? Math.random() * height : -5;
        break;
    }

    return p;
  }

  // --- Particle Emitter Actions ---

  spawnFoodBurst(x, y, color = '#ff3344', count = 16) {
    const burstCount = Math.floor(count * this.getMultiplier());
    for (let i = 0; i < burstCount; i++) {
      const angle = (Math.PI * 2 * i) / burstCount + (Math.random() * 0.4 - 0.2);
      const speed = Math.random() * 2.8 + 1.2;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() > 0.4 ? 4 : 2,
        color: color,
        alpha: 1,
        life: 1.0,
        decay: Math.random() * 0.035 + 0.02
      });
    }
  }

  spawnSnakeTrail(x, y, color = '#39ff14', size = 3) {
    if (this.particleDensity === 'low' && Math.random() > 0.3) return;
    this.particles.push({
      x: x + (Math.random() * 4 - 2),
      y: y + (Math.random() * 4 - 2),
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: size,
      color: color,
      alpha: 0.8,
      life: 0.8,
      decay: 0.05
    });
  }

  spawnCrashExplosion(x, y) {
    const colors = ['#ff3344', '#ffea00', '#ffffff', '#ff9100'];
    const count = Math.floor(35 * this.getMultiplier());
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4.5 + 1.5;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() > 0.5 ? 5 : 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        life: 1.2,
        decay: Math.random() * 0.025 + 0.015
      });
    }
  }

  spawnLevelClearCelebration(width, height) {
    const colors = ['#39ff14', '#00f0ff', '#ffd700', '#ff007f', '#ffffff'];
    const count = Math.floor(50 * this.getMultiplier());
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: width / 2 + (Math.random() * 200 - 100),
        y: height / 2 + (Math.random() * 200 - 100),
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        size: Math.random() > 0.5 ? 4 : 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        life: 1.5,
        decay: 0.018
      });
    }
  }

  // --- Floating Text Popups ---

  addPopup(text, x, y, color = '#ffd700', scale = 1.0) {
    this.popups.push({
      text: text,
      x: x,
      y: y,
      vy: -1.2,
      color: color,
      alpha: 1.0,
      life: 1.0,
      decay: 0.025,
      scale: scale
    });
  }

  // --- Update & Render Loop ---

  update(width, height, envId) {
    // 1. Update regular burst particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      p.alpha = Math.max(0, p.life);

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // 2. Update popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.y += pop.vy;
      pop.life -= pop.decay;
      pop.alpha = Math.max(0, pop.life);

      if (pop.life <= 0) {
        this.popups.splice(i, 1);
      }
    }

    // 3. Update ambient particles
    for (let i = 0; i < this.ambientParticles.length; i++) {
      const ap = this.ambientParticles[i];
      ap.x += ap.vx;
      ap.y += ap.vy;

      if (ap.type === 'space' && ap.twinkle !== undefined) {
        ap.twinkle += ap.twinkleSpeed;
        ap.alpha = 0.3 + 0.7 * Math.abs(Math.sin(ap.twinkle));
      }

      // Wrap around bounds
      if (ap.x < -10) ap.x = width + 5;
      if (ap.x > width + 10) ap.x = -5;
      if (ap.y < -10) ap.y = height + 5;
      if (ap.y > height + 10) ap.y = -5;
    }
  }

  render(ctx) {
    // Render Ambient Particles first
    for (let i = 0; i < this.ambientParticles.length; i++) {
      const ap = this.ambientParticles[i];
      ctx.fillStyle = ap.color;
      ctx.globalAlpha = ap.alpha * 0.7;
      ctx.fillRect(Math.floor(ap.x), Math.floor(ap.y), ap.size, ap.size);
    }

    // Render Event / Burst Particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }

    // Render Floating Text Popups
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < this.popups.length; i++) {
      const pop = this.popups[i];
      ctx.globalAlpha = pop.alpha;
      ctx.fillStyle = '#000000';
      ctx.fillText(pop.text, Math.floor(pop.x) + 2, Math.floor(pop.y) + 2);

      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.floor(pop.x), Math.floor(pop.y));
    }

    ctx.globalAlpha = 1.0;
  }
}

window.particleEngine = new RetroParticleEngine();
