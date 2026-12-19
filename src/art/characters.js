// Arte dos Pokémon, desenhada com formas simples no canvas (sem imagens externas).
// Tudo o que é visual de personagem fica aqui; trocar a arte não mexe na lógica.
// Convenção: origem nos pés, 40 unidades = 1 metro, olhando para a direita.
(function (PR) {
  const Art = (PR.Art = PR.Art || {});
  const sprites = (Art.sprites = {});

  // Cores e sombreamento: cada forma é pintada com um gradiente (luz vindo de cima
  // à esquerda), o que dá volume aos personagens sem precisar de imagens.
  function hexToRgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(hex, k) {
    // k > 0 clareia, k < 0 escurece
    const [r, g, b] = hexToRgb(hex);
    const f = (c) => Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k));
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }
  Art.mix = mix;
  const shadeCache = new Map();
  function shaded(ctx, x, y, rx, ry, fill) {
    if (!Art.shading || typeof fill !== 'string' || fill[0] !== '#' || fill.length !== 7) return fill;
    let c = shadeCache.get(fill);
    if (!c) { c = [mix(fill, 0.35), fill, mix(fill, -0.32)]; shadeCache.set(fill, c); }
    const r = Math.max(rx, ry);
    const gr = ctx.createRadialGradient(x - rx * 0.35, y - ry * 0.45, r * 0.05, x, y, r * 1.15);
    gr.addColorStop(0, c[0]); gr.addColorStop(0.45, c[1]); gr.addColorStop(1, c[2]);
    return gr;
  }
  Art.shading = true;

  function ell(ctx, x, y, rx, ry, fill, stroke, lw = 2) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = shaded(ctx, x, y, rx, ry, fill); ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function poly(ctx, pts, fill, stroke, lw = 2) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [px, py] of pts) { x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py); }
      ctx.fillStyle = shaded(ctx, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 || 1, (y1 - y0) / 2 || 1, fill); ctx.fill();
    }
    if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function eye(ctx, x, y, rx, ry, iris) {
    ell(ctx, x, y, rx, ry, iris || '#1b1b1b');
    ell(ctx, x + rx * 0.3, y - ry * 0.35, rx * 0.42, ry * 0.32, '#fff');
  }
  Art.ell = ell; Art.poly = poly;

  // ------------------------------------------------------------------ Pikachu
  sprites.pikachu = function (ctx, st) {
    const O = '#4a3510';
    const E = st.evo;
    const Y = E ? '#f0a23a' : '#f9d43a', Y2 = E ? '#d9862a' : '#e9b923';
    if (E) {
      // Raichu: cauda longa e fina com ponta de raio
      ctx.beginPath(); ctx.moveTo(-6, -10);
      ctx.bezierCurveTo(-24, -4, -26, -30, -34, -40 + Math.sin(st.t * 3) * 2);
      ctx.lineWidth = 4; ctx.strokeStyle = '#2b1d0a'; ctx.lineCap = 'round'; ctx.stroke();
      poly(ctx, [[-34, -40], [-44, -52], [-36, -50], [-40, -60], [-28, -46], [-34, -46]], '#f9d43a', O);
    } else {
      // cauda em raio
      ctx.save();
      ctx.translate(-8, -14);
      ctx.rotate(Math.sin(st.t * 3) * 0.06);
      poly(ctx, [[0, 2], [-6, -2], [-4, -8], [-16, -12], [-12, -18], [-28, -26], [-20, -30], [-6, -22], [-9, -16], [2, -10], [4, -2]], Y, O);
      poly(ctx, [[0, 2], [-6, -2], [-4, -6], [4, -2]], '#8a5a20');
      ctx.restore();
    }
    // pés
    ell(ctx, -6, -2 + st.stepA, 6, 3.5, Y2, O);
    ell(ctx, 7, -2 + st.stepB, 6, 3.5, Y2, O);
    // corpo
    ell(ctx, 0, -16, 13, 12.5, Y, O);
    ell(ctx, 10, -17, 4, 3, Y2, O, 1.5); // braço
    // orelhas
    ctx.save();
    ctx.translate(0, st.bob);
    if (E) {
      // orelhas largas e curvas
      poly(ctx, [[-7, -43], [-22, -58], [-20, -66], [-12, -60], [-1, -46]], Y, O);
      poly(ctx, [[-17, -60], [-20, -66], [-13, -61]], '#6a4416');
      poly(ctx, [[5, -46], [12, -60], [20, -66], [17, -54], [13, -45]], Y, O);
      poly(ctx, [[15, -60], [20, -66], [18, -57]], '#6a4416');
    } else {
      poly(ctx, [[-6, -44], [-20, -64], [-1, -46]], Y, O);
      poly(ctx, [[-15, -57], [-20, -64], [-10, -58]], '#1b1b1b');
      poly(ctx, [[6, -46], [14, -68], [13, -45]], Y, O);
      poly(ctx, [[12, -61], [14, -68], [15, -60]], '#1b1b1b');
    }
    // cabeça
    ell(ctx, 2, -35, 15.5, 13, Y, O);
    eye(ctx, 9, -37, 3, 3.4);
    eye(ctx, -1.5, -37, 2.4, 3.1);
    ell(ctx, 14, -29.5, 3.6, 3.2, E ? '#ffe14a' : '#e8473b');
    ell(ctx, -7, -30, 3, 3, E ? '#ffe14a' : '#e8473b');
    ell(ctx, 5.5, -32.5, 1, 0.7, '#1b1b1b');
    ctx.beginPath(); ctx.moveTo(3, -29); ctx.quadraticCurveTo(5, -27, 6, -29); ctx.quadraticCurveTo(7, -27, 9, -29);
    ctx.lineWidth = 1.2; ctx.strokeStyle = O; ctx.stroke();
    ctx.restore();
  };

  // ------------------------------------------------------------------ Charmander
  sprites.charmander = function (ctx, st) {
    const O = '#5a2508';
    const E = st.evo;
    const OR = E ? '#e0533a' : '#f0883a', OR2 = E ? '#c2402c' : '#d9702a', CR = E ? '#f4d79a' : '#f7dd8f';
    // cauda com chama
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.quadraticCurveTo(-22, -10, -24, -24);
    ctx.lineWidth = 7; ctx.strokeStyle = O; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 4.5; ctx.strokeStyle = OR; ctx.stroke();
    const fl = 1 + Math.sin(st.t * 18) * 0.12 + Math.sin(st.t * 31) * 0.06;
    ctx.save();
    ctx.translate(-24, -26);
    ctx.scale(fl * st.flame, (2 - fl) * st.flame);
    poly(ctx, [[-6, 2], [-5, -6], [-1, -3], [0, -13], [3, -4], [6, -8], [6, 2]], '#ff5a1a');
    poly(ctx, [[-3, 2], [-2, -3], [0, -1], [1, -7], [3, -1], [4, 2]], '#ffd36b');
    ctx.restore();
    // pés
    ell(ctx, -6, -2 + st.stepA, 6, 3.5, OR2, O);
    ell(ctx, 7, -2 + st.stepB, 6, 3.5, OR2, O);
    // corpo
    ell(ctx, 0, -16, 12, 13, OR, O);
    ell(ctx, 3, -14, 7, 9, CR);
    ell(ctx, 10, -19, 4, 3, OR2, O, 1.5);
    // cabeça
    ctx.save();
    ctx.translate(0, st.bob);
    if (E) poly(ctx, [[-8, -42], [-18, -50], [-7, -36]], OR, O); // chifre
    ell(ctx, 3, -35, 15, 13, OR, O);
    ell(ctx, 12, -31, 7, 6, OR); // focinho
    eye(ctx, 9, -38, 3.2, 4.4, '#1d2a4a');
    eye(ctx, -1, -38, 2.4, 3.8, '#1d2a4a');
    ctx.beginPath(); ctx.moveTo(8, -28); ctx.quadraticCurveTo(13, -26, 18, -29);
    ctx.lineWidth = 1.4; ctx.strokeStyle = O; ctx.stroke();
    ell(ctx, 16.5, -33, 0.8, 0.8, O);
    ctx.restore();
  };

  // ------------------------------------------------------------------ Squirtle
  sprites.squirtle = function (ctx, st) {
    const O = '#163d55';
    const E = st.evo;
    const B = E ? '#7b9be6' : '#7fc6e8', B2 = E ? '#5f7fd0' : '#62aed3', SH = '#b5793a', CR = '#f2e3a0';
    if (E) {
      // cauda felpuda
      ell(ctx, -20, -14, 9, 7, '#eef3ff', '#8a9ac0', 1.5);
      ell(ctx, -26, -20, 6, 5, '#ffffff', '#8a9ac0', 1.5);
    } else {
      // cauda enrolada
      ctx.beginPath();
      ctx.arc(-17, -10, 6, 0, Math.PI * 1.7);
      ctx.lineWidth = 7; ctx.strokeStyle = O; ctx.stroke();
      ctx.lineWidth = 4.5; ctx.strokeStyle = B; ctx.stroke();
    }
    // casco nas costas
    ell(ctx, -7, -18, 12, 14, SH, '#5a3410');
    ell(ctx, -7, -18, 8, 10, null, '#8a5520', 1.5);
    ell(ctx, -3, -18, 12, 14, null, CR, 2.5);
    // pés
    ell(ctx, -5, -2 + st.stepA, 6, 3.5, B2, O);
    ell(ctx, 8, -2 + st.stepB, 6, 3.5, B2, O);
    // corpo
    ell(ctx, 2, -16, 10.5, 12, B, O);
    ell(ctx, 5, -15, 6.5, 9, CR, '#c9b36a', 1);
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(10, -18); ctx.moveTo(0, -12); ctx.lineTo(10, -12);
    ctx.lineWidth = 1; ctx.strokeStyle = '#c9b36a'; ctx.stroke();
    ell(ctx, 11, -19, 4, 3, B2, O, 1.5);
    // cabeça
    ctx.save();
    ctx.translate(0, st.bob);
    if (E) {
      // orelhas felpudas
      poly(ctx, [[-6, -40], [-20, -52], [-14, -40], [-22, -44], [-6, -34]], '#eef3ff', '#8a9ac0', 1.5);
      poly(ctx, [[8, -46], [6, -62], [14, -52], [16, -60], [16, -45]], '#eef3ff', '#8a9ac0', 1.5);
    }
    ell(ctx, 4, -35, 14.5, 12.5, B, O);
    eye(ctx, 10, -37, 3.2, 4.2, '#6b2222');
    eye(ctx, 0, -37, 2.5, 3.6, '#6b2222');
    ctx.beginPath(); ctx.moveTo(7, -29); ctx.quadraticCurveTo(12, -25, 17, -30);
    ctx.lineWidth = 1.4; ctx.strokeStyle = O; ctx.stroke();
    ctx.restore();
  };

  // ------------------------------------------------------------------ Bulbasaur
  sprites.bulbasaur = function (ctx, st) {
    const O = '#18453a';
    const E = st.evo;
    const T = E ? '#5bb0a6' : '#6cc7a8', T2 = E ? '#3f9488' : '#4fae8e', G = E ? '#3c8f45' : '#4fa84f', G2 = '#2f7a35';
    // patas de trás
    ell(ctx, -12, -3 + st.stepA, 5.5, 3.5, T2, O);
    ell(ctx, -2, -3 + st.stepB, 5.5, 3.5, T2, O);
    // corpo
    ell(ctx, -2, -13, 17, 10.5, T, O);
    ell(ctx, -8, -12, 3, 2, T2); ell(ctx, 2, -9, 2.5, 1.8, T2); ell(ctx, -13, -8, 2, 1.5, T2);
    // patas da frente
    ell(ctx, 6, -2 + st.stepB, 5.5, 3.5, T2, O);
    ell(ctx, 13, -2 + st.stepA, 5.5, 3.5, T2, O);
    // bulbo
    ctx.save();
    ctx.translate(-8, -26 + st.bob * 0.5);
    const breathe = 1 + Math.sin(st.t * 2.5) * 0.03;
    ctx.scale(breathe, breathe);
    ell(ctx, 0, 0, 12.5, 11.5, G, '#1f5a25');
    ctx.beginPath();
    ctx.moveTo(0, -11); ctx.quadraticCurveTo(-3, 0, 0, 11);
    ctx.moveTo(-11, -3); ctx.quadraticCurveTo(-3, 1, 6, 10);
    ctx.moveTo(11, -3); ctx.quadraticCurveTo(3, 1, -6, 10);
    ctx.lineWidth = 1.5; ctx.strokeStyle = G2; ctx.stroke();
    ell(ctx, -4, -5, 3, 2, 'rgba(255,255,255,0.25)');
    if (E) {
      // folhas largas e botão rosa
      poly(ctx, [[-2, 2], [-22, 8], [-14, -2]], '#3c9a45', '#1f5a25', 1.5);
      poly(ctx, [[2, 2], [22, 8], [14, -2]], '#3c9a45', '#1f5a25', 1.5);
      ell(ctx, 0, -10, 8, 9, '#f08aa8', '#9a3c5a', 1.5);
      ell(ctx, -2, -13, 3, 2.5, 'rgba(255,255,255,0.35)');
    }
    ctx.restore();
    // cabeça
    ctx.save();
    ctx.translate(0, st.bob);
    poly(ctx, [[8, -29], [6, -38], [13, -32]], T, O);
    poly(ctx, [[18, -31], [22, -39], [23, -29]], T, O);
    ell(ctx, 14, -22, 12.5, 10, T, O);
    ell(ctx, 10, -26, 2, 1.5, T2);
    eye(ctx, 19, -24, 3, 3.6, '#c3343a');
    eye(ctx, 9.5, -24, 2.3, 3.1, '#c3343a');
    ctx.beginPath(); ctx.moveTo(13, -16); ctx.quadraticCurveTo(19, -13, 24, -17);
    ctx.lineWidth = 1.4; ctx.strokeStyle = O; ctx.stroke();
    ctx.restore();
  };

  // ------------------------------------------------------------------ desenho do lutador
  Art.drawSprite = function (ctx, artKey, opts) {
    const fn = sprites[artKey];
    if (fn) { fn(ctx, opts); return; }
    // Pokémon sem desenho 2D: usa o retrato do modelo 3D (ou um círculo da cor do tipo)
    const img = PR.Showcase && PR.Showcase.thumb(artKey);
    if (img) ctx.drawImage(img, -36, -70, 72, 72);
    else { ctx.fillStyle = '#c8c8d8'; ctx.beginPath(); ctx.arc(0, -26, 22, 0, Math.PI * 2); ctx.fill(); }
  };

  // e: Fighter ou clone. Desenha no espaço do mundo (metros).
  Art.drawFighter = function (ctx, g, e, teamColor) {
    const t = g.clock;
    const s = e.s || {};
    const stunned = s.stun > 0 || s.sleep > 0;
    const moving = e.isDecoy ? true : e.moving && !stunned;
    const w = e.walk || 0;
    const st = {
      t,
      bob: moving ? Math.abs(Math.sin(w)) * -2.5 : Math.sin(t * 2) * 0.8,
      stepA: moving ? Math.sin(w) * 2 : 0,
      stepB: moving ? -Math.sin(w) * 2 : 0,
      flame: e.hp != null ? 0.7 + 0.5 * (e.hp / e.maxHp) : 1,
      evo: !!(e.evolved || (e.owner && e.owner.evolved)),
    };
    const TILT = PR.Config.TILT;
    // sombra e anel do time
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    const jump = e.dash && e.dash.jump ? Math.sin((e.dash.t / e.dash.dur) * Math.PI) * 0.9 : 0;
    ctx.beginPath(); ctx.ellipse(0, 0.05, 0.62 * (1 - jump * 0.3), 0.5 * (1 - jump * 0.3), 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 0.07;
    ctx.strokeStyle = teamColor;
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(0, 0, 0.7, 0.62, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    // daqui para baixo, tudo fica "em pé" (desfaz a inclinação da câmera)
    ctx.scale(1, 1 / TILT);
    if (jump) ctx.translate(0, -jump);
    if (e.channel && e.channel.art === 'evolve') {
      const k = e.channel.t / e.channel.duration;
      Art.glow(ctx, 0, -0.6, 1 + k * 1.2, '#ffffff', 0.5 + k * 0.4);
    }
    // sprite
    ctx.save();
    const sc = (1.3 / 40) * (st.evo ? 1.15 : 1);
    ctx.scale(sc, sc);
    if (Math.cos(e.aim) < 0) ctx.scale(-1, 1);
    let alpha = 1;
    if (s.invuln > 0) alpha = 0.45 + Math.sin(t * 40) * 0.15;
    if (e.isDecoy) alpha = 1;
    ctx.globalAlpha = alpha;
    if (e.dash && e.dash.spin) { ctx.translate(0, -16); ctx.rotate(t * 30); ctx.translate(0, 16); }
    if (e.channel && e.channel.art === 'shell') {
      // dentro do casco: desenha só o casco
      ell(ctx, 0, -14, 16, 14, '#b5793a', '#5a3410', 2.5);
      ell(ctx, 0, -14, 11, 9, null, '#8a5520', 1.5);
      ell(ctx, 0, -14, 16, 14, null, '#f2e3a0', 2);
    } else {
      Art.drawSprite(ctx, e.def.art, st);
    }
    if (e.channel && e.channel.art === 'evolve') {
      // silhueta branca piscando durante a transformação
      whiteOverlay(ctx, e.def.art, st, 0.5 + Math.sin(t * 30) * 0.4);
    }
    if (e.channel && e.channel.art === 'counter') {
      ctx.strokeStyle = `rgba(255,190,150,${0.6 + Math.sin(t * 25) * 0.3})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -22, 30, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    if (e.flash > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(0, -0.7, 0.65, 0.78, 0, 0, Math.PI * 2); ctx.fill();
    }

    // efeitos de status sobre o corpo
    if (s.shield) {
      ctx.strokeStyle = 'rgba(200,255,190,0.8)'; ctx.lineWidth = 0.06;
      ctx.fillStyle = 'rgba(200,255,190,0.15)';
      ctx.beginPath(); ctx.ellipse(0, -0.75, 1.05, 1.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (s.block > 0) {
      ctx.strokeStyle = `rgba(140,210,255,${0.6 + Math.sin(t * 20) * 0.3})`; ctx.lineWidth = 0.08;
      ctx.beginPath(); ctx.arc(0, -0.5, 1.05, 0, Math.PI * 2); ctx.stroke();
    }
    if (s.stun > 0) {
      for (let i = 0; i < 3; i++) {
        const a = t * 6 + (i * Math.PI * 2) / 3;
        star(ctx, Math.cos(a) * 0.45, -1.75 + Math.sin(a) * 0.12, 0.12, '#ffe680');
      }
    }
    if (s.sleep > 0) {
      ctx.fillStyle = '#e6d2ff'; ctx.font = 'bold 0.4px sans-serif';
      ctx.fillText('z', 0.3, -1.7 - (t % 1) * 0.3);
      ctx.font = 'bold 0.3px sans-serif';
      ctx.fillText('z', 0.55, -2 - ((t + 0.5) % 1) * 0.3);
    }
    if (s.paralyze > 0 && Math.sin(t * 25) > 0.2) {
      ctx.strokeStyle = '#fff27a'; ctx.lineWidth = 0.04;
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * Math.PI * 2;
        const x = Math.cos(a) * 0.5, y = -0.6 + Math.sin(a) * 0.5;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.15, y + 0.1); ctx.lineTo(x + 0.05, y + 0.2); ctx.lineTo(x + 0.22, y + 0.3); ctx.stroke();
      }
    }
    if (s.burn && Math.random() < 0.5) g.particle({ x: e.x + PR.U.rand(-0.35, 0.35), y: e.y - PR.U.rand(0.2, 1.1), vy: -1.2, color: PR.U.pick(['#ff7a2a', '#ffb347']), life: 0.35, size: 0.09 });
    if (s.poison && Math.random() < 0.3) g.particle({ x: e.x + PR.U.rand(-0.35, 0.35), y: e.y - PR.U.rand(0.2, 1.1), vy: -0.8, color: '#b35bd6', life: 0.5, size: 0.09 });
    if (s.soaked > 0 && Math.random() < 0.3) g.particle({ x: e.x + PR.U.rand(-0.35, 0.35), y: e.y - 1.1, vy: 1.5, color: '#7fd8ff', life: 0.4, size: 0.06 });
    if (s.seed && Math.random() < 0.25) g.particle({ x: e.x + PR.U.rand(-0.3, 0.3), y: e.y - 0.6, vx: (e.s.seed.src.x - e.x) * 0.8, vy: (e.s.seed.src.y - e.y) * 0.8, color: '#7dff9a', life: 0.6, size: 0.07 });
    if (s.root > 0) {
      ctx.strokeStyle = '#ffb36b'; ctx.lineWidth = 0.06;
      ctx.beginPath(); ctx.ellipse(0, 0, 0.55, 0.28, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  };

  // Silhueta branca do sprite (desenhada num canvas à parte para não pintar o cenário).
  let buf = null;
  function whiteOverlay(ctx, artKey, st, alpha) {
    if (!buf) { buf = document.createElement('canvas'); buf.width = 240; buf.height = 220; }
    const b = buf.getContext('2d');
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.globalCompositeOperation = 'source-over';
    b.clearRect(0, 0, buf.width, buf.height);
    b.setTransform(2, 0, 0, 2, 120, 190);
    Art.drawSprite(b, artKey, st);
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.globalCompositeOperation = 'source-atop';
    b.fillStyle = `rgba(255,255,255,${Math.max(0, Math.min(1, alpha))})`;
    b.fillRect(0, 0, buf.width, buf.height);
    ctx.drawImage(buf, -60, -95, 120, 110);
  }

  function star(ctx, x, y, r, color) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
  }
  Art.star = star;

  // Retrato para menu e HUD (canvas 2D, centro do retrato em cx,cy, tamanho em px).
  Art.drawPortrait = function (ctx, artKey, cx, cy, size, t = 0) {
    const img = PR.Showcase && PR.Showcase.thumb(artKey);
    if (img) { ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size); return; }
    ctx.save();
    ctx.translate(cx, cy + size * 0.42);
    const sc = size / 70;
    ctx.scale(sc, sc);
    Art.drawSprite(ctx, artKey, { t, bob: 0, stepA: 0, stepB: 0, flame: 1, evo: false });
    ctx.restore();
  };
})(window.PR);
