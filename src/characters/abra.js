// Abra (Psíquico): artilheiro frágil que vive de teleporte e distância.
(function (PR) {
  const U = PR.U;
  const C = PR.Config;
  const EL = 'psychic';

  PR.Characters.register({
    id: 'abra',
    name: 'Abra',
    type: EL,
    types: ['psychic'],
    typeLabel: 'Psíquico',
    role: 'Artilheiro de longa distância',
    hp: 125,
    speed: 4.0,
    art: 'abra',
    cry: { text: 'Abra... abra', pitch: 1.2, rate: 0.9 },
    evos: [
      {
        name: 'Kadabra', art: 'kadabra', hp: 160, scale: 1.2, cry: { text: 'Ka-dabra!', pitch: 1.0, rate: 1.1 },
        abilities: {
          m2: PR.Kit.shot({ name: 'Psicorte', el: 'psychic', dmg: 16, range: 8.5, speed: 18, r: 0.36, cd: 4.5, pierce: true, fx: 'psyblade' }),
          e: PR.Kit.cone({ name: 'Cinese', el: 'psychic', len: 5, half: 0.5, dmg: 6, cd: 10, fx: 'psy', on: { confuse: 2, slow: [0.35, 2] } }),
        },
      },
      {
        name: 'Alakazam', art: 'alakazam', hp: 195, scale: 1.35, cry: { text: 'Ala-kazam!', pitch: 0.75, rate: 0.95 },
        abilities: {
          q: PR.Kit.guard({ name: 'Recuperação', kind: 'heal', amt: 32, also: [{ kind: 'reflect', dur: 0.8 }], cd: 13, fx: 'heal' }),
          r: PR.Kit.strike({ name: 'Visão do Futuro', el: 'psychic', range: 10, r: 3.2, delay: 1.3, dmg: 52, fx: 'futuresight', on: { stun: 1 } }),
        },
      },
    ],
    passive: {
      name: 'Precognição',
      desc: 'O primeiro golpe recebido depois de 4 s sem levar dano causa só metade',
      inMult: (g, f, o) => (o.kind !== 'dot' && o.kind !== 'env' && g.clock - f.lastHurt > 4 ? 0.5 : 1),
    },
    ai: { range: 6.5, aggression: 0.45 },
    abilities: {
      m1: {
        name: 'Confusão', desc: 'Projétil psíquico de 7,5 m', cd: 0.55, range: 7.5, projSpeed: 15,
        use(g, f) {
          g.spawnProjectile(f, { speed: 15, range: 7.5, r: 0.22, damage: 7, element: EL, kind: 'm1', art: 'psy' });
        },
      },
      m2: {
        name: 'Psicorrajada', desc: 'Feixe instantâneo de 9 m depois de 0,45 s de conjuração: 18 de dano', ex: 'Deixa Lento em 30% por 2 s',
        cd: 6, cast: 0.45, range: 9, telegraph: { shape: 'line', len: 9, width: 0.8 },
        use(g, f, ex) {
          const ang = f.aim;
          g.lineHit(f, ang, 9, 0.8, (o) => { g.damage(f, o, 18, { element: EL, kind: 'ability' }); if (ex) g.slow(o, 0.3, 2); });
          if (g.orbInLine(f, ang, 9, 0.8)) g.hitOrb(f, 10);
          g.spawnBeam({ art: 'psybeam', x: f.x, y: f.y, angle: ang, len: 9, width: 0.8, life: 0.3, owner: f });
        },
      },
      space: {
        name: 'Teleporte', desc: 'Some e reaparece num ponto a até 6 m (atravessa pilares)', cd: 10, movement: true, range: 6, aimType: 'point', aoe: 0.6,
        use(g, f) {
          const p = g.aimPoint(f, 6);
          g.burst(f.x, f.y - 0.5, '#ff9ccc', 18, 4);
          f.x = p.x; f.y = p.y;
          g.collideWorld(f);
          g.burst(f.x, f.y - 0.5, '#ff9ccc', 18, 4);
          f.s.invuln = Math.max(f.s.invuln, 0.15);
        },
      },
      q: {
        name: 'Reflexo', desc: 'Barreira de 1 s que devolve projéteis (golpes corpo a corpo passam)', cd: 11,
        use(g, f) { f.s.reflect = 1; f.extra.barrierUntil = g.clock + 1; },
      },
      e: {
        name: 'Onda Psíquica', desc: 'Cone de 4 m que empurra 3 m e causa 8', cd: 10, range: 4,
        use(g, f) {
          g.spawnZone(f, { shape: 'cone', x: f.x, y: f.y, angle: f.aim, r: 4, half: 0.6, life: 0.3, art: 'psywave', color: '#ff6fb0' });
          g.coneHit(f, 4, 0.6, (o) => {
            g.damage(f, o, 8, { element: EL, kind: 'ability' });
            g.knockback(f, o, Math.atan2(o.y - f.y, o.x - f.x), 3, 0.22);
          });
        },
      },
      r: {
        name: 'Psíquico', desc: 'Área de 3 m a até 9 m. Depois de 0,5 s, ergue os inimigos: 38 de dano e atordoa por 1 s', cd: 0, range: 9, ult: true, aimType: 'point', aoe: 3,
        use(g, f) {
          const p = g.aimPoint(f, 9);
          g.spawnZone(f, {
            x: p.x, y: p.y, r: 3, delay: 0.5, life: 0.5, art: 'psychicMark', color: '#ff6fb0', danger: true,
            onTrigger(g, z) {
              g.circleHit(f.team, z.x, z.y, z.r, (o) => { g.damage(f, o, 38, { element: EL, kind: 'ult' }); g.cc(f, o, 'stun', 1); });
              if (g.orbInCircle(z.x, z.y, z.r)) g.hitOrb(f, 15);
              g.burst(z.x, z.y, '#ff9ccc', 36, 6, 0.6);
              g.shakeCam(0.4); g.hitStop(0.05);
            },
          });
        },
      },
    },
  });
  void U; void C;
})(window.PR);
