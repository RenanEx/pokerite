// Charmander (Fogo): dano sustentado e controle de área.
(function (PR) {
  const U = PR.U;
  const EL = 'fire';

  function fireGround(g, f, opts) {
    return g.spawnZone(f, Object.assign({
      life: 2, tick: 0.5, art: 'fireGround', color: '#ff7a2a',
      onTick(g, z, targets) {
        for (const o of targets) {
          // áreas de fogo sobrepostas não somam: no máximo um tique a cada 0,45 s por alvo
          if (o.def.passive && o.def.passive.levitate) continue; // quem flutua não queima no chão
          if (o.extra.fireGroundAt && g.clock - o.extra.fireGroundAt < 0.45) continue;
          o.extra.fireGroundAt = g.clock;
          g.damage(f, o, z.dps * z.tick, { element: EL, kind: 'dot' });
        }
      },
    }, opts));
  }

  PR.Characters.register({
    id: 'charmander',
    name: 'Charmander',
    type: EL,
    typeLabel: 'Fogo',
    role: 'Dano sustentado e controle de área',
    hp: 155,
    speed: 4.0,
    art: 'charmander',
    cry: { text: 'Char! Charmander!', pitch: 1.7, rate: 1.1 },
    types: ['fire'],
    evos: [
      {
        name: 'Charmeleon', art: 'charmeleon', hp: 190, scale: 1.2, cry: { text: 'Char-meleon!', pitch: 1.1, rate: 1 },
        abilities: { e: PR.Kit.shot({ name: 'Fúria do Dragão', el: 'dragon', dmg: 18, range: 8, speed: 16, r: 0.42, cd: 10, fx: 'dragon', on: { knock: 2 } }) },
      },
      {
        name: 'Charizard', art: 'charizard', types: ['fire', 'flying'], hp: 230, speed: 4.2, scale: 1.45, cry: { text: 'Chari-zaaard!', pitch: 0.55, rate: 0.85 },
        abilities: {
          space: PR.Kit.dash({ name: 'Voo', el: 'flying', dist: 7.5, jump: true, dur: 0.45, cd: 9, land: { r: 2.4, dmg: 16, on: { burn: [2, 2] }, fx: 'firequake' } }),
          r: PR.Kit.slam({ name: 'Explosão de Chamas', el: 'fire', r: 4.6, dmg: 46, cast: 0.5, fx: 'eruption', on: { burn: [5, 4], knock: 2 } }),
        },
      },
    ],
    passive: PR.Characters.lowHpBoost('Chama', EL, 'Fogo'),
    ai: { range: 4.6, aggression: 0.6 },
    abilities: {
      m1: {
        name: 'Brasa', desc: 'Projétil de 6 m que aplica Queimando (1 por s por 3 s)', cd: 0.55, range: 6, projSpeed: 15,
        use(g, f) {
          g.spawnProjectile(f, {
            speed: 15, range: 6, r: 0.24, damage: 7, element: EL, kind: 'm1', art: 'ember',
            onHit(g, p, o) { g.damage(f, o, 7, { element: EL, kind: 'm1' }); g.burn(f, o, 1, 3); },
          });
        },
      },
      m2: {
        name: 'Lança-chamas', desc: 'Cone de 5 m canalizado por 1,2 s, anda a 50%', ex: 'Deixa o chão em chamas por 3 s', cd: 6, range: 5,
        use(g, f, ex) {
          f.channel = {
            slot: 'm2', t: 0, acc: 0, duration: 1.2, interval: 0.2, moveMult: 0.5, art: 'flamethrower', len: 5, half: 0.42, ticks: 0,
            onTick(g, f, ch) {
              ch.ticks += 1;
              g.coneHit(f, 5, 0.42, (o) => g.damage(f, o, 4, { element: EL, kind: 'ability', noEnergy: ch.ticks > 1 }));
              if (g.orbInCone(f, 5, 0.42)) g.hitOrb(f, 4);
              if (ex) fireGround(g, f, { shape: 'cone', x: f.x, y: f.y, angle: f.aim, r: 4.5, half: 0.3, life: 3, dps: 4, tick: 0.5 });
            },
          };
        },
      },
      space: {
        name: 'Investida Flamejante', desc: 'Dash de 4,5 m que deixa um rastro de fogo por 2 s', cd: 9, movement: true, range: 4.5,
        use(g, f) {
          const sx = f.x, sy = f.y;
          g.startDash(f, {
            dist: 4.5, dur: 0.24,
            onPass(g, f, o) { g.damage(f, o, 5, { element: EL, kind: 'ability', melee: true }); },
            trail(g, f) { g.particle({ x: f.x + U.rand(-0.25, 0.25), y: f.y + U.rand(-0.25, 0.25), color: U.pick(['#ffb347', '#ff6a1a', '#ffd36b']), life: 0.35, size: 0.2 }); },
            onEnd(g, f) { fireGround(g, f, { shape: 'line', ax: sx, ay: sy, bx: f.x, by: f.y, x: (sx + f.x) / 2, y: (sy + f.y) / 2, width: 0.9, life: 2, dps: 4, tick: 0.5, art: 'fireTrail' }); },
          });
        },
      },
      q: {
        name: 'Cortina de Fumaça', desc: 'Invulnerável por 0,6 s e solta fumaça de 3 m que deixa inimigos Lentos em 40%', cd: 13,
        use(g, f) {
          f.s.invuln = 0.6;
          g.spawnZone(f, {
            x: f.x, y: f.y, r: 3, life: 3, tick: 0.2, art: 'smoke', color: '#9a9aa0',
            onTick(g, z, targets) { for (const o of targets) g.slow(o, 0.4, 0.3); },
          });
        },
      },
      e: {
        name: 'Giro de Fogo', desc: 'Projétil que prende o alvo num anel de fogo: Enraizado por 1,2 s', ex: 'Anel de 2 m que pega mais alvos',
        cd: 11, range: 7, projSpeed: 14,
        use(g, f, ex) {
          g.spawnProjectile(f, {
            speed: 14, range: 7, r: 0.3, damage: 10, element: EL, kind: 'ability', art: 'firespin',
            onHit(g, p, o) {
              const catchT = (t) => { g.damage(f, t, 10, { element: EL, kind: 'ability' }); g.cc(f, t, 'root', 1.2); };
              if (ex) g.circleHit(f.team, o.x, o.y, 2, catchT); else catchT(o);
              g.spawnZone(f, { x: o.x, y: o.y, r: ex ? 2 : 0.9, life: 1.2, art: 'fireRing', color: '#ff7a2a', follow: ex ? null : o });
            },
          });
        },
      },
      r: {
        name: 'Explosão de Fogo', desc: 'Projétil grande de 10 m que explode em 2,5 m e aplica Queimando forte (4 por s por 4 s)', cd: 0, range: 10, projSpeed: 12, ult: true,
        use(g, f) {
          g.spawnProjectile(f, {
            speed: 12, range: 10, r: 0.6, damage: 30, element: EL, kind: 'ult', art: 'fireblast',
            onHit() {},
            onEnd(g, p) {
              g.circleHit(f.team, p.x, p.y, 2.5, (o) => { g.damage(f, o, 30, { element: EL, kind: 'ult' }); g.burn(f, o, 4, 4); });
              if (g.orbInCircle(p.x, p.y, 2.5)) g.hitOrb(f, 15);
              g.spawnZone(f, { x: p.x, y: p.y, r: 2.5, life: 0.45, art: 'explosion', color: '#ff7a2a' });
              g.burst(p.x, p.y, '#ffb347', 40, 8, 0.6);
              g.shakeCam(0.55); g.hitStop(0.05);
            },
          });
        },
      },
    },
  });
})(window.PR);
