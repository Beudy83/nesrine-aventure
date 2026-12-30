// 60 FPS Fixed-Timestep 2.5D Platformer-Puzzle-Boss Engine
import { WORLDS } from './levels.js';

const FIXED_DT = 1 / 60;
const GRAVITY = 1520;
const MOVE_SPEED = 290;
const JUMP_VEL = -590;
const DOUBLE_JUMP_VEL = -540;

function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class GameEngine {
  constructor(audio, callbacks) {
    this.audio = audio;
    this.cb = callbacks; // { onHudUpdate, onToast, onLevelComplete, onBossDefeated }
    this.worldIndex = 0;
    this.levelIndex = 0;
    this.level = null;
    this.running = false;
    this.paused = false;
    this.time = 0;
    this.accum = 0;
    this.camX = 0;
    this.camY = 340;
    this.shake = 0;
    this.yasmineTimer = 0;

    this.player = null;
    this.projectiles = [];
    this.particles = [];
    this.input = { left: false, right: false, jump: false, attack: false, action: false };
    this._prevJump = false;
    this._prevAttack = false;
    this._prevAction = false;
    this._jumpBuffer = 0;

    // FPS tracking
    this._fpsFrames = 0;
    this._fpsTimer = 0;
    this.fps = 60;
  }

  loadLevel(worldIndex, levelIndex) {
    this.worldIndex = worldIndex;
    this.levelIndex = levelIndex;
    const wDef = WORLDS[worldIndex];
    const lDef = wDef.levels[levelIndex];

    // Deep clone mutable level data
    const lvl = JSON.parse(JSON.stringify(lDef));
    lvl.platforms.forEach((p) => {
      p.baseX = p.x; p.baseY = p.y; p.dx = 0; p.dy = 0;
    });
    (lvl.springs || []).forEach((s) => { s.anim = 0; });
    (lvl.checkpoints || []).forEach((c) => { c.activated = false; });
    (lvl.collectibles || []).forEach((c) => { c.collected = false; });
    (lvl.enemies || []).forEach((e) => {
      e.w = 34; e.h = 36; e.vx = 95; e.facing = 1; e.alive = true; e.hp = 2;
      e.turnCooldown = 0; e.shootTimer = 1.6 + Math.random();
    });
    if (lvl.puzzle) {
      lvl.puzzle.solved = false;
      (lvl.puzzle.blocks || []).forEach((b) => { b.vy = 0; });
    }
    if (lvl.boss) {
      lvl.boss = {
        ...lvl.boss,
        w: 84, h: 84, hp: lvl.boss.maxHp, phase: 1, alive: true,
        vx: -130, vy: 0, baseY: lvl.boss.y,
        attackTimer: 1.5, hurtTimer: 0, dashTimer: 0
      };
    }

    this.level = lvl;
    this.projectiles = [];
    this.particles = [];
    this.shake = 0;
    this.yasmineTimer = 0;
    this.spawnPoint = { ...lvl.spawn };

    this.player = {
      x: lvl.spawn.x, y: lvl.spawn.y, w: 30, h: 48,
      vx: 0, vy: 0, facing: 1,
      grounded: false, coyote: 0, jumpsLeft: 2,
      hp: 5, maxHp: 5, invuln: 0, shieldTimer: 0,
      yasmineCharge: 1.0,
      attackTimer: 0, attackCooldown: 0,
      animState: 'idle', animTime: 0,
      squashX: 1, squashY: 1,
      trail: [],
      collected: 0,
      maxCollect: (lvl.collectibles || []).length,
      speedBoost: 0
    };

    this.camX = (lvl.isBoss && lvl.boss) ? (this.player.x + lvl.boss.x) * 0.5 : this.player.x + 120;
    this.camY = Math.min(360, this.player.y - 40);
    this.running = true;
    this.paused = false;

    const musicTheme = lvl.isBoss ? 'boss' : wDef.music;
    this.audio.playMusic(musicTheme);
    this._notifyHud();
  }

  step(realDt) {
    // FPS counter
    this._fpsFrames++;
    this._fpsTimer += realDt;
    if (this._fpsTimer >= 0.5) {
      this.fps = Math.round(this._fpsFrames / this._fpsTimer);
      this._fpsFrames = 0;
      this._fpsTimer = 0;
    }

    const dt = Math.min(realDt, 0.05);
    this.time += dt;
    if (!this.running || this.paused || !this.level) return;

    this._pollGamepad();
    this.accum += dt;
    while (this.accum >= FIXED_DT) {
      this._fixedUpdate(FIXED_DT);
      this.accum -= FIXED_DT;
    }
  }

  _pollGamepad() {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads && pads[0];
    if (!gp) return;
    const ax = gp.axes[0] || 0;
    if (ax < -0.35 || gp.buttons[14]?.pressed) this.input.left = true;
    else if (this._gpUsed) this.input.left = false;
    if (ax > 0.35 || gp.buttons[15]?.pressed) this.input.right = true;
    else if (this._gpUsed) this.input.right = false;
    if (gp.buttons[0]?.pressed) this.input.jump = true;
    if (gp.buttons[2]?.pressed || gp.buttons[1]?.pressed) this.input.attack = true;
    if (gp.buttons[3]?.pressed) this.input.action = true;
    if (Math.abs(ax) > 0.35 || gp.buttons.some((b) => b.pressed)) this._gpUsed = true;
  }

  _fixedUpdate(dt) {
    const p = this.player;
    const lvl = this.level;
    const jumpPressed = this.input.jump && !this._prevJump;
    const attackPressed = this.input.attack && !this._prevAttack;
    const actionPressed = this.input.action && !this._prevAction;
    this._prevJump = this.input.jump;
    this._prevAttack = this.input.attack;
    this._prevAction = this.input.action;

    if (jumpPressed) this._jumpBuffer = 0.12;
    else if (this._jumpBuffer > 0) this._jumpBuffer -= dt;

    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 3);
    if (this.yasmineTimer > 0) this.yasmineTimer = Math.max(0, this.yasmineTimer - dt);

    // 1. Update Moving Platforms
    for (const pl of lvl.platforms) {
      if (pl.moving) {
        const oldX = pl.x, oldY = pl.y;
        const phase = Math.sin(this.time * pl.moving.speed);
        pl.x = pl.baseX + phase * pl.moving.dx;
        pl.y = pl.baseY + phase * pl.moving.dy;
        pl.dx = pl.x - oldX;
        pl.dy = pl.y - oldY;
      } else {
        pl.dx = 0; pl.dy = 0;
      }
    }

    // 2. Player Horizontal Movement
    const moveDir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    const maxSpeed = (this.worldIndex === 3 ? MOVE_SPEED * 1.18 : MOVE_SPEED) + (p.speedBoost > 0 ? 190 : 0);
    if (p.speedBoost > 0) p.speedBoost = Math.max(0, p.speedBoost - dt);

    if (moveDir !== 0) {
      p.vx += moveDir * 2400 * dt;
      if (Math.abs(p.vx) > maxSpeed) p.vx = Math.sign(p.vx) * maxSpeed;
    } else {
      p.vx *= p.grounded ? 0.74 : 0.90;
      if (Math.abs(p.vx) < 8) p.vx = 0;
    }
    if (Math.abs(p.vx) > 5) p.facing = Math.sign(p.vx);

    // 3. Coyote Time & Jump / Double Jump
    if (p.grounded) {
      p.coyote = 0.10;
      p.jumpsLeft = 2;
    } else if (p.coyote > 0) {
      p.coyote -= dt;
    }

    if (this._jumpBuffer > 0) {
      if (p.coyote > 0) {
        p.vy = JUMP_VEL;
        p.grounded = false;
        p.coyote = 0;
        p.jumpsLeft = 1;
        this._jumpBuffer = 0;
        p.squashX = 0.82; p.squashY = 1.22;
        this.audio.playSfx('jump');
        this._spawnParticles(p.x + p.w / 2, p.y + p.h, 6, '#dbe8ff');
      } else if (p.jumpsLeft > 0) {
        p.vy = DOUBLE_JUMP_VEL;
        p.jumpsLeft = 0;
        this._jumpBuffer = 0;
        p.animState = 'doubleJump';
        p.animTime = 0;
        p.squashX = 0.85; p.squashY = 1.18;
        this.audio.playSfx('doubleJump');
        this._spawnParticles(p.x + p.w / 2, p.y + p.h, 10, '#38e2d4');
      }
    }

    // 4. Axis-Separated Movement & Exact Ground Snap (ZERO jitter!)
    // X axis
    p.x += p.vx * dt;
    if (p.x < 8) { p.x = 8; p.vx = 0; }
    if (p.x + p.w > lvl.width - 8) { p.x = lvl.width - 8 - p.w; p.vx = 0; }

    for (const pl of lvl.platforms) {
      if (aabb(p, pl)) {
        if (p.vx > 0) { p.x = pl.x - p.w; p.vx = 0; }
        else if (p.vx < 0) { p.x = pl.x + pl.w; p.vx = 0; }
      }
    }

    // Pushable puzzle blocks on X axis
    if (lvl.puzzle && lvl.puzzle.blocks) {
      for (const b of lvl.puzzle.blocks) {
        if (aabb(p, b)) {
          const push = p.vx > 0 ? 1 : -1;
          b.x += push * 130 * dt;
          if (push > 0) p.x = b.x - p.w;
          else p.x = b.x + b.w;
        }
      }
    }

    // Y axis
    const wasGrounded = p.grounded;
    p.grounded = false;
    p.vy = Math.min(920, p.vy + GRAVITY * dt);
    p.y += p.vy * dt;

    for (const pl of lvl.platforms) {
      if (aabb(p, pl)) {
        if (p.vy >= 0 && (p.y + p.h - p.vy * dt) <= pl.y + 14) {
          // Exact snap to ground!
          p.y = pl.y - p.h;
          p.vy = 0;
          p.grounded = true;
          p.x += pl.dx;
          p.y += pl.dy;
        } else if (p.vy < 0 && (p.y - p.vy * dt) >= pl.y + pl.h - 14) {
          p.y = pl.y + pl.h;
          p.vy = 0;
        }
      }
    }

    if (!wasGrounded && p.grounded) {
      p.squashX = 1.18; p.squashY = 0.84;
      this.audio.playSfx('land');
      this._spawnParticles(p.x + p.w / 2, p.y + p.h, 4, '#cbd8f5');
    }

    // Smoothly relax squash & stretch
    p.squashX += (1 - p.squashX) * 0.22;
    p.squashY += (1 - p.squashY) * 0.22;

    // 5. Springs & Speed Pads
    for (const s of (lvl.springs || [])) {
      if (s.anim > 0) s.anim = Math.max(0, s.anim - dt * 2.5);
      if (aabb(p, { x: s.x, y: s.y - 6, w: 32, h: 22 }) && p.vy >= -40) {
        p.vy = s.power || -680;
        p.grounded = false;
        p.jumpsLeft = 1;
        s.anim = 1;
        this.audio.playSfx('spring');
        this._spawnParticles(s.x + 16, s.y, 12, '#ffe066');
      }
    }
    for (const sp of (lvl.speedPads || [])) {
      if (aabb(p, { x: sp.x, y: sp.y - 10, w: sp.w, h: 20 })) {
        p.speedBoost = 1.2;
        p.vx = sp.dir * 520;
        this.audio.playSfx('boost');
      }
    }

    // 6. Pit / Hazard Respawn
    if (p.y > 680) {
      this._hurtPlayer(1, true);
      p.x = this.spawnPoint.x;
      p.y = this.spawnPoint.y;
      p.vx = 0; p.vy = 0;
    }

    // 7. Timers & Attack / Action
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
    if (p.shieldTimer > 0) p.shieldTimer = Math.max(0, p.shieldTimer - dt);
    if (p.attackTimer > 0) p.attackTimer = Math.max(0, p.attackTimer - dt);
    if (p.attackCooldown > 0) p.attackCooldown = Math.max(0, p.attackCooldown - dt);
    p.yasmineCharge = Math.min(1, p.yasmineCharge + dt * 0.08);

    if (attackPressed && p.attackCooldown <= 0) {
      p.attackTimer = 0.22;
      p.attackCooldown = 0.28;
      this.audio.playSfx('attack');
      // Spawn magical projectile
      this.projectiles.push({
        x: p.x + p.w / 2 + p.facing * 20,
        y: p.y + p.h * 0.45,
        vx: p.facing * 520, vy: 0, r: 8, fromPlayer: true, life: 0.75
      });
      this._tryInteractPuzzle(true);
    }

    if (actionPressed) {
      const interacted = this._tryInteractPuzzle(false);
      if (!interacted && p.yasmineCharge >= 1) {
        // Yasmine Support Ability: Heal + Golden Shield!
        p.yasmineCharge = 0;
        if (p.hp < p.maxHp) p.hp++;
        p.shieldTimer = 4.5;
        this.yasmineTimer = 2.8;
        this.audio.playSfx('heal');
        this._spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 18, '#f6c453');
        this.cb.onToast('yasmine', 'Yasmine', "Bouclier d'or activé ! Je veille sur toi, Nesrine !");
        this._notifyHud();
      }
    }

    // 8. Checkpoints
    for (const cp of (lvl.checkpoints || [])) {
      if (!cp.activated && Math.abs((p.x + p.w / 2) - cp.x) < 48 && Math.abs(p.y - cp.y) < 70) {
        cp.activated = true;
        this.spawnPoint = { x: cp.x - 15, y: cp.y - 10 };
        this.audio.playSfx('checkpoint');
        this._spawnParticles(cp.x, cp.y, 16, '#38e2d4');
        if (cp.marouanLine) this.cb.onToast('marouan', 'Oncle Marouan', cp.marouanLine);
      }
    }

    // 9. Collectibles
    for (const c of (lvl.collectibles || [])) {
      if (!c.collected && Math.hypot((p.x + p.w / 2) - c.x, (p.y + p.h / 2) - c.y) < 32) {
        c.collected = true;
        p.collected++;
        p.yasmineCharge = Math.min(1, p.yasmineCharge + 0.18);
        this.audio.playSfx('collect');
        this._spawnParticles(c.x, c.y, 10, '#ffe26a');
        this._notifyHud();
      }
    }

    // 10. Puzzle Blocks Gravity & Plate Check
    this._updatePuzzle(dt);

    // 11. Enemies Update (patrol with hysteresis — ZERO flicker!)
    this._updateEnemies(dt);

    // 12. Boss Update (3 phases)
    if (lvl.boss && lvl.boss.alive) {
      this._updateBoss(dt);
    }

    // 13. Projectiles & Particles
    this._updateProjectiles(dt);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    // 14. Animation State Machine & Scarf Trail
    const prevAnim = p.animState;
    if (p.attackTimer > 0) p.animState = 'attack';
    else if (!p.grounded) {
      if (p.animState !== 'doubleJump') p.animState = p.vy < 0 ? 'jump' : 'fall';
    } else if (Math.abs(p.vx) > 25) p.animState = 'run';
    else p.animState = 'idle';
    if (p.animState !== prevAnim) p.animTime = 0;
    else p.animTime += dt;

    p.trail.unshift({ x: p.x + p.w / 2 - p.facing * 8, y: p.y + 18 });
    if (p.trail.length > 8) p.trail.pop();

    // 15. Smooth Camera Follow + Lookahead
    const targetCamX = (lvl.isBoss && lvl.boss && lvl.boss.alive)
      ? Math.max(300, Math.min(lvl.width - 300, (p.x + lvl.boss.x) * 0.5))
      : Math.max(220, Math.min(lvl.width - 220, p.x + p.facing * ((typeof window !== 'undefined' && window.innerWidth < window.innerHeight) ? 24 : 85)));
    const targetCamY = Math.max(190, Math.min(390, p.y - 35));
    this.camX += (targetCamX - this.camX) * 0.10;
    this.camY += (targetCamY - this.camY) * 0.08;

    // 16. Exit Portal Check
    if (lvl.exit) {
      const unlocked = !lvl.exit.lockedByPuzzle || (lvl.puzzle && lvl.puzzle.solved);
      const bossClear = !lvl.boss || !lvl.boss.alive;
      if (unlocked && bossClear && Math.hypot((p.x + p.w / 2) - lvl.exit.x, (p.y + p.h / 2) - lvl.exit.y) < 48) {
        this.running = false;
        this.audio.playSfx('puzzleSolved');
        this.cb.onLevelComplete({
          worldIndex: this.worldIndex,
          levelIndex: this.levelIndex,
          stars: p.collected,
          maxStars: p.maxCollect
        });
      }
    }
  }

  _tryInteractPuzzle(fromAttack) {
    const pz = this.level?.puzzle;
    if (!pz || pz.solved || !pz.nodes) return false;
    const p = this.player;
    const px = p.x + p.w / 2;
    const py = p.y + p.h / 2;

    for (const n of pz.nodes) {
      if (Math.hypot(px - n.x, py - n.y) < (fromAttack ? 78 : 64)) {
        if (pz.type === 'mirrors') {
          n.angle = (n.angle + 1) % 3;
          n.active = (n.angle === n.target);
          this.audio.playSfx('switch');
          this._spawnParticles(n.x, n.y, 10, n.active ? '#38f5c8' : '#ffe066');
          this._checkPuzzleSolved();
          return true;
        }
        if (n.active) return true;
        if (pz.ordered) {
          const activeCount = pz.nodes.filter((x) => x.active).length;
          if (n.order === activeCount + 1) {
            n.active = true;
            this.audio.playSfx('switch');
            this._spawnParticles(n.x, n.y, 14, '#38f5c8');
          } else {
            pz.nodes.forEach((x) => { x.active = false; });
            this.audio.playSfx('hurt');
            this.cb.onToast('yasmine', 'Yasmine', "Oups ! Il faut les activer dans l'ordre exact ! On réessaie ensemble.");
          }
        } else {
          n.active = true;
          this.audio.playSfx('switch');
          this._spawnParticles(n.x, n.y, 14, '#38f5c8');
        }
        this._checkPuzzleSolved();
        return true;
      }
    }
    return false;
  }

  _updatePuzzle(dt) {
    const pz = this.level?.puzzle;
    if (!pz || pz.solved) return;
    if (pz.blocks) {
      for (const b of pz.blocks) {
        b.vy = Math.min(800, (b.vy || 0) + GRAVITY * dt);
        b.y += b.vy * dt;
        for (const pl of this.level.platforms) {
          if (aabb(b, pl) && b.vy >= 0) {
            b.y = pl.y - b.h;
            b.vy = 0;
          }
        }
      }
      if (pz.plates) {
        let changed = false;
        for (const plate of pz.plates) {
          const was = plate.active;
          plate.active = pz.blocks.some((b) => Math.abs((b.x + b.w / 2) - (plate.x + plate.w / 2)) < 42 && Math.abs((b.y + b.h) - (plate.y + plate.h)) < 24);
          if (plate.active && !was) {
            changed = true;
            this.audio.playSfx('switch');
            this._spawnParticles(plate.x + plate.w / 2, plate.y, 14, '#38f5c8');
          }
        }
        if (changed) this._checkPuzzleSolved();
      }
    }
  }

  _checkPuzzleSolved() {
    const pz = this.level?.puzzle;
    if (!pz || pz.solved) return;
    const nodesOk = !pz.nodes || pz.nodes.every((n) => n.active);
    const platesOk = !pz.plates || pz.plates.every((pl) => pl.active);
    if (nodesOk && platesOk) {
      pz.solved = true;
      this.audio.playSfx('puzzleSolved');
      this.shake = 0.35;
      this.cb.onToast('yasmine', 'Yasmine', "Bravo Nesrine ! L'énigme est résolue, le portail de sortie est ouvert !");
      this._notifyHud();
    } else {
      this._notifyHud();
    }
  }

  _updateEnemies(dt) {
    const p = this.player;
    const attackBox = p.attackTimer > 0
      ? { x: p.facing > 0 ? p.x + p.w : p.x - 42, y: p.y - 4, w: 42, h: p.h + 8 }
      : null;

    for (const en of (this.level.enemies || [])) {
      if (!en.alive) continue;
      if (en.turnCooldown > 0) en.turnCooldown -= dt;

      en.x += en.vx * dt;
      if (en.turnCooldown <= 0) {
        if (en.x <= en.minX) { en.x = en.minX; en.vx = Math.abs(en.vx); en.facing = 1; en.turnCooldown = 0.28; }
        else if (en.x + en.w >= en.maxX) { en.x = en.maxX - en.w; en.vx = -Math.abs(en.vx); en.facing = -1; en.turnCooldown = 0.28; }
      }

      // Melee hit from Nesrine
      if (attackBox && aabb(attackBox, en)) {
        this._defeatEnemy(en);
        continue;
      }

      // Contact with player
      if (aabb(p, en)) {
        if (p.vy > 80 && p.y + p.h - p.vy * dt <= en.y + 18) {
          // Stomp!
          p.vy = -440;
          this._defeatEnemy(en);
        } else {
          this._hurtPlayer(1);
        }
      }
    }
  }

  _defeatEnemy(en) {
    en.alive = false;
    this.player.yasmineCharge = Math.min(1, this.player.yasmineCharge + 0.15);
    this.audio.playSfx('enemyDefeat');
    this._spawnParticles(en.x + en.w / 2, en.y + en.h / 2, 16, '#ffd266');
    this._notifyHud();
  }

  _updateBoss(dt) {
    const b = this.level.boss;
    const p = this.player;
    if (b.hurtTimer > 0) b.hurtTimer = Math.max(0, b.hurtTimer - dt);

    // Phase calculation
    const ratio = b.hp / b.maxHp;
    const nextPhase = ratio <= 0.34 ? 3 : ratio <= 0.67 ? 2 : 1;
    if (nextPhase !== b.phase) {
      b.phase = nextPhase;
      this.shake = 0.5;
      this._spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 24, '#ff5d73');
    }

    const speedMul = 1 + (b.phase - 1) * 0.32;
    b.x += b.vx * speedMul * dt;
    if (b.x <= b.arenaMinX) { b.x = b.arenaMinX; b.vx = Math.abs(b.vx); }
    if (b.x + b.w >= b.arenaMaxX) { b.x = b.arenaMaxX - b.w; b.vx = -Math.abs(b.vx); }
    b.y = b.baseY + Math.sin(this.time * (2.2 + b.phase * 0.6)) * (b.phase >= 2 ? 75 : 42);

    // Boss attacks
    b.attackTimer -= dt;
    if (b.attackTimer <= 0) {
      b.attackTimer = Math.max(0.75, 1.75 - b.phase * 0.32);
      const dx = (p.x + p.w / 2) - (b.x + b.w / 2);
      const dy = (p.y + p.h / 2) - (b.y + b.h / 2);
      const len = Math.hypot(dx, dy) || 1;
      const spd = 250 + b.phase * 45;
      this.projectiles.push({
        x: b.x + b.w / 2, y: b.y + b.h / 2,
        vx: (dx / len) * spd, vy: (dy / len) * spd,
        r: 10, fromPlayer: false, life: 3.2
      });
      if (b.phase >= 3) {
        // Extra spread shot in Phase 3
        this.projectiles.push({
          x: b.x + b.w / 2, y: b.y + b.h / 2,
          vx: (dx / len) * spd * 0.85, vy: (dy / len) * spd * 0.85 - 110,
          r: 8, fromPlayer: false, life: 3.0
        });
      }
    }

    // Melee hit from Nesrine
    if (p.attackTimer > 0 && b.hurtTimer <= 0) {
      const atk = { x: p.facing > 0 ? p.x + p.w : p.x - 46, y: p.y - 8, w: 46, h: p.h + 16 };
      if (aabb(atk, b)) this.damageBoss(1);
    }

    // Contact damage
    if (aabb(p, b)) {
      if (p.vy > 80 && p.y + p.h - p.vy * dt <= b.y + 24 && b.hurtTimer <= 0) {
        p.vy = -520;
        this.damageBoss(1);
      } else {
        this._hurtPlayer(1);
      }
    }
    this._notifyHud();
  }

  damageBoss(amount) {
    const b = this.level?.boss;
    if (!b || !b.alive) return;
    b.hp = Math.max(0, b.hp - amount);
    b.hurtTimer = 0.28;
    this.shake = 0.35;
    this.audio.playSfx('bossHit');
    this._spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 16, '#ff8aa3');
    if (b.hp <= 0) {
      b.alive = false;
      this.shake = 0.8;
      this.audio.playSfx('bossDefeat');
      this._spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 40, '#ffe26a');
      this.running = false;
      this.cb.onBossDefeated({
        worldIndex: this.worldIndex,
        levelIndex: this.levelIndex,
        stars: this.player.collected,
        maxStars: this.player.maxCollect
      });
    }
    this._notifyHud();
  }

  _updateProjectiles(dt) {
    const p = this.player;
    const lvl = this.level;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.life <= 0) { this.projectiles.splice(i, 1); continue; }

      const box = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };
      if (pr.fromPlayer) {
        let hit = false;
        for (const en of (lvl.enemies || [])) {
          if (en.alive && aabb(box, en)) {
            this._defeatEnemy(en);
            hit = true; break;
          }
        }
        if (!hit && lvl.boss && lvl.boss.alive && lvl.boss.hurtTimer <= 0 && aabb(box, lvl.boss)) {
          this.damageBoss(1);
          hit = true;
        }
        if (hit) this.projectiles.splice(i, 1);
      } else {
        if (aabb(box, p)) {
          this._hurtPlayer(1);
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  _hurtPlayer(dmg, force = false) {
    const p = this.player;
    if (!force && (p.invuln > 0 || p.shieldTimer > 0)) return;
    p.hp = Math.max(0, p.hp - dmg);
    p.invuln = 1.25;
    this.shake = 0.4;
    this.audio.playSfx('hurt');
    this._spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 12, '#ff5d73');
    if (p.hp <= 0) {
      // Gentle respawn at checkpoint with full hearts
      p.hp = p.maxHp;
      p.x = this.spawnPoint.x;
      p.y = this.spawnPoint.y;
      p.vx = 0; p.vy = 0;
      this.cb.onToast('yasmine', 'Yasmine', "Ne lâche rien Nesrine ! Je t'ai ramenée au dernier point de contrôle.");
    }
    this._notifyHud();
  }

  _spawnParticles(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      this.particles.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 40,
        r: 2.5 + Math.random() * 3.5, color, life: 0.45 + Math.random() * 0.35, maxLife: 0.8
      });
    }
  }

  _notifyHud() {
    if (this.cb.onHudUpdate && this.player && this.level) {
      this.cb.onHudUpdate({
        hp: this.player.hp, maxHp: this.player.maxHp,
        yasmineCharge: this.player.yasmineCharge,
        collected: this.player.collected, maxCollect: this.player.maxCollect,
        levelName: this.level.shortName,
        puzzle: this.level.puzzle,
        boss: this.level.boss
      });
    }
  }

  getRenderState() {
    return {
      worldIndex: this.worldIndex,
      level: this.level,
      player: this.player,
      projectiles: this.projectiles,
      particles: this.particles,
      camX: this.camX,
      camY: this.camY,
      shake: this.shake,
      yasmineTimer: this.yasmineTimer,
      time: this.time
    };
  }
}
