// Pidgey (Normal / Voador): escaramuçador rápido que atrapalha a mira do inimigo.
(function (PR) {
  const U = PR.U;
  const EL = 'flying';

  PR.Characters.register({
    id: 'pidgey',
    name: 'Pidgey',
    type: EL,
    types: ['flying'],
    typeLabel: 'Normal / Voador',
    role: 'Escaramuçador móvel',
    hp: 140,
    speed: 4.5,
    art: 'pidgey',
    cry: { text: 'Pid-gey!', pitch: 1.9, rate: 1.2 },
    evos: [
      {
        name: 'Pidgeotto', art: 'pidgeotto', hp: 180, scale: 1.2, cry: { text: 'Pidge-otto!', pitch: 1.2, rate: 1.1 },
        abilities: { m1: PR.Kit.shot({ name: 'Ar Cortante', el: 'flying', dmg: 7.5, range: 7, speed: 17, pierce: true, fx: 'wind' }) },
      },
      {
        name: 'Pidgeot', art: 'pidgeot', hp: 225, speed: 4.6, scale: 1.4, cry: { text: 'Pid-geot!', pitch: 0.85, rate: 1 },
        abilities: {
          space: PR.Kit.dash({ name: 'Ás Aéreo', el: 'flying', dist: 7, dur: 0.2, dmg: 12, invuln: true, cd: 9, fx: 'wind' }),
          r: PR.Kit.dash({ name: 'Ave Brava', el: 'flying', dist: 9, dur: 0.3, dmg: 42, fx: 'bravebird', on: { knock: 3 } }),
        },
      },
    ],
    passive: {
      name: 'Voo',
      desc: 'Voa: não sofre dano de chão em chamas. Anda 10% mais rápido por 1,5 s depois do Ataque de Asa ou do Voo Rasante',
      levitate: true,
    },
    ai: { range: 5, aggression: 0.7 },
    abilities: {
      m1: {
        name: 'Lufada', desc: 'Rajada de vento de 6,5 m', cd: 0.5, range: 6.5, projSpeed: 15,
        use(g, f) {
          g.spawnProjectile(f, { speed: 15, range: 6.5, r: 0.22, damage: 7, element: EL, kind: 'm1', art: 'gust' });
        },
      },
      m2: {
        name: 'Ataque de Asa', desc: 'Golpe de asa em cone de 3 m: 15 de dano', ex: 'Empurra 2 m', cd: 4.5, cast: 0.15, range: 3,
        telegraph: { shape: 'cone', len: 3, half: 0.65 },
        use(g, f, ex) {
          g.spawnZone(f, { shape: 'cone', x: f.x, y: f.y, angle: f.aim, r: 3, half: 0.65, life: 0.2, art: 'slash', color: '#cfe2ff' });
          g.coneHit(f, 3, 0.65, (o) => {
            g.damage(f, o, 15, { element: EL, kind: 'ability', melee: true });
            if (ex) g.knockback(f, o, Math.atan2(o.y - f.y, o.x - f.x), 2, 0.18);
          });
          if (g.orbInCone(f, 3, 0.65)) g.hitOrb(f, 10);
          f.extra.hasteUntil = g.clock + 1.5; f.extra.hasteMult = 1.1;
        },
      },
      space: {
        name: 'Voo Rasante', desc: 'Voa 6 m, invulnerável durante o voo', cd: 10, movement: true, range: 6,
        use(g, f) {
          f.s.invuln = Math.max(f.s.invuln, 0.38);
          g.startDash(f, {
            dist: 6, dur: 0.36, jump: true,
            trail(g, f) { g.particle({ x: f.x + U.rand(-0.2, 0.2), y: f.y - 0.6, color: '#e6f0ff', life: 0.3, size: 0.1 }); },
          });
          f.extra.hasteUntil = g.clock + 1.5; f.extra.hasteMult = 1.1;
        },
      },
      q: {
        name: 'Remoinho', desc: 'Vento em volta de si (3,5 m): destrói projéteis inimigos e empurra inimigos 3 m', cd: 12,
        use(g, f) {
          for (const p of g.projectiles) if (p.team !== f.team && Math.hypot(p.x - f.x, p.y - f.y) < 3.5) g.endProjectile(p, true);
          g.circleHit(f.team, f.x, f.y, 3.5, (o) => g.knockback(f, o, Math.atan2(o.y - f.y, o.x - f.x), 3, 0.22));
          g.spawnZone(f, { x: f.x, y: f.y, r: 3.5, life: 0.45, art: 'whirl', color: '#cfe2ff', follow: f });
        },
      },
      e: {
        name: 'Ataque de Areia', desc: 'Cone de 4 m que Cega por 2,5 s (os tiros do alvo saem tortos) e deixa Lento em 20%', cd: 11, range: 4,
        use(g, f) {
          g.spawnZone(f, { shape: 'cone', x: f.x, y: f.y, angle: f.aim, r: 4, half: 0.55, life: 0.45, art: 'sand', color: '#d9c38a' });
          g.coneHit(f, 4, 0.55, (o) => {
            if (o.protectedFromAll) return;
            o.s.blind = Math.max(o.s.blind, 2.5);
            g.slow(o, 0.2, 2.5);
            g.text(o.x, o.y - 2.1, 'Cego', '#e8d9a8', 0.8, 0.8);
          });
        },
      },
      r: {
        name: 'Furacão', desc: 'Furacão que anda 9 m à frente em 1,5 s, puxando e causando dano a quem pegar (até ~40)', cd: 0, range: 9, ult: true,
        use(g, f) {
          const a = f.aim, sp = 9 / 1.5;
          g.spawnZone(f, {
            x: f.x + Math.cos(a) * 1, y: f.y + Math.sin(a) * 1, r: 1.7, life: 1.5, tick: 0.15, art: 'hurricane', color: '#cfe2ff',
            vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            onTick(g, z, targets) {
              for (const o of targets) {
                g.damage(f, o, 4, { element: EL, kind: 'ult', silent: Math.random() < 0.5, noEnergy: true });
                if (!o.protectedFromAll) { o.x += (z.x - o.x) * 0.35 + z.vx * 0.15; o.y += (z.y - o.y) * 0.35 + z.vy * 0.15; g.collideWorld(o); }
              }
              if (g.orbInCircle(z.x, z.y, z.r)) g.hitOrb(f, 2);
            },
          });
          g.shakeCam(0.2);
        },
      },
    },
  });
})(window.PR);
