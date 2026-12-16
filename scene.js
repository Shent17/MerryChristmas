/**
 * 3D Interactive Christmas Particle Wonderland Engine (Zero-dependency Canvas 2D)
 * Features:
 * - Pre-baked glow sprite atlas for silky 60fps 2500+ additive 3D bokeh particles
 * - Smooth spring morphing: Christmas Tree <-> 3D Starlight Heart <-> Cosmic Spiral
 * - Drag-to-orbit with inertia, wheel zoom, mouse parallax & stardust cursor trail
 * - Aurora Borealis curtains, twinkling stars, shooting stars, interactive 3D snow
 * - Click sky for multi-style fireworks, click tree for light wave, click top star for magic burst
 */
(function (global) {
  'use strict';

  const THEMES = [
    {
      id: 'classic',
      name: '经典金绿',
      skyTop: '#020612',
      skyMid: '#071526',
      skyBottom: '#0d1e2e',
      auroraA: 'rgba(34, 197, 148, 0.16)',
      auroraB: 'rgba(245, 198, 92, 0.11)',
      foliage: ['#16a34a', '#22c55e', '#34d399', '#10b981', '#059669'],
      ribbon: ['#ffe58f', '#ffd666', '#fff5cc', '#f5b942'],
      ornaments: ['#ff4d4f', '#ffd666', '#fff7e6', '#ff7a45', '#ffadd2'],
      trunk: ['#b45309', '#d97706'],
      star: '#fff2b2',
      firework: ['#ffd666', '#ff4d4f', '#34d399', '#fff7e6', '#ffa940']
    },
    {
      id: 'aurora',
      name: '冰雪极光',
      skyTop: '#020618',
      skyMid: '#081838',
      skyBottom: '#0c2345',
      auroraA: 'rgba(56, 189, 248, 0.18)',
      auroraB: 'rgba(168, 85, 247, 0.14)',
      foliage: ['#38bdf8', '#7dd3fc', '#60a5fa', '#a5f3fc', '#818cf8'],
      ribbon: ['#ffffff', '#e0f2fe', '#c4b5fd', '#bae6fd'],
      ornaments: ['#f472b6', '#ffffff', '#67e8f9', '#c084fc', '#fde047'],
      trunk: ['#64748b', '#94a3b8'],
      star: '#e0f2fe',
      firework: ['#38bdf8', '#c084fc', '#f472b6', '#ffffff', '#67e8f9']
    },
    {
      id: 'champagne',
      name: '玫瑰香槟',
      skyTop: '#0d0614',
      skyMid: '#1c0f24',
      skyBottom: '#291529',
      auroraA: 'rgba(244, 114, 182, 0.14)',
      auroraB: 'rgba(251, 191, 36, 0.12)',
      foliage: ['#f9a8d4', '#fbcfe8', '#fda4af', '#f6d365', '#fde68a'],
      ribbon: ['#fffbeb', '#fde68a', '#fed7aa', '#ffffff'],
      ornaments: ['#fb7185', '#ffffff', '#fcd34d', '#f472b6', '#fdba74'],
      trunk: ['#be7a47', '#d4945a'],
      star: '#fff4d6',
      firework: ['#fda4af', '#fde68a', '#f9a8d4', '#fffbeb', '#fb923c']
    },
    {
      id: 'neon',
      name: '幻彩霓虹',
      skyTop: '#050414',
      skyMid: '#120a2e',
      skyBottom: '#1c0f38',
      auroraA: 'rgba(0, 245, 212, 0.16)',
      auroraB: 'rgba(241, 91, 181, 0.15)',
      foliage: ['#00f5d4', '#00bbf9', '#9b5de5', '#f15bb5', '#fee440'],
      ribbon: ['#fee440', '#ffffff', '#00f5d4', '#ff99c8'],
      ornaments: ['#ff007f', '#00f5d4', '#fee440', '#ffffff', '#9b5de5'],
      trunk: ['#7c3aed', '#db2777'],
      star: '#fff9c4',
      firework: ['#00f5d4', '#f15bb5', '#fee440', '#00bbf9', '#9b5de5']
    }
  ];

  const MODES = [
    { id: 'tree', icon: '🎄', label: '圣诞树' },
    { id: 'heart', icon: '💖', label: '星光爱心' },
    { id: 'galaxy', icon: '🌌', label: '圣诞星河' }
  ];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  class ChristmasScene {
    constructor(canvas, callbacks = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.callbacks = callbacks;

      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.themeIndex = 0;
      this.modeIndex = 0;
      this.ignited = false;
      this.igniteProgress = 0;
      this.blizzard = false;

      // Camera & Orbit State
      this.rotY = 0;
      this.rotX = 0.12;
      this.velY = 0.0042;
      this.velX = 0;
      this.zoom = 1.0;
      this.targetZoom = 1.0;

      // Pointer State
      this.pointer = { x: this.width * 0.5, y: this.height * 0.5, active: false };
      this.drag = { active: false, startX: 0, startY: 0, lastX: 0, lastY: 0, moved: 0 };
      this.hoveringStar = false;

      // Projected star screen position for hit-testing
      this.starScreen = { x: 0, y: 0, radius: 24, visible: false };
      this.starFlash = 0;

      // Energy pulse wave sweeping up the tree
      this.pulseWave = { active: false, progress: 0 };

      // Sprite Cache for high-FPS glowing particles
      this.spriteCache = new Map();

      // Entities
      this.bgStars = [];
      this.shootingStars = [];
      this.particles = [];
      this.snowflakes = [];
      this.trailParticles = [];
      this.fireworks = [];
      this.fireworkSparks = [];
      this.shockwaves = [];

      this.time = 0;
      this.lastFrame = performance.now();
      this.rafId = null;

      this._resize();
      this._initBackgroundStars();
      this._initParticles();
      this._initSnowflakes();
      this._bindEvents();
      this._loop(performance.now());
    }

    get theme() {
      return THEMES[this.themeIndex];
    }

    get mode() {
      return MODES[this.modeIndex];
    }

    _getGlowSprite(color) {
      if (this.spriteCache.has(color)) {
        return this.spriteCache.get(color);
      }
      const size = 40;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const c = off.getContext('2d');
      const half = size / 2;

      const grad = c.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.14, color);
      grad.addColorStop(0.42, color + '66');
      grad.addColorStop(0.75, color + '18');
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      c.fillStyle = grad;
      c.fillRect(0, 0, size, size);

      this.spriteCache.set(color, off);
      return off;
    }

    _resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    _initBackgroundStars() {
      this.bgStars = [];
      const count = 160;
      for (let i = 0; i < count; i++) {
        this.bgStars.push({
          x: Math.random(),
          y: Math.random() * 0.72,
          size: rand(0.6, 2.0),
          phase: rand(0, Math.PI * 2),
          speed: rand(0.8, 2.6),
          alpha: rand(0.25, 0.9)
        });
      }
    }

    _computeTreeTarget(role, index, total) {
      // Y coordinate: +220 is top, -210 is base (inverted when drawn to screen)
      if (role === 'trunk') {
        const t = Math.random();
        const angle = rand(0, Math.PI * 2);
        const radius = rand(6, 24);
        return {
          x: Math.cos(angle) * radius,
          y: -175 - t * 52,
          z: Math.sin(angle) * radius
        };
      }

      if (role === 'ground') {
        const angle = rand(0, Math.PI * 2);
        const radius = Math.sqrt(Math.random()) * 220;
        return {
          x: Math.cos(angle) * radius,
          y: -228 + Math.sin(radius * 0.04) * 3,
          z: Math.sin(angle) * radius
        };
      }

      if (role === 'ribbon') {
        const t = index / total; // 0 (bottom) -> 1 (top)
        const turns = 6.2;
        const angle = t * Math.PI * 2 * turns + (index % 2 === 0 ? 0 : Math.PI);
        const baseR = (1 - t) * 164 + 6;
        const jitter = rand(-4, 4);
        const r = baseR + jitter;
        return {
          x: Math.cos(angle) * r,
          y: -172 + t * 384 + rand(-3, 3),
          z: Math.sin(angle) * r
        };
      }

      if (role === 'ornament') {
        const t = Math.pow(Math.random(), 0.78); // slightly denser lower down
        const angle = rand(0, Math.PI * 2);
        const layerWave = Math.sin(t * Math.PI * 8) * 10;
        const r = Math.max(10, (1 - t) * 158 + layerWave);
        return {
          x: Math.cos(angle) * r,
          y: -168 + t * 372,
          z: Math.sin(angle) * r
        };
      }

      // Foliage pine branches with sculpted tiers
      const t = Math.pow(Math.random(), 0.72);
      const tiers = 7.5;
      const tierBump = Math.sin(t * Math.PI * tiers) * 14 * (1 - t * 0.65);
      const maxR = Math.max(5, (1 - t) * 156 + tierBump);
      // Shell bias so silhouette is crisp while maintaining 3D volume
      const radialBias = Math.pow(Math.random(), 0.36);
      const r = maxR * radialBias;
      const angle = rand(0, Math.PI * 2);

      return {
        x: Math.cos(angle) * r,
        y: -172 + t * 388,
        z: Math.sin(angle) * r
      };
    }

    _computeHeartTarget() {
      // Parametric 3D volumetric heart
      const u = rand(0, Math.PI * 2);
      const fill = Math.pow(Math.random(), 0.35);
      const x = 16 * Math.pow(Math.sin(u), 3);
      const y = 13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u);
      const thickness = (1 - fill * 0.45) * 68;
      const z = rand(-thickness, thickness) * (0.4 + 0.6 * Math.sin(u * 0.5));
      const scale = 10.6 * fill;
      return {
        x: x * scale,
        y: y * scale + 28,
        z: z
      };
    }

    _computeGalaxyTarget() {
      const arms = 4;
      const arm = Math.floor(Math.random() * arms);
      const dist = Math.pow(Math.random(), 0.62) * 245;
      const spiralAngle = dist * 0.025 + (arm * Math.PI * 2) / arms + rand(-0.32, 0.32);
      const ySpread = (1 - dist / 260) * 44;
      return {
        x: Math.cos(spiralAngle) * dist,
        y: rand(-ySpread, ySpread) + Math.sin(dist * 0.03) * 18,
        z: Math.sin(spiralAngle) * dist
      };
    }

    _initParticles() {
      this.particles = [];
      const specs = [
        { role: 'foliage', count: 1650 },
        { role: 'ribbon', count: 380 },
        { role: 'ornament', count: 145 },
        { role: 'trunk', count: 95 },
        { role: 'ground', count: 260 }
      ];

      specs.forEach(({ role, count }) => {
        for (let i = 0; i < count; i++) {
          const treePos = this._computeTreeTarget(role, i, count);
          const heartPos = this._computeHeartTarget();
          const galaxyPos = this._computeGalaxyTarget();

          // Start resting on the snowy ground before ignition
          const startAngle = rand(0, Math.PI * 2);
          const startRadius = Math.sqrt(Math.random()) * 210;

          let size = rand(1.6, 3.6);
          if (role === 'ornament') size = rand(4.2, 6.8);
          else if (role === 'ribbon') size = rand(2.2, 4.2);
          else if (role === 'ground') size = rand(1.2, 2.6);

          this.particles.push({
            role,
            colorSeed: Math.floor(Math.random() * 100),
            x: Math.cos(startAngle) * startRadius,
            y: -228 + rand(-4, 4),
            z: Math.sin(startAngle) * startRadius,
            vx: 0,
            vy: 0,
            vz: 0,
            targets: {
              tree: treePos,
              heart: heartPos,
              galaxy: galaxyPos
            },
            size,
            twinklePhase: rand(0, Math.PI * 2),
            twinkleSpeed: rand(1.5, 4.2),
            igniteDelay: role === 'ground' ? 0 : clamp((treePos.y + 220) / 450, 0, 1) * 0.65
          });
        }
      });

      this._applyThemeColors();
    }

    _applyThemeColors() {
      const t = this.theme;
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        let palette = t.foliage;
        if (p.role === 'ribbon') palette = t.ribbon;
        else if (p.role === 'ornament') palette = t.ornaments;
        else if (p.role === 'trunk') palette = t.trunk;
        else if (p.role === 'ground') palette = t.ribbon;
        p.color = palette[p.colorSeed % palette.length];
      }
    }

    _initSnowflakes() {
      this.snowflakes = [];
      const count = 210;
      for (let i = 0; i < count; i++) {
        this.snowflakes.push(this._makeSnowflake(true));
      }
    }

    _makeSnowflake(randomY = false) {
      const depth = rand(0.35, 1.35);
      return {
        x: rand(-60, this.width + 60),
        y: randomY ? rand(-20, this.height) : rand(-60, -10),
        vx: rand(-0.4, 0.4),
        vy: rand(0.55, 1.65) * depth,
        size: rand(1.1, 3.2) * depth,
        depth,
        alpha: rand(0.28, 0.85),
        swayPhase: rand(0, Math.PI * 2),
        swaySpeed: rand(0.7, 1.9)
      };
    }

    /* ========================
       Public Controls
       ======================== */
    ignite() {
      if (this.ignited) return;
      this.ignited = true;
      this.igniteProgress = 0;
      this.velY = 0.022;
      this.triggerPulseWave();
      setTimeout(() => {
        this.launchFirework(this.width * 0.28, this.height * 0.24);
      }, 950);
      setTimeout(() => {
        this.launchFirework(this.width * 0.72, this.height * 0.22);
      }, 1300);
    }

    cycleMode() {
      this.modeIndex = (this.modeIndex + 1) % MODES.length;
      this.triggerPulseWave();
      this.velY += 0.015;
      return this.mode;
    }

    cycleTheme() {
      this.themeIndex = (this.themeIndex + 1) % THEMES.length;
      this._applyThemeColors();
      this.starFlash = 1.0;
      this.triggerPulseWave();
      return this.theme;
    }

    toggleSnow() {
      this.blizzard = !this.blizzard;
      const targetCount = this.blizzard ? 420 : 210;
      while (this.snowflakes.length < targetCount) {
        this.snowflakes.push(this._makeSnowflake(true));
      }
      if (this.snowflakes.length > targetCount) {
        this.snowflakes.length = targetCount;
      }
      return this.blizzard;
    }

    triggerPulseWave() {
      this.pulseWave.active = true;
      this.pulseWave.progress = -0.15;
    }

    launchFirework(targetX, targetY) {
      const startX = clamp(targetX + rand(-70, 70), 60, this.width - 60);
      const startY = this.height + 10;
      this.fireworks.push({
        x: startX,
        y: startY,
        targetX,
        targetY,
        vx: (targetX - startX) * 0.032,
        vy: (targetY - startY) * 0.032,
        color: pick(this.theme.firework),
        trail: []
      });
    }

    launchFireworkShow() {
      const bursts = 7;
      for (let i = 0; i < bursts; i++) {
        setTimeout(() => {
          const tx = rand(this.width * 0.16, this.width * 0.84);
          const ty = rand(this.height * 0.12, this.height * 0.44);
          this.launchFirework(tx, ty);
        }, i * 310);
      }
    }

    _explodeFirework(x, y, baseColor) {
      if (this.callbacks.onFireworkExplode) {
        this.callbacks.onFireworkExplode();
      }
      const colors = this.theme.firework;
      const isHeartBurst = Math.random() < 0.25;
      const count = isHeartBurst ? 56 : 74;

      this.shockwaves.push({
        x,
        y,
        radius: 6,
        maxRadius: rand(65, 110),
        alpha: 0.55,
        color: baseColor
      });

      for (let i = 0; i < count; i++) {
        let vx, vy;
        if (isHeartBurst) {
          const a = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(a), 3);
          const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
          const speed = 0.23 + rand(-0.02, 0.03);
          vx = hx * speed;
          vy = hy * speed;
        } else {
          const angle = rand(0, Math.PI * 2);
          const speed = rand(1.4, 6.2);
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
        }

        this.fireworkSparks.push({
          x,
          y,
          vx,
          vy,
          color: Math.random() < 0.65 ? baseColor : pick(colors),
          size: rand(1.8, 3.8),
          life: 1.0,
          decay: rand(0.011, 0.021),
          gravity: 0.055
        });
      }
    }

    _spawnTrail(x, y, count = 2) {
      const palette = this.theme.ribbon;
      for (let i = 0; i < count; i++) {
        this.trailParticles.push({
          x: x + rand(-4, 4),
          y: y + rand(-4, 4),
          vx: rand(-0.7, 0.7),
          vy: rand(-0.6, 0.9),
          size: rand(1.4, 3.2),
          life: 1.0,
          decay: rand(0.026, 0.045),
          color: pick(palette)
        });
      }
    }

    /* ========================
       Pointer & Wheel Input
       ======================== */
    _bindEvents() {
      window.addEventListener('resize', () => this._resize());

      const canvas = this.canvas;

      const onPointerDown = (e) => {
        this.drag.active = true;
        this.drag.startX = e.clientX;
        this.drag.startY = e.clientY;
        this.drag.lastX = e.clientX;
        this.drag.lastY = e.clientY;
        this.drag.moved = 0;
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.pointer.active = true;
      };

      const onPointerMove = (e) => {
        const dx = e.clientX - this.pointer.x;
        const dy = e.clientY - this.pointer.y;
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.pointer.active = true;

        if (Math.hypot(dx, dy) > 2 && this.ignited) {
          this._spawnTrail(e.clientX, e.clientY, this.drag.active ? 2 : 1);
        }

        // Check hover on tree top star
        if (this.starScreen.visible && this.ignited) {
          const distStar = Math.hypot(e.clientX - this.starScreen.x, e.clientY - this.starScreen.y);
          this.hoveringStar = distStar < this.starScreen.radius + 12;
          canvas.style.cursor = this.hoveringStar ? 'pointer' : (this.drag.active ? 'grabbing' : 'grab');
        }

        if (this.drag.active) {
          const moveX = e.clientX - this.drag.lastX;
          const moveY = e.clientY - this.drag.lastY;
          this.drag.moved += Math.hypot(moveX, moveY);
          this.drag.lastX = e.clientX;
          this.drag.lastY = e.clientY;

          this.rotY += moveX * 0.0075;
          this.velY = moveX * 0.0028;
          this.rotX = clamp(this.rotX + moveY * 0.0045, -0.35, 0.58);
          this.velX = moveY * 0.0014;
        }
      };

      const onPointerUp = (e) => {
        if (!this.drag.active) return;
        const wasClick = this.drag.moved < 9;
        this.drag.active = false;

        if (wasClick && this.ignited) {
          this._handleCanvasClick(e.clientX, e.clientY);
        }
      };

      const onWheel = (e) => {
        if (!this.ignited) return;
        e.preventDefault();
        this.targetZoom = clamp(this.targetZoom - e.deltaY * 0.0007, 0.65, 1.55);
      };

      canvas.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('wheel', onWheel, { passive: false });
      canvas.addEventListener('dblclick', () => {
        if (!this.ignited) return;
        const nextMode = this.cycleMode();
        if (this.callbacks.onModeChanged) {
          this.callbacks.onModeChanged(nextMode);
        }
      });
    }

    _handleCanvasClick(x, y) {
      // 1. Check click on the glowing Tree Top Star
      if (this.starScreen.visible) {
        const dStar = Math.hypot(x - this.starScreen.x, y - this.starScreen.y);
        if (dStar < this.starScreen.radius + 16) {
          const nextTheme = this.cycleTheme();
          this.velY += 0.03;
          this._explodeFirework(this.starScreen.x, this.starScreen.y, this.theme.star);
          if (this.callbacks.onStarClicked) {
            this.callbacks.onStarClicked(nextTheme);
          }
          return;
        }
      }

      // 2. Check click near center tree silhouette -> luminous wave + subtle burst
      const cx = this.width * 0.5;
      const cy = this.height * 0.52;
      const nearTree = Math.abs(x - cx) < 135 * this.zoom && Math.abs(y - cy) < 220 * this.zoom;

      if (nearTree) {
        this.triggerPulseWave();
        this._spawnTrail(x, y, 16);
        this.shockwaves.push({
          x,
          y,
          radius: 8,
          maxRadius: 95,
          alpha: 0.65,
          color: this.theme.star
        });
        if (this.callbacks.onTreePulse) {
          this.callbacks.onTreePulse();
        }
      }

      // Always launch a firework to the clicked spot for satisfying visual feedback
      this.launchFirework(x, clamp(y, 60, this.height * 0.72));
    }

    /* ========================
       3D Math Projection
       ======================== */
    _project(x, y, z, cosY, sinY, cosX, sinX, fov, centerX, centerY) {
      // Rotate around Y
      const rx = x * cosY - z * sinY;
      const rz1 = x * sinY + z * cosY;
      // Rotate around X
      const ry = y * cosX - rz1 * sinX;
      const rz = y * sinX + rz1 * cosX;

      const cameraZ = 640 / this.zoom;
      const depth = cameraZ + rz;
      if (depth < 40) return null;

      const scale = fov / depth;
      return {
        sx: centerX + rx * scale,
        sy: centerY - ry * scale,
        scale,
        depth
      };
    }

    /* ========================
       Main Animation Loop
       ======================== */
    _loop(now) {
      const dt = Math.min((now - this.lastFrame) / 16.6667, 2.2);
      this.lastFrame = now;
      this.time += 0.016 * dt;

      this._update(dt);
      this._render();

      this.rafId = requestAnimationFrame((t) => this._loop(t));
    }

    _update(dt) {
      // Smooth camera inertia & idle auto-orbit
      if (!this.drag.active) {
        const baseSpin = this.ignited ? 0.0042 : 0.0018;
        this.velY += (baseSpin - this.velY) * 0.03 * dt;
        this.rotY += this.velY * dt;
        this.velX *= Math.pow(0.92, dt);
        this.rotX = clamp(this.rotX + this.velX * dt, -0.35, 0.58);
      }

      this.zoom += (this.targetZoom - this.zoom) * 0.08 * dt;
      this.starFlash = Math.max(0, this.starFlash - 0.025 * dt);

      if (this.ignited && this.igniteProgress < 1.3) {
        this.igniteProgress += 0.014 * dt;
      }

      if (this.pulseWave.active) {
        this.pulseWave.progress += 0.022 * dt;
        if (this.pulseWave.progress > 1.35) {
          this.pulseWave.active = false;
        }
      }

      // Morph particles toward current shape target
      const modeKey = this.mode.id;
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (!this.ignited) {
          // Gentle shimmering floor mist before lighting up
          p.y += Math.sin(this.time * 2 + p.twinklePhase) * 0.06 * dt;
          continue;
        }

        const localProg = clamp((this.igniteProgress - p.igniteDelay) / 0.55, 0, 1);
        if (localProg <= 0) continue;

        const target = p.targets[modeKey];
        const stiffness = 0.068 * dt;

        // Swirl subtly during initial rising phase
        const swirl = localProg < 0.98 ? (1 - localProg) * 0.09 : 0;
        if (swirl > 0.001) {
          const cosS = Math.cos(swirl * dt);
          const sinS = Math.sin(swirl * dt);
          const nx = p.x * cosS - p.z * sinS;
          const nz = p.x * sinS + p.z * cosS;
          p.x = nx;
          p.z = nz;
        }

        p.x += (target.x - p.x) * stiffness;
        p.y += (target.y - p.y) * stiffness;
        p.z += (target.z - p.z) * stiffness;
      }

      // Occasional shooting star
      if (Math.random() < 0.006 * dt) {
        this.shootingStars.push({
          x: rand(this.width * 0.1, this.width * 0.9),
          y: rand(20, this.height * 0.35),
          vx: rand(7, 13) * (Math.random() < 0.5 ? 1 : -1),
          vy: rand(3, 6.5),
          life: 1.0,
          length: rand(55, 110)
        });
      }

      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const s = this.shootingStars[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= 0.025 * dt;
        if (s.life <= 0) this.shootingStars.splice(i, 1);
      }

      // Snowflakes with mouse wind & cursor vortex swirl
      const windBias = ((this.pointer.x / this.width) - 0.5) * (this.blizzard ? 3.2 : 1.15);
      const speedMul = this.blizzard ? 1.85 : 1.0;

      for (let i = 0; i < this.snowflakes.length; i++) {
        const f = this.snowflakes[i];
        f.swayPhase += 0.02 * f.swaySpeed * dt;
        const sway = Math.sin(f.swayPhase) * 0.55;

        // Cursor gentle swirl repulsion
        if (this.pointer.active) {
          const dx = f.x - this.pointer.x;
          const dy = f.y - this.pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 11000 && distSq > 4) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / 105) * 0.55 * dt;
            f.vx += (dx / dist - dy / dist * 0.45) * force;
            f.vy += (dy / dist) * force * 0.5;
          }
        }

        f.vx *= Math.pow(0.95, dt);
        f.vy += (rand(0.55, 1.45) * f.depth * speedMul - f.vy) * 0.03 * dt;

        f.x += (f.vx + sway + windBias * f.depth) * dt;
        f.y += f.vy * dt;

        if (f.y > this.height + 16) {
          f.y = -12;
          f.x = rand(-40, this.width + 40);
        }
        if (f.x < -60) f.x = this.width + 50;
        if (f.x > this.width + 60) f.x = -50;
      }

      // Cursor Stardust Trail
      for (let i = this.trailParticles.length - 1; i >= 0; i--) {
        const tp = this.trailParticles[i];
        tp.x += tp.vx * dt;
        tp.y += tp.vy * dt;
        tp.vy += 0.02 * dt;
        tp.life -= tp.decay * dt;
        if (tp.life <= 0) this.trailParticles.splice(i, 1);
      }

      // Rising Firework Rockets
      for (let i = this.fireworks.length - 1; i >= 0; i--) {
        const fw = this.fireworks[i];
        fw.trail.push({ x: fw.x, y: fw.y });
        if (fw.trail.length > 9) fw.trail.shift();

        fw.x += fw.vx * dt;
        fw.y += fw.vy * dt;

        const dist = Math.hypot(fw.targetX - fw.x, fw.targetY - fw.y);
        if (dist < 18 || fw.y <= fw.targetY) {
          this._explodeFirework(fw.x, fw.y, fw.color);
          this.fireworks.splice(i, 1);
        }
      }

      // Firework Sparks
      for (let i = this.fireworkSparks.length - 1; i >= 0; i--) {
        const sp = this.fireworkSparks[i];
        sp.vx *= Math.pow(0.975, dt);
        sp.vy *= Math.pow(0.975, dt);
        sp.vy += sp.gravity * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= sp.decay * dt;
        if (sp.life <= 0) this.fireworkSparks.splice(i, 1);
      }

      // Expanding Shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * 0.11 * dt;
        sw.alpha -= 0.024 * dt;
        if (sw.alpha <= 0.01) this.shockwaves.splice(i, 1);
      }
    }

    _render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const t = this.theme;

      // 1. Deep Midnight Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, t.skyTop);
      skyGrad.addColorStop(0.58, t.skyMid);
      skyGrad.addColorStop(1, t.skyBottom);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Subtle Northern Lights (Aurora Borealis)
      this._renderAurora(ctx, w, h, t);

      // 3. Background Twinkling Stars & Shooting Stars
      this._renderStars(ctx, w, h);

      // 4. Distant Ambient Glow Halo Behind Tree
      const cx = w * 0.5 + ((this.pointer.x / w) - 0.5) * -18;
      const cy = h * 0.53 + ((this.pointer.y / h) - 0.5) * -10;
      const haloRadius = Math.min(w, h) * 0.42 * this.zoom;
      const haloGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, haloRadius);
      haloGrad.addColorStop(0, t.auroraB);
      haloGrad.addColorStop(0.55, t.auroraA);
      haloGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = haloGrad;
      ctx.fillRect(cx - haloRadius, cy - haloRadius, haloRadius * 2, haloRadius * 2);

      // 5. 3D Particle Projection & Additive Bokeh Rendering
      const fov = Math.min(w, h) * 0.92;
      const cosY = Math.cos(this.rotY);
      const sinY = Math.sin(this.rotY);
      const cosX = Math.cos(this.rotX);
      const sinX = Math.sin(this.rotX);

      ctx.globalCompositeOperation = 'lighter';

      const projected = [];
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const proj = this._project(p.x, p.y, p.z, cosY, sinY, cosX, sinX, fov, cx, cy);
        if (proj) {
          projected.push({ p, proj });
        }
      }

      // Draw far-to-near for crisp depth feel
      projected.sort((a, b) => b.proj.depth - a.proj.depth);

      for (let i = 0; i < projected.length; i++) {
        const { p, proj } = projected[i];
        const twinkle = 0.62 + 0.38 * Math.sin(this.time * p.twinkleSpeed + p.twinklePhase);

        let waveBoost = 0;
        if (this.pulseWave.active) {
          const normY = (p.y + 230) / 460;
          const distWave = Math.abs(normY - this.pulseWave.progress);
          if (distWave < 0.14) {
            waveBoost = (1 - distWave / 0.14);
          }
        }

        const sprite = this._getGlowSprite(p.color);
        const baseScale = p.role === 'ornament' ? 1.55 : (p.role === 'ribbon' ? 1.38 : 1.18);
        const radius = p.size * proj.scale * (baseScale + waveBoost * 0.95);
        const baseAlpha = p.role === 'foliage' ? 0.52 : (p.role === 'ground' ? 0.42 : 0.86);
        const alpha = clamp(baseAlpha * twinkle + waveBoost * 0.32, 0.1, 0.95);

        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, proj.sx - radius, proj.sy - radius, radius * 2, radius * 2);
      }
      ctx.globalAlpha = 1;

      // 6. Radiant 3D Tree Top Star
      this._renderTopStar(ctx, cosY, sinY, cosX, sinX, fov, cx, cy);

      // 7. Shockwaves, Fireworks & Stardust Cursor Trail
      this._renderFireworksAndTrails(ctx);

      // 8. Foreground 3D Snowflakes
      this._renderSnowflakes(ctx);
    }

    _renderAurora(ctx, w, h, theme) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const bands = [
        { yBase: h * 0.16, amp: 30, freq: 0.0026, speed: 0.42, color: theme.auroraA, radiusY: h * 0.2 },
        { yBase: h * 0.24, amp: 24, freq: 0.0034, speed: -0.3, color: theme.auroraB, radiusY: h * 0.17 }
      ];

      // Draw smooth overlapping soft vertical aurora puffs so there is never a hard polygon edge
      bands.forEach((b) => {
        const steps = 10;
        const stepW = w / (steps - 1);
        for (let i = 0; i < steps; i++) {
          const x = i * stepW;
          const y = b.yBase +
            Math.sin(x * b.freq + this.time * b.speed) * b.amp +
            Math.cos(x * b.freq * 0.5 - this.time * b.speed * 0.7) * (b.amp * 0.5);
          const rx = stepW * 1.35;
          const ry = b.radiusY;

          ctx.save();
          ctx.translate(x, y);
          ctx.scale(1, ry / rx);
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
          grad.addColorStop(0, b.color);
          grad.addColorStop(0.55, b.color.replace(/[\d.]+\)$/, '0.04)'));
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });
      ctx.restore();
    }

    _renderStars(ctx, w, h) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < this.bgStars.length; i++) {
        const s = this.bgStars[i];
        const flicker = 0.45 + 0.55 * Math.sin(this.time * s.speed + s.phase);
        ctx.globalAlpha = s.alpha * flicker;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shooting stars
      for (let i = 0; i < this.shootingStars.length; i++) {
        const st = this.shootingStars[i];
        const mag = Math.hypot(st.vx, st.vy);
        const tailX = st.x - (st.vx / mag) * st.length;
        const tailY = st.y - (st.vy / mag) * st.length;

        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 250, 224, ${st.life})`);
        grad.addColorStop(1, 'rgba(255, 250, 224, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }
      ctx.restore();
    }

    _renderTopStar(ctx, cosY, sinY, cosX, sinX, fov, cx, cy) {
      if (!this.ignited || this.igniteProgress < 0.45) {
        this.starScreen.visible = false;
        return;
      }

      const reveal = clamp((this.igniteProgress - 0.45) / 0.55, 0, 1);
      const starY = this.mode.id === 'tree' ? 232 : (this.mode.id === 'heart' ? 205 : 155);
      const proj = this._project(0, starY, 0, cosY, sinY, cosX, sinX, fov, cx, cy);
      if (!proj) {
        this.starScreen.visible = false;
        return;
      }

      const hoverBoost = this.hoveringStar ? 1.25 : 1.0;
      const pulse = 1 + Math.sin(this.time * 4.2) * 0.1 + this.starFlash * 0.6;
      const baseR = 26 * proj.scale * reveal * hoverBoost * pulse;

      this.starScreen = { x: proj.sx, y: proj.sy, radius: Math.max(18, baseR), visible: true };

      ctx.save();
      ctx.translate(proj.sx, proj.sy);
      ctx.globalCompositeOperation = 'lighter';

      // Soft Outer Corona
      const corona = ctx.createRadialGradient(0, 0, 0, 0, 0, baseR * 2.4);
      corona.addColorStop(0, '#ffffff');
      corona.addColorStop(0.22, this.theme.star);
      corona.addColorStop(0.55, 'rgba(246, 211, 101, 0.25)');
      corona.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 2.4, 0, Math.PI * 2);
      ctx.fill();

      // 4-point Lens Flare Rays
      const drawRay = (angle, len, width, alpha) => {
        ctx.save();
        ctx.rotate(angle);
        const g = ctx.createLinearGradient(-len, 0, len, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.5, `rgba(255,250,230,${alpha})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 0, len, width, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawRay(this.time * 0.25, baseR * 2.1, baseR * 0.11, 0.9);
      drawRay(this.time * 0.25 + Math.PI / 2, baseR * 2.1, baseR * 0.11, 0.9);
      drawRay(-this.time * 0.2 + Math.PI / 4, baseR * 1.25, baseR * 0.08, 0.55);
      drawRay(-this.time * 0.2 + (3 * Math.PI) / 4, baseR * 1.25, baseR * 0.08, 0.55);

      // Crisp 5-Point Star Core
      ctx.rotate(Math.sin(this.time * 1.4) * 0.12);
      ctx.beginPath();
      const spikes = 5;
      const outer = baseR * 0.65;
      const inner = baseR * 0.28;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#fffdf2';
      ctx.fill();

      ctx.restore();
    }

    _renderFireworksAndTrails(ctx) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Shockwaves
      for (let i = 0; i < this.shockwaves.length; i++) {
        const sw = this.shockwaves[i];
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = Math.max(0, sw.alpha);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Rising rockets
      for (let i = 0; i < this.fireworks.length; i++) {
        const fw = this.fireworks[i];
        if (fw.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(fw.trail[0].x, fw.trail[0].y);
          for (let j = 1; j < fw.trail.length; j++) {
            ctx.lineTo(fw.trail[j].x, fw.trail[j].y);
          }
          ctx.strokeStyle = fw.color;
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
        const sp = this._getGlowSprite(fw.color);
        ctx.drawImage(sp, fw.x - 10, fw.y - 10, 20, 20);
      }

      // Firework sparks
      for (let i = 0; i < this.fireworkSparks.length; i++) {
        const sp = this.fireworkSparks[i];
        const sprite = this._getGlowSprite(sp.color);
        const r = sp.size * (1.8 + sp.life * 1.4);
        ctx.globalAlpha = clamp(sp.life, 0, 1);
        ctx.drawImage(sprite, sp.x - r, sp.y - r, r * 2, r * 2);
      }

      // Stardust cursor trail
      for (let i = 0; i < this.trailParticles.length; i++) {
        const tp = this.trailParticles[i];
        const sprite = this._getGlowSprite(tp.color);
        const r = tp.size * (1.5 + tp.life);
        ctx.globalAlpha = clamp(tp.life * 0.9, 0, 1);
        ctx.drawImage(sprite, tp.x - r, tp.y - r, r * 2, r * 2);
      }

      ctx.restore();
    }

    _renderSnowflakes(ctx) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < this.snowflakes.length; i++) {
        const f = this.snowflakes[i];
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = '#f1f7ff';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  global.ChristmasScene = ChristmasScene;
})(window);
