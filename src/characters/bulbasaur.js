// Bulbasaur (Planta / Venenoso): suporte, cura e controle.
(function (PR) {
  const U = PR.U;
  const C = PR.Config;
  const EL = 'grass';

  // Lança a vinha e devolve o que ela tocou primeiro: inimigo, aliado, parede ou nada.
  function castVine(g, f, len) {
    const ang = f.aim, step = 0.1;
    for (let d = f.r; d <= len; d += step) {
      const x = f.x + Math.cos(ang) * d, y = f.y + Math.sin(ang) * d;
      for (const o of g.fighters) if (o !== f && o.alive && Math.hypot(o.x - x, o.y - y) < o.r + 0.15) return { kind: o.team === f.team ? 'ally' : 'enemy', target: o, x, y, d };
      for (const dc of g.decoys) if (dc.team !== f.team && Math.hypot(dc.x - x, dc.y - y) < dc.r + 0.15) return { kind: 'decoy', target: dc, x, y, d };
      for (const p of C.PILLARS) if (Math.hypot(p.x - x, p.y - y) < p.r) return { kind: 'wall', x, y, d };
      if (Math.hypot(x, y) > C.ARENA_R - 0.05) return { kind: 'wall', x, y, d };
    }
    return { kind: 'none', x: f.x + Math.cos(ang) * len, y: f.y + Math.sin(ang) * len, d: len };
  }

  PR.Characters.register({
    id: 'bulbasaur',
    name: 'Bulbasaur',
    type: EL,
    typeLabel: 'Planta / Venenoso',
    role: 'Suporte, cura e controle',
    hp: 165,
    speed: 3.8,
    art: 'bulbasaur',
    cry: { text: 'Bulba-saur!', pitch: 1.5, rate: 1.05 },
    types: ['grass', 'poison'],
    evos: [
      {
        name: 'Ivysaur', art: 'ivysaur', hp: 200, scale: 1.2, cry: { text: 'Ivy-saur!', pitch: 1.1, rate: 1 },
        abilities: { m2: PR.Kit.shot({ name: 'Bomba de Lodo', el: 'poison', dmg: 12, range: 8, speed: 13, r: 0.4, cd: 6, fx: 'sludgebomb', explode: { r: 1.8, dmg: 12, on: { poison: [4, 3] }, fx: 'sludge' } }) },
      },
      {
        name: 'Venusaur', art: 'venusaur', hp: 255, speed: 3.8, scale: 1.45, cry: { text: 'Venu-saur!', pitch: 0.55, rate: 0.85 },
        abilities: {
          m1: PR.Kit.shot({ name: 'Folha Mágica', el: 'grass', dmg: 5, n: 2, spread: 0.1, range: 7, speed: 17, fx: 'leaf' }),
          r: PR.Kit.slam({ name: 'Planta Frenética', el: 'grass', r: 4.8, pulses: 2, gap: 0.35, dmg: 22, cast: 0.4, fx: 'roots', on: { root: 1.2 } }),
        },
      },
    ],
    passive: PR.Characters.lowHpBoost('Supercrescimento', EL, 'Planta'),
    ai: { range: 5.2, aggression: 0.5 },
    abilities: {
      m1: {
        name: 'Folha Navalha', desc: '2 folhas em leque estreito, alcance 6 m', cd: 0.6, range: 6, projSpeed: 15,
        use(g, f) {
          for (const off of [-0.07, 0.07]) {
            g.spawnProjectile(f, { angle: f.aim + off, speed: 15, range: 6, r: 0.2, damage: 4, element: EL, kind: 'm1', art: 'leaf', countShot: off < 0 });
          }
        },
      },
      m2: {
        name: 'Semente Sanguessuga', desc: 'Projétil de 8 m que planta uma semente por 4 s: drena 3 por s e cura Bulbasaur ou o aliado mais perto', cd: 7, range: 8, projSpeed: 14,
        use(g, f) {
          g.spawnProjectile(f, {
            speed: 14, range: 8, r: 0.28, damage: 12, element: EL, kind: 'ability', art: 'seed',
            onHit(g, p, o) {
              g.damage(f, o, 12, { element: EL, kind: 'ability' });
              if (!o.protectedFromAll && o.alive) o.s.seed = { t: 4, dps: o.def.type === 'water' ? 4 : 3, src: f, acc: 0 };
            },
          });
        },
      },
      space: {
        name: 'Chicote de Vinha', desc: 'Vinha de 6 m. Em parede ou aliado, puxa Bulbasaur até lá. Em inimigo, causa dano e Lento 30%', cd: 10, movement: true, range: 6,
        use(g, f) {
          const hit = castVine(g, f, 6);
          g.spawnBeam({ art: 'vine', x: f.x, y: f.y, bx: hit.x, by: hit.y, life: 0.3, owner: f });
          if (hit.kind === 'enemy') {
            g.damage(f, hit.target, 8, { element: EL, kind: 'ability' });
            g.slow(hit.target, 0.3, 2);
          } else if (hit.kind === 'decoy') {
            g.popDecoy(hit.target);
          } else if (hit.kind === 'wall' || hit.kind === 'ally') {
            const dist = Math.max(0, hit.d - f.r - 0.2);
            if (dist > 0.3) g.startDash(f, { dist, dur: Math.max(0.12, dist / 22) });
          } else {
            f.cd.space = 2; // errou: volta mais rápido
          }
        },
      },
      q: {
        name: 'Síntese', desc: 'Escudo de 20 em si por 2 s e cura 10 em aliados num raio de 3 m', ex: 'O escudo vai também para o aliado', cd: 14,
        use(g, f, ex) {
          g.shield(f, 20, 2);
          for (const a of g.alliesOf(f, false)) if (U.dist(a, f) <= 3) { g.heal(f, a, 10); if (ex) g.shield(a, 20, 2); }
          g.spawnZone(f, { x: f.x, y: f.y, r: 3, life: 0.5, art: 'synthesis', color: '#a8ff8a', follow: f });
        },
      },
      e: {
        name: 'Pó do Sono', desc: 'Nuvem de 2,5 m a até 7 m que, depois de 0,6 s, adormece quem estiver dentro por 1,5 s', cd: 13, range: 7, aimType: 'point', aoe: 2.5,
        use(g, f) {
          const p = g.aimPoint(f, 7);
          g.spawnZone(f, {
            x: p.x, y: p.y, r: 2.5, delay: 0.6, life: 0.6, art: 'sleepPowder', color: '#d9b3ff', danger: true,
            onTrigger(g, z) { g.circleHit(f.team, z.x, z.y, z.r, (o) => g.cc(f, o, 'sleep', 1.5)); },
          });
        },
      },
      r: {
        name: 'Raio Solar', desc: 'Carrega 1 s e dispara um feixe de 12 m: 45 de dano e Envenenado. Aliados atravessados curam 20',
        cd: 0, cast: 1.0, castMove: 0.3, range: 12, ult: true, telegraph: { shape: 'line', len: 12, width: 1.4 },
        use(g, f) {
          const ang = f.aim;
          g.lineHit(f, ang, 12, 1.4, (o) => { g.damage(f, o, 45, { element: EL, kind: 'ult' }); g.poison(f, o, 3, 4); });
          for (const a of g.alliesOf(f, false)) if (U.segCircle(f.x, f.y, f.x + Math.cos(ang) * 12, f.y + Math.sin(ang) * 12, a.x, a.y, 0.7 + a.r)) g.heal(f, a, 20);
          if (g.orbInLine(f, ang, 12, 1.4)) g.hitOrb(f, 20);
          g.spawnBeam({ art: 'solar', x: f.x, y: f.y, angle: ang, len: 12, width: 1.4, life: 0.45, owner: f });
          g.shakeCam(0.5); g.hitStop(0.05);
        },
      },
    },
  });
})(window.PR);
