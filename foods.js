/**
 * RETRO FOOD & POWERUP ENGINE
 * 6 Unique food items with custom pixel art, pulsing animations, sparkle bursts, and special abilities.
 */
const FOOD_TYPES = {
  normal: {
    id: 'normal',
    name: 'NORMAL APPLE',
    points: 10,
    grow: 1,
    color: '#ff3344',
    leafColor: '#76ff03',
    draw(ctx, x, y, size, time) {
      const pulse = Math.sin(time * 0.008) * 1.5;
      const ox = x + 1;
      const oy = y + 1;
      const s = size - 2;

      // Red Apple Body
      ctx.fillStyle = this.color;
      ctx.fillRect(ox, oy + 2, s, s - 2);
      ctx.fillRect(ox + 1, oy + 1, s - 2, s);

      // Pixel Highlight
      ctx.fillStyle = '#ff8899';
      ctx.fillRect(ox + 2, oy + 2, 2, 2);

      // Green Leaf Stem
      ctx.fillStyle = this.leafColor;
      ctx.fillRect(ox + Math.floor(s / 2), oy - 1, 2, 2);
    }
  },

  gold: {
    id: 'gold',
    name: 'GOLDEN CHALICE',
    points: 50,
    grow: 2,
    color: '#ffd700',
    accentColor: '#ffffff',
    draw(ctx, x, y, size, time) {
      const ox = x + 1;
      const oy = y + 1;
      const s = size - 2;

      // Shimmering Golden Apple / Chalice
      const shimmer = Math.sin(time * 0.012) > 0.4;
      ctx.fillStyle = shimmer ? '#ffffff' : this.color;
      ctx.fillRect(ox + 1, oy + 1, s - 2, s - 2);

      // Gold Inset Border
      ctx.fillStyle = '#b78103';
      ctx.fillRect(ox + 2, oy + 2, s - 4, s - 4);

      // Sparkle Core
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + Math.floor(s / 2) - 1, oy + Math.floor(s / 2) - 1, 2, 2);
    }
  },

  speed: {
    id: 'speed',
    name: 'TURBO CHILI',
    points: 20,
    grow: 1,
    durationMs: 7000,
    color: '#ff9100',
    draw(ctx, x, y, size, time) {
      const ox = x + 1;
      const oy = y + 1;
      const s = size - 2;

      // Lightning / Chili Flame
      ctx.fillStyle = this.color;
      ctx.fillRect(ox + 2, oy, 3, s);
      ctx.fillRect(ox + 4, oy + 3, 3, s - 3);

      ctx.fillStyle = '#ffff00';
      ctx.fillRect(ox + 3, oy + 2, 2, s - 4);
    }
  },

  slow: {
    id: 'slow',
    name: 'FREEZE BERRY',
    points: 20,
    grow: 1,
    durationMs: 7000,
    color: '#00e5ff',
    draw(ctx, x, y, size, time) {
      const ox = x + 1;
      const oy = y + 1;
      const s = size - 2;

      // Ice Crystal Snowflake
      ctx.fillStyle = this.color;
      ctx.fillRect(ox + Math.floor(s / 2) - 1, oy, 2, s);
      ctx.fillRect(ox, oy + Math.floor(s / 2) - 1, s, 2);

      // Diagonal tips
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + 2, oy + 2, 2, 2);
      ctx.fillRect(ox + s - 4, oy + 2, 2, 2);
      ctx.fillRect(ox + 2, oy + s - 4, 2, 2);
      ctx.fillRect(ox + s - 4, oy + s - 4, 2, 2);
    }
  },

  ghost: {
    id: 'ghost',
    name: 'PHANTOM ORB',
    points: 30,
    grow: 1,
    durationMs: 6500,
    color: '#b388ff',
    draw(ctx, x, y, size, time) {
      const ox = x + 1;
      const oy = y + 1;
      const s = size - 2;

      const alpha = 0.5 + 0.4 * Math.sin(time * 0.009);
      ctx.save();
      ctx.globalAlpha = Math.max(0.4, Math.min(1.0, alpha));

      ctx.fillStyle = this.color;
      ctx.fillRect(ox + 1, oy + 1, s - 2, s - 2);

      // Ghost Eyes
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(ox + 3, oy + 3, 2, 2);
      ctx.fillRect(ox + s - 5, oy + 3, 2, 2);

      ctx.restore();
    }
  },

  bonus: {
    id: 'bonus',
    name: 'ARCADE STAR',
    points: 100,
    grow: 2,
    lifetimeMs: 9000,
    color: '#ffea00',
    draw(ctx, x, y, size, time, timeLeftRatio = 1) {
      const ox = x + 1;
      const oy = y + 1;
      const s = size - 2;

      // Star shape
      ctx.fillStyle = this.color;
      ctx.fillRect(ox + Math.floor(s / 2) - 1, oy, 2, s);
      ctx.fillRect(ox, oy + Math.floor(s / 2) - 1, s, 2);
      ctx.fillRect(ox + 2, oy + 2, s - 4, s - 4);

      // White center
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + Math.floor(s / 2) - 1, oy + Math.floor(s / 2) - 1, 2, 2);

      // Circular countdown ring indicator
      if (timeLeftRatio < 0.99) {
        ctx.strokeStyle = '#ff3344';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(
          ox + Math.floor(s / 2),
          oy + Math.floor(s / 2),
          Math.floor(size / 2) + 1,
          0,
          Math.PI * 2 * timeLeftRatio
        );
        ctx.stroke();
      }
    }
  }
};

window.FOOD_TYPES = FOOD_TYPES;
