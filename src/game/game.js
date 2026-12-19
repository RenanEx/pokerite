// Simulação da partida: rounds, movimento, colisão, projéteis, áreas, dano e efeitos.
// As habilidades de cada Pokémon ficam em src/characters e usam a API pública daqui
// (spawnProjectile, spawnZone, startDash, damage, cc, slow, heal...).
(function (PR) {
  const C = PR.Config;
  const U = PR.U;
  const T = PR.Types;

  const SLOTS = ['m1', 'm2', 'space', 'q', 'e', 'r'];

  class Camera {
    constructor() { this.x = 0; this.y = 0; this.ppm = 40; this.w = 800; this.h = 600; this.shake = 0; this.ox = 0; this.oy = 0; }
    resize(w, h) { this.w = w; this.h = h; }
    // h: altura acima do chão (em metros). No modo 3D, a projeção vem do renderizador (this.proj).
    worldToScreen(x, y, h = 0) {
      if (this.proj) return this.proj.w2s(x, y, h);
      return { x: (x - this.x) * this.ppm + this.w / 2 + this.ox, y: (y - this.y) * this.ppm * PR.Config.TILT + this.h / 2 + this.oy - h * this.ppm };
    }
    screenToWorld(sx, sy) { if (this.proj) return this.proj.s2w(sx, sy); return { x: (sx - this.w / 2 - this.ox) / this.ppm + this.x, y: (sy - this.h / 2 - this.oy) / (this.ppm * PR.Config.TILT) + this.y }; }
  }

  class Game {
    /**
     * opts: { mode: 'bot'|'versus'|'training', p1: charId, p2: charId, difficulty: 'easy'|'normal'|'hard' }
     */
    constructor(opts) {
      this.opts = opts;
      this.camera = new Camera();
      this.clock = 0;
      this.score = [0, 0];
      this.round = 0;
      this.hitstop = 0;
      this.paused = false;
      this.events = [];
      this.lastRoundWinner = -1;
      this.vfx = [];
      this.fxSeq = 0;

      const P1 = PR.Touch && PR.Touch.enabled ? new PR.Controllers.TouchController(this) : new PR.Controllers.MouseKeyboardController(this);
      const f1 = new PR.Fighter(PR.Characters.get(opts.p1), 0, 0, P1, 'Jogador 1');
      let c2;
      let name2 = 'Bot';
      if (opts.mode === 'versus') { c2 = new PR.Controllers.Keyboard2Controller(this); name2 = 'Jogador 2'; }
      else if (opts.mode === 'training') { c2 = new PR.AI.DummyController(this); name2 = 'Boneco'; }
      else c2 = new PR.AI.BotController(this, opts.difficulty || 'normal');
      const f2 = new PR.Fighter(PR.Characters.get(opts.p2), 1, 1, c2, name2);
      if (c2.bind) c2.bind(f2);
      this.fighters = [f1, f2];
      this.humans = this.fighters.filter((f) => f.controller.kind === 'human');
      this.startRound();
    }

    // ------------------------------------------------------------------ rounds
    startRound() {
      this.round += 1;
      this.roundTime = 0;
      this.state = 'countdown';
      this.stateT = C.COUNTDOWN;
      this.projectiles = [];
      this.zones = [];
      this.particles = [];
      this.texts = [];
      this.decoys = [];
      this.beams = [];
      this.ringR = C.ARENA_R;
      this.orb = { state: 'pending', x: 0, y: 0, r: C.ORB_R, hp: C.ORB_HP, maxHp: C.ORB_HP, lastTeam: -1, flash: 0 };
      this.capsules = C.CAPSULES.map((p) => ({ x: p.x, y: p.y, r: C.CAPSULE_R, active: false, readyAt: C.CAPSULE_TIME }));
      this.fighters.forEach((f, i) => {
        const sp = C.SPAWNS[f.team];
        f.resetRound(sp.x, sp.y + (i > 1 ? 2 : 0));
      });
      this.emit('roundStart');
    }

    endRound(winnerTeam) {
      if (this.state !== 'fight') return;
      this.state = 'roundEnd';
      this.stateT = C.ROUND_END_TIME;
      this.lastRoundWinner = winnerTeam;
      if (winnerTeam >= 0) this.score[winnerTeam] += 1;
      this.hitstop = 0.25;
      this.emit('roundEnd', winnerTeam);
    }

    emit(type, data) {
      this.events.push({ type, data, t: this.clock });
      if (this.events.length > 50) this.events.shift();
      if (PR.Audio && !this.silent) PR.Audio.onEvent(type, data, this);
    }

    // Efeito visual/sonoro (não muda a partida). O renderizador 3D e o som leem esta lista.
    fx(type, o) {
      const e = Object.assign({ type, t0: this.clock, id: ++this.fxSeq }, o);
      this.vfx.push(e);
      if (this.vfx.length > 80) this.vfx.shift();
      if (PR.Audio && !this.silent) PR.Audio.onFx(e, this);
      return e;
    }

    // ------------------------------------------------------------------ loop
    update(dt) {
      if (this.paused) return;
      this.clock += dt;
      this.updateCamera(dt);
      if (this.hitstop > 0) { this.hitstop -= dt; return; }

      if (this.state === 'countdown') {
        this.stateT -= dt;
        for (const f of this.fighters) {
          const it = f.controller.intent(f);
          this.applyAim(f, it);
        }
        if (this.stateT <= 0) { this.state = 'fight'; this.emit('fight'); }
      } else if (this.state === 'fight') {
        this.roundTime += dt;
        this.updateArena(dt);
        for (const f of this.fighters) this.updateFighter(f, dt);
        this.separateFighters();
        this.updateDecoys(dt);
        this.updateProjectiles(dt);
        this.updateZones(dt);
        this.updateBeams(dt);
        this.checkRoundOver();
      } else if (this.state === 'roundEnd') {
        this.stateT -= dt;
        // o mundo continua rodando devagar para mostrar o golpe final
        const slow = dt * 0.35;
        for (const f of this.fighters) if (f.alive) this.moveFighter(f, slow, { mx: 0, my: 0 });
        this.updateProjectiles(slow);
        this.updateZones(slow);
        if (this.stateT <= 0) {
          if (this.score[0] >= C.ROUNDS_TO_WIN || this.score[1] >= C.ROUNDS_TO_WIN) {
            this.state = 'matchEnd';
            this.emit('matchEnd', this.score[0] > this.score[1] ? 0 : 1);
          } else this.startRound();
        }
      }
      this.updateParticles(dt);
    }

    updateCamera(dt) {
      const cam = this.camera;
      const followOne = this.humans.length === 1;
      // escala: no modo 1 jogador mostra ~22 m na vertical; no 2 jogadores, a arena inteira.
      // no celular a câmera fica mais perto para os personagens não ficarem pequenos
      const touch = PR.Touch && PR.Touch.enabled;
      const viewM = followOne ? (touch ? 13.5 : 18) : C.ARENA_R * 2 + 3;
      const target = Math.min(cam.h / viewM, cam.w / (followOne ? (touch ? 22 : 30) : viewM));
      cam.ppm = U.lerp(cam.ppm, target, 0.2);
      let tx = 0, ty = 0;
      if (followOne) {
        const h = this.humans[0];
        // leve deslocamento na direção do cursor
        const dx = U.clamp(h.aimX - h.x, -8, 8), dy = U.clamp(h.aimY - h.y, -6, 6);
        tx = h.x + dx * 0.18; ty = h.y + dy * 0.18;
      }
      cam.x = U.lerp(cam.x, tx, Math.min(1, dt * 8));
      cam.y = U.lerp(cam.y, ty, Math.min(1, dt * 8));
      if (cam.shake > 0) {
        cam.shake = Math.max(0, cam.shake - dt * 2.5);
        const m = cam.shake * 14;
        cam.ox = U.rand(-m, m); cam.oy = U.rand(-m, m);
      } else { cam.ox = cam.oy = 0; }
    }

    updateArena(dt) {
      const t = this.roundTime;
      // orb central
      if (this.orb.state === 'pending' && t >= C.ORB_TIME) {
        this.orb.state = 'alive';
        this.text(0, -1.4, 'Orb apareceu!', '#c9a7ff', 1.2);
        this.emit('orb');
      }
      if (this.orb.flash > 0) this.orb.flash -= dt;
      // cápsulas
      for (const c of this.capsules) {
        if (!c.active && t >= c.readyAt) c.active = true;
        if (!c.active) continue;
        for (const f of this.fighters) {
          if (f.dead) continue;
          if (U.dist(f, c) < f.r + c.r && f.hp < f.maxHp) {
            c.active = false;
            c.readyAt = t + C.CAPSULE_RESPAWN;
            this.heal(f, f, C.CAPSULE_HEAL, { source: 'capsule' });
            this.burst(c.x, c.y, '#7dffa0', 14, 4);
            break;
          }
        }
      }
      // anel de morte súbita
      if (t >= C.RING_START) {
        const k = U.clamp((t - C.RING_START) / C.RING_CLOSE_TIME, 0, 1);
        this.ringR = U.lerp(C.ARENA_R, C.ARENA_R * C.RING_MIN_FRAC, k);
        for (const f of this.fighters) {
          if (f.dead) continue;
          if (Math.hypot(f.x, f.y) > this.ringR) {
            f.ringAcc = (f.ringAcc || 0) + dt;
            if (f.ringAcc >= 0.25) { f.ringAcc -= 0.25; this.damage(null, f, C.RING_DPS * 0.25, { kind: 'env' }); }
          }
        }
      }
    }

    applyAim(f, it) {
      f.aimX = it.aimX; f.aimY = it.aimY;
      if (!f.disabled) f.aim = Math.atan2(it.aimY - f.y, it.aimX - f.x);
    }

    updateFighter(f, dt) {
      if (f.dead) return;
      const it = f.controller.intent(f) || { mx: 0, my: 0, aimX: f.aimX, aimY: f.aimY, pressed: new Set() };
      f.intent = it;
      this.applyAim(f, it);
      this.tickStatuses(f, dt);
      if (f.dead) return;
      for (const k in f.cd) if (f.cd[k] > 0) f.cd[k] = Math.max(0, f.cd[k] - dt);
      if (f.flash > 0) f.flash -= dt;

      // habilidades
      if (it.pressed) {
        for (const slot of SLOTS) if (it.pressed.has(slot)) this.tryUse(f, slot, it.ex);
        if (it.pressed.has('evo')) this.tryEvolve(f);
      }
      f.extra.now = this.clock;
      if (it.m1) this.tryUse(f, 'm1', false, true);

      // conjuração
      if (f.casting) {
        const c = f.casting;
        c.t += dt;
        if (c.ab.whileCasting) c.ab.whileCasting(this, f, c, dt);
        if (c.t >= c.total) { f.casting = null; this.execute(f, c.slot, c.ab, c.ex); }
      }
      // canalização
      if (f.channel) {
        const ch = f.channel;
        ch.t += dt; ch.acc += dt;
        while (f.channel === ch && ch.acc >= ch.interval) { ch.acc -= ch.interval; ch.onTick(this, f, ch); }
        if (f.channel === ch && ch.t >= ch.duration) { f.channel = null; if (ch.onEnd) ch.onEnd(this, f, ch); }
      }
      this.moveFighter(f, dt, it);
    }

    moveFighter(f, dt, it) {
      let vx = 0, vy = 0;
      if (f.dash) {
        const d = f.dash;
        const step = Math.min(dt, d.dur - d.t);
        d.t += dt;
        const ox = f.x, oy = f.y;
        f.x += d.vx * step; f.y += d.vy * step;
        if (d.onPass) this.dashHits(f, d, ox, oy);
        if (d.trail) d.trail(this, f, d, dt);
        const hitWall = this.collideWorld(f);
        if (d.t >= d.dur || (hitWall && d.stopOnWall !== false)) {
          f.dash = null;
          if (d.onEnd) d.onEnd(this, f, d);
        }
        f.moving = true;
        f.walk += dt * 14;
        return;
      }
      if (f.push) {
        const p = f.push;
        p.t -= dt;
        f.x += p.vx * dt; f.y += p.vy * dt;
        if (p.t <= 0) f.push = null;
        this.collideWorld(f);
        return;
      }
      if (!f.rooted && it) {
        const n = U.norm(it.mx || 0, it.my || 0);
        const sp = f.moveSpeed();
        vx = n.x * sp; vy = n.y * sp;
      }
      f.vx = vx; f.vy = vy;
      f.x += vx * dt; f.y += vy * dt;
      f.moving = vx !== 0 || vy !== 0;
      if (f.moving) f.walk += dt * 10;
      this.collideWorld(f);
    }

    // Retorna true se encostou em pilar ou borda.
    collideWorld(e) {
      let hit = false;
      for (const p of C.PILLARS) {
        const dx = e.x - p.x, dy = e.y - p.y;
        const d = Math.hypot(dx, dy), min = p.r + e.r;
        if (d < min) {
          const n = d > 1e-4 ? { x: dx / d, y: dy / d } : { x: 1, y: 0 };
          e.x = p.x + n.x * min; e.y = p.y + n.y * min;
          hit = true;
        }
      }
      const d = Math.hypot(e.x, e.y), max = C.ARENA_R - e.r;
      if (d > max) { e.x *= max / d; e.y *= max / d; hit = true; }
      return hit;
    }

    separateFighters() {
      const fs = this.fighters.filter((f) => f.alive);
      for (let i = 0; i < fs.length; i++)
        for (let j = i + 1; j < fs.length; j++) {
          const a = fs[i], b = fs[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.hypot(dx, dy), min = a.r + b.r;
          if (d < min && d > 1e-4) {
            const push = (min - d) / 2, nx = dx / d, ny = dy / d;
            if (!a.dash) { a.x -= nx * push; a.y -= ny * push; }
            if (!b.dash) { b.x += nx * push; b.y += ny * push; }
          }
        }
    }

    // ------------------------------------------------------------------ habilidades
    tryUse(f, slot, ex, held) {
      const ab = f.def.abilities[slot];
      if (!ab || f.dead || this.state !== 'fight') return false;
      if (f.disabled) return false;
      if (f.extra.silenceUntil > this.clock) return false; // intangível: não ataca
      if (f.casting) {
        // apertar a mesma tecla cancela (cooldown volta inteiro); a defensiva corta a conjuração
        if (!held && f.casting.slot === slot) { this.cancelCast(f); return false; }
        if (slot === 'q') this.cancelCast(f); else return false;
      }
      if (f.channel) {
        if (f.channel.cancelable === false) return false;
        if (!held && f.channel.slot === slot) { f.channel = null; return false; }
        if (slot === 'q') f.channel = null; else return false;
      }
      if (f.dash) return false;
      if (f.cd[slot] > 0) return false;
      if (slot === 'r' && f.ult < 100) return false;
      if (ab.movement && f.rooted) return false;
      if (ab.canUse && !ab.canUse(this, f)) return false;
      let useEx = !!(ex && ab.ex && f.energy >= C.EX_COST && slot !== 'm1');
      if (useEx) f.energy -= C.EX_COST;
      if (slot === 'r') f.ult = 0;
      let cast = ab.cast || 0;
      if (slot !== 'm1' && f.s.paralyzeCast) { cast += C.PARALYZE_CAST; f.s.paralyzeCast = false; }
      if (cast > 0) {
        f.casting = { slot, ab, ex: useEx, t: 0, total: cast, moveMult: ab.castMove != null ? ab.castMove : 0.5 };
        if (ab.onCastStart) ab.onCastStart(this, f, f.casting);
      } else this.execute(f, slot, ab, useEx);
      return true;
    }

    cancelCast(f, interrupted) {
      const c = f.casting;
      if (!c) return;
      f.casting = null;
      if (c.ex) f.energy = Math.min(100, f.energy + C.EX_COST);
      if (c.slot === 'r') f.ult = 100;
      if (interrupted) this.text(f.x, f.y - 1.6, 'Interrompido', '#bbb', 0.8);
    }

    execute(f, slot, ab, ex) {
      f.cd[slot] = (ab.cd || 0) * (slot !== 'm1' ? Math.pow(C.EVO_CDR, f.stage) : 1);
      ab.use(this, f, ex);
      this.emit('ability', { f, slot });
    }

    // ------------------------------------------------------------------ evolução
    // round mínimo para o próximo estágio (no treino, liberado desde o início)
    evoRound(f) {
      if (this.opts.mode === 'training') return 1;
      return C.EVO_ROUNDS[f.stage] || C.EVO_ROUNDS[C.EVO_ROUNDS.length - 1];
    }

    canEvolve(f) {
      return !!(f.def.evo && f.alive && this.state === 'fight' && this.round >= this.evoRound(f) && f.evo >= 100 && !f.disabled && !f.dash);
    }

    tryEvolve(f) {
      if (!this.canEvolve(f)) return false;
      f.casting = null;
      f.evo = 0;
      f.s.invuln = Math.max(f.s.invuln, C.EVO_CAST + 0.1);
      f.channel = {
        slot: 'evo', t: 0, acc: 0, duration: C.EVO_CAST, interval: 0.1, moveMult: 0, cancelable: false, art: 'evolve',
        onTick: (g, f) => g.particle({ x: f.x + U.rand(-0.8, 0.8), y: f.y + U.rand(-0.5, 0.5), h: U.rand(0, 0.6), vh: U.rand(1.5, 3), color: U.pick(['#ffffff', '#d9f3ff', '#fff3b0']), life: 0.6, size: 0.12 }),
        onEnd: (g, f) => g.evolve(f),
      };
      this.text(f.x, f.y - 2.2, 'Evoluindo...', '#ffffff', C.EVO_CAST, 1);
      this.fx('evolve', { x: f.x, y: f.y, f, dur: C.EVO_CAST });
      this.emit('evolving', f);
      return true;
    }

    evolve(f) {
      const old = f.maxHp, from = f.def.name;
      f.setStage(f.stage + 1);
      f.hp = Math.min(f.maxHp, f.hp + (f.maxHp - old));
      // habilidades novas já chegam prontas
      for (const s of f.def.newSlots || []) if (s !== 'r') f.cd[s] = 0;
      this.burst(f.x, f.y - 0.6, '#ffffff', 50, 7, 0.7);
      this.shakeCam(0.35);
      this.text(f.x, f.y - 2.4, `${from} evoluiu para ${f.def.name}!`, '#fff3b0', 1.8, 1.05);
      this.fx('evolved', { x: f.x, y: f.y, f, color: T.colors[f.def.type] });
      this.emit('evolved', f);
    }

    // Ponto de mira limitado ao alcance máximo da habilidade.
    aimPoint(f, range) {
      const dx = f.aimX - f.x, dy = f.aimY - f.y;
      const d = Math.hypot(dx, dy);
      if (d <= range) return { x: f.aimX, y: f.aimY };
      return { x: f.x + (dx / d) * range, y: f.y + (dy / d) * range };
    }

    // ------------------------------------------------------------------ alvos
    enemiesOf(f) { return this.fighters.filter((o) => o.team !== f.team && o.alive); }
    alliesOf(f, includeSelf = true) { return this.fighters.filter((o) => o.team === f.team && o.alive && (includeSelf || o !== f)); }

    // Alvos que o oponente "vê" (inclui clones, que enganam o bot e a mira automática).
    targetsFor(f) {
      const out = this.enemiesOf(f).filter((e) => e.s.invuln <= 0 || !this.decoys.some((d) => d.owner === e));
      for (const d of this.decoys) if (d.team !== f.team) out.push(d);
      return out;
    }

    nearestTarget(f) {
      let best = null, bd = Infinity;
      for (const t of this.targetsFor(f)) {
        const d = U.dist(f, t);
        if (d < bd) { bd = d; best = t; }
      }
      if (!best && this.orb.state === 'alive') best = this.orb;
      return best;
    }

    // ------------------------------------------------------------------ entidades
    /**
     * opts: { x, y, angle, speed, range, r, damage, element, kind, art, pierce,
     *         onHit(g, p, target), onEnd(g, p), hitsOrb, countShot, color }
     */
    spawnProjectile(f, opts) {
      let ang = opts.angle != null ? opts.angle : f.aim;
      if (f.s && f.s.blind > 0) ang += U.rand(-0.35, 0.35); // cego: tiros saem tortos
      const sx = opts.x != null ? opts.x : f.x + Math.cos(ang) * (f.r + 0.15);
      const sy = opts.y != null ? opts.y : f.y + Math.sin(ang) * (f.r + 0.15);
      const p = {
        owner: f, team: f.team, x: sx, y: sy, px: sx, py: sy,
        vx: Math.cos(ang) * opts.speed, vy: Math.sin(ang) * opts.speed,
        angle: ang, speed: opts.speed, range: opts.range, traveled: 0, r: opts.r || 0.2,
        damage: opts.damage || 0, element: opts.element, kind: opts.kind || 'ability',
        art: opts.art || 'orb', color: opts.color || T.colors[opts.element] || '#fff',
        pierce: !!opts.pierce, hitSet: new Set(), onHit: opts.onHit, onEnd: opts.onEnd,
        hitsOrb: opts.hitsOrb !== false, dead: false, t: 0, data: opts.data || {},
        countShot: opts.countShot !== false, landed: false, bonusVsParalyzed: opts.bonusVsParalyzed,
      };
      if (p.countShot) f.stats.shots += 1;
      this.projectiles.push(p);
      return p;
    }

    updateProjectiles(dt) {
      for (const p of this.projectiles) {
        if (p.dead) continue;
        p.t += dt;
        p.px = p.x; p.py = p.y;
        const step = p.speed * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.traveled += step;
        // pilares bloqueiam projéteis
        let blocked = false;
        for (const pl of C.PILLARS) if (U.segCircle(p.px, p.py, p.x, p.y, pl.x, pl.y, pl.r + p.r * 0.5)) blocked = true;
        if (Math.hypot(p.x, p.y) > C.ARENA_R + 0.5) blocked = true;
        if (blocked) { this.endProjectile(p, true); continue; }
        // clones
        for (const d of this.decoys) {
          if (d.team === p.team || d.dead) continue;
          if (U.segCircle(p.px, p.py, p.x, p.y, d.x, d.y, d.r + p.r)) { this.popDecoy(d); if (!p.pierce) { this.endProjectile(p, true); break; } }
        }
        if (p.dead) continue;
        // lutadores
        for (const f of this.fighters) {
          if (f.dead || f.team === p.team || p.hitSet.has(f)) continue;
          if (!U.segCircle(p.px, p.py, p.x, p.y, f.x, f.y, f.r * C.HURTBOX + p.r)) continue;
          if (f.s.invuln > 0) continue; // atravessa quem está invulnerável
          if (f.s.reflect > 0) { this.reflectProjectile(p, f); break; }
          p.hitSet.add(f);
          if (!p.landed && p.countShot) { p.owner.stats.hits += 1; p.landed = true; }
          if (f.s.block > 0) { this.damage(p.owner, f, Math.max(1, p.damage), { element: p.element, kind: p.kind }); }
          else if (p.onHit) p.onHit(this, p, f);
          else this.damage(p.owner, f, p.damage, { element: p.element, kind: p.kind, bonusVsParalyzed: p.bonusVsParalyzed });
          if (!p.pierce) { p.hitTarget = f; this.endProjectile(p, true); break; }
        }
        if (p.dead) continue;
        // orb
        if (p.hitsOrb && this.orb.state === 'alive' && !p.hitSet.has(this.orb) && U.segCircle(p.px, p.py, p.x, p.y, 0, 0, this.orb.r + p.r)) {
          p.hitSet.add(this.orb);
          this.hitOrb(p.owner, Math.max(p.damage, 4));
          if (!p.pierce) { this.endProjectile(p, true); continue; }
        }
        if (p.traveled >= p.range) this.endProjectile(p, false);
      }
      this.projectiles = this.projectiles.filter((p) => !p.dead);
    }

    endProjectile(p, impact) {
      if (p.dead) return;
      p.dead = true;
      if (p.onEnd) p.onEnd(this, p, impact);
      this.burst(p.x, p.y, p.color, impact ? 6 : 3, impact ? 3 : 1.5);
    }

    reflectProjectile(p, f) {
      p.team = f.team; p.owner = f;
      p.vx = -p.vx; p.vy = -p.vy; p.angle += Math.PI;
      p.traveled = 0; p.hitSet = new Set([f]);
      p.countShot = false;
      this.text(f.x, f.y - 1.5, 'Refletido!', '#8fd3ff', 0.8);
    }

    /**
     * Área no chão. opts: { x, y, r, life, delay, team, owner, art, color,
     *   tick (s), onTick(g, z, targets), onTrigger(g, z), shape: 'circle'|'cone', angle, half }
     */
    spawnZone(owner, opts) {
      const z = Object.assign({ t: 0, life: 1, delay: 0, tick: 0.25, acc: 0, shape: 'circle', team: owner ? owner.team : -1, owner, dead: false, triggered: false }, opts);
      this.zones.push(z);
      return z;
    }

    zoneTargets(z, enemiesOnly = true) {
      return this.fighters.filter((f) => {
        if (f.dead) return false;
        if (enemiesOnly && f.team === z.team) return false;
        if (z.shape === 'cone') return U.inCone(z.x, z.y, z.angle, z.r, z.half, f.x, f.y, f.r);
        if (z.shape === 'line') return U.segCircle(z.ax, z.ay, z.bx, z.by, f.x, f.y, z.width / 2 + f.r * 0.6);
        return Math.hypot(f.x - z.x, f.y - z.y) <= z.r + f.r * 0.6;
      });
    }

    updateZones(dt) {
      for (const z of this.zones) {
        z.t += dt;
        if (z.follow && !z.follow.dead) { z.x = z.follow.x; z.y = z.follow.y; }
        if (z.vx || z.vy) { z.x += (z.vx || 0) * dt; z.y += (z.vy || 0) * dt; }
        if (z.t >= z.delay && !z.triggered) {
          z.triggered = true;
          if (z.onTrigger) z.onTrigger(this, z);
        }
        if (z.t >= z.delay && z.onTick) {
          z.acc += dt;
          while (z.acc >= z.tick) { z.acc -= z.tick; z.onTick(this, z, this.zoneTargets(z, !z.alliesToo)); }
        }
        if (z.t >= z.delay + z.life) z.dead = true;
      }
      this.zones = this.zones.filter((z) => !z.dead);
    }

    spawnBeam(b) { b.t = 0; this.beams.push(b); return b; }
    updateBeams(dt) {
      for (const b of this.beams) b.t += dt;
      this.beams = this.beams.filter((b) => b.t < b.life);
    }

    /**
     * Dash. opts: { dist, dur, angle, onPass(g, f, target), trail(g,f,d,dt), onEnd, invuln, hitsOrb }
     */
    startDash(f, opts) {
      const ang = opts.angle != null ? opts.angle : f.aim;
      const dur = opts.dur || 0.2;
      const sp = opts.dist / dur;
      f.dash = Object.assign({ t: 0, dur, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, hitSet: new Set(), angle: ang }, opts);
      f.casting = null;
    }

    dashHits(f, d, ox, oy) {
      for (const o of this.fighters) {
        if (o.dead || o.team === f.team || d.hitSet.has(o)) continue;
        if (U.segCircle(ox, oy, f.x, f.y, o.x, o.y, o.r + f.r)) { d.hitSet.add(o); d.onPass(this, f, o); }
      }
      if (d.hitsOrb !== false && this.orb.state === 'alive' && !d.hitSet.has(this.orb) && U.segCircle(ox, oy, f.x, f.y, 0, 0, this.orb.r + f.r)) {
        d.hitSet.add(this.orb); this.hitOrb(f, 6);
      }
      for (const dc of this.decoys) if (dc.team !== f.team && U.segCircle(ox, oy, f.x, f.y, dc.x, dc.y, dc.r + f.r)) this.popDecoy(dc);
    }

    // Afeta inimigos num cone a partir do lutador.
    coneHit(f, range, half, fn, angle) {
      const ang = angle != null ? angle : f.aim;
      const hit = [];
      for (const o of this.enemiesOf(f)) if (U.inCone(f.x, f.y, ang, range, half, o.x, o.y, o.r)) { hit.push(o); fn(o); }
      for (const d of this.decoys) if (d.team !== f.team && U.inCone(f.x, f.y, ang, range, half, d.x, d.y, d.r)) this.popDecoy(d);
      return hit;
    }

    circleHit(team, x, y, r, fn) {
      const hit = [];
      for (const o of this.fighters) if (o.alive && o.team !== team && Math.hypot(o.x - x, o.y - y) <= r + o.r * 0.6) { hit.push(o); fn(o); }
      for (const d of this.decoys) if (d.team !== team && Math.hypot(d.x - x, d.y - y) <= r + d.r) this.popDecoy(d);
      return hit;
    }

    // Afeta inimigos num retângulo (feixe) que sai do lutador.
    lineHit(f, angle, len, width, fn, x0, y0) {
      const ax = x0 != null ? x0 : f.x, ay = y0 != null ? y0 : f.y;
      const bx = ax + Math.cos(angle) * len, by = ay + Math.sin(angle) * len;
      const hit = [];
      for (const o of this.enemiesOf(f)) if (U.segCircle(ax, ay, bx, by, o.x, o.y, width / 2 + o.r * 0.6)) { hit.push(o); fn(o); }
      for (const d of this.decoys) if (d.team !== f.team && U.segCircle(ax, ay, bx, by, d.x, d.y, width / 2 + d.r)) this.popDecoy(d);
      return hit;
    }
    orbInLine(f, angle, len, width) {
      return this.orb.state === 'alive' && U.segCircle(f.x, f.y, f.x + Math.cos(angle) * len, f.y + Math.sin(angle) * len, 0, 0, width / 2 + this.orb.r);
    }

    orbInCone(f, range, half, angle) {
      return this.orb.state === 'alive' && U.inCone(f.x, f.y, angle != null ? angle : f.aim, range, half, 0, 0, this.orb.r);
    }
    orbInCircle(x, y, r) { return this.orb.state === 'alive' && Math.hypot(x, y) <= r + this.orb.r; }

    // ------------------------------------------------------------------ clones (Esquiva Dupla)
    spawnDecoy(f, angle, life) {
      const d = { owner: f, def: f.def, team: f.team, x: f.x, y: f.y, r: f.r, angle, speed: f.def.speed, life, t: 0, aim: f.aim, walk: 0, dead: false, isDecoy: true, hp: f.hp, maxHp: f.maxHp, gray: f.gray, energy: f.energy, name: f.name };
      this.decoys.push(d);
      return d;
    }
    updateDecoys(dt) {
      for (const d of this.decoys) {
        d.t += dt;
        d.x += Math.cos(d.angle) * d.speed * dt;
        d.y += Math.sin(d.angle) * d.speed * dt;
        d.walk += dt * 10;
        d.aim = d.angle;
        this.collideWorld(d);
        if (d.t >= d.life) this.popDecoy(d);
      }
      this.decoys = this.decoys.filter((d) => !d.dead);
    }
    popDecoy(d) {
      if (d.dead) return;
      d.dead = true;
      this.burst(d.x, d.y, '#fff7b0', 16, 4);
    }

    // ------------------------------------------------------------------ combate
    /**
     * Causa dano. o: { element, kind: 'm1'|'ability'|'ult'|'dot'|'env', melee, bonusVsParalyzed, silent }
     */
    damage(src, tgt, amount, o = {}) {
      if (!tgt || tgt.dead || amount <= 0) return 0;
      if (o.kind !== 'env' && tgt.protectedFromAll) {
        if (tgt.extra.counterUntil > this.clock && src && src.isFighter && src !== tgt) {
          if (tgt.extra.counterFn) tgt.extra.counterFn(this, tgt, src); else if (tgt.def.onCounter) tgt.def.onCounter(this, tgt, src);
        }
        if (!o.silent) this.text(tgt.x, tgt.y - 1.4, tgt.s.block > 0 ? 'Bloqueado' : 'Imune', '#9ad', 0.6);
        return 0;
      }
      let mult = 1, typeMult = 1;
      if (o.element && src) {
        typeMult = T.mult(o.element, tgt.def.types || [tgt.def.type]);
        mult *= typeMult;
        if (src.def.passive && src.def.passive.outMult) mult *= src.def.passive.outMult(src, o);
      }
      if (src && src.stage && src !== tgt && o.kind !== 'env') mult *= 1 + C.EVO_DMG * src.stage;
      if (src && src.extra && src.extra.powerUntil > this.clock && src !== tgt && o.kind !== 'env') mult *= src.extra.powerMult || 1;
      if (tgt.extra && tgt.extra.guardUntil > this.clock && o.kind !== 'env') mult *= tgt.extra.guardMult || 1;
      if (tgt.def.passive && tgt.def.passive.inMult) mult *= tgt.def.passive.inMult(this, tgt, o);
      if (o.element === 'electric' && tgt.s.soaked > 0) { mult *= 1.2; tgt.s.soaked = 0; this.text(tgt.x, tgt.y - 2, 'Choque molhado!', '#7fd8ff', 0.8); }
      if (o.bonusVsParalyzed && tgt.s.paralyze > 0) mult *= 1.5;
      let d = amount * mult;
      // escudo absorve primeiro
      const sh = tgt.s.shield;
      if (sh && sh.amt > 0) {
        const a = Math.min(sh.amt, d);
        sh.amt -= a; d -= a;
        if (sh.amt <= 0) tgt.s.shield = null;
        if (d <= 0) { this.text(tgt.x, tgt.y - 1.4, 'Escudo', '#bfffb0', 0.6); return 0; }
      }
      tgt.hp -= d;
      // passiva de sobreviver a um golpe fatal (uma vez por round)
      if (tgt.hp <= 0 && tgt.def.passive && tgt.def.passive.sturdy && !tgt.extra.sturdyUsed && tgt.hp + d > 1) {
        tgt.extra.sturdyUsed = true; tgt.hp = 1;
        this.text(tgt.x, tgt.y - 2.4, 'Aguentou firme!', '#e8d38a', 1.2, 0.9);
      }
      tgt.gray = Math.min(tgt.maxHp - Math.max(tgt.hp, 0), tgt.gray + d * C.GRAY_FRAC);
      tgt.lastHurt = this.clock;
      tgt.flash = 0.12;
      tgt.stats.taken += d;
      if (tgt.s.sleep > 0) tgt.s.sleep = 0; // o sono quebra com dano

      if (src && src !== tgt && o.kind !== 'env') {
        src.stats.dealt += d;
        src.ult = Math.min(100, src.ult + d * C.ULT_PER_DEALT);
        if (o.kind !== 'dot' && src.def.evo) src.evo = Math.min(100, src.evo + d * C.EVO_PER_DEALT * (this.opts.mode === 'training' ? 3 : 1));
        if (o.kind === 'm1') src.energy = Math.min(100, src.energy + C.ENERGY_M1);
        else if ((o.kind === 'ability' || o.kind === 'ult') && !o.noEnergy) src.energy = Math.min(100, src.energy + C.ENERGY_ABILITY);
      }
      if (o.kind !== 'env') tgt.ult = Math.min(100, tgt.ult + d * C.ULT_PER_TAKEN);
      if (tgt.def.passive && tgt.def.passive.onHurt && src) tgt.def.passive.onHurt(this, tgt, src, o);

      // número flutuante
      if (!o.silent) {
        let color = '#ffffff', size = 1;
        if (typeMult > 1) { color = '#ffe14a'; size = 1.25; }
        else if (typeMult < 1) { color = '#a9a9a9'; size = 0.85; }
        if (o.kind === 'dot' || o.kind === 'env') { color = o.kind === 'env' ? '#d77bff' : '#ffb27a'; size = 0.75; }
        this.text(tgt.x + U.rand(-0.3, 0.3), tgt.y - 1.6, String(Math.round(d)), color, 0.9, size);
        if (typeMult > 1 && o.kind !== 'dot' && !(tgt.extra.superAt > this.clock - 0.8)) {
          tgt.extra.superAt = this.clock;
          this.text(tgt.x, tgt.y - 2.3, 'Super efetivo!', '#ffe14a', 0.9, 0.8);
        }
      }
      if (o.kind !== 'dot' && o.kind !== 'env') this.emit('hit', { tgt, src, d, element: o.element, kind: o.kind, typeMult });
      if (tgt.hp <= 0) this.knockOut(tgt, src);
      return d;
    }

    heal(src, tgt, amount, o = {}) {
      if (!tgt || tgt.dead) return 0;
      let a = amount;
      if (tgt.s.poison) a *= 0.7;
      const before = tgt.hp;
      tgt.hp = Math.min(tgt.maxHp, tgt.hp + a);
      tgt.gray = Math.min(tgt.gray, tgt.maxHp - tgt.hp);
      const h = tgt.hp - before;
      if (src) src.stats.healed += h;
      if (h > 0.5 && !o.silent) this.text(tgt.x, tgt.y - 1.6, '+' + Math.round(h), '#7dff9a', 0.9);
      return h;
    }

    shield(tgt, amt, dur) {
      if (!tgt || tgt.dead) return;
      tgt.s.shield = { amt: Math.max(amt, tgt.s.shield ? tgt.s.shield.amt : 0), t: dur, max: amt };
    }

    // Controle de grupo. type: 'stun'|'root'|'sleep'|'paralyze'|'soaked'
    cc(src, tgt, type, dur) {
      if (!tgt || tgt.dead) return false;
      if (tgt.protectedFromAll) return false;
      const s = tgt.s;
      dur = Math.min(dur, type === 'paralyze' || type === 'soaked' ? dur : C.MAX_CC);
      if (type === 'stun') {
        if (s.stunImmune > 0) { this.text(tgt.x, tgt.y - 2, 'Resistiu', '#ccc', 0.6); return false; }
        s.stun = Math.max(s.stun, dur);
        s.stunImmune = dur + C.STUN_IMMUNE;
        this.interrupt(tgt);
        this.text(tgt.x, tgt.y - 2.1, 'Atordoado', '#ffe680', 0.8, 0.8);
      } else if (type === 'sleep') {
        s.sleep = Math.max(s.sleep, dur);
        this.interrupt(tgt);
        this.text(tgt.x, tgt.y - 2.1, 'Dormindo', '#d9b3ff', 0.8, 0.8);
      } else if (type === 'root') {
        s.root = Math.max(s.root, dur);
        if (tgt.dash) tgt.dash = null;
        this.text(tgt.x, tgt.y - 2.1, 'Enraizado', '#ffb36b', 0.8, 0.8);
      } else if (type === 'paralyze') {
        if (s.paralyze <= 0) this.text(tgt.x, tgt.y - 2.1, 'Paralisado', '#fff27a', 0.8, 0.8);
        s.paralyze = Math.max(s.paralyze, dur);
        s.paralyzeCast = true;
      } else if (type === 'soaked') {
        s.soaked = Math.max(s.soaked, dur);
        if (s.burn) s.burn = null;
        this.text(tgt.x, tgt.y - 2.1, 'Encharcado', '#7fd8ff', 0.8, 0.8);
      }
      return true;
    }

    interrupt(f) {
      if (f.casting) this.cancelCast(f, true);
      if (f.channel) f.channel = null;
      if (f.dash) f.dash = null;
    }

    slow(tgt, amt, dur, stack) {
      if (!tgt || tgt.dead || tgt.protectedFromAll) return;
      tgt.s.slows.push({ amt, t: dur, stack: !!stack });
    }

    burn(src, tgt, dps, dur) {
      if (!tgt || tgt.dead || tgt.protectedFromAll) return;
      if (tgt.def.type === 'grass') dur += 1; // Fogo queima Planta
      const b = tgt.s.burn;
      if (b && b.dps > dps) { b.t = Math.max(b.t, dur); return; }
      tgt.s.burn = { dps, t: dur, src, acc: b ? b.acc : 0 };
    }

    poison(src, tgt, dps, dur) {
      if (!tgt || tgt.dead || tgt.protectedFromAll) return;
      tgt.s.poison = { dps, t: dur, src, acc: 0 };
    }

    knockback(src, tgt, angle, dist, dur = 0.2) {
      if (!tgt || tgt.dead || tgt.protectedFromAll) return;
      this.interrupt(tgt);
      tgt.push = { vx: Math.cos(angle) * dist / dur, vy: Math.sin(angle) * dist / dur, t: dur };
    }

    tickStatuses(f, dt) {
      const s = f.s;
      for (const k of ['stun', 'root', 'sleep', 'paralyze', 'soaked', 'invuln', 'block', 'reflect', 'stunImmune', 'blind', 'frozen']) if (s[k] > 0) s[k] = Math.max(0, s[k] - dt);
      if (s.paralyze <= 0) s.paralyzeCast = false;
      if (s.slows.length) { for (const sl of s.slows) sl.t -= dt; s.slows = s.slows.filter((sl) => sl.t > 0); }
      if (s.shield) { s.shield.t -= dt; if (s.shield.t <= 0) s.shield = null; }
      const dot = (key, element) => {
        const d = s[key];
        if (!d) return;
        d.t -= dt; d.acc += dt;
        while (d.acc >= 0.5) { d.acc -= 0.5; this.damage(d.src, f, d.dps * 0.5, { kind: 'dot', element: null }); if (f.dead) return; }
        if (d.t <= 0) s[key] = null;
      };
      dot('burn'); if (f.dead) return;
      dot('poison'); if (f.dead) return;
      if (s.seed) {
        const sd = s.seed;
        sd.t -= dt; sd.acc += dt;
        while (sd.acc >= 0.5 && s.seed) {
          sd.acc -= 0.5;
          const dealt = this.damage(sd.src, f, sd.dps * 0.5, { kind: 'dot', silent: true });
          if (dealt > 0) {
            // cura Bulbasaur ou o aliado mais perto dele
            const allies = this.alliesOf(sd.src).filter((a) => a.alive);
            if (allies.length) {
              allies.sort((a, b) => U.dist(a, sd.src) - U.dist(b, sd.src));
              const tgt = allies.find((a) => a.hp < a.maxHp) || allies[0];
              this.heal(sd.src, tgt, dealt, { silent: true });
            }
          }
          if (f.dead) return;
        }
        if (s.seed && s.seed.t <= 0) s.seed = null;
      }
      const pv = f.def.passive;
      if (pv && pv.regen && this.clock - f.lastHurt > 3 && f.hp < f.maxHp) f.hp = Math.min(f.maxHp, f.hp + pv.regen * dt);
      // vida cinza volta devagar depois de 3 s sem levar dano
      if (f.gray > 0 && this.clock - f.lastHurt > C.GRAY_DELAY) {
        const r = Math.min(f.gray, C.GRAY_REGEN * dt);
        f.gray -= r; f.hp = Math.min(f.maxHp, f.hp + r);
      }
    }

    hitOrb(src, amt) {
      const orb = this.orb;
      if (orb.state !== 'alive' || !src) return;
      orb.hp -= amt;
      orb.lastTeam = src.team;
      orb.flash = 0.1;
      this.text(orb.x, orb.y - 1.2, String(Math.round(amt)), '#d8c4ff', 0.6, 0.8);
      if (orb.hp <= 0) {
        orb.state = 'taken';
        for (const a of this.alliesOf(src)) {
          this.heal(src, a, C.ORB_HEAL);
          a.energy = Math.min(100, a.energy + C.ORB_ENERGY);
        }
        this.burst(0, 0, '#c9a7ff', 30, 6);
        this.text(0, -1.6, 'Orb capturado!', '#c9a7ff', 1.2);
        this.emit('orbTaken', src.team);
      }
    }

    knockOut(f, src) {
      if (f.dead) return;
      f.dead = true;
      f.hp = 0;
      f.casting = f.channel = f.dash = f.push = null;
      this.burst(f.x, f.y, '#ffffff', 30, 6);
      this.text(f.x, f.y - 2.2, 'Desmaiou!', '#ff6b6b', 1.4, 1.2);
      this.shakeCam(0.5);
      this.emit('ko', f);
    }

    checkRoundOver() {
      const alive0 = this.fighters.some((f) => f.team === 0 && f.alive);
      const alive1 = this.fighters.some((f) => f.team === 1 && f.alive);
      if (!alive0 && !alive1) this.endRound(-1);
      else if (!alive0) this.endRound(1);
      else if (!alive1) this.endRound(0);
    }

    // ------------------------------------------------------------------ feedback
    shakeCam(a) { this.camera.shake = Math.max(this.camera.shake, a); }
    hitStop(s = 0.05) { this.hitstop = Math.max(this.hitstop, s); }

    text(x, y, str, color, life = 0.8, size = 1) {
      this.texts.push({ x, y, str, color, life, t: 0, size });
    }

    burst(x, y, color, n = 8, speed = 3, life = 0.4) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * U.TAU, sp = speed * U.rand(0.3, 1);
        this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: life * U.rand(0.6, 1.2), t: 0, color, size: U.rand(0.06, 0.14) });
      }
    }

    particle(p) { this.particles.push(Object.assign({ t: 0, vx: 0, vy: 0, size: 0.1, life: 0.4 }, p)); }

    updateParticles(dt) {
      for (const p of this.particles) {
        p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
        const dr = p.drag != null ? p.drag : 0.92;
        p.vx *= dr; p.vy *= dr;
        if (p.vh) { p.h = (p.h || 0) + p.vh * dt; p.vh -= (p.grav || 0) * dt; if (p.grav && p.h < -0.3) p.t = p.life; }
      }
      this.particles = this.particles.filter((p) => p.t < p.life);
      if (this.particles.length > 900) this.particles.splice(0, this.particles.length - 900);
      for (const t of this.texts) { t.t += dt; t.y -= dt * 0.8; }
      this.texts = this.texts.filter((t) => t.t < t.life);
    }
  }

  PR.Game = Game;
  PR.SLOTS = SLOTS;
})(window.PR);
