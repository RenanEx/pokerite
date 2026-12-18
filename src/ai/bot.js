// Bot de treino: mantém distância, desvia de projéteis, disputa orb e cápsulas
// e usa as habilidades com regras simples. Devolve a mesma intenção que um humano.
(function (PR) {
  const U = PR.U;

  const LEVELS = {
    easy: { think: 0.3, aimErr: 1.4, dodge: 0.15, abil: 0.3, def: 0.15, label: 'Fácil' },
    normal: { think: 0.18, aimErr: 0.85, dodge: 0.4, abil: 0.55, def: 0.45, label: 'Normal' },
    hard: { think: 0.08, aimErr: 0.35, dodge: 0.85, abil: 0.85, def: 0.8, label: 'Difícil' },
  };

  class BotController {
    constructor(game, level) {
      this.game = game;
      this.kind = 'bot';
      this.lv = LEVELS[level] || LEVELS.normal;
      this.nextThink = 0;
      this.strafe = 1;
      this.nextStrafe = 0;
      this.move = { x: 0, y: 0 };
      this.pressed = new Set();
      this.ex = false;
      this.m1 = false;
      this.aimOff = { x: 0, y: 0 };
      this.target = null;
      this.forceAim = null;
    }
    bind(f) { this.f = f; }

    intent(f) {
      const g = this.game;
      if (g.clock >= this.nextThink) { this.nextThink = g.clock + this.lv.think * U.rand(0.8, 1.2); this.think(f); }
      const t = this.target;
      let aimX = f.aimX, aimY = f.aimY;
      if (this.forceAim) { aimX = this.forceAim.x; aimY = this.forceAim.y; }
      else if (this.aimAt) {
        // a mira é decidida no "pensamento" e não acompanha o alvo a cada quadro,
        // então andar de lado faz o bot errar
        aimX = this.aimAt.x; aimY = this.aimAt.y;
      }
      const out = { mx: this.move.x, my: this.move.y, aimX, aimY, m1: this.m1, pressed: this.pressed, ex: this.ex };
      this.pressed = new Set();
      this.forceAim = null;
      return out;
    }

    predict(f, t) {
      const sp = f.def.abilities.m1.projSpeed || 15;
      const d = U.dist(f, t);
      const lead = d / sp;
      return { x: t.x + (t.vx || 0) * lead * 0.9, y: t.y + (t.vy || 0) * lead * 0.9 };
    }

    think(f) {
      const g = this.game, lv = this.lv, ab = f.def.abilities;
      const C = PR.Config;
      // alvo
      const targets = g.targetsFor(f);
      let t = null, td = Infinity;
      for (const o of targets) { const d = U.dist(f, o); if (d < td) { td = d; t = o; } }
      const orbAlive = g.orb.state === 'alive';
      const orbD = Math.hypot(f.x, f.y);
      const tgtIsOrb = orbAlive && (!t || (orbD < 6 && td > (ab.m1.range || 6) + 1));
      if (tgtIsOrb) { t = g.orb; td = orbD; }
      this.target = t;
      const err = lv.aimErr * (0.4 + td / 10);
      this.aimOff = { x: U.rand(-err, err), y: U.rand(-err, err) };
      if (t) { const pp = this.predict(f, t); this.aimAt = { x: pp.x + this.aimOff.x, y: pp.y + this.aimOff.y }; }
      if (!t) { this.move = { x: -f.x, y: -f.y }; this.m1 = false; return; }

      // ---------- movimento
      let mx = 0, my = 0;
      const toT = U.norm(t.x - f.x, t.y - f.y);
      let desired = f.def.ai.range;
      const hpFrac = f.hp / f.maxHp;
      if (hpFrac < 0.35) desired += 2;
      if (t.isFighter && (t.s.stun > 0 || t.s.sleep > 0 || t.s.root > 0)) desired -= 1.5;
      if (tgtIsOrb) desired = 3.5;
      if (td > desired + 0.7) { mx += toT.x; my += toT.y; }
      else if (td < desired - 1) { mx -= toT.x; my -= toT.y; }
      if (g.clock > this.nextStrafe) { this.strafe = U.chance(0.5) ? 1 : -1; this.nextStrafe = g.clock + U.rand(0.9, 2.2); }
      mx += -toT.y * this.strafe * 0.8; my += toT.x * this.strafe * 0.8;

      // cápsula de vida
      if (hpFrac < 0.6) {
        for (const c of g.capsules) if (c.active && U.dist(f, c) < 9) { const n = U.norm(c.x - f.x, c.y - f.y); mx += n.x * 2; my += n.y * 2; }
      }
      // anel de morte súbita
      const pr = Math.hypot(f.x, f.y);
      if (g.roundTime > C.RING_START - 2 && pr > g.ringR - 2) { mx -= (f.x / pr) * 3; my -= (f.y / pr) * 3; }
      // áreas perigosas (raio marcado, pó do sono, fogo no chão)
      let inDanger = false;
      for (const z of g.zones) {
        if (z.team === f.team) continue;
        const dangerous = (z.danger && !z.triggered) || z.art === 'fireGround' || z.art === 'fireTrail';
        if (!dangerous) continue;
        const zx = z.x, zy = z.y;
        const d = Math.hypot(f.x - zx, f.y - zy);
        if (d < (z.r || 1) + f.r + 0.4) {
          const n = U.norm(f.x - zx, f.y - zy);
          mx += n.x * 3; my += n.y * 3;
          if (z.danger) inDanger = true;
        }
      }
      // desvio de projéteis
      let threat = null;
      for (const p of g.projectiles) {
        if (p.team === f.team) continue;
        const rx = f.x - p.x, ry = f.y - p.y;
        const v2 = p.vx * p.vx + p.vy * p.vy;
        const tt = (rx * p.vx + ry * p.vy) / v2;
        if (tt < 0 || tt > 0.7) continue;
        const cx = p.x + p.vx * tt - f.x, cy = p.y + p.vy * tt - f.y;
        if (Math.hypot(cx, cy) > f.r + p.r + 0.35) continue;
        if (p.data.botRoll == null) p.data.botRoll = Math.random();
        if (p.data.botRoll > lv.dodge) continue;
        if (!threat || p.kind === 'ult' || p.damage > threat.damage) threat = p;
        const side = cx * -p.vy + cy * p.vx > 0 ? 1 : -1;
        const n = U.norm(p.vy * side, -p.vx * side);
        mx += n.x * 2.5; my += n.y * 2.5;
      }
      this.move = { x: mx, y: my };

      // ---------- ataques
      this.m1 = td <= (ab.m1.range || 6) + 0.3;
      this.ex = f.energy >= 50;
      const ready = (s) => ab[s] && f.cd[s] <= 0 && !f.casting && !f.channel;
      const roll = (p) => Math.random() < p;

      if (g.canEvolve(f) && !threat && !inDanger) { this.pressed.add('evo'); return; }

      // defensiva contra ameaça grande
      const bigThreat = (threat && (threat.kind === 'ult' || threat.damage >= 12)) || inDanger;
      if (ready('q') && bigThreat && roll(lv.def)) { this.pressed.add('q'); return; }

      if (tgtIsOrb) return; // só bate no orb com M1

      if (ready('r') && f.ult >= 100 && td <= (ab.r.range || 8) * 0.85) {
        const locked = t.isFighter && (t.s.stun > 0 || t.s.root > 0 || t.s.sleep > 0 || t.s.paralyze > 0);
        if (locked || roll(0.25)) { this.pressed.add('r'); return; }
      }
      if (ready('e') && td <= (ab.e.range || 6) * 0.85 && roll(lv.abil * 0.6)) { this.pressed.add('e'); return; }
      if (ready('m2') && td <= (ab.m2.range || 6) * 0.9 && roll(lv.abil * 0.7)) { this.pressed.add('m2'); return; }
      if (ready('space')) {
        if (hpFrac < 0.35 && td < 3.5 && roll(lv.abil)) {
          // fuga: mira para longe do alvo
          this.forceAim = { x: f.x - toT.x * 5, y: f.y - toT.y * 5 };
          this.pressed.add('space'); this.ex = false; return;
        }
        const engage = f.def.id === 'bulbasaur' ? td <= 6 : td > desired + 2.5 && td < desired + 6 && hpFrac > 0.5;
        if (engage && roll(lv.abil * 0.5)) { this.pressed.add('space'); this.ex = false; }
      }
    }
  }

  // Boneco de treino: anda de um lado para o outro e não ataca.
  class DummyController {
    constructor(game) { this.game = game; this.kind = 'dummy'; }
    bind(f) { this.f = f; }
    intent(f) {
      const g = this.game;
      const dir = Math.sin(g.clock * 0.7) > 0 ? 1 : -1;
      const p1 = g.fighters[0];
      return { mx: 0, my: dir * 0.6, aimX: p1.x, aimY: p1.y, m1: false, pressed: new Set(), ex: false };
    }
  }

  PR.AI = { BotController, DummyController, LEVELS };
})(window.PR);
