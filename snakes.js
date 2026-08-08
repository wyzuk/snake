/**
 * RETRO SNAKE SKINS CATALOG & PIXEL ART RENDERING SYSTEM
 * 10 Distinct handcrafted snakes with unique heads, bodies, tails, color palettes, and animations.
 */
const SNAKE_SKINS = {
  classic: {
    id: 'classic',
    name: 'CLASSIC',
    subtitle: 'THE ORIGINAL',
    desc: 'The timeless green arcade snake that started the entire phenomenon in retro gaming history.',
    primary: '#39ff14',
    secondary: '#1ea60a',
    accent: '#0d5c05',
    eye: '#ffffff',
    pupil: '#000000',
    trail: '#39ff14',
    rarity: 'ORIGINAL',
    draw(ctx, x, y, size, idx, isHead, isTail, dir, time) {
      ctx.fillStyle = isHead ? '#4eff2e' : (idx % 2 === 0 ? this.primary : this.secondary);
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

      // Pixel Inset Highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fillRect(x + 2, y + 2, size - 4, 2);

      if (isHead) {
        drawRetroEyes(ctx, x, y, size, dir, this.eye, this.pupil);
      }
    }
  },

  red: {
    id: 'red',
    name: 'RED INFERNO',
    subtitle: 'THE AGGRESSOR',
    desc: 'A menacing crimson arcade viper with fiery yellow glowing eyes and sharp angular scales.',
    primary: '#ff3344',
    secondary: '#b31221',
    accent: '#ffea00',
    eye: '#ffea00',
    pupil: '#550000',
    trail: '#ff3344',
    rarity: 'ARCADE',
    draw(ctx, x, y, size, idx, isHead, isTail, dir, time) {
      ctx.fillStyle = idx % 2 === 0 ? this.primary : this.secondary;
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

      // Pixel scale cross
      ctx.fillStyle = '#ff8899';
      ctx.fillRect(x + Math.floor(size / 2) - 1, y + 2, 2, size - 4);

      if (isHead) {
        ctx.fillStyle = '#ff6677';
        ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
        drawRetroEyes(ctx, x, y, size, dir, this.eye, this.pupil);
      }
    }
  },

  blue: {
    id: 'blue',
    name: 'COBALT SURGE',
    subtitle: 'ELECTRIC NEON',
    desc: 'Powered by high-voltage neon capacitors. Radiates an electric cyan aura across the grid.',
    primary: '#00f0ff',
    secondary: '#0088cc',
    accent: '#ffffff',
    eye: '#ffffff',
    pupil: '#002244',
    trail: '#00f0ff',
    rarity: 'CYBER',
    draw(ctx, x, y, size, idx, isHead, isTail, dir, time) {
      ctx.fillStyle = idx % 2 === 0 ? this.primary : this.secondary;
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

      // Electric core pixel
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + Math.floor(size / 2) - 1, y + Math.floor(size / 2) - 1, 2, 2);

      if (isHead) {
        drawRetroEyes(ctx, x, y, size, dir, this.eye, this.pupil);
      }
    }
  },

  gold: {
    id: 'gold',
    name: 'MIDAS GOLD',
    subtitle: 'ROYAL TREASURE',
    desc: 'Forged from solid arcade gold coins. Shimmers with brilliant sparkles with every step.',
    primary: '#ffd700',
    secondary: '#d4af37',
    accent: '#ffffff',
    eye: '#ffffff',
    pupil: '#7a5a00',
    trail: '#ffd700',
    rarity: 'LEGENDARY',
    draw(ctx, x, y, size, idx, isHead, isTail, dir, time) {
      const shimmer = Math.sin(time * 0.008 + idx * 0.4) > 0.3;
      ctx.fillStyle = shimmer ? '#fff275' : (idx % 2 === 0 ? this.primary : this.secondary);
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

      // Gold border trim
      ctx.strokeStyle = '#996515';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3);

      if (isHead) {
        drawRetroEyes(ctx, x, y, size, dir, this.eye, this.pupil);
      }
    }
  },

  ghost: {
    id: 'ghost',
    name: 'PHANTASM',
    subtitle: 'ETHEREAL WRAITH',
    desc: 'A translucent specter wandering from the spirit realm. Slides effortlessly through the shadows.',
    primary: '#b388ff',
    secondary: '#7c4dff',
    accent: '#e040fb',
    eye: '#00f0ff',
    pupil: '#ffffff',
    trail: '#b388ff',
    rarity: 'MYSTIC',
    draw(ctx, x, y, size, idx, isHead, isTail, dir, time) {
      const alpha = 0.5 + 0.3 * Math.sin(time * 0.005 + idx * 0.3);
      ctx.save();
      ctx.globalAlpha = Math.max(0.35, Math.min(1.0, alpha));

      ctx.fillStyle = idx % 2 === 0 ? this.primary : this.secondary;
      ctx.fillRect(x + 2, y + 2, size - 4, size - 4);

      if (isHead) {
        drawRetroEyes(ctx, x, y, size, dir, this.eye, this.pupil);
      }
      ctx.restore();
    }
  },

  cyber: {
    id: 'cyber',
    name: 'SYNTH MATRIX',
    subtitle: 'NEON PROTOCOL',
    desc: 'Constructed inside a 1980s mainframe. Flashes magenta and cyan wireframe scanlines.',
    primary: '#ff007f',
    secondary: '#00f0ff',
    accent: '#ffffff',
    eye: '#00f0ff',
    pupil: '#ff007f',
    trail: '#ff007f',
    rarity: 'CYBER',
    draw(ctx, x, y, size, idx, isHead, isTail, dir, time) {
      ctx.fillStyle = '#0f051d';
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

      // Neon Wireframe Box
      ctx.strokeStyle = idx % 2 === 0 ? this.primary : this.secondary;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);

      if (isHead) {
        drawRetroEyes(ctx, x, y, size, dir, this.eye, this.pupil);
      }
    }
  },

  toxic: {
    id: 'toxic',
    name: 'BIO-HAZARD',
    subtitle: 'RADIOACTIVE ACID',
    desc: 'Mutated in glowing radioactive waste barrels. Drips sizzling toxic neon acid.',
    primary: '#76ff03',
    secondary: '#33691e',
    accent: '#eeff41',
    eye: '#eeff41',
    pupil: '#1b5e20',
    trail: '#76ff03',
    rarity: 'HAZARD',
    draw(ctx, x, y, size, idx, isHead, isTail, dir, time) {
      ctx.fillStyle = idx % 2 === 0 ? this.primary : this.secondary;
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

      // Acid bubble
      if ((idx + Math.floor(time * 0.003)) % 3 === 0) {
        ctx.fillStyle = this.accent;
        ctx.fillRect(x + 3, y + 3, 3, 3);
      }

      if (isHead) {
        drawRetroEyes(ctx, x, y, size, dir, this.eye, this.pupil);
      }
    }
  },

  fire: {
    id: 'fire',
    name: 'MAGMA SERPENT',
    subtitle: 'INFERNO DRAKE',
    desc: 'Born inside active volcanic vents. Its scales burn with blazing molten magma and embers.',
    primary: '#ff5722',
    secondary: '#d84315',
    accent: '#ffeb3b',
    eye: '#ffeb3b',
    pupil: '#bf360c',
    trail: '#ff5722',
    rarity: 'INFERNO',
    draw(ctx, x, y, size, idx, isHead, isTail, dir, time) {
      const flicker = Math.sin(time * 0.01 + idx * 0.5);
      ctx.fillStyle = flicker > 0 ? '#ff7043' : (idx % 2 === 0 ? this.primary : this.secondary);
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

      // Magma core
      ctx.fillStyle = '#ffeb3b';
      ctx.fillRect(x + 4, y + 4, size - 8, size - 8);

      if (isHead) {
        drawRetroEyes(ctx, x, y, size, dir, this.eye, this.pupil);
      }
    }
  },

  shadow: {
    id: 'shadow',
    name: 'VOID STALKER',
    subtitle: 'DARK ABYSS',
    desc: 'A pitch-black entity emerging from the deepest void, with piercing crimson eyes that hunt in the dark.',
    primary: '#121216',
    secondary: '#1c1d24',
    accent: '#ff1744',
    eye: '#ff1744',
    pupil: '#ffffff',
    trail: '#303040',
    rarity: 'VOID',
    draw(ctx, x, y, size, idx, isHead, isTail, dir, time) {
      ctx.fillStyle = idx % 2 === 0 ? this.primary : this.secondary;
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

      // Dark aura border
      ctx.strokeStyle = '#2d2d3a';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3);

      if (isHead) {
        drawRetroEyes(ctx, x, y, size, dir, this.eye, this.pupil);
      }
    }
  },

  royal: {
    id: 'royal',
    name: 'CROWN MONARCH',
    subtitle: 'IMPERIAL DYNASTY',
    desc: 'Draped in regal imperial purple and crowned in arcade gold. The undisputed king of the grid.',
    primary: '#9c27b0',
    secondary: '#6a1b9a',
    accent: '#ffd700',
    eye: '#ffd700',
    pupil: '#4a148c',
    trail: '#9c27b0',
    rarity: 'ROYAL',
    draw(ctx, x, y, size, idx, isHead, isTail, dir, time) {
      ctx.fillStyle = idx % 2 === 0 ? this.primary : this.secondary;
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

      // Royal Gold Stud
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(x + Math.floor(size / 2) - 1, y + Math.floor(size / 2) - 1, 2, 2);

      if (isHead) {
        drawRetroEyes(ctx, x, y, size, dir, this.eye, this.pupil);
        // Draw Pixel Crown on top
        drawCrown(ctx, x, y, size, dir);
      }
    }
  }
};

/**
 * Helper to render directional pixel-art eyes for snake heads
 */
function drawRetroEyes(ctx, x, y, size, dir, eyeColor, pupilColor) {
  const eyeSize = 3;
  let e1x, e1y, e2x, e2y;

  if (dir.x === 1) { // Moving Right
    e1x = x + size - 5; e1y = y + 3;
    e2x = x + size - 5; e2y = y + size - 6;
  } else if (dir.x === -1) { // Moving Left
    e1x = x + 2; e1y = y + 3;
    e2x = x + 2; e2y = y + size - 6;
  } else if (dir.y === -1) { // Moving Up
    e1x = x + 3; e1y = y + 2;
    e2x = x + size - 6; e2y = y + 2;
  } else { // Moving Down / Default
    e1x = x + 3; e1y = y + size - 5;
    e2x = x + size - 6; e2y = y + size - 5;
  }

  // White/Glow Eyeball
  ctx.fillStyle = eyeColor;
  ctx.fillRect(e1x, e1y, eyeSize, eyeSize);
  ctx.fillRect(e2x, e2y, eyeSize, eyeSize);

  // Pupil Pixel
  ctx.fillStyle = pupilColor;
  ctx.fillRect(e1x + (dir.x > 0 ? 1 : 0), e1y + (dir.y > 0 ? 1 : 0), 2, 2);
  ctx.fillRect(e2x + (dir.x > 0 ? 1 : 0), e2y + (dir.y > 0 ? 1 : 0), 2, 2);
}

/**
 * Draw Crown on Snake Monarch
 */
function drawCrown(ctx, x, y, size, dir) {
  ctx.fillStyle = '#ffd700';
  const cx = x + Math.floor(size / 2) - 4;
  const cy = y - 3;
  ctx.fillRect(cx, cy + 2, 8, 2);
  ctx.fillRect(cx, cy, 2, 2);
  ctx.fillRect(cx + 3, cy - 1, 2, 3);
  ctx.fillRect(cx + 6, cy, 2, 2);
}

window.SNAKE_SKINS = SNAKE_SKINS;
