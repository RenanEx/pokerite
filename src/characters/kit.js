// Moldes de golpes. Cada Pokémon novo monta seu kit com estes moldes, só trocando números,
// nomes e o efeito visual (fx). Assim 36 Pokémon (e suas evoluções) cabem em poucos arquivos
// e todos usam a mesma API do jogo (spawnProjectile, spawnZone, startDash, damage...).
//
// fx = nome do efeito visual/sonoro. Projéteis: fire, water, bubble, leaf, seed, spark, eball,
// ice, rock, boulder, mud, sludge, shadow, psy, dragon, fairy, star, wind, dark, steel, sting,
// silk, bone, aura, note, flash, fireblast, moon.
// Feixes/cones: water, fire, ice, solar, hyper, psy, dragon, electric, poison, dark, fairy, steel,
// wind, powder, sound, sand, petal, leaf, bubble.
// Áreas: quake, splash, explode, nova, sludge, ice, sand, sound, petal, dark, spark, fairy, thunder,
// meteor, rocks, blizzard, geyser, firepillar, moon, dracometeor, shadow, spikes, eruption,
// leafstorm, psystrike, web, toxic, fire, grassy, smoke, heal.
(function (PR) {
  const U = PR.U;
  const K = (PR.Kit = {});
  const TYPES = () => PR.Types;

  // ------------------------------------------------------------------ efeitos ao acertar
  // on: { burn:[dps,s], poison:[dps,s], slow:[%,s], root:s, stun:s, paralyze:s, sleep:s, soak:s,
  //       blind:s, freeze:s, knock:m, pull:m, drain:fração, seed:[dps,s], confuse:s }
  K.apply = function (g, f, o, on, ang) {
    if (!on || !o || o.dead) return;
    if (on.burn) g.burn(f, o, on.burn[0], on.burn[1]);
    if (on.poison) g.poison(f, o, on.poison[0], on.poison[1]);
    if (on.slow) g.slow(o, on.slow[0], on.slow[1]);
    if (on.root) g.cc(f, o, 'root', on.root);
    if (on.stun) g.cc(f, o, 'stun', on.stun);
    if (on.paralyze) g.cc(f, o, 'paralyze', on.paralyze);
    if (on.sleep) g.cc(f, o, 'sleep', on.sleep);
    if (on.soak) g.cc(f, o, 'soaked', on.soak);
    if (on.blind && !o.protectedFromAll) { o.s.blind = Math.max(o.s.blind, on.blind); g.text(o.x, o.y - 2.1, 'Cego', '#ccc', 0.7, 0.8); }
    if (on.confuse && !o.protectedFromAll) { o.s.blind = Math.max(o.s.blind, on.confuse); g.text(o.x, o.y - 2.1, 'Confuso', '#ff9ad8', 0.7, 0.8); }
    if (on.freeze && !o.protectedFromAll) {
      if (g.cc(f, o, 'stun', on.freeze) && o.s.stun > 0) { o.s.frozen = on.freeze; g.text(o.x, o.y - 2.5, 'Congelado', '#bff4ff', 0.8, 0.8); g.fx('freeze', { x: o.x, y: o.y, tgt: o, dur: on.freeze }); }
    }
    if (on.seed && !o.protectedFromAll) o.s.seed = { dps: on.seed[0], t: on.seed[1], src: f, acc: 0 };
    const a = ang != null ? ang : Math.atan2(o.y - f.y, o.x - f.x);
    if (on.knock) g.knockback(f, o, a, on.knock, 0.22);
    if (on.pull) g.knockback(f, o, a + Math.PI, on.pull, 0.2);
  };

  // dano + efeitos + roubo de vida
  K.hit = function (g, f, o, dmg, el, kind, on, ang, extra) {
    const d = g.damage(f, o, dmg, Object.assign({ element: el, kind }, extra || {}));
    if (d > 0) {
      K.apply(g, f, o, on, ang);
      if (on && on.drain) g.heal(f, f, d * on.drain);
      g.fx('impact', { x: o.x, y: o.y, el, big: kind === 'ult' || dmg >= 20 });
    }
    return d;
  };

  // golpes de chão (ground: true) não pegam quem voa ou flutua
  K.ok = function (p, t) {
    if (!p.ground || !t.def) return true;
    return !((t.def.passive && t.def.passive.levitate) || (t.def.types || []).includes('flying'));
  };

  // texto curto dos efeitos (para a descrição automática)
  function onText(on) {
    if (!on) return '';
    const t = [];
    if (on.burn) t.push('queima');
    if (on.poison) t.push('envenena');
    if (on.slow) t.push(`deixa Lento (${Math.round(on.slow[0] * 100)}%)`);
    if (on.root) t.push(`enraíza por ${on.root} s`);
    if (on.stun) t.push(`atordoa por ${on.stun} s`);
    if (on.freeze) t.push(`congela por ${on.freeze} s`);
    if (on.paralyze) t.push('paralisa');
    if (on.sleep) t.push(`faz dormir por ${on.sleep} s`);
    if (on.soak) t.push('encharca');
    if (on.blind) t.push('cega');
    if (on.confuse) t.push('confunde');
    if (on.knock) t.push(`empurra ${on.knock} m`);
    if (on.pull) t.push('puxa o alvo');
    if (on.drain) t.push(`cura ${Math.round(on.drain * 100)}% do dano`);
    if (on.seed) t.push('planta semente que rouba vida');
    return t.length ? ', ' + t.join(', ') : '';
  }
  K.onText = onText;
  const n1 = (v) => String(Math.round(v * 10) / 10).replace('.', ',');

  function mkEx(o) {
    if (!o.ex) return undefined;
    return typeof o.ex === 'string' ? o.ex : o.ex.text;
  }
  function exOpts(o, ex) { return ex && o.ex && typeof o.ex === 'object' ? Object.assign({}, o, o.ex, { on: Object.assign({}, o.on || {}, o.ex.on || {}) }) : o; }
  function color(o) { return TYPES().colors[o.el] || '#fff'; }

  // ------------------------------------------------------------------ projétil
  // { name, el, dmg, cd, range, speed, r, fx, on, pierce, n, spread, cast, explode:{r,dmg,on,fx}, ex }
  K.shot = function (o) {
    const ab = {
      name: o.name, cd: o.cd != null ? o.cd : 0.5, range: o.range || 7, projSpeed: o.speed || 16, cast: o.cast || 0,
      desc: o.desc || `${o.n > 1 ? o.n + ' projéteis' : 'Projétil'} de ${n1(o.range || 7)} m, ${o.dmg} de dano${o.pierce ? ', atravessa' : ''}${o.boomerang ? ', volta como bumerangue' : ''}${onText(o.on)}${o.explode ? `, explode em ${n1(o.explode.r)} m` : ''}`,
      ex: mkEx(o), fx: o.fx,
      telegraph: o.cast ? { shape: 'line', len: o.range || 7, width: (o.r || 0.3) * 2.4 } : undefined,
      use(g, f, ex) {
        const p = exOpts(o, ex);
        const n = p.n || 1, spread = p.spread || 0.18;
        for (let i = 0; i < n; i++) {
          const off = n > 1 ? (i - (n - 1) / 2) * spread : 0;
          g.spawnProjectile(f, {
            angle: f.aim + off, speed: p.speed || 16, range: p.range || 7, r: p.r || 0.24, damage: p.dmg, element: p.el,
            kind: ab.kind, art: p.fx || p.el, pierce: !!p.pierce || !!p.boomerang, countShot: i === 0, data: { fx: p.fx },
            onHit(g, pr, t) { if (!p.explode) K.hit(g, f, t, p.dmg, p.el, ab.kind, p.on, pr.angle); },
            onEnd: p.explode || p.boomerang ? (g, pr) => {
              const e = p.explode;
              if (e) {
                g.circleHit(f.team, pr.x, pr.y, e.r, (t) => K.hit(g, f, t, e.dmg || p.dmg, p.el, ab.kind, e.on || p.on));
                if (g.orbInCircle(pr.x, pr.y, e.r)) g.hitOrb(f, (e.dmg || p.dmg) * 0.5);
                g.fx(e.fx || 'explode', { x: pr.x, y: pr.y, r: e.r, el: p.el, color: color(p), big: ab.kind === 'ult' });
                if (ab.kind === 'ult') { g.shakeCam(0.5); g.hitStop(0.05); }
              }
              // bumerangue: volta para o dono (acerta de novo na volta)
              if (p.boomerang && !pr.data.back && !f.dead) {
                const d = Math.hypot(f.x - pr.x, f.y - pr.y);
                g.spawnProjectile(f, {
                  x: pr.x, y: pr.y, angle: Math.atan2(f.y - pr.y, f.x - pr.x), speed: p.speed || 16, range: d, r: p.r || 0.24, damage: p.dmg,
                  element: p.el, kind: ab.kind, art: p.fx || p.el, pierce: true, countShot: false, data: { fx: p.fx, back: true },
                  onHit(g, pr2, t) { K.hit(g, f, t, p.dmg, p.el, ab.kind, p.on, pr2.angle); },
                });
              }
            } : undefined,
          });
        }
        g.fx('cast', { f, el: p.el, fx: p.fx || p.el, slot: ab._slot });
      },
    };
    return ab;
  };

  // ------------------------------------------------------------------ feixe (linha)
  // canalizado: { dur, interval } ; instantâneo: sem dur (fica 0,35 s na tela)
  K.beam = function (o) {
    const len = o.len || 8, width = o.width || 0.9;
    const ab = {
      name: o.name, cd: o.cd != null ? o.cd : 7, range: len, cast: o.cast || 0, fx: o.fx,
      telegraph: o.cast ? { shape: 'line', len, width } : undefined,
      desc: o.desc || (o.dur
        ? `Feixe de ${n1(len)} m canalizado por ${n1(o.dur)} s, ${o.dmg} de dano a cada ${n1(o.interval || 0.2)} s${onText(o.on)}`
        : `Feixe de ${n1(len)} m, ${o.dmg} de dano${onText(o.on)}`),
      ex: mkEx(o),
      use(g, f, ex) {
        const p = exOpts(o, ex);
        const L = p.len || len, Wd = p.width || width;
        if (p.dur) {
          f.channel = {
            slot: ab._slot, t: 0, acc: 0, duration: p.dur, interval: p.interval || 0.2, moveMult: p.moveMult != null ? p.moveMult : 0.35,
            art: 'beam', fx: p.fx || p.el, len: L, width: Wd, el: p.el, cancelable: ab.kind !== 'ult', ticks: 0,
            onTick(g, f, ch) {
              ch.ticks++;
              g.lineHit(f, f.aim, L, Wd, (t) => K.hit(g, f, t, p.dmg, p.el, ab.kind, ch.ticks % 3 === 1 ? p.on : (p.on && p.on.slow ? { slow: p.on.slow } : null), f.aim, { noEnergy: ch.ticks > 1 }));
              if (g.orbInLine(f, f.aim, L, Wd)) g.hitOrb(f, p.dmg * 0.6);
            },
          };
          g.fx('channel', { f, el: p.el, fx: p.fx || p.el, kind: 'beam', dur: p.dur, slot: ab._slot });
        } else {
          g.lineHit(f, f.aim, L, Wd, (t) => K.hit(g, f, t, p.dmg, p.el, ab.kind, p.on, f.aim));
          if (g.orbInLine(f, f.aim, L, Wd)) g.hitOrb(f, p.dmg);
          g.spawnBeam({ art: 'fxbeam', fx: p.fx || p.el, el: p.el, owner: f, x: f.x, y: f.y, angle: f.aim, len: L, width: Wd, life: p.life || 0.45, color: color(p) });
          g.fx('beam', { f, el: p.el, fx: p.fx || p.el, x: f.x, y: f.y, angle: f.aim, len: L, width: Wd, life: p.life || 0.45, big: ab.kind === 'ult' });
          if (ab.kind === 'ult') { g.shakeCam(0.45); g.hitStop(0.04); }
        }
      },
    };
    return ab;
  };

  // ------------------------------------------------------------------ cone
  K.cone = function (o) {
    const len = o.len || 4, half = o.half || 0.5;
    const ab = {
      name: o.name, cd: o.cd != null ? o.cd : 6, range: len, cast: o.cast || 0, fx: o.fx,
      telegraph: o.cast ? { shape: 'cone', len, half } : undefined,
      desc: o.desc || (o.dur
        ? `Cone de ${n1(len)} m canalizado por ${n1(o.dur)} s, ${o.dmg} de dano por pulso${onText(o.on)}`
        : `Cone de ${n1(len)} m, ${o.dmg} de dano${onText(o.on)}`),
      ex: mkEx(o),
      use(g, f, ex) {
        const p = exOpts(o, ex);
        const L = p.len || len, H = p.half || half;
        if (p.dur) {
          f.channel = {
            slot: ab._slot, t: 0, acc: 0, duration: p.dur, interval: p.interval || 0.2, moveMult: p.moveMult != null ? p.moveMult : 0.5,
            art: 'cone', fx: p.fx || p.el, len: L, half: H, el: p.el, cancelable: ab.kind !== 'ult', ticks: 0,
            onTick(g, f, ch) {
              ch.ticks++;
              g.coneHit(f, L, H, (t) => K.hit(g, f, t, p.dmg, p.el, ab.kind, ch.ticks % 3 === 1 ? p.on : null, f.aim, { noEnergy: ch.ticks > 1 }));
              if (g.orbInCone(f, L, H)) g.hitOrb(f, p.dmg * 0.6);
            },
          };
          g.fx('channel', { f, el: p.el, fx: p.fx || p.el, kind: 'cone', dur: p.dur, slot: ab._slot });
        } else {
          g.coneHit(f, L, H, (t) => K.hit(g, f, t, p.dmg, p.el, ab.kind, p.on, f.aim));
          if (g.orbInCone(f, L, H)) g.hitOrb(f, p.dmg);
          g.spawnZone(f, { shape: 'cone', x: f.x, y: f.y, angle: f.aim, r: L, half: H, life: 0.3, art: 'fxcone', fx: p.fx || p.el, color: color(p) });
          g.fx('cone', { f, el: p.el, fx: p.fx || p.el, x: f.x, y: f.y, angle: f.aim, len: L, half: H });
          if (ab.kind === 'ult') g.shakeCam(0.4);
        }
      },
    };
    return ab;
  };

  // ------------------------------------------------------------------ golpe corpo a corpo
  K.melee = function (o) {
    const len = o.len || 1.9, half = o.half || 0.75;
    const ab = {
      name: o.name, cd: o.cd != null ? o.cd : 0.5, range: len + 0.3, projSpeed: 40, fx: o.fx,
      desc: o.desc || `Golpe corpo a corpo de ${n1(len)} m, ${o.dmg} de dano${onText(o.on)}`,
      ex: mkEx(o),
      use(g, f, ex) {
        const p = exOpts(o, ex);
        if (p.lunge && !f.rooted) g.startDash(f, { dist: p.lunge, dur: 0.08 });
        g.coneHit(f, len, half, (t) => K.hit(g, f, t, p.dmg, p.el, ab.kind, p.on, f.aim, { melee: true }));
        if (g.orbInCone(f, len, half)) g.hitOrb(f, Math.max(4, p.dmg));
        g.fx('melee', { f, el: p.el, fx: p.fx || 'slash', x: f.x + Math.cos(f.aim) * 1.1, y: f.y + Math.sin(f.aim) * 1.1, angle: f.aim, len, flip: (f.extra.swing = !f.extra.swing) });
        if (ab.kind === 'm1') f.stats.shots += 1;
      },
    };
    return ab;
  };

  // ------------------------------------------------------------------ investida
  // { dist, dur, dmg, on, fx, jump, spin, land:{ r, dmg, on, fx }, invuln }
  K.dash = function (o) {
    const ab = {
      name: o.name, cd: o.cd != null ? o.cd : 8, movement: true, range: o.dist || 5, fx: o.fx,
      desc: o.desc || `${o.jump ? 'Salto' : 'Investida'} de ${n1(o.dist || 5)} m${o.dmg ? `, ${o.dmg} de dano em quem atravessar` : ''}${onText(o.on)}${o.land ? `; ao cair causa ${o.land.dmg} em ${n1(o.land.r)} m` : ''}${o.invuln ? ', invulnerável durante' : ''}`,
      ex: mkEx(o),
      use(g, f, ex) {
        const p = exOpts(o, ex);
        const col = color(p);
        if (p.invuln) f.s.invuln = Math.max(f.s.invuln, (p.dur || 0.22) + 0.05);
        g.fx('dash', { f, el: p.el, fx: p.fx || p.el, jump: !!p.jump });
        g.startDash(f, {
          dist: p.dist || 5, dur: p.dur || 0.22, jump: !!p.jump, spin: !!p.spin, fx: p.fx || p.el,
          onPass: p.dmg && !p.jump ? (g, f, t) => K.hit(g, f, t, p.dmg, p.el, ab.kind, p.on, f.dash ? f.dash.angle : f.aim, { melee: true }) : undefined,
          trail(g, f) {
            for (let i = 0; i < 2; i++) g.particle({ x: f.x + U.rand(-0.3, 0.3), y: f.y + U.rand(-0.3, 0.3), h: U.rand(0, 0.8), color: U.pick([col, '#ffffff']), life: 0.35, size: U.rand(0.1, 0.2) });
          },
          onEnd(g, f) {
            const l = p.land;
            if (!l) return;
            g.circleHit(f.team, f.x, f.y, l.r, (t) => K.hit(g, f, t, l.dmg, p.el, ab.kind, l.on || p.on));
            if (g.orbInCircle(f.x, f.y, l.r)) g.hitOrb(f, l.dmg);
            g.fx(l.fx || 'quake', { x: f.x, y: f.y, r: l.r, el: p.el, color: col });
            g.shakeCam(ab.kind === 'ult' ? 0.6 : 0.3);
          },
        });
      },
    };
    return ab;
  };

  // ------------------------------------------------------------------ teleporte
  K.blink = function (o) {
    const ab = {
      name: o.name, cd: o.cd != null ? o.cd : 9, movement: true, range: o.dist || 6, aimType: 'point', aoe: o.r || 0.8, fx: o.fx,
      desc: o.desc || `Teletransporta até ${n1(o.dist || 6)} m${o.dmg ? `; ao chegar causa ${o.dmg} em ${n1(o.r || 2)} m` : ''}${onText(o.on)}`,
      ex: mkEx(o),
      use(g, f, ex) {
        const p = exOpts(o, ex);
        const to = g.aimPoint(f, p.dist || 6);
        g.fx(p.fx || 'teleport', { x: f.x, y: f.y, el: p.el, out: true });
        f.x = to.x; f.y = to.y;
        g.collideWorld(f);
        f.s.invuln = Math.max(f.s.invuln, 0.15);
        g.fx(p.fx || 'teleport', { x: f.x, y: f.y, el: p.el, f });
        if (p.dmg) {
          const r = p.r || 2;
          g.circleHit(f.team, f.x, f.y, r, (t) => K.hit(g, f, t, p.dmg, p.el, ab.kind, p.on));
          g.fx(p.burst || 'nova', { x: f.x, y: f.y, r, el: p.el, color: color(p) });
        }
      },
    };
    return ab;
  };

  // ------------------------------------------------------------------ explosão em volta de si
  // { r, dmg, on, fx, cast, pulses, gap, selfInvuln, heal }
  K.slam = function (o) {
    const ab = {
      name: o.name, cd: o.cd != null ? o.cd : 9, range: o.r || 3, cast: o.cast || 0, fx: o.fx,
      telegraph: o.cast ? { shape: 'circle', self: true, r: o.r || 3 } : undefined,
      desc: o.desc || (o.ground ? 'Não pega quem voa. ' : '') + `${o.pulses > 1 ? o.pulses + ' ondas' : 'Onda'} de ${n1(o.r || 3)} m em volta de si, ${o.dmg} de dano${o.pulses > 1 ? ' cada' : ''}${onText(o.on)}${o.heal ? `, cura ${o.heal}` : ''}`,
      ex: mkEx(o),
      use(g, f, ex) {
        const p = exOpts(o, ex);
        const r = p.r || 3, pulses = p.pulses || 1, gap = p.gap || 0.35;
        if (p.selfInvuln) f.s.invuln = Math.max(f.s.invuln, p.selfInvuln);
        if (p.heal) g.heal(f, f, p.heal);
        for (let i = 0; i < pulses; i++) {
          g.spawnZone(f, {
            x: f.x, y: f.y, r: r * (pulses > 1 ? 0.7 + 0.3 * (i / (pulses - 1)) : 1), delay: i * gap, life: 0.3, art: 'fxring', fx: p.fx, color: color(p), follow: p.follow ? f : null,
            onTrigger(g, z) {
              g.circleHit(f.team, z.x, z.y, z.r, (t) => K.ok(p, t) && K.hit(g, f, t, p.dmg, p.el, ab.kind, p.on, Math.atan2(t.y - z.y, t.x - z.x)));
              if (g.orbInCircle(z.x, z.y, z.r)) g.hitOrb(f, p.dmg);
              g.fx(p.fx || 'nova', { x: z.x, y: z.y, r: z.r, el: p.el, color: color(p), big: ab.kind === 'ult', i });
              g.shakeCam(ab.kind === 'ult' ? 0.55 : p.fx === 'quake' ? 0.4 : 0.2);
            },
          });
        }
      },
    };
    return ab;
  };

  // ------------------------------------------------------------------ golpe num ponto (cai do céu, sobe do chão)
  // { range, r, dmg, delay, on, fx, pulses, gap, cast }
  K.strike = function (o) {
    const ab = {
      name: o.name, cd: o.cd != null ? o.cd : 9, range: o.range || 9, aimType: 'point', aoe: o.r || 2.5, cast: o.cast || 0, fx: o.fx,
      telegraph: o.cast ? { shape: 'circle', r: o.r || 2.5, range: o.range || 9 } : undefined,
      desc: o.desc || `Marca uma área de ${n1(o.r || 2.5)} m a até ${n1(o.range || 9)} m; depois de ${n1(o.delay != null ? o.delay : 0.7)} s causa ${o.dmg}${o.pulses > 1 ? ` (${o.pulses} vezes)` : ''}${onText(o.on)}`,
      ex: mkEx(o),
      use(g, f, ex) {
        const p = exOpts(o, ex);
        const at = g.aimPoint(f, p.range || 9);
        const r = p.r || 2.5, delay = p.delay != null ? p.delay : 0.7, pulses = p.pulses || 1, gap = p.gap || 0.3;
        g.fx(p.fx || 'strike', { x: at.x, y: at.y, r, el: p.el, color: color(p), warn: delay, f, pulses, gap, big: ab.kind === 'ult' });
        for (let i = 0; i < pulses; i++) {
          const jx = pulses > 1 && i > 0 ? U.rand(-r * 0.35, r * 0.35) : 0, jy = pulses > 1 && i > 0 ? U.rand(-r * 0.35, r * 0.35) : 0;
          g.spawnZone(f, {
            x: at.x + jx, y: at.y + jy, r: pulses > 1 ? r * 0.75 : r, delay: delay + i * gap, life: 0.3, art: 'fxmark', fx: p.fx, color: color(p), danger: true,
            onTrigger(g, z) {
              g.circleHit(f.team, z.x, z.y, z.r, (t) => K.ok(p, t) && K.hit(g, f, t, p.dmg, p.el, ab.kind, p.on, Math.atan2(t.y - z.y, t.x - z.x)));
              if (g.orbInCircle(z.x, z.y, z.r)) g.hitOrb(f, p.dmg * 0.6);
              g.fx((p.fx || 'strike') + 'Hit', { x: z.x, y: z.y, r: z.r, el: p.el, color: color(p), big: ab.kind === 'ult', i });
              g.shakeCam(ab.kind === 'ult' ? 0.55 : 0.25);
              if (ab.kind === 'ult' && i === 0) g.hitStop(0.05);
            },
          });
        }
      },
    };
    return ab;
  };

  // ------------------------------------------------------------------ campo que fica no chão
  // { range (0 = em si), r, life, dps, tick, on, fx, heal (aliados), follow }
  K.field = function (o) {
    const self = !o.range;
    const ab = {
      name: o.name, cd: o.cd != null ? o.cd : 12, range: o.range || o.r || 3, aimType: self ? undefined : 'point', aoe: o.r || 2.5, fx: o.fx,
      desc: o.desc || `${self ? 'Cria em volta de si' : `Cria a até ${n1(o.range)} m`} uma área de ${n1(o.r || 2.5)} m por ${n1(o.life || 4)} s${o.dps ? `, ${o.dps} de dano por s` : ''}${onText(o.on)}${o.heal ? `, cura aliados em ${o.heal} por s` : ''}`,
      ex: mkEx(o),
      use(g, f, ex) {
        const p = exOpts(o, ex);
        const at = self ? { x: f.x, y: f.y } : g.aimPoint(f, p.range);
        const tick = p.tick || 0.5;
        g.spawnZone(f, {
          x: at.x, y: at.y, r: p.r || 2.5, life: p.life || 4, tick, art: 'fxfield', fx: p.fx, color: color(p), alliesToo: !!p.heal, follow: p.follow ? f : null,
          onTick(g, z, targets) {
            for (const t of targets) {
              if (!K.ok(p, t)) continue;
              if (t.team === f.team) { if (p.heal) g.heal(f, t, p.heal * tick, { silent: true }); continue; }
              if (p.dps) g.damage(f, t, p.dps * tick, { element: p.el, kind: 'dot' });
              K.apply(g, f, t, p.on);
            }
          },
        });
        g.fx('field', { x: at.x, y: at.y, r: p.r || 2.5, life: p.life || 4, el: p.el, fx: p.fx, f });
      },
    };
    return ab;
  };

  // ------------------------------------------------------------------ defensivas e reforços
  // kind: invuln | block | reflect | shield | heal | counter | haste | power | guard | decoy | cleanse
  K.guard = function (o) {
    const d = o.dur || 1;
    const kinds = {
      invuln: `Fica invulnerável por ${n1(d)} s`,
      block: `Protege-se de todo dano por ${n1(d)} s`,
      reflect: `Reflete projéteis por ${n1(d)} s`,
      shield: `Ganha escudo de ${o.amt} por ${n1(d)} s`,
      heal: `Cura ${o.amt} de vida`,
      counter: `Fica em guarda por ${n1(d)} s; quem acertar leva ${o.dmg || 10} e é atordoado`,
      haste: `Fica ${Math.round(((o.mult || 1.4) - 1) * 100)}% mais rápido por ${n1(d)} s`,
      power: `Causa +${Math.round(((o.mult || 1.3) - 1) * 100)}% de dano por ${n1(d)} s`,
      guard: `Recebe ${Math.round((1 - (o.mult || 0.6)) * 100)}% menos dano por ${n1(d)} s`,
      decoy: `Fica invulnerável por ${n1(d)} s e deixa um clone`,
      cleanse: `Remove efeitos ruins e cura ${o.amt || 10}`,
    };
    const ab = {
      name: o.name, cd: o.cd != null ? o.cd : 12, fx: o.fx, range: 3,
      desc: o.desc || [kinds[o.kind]].concat(o.also ? o.also.map((k) => kinds[k.kind || k].toLowerCase()) : []).join(' e ') + (o.extraDesc || ''),
      ex: mkEx(o),
      use(g, f, ex) {
        const p = exOpts(o, ex);
        const list = [p].concat((p.also || []).map((k) => Object.assign({ dur: p.dur, amt: p.amt, mult: p.mult }, typeof k === 'string' ? { kind: k } : k)));
        for (const q of list) K._guard(g, f, q);
        g.fx(p.fx || 'guard', { f, x: f.x, y: f.y, el: p.el, kind: p.kind, dur: p.dur || 1 });
        if (p.dmgAround) {
          const r = p.dmgAround.r || 2.5;
          g.circleHit(f.team, f.x, f.y, r, (t) => K.hit(g, f, t, p.dmgAround.dmg, p.el, ab.kind, p.dmgAround.on));
          g.fx(p.dmgAround.fx || 'nova', { x: f.x, y: f.y, r, el: p.el, color: color(p) });
        }
      },
    };
    return ab;
  };
  K._guard = function (g, f, q) {
    const d = q.dur || 1;
    switch (q.kind) {
      case 'invuln': f.s.invuln = Math.max(f.s.invuln, d); break;
      case 'block': f.s.block = Math.max(f.s.block, d); break;
      case 'reflect': f.s.reflect = Math.max(f.s.reflect, d); break;
      case 'shield': g.shield(f, q.amt || 20, d); break;
      case 'heal': g.heal(f, f, q.amt || 20); break;
      case 'counter':
        f.s.block = Math.max(f.s.block, d);
        f.extra.counterUntil = g.clock + d;
        f.extra.counterFn = (g, self, src) => {
          if (self.extra.counterUntil <= g.clock) return;
          self.extra.counterUntil = 0;
          self.s.block = 0;
          K.hit(g, self, src, q.dmg || 10, q.el, 'ability', { stun: q.stunDur || 0.8 });
          g.fx('counter', { x: self.x, y: self.y, f: self, el: q.el });
        };
        f.channel = { slot: q.slot || 'q', t: 0, acc: 0, duration: d, interval: 10, moveMult: 0, art: 'counter', onTick() {} };
        break;
      case 'haste': f.extra.hasteUntil = g.clock + d; f.extra.hasteMult = q.mult || 1.4; break;
      case 'power': f.extra.powerUntil = g.clock + d; f.extra.powerMult = q.mult || 1.3; break;
      case 'guard': f.extra.guardUntil = g.clock + d; f.extra.guardMult = q.mult || 0.6; break;
      case 'decoy': f.s.invuln = Math.max(f.s.invuln, d); g.spawnDecoy(f, f.aim, 2.2); break;
      case 'cleanse': {
        const s = f.s;
        s.stun = s.root = s.sleep = s.paralyze = s.soaked = s.blind = s.frozen = 0;
        s.slows = []; s.burn = null; s.poison = null; s.seed = null;
        g.heal(f, f, q.amt || 10);
        break;
      }
      default: break;
    }
  };

  // ------------------------------------------------------------------ passivas comuns
  K.passive = {
    lowHp: (name, el) => PR.Characters.lowHpBoost(name, el, TYPES().labels[el]),
    contact: (name, status, chance, label) => ({
      name, desc: `Quem acerta com golpe corpo a corpo tem ${Math.round(chance * 100)}% de chance de ${label}`,
      onHurt(g, self, src, o) { if (o.melee && src.isFighter && src !== self && Math.random() < chance) K.apply(g, self, src, status); },
    }),
    resist: (name, els, mult, label) => ({
      name, desc: `Recebe ${Math.round((1 - mult) * 100)}% menos dano de ${label}`,
      inMult: (g, self, o) => (els.includes(o.element) ? mult : 1),
    }),
    levitate: (name) => ({ name: name || 'Levitação', desc: 'Flutua: não sofre efeitos de áreas no chão como fogo e terremoto', levitate: true }),
    sturdy: (name) => ({ name: name || 'Robustez', desc: 'Uma vez por round, sobrevive com 1 de vida a um golpe fatal', sturdy: true }),
    thick: (name) => ({ name: name || 'Gordura Grossa', desc: 'Recebe 20% menos dano de Fogo e Gelo', inMult: (g, s, o) => (o.element === 'fire' || o.element === 'ice' ? 0.8 : 1) }),
    tough: (name, mult) => ({ name, desc: `Recebe ${Math.round((1 - mult) * 100)}% menos dano de golpes corpo a corpo`, inMult: (g, s, o) => (o.melee ? mult : 1) }),
    regen: (name, perSec) => ({ name, desc: `Recupera ${perSec} de vida por segundo se ficar 3 s sem levar dano`, regen: perSec }),
  };
})(window.PR);
