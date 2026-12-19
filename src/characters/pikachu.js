// Pikachu (Elétrico): assassino de burst, alta mobilidade.
(function (PR) {
  const U = PR.U;
  const EL = 'electric';

  PR.Characters.register({
    id: 'pikachu',
    name: 'Pikachu',
    type: EL,
    typeLabel: 'Elétrico',
    role: 'Assassino de burst, alta mobilidade',
    hp: 140,
    speed: 4.4,
    art: 'pikachu',
    cry: { text: 'Pika pika! Pikachuuu!', pitch: 1.9, rate: 1.2 },
    types: ['electric'],
    evos: [{
      name: 'Raichu', art: 'raichu', hp: 185, speed: 4.5, scale: 1.25, cry: { text: 'Rai-chu!', pitch: 1.1, rate: 1 },
      abilities: {
        e: PR.Kit.beam({ name: 'Raio', el: 'electric', len: 8.5, width: 0.8, dmg: 18, cast: 0.25, cd: 9, fx: 'electric', on: { paralyze: 2 } }),
        r: PR.Kit.strike({ name: 'Supertrovão', el: 'electric', range: 10, r: 3, delay: 0.7, pulses: 3, gap: 0.25, dmg: 22, fx: 'thunder', on: { stun: 0.6 } }),
      },
    }],
    passive: {
      name: 'Estática',
      desc: 'Quem acerta Pikachu com golpe corpo a corpo tem 20% de chance de ficar Paralisado',
      onHurt(g, self, src, o) {
        if (o.melee && src.isFighter && src !== self && Math.random() < 0.2) g.cc(self, src, 'paralyze', 2);
      },
    },
    ai: { range: 5.5, aggression: 0.75 },
    abilities: {
      m1: {
        name: 'Choque do Trovão', desc: 'Projétil rápido, alcance 7 m', cd: 0.5, range: 7, projSpeed: 17,
        use(g, f) {
          g.spawnProjectile(f, { speed: 17, range: 7, r: 0.22, damage: 8, element: EL, kind: 'm1', art: 'spark' });
        },
      },
      m2: {
        name: 'Bola Elétrica', desc: 'Esfera com 0,5 s de conjuração, alcance 9 m. +50% em alvo Paralisado', ex: 'Atravessa inimigos',
        cd: 5, cast: 0.5, range: 9, projSpeed: 13, telegraph: { shape: 'line', len: 9, width: 0.9 },
        use(g, f, ex) {
          g.spawnProjectile(f, { speed: 13, range: 9, r: 0.45, damage: 18, element: EL, kind: 'ability', art: 'eball', pierce: ex, bonusVsParalyzed: true });
        },
      },
      space: {
        name: 'Ataque Rápido', desc: 'Dash de 5 m que causa dano a quem atravessar', ex: '2 cargas', cd: 8, movement: true, range: 5,
        use(g, f, ex) {
          const second = f.extra.quickBonus && f.extra.quickBonus > g.clock;
          if (second) {
            f.extra.quickBonus = 0;
            if (ex) f.energy = Math.min(100, f.energy + PR.Config.EX_COST); // a 2ª carga já foi paga
          } else if (ex) {
            f.extra.quickBonus = g.clock + 3;
            f.cd.space = 0.25;
          }
          g.startDash(f, {
            dist: 5, dur: 0.18,
            onPass(g, f, o) { g.damage(f, o, 6, { element: EL, kind: 'ability', melee: true }); g.burst(o.x, o.y, '#ffe14a', 8, 4); },
            trail(g, f) { g.particle({ x: f.x + U.rand(-0.2, 0.2), y: f.y + U.rand(-0.2, 0.2), color: '#fff59a', life: 0.25, size: 0.18 }); },
          });
        },
      },
      q: {
        name: 'Esquiva Dupla', desc: 'Invulnerável por 0,8 s e deixa um clone que anda na direção do cursor', cd: 12,
        use(g, f) {
          f.s.invuln = 0.8;
          g.spawnDecoy(f, f.aim, 2.2);
          g.burst(f.x, f.y, '#fff59a', 14, 3);
        },
      },
      e: {
        name: 'Onda Trovão', desc: 'Cone de 4 m que Paralisa por 2 s', ex: 'Também atordoa por 0,6 s',
        cd: 10, cast: 0.15, range: 4, telegraph: { shape: 'cone', len: 4, half: 0.55 },
        use(g, f, ex) {
          g.spawnZone(f, { shape: 'cone', x: f.x, y: f.y, angle: f.aim, r: 4, half: 0.55, life: 0.3, art: 'waveCone', color: '#ffe14a' });
          g.coneHit(f, 4, 0.55, (o) => {
            g.damage(f, o, 4, { element: EL, kind: 'ability' });
            g.cc(f, o, 'paralyze', 2);
            if (ex) g.cc(f, o, 'stun', 0.6);
          });
          if (g.orbInCone(f, 4, 0.55)) g.hitOrb(f, 4);
        },
      },
      r: {
        name: 'Trovão', desc: 'Marca uma área de 3 m a até 10 m. Depois de 0,8 s cai um raio que causa 40 e atordoa por 1 s', cd: 0, range: 10, ult: true, aimType: 'point', aoe: 3,
        use(g, f) {
          const p = g.aimPoint(f, 10);
          g.spawnZone(f, {
            x: p.x, y: p.y, r: 3, delay: 0.8, life: 0.35, art: 'thunderMark', color: '#ffe14a', danger: true,
            onTrigger(g, z) {
              g.circleHit(f.team, z.x, z.y, z.r, (o) => { g.damage(f, o, 40, { element: EL, kind: 'ult' }); g.cc(f, o, 'stun', 1); });
              if (g.orbInCircle(z.x, z.y, z.r)) g.hitOrb(f, 20);
              g.burst(z.x, z.y, '#fff59a', 40, 9, 0.5);
              g.shakeCam(0.6); g.hitStop(0.06);
            },
          });
        },
      },
    },
  });
})(window.PR);
