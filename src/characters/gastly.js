// Gastly (Fantasma / Venenoso): emboscada e controle. Frágil, mas difícil de pegar.
(function (PR) {
  const U = PR.U;
  const EL = 'ghost';

  PR.Characters.register({
    id: 'gastly',
    name: 'Gastly',
    type: EL,
    types: ['ghost', 'poison'],
    typeLabel: 'Fantasma / Venenoso',
    role: 'Emboscada e controle',
    hp: 135,
    speed: 4.2,
    art: 'gastly',
    cry: { text: 'Gast-ly, hehehe', pitch: 1.4, rate: 1.1 },
    evos: [
      {
        name: 'Haunter', art: 'haunter', hp: 170, scale: 1.2, cry: { text: 'Haun-ter hehehe', pitch: 1.3, rate: 1.1 },
        abilities: {
          e: PR.Kit.cone({ name: 'Lambida', el: 'ghost', len: 2.6, half: 0.6, dmg: 10, cd: 10, fx: 'lick', on: { paralyze: 2 } }),
          m2: PR.Kit.shot({ name: 'Punho Sombrio', el: 'ghost', dmg: 16, range: 8, speed: 20, r: 0.36, cd: 4.5, fx: 'shadowfist' }),
        },
      },
      {
        name: 'Gengar', art: 'gengar', hp: 210, speed: 4.3, scale: 1.35, cry: { text: 'Gen-gar! Hehehe', pitch: 0.8, rate: 1 },
        abilities: {
          space: PR.Kit.blink({ name: 'Golpe Fantasma', el: 'ghost', dist: 7, dmg: 14, r: 2, cd: 9, fx: 'shadowblink' }),
          r: PR.Kit.shot({ name: 'Bola Sombria Suprema', el: 'ghost', dmg: 38, range: 10, speed: 11, r: 0.8, cast: 0.35, fx: 'shadowball', explode: { r: 3, dmg: 38, on: { slow: [0.4, 2] }, fx: 'shadowHit' } }),
        },
      },
    ],
    passive: {
      name: 'Levitar',
      desc: 'Flutua: não sofre dano de chão em chamas. A Bola Sombria causa +20% em alvos Dormindo ou Lentos',
      levitate: true,
    },
    ai: { range: 5.2, aggression: 0.6 },
    abilities: {
      m1: {
        name: 'Rajada Sombria', desc: 'Projétil de 6,5 m', cd: 0.55, range: 6.5, projSpeed: 14,
        use(g, f) {
          g.spawnProjectile(f, { speed: 14, range: 6.5, r: 0.24, damage: 7, element: EL, kind: 'm1', art: 'shadow' });
        },
      },
      m2: {
        name: 'Bola Sombria', desc: 'Esfera lenta de 8 m com 0,4 s de conjuração', ex: 'Deixa Lento em 30% por 2 s',
        cd: 6, cast: 0.4, range: 8, projSpeed: 10, telegraph: { shape: 'line', len: 8, width: 1.0 },
        use(g, f, ex) {
          g.spawnProjectile(f, {
            speed: 10, range: 8, r: 0.5, damage: 17, element: EL, kind: 'ability', art: 'shadowball',
            onHit(g, p, o) {
              const bonus = o.s.sleep > 0 || o.s.slows.length ? 1.2 : 1;
              g.damage(f, o, 17 * bonus, { element: EL, kind: 'ability' });
              if (ex) g.slow(o, 0.3, 2);
            },
          });
        },
      },
      space: {
        name: 'Sombra Furtiva', desc: 'Atravessa 4,5 m como sombra, invulnerável durante o movimento', cd: 9, movement: true, range: 4.5,
        use(g, f) {
          f.s.invuln = Math.max(f.s.invuln, 0.3);
          g.startDash(f, {
            dist: 4.5, dur: 0.26,
            trail(g, f) { g.particle({ x: f.x + U.rand(-0.3, 0.3), y: f.y - U.rand(0, 0.8), color: U.pick(['#5a3c8c', '#2a1a40', '#9a6ff0']), life: 0.45, size: 0.2 }); },
          });
        },
      },
      q: {
        name: 'Intangível', desc: 'Fica intangível por 1,2 s: não leva dano e anda 30% mais rápido, mas não ataca', cd: 13,
        use(g, f) {
          f.s.invuln = 1.2;
          f.extra.hasteUntil = g.clock + 1.2; f.extra.hasteMult = 1.3;
          f.extra.silenceUntil = g.clock + 1.2;
        },
      },
      e: {
        name: 'Hipnose', desc: 'Onda lenta de 7 m que faz Dormir por 1,5 s (o sono quebra com dano)', ex: 'Também Envenena', cd: 13, range: 7, projSpeed: 9,
        canUse: (g, f) => !(f.extra.silenceUntil > g.clock),
        use(g, f, ex) {
          g.spawnProjectile(f, {
            speed: 9, range: 7, r: 0.4, damage: 0, element: EL, kind: 'ability', art: 'hypno',
            onHit(g, p, o) { g.cc(f, o, 'sleep', 1.5); if (ex) g.poison(f, o, 3, 4); },
          });
        },
      },
      r: {
        name: 'Pesadelo', desc: 'Área de 3,5 m a até 9 m. Depois de 0,6 s causa 32, Envenena e deixa Lento em 40%', cd: 0, range: 9, ult: true, aimType: 'point', aoe: 3.5,
        use(g, f) {
          const p = g.aimPoint(f, 9);
          g.spawnZone(f, {
            x: p.x, y: p.y, r: 3.5, delay: 0.6, life: 0.5, art: 'nightmare', color: '#9a6ff0', danger: true,
            onTrigger(g, z) {
              g.circleHit(f.team, z.x, z.y, z.r, (o) => { g.damage(f, o, 32, { element: EL, kind: 'ult' }); g.poison(f, o, 4, 4); g.slow(o, 0.4, 2); });
              if (g.orbInCircle(z.x, z.y, z.r)) g.hitOrb(f, 15);
              g.burst(z.x, z.y, '#9a6ff0', 40, 7, 0.6);
              g.shakeCam(0.45);
            },
          });
        },
      },
    },
  });
})(window.PR);
