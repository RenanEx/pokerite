// Machop (Lutador): brigão de curta distância, pune quem chega perto.
(function (PR) {
  const U = PR.U;
  const EL = 'fighting';

  PR.Characters.register({
    id: 'machop',
    name: 'Machop',
    type: EL,
    types: ['fighting'],
    typeLabel: 'Lutador',
    role: 'Brigão corpo a corpo',
    hp: 190,
    speed: 4.35,
    art: 'machop',
    cry: { text: 'Ma-chop!', pitch: 1.4, rate: 1.1 },
    evos: [
      {
        name: 'Machoke', art: 'machoke', hp: 225, scale: 1.2, cry: { text: 'Ma-choke!', pitch: 1.0, rate: 1 },
        abilities: { m2: PR.Kit.melee({ name: 'Golpe Cruzado', el: 'fighting', dmg: 18, len: 2.6, half: 0.8, cd: 4.5, fx: 'crosschop', on: { stun: 0.4 } }) },
      },
      {
        name: 'Machamp', art: 'machamp', hp: 270, scale: 1.4, cry: { text: 'Ma-champ!', pitch: 0.6, rate: 0.9 },
        abilities: {
          m1: PR.Kit.melee({ name: 'Socos Quádruplos', el: 'fighting', dmg: 5.5, cd: 0.28, fx: 'punch' }),
          r: PR.Kit.slam({ name: 'Combate Corpo a Corpo', el: 'fighting', r: 2.8, pulses: 4, gap: 0.18, dmg: 13, fx: 'punches', follow: true, on: { knock: 0.6 } }),
        },
      },
    ],
    passive: {
      name: 'Garra',
      desc: 'Com qualquer efeito negativo (queimando, envenenado, paralisado, lento), causa +20% de dano',
      outMult: (f) => (f.s.burn || f.s.poison || f.s.paralyze > 0 || f.s.slows.length ? 1.2 : 1),
    },
    // Contra-ataque: acertado durante a postura, revida no atacante.
    onCounter(g, f, src) {
      if (f.extra.countered) return;
      f.extra.countered = true;
      if (U.dist(f, src) <= 5) {
        g.damage(f, src, 12, { element: EL, kind: 'ability', melee: true });
        g.cc(f, src, 'stun', 0.8);
      }
      g.text(f.x, f.y - 2.2, 'Contra-ataque!', '#ffb08a', 0.9, 0.9);
      g.burst(f.x, f.y - 0.5, '#ffb08a', 16, 5);
    },
    ai: { range: 1.8, aggression: 0.9 },
    abilities: {
      m1: {
        name: 'Golpe de Karatê', desc: 'Golpe corpo a corpo em cone de 1,9 m', cd: 0.55, range: 1.9,
        use(g, f) {
          g.spawnZone(f, { shape: 'cone', x: f.x, y: f.y, angle: f.aim, r: 1.9, half: 0.7, life: 0.15, art: 'slash', color: '#ffd2b8' });
          g.coneHit(f, 1.9, 0.7, (o) => g.damage(f, o, 12, { element: EL, kind: 'm1', melee: true }));
          if (g.orbInCone(f, 1.9, 0.7)) g.hitOrb(f, 10);
        },
      },
      m2: {
        name: 'Chute Baixo', desc: 'Chute em cone de 2,5 m que deixa Lento em 40%', ex: 'Derruba: atordoa por 0,6 s',
        cd: 5, cast: 0.25, range: 2.5, telegraph: { shape: 'cone', len: 2.5, half: 0.6 },
        use(g, f, ex) {
          g.spawnZone(f, { shape: 'cone', x: f.x, y: f.y, angle: f.aim, r: 2.5, half: 0.6, life: 0.2, art: 'slash', color: '#ff9a72' });
          g.coneHit(f, 2.5, 0.6, (o) => {
            g.damage(f, o, 16, { element: EL, kind: 'ability', melee: true });
            g.slow(o, 0.4, 1.5);
            if (ex) g.cc(f, o, 'stun', 0.6);
          });
          if (g.orbInCone(f, 2.5, 0.6)) g.hitOrb(f, 12);
        },
      },
      space: {
        name: 'Salto', desc: 'Salta 5 m e causa dano numa área de 1,6 m ao cair', cd: 8, movement: true, range: 5,
        use(g, f) {
          g.startDash(f, {
            dist: 5, dur: 0.32, jump: true,
            onEnd(g, f) {
              g.circleHit(f.team, f.x, f.y, 1.6, (o) => g.damage(f, o, 9, { element: EL, kind: 'ability', melee: true }));
              g.spawnZone(f, { x: f.x, y: f.y, r: 1.6, life: 0.35, art: 'shockwave', color: '#e0c090' });
              g.shakeCam(0.15);
            },
          });
        },
      },
      q: {
        name: 'Contra-ataque', desc: 'Postura de 0,8 s que bloqueia tudo. Se for acertado, revida: 12 de dano e atordoa por 0,8 s quem estiver a até 5 m', cd: 12,
        use(g, f) {
          f.s.block = 0.8;
          f.extra.counterUntil = g.clock + 0.8;
          f.extra.countered = false;
          f.channel = { slot: 'q', t: 0, acc: 0, duration: 0.8, interval: 10, moveMult: 0, cancelable: false, art: 'counter', onTick() {} };
        },
      },
      e: {
        name: 'Arremesso', desc: 'Agarra quem estiver a até 1,8 m na frente e joga 3 m para trás: 14 de dano e atordoa por 0,5 s', cd: 10, range: 1.8,
        use(g, f) {
          let done = false;
          g.coneHit(f, 1.8, 0.6, (o) => {
            if (done || o.protectedFromAll) return;
            done = true;
            const back = f.aim + Math.PI;
            o.x = f.x + Math.cos(back) * 2.2; o.y = f.y + Math.sin(back) * 2.2;
            g.collideWorld(o);
            g.damage(f, o, 14, { element: EL, kind: 'ability', melee: true });
            g.cc(f, o, 'stun', 0.5);
            g.knockback(f, o, back, 1, 0.15);
            g.shakeCam(0.25);
          });
          g.spawnZone(f, { shape: 'cone', x: f.x, y: f.y, angle: f.aim, r: 1.8, half: 0.6, life: 0.15, art: 'slash', color: '#fff' });
        },
      },
      r: {
        name: 'Soco Dinâmico', desc: 'Carrega 0,5 s e avança 4 m. O primeiro inimigo atingido leva 40 e fica atordoado por 1,2 s', cd: 0, cast: 0.5, castMove: 0.2, range: 4, ult: true,
        telegraph: { shape: 'line', len: 4.5, width: 1.2 },
        use(g, f) {
          g.startDash(f, {
            dist: 4, dur: 0.2,
            onPass(g, f, o) {
              g.damage(f, o, 40, { element: EL, kind: 'ult', melee: true });
              g.cc(f, o, 'stun', 1.2);
              g.knockback(f, o, f.dash ? f.dash.angle : f.aim, 1.5, 0.15);
              g.burst(o.x, o.y - 0.5, '#ffb08a', 30, 7);
              g.shakeCam(0.5); g.hitStop(0.07);
              if (f.dash) f.dash.t = f.dash.dur; // para no primeiro alvo
            },
          });
        },
      },
    },
  });
})(window.PR);
