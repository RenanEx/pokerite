// Geodude (Pedra / Terra): tanque lento que controla área com pedras.
(function (PR) {
  const U = PR.U;
  const EL = 'rock';

  function rockImpact(g, f, x, y, r, delay, dmg, stun) {
    g.spawnZone(f, {
      x, y, r, delay, life: 0.4, art: 'rockfall', color: '#c4a75a', danger: true,
      onTrigger(g, z) {
        g.circleHit(f.team, z.x, z.y, z.r, (o) => { g.damage(f, o, dmg, { element: EL, kind: 'ult' }); if (stun) g.cc(f, o, 'stun', stun); });
        if (g.orbInCircle(z.x, z.y, z.r)) g.hitOrb(f, 8);
        g.burst(z.x, z.y, '#b09060', 18, 5);
        g.shakeCam(0.2);
      },
    });
  }

  PR.Characters.register({
    id: 'geodude',
    name: 'Geodude',
    type: EL,
    types: ['rock', 'ground'],
    typeLabel: 'Pedra / Terra',
    role: 'Tanque de controle de área',
    hp: 190,
    speed: 3.5,
    art: 'geodude',
    cry: { text: 'Geo-dude!', pitch: 1.1, rate: 1 },
    evos: [
      {
        name: 'Graveler', art: 'graveler', hp: 230, scale: 1.2, cry: { text: 'Grave-ler!', pitch: 0.9, rate: 1 },
        abilities: { e: PR.Kit.slam({ name: 'Terremoto', el: 'ground', ground: true, r: 4, pulses: 3, gap: 0.3, dmg: 9, cd: 11, fx: 'quake', on: { slow: [0.35, 1] } }) },
      },
      {
        name: 'Golem', art: 'golem', hp: 285, speed: 3.7, scale: 1.4, cry: { text: 'Go-lem!', pitch: 0.5, rate: 0.85 },
        abilities: {
          m2: PR.Kit.strike({ name: 'Gume de Pedra', el: 'rock', range: 8, r: 1.8, delay: 0.4, dmg: 20, cd: 5.5, fx: 'spikes' }),
          r: PR.Kit.slam({ name: 'Explosão', el: 'normal', r: 4.6, dmg: 52, cast: 0.8, fx: 'explode', selfInvuln: 1, on: { knock: 2.5 } }),
        },
      },
    ],
    passive: {
      name: 'Robustez',
      desc: 'Uma vez por round, sobrevive com 1 de vida a um golpe que o derrubaria',
      sturdy: true,
    },
    ai: { range: 4.2, aggression: 0.55 },
    abilities: {
      m1: {
        name: 'Lançar Pedra', desc: 'Pedra de 6 m, mais lenta e pesada', cd: 0.7, range: 6, projSpeed: 13,
        use(g, f) {
          g.spawnProjectile(f, { speed: 13, range: 6, r: 0.28, damage: 9, element: EL, kind: 'm1', art: 'rock' });
        },
      },
      m2: {
        name: 'Tumba de Pedras', desc: 'Pedra de 8 m que causa 14 e deixa Lento em 40% por 2 s', ex: 'Enraíza por 1 s', cd: 6, cast: 0.35, range: 8, projSpeed: 12,
        telegraph: { shape: 'line', len: 8, width: 0.9 },
        use(g, f, ex) {
          g.spawnProjectile(f, {
            speed: 12, range: 8, r: 0.4, damage: 14, element: EL, kind: 'ability', art: 'boulder',
            onHit(g, p, o) { g.damage(f, o, 14, { element: EL, kind: 'ability' }); g.slow(o, 0.4, 2); if (ex) g.cc(f, o, 'root', 1); },
          });
        },
      },
      space: {
        name: 'Rolagem', desc: 'Rola 6 m: 10 de dano e empurra quem atropelar', cd: 9, movement: true, range: 6,
        use(g, f) {
          g.startDash(f, {
            dist: 6, dur: 0.45, spin: true,
            onPass(g, f, o) {
              g.damage(f, o, 10, { element: EL, kind: 'ability', melee: true });
              g.knockback(f, o, f.dash ? f.dash.angle : f.aim, 1.5, 0.15);
            },
            trail(g, f) { g.particle({ x: f.x + U.rand(-0.3, 0.3), y: f.y, vx: U.rand(-1, 1), vy: U.rand(-1, 0), color: '#a89070', life: 0.4, size: 0.12 }); },
          });
        },
      },
      q: {
        name: 'Defesa em Cachos', desc: 'Escudo de 35 por 2,5 s', cd: 12,
        use(g, f) { g.shield(f, 35, 2.5); g.burst(f.x, f.y - 0.5, '#e8d38a', 12, 3); },
      },
      e: {
        name: 'Magnitude', desc: 'Tremor de 3,5 m em volta de si. Depois de 0,5 s causa 12 e atordoa por 0,6 s', cd: 11, range: 3.5,
        use(g, f) {
          g.spawnZone(f, {
            x: f.x, y: f.y, r: 3.5, delay: 0.5, life: 0.35, art: 'quake', color: '#c4a75a', follow: f, danger: true,
            onTrigger(g, z) {
              g.circleHit(f.team, z.x, z.y, z.r, (o) => { g.damage(f, o, 12, { element: EL, kind: 'ability' }); g.cc(f, o, 'stun', 0.6); });
              if (g.orbInCircle(z.x, z.y, z.r)) g.hitOrb(f, 8);
              g.shakeCam(0.35);
            },
          });
        },
      },
      r: {
        name: 'Deslizamento', desc: '3 quedas de pedra em linha, a 3, 6 e 9 m. Cada uma causa 18 e a primeira atordoa por 0,8 s', cd: 0, range: 9, ult: true,
        use(g, f) {
          const a = f.aim;
          [3, 6, 9].forEach((d, i) => rockImpact(g, f, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 1.7, 0.55 + i * 0.15, 18, i === 0 ? 0.8 : 0));
        },
      },
    },
  });
})(window.PR);
