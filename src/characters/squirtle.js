// Squirtle (Água): tanque, controle e proteção de aliado.
(function (PR) {
  const U = PR.U;
  const EL = 'water';

  PR.Characters.register({
    id: 'squirtle',
    name: 'Squirtle',
    type: EL,
    typeLabel: 'Água',
    role: 'Tanque, controle e proteção de aliado',
    hp: 180,
    speed: 3.6,
    art: 'squirtle',
    cry: { text: 'Squirtle squirtle!', pitch: 1.7, rate: 1.15 },
    types: ['water'],
    evos: [
      {
        name: 'Wartortle', art: 'wartortle', hp: 220, scale: 1.2, cry: { text: 'War-tortle!', pitch: 1.1, rate: 1 },
        abilities: { e: PR.Kit.field({ name: 'Redemoinho', el: 'water', range: 7, r: 2.4, life: 3, dps: 5, cd: 11, fx: 'whirlpool', on: { slow: [0.45, 0.6], soak: 1 } }) },
      },
      {
        name: 'Blastoise', art: 'blastoise', hp: 270, speed: 3.9, scale: 1.45, cry: { text: 'Blas-toise!', pitch: 0.55, rate: 0.85 },
        abilities: {
          m2: PR.Kit.shot({ name: 'Canhões d’Água', el: 'water', dmg: 10, n: 2, spread: 0.1, range: 8, speed: 17, r: 0.32, cd: 4.5, fx: 'water', on: { soak: 2 } }),
          r: PR.Kit.beam({ name: 'Hidro Canhão', el: 'water', len: 11, width: 2, dmg: 9, dur: 1.8, interval: 0.15, moveMult: 0.15, fx: 'hydrocannon', on: { knock: 0.7, soak: 2 } }),
        },
      },
    ],
    passive: PR.Characters.lowHpBoost('Torrente', EL, 'Água'),
    ai: { range: 4.2, aggression: 0.55 },
    abilities: {
      m1: {
        name: 'Revólver d’Água', desc: 'Jato curto de 5 m. O 3º acerto seguido aplica Encharcado', cd: 0.45, range: 5, projSpeed: 16,
        use(g, f) {
          g.spawnProjectile(f, {
            speed: 16, range: 5, r: 0.22, damage: 7, element: EL, kind: 'm1', art: 'water',
            onHit(g, p, o) {
              g.damage(f, o, 7, { element: EL, kind: 'm1' });
              f.extra.streak = (f.extra.streakTarget === o ? f.extra.streak || 0 : 0) + 1;
              f.extra.streakTarget = o;
              if (f.extra.streak >= 3) { f.extra.streak = 0; g.cc(f, o, 'soaked', 3); }
            },
            onEnd(g, p) { if (!p.hitTarget) f.extra.streak = 0; },
          });
        },
      },
      m2: {
        name: 'Raio de Bolhas', desc: '3 bolhas em leque, 7 m. Cada uma deixa Lento em 15% (acumula)', cd: 6, range: 7, projSpeed: 11,
        use(g, f) {
          for (const off of [-0.2, 0, 0.2]) {
            g.spawnProjectile(f, {
              angle: f.aim + off, speed: 11, range: 7, r: 0.28, damage: 6, element: EL, kind: 'ability', art: 'bubble', countShot: off === 0,
              onHit(g, p, o) { g.damage(f, o, 6, { element: EL, kind: 'ability' }); g.slow(o, 0.15, 2, true); },
            });
          }
        },
      },
      space: {
        name: 'Giro Rápido', desc: 'Dash girando de 4 m que empurra inimigos 2 m para o lado', ex: 'Ganha 15 de escudo (no 2v2, vai para o aliado)', cd: 9, movement: true, range: 4,
        use(g, f, ex) {
          if (ex) g.shield(f, 15, 3);
          g.startDash(f, {
            dist: 4, dur: 0.3, spin: true,
            onPass(g, f, o) {
              g.damage(f, o, 8, { element: EL, kind: 'ability', melee: true });
              const side = Math.sign((o.x - f.x) * Math.sin(f.dash.angle) * -1 + (o.y - f.y) * Math.cos(f.dash.angle)) || 1;
              g.knockback(f, o, f.dash.angle + side * Math.PI / 2, 2, 0.2);
            },
            trail(g, f) { g.particle({ x: f.x, y: f.y, vx: U.rand(-2, 2), vy: U.rand(-2, 2), color: '#9fdcff', life: 0.3, size: 0.12 }); },
          });
        },
      },
      q: {
        name: 'Recolher', desc: 'Entra no casco por 1,2 s: bloqueia todo dano e reflete projéteis', cd: 12,
        use(g, f) {
          f.s.block = 1.2; f.s.reflect = 1.2;
          f.channel = { slot: 'q', t: 0, acc: 0, duration: 1.2, interval: 10, moveMult: 0, cancelable: false, art: 'shell', onTick() {} };
        },
      },
      e: {
        name: 'Pulso d’Água', desc: 'Projétil de 8 m que atordoa por 0,8 s', ex: 'Atordoa 1,1 s e aplica Encharcado', cd: 11, range: 8, projSpeed: 15,
        use(g, f, ex) {
          g.spawnProjectile(f, {
            speed: 15, range: 8, r: 0.35, damage: 12, element: EL, kind: 'ability', art: 'pulse',
            onHit(g, p, o) {
              g.damage(f, o, 12, { element: EL, kind: 'ability' });
              g.cc(f, o, 'stun', ex ? 1.1 : 0.8);
              if (ex) g.cc(f, o, 'soaked', 3);
            },
          });
        },
      },
      r: {
        name: 'Hidro Bomba', desc: 'Feixe largo de 9 m canalizado por 1,5 s que empurra todos para trás sem parar', cd: 0, range: 9, ult: true,
        use(g, f) {
          f.channel = {
            slot: 'r', t: 0, acc: 0, duration: 1.5, interval: 0.1, moveMult: 0.25, art: 'hydro', len: 9, width: 1.6, cancelable: false,
            onTick(g, f, ch) {
              const ang = f.aim;
              g.lineHit(f, ang, 9, 1.6, (o) => {
                g.damage(f, o, 35 / 15, { element: EL, kind: 'ult', silent: Math.random() < 0.6, noEnergy: ch.t > 0.15 });
                if (!o.protectedFromAll) {
                  if (o.casting) g.cancelCast(o, true);
                  if (o.channel) o.channel = null;
                  o.x += Math.cos(ang) * 0.38; o.y += Math.sin(ang) * 0.38;
                  g.collideWorld(o);
                }
              });
              if (g.orbInLine(f, ang, 9, 1.6)) g.hitOrb(f, 1.5);
              g.shakeCam(0.12);
            },
          };
        },
      },
    },
  });
})(window.PR);
