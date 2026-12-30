// Pro 2.5D Canvas Renderer: real chroma-keyed sprites, cached rich multi-layer parallax, textured 2.5D platforms, lighting & phase FX
import { getSprite } from './sprites.js';

const PALETTES = [
  { // 0: Académie de Valombre
    skyTop: '#08061c', skyMid: '#1b1145', skyBot: '#46266e',
    sun: '#fff0bf', haze: 'rgba(138, 92, 230, 0.22)',
    far: '#140d33', mid: '#23164d', near: '#321f66',
    platTop: '#8e78c9', platFace: '#3a2c63', platFaceDark: '#231942', platSide: '#1c1238', platRim: '#d9c7ff',
    ambientColor: '#ffd478', glowColor: 'rgba(170, 120, 255, 0.40)'
  },
  { // 1: Archipel des Créa-Lumières
    skyTop: '#125a9c', skyMid: '#2faad4', skyBot: '#a8f2e4',
    sun: '#fff9c4', haze: 'rgba(120, 255, 220, 0.18)',
    far: '#1a6e6b', mid: '#188c6c', near: '#12634e',
    platTop: '#48e688', platFace: '#6e4d33', platFaceDark: '#472f1e', platSide: '#382416', platRim: '#ccffe0',
    ambientColor: '#a8ffe0', glowColor: 'rgba(56, 235, 170, 0.35)'
  },
  { // 2: Vallée des Ninjas du Vent
    skyTop: '#1e0b26', skyMid: '#7d2444', skyBot: '#f59264',
    sun: '#ffda9e', haze: 'rgba(255, 155, 130, 0.20)',
    far: '#34132e', mid: '#541e3b', near: '#1f362e',
    platTop: '#db8256', platFace: '#5e2929', platFaceDark: '#38161a', platSide: '#2b1014', platRim: '#ffd9bf',
    ambientColor: '#ffb7d5', glowColor: 'rgba(255, 110, 127, 0.34)'
  },
  { // 3: Zone Chrono-Éclair
    skyTop: '#061542', skyMid: '#0f4ea3', skyBot: '#2cc8f2',
    sun: '#d4faff', haze: 'rgba(56, 217, 255, 0.20)',
    far: '#0c2c66', mid: '#114d94', near: '#0c6d80',
    platTop: '#36f2b4', platFace: '#8c4824', platFaceDark: '#592b13', platSide: '#3d1c0c', platRim: '#a8ffed',
    ambientColor: '#7cf5ff', glowColor: 'rgba(56, 217, 255, 0.42)'
  },
  { // 4: Retour à Drap (06340)
    skyTop: '#1b275e', skyMid: '#964972', skyBot: '#f7a554',
    sun: '#ffeb9e', haze: 'rgba(255, 200, 125, 0.22)',
    far: '#433463', mid: '#5c4b57', near: '#3a5436',
    platTop: '#dbba84', platFace: '#a36e48', platFaceDark: '#6e452a', platSide: '#54331d', platRim: '#fff2d1',
    ambientColor: '#ffe28c', glowColor: 'rgba(246, 196, 83, 0.42)'
  }
];

const ENEMY_SPRITE = {
  book: 'enemy_book',
  armor: 'enemy_armor',
  gargoyle: 'enemy_gargoyle',
  spiky: 'enemy_spiky',
  sparkbee: 'enemy_sparkbee',
  mossgolem: 'enemy_mossgolem',
  shadowmask: 'enemy_shadowmask',
  mistlancer: 'enemy_mistlancer',
  spintop: 'enemy_spintop',
  motodrone: 'enemy_motodrone',
  mechabee: 'enemy_mechabee',
  crabclaw: 'enemy_crabclaw'
};

const BOSS_SPRITE = {
  boss0: 'boss0_malakor',
  boss1: 'boss1_drakeclat',
  boss2: 'boss2_vipersang',
  boss3: 'boss3_vexor'
};

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.layerCache = new Map();
    this.ambient = Array.from({ length: 48 }, (_, i) => ({
      x: (i * 197) % 1600,
      y: (i * 131) % 700,
      r: 1.6 + (i % 4),
      sp: 14 + (i % 5) * 8,
      phase: i * 0.73
    }));
  }

  _getMidLayerTile(theme) {
    if (this.layerCache.has(theme)) return this.layerCache.get(theme);
    const tileW = 640;
    const tileH = 420;
    const c = document.createElement('canvas');
    c.width = tileW;
    c.height = tileH;
    const ctx = c.getContext('2d');
    const pal = PALETTES[theme] || PALETTES[0];
    const baseY = tileH - 20;

    if (theme === 0) {
      // Detailed Gothic Castle: tall spires, crenellations, arched stone bridge, glowing stained-glass windows
      ctx.fillStyle = pal.mid;
      // Arched stone bridge connecting towers
      ctx.fillRect(0, baseY - 105, tileW, 24);
      ctx.globalCompositeOperation = 'destination-out';
      for (let ax = 40; ax < tileW; ax += 110) {
        ctx.beginPath(); ctx.arc(ax + 40, baseY - 81, 34, Math.PI, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      // Bridge pillars
      ctx.fillStyle = pal.mid;
      for (let ax = 0; ax < tileW; ax += 110) {
        ctx.fillRect(ax + 6, baseY - 85, 24, 105);
      }
      // Left grand spire tower
      ctx.fillRect(65, baseY - 265, 76, 285);
      ctx.beginPath(); ctx.moveTo(54, baseY - 265); ctx.lineTo(103, baseY - 365); ctx.lineTo(152, baseY - 265); ctx.fill();
      // Crenellations on mid keep
      ctx.fillRect(210, baseY - 190, 140, 210);
      for (let mx = 210; mx < 350; mx += 22) ctx.fillRect(mx, baseY - 206, 12, 18);
      // Right twin turret
      ctx.fillRect(450, baseY - 240, 68, 260);
      ctx.beginPath(); ctx.moveTo(440, baseY - 240); ctx.lineTo(484, baseY - 335); ctx.lineTo(528, baseY - 240); ctx.fill();
      ctx.fillRect(530, baseY - 175, 70, 195);
      ctx.beginPath(); ctx.moveTo(522, baseY - 175); ctx.lineTo(565, baseY - 245); ctx.lineTo(608, baseY - 175); ctx.fill();

      // Warm glowing Gothic arched windows
      const wins = [[95, baseY - 235, 16, 32], [95, baseY - 175, 16, 28], [240, baseY - 155, 18, 34], [285, baseY - 155, 18, 34], [322, baseY - 155, 14, 28], [476, baseY - 210, 16, 32], [558, baseY - 145, 14, 26]];
      for (const [wx, wy, ww, wh] of wins) {
        const g = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 2, wx + ww / 2, wy + wh / 2, 34);
        g.addColorStop(0, 'rgba(255, 224, 130, 0.45)');
        g.addColorStop(1, 'rgba(255, 190, 90, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(wx + ww / 2, wy + wh / 2, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe394';
        ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, [ww / 2, ww / 2, 2, 2]); ctx.fill();
        ctx.strokeStyle = '#3a245e'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
      }
    } else if (theme === 1) {
      // Emerald Floating Islands, Cascading Waterfalls & Bioluminescent Crystal Spires
      const islands = [[120, baseY - 190, 110, 42], [440, baseY - 235, 130, 48]];
      for (const [ix, iy, rw, rh] of islands) {
        // Rocky underside
        ctx.fillStyle = '#155950';
        ctx.beginPath(); ctx.moveTo(ix - rw * 0.85, iy); ctx.lineTo(ix, iy + rh * 2.1); ctx.lineTo(ix + rw * 0.85, iy); ctx.closePath(); ctx.fill();
        // Lush emerald cap
        ctx.fillStyle = '#24b578';
        ctx.beginPath(); ctx.ellipse(ix, iy, rw, rh * 0.6, 0, 0, Math.PI * 2); ctx.fill();
        // Shimmering waterfall
        const wf = ctx.createLinearGradient(0, iy, 0, baseY);
        wf.addColorStop(0, 'rgba(180, 255, 255, 0.72)');
        wf.addColorStop(1, 'rgba(100, 230, 255, 0.15)');
        ctx.fillStyle = wf;
        ctx.fillRect(ix - 14, iy + 6, 28, baseY - iy);
        // Crystal spires on island
        ctx.fillStyle = '#6cf7e6';
        ctx.beginPath(); ctx.moveTo(ix - 48, iy - 4); ctx.lineTo(ix - 36, iy - 54); ctx.lineTo(ix - 24, iy - 4); ctx.fill();
        ctx.fillStyle = '#a6fff4';
        ctx.beginPath(); ctx.moveTo(ix + 34, iy - 4); ctx.lineTo(ix + 48, iy - 68); ctx.lineTo(ix + 58, iy - 4); ctx.fill();
      }
      // Midground rolling hills
      ctx.fillStyle = pal.mid;
      ctx.beginPath(); ctx.moveTo(0, tileH);
      for (let x = 0; x <= tileW; x += 32) ctx.lineTo(x, baseY - 65 - Math.sin(x * 0.015) * 30);
      ctx.lineTo(tileW, tileH); ctx.closePath(); ctx.fill();
    } else if (theme === 2) {
      // Bamboo Forest + Ornate Red-Gold Pagodas with Glowing Paper Lanterns
      // Multi-depth bamboo stalks
      for (let bx = 24; bx < tileW; bx += 46) {
        ctx.fillStyle = bx % 92 === 24 ? '#1e382e' : '#2a4d3f';
        ctx.fillRect(bx, baseY - 320, 10, 340);
        ctx.fillStyle = '#40705c';
        for (let by = baseY - 300; by < baseY; by += 42) ctx.fillRect(bx - 1, by, 12, 3);
      }
      // Grand 4-tier Pagoda
      const px = 310;
      for (let tier = 0; tier < 4; tier++) {
        const tw = 156 - tier * 28;
        const ty = baseY - 70 - tier * 54;
        ctx.fillStyle = '#4f1829';
        ctx.fillRect(px - tw * 0.34, ty, tw * 0.68, 54);
        // Curved eaves
        ctx.fillStyle = '#802338';
        ctx.beginPath();
        ctx.moveTo(px - tw * 0.68, ty + 10);
        ctx.quadraticCurveTo(px - tw * 0.35, ty + 2, px, ty - 20);
        ctx.quadraticCurveTo(px + tw * 0.35, ty + 2, px + tw * 0.68, ty + 10);
        ctx.lineTo(px + tw * 0.56, ty + 18);
        ctx.lineTo(px - tw * 0.56, ty + 18);
        ctx.closePath(); ctx.fill();
        // Glowing golden lantern under eaves
        ctx.fillStyle = '#ffd478';
        ctx.beginPath(); ctx.arc(px - tw * 0.45, ty + 24, 5, 0, Math.PI * 2); ctx.arc(px + tw * 0.45, ty + 24, 5, 0, Math.PI * 2); ctx.fill();
      }
      // Spire
      ctx.fillStyle = '#f2c15a';
      ctx.fillRect(px - 3, baseY - 320, 6, 46);
    } else if (theme === 3) {
      // High-Speed Neon Skyline + Iconic Giant Checkered Loop-the-Loops
      // Futuristic skyline towers
      const towers = [[40, 220, 56], [115, 165, 48], [390, 250, 64], [475, 185, 52], [550, 215, 60]];
      for (const [tx, th, tw] of towers) {
        ctx.fillStyle = '#0c3470';
        ctx.fillRect(tx, baseY - th, tw, th + 20);
        ctx.fillStyle = 'rgba(72, 238, 255, 0.55)';
        for (let wy = baseY - th + 16; wy < baseY - 30; wy += 22) {
          ctx.fillRect(tx + 8, wy, tw - 16, 6);
        }
      }
      // Giant iconic 2.5D Loop-the-Loop
      const lx = 265, ly = baseY - 145, lr = 104;
      ctx.strokeStyle = '#0f6a87'; ctx.lineWidth = 28;
      ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#38f2d8'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(lx, ly, lr + 14, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(lx, ly, lr - 14, 0, Math.PI * 2); ctx.stroke();
    } else {
      // Drap 06340: Provençal hills, winding Paillon river, terracotta stone houses, church bell tower, olive trees & cypresses!
      // Valley hills
      ctx.fillStyle = '#534559';
      ctx.beginPath(); ctx.moveTo(0, tileH);
      for (let x = 0; x <= tileW; x += 32) ctx.lineTo(x, baseY - 135 - Math.sin(x * 0.012) * 38);
      ctx.lineTo(tileW, tileH); ctx.closePath(); ctx.fill();
      // Shimmering Paillon river ribbon
      ctx.strokeStyle = 'rgba(255, 224, 150, 0.45)'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(0, baseY - 52); ctx.quadraticCurveTo(tileW * 0.5, baseY - 92, tileW, baseY - 46); ctx.stroke();
      // Provençal Church Bell Tower (Clocher de Drap)
      ctx.fillStyle = '#c49d74';
      ctx.fillRect(285, baseY - 225, 48, 225);
      ctx.fillStyle = '#9e4731';
      ctx.beginPath(); ctx.moveTo(278, baseY - 225); ctx.lineTo(309, baseY - 268); ctx.lineTo(340, baseY - 225); ctx.fill();
      ctx.fillStyle = '#ffe599';
      ctx.beginPath(); ctx.roundRect(300, baseY - 200, 18, 28, [9, 9, 2, 2]); ctx.fill();
      // Provençal stone village houses with terracotta roofs
      const houses = [[65, 118, 76], [155, 96, 68], [355, 112, 74], [448, 130, 82]];
      for (const [hx, hh, hw] of houses) {
        ctx.fillStyle = '#b58b67';
        ctx.fillRect(hx, baseY - hh, hw, hh + 20);
        ctx.fillStyle = '#a84932';
        ctx.beginPath(); ctx.moveTo(hx - 8, baseY - hh); ctx.lineTo(hx + hw / 2, baseY - hh - 30); ctx.lineTo(hx + hw + 8, baseY - hh); ctx.fill();
        ctx.fillStyle = '#ffe596';
        ctx.fillRect(hx + 16, baseY - hh + 20, 14, 20);
        ctx.fillRect(hx + hw - 30, baseY - hh + 20, 14, 20);
      }
      // Gnarled silvery-green Olive Trees & tall Cypresses
      for (const ox of [24, 248, 560]) {
        ctx.fillStyle = '#5c4330'; ctx.fillRect(ox - 5, baseY - 68, 10, 70);
        ctx.fillStyle = '#5d7a52';
        ctx.beginPath(); ctx.arc(ox, baseY - 82, 32, 0, Math.PI * 2); ctx.arc(ox - 20, baseY - 70, 22, 0, Math.PI * 2); ctx.arc(ox + 20, baseY - 72, 22, 0, Math.PI * 2); ctx.fill();
      }
      for (const cx of [142, 342, 535, 608]) {
        ctx.fillStyle = '#29452f';
        ctx.beginPath(); ctx.ellipse(cx, baseY - 96, 13, 66, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    this.layerCache.set(theme, c);
    return c;
  }

  render(state, cinematicStage = null) {
    const ctx = this.ctx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = this.canvas.clientWidth || window.innerWidth;
    const cssH = this.canvas.clientHeight || window.innerHeight;
    if (this.canvas.width !== Math.floor(cssW * dpr) || this.canvas.height !== Math.floor(cssH * dpr)) {
      this.canvas.width = Math.floor(cssW * dpr);
      this.canvas.height = Math.floor(cssH * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    const worldTheme = cinematicStage ? cinematicStage.worldTheme : (state.worldIndex ?? 0);
    const pal = PALETTES[worldTheme] || PALETTES[0];
    const t = state.time || 0;

    // Adaptive camera scale: ensures hero is ~13–15% of screen height on mobile & desktop!
    const baseZoom = cssW < cssH
      ? Math.max(0.76, Math.min(1.02, cssW / 470))
      : Math.max(0.84, Math.min(1.22, cssH / 620));

    let camX = state.camX || 0;
    let camY = state.camY || 0;
    let zoom = baseZoom;

    if (cinematicStage) {
      const b = cinematicStage.beat;
      camX = (b.camX || 260) + Math.sin(cinematicStage.time * 0.45) * 14;
      camY = 275;
      zoom = baseZoom * (b.camZoom || 1.12);
    }

    // 1. Sky & Celestial Layer
    this._drawSky(ctx, cssW, cssH, pal, worldTheme, t);

    // 2. Multi-Layer Parallax Depth (Far Mountains + Cached Detailed Architecture + Atmospheric Fog + Ambient Particles)
    this._drawParallax(ctx, cssW, cssH, camX, pal, worldTheme, t);

    // 3. World Space Transform
    ctx.save();
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 14 : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 14 : 0;
    ctx.translate(cssW * 0.5 + shakeX, cssH * 0.56 + shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);

    if (cinematicStage) {
      this._drawCinematicStage(ctx, cinematicStage, pal, t);
    } else if (state.level) {
      this._drawLevelWorld(ctx, state, pal, worldTheme, t);
    }

    ctx.restore();

    // 4. Foreground Parallax Framing Depth (1.2x)
    this._drawForegroundDepth(ctx, cssW, cssH, camX, worldTheme);

    ctx.restore();
  }

  _drawSky(ctx, w, h, pal, theme, t) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, pal.skyTop);
    g.addColorStop(0.55, pal.skyMid);
    g.addColorStop(1, pal.skyBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Sun or Full Moon with atmospheric halo
    const sx = w * (theme === 4 ? 0.68 : 0.78);
    const sy = h * (theme === 4 ? 0.34 : 0.21);
    const r = Math.min(w, h) * (theme === 2 ? 0.11 : 0.085);
    const halo = ctx.createRadialGradient(sx, sy, r * 0.2, sx, sy, r * 4.2);
    halo.addColorStop(0, pal.sun);
    halo.addColorStop(0.32, pal.glowColor);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(sx, sy, r * 4.2, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = pal.sun;
    ctx.beginPath(); ctx.arc(sx, sy, r * 0.72, 0, Math.PI * 2); ctx.fill();

    // Soft drifting clouds
    ctx.fillStyle = theme === 1 ? 'rgba(255,255,255,0.22)' : 'rgba(255,235,215,0.09)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 310 + t * (6 + i * 2)) % (w + 260)) - 130;
      const cy = h * (0.14 + (i % 3) * 0.08);
      ctx.beginPath(); ctx.ellipse(cx, cy, 85 + i * 12, 20, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Twinkling stars
    if (theme === 0 || theme === 2 || theme === 4) {
      ctx.fillStyle = '#fff9e6';
      for (let i = 0; i < 42; i++) {
        const px = ((i * 193) % 1000) / 1000 * w;
        const py = ((i * 89) % 480) / 1000 * h;
        ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.1 + i));
        ctx.beginPath(); ctx.arc(px, py, 1 + (i % 2), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  _drawParallax(ctx, w, h, camX, pal, theme, t) {
    // Layer A: Far mountain range (0.12x)
    ctx.fillStyle = pal.far;
    ctx.beginPath();
    ctx.moveTo(0, h);
    const off1 = -(camX * 0.12) % 360;
    for (let x = off1 - 360; x <= w + 360; x += 180) {
      const peak = h * 0.42;
      ctx.lineTo(x, peak + Math.sin(x * 0.009) * 38);
      ctx.lineTo(x + 90, peak - 52 + Math.cos(x * 0.012) * 28);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Layer B: Cached Detailed Architectural / Scenic Layer (0.30x)
    const tile = this._getMidLayerTile(theme);
    const scale = Math.max(0.75, Math.min(1.25, h / 660));
    const drawW = tile.width * scale;
    const drawH = tile.height * scale;
    const off2 = -((camX * 0.30) % drawW);
    for (let x = off2 - drawW; x <= w + drawW; x += drawW) {
      ctx.drawImage(tile, x, h - drawH + 14, drawW, drawH);
    }

    // Atmospheric ground fog / depth mist
    const fog = ctx.createLinearGradient(0, h * 0.56, 0, h);
    fog.addColorStop(0, 'rgba(0,0,0,0)');
    fog.addColorStop(1, pal.haze);
    ctx.fillStyle = fog;
    ctx.fillRect(0, h * 0.56, w, h * 0.44);

    // Floating ambient world particles (candles with glow, fireflies, cherry petals, holo sparks, olive fireflies)
    ctx.save();
    for (const p of this.ambient) {
      const px = ((p.x - camX * 0.48 + t * p.sp) % (w + 100) + (w + 100)) % (w + 100) - 50;
      const py = ((p.y + Math.sin(t * 1.7 + p.phase) * 22) % h + h) % h;
      if (theme === 0) {
        this._drawGlow(ctx, px, py - 2, 16, 'rgba(255, 200, 90, 0.35)');
        ctx.fillStyle = '#fff5dc';
        ctx.fillRect(px - 2, py, 4, 12);
        ctx.fillStyle = '#ffbe42';
        ctx.beginPath(); ctx.arc(px, py - 2, 3.2, 0, Math.PI * 2); ctx.fill();
      } else if (theme === 2) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 2 + p.phase);
        ctx.fillStyle = '#ffb8d9';
        ctx.globalAlpha = 0.72;
        ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = pal.ambientColor;
        ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 3 + p.phase);
        ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawForegroundDepth(ctx, w, h, camX, theme) {
    const off = -(camX * 1.2) % 720;
    ctx.save();
    ctx.globalAlpha = 0.20;
    ctx.fillStyle = '#060914';
    for (let x = off - 200; x <= w + 400; x += 720) {
      if (theme === 2) {
        ctx.fillRect(x, h - 190, 15, 190);
        ctx.fillRect(x + 28, h - 140, 10, 140);
      } else {
        ctx.beginPath(); ctx.arc(x, h + 14, 72, Math.PI, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawLevelWorld(ctx, state, pal, theme, t) {
    const lvl = state.level;

    // 1. Rich Textured 2.5D Extruded Platforms
    for (const p of lvl.platforms) {
      this._draw25DPlatform(ctx, p, pal, theme);
    }

    // 2. Speed Pads & Springs
    for (const sp of (lvl.speedPads || [])) {
      ctx.fillStyle = '#0d1e42';
      ctx.beginPath(); ctx.roundRect(sp.x, sp.y - 2, sp.w, 12, 4); ctx.fill();
      ctx.fillStyle = '#38f5ff';
      for (let i = 0; i < 4; i++) {
        const cx = sp.x + ((i * 20 + t * 110) % sp.w);
        ctx.beginPath(); ctx.moveTo(cx, sp.y); ctx.lineTo(cx + 9, sp.y + 4); ctx.lineTo(cx, sp.y + 8); ctx.fill();
      }
    }
    for (const s of (lvl.springs || [])) {
      const bounce = s.anim > 0 ? Math.sin(s.anim * 20) * 7 : 0;
      ctx.strokeStyle = '#dce8fa'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(s.x + 8, s.y + 16); ctx.lineTo(s.x + 26, s.y + 8 - bounce); ctx.lineTo(s.x + 8, s.y + 3 - bounce); ctx.stroke();
      ctx.fillStyle = '#ff3d63';
      ctx.beginPath(); ctx.roundRect(s.x - 2, s.y - 2 - bounce, 36, 10, 5); ctx.fill();
      ctx.fillStyle = '#ffe566';
      ctx.fillRect(s.x + 6, s.y + 1 - bounce, 20, 3.5);
    }

    // 3. Checkpoints (Glowing Lantern + Oncle Marouan sprite when activated!)
    for (const cp of (lvl.checkpoints || [])) {
      ctx.fillStyle = '#5c4636';
      ctx.fillRect(cp.x - 3, cp.y - 6, 6, 56);
      const glow = cp.activated ? '#38e2d4' : '#f6c453';
      this._drawGlow(ctx, cp.x, cp.y - 10, cp.activated ? 42 : 24, cp.activated ? 'rgba(56,226,212,0.5)' : 'rgba(246,196,83,0.35)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cp.x, cp.y - 10, cp.activated ? 11 : 8, 0, Math.PI * 2); ctx.fill();
      if (cp.activated) {
        this._drawCompanion(ctx, 'marouan', cp.x - 54, cp.y + 50, 1, t);
      }
    }

    // 4. Puzzle Objects
    if (lvl.puzzle) this._drawPuzzle(ctx, lvl.puzzle, pal, t);

    // 5. Exit Portal
    if (lvl.exit) {
      const unlocked = !lvl.exit.lockedByPuzzle || (lvl.puzzle && lvl.puzzle.solved);
      this._drawPortal(ctx, lvl.exit.x, lvl.exit.y, unlocked, pal, t);
    }

    // 6. Collectibles
    for (const c of (lvl.collectibles || [])) {
      if (c.collected) continue;
      const bob = Math.sin(t * 4.2 + c.x * 0.03) * 6;
      if (c.kind === 'ring') {
        this._drawGlow(ctx, c.x, c.y + bob, 24, 'rgba(255, 220, 80, 0.42)');
        ctx.strokeStyle = '#ffdf4d'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.ellipse(c.x, c.y + bob, 12 * Math.abs(Math.cos(t * 3.2 + c.x)) + 3.5, 13, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (c.kind === 'creature') {
        this._drawGlow(ctx, c.x, c.y + bob, 30, 'rgba(90, 255, 210, 0.5)');
        ctx.fillStyle = '#6bffc8';
        ctx.beginPath(); ctx.arc(c.x, c.y + bob, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f261e';
        ctx.beginPath(); ctx.arc(c.x - 4, c.y + bob - 1, 2.2, 0, Math.PI * 2); ctx.arc(c.x + 4, c.y + bob - 1, 2.2, 0, Math.PI * 2); ctx.fill();
      } else {
        this._drawGlow(ctx, c.x, c.y + bob, 26, 'rgba(255, 225, 110, 0.48)');
        this._drawStar(ctx, c.x, c.y + bob, 13, '#ffe46e');
      }
    }

    // 7. Enemies (Real Chroma-Keyed Sprites!)
    for (const en of (lvl.enemies || [])) {
      if (!en.alive) continue;
      this._drawEnemy(ctx, en, t);
    }

    // 8. Boss (HUGE Imposing Real Sprite + Phase Aura!)
    if (lvl.boss && lvl.boss.alive) {
      this._drawBoss(ctx, lvl.boss, t);
    }

    // 9. Projectiles
    for (const pr of (state.projectiles || [])) {
      const col = pr.fromPlayer ? '#56f8ff' : '#ff4778';
      this._drawGlow(ctx, pr.x, pr.y, pr.r * 3.4, pr.fromPlayer ? 'rgba(86,248,255,0.6)' : 'rgba(255,71,120,0.6)');
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r * 0.48, 0, Math.PI * 2); ctx.fill();
    }

    // 10. Heroine Nesrine (+ Yasmine companion cameo!)
    if (state.yasmineTimer > 0) {
      this._drawCompanion(ctx, 'yasmine', state.player.x - state.player.facing * 56, state.player.y + state.player.h - 4 + Math.sin(t * 5) * 6, state.player.facing, t);
    }
    this._drawNesrine(ctx, state.player, t);

    // 11. Particles
    for (const pt of (state.particles || [])) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  _hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  _getPlatformTiles(theme) {
    if (!this.platTiles) this.platTiles = new Map();
    if (this.platTiles.has(theme)) return this.platTiles.get(theme);
    const pal = PALETTES[theme] || PALETTES[0];
    const mk = (w, h) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
    };

    const face = mk(256, 128);
    const f = face.getContext('2d');
    const base = f.createLinearGradient(0, 0, 0, 128);
    base.addColorStop(0, pal.platFace);
    base.addColorStop(1, pal.platFaceDark);
    f.fillStyle = base;
    f.fillRect(0, 0, 256, 128);

    if (theme === 3) {
      for (let y = 0; y < 128; y += 32) {
        for (let x = 0; x < 256; x += 64) {
          const shade = this._hash(x * 3 + y);
          f.fillStyle = shade > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.10)';
          f.fillRect(x + 2, y + 2, 60, 28);
          f.strokeStyle = 'rgba(20,10,6,0.55)';
          f.lineWidth = 2;
          f.strokeRect(x + 1, y + 1, 62, 30);
          f.fillStyle = 'rgba(255,220,160,0.55)';
          [[6,6],[56,6],[6,24],[56,24]].forEach(([rx, ry]) => {
            f.beginPath(); f.arc(x + rx, y + ry, 2.2, 0, Math.PI * 2); f.fill();
          });
        }
      }
      for (let x = 0; x < 256; x += 32) {
        f.fillStyle = ((x / 32) % 2 === 0) ? 'rgba(255, 196, 80, 0.28)' : 'rgba(20, 40, 50, 0.18)';
        f.fillRect(x, 48, 32, 16);
      }
    } else if (theme === 2) {
      for (let x = 0; x < 256; x += 32) {
        const v = this._hash(x + 9);
        f.fillStyle = v > 0.5 ? 'rgba(255,190,140,0.08)' : 'rgba(0,0,0,0.12)';
        f.fillRect(x, 0, 32, 128);
        f.strokeStyle = 'rgba(20,6,8,0.55)';
        f.lineWidth = 1.5;
        f.beginPath(); f.moveTo(x + 0.5, 0); f.lineTo(x + 0.5, 128); f.stroke();
        f.strokeStyle = 'rgba(255,210,170,0.10)';
        for (let g = 6; g < 30; g += 7) {
          f.beginPath(); f.moveTo(x + g, 4); f.lineTo(x + g + 2, 124); f.stroke();
        }
      }
      f.fillStyle = 'rgba(0,0,0,0.28)';
      f.fillRect(0, 62, 256, 3);
      for (let x = 16; x < 256; x += 64) {
        f.fillStyle = '#2fbf8a';
        f.beginPath(); f.arc(x, 18, 3.2, 0, Math.PI * 2); f.fill();
        f.fillStyle = 'rgba(255,255,255,0.35)';
        f.beginPath(); f.arc(x - 1, 17, 1.2, 0, Math.PI * 2); f.fill();
      }
    } else if (theme === 1) {
      for (let i = 0; i < 46; i++) {
        const x = this._hash(i * 2.1) * 256;
        const y = 18 + this._hash(i * 5.7) * 104;
        const rw = 8 + this._hash(i * 9.3) * 16;
        const rh = 6 + this._hash(i * 4.4) * 10;
        f.fillStyle = this._hash(i) > 0.5 ? 'rgba(210,170,120,0.22)' : 'rgba(30,16,8,0.22)';
        f.beginPath(); f.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2); f.fill();
        f.strokeStyle = 'rgba(20,10,4,0.28)';
        f.lineWidth = 1;
        f.stroke();
      }
    } else {
      const rows = 4;
      const bh = 32;
      for (let row = 0; row < rows; row++) {
        const shift = row % 2 === 0 ? 0 : 32;
        for (let col = -1; col < 5; col++) {
          const x = col * 64 + shift;
          const y = row * bh;
          const v = this._hash(row * 17 + col * 5 + theme * 3);
          f.fillStyle = v > 0.66 ? 'rgba(255,255,255,0.07)' : v > 0.33 ? 'rgba(0,0,0,0.06)' : 'rgba(255,220,180,0.05)';
          f.fillRect(x + 2, y + 2, 60, bh - 4);
          f.fillStyle = 'rgba(255,255,255,0.16)';
          f.fillRect(x + 2, y + 2, 60, 2);
          f.fillRect(x + 2, y + 2, 2, bh - 4);
          f.fillStyle = 'rgba(0,0,0,0.28)';
          f.fillRect(x + 2, y + bh - 4, 60, 2);
          f.fillRect(x + 60, y + 2, 2, bh - 4);
          if (v > 0.78) {
            f.strokeStyle = 'rgba(0,0,0,0.35)';
            f.lineWidth = 1;
            f.beginPath();
            f.moveTo(x + 18, y + 8);
            f.lineTo(x + 26, y + 16);
            f.lineTo(x + 22, y + 24);
            f.stroke();
          }
        }
      }
      f.strokeStyle = 'rgba(8,6,16,0.45)';
      f.lineWidth = 2;
      for (let row = 0; row <= rows; row++) {
        f.beginPath(); f.moveTo(0, row * bh); f.lineTo(256, row * bh); f.stroke();
      }
      for (let i = 0; i < 18; i++) {
        const x = this._hash(i * 3.3 + theme) * 256;
        const y = this._hash(i * 7.1 + 2) * 128;
        f.fillStyle = theme === 4 ? 'rgba(120, 140, 60, 0.28)' : 'rgba(70, 150, 90, 0.30)';
        f.beginPath(); f.ellipse(x, y, 5 + this._hash(i) * 6, 3, 0, 0, Math.PI * 2); f.fill();
      }
    }

    const top = mk(128, 32);
    const tp = top.getContext('2d');
    tp.fillStyle = pal.platTop;
    tp.fillRect(0, 0, 128, 32);
    if (theme === 1) {
      for (let x = 0; x < 128; x += 8) {
        tp.fillStyle = (x / 8) % 2 ? '#3ad67a' : '#2fbf68';
        tp.beginPath();
        tp.moveTo(x, 32);
        tp.lineTo(x + 4, 6 + (x % 3));
        tp.lineTo(x + 8, 32);
        tp.fill();
      }
    } else if (theme === 3) {
      for (let x = 0; x < 128; x += 16) {
        tp.fillStyle = (x / 16) % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
        tp.fillRect(x, 0, 16, 32);
      }
      tp.fillStyle = 'rgba(180,255,240,0.55)';
      tp.fillRect(0, 2, 128, 2);
    } else if (theme === 2) {
      tp.strokeStyle = 'rgba(60,20,10,0.35)';
      for (let x = 0; x < 128; x += 18) {
        tp.beginPath(); tp.moveTo(x, 0); tp.lineTo(x, 32); tp.stroke();
      }
    } else {
      for (let x = 0; x < 128; x += 32) {
        tp.fillStyle = (x / 32) % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
        tp.fillRect(x, 0, 30, 32);
        tp.strokeStyle = 'rgba(20,12,30,0.35)';
        tp.strokeRect(x + 0.5, 0.5, 31, 31);
      }
    }

    const side = mk(32, 128);
    const sd = side.getContext('2d');
    sd.fillStyle = pal.platSide;
    sd.fillRect(0, 0, 32, 128);
    const sg = sd.createLinearGradient(0, 0, 32, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0.05)');
    sg.addColorStop(1, 'rgba(0,0,0,0.45)');
    sd.fillStyle = sg;
    sd.fillRect(0, 0, 32, 128);
    sd.strokeStyle = 'rgba(0,0,0,0.28)';
    for (let y = 16; y < 128; y += 22) {
      sd.beginPath(); sd.moveTo(0, y); sd.lineTo(32, y - 6); sd.stroke();
    }

    const tiles = { face, top, side };
    this.platTiles.set(theme, tiles);
    return tiles;
  }

  _draw25DPlatform(ctx, p, pal, theme) {
    const depth = 16;
    const tiles = this._getPlatformTiles(theme);
    const floating = p.h <= 56;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2 + 6, p.y + p.h + 6, Math.max(18, p.w * 0.52), 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p.x + p.w, p.y);
    ctx.lineTo(p.x + p.w + depth, p.y - depth * 0.45);
    ctx.lineTo(p.x + p.w + depth, p.y + p.h - depth * 0.45);
    ctx.lineTo(p.x + p.w, p.y + p.h);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = pal.platSide;
    ctx.fillRect(p.x + p.w - 4, p.y - depth, depth + 12, p.h + depth + 8);
    const sidePat = ctx.createPattern(tiles.side, 'repeat');
    if (sidePat) {
      ctx.fillStyle = sidePat;
      ctx.fillRect(p.x + p.w - 4, p.y - depth, depth + 12, p.h + depth + 8);
    }
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + depth, p.y - depth * 0.45);
    ctx.lineTo(p.x + p.w + depth, p.y - depth * 0.45);
    ctx.lineTo(p.x + p.w, p.y);
    ctx.closePath();
    ctx.clip();
    const topPat = ctx.createPattern(tiles.top, 'repeat');
    ctx.fillStyle = topPat || pal.platTop;
    ctx.fillRect(p.x - 2, p.y - depth - 2, p.w + depth + 8, depth + 6);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(p.x, p.y, p.w, p.h);
    ctx.clip();
    const facePat = ctx.createPattern(tiles.face, 'repeat');
    ctx.fillStyle = facePat || pal.platFace;
    ctx.fillRect(p.x, p.y, p.w, p.h);

    const aoH = Math.min(18, p.h);
    const ao = ctx.createLinearGradient(0, p.y, 0, p.y + aoH);
    ao.addColorStop(0, 'rgba(0,0,0,0.28)');
    ao.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ao;
    ctx.fillRect(p.x, p.y, p.w, aoH);
    const botH = Math.min(16, p.h);
    const bot = ctx.createLinearGradient(0, p.y + p.h - botH, 0, p.y + p.h);
    bot.addColorStop(0, 'rgba(0,0,0,0)');
    bot.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = bot;
    ctx.fillRect(p.x, p.y + p.h - botH, p.w, botH);

    const cap = ctx.createLinearGradient(p.x, 0, p.x + 10, 0);
    cap.addColorStop(0, 'rgba(255,255,255,0.16)');
    cap.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cap;
    ctx.fillRect(p.x, p.y, 10, p.h);
    const capR = ctx.createLinearGradient(p.x + p.w - 10, 0, p.x + p.w, 0);
    capR.addColorStop(0, 'rgba(0,0,0,0)');
    capR.addColorStop(1, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = capR;
    ctx.fillRect(p.x + p.w - 10, p.y, 10, p.h);
    ctx.restore();

    if (theme === 1) {
      ctx.fillStyle = '#49e08a';
      for (let gx = p.x + 6; gx < p.x + p.w - 4; gx += 14) {
        ctx.beginPath();
        ctx.moveTo(gx, p.y + 1);
        ctx.quadraticCurveTo(gx + 4, p.y + 12, gx + 8, p.y + 1);
        ctx.fill();
      }
    } else if (theme === 0 || theme === 4) {
      ctx.fillStyle = theme === 4 ? 'rgba(130, 150, 70, 0.85)' : 'rgba(78, 160, 96, 0.88)';
      for (let gx = p.x + 10; gx < p.x + p.w - 8; gx += 46) {
        const wob = this._hash(gx) * 8;
        ctx.beginPath();
        ctx.ellipse(gx + wob, p.y + 3, 9, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
        if (floating && this._hash(gx + 3) > 0.45) {
          ctx.strokeStyle = theme === 4 ? 'rgba(120,140,60,0.7)' : 'rgba(70,150,90,0.75)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(gx, p.y + 4);
          ctx.quadraticCurveTo(gx + 4, p.y + 14, gx - 2, p.y + 22);
          ctx.stroke();
        }
      }
    } else if (theme === 3) {
      ctx.fillStyle = '#38f5ff';
      ctx.fillRect(p.x, p.y + 5, p.w, 2);
    }

    if (floating && (theme === 0 || theme === 4) && p.w > 70) {
      const spots = Math.max(1, Math.floor(p.w / 90));
      for (let i = 0; i < spots; i++) {
        const hx = p.x + (i + 0.5) * (p.w / spots);
        const len = 16 + this._hash(hx) * 10;
        ctx.strokeStyle = 'rgba(210, 200, 180, 0.7)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(hx, p.y + p.h);
        ctx.lineTo(hx, p.y + p.h + len);
        ctx.stroke();
        if (theme === 0) {
          ctx.fillStyle = '#f6e7b0';
          ctx.fillRect(hx - 2.2, p.y + p.h + len, 4.4, 9);
          ctx.fillStyle = '#ffd36a';
          ctx.beginPath();
          ctx.ellipse(hx, p.y + p.h + len - 1, 2.2, 3.4, 0, 0, Math.PI * 2);
          ctx.fill();
          this._drawGlow(ctx, hx, p.y + p.h + len - 2, 16, 'rgba(255, 200, 90, 0.45)');
        } else {
          ctx.fillStyle = '#d8b36a';
          ctx.beginPath();
          ctx.arc(hx, p.y + p.h + len + 3, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.fillStyle = pal.platRim;
    ctx.fillRect(p.x, p.y, p.w, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(p.x, p.y, p.w, 1);
  }

  _drawPuzzle(ctx, pz, pal, t) {
    for (const pl of (pz.plates || [])) {
      ctx.fillStyle = pl.active ? '#38f5d4' : '#f6c453';
      ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
      if (pl.active) this._drawGlow(ctx, pl.x + pl.w / 2, pl.y, 34, 'rgba(56,245,212,0.5)');
    }
    for (const b of (pz.blocks || [])) {
      ctx.fillStyle = '#3896db';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = '#94deff';
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + 9, b.y - 6); ctx.lineTo(b.x + b.w + 9, b.y - 6); ctx.lineTo(b.x + b.w, b.y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.strokeRect(b.x + 5, b.y + 5, b.w - 10, b.h - 10);
    }
    if (pz.type === 'mirrors' && pz.nodes && pz.nodes.length >= 2) {
      const [m1, m2] = pz.nodes;
      ctx.save();
      ctx.strokeStyle = pz.solved ? '#5effc8' : '#ffe066';
      ctx.lineWidth = pz.solved ? 6 : 3.5;
      ctx.beginPath(); ctx.moveTo(m1.x - 160, m1.y); ctx.lineTo(m1.x, m1.y);
      if (m1.active) { ctx.lineTo(m2.x, m2.y); if (m2.active) ctx.lineTo(m2.x + 260, m2.y + 80); }
      ctx.stroke();
      ctx.restore();
    }
    for (const n of (pz.nodes || [])) {
      const col = n.active ? '#38f5c8' : '#f6c453';
      this._drawGlow(ctx, n.x, n.y, n.active ? 48 : 28, n.active ? 'rgba(56,245,200,0.52)' : 'rgba(246,196,83,0.32)');
      ctx.fillStyle = '#1f284a';
      ctx.beginPath(); ctx.roundRect(n.x - 20, n.y - 20, 40, 48, 10); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.roundRect(n.x - 20, n.y - 20, 40, 48, 10); ctx.stroke();
      if (n.active) {
        ctx.fillStyle = '#8affef';
        ctx.beginPath(); ctx.arc(n.x, n.y - 26 - Math.sin(t * 9) * 3, 9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.glyph || '✦', n.x, n.y + 10);
    }
  }

  _drawPortal(ctx, x, y, unlocked, pal, t) {
    ctx.save();
    ctx.translate(x, y - 10);
    if (unlocked) {
      this._drawGlow(ctx, 0, 0, 86, 'rgba(56, 226, 212, 0.60)');
      ctx.strokeStyle = '#38e2d4'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(0, 0, 32, 50, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#f6c453'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 22 + Math.sin(t * 5) * 3, 38, t * 1.5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(205, 255, 250, 0.72)';
      ctx.beginPath(); ctx.ellipse(0, 0, 15, 27, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(180, 190, 220, 0.48)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, 0, 30, 48, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f6c453';
      ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🔒', 0, 8);
    }
    ctx.restore();
  }

  _drawNesrine(ctx, p, t) {
    ctx.save();
    if (p.invuln > 0 && Math.floor(p.invuln * 16) % 2 === 0) ctx.globalAlpha = 0.48;

    const footX = p.x + p.w / 2;
    const footY = p.y + p.h;
    if (p.grounded) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.beginPath(); ctx.ellipse(footX, footY, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
    }

    if (p.trail && p.trail.length > 1 && (Math.abs(p.vx) > 30 || !p.grounded)) {
      ctx.strokeStyle = 'rgba(56, 226, 212, 0.48)';
      ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath();
      p.trail.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
    }

    let key = 'nesrine_idle_0';
    const hurt = p.invuln > 0.7;
    if (hurt) {
      key = 'nesrine_fall';
    } else if (p.attackTimer > 0) {
      const prog = 1 - Math.min(1, p.attackTimer / 0.22);
      const fi = Math.min(2, Math.floor(prog * 3));
      key = 'nesrine_attack_' + fi;
    } else if (!p.grounded) {
      key = p.vy < 40 ? 'nesrine_jump' : 'nesrine_fall';
    } else if (p.animState === 'run') {
      const fi = Math.floor((p.animTime || 0) * 12) % 8;
      key = 'nesrine_run_' + fi;
    } else {
      const seq = [0, 1, 2, 1];
      const fi = seq[Math.floor(t * 3) % 4];
      key = 'nesrine_idle_' + fi;
    }
    let img = getSprite(key);
    let anchored = true;
    if (!img) {
      anchored = false;
      const fallback = key.indexOf('nesrine_run') === 0 ? 'nesrine_run'
        : key.indexOf('nesrine_attack') === 0 ? 'nesrine_attack'
        : (key === 'nesrine_jump' || key === 'nesrine_fall') ? 'nesrine_jump'
        : 'nesrine_idle';
      img = getSprite(fallback);
    }

    const targetH = 92;
    ctx.translate(footX, footY);

    if (p.shieldTimer > 0) {
      this._drawGlow(ctx, 0, -targetH * 0.48, 60, 'rgba(246, 196, 83, 0.48)');
      ctx.strokeStyle = '#ffe082'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -targetH * 0.48, 46 + Math.sin(t * 10) * 2.5, 0, Math.PI * 2); ctx.stroke();
    }

    if (p.animState === 'doubleJump') {
      ctx.translate(0, -targetH * 0.48);
      ctx.rotate(p.animTime * 15 * p.facing);
      ctx.translate(0, targetH * 0.48);
    }

    if (hurt) ctx.globalAlpha *= 0.72;

    ctx.scale(p.facing * (p.squashX || 1), (p.squashY || 1));

    let drawn = false;
    if (img) {
      try {
        if (anchored) {
          const drawH = targetH / 0.87;
          const drawW = drawH * (img.naturalWidth / img.naturalHeight);
          if (drawW > 8 && drawH > 8) {
            ctx.drawImage(img, -0.403 * drawW, -0.982 * drawH + 2, drawW, drawH);
            drawn = true;
          }
        } else {
          const aspect = img.naturalWidth / img.naturalHeight;
          const drawW = targetH * aspect;
          if (drawW > 8) {
            ctx.drawImage(img, -drawW * 0.5, -targetH + 3, drawW, targetH);
            drawn = true;
          }
        }
      } catch (e) {
        drawn = false;
      }
    }
    if (!drawn) this._drawFallbackHero(ctx, targetH, p);

    if (p.attackTimer > 0) {
      this._drawGlow(ctx, 40, -42, 42, 'rgba(86, 248, 255, 0.55)');
      ctx.strokeStyle = '#7affff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(30, -42, 36, -0.95, 0.95); ctx.stroke();
    }
    ctx.restore();
  }

  _drawCompanion(ctx, who, footX, footY, facing, t) {
    ctx.save();
    ctx.translate(footX, footY);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 5.5, 0, 0, Math.PI * 2); ctx.fill();

    const bob = Math.sin(t * 3.5) * 2.5;
    if (who === 'family') {
      const pImg = getSprite('family_parent');
      const cImg = getSprite('family_child');
      if (!pImg) this._drawFallbackCompanion(ctx, 'yasmine', 92);
      if (!cImg) this._drawFallbackCompanion(ctx, 'marouan', 70);
      if (pImg) {
        const h = 92, w = h * (pImg.naturalWidth / pImg.naturalHeight);
        ctx.drawImage(pImg, -w * 0.5 + 10, -h + bob, w, h);
      }
      if (cImg) {
        const h = 72, w = h * (cImg.naturalWidth / cImg.naturalHeight);
        ctx.drawImage(cImg, -w * 0.5 + 72, -h + Math.sin(t * 5) * 4, w, h);
      }
      ctx.strokeStyle = 'rgba(255, 224, 140, 0.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-180, -135); ctx.quadraticCurveTo(0, -108, 160, -135); ctx.stroke();
      [-140, -80, -20, 40, 100, 145].forEach((lx, idx) => {
        const ly = -124 + Math.cos(lx * 0.01) * 10;
        this._drawGlow(ctx, lx, ly, 26, 'rgba(255, 215, 110, 0.65)');
        ctx.fillStyle = idx % 2 === 0 ? '#ffe57a' : '#ff9c66';
        ctx.beginPath(); ctx.arc(lx, ly, 6, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
      return;
    }

    const step = Math.floor(t * 4) % 2;
    const walk = getSprite(who + '_walk_' + step);
    const img = walk || getSprite(who);
    if (who === 'yasmine') this._drawGlow(ctx, 0, -48, 52, 'rgba(246, 196, 83, 0.42)');
    ctx.scale(facing, 1);
    const h = who === 'marouan' ? 98 : 92;
    let drawn = false;
    if (img) {
      try {
      if (walk) {
        const anchor = who === 'marouan' ? 0.478 : 0.517;
        const drawH = h / 0.96;
        const drawW = drawH * (img.naturalWidth / img.naturalHeight);
        const stepBob = step === 0 ? 0 : -2;
        ctx.drawImage(img, -anchor * drawW, -0.982 * drawH + 2 + stepBob, drawW, drawH);
        drawn = true;
      } else {
        const w = h * (img.naturalWidth / img.naturalHeight);
        if (w > 8) {
          ctx.drawImage(img, -w * 0.5, -h + bob + 3, w, h);
          drawn = true;
        }
      }
      } catch (e) {
        drawn = false;
      }
    }
    if (!drawn) this._drawFallbackCompanion(ctx, who, h);
    ctx.restore();
  }

  _drawEnemy(ctx, en, t) {
    ctx.save();
    const cx = en.x + en.w / 2;
    const footY = en.y + en.h;
    const flying = (en.type === 'book' || en.type === 'sparkbee' || en.type === 'mechabee' || en.type === 'gargoyle');
    const bob = Math.sin(t * (flying ? 8 : 10) + en.x * 0.04) * (flying ? 7 : 3);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath(); ctx.ellipse(cx, footY + (flying ? 12 : 0), 22, 5.5, 0, 0, Math.PI * 2); ctx.fill();

    ctx.translate(cx, footY + bob);
    // Enemy sprites were generated facing LEFT -> mirror horizontally when moving RIGHT (facing === 1)
    ctx.scale(en.facing === 1 ? -1 : 1, 1);

    const img = getSprite(ENEMY_SPRITE[en.type]);
    const targetH = en.type === 'mossgolem' || en.type === 'armor' ? 76 : 66;
    if (en.type === 'spintop') {
      ctx.translate(0, -targetH * 0.5);
      ctx.rotate(t * 6);
      ctx.translate(0, targetH * 0.5);
    } else {
      const step = Math.sin(t * (flying ? 7 : 9) + en.x * 0.05);
      ctx.scale(1 + step * 0.035, 1 - step * 0.045);
      ctx.rotate(step * 0.04);
    }
    let drawn = false;
    if (img) {
      try {
        const w = targetH * (img.naturalWidth / img.naturalHeight);
        if (w > 8) {
          ctx.drawImage(img, -w * 0.5, -targetH + 4, w, targetH);
          drawn = true;
        }
      } catch (e) {
        drawn = false;
      }
    }
    if (!drawn) this._drawFallbackEnemy(ctx, en.type, targetH);
    ctx.restore();
  }

  _drawBoss(ctx, b, t) {
    ctx.save();
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const hover = Math.sin(t * (3.2 + b.phase * 0.8)) * 12;

    // Dramatic phase aura behind boss!
    const auraCol = b.phase >= 3
      ? 'rgba(255, 55, 85, 0.58)'
      : b.phase === 2
        ? 'rgba(255, 165, 55, 0.48)'
        : 'rgba(170, 110, 255, 0.36)';
    this._drawGlow(ctx, cx, cy + hover, 145, auraCol);

    // Phase 3 crackling energy rings
    if (b.phase >= 3) {
      ctx.strokeStyle = 'rgba(255, 110, 130, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy + hover, 108 + Math.sin(t * 14) * 6, t * 2, t * 2 + Math.PI * 1.4); ctx.stroke();
    }

    ctx.translate(cx, cy + hover);
    const bossFlash = b.hurtTimer > 0 && Math.floor(b.hurtTimer * 22) % 2 === 0;
    const breathe = 1 + Math.sin(t * 4.5) * 0.03;
    ctx.scale(breathe, 1 / breathe);

    const img = getSprite(BOSS_SPRITE[b.id]);
    // Large, imposing boss (>=40% of screen height!)
    const targetH = 225;
    let drawn = false;
    if (img) {
      try {
        const w = targetH * (img.naturalWidth / img.naturalHeight);
        if (w > 8) {
          ctx.drawImage(img, -w * 0.5, -targetH * 0.52, w, targetH);
          drawn = true;
        }
      } catch (e) {
        drawn = false;
      }
    }
    if (!drawn) this._drawFallbackBoss(ctx, targetH);
    if (bossFlash) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(-targetH, -targetH, targetH * 2, targetH * 2);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  }

  _drawCinematicStage(ctx, stage, pal, t) {
    const b = stage.beat;
    this._draw25DPlatform(ctx, { x: -120, y: 360, w: 980, h: 190 }, pal, stage.worldTheme);
    if (b.portal) {
      this._drawPortal(ctx, 470, 290, true, pal, t);
    }
    const actors = b.actors || [];
    if (actors.includes('nesrine')) {
      this._drawNesrine(ctx, { x: 145, y: 312, w: 30, h: 48, facing: 1, grounded: true, animState: 'idle', animTime: t, vx: 0, trail: [] }, t);
    }
    if (actors.includes('yasmine')) {
      this._drawCompanion(ctx, 'yasmine', 245, 360, -1, t);
    }
    if (actors.includes('marouan')) {
      this._drawCompanion(ctx, 'marouan', 318, 360, -1, t);
    }
    if (actors.includes('family')) {
      this._drawCompanion(ctx, 'family', 415, 360, -1, t);
    }
    for (const id of ['boss0', 'boss1', 'boss2', 'boss3']) {
      if (actors.includes(id)) {
        this._drawBoss(ctx, { id, x: 430, y: 205, w: 84, h: 84, phase: 1, hurtTimer: 0 }, t);
      }
    }
  }


  _drawFallbackHero(ctx, h, p) {
    // Always-visible procedural Nesrine if the sprite is missing or fails to decode.
    const pose = (!p.grounded) ? 1 : 0;
    ctx.fillStyle = '#1d4f86';
    ctx.beginPath(); ctx.roundRect(-13, -h * 0.62, 26, h * 0.40, 8); ctx.fill();
    ctx.fillStyle = '#2f6fb3';
    ctx.fillRect(-11, -h * 0.28, 9, h * 0.26);
    ctx.fillRect(2, -h * 0.28, 9, h * 0.26);
    ctx.fillStyle = '#5a3a28';
    ctx.fillRect(-12, -h * 0.06, 10, 6);
    ctx.fillRect(2, -h * 0.06, 10, 6);
    ctx.fillStyle = '#f0c2a0';
    ctx.beginPath(); ctx.arc(2, -h * 0.74, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2418';
    ctx.beginPath(); ctx.arc(0, -h * 0.78, 14, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#38e2d4';
    ctx.beginPath();
    ctx.moveTo(-6, -h * 0.62);
    ctx.quadraticCurveTo(-28, -h * (pose ? 0.42 : 0.55), -34, -h * 0.48);
    ctx.quadraticCurveTo(-18, -h * 0.50, -4, -h * 0.56);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(6, -h * 0.74, 1.8, 0, Math.PI * 2); ctx.fill();
  }

  _drawFallbackCompanion(ctx, who, h) {
    const cloak = who === 'marouan' ? '#2f6f78' : '#e0b15a';
    ctx.fillStyle = cloak;
    ctx.beginPath(); ctx.roundRect(-16, -h * 0.62, 32, h * 0.58, 10); ctx.fill();
    ctx.fillStyle = '#f0c2a0';
    ctx.beginPath(); ctx.arc(0, -h * 0.74, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = who === 'marouan' ? '#2a211c' : '#3a2418';
    ctx.beginPath(); ctx.arc(0, -h * 0.78, 13, Math.PI, Math.PI * 2); ctx.fill();
  }

  _drawFallbackEnemy(ctx, type, h) {
    const colors = {
      book: '#c9a36a', armor: '#8d93a8', gargoyle: '#6d6488',
      spiky: '#6fbf4a', sparkbee: '#f0c23a', mossgolem: '#4e8a55',
      shadowmask: '#3c3458', mistlancer: '#7d6aa8', spintop: '#d07050',
      motodrone: '#4aa0c8', mechabee: '#d8b040', crabclaw: '#d06048'
    };
    ctx.fillStyle = colors[type] || '#c45b7a';
    ctx.beginPath(); ctx.roundRect(-h * 0.38, -h * 0.92, h * 0.76, h * 0.86, 12); ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.arc(-h * 0.12, -h * 0.58, h * 0.08, 0, Math.PI * 2); ctx.arc(h * 0.14, -h * 0.58, h * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1020';
    ctx.beginPath(); ctx.arc(-h * 0.10, -h * 0.58, h * 0.035, 0, Math.PI * 2); ctx.arc(h * 0.16, -h * 0.58, h * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-h * 0.38, -h * 0.92, h * 0.76, h * 0.86);
  }

  _drawFallbackBoss(ctx, h) {
    ctx.fillStyle = '#6a2a88';
    ctx.beginPath(); ctx.ellipse(0, -h * 0.42, h * 0.38, h * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4e6ff';
    ctx.beginPath(); ctx.arc(-h * 0.12, -h * 0.52, h * 0.06, 0, Math.PI * 2); ctx.arc(h * 0.12, -h * 0.52, h * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath(); ctx.arc(-h * 0.12, -h * 0.52, h * 0.028, 0, Math.PI * 2); ctx.arc(h * 0.12, -h * 0.52, h * 0.028, 0, Math.PI * 2); ctx.fill();
  }

  _drawGlow(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  _drawStar(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.46;
      const px = x + Math.cos(ang) * rad;
      const py = y + Math.sin(ang) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
}
