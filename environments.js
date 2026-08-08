/**
 * RETRO ENVIRONMENTS ENGINE
 * 10 Distinct handcrafted game environments with unique backgrounds, grids, borders, walls, and lighting.
 */
const ENVIRONMENTS = {
  arcade: {
    id: 'arcade',
    name: 'ARCADE 1995',
    desc: 'Classic black arcade screen with phosphorescent neon green grid matrix and CRT phosphor bloom.',
    atmo: 'PHOSPHOR GREEN',
    particles: 'SCAN DUST',
    lighting: '80s CRT',
    bgColor: '#080d14',
    gridColor: 'rgba(57, 255, 20, 0.07)',
    borderColor: '#39ff14',
    borderInner: '#113318',
    wallColor: '#24583b',
    wallPattern: 'grid',
    drawBackground(ctx, width, height, time) {
      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, width, height);
    },
    drawBorder(ctx, width, height, time) {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);

      ctx.strokeStyle = this.borderInner;
      ctx.lineWidth = 2;
      ctx.strokeRect(6, 6, width - 12, height - 12);
    }
  },

  forest: {
    id: 'forest',
    name: 'PIXEL FOREST',
    desc: 'Mystical overgrown 16-bit woodland filled with lush mossy ruins, canopy foliage, and spore dust.',
    atmo: 'VERDANT CANOPY',
    particles: 'POLLEN SPORES',
    lighting: 'DAPPLING SUN',
    bgColor: '#0b190e',
    gridColor: 'rgba(100, 221, 23, 0.06)',
    borderColor: '#43a047',
    borderInner: '#1b5e20',
    wallColor: '#2e7d32',
    wallPattern: 'wood',
    drawBackground(ctx, width, height, time) {
      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, width, height);

      // Subtle grass pixel clusters
      ctx.fillStyle = '#143019';
      for (let i = 0; i < 15; i++) {
        const gx = ((i * 137) % width);
        const gy = ((i * 243) % height);
        ctx.fillRect(gx, gy, 4, 4);
      }
    },
    drawBorder(ctx, width, height, time) {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);

      // Vine pixel corners
      ctx.fillStyle = '#76ff03';
      ctx.fillRect(4, 4, 8, 8);
      ctx.fillRect(width - 12, 4, 8, 8);
      ctx.fillRect(4, height - 12, 8, 8);
      ctx.fillRect(width - 12, height - 12, 8, 8);
    }
  },

  desert: {
    id: 'desert',
    name: 'ANCIENT DUNES',
    desc: 'Sun-baked arid desert with ancient sandstone monoliths, pyramid glyphs, and swirling sand winds.',
    atmo: 'AMBER SANDS',
    particles: 'DUST DEVILS',
    lighting: 'HEAT HAZE',
    bgColor: '#1a140a',
    gridColor: 'rgba(255, 179, 0, 0.06)',
    borderColor: '#ffb300',
    borderInner: '#e65100',
    wallColor: '#d78e34',
    wallPattern: 'sandstone',
    drawBackground(ctx, width, height, time) {
      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, width, height);

      // Distant pixel sand dune waves
      ctx.fillStyle = '#261b0c';
      ctx.fillRect(0, height - 30, width, 30);
    },
    drawBorder(ctx, width, height, time) {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);
    }
  },

  ice: {
    id: 'ice',
    name: 'GLACIAL PEAKS',
    desc: 'Freezing arctic tundra carved from crystalline ice blocks, with swirling blizzard snowflakes.',
    atmo: 'SUB-ZERO BLIZZARD',
    particles: 'SNOW CRYSTALS',
    lighting: 'FROST REFLECTION',
    bgColor: '#06131c',
    gridColor: 'rgba(0, 229, 255, 0.08)',
    borderColor: '#00e5ff',
    borderInner: '#006064',
    wallColor: '#4dd0e1',
    wallPattern: 'ice',
    drawBackground(ctx, width, height, time) {
      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, width, height);
    },
    drawBorder(ctx, width, height, time) {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);

      // Frost spikes in corners
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, 4, 6, 2);
      ctx.fillRect(4, 4, 2, 6);
    }
  },

  volcano: {
    id: 'volcano',
    name: 'MAGMA CHAMBER',
    desc: 'Subterranean lava caldera with jagged obsidian walls, magma rivers, and drifting volcanic embers.',
    atmo: 'MOLTEN OBSIDIAN',
    particles: 'RISING EMBERS',
    lighting: 'LAVA GLOW',
    bgColor: '#160805',
    gridColor: 'rgba(255, 61, 0, 0.08)',
    borderColor: '#ff3d00',
    borderInner: '#bf360c',
    wallColor: '#8d2910',
    wallPattern: 'magma',
    drawBackground(ctx, width, height, time) {
      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, width, height);

      // Lava pulse vein
      const lavaAlpha = 0.05 + 0.03 * Math.sin(time * 0.003);
      ctx.fillStyle = `rgba(255, 87, 34, ${lavaAlpha})`;
      ctx.fillRect(0, 0, width, height);
    },
    drawBorder(ctx, width, height, time) {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);
    }
  },

  space: {
    id: 'space',
    name: 'DEEP COSMOS',
    desc: 'Infinite outer void adorned with twinkling constellations, nebula auroras, and drifting stardust.',
    atmo: 'ZERO GRAVITY',
    particles: 'STAR DUST',
    lighting: 'COSMIC AURORA',
    bgColor: '#03050c',
    gridColor: 'rgba(124, 77, 255, 0.06)',
    borderColor: '#7c4dff',
    borderInner: '#311b92',
    wallColor: '#512da8',
    wallPattern: 'metal',
    drawBackground(ctx, width, height, time) {
      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, width, height);
    },
    drawBorder(ctx, width, height, time) {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);
    }
  },

  cyber: {
    id: 'cyber',
    name: 'SYNTHWAVE 84',
    desc: 'Vibrant cyberpunk metropolis with neon magenta skyline, glowing wireframes, and digital pulse.',
    atmo: 'RETRO CYBER',
    particles: 'NEON MATRIX',
    lighting: 'SYNTH GLOW',
    bgColor: '#0d041a',
    gridColor: 'rgba(255, 0, 128, 0.08)',
    borderColor: '#ff007f',
    borderInner: '#00f0ff',
    wallColor: '#c2185b',
    wallPattern: 'neon',
    drawBackground(ctx, width, height, time) {
      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, width, height);

      // Synth Horizon Gradient
      const grad = ctx.createLinearGradient(0, height - 80, 0, height);
      grad.addColorStop(0, 'rgba(255, 0, 128, 0)');
      grad.addColorStop(1, 'rgba(255, 0, 128, 0.12)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, height - 80, width, 80);
    },
    drawBorder(ctx, width, height, time) {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);

      ctx.strokeStyle = this.borderInner;
      ctx.lineWidth = 1;
      ctx.strokeRect(5, 5, width - 10, height - 10);
    }
  },

  ocean: {
    id: 'ocean',
    name: 'ABYSSAL REEF',
    desc: 'Deep underwater reef with gentle ocean current ripples, rising air bubbles, and aquatic teal glow.',
    atmo: 'UNDERWATER OCEAN',
    particles: 'BUBBLE STREAMS',
    lighting: 'AQUA REFRACT',
    bgColor: '#04111d',
    gridColor: 'rgba(0, 188, 212, 0.07)',
    borderColor: '#00bcd4',
    borderInner: '#006064',
    wallColor: '#00838f',
    wallPattern: 'coral',
    drawBackground(ctx, width, height, time) {
      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, width, height);
    },
    drawBorder(ctx, width, height, time) {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);
    }
  },

  night: {
    id: 'night',
    name: 'MIDNIGHT CASTLE',
    desc: 'Gothic slate courtyard illuminated only by the pale full moon, wandering fog, and dancing fireflies.',
    atmo: 'MOONLIT MIST',
    particles: 'FIREFLIES',
    lighting: 'LUNAR SHINE',
    bgColor: '#090a12',
    gridColor: 'rgba(179, 136, 255, 0.05)',
    borderColor: '#b388ff',
    borderInner: '#311b92',
    wallColor: '#4527a0',
    wallPattern: 'stone',
    drawBackground(ctx, width, height, time) {
      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, width, height);
    },
    drawBorder(ctx, width, height, time) {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);
    }
  },

  factory: {
    id: 'factory',
    name: 'INDUSTRIAL SECTOR',
    desc: 'Heavy machinery complex with steel plates, hazard caution stripes, steam pipes, and hot sparks.',
    atmo: 'HAZARD STEEL',
    particles: 'STEAM & SPARKS',
    lighting: 'WARNING SIREN',
    bgColor: '#121417',
    gridColor: 'rgba(255, 145, 0, 0.07)',
    borderColor: '#ff9100',
    borderInner: '#37474f',
    wallColor: '#546e7a',
    wallPattern: 'hazard',
    drawBackground(ctx, width, height, time) {
      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, width, height);
    },
    drawBorder(ctx, width, height, time) {
      // Industrial Hazard Stripe Border
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);

      ctx.fillStyle = '#ffd600';
      ctx.fillRect(4, 4, 12, 4);
      ctx.fillRect(width - 16, 4, 12, 4);
      ctx.fillRect(4, height - 8, 12, 4);
      ctx.fillRect(width - 16, height - 8, 12, 4);
    }
  }
};

window.ENVIRONMENTS = ENVIRONMENTS;
