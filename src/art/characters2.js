// Arte dos 5 Pokémon extras (e de suas evoluções), no mesmo padrão de characters.js:
// origem nos pés, 40 unidades = 1 metro, olhando para a direita. st.evo = forma evoluída.
(function (PR) {
  const Art = PR.Art;
  const sprites = Art.sprites;
  const ell = Art.ell, poly = Art.poly;
  function eye(ctx, x, y, rx, ry, iris) {
    ell(ctx, x, y, rx, ry, iris || '#1b1b1b');
    ell(ctx, x + rx * 0.3, y - ry * 0.35, rx * 0.42, ry * 0.32, '#fff');
  }
  function stroke(ctx, color, lw) { ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.stroke(); }

  // ------------------------------------------------------------------ Gastly / Haunter
  sprites.gastly = function (ctx, st) {
    const fl = Math.sin(st.t * 2.4) * 2.5; // flutua
    // sombra de gás no chão
    ell(ctx, 0, -2, 12, 3, 'rgba(60,20,90,0.25)');
    ctx.save();
    ctx.translate(0, fl);
    if (st.evo) {
      // Haunter: corpo com espinhos e mãos soltas
      const P = '#6f4aa8', O = '#2a1640';
      poly(ctx, [[-14, -14], [-20, -22], [-14, -30], [-22, -40], [-12, -42], [-14, -54], [-2, -48], [4, -60], [10, -46], [20, -50], [16, -38], [22, -28], [16, -20], [10, -10], [0, -6], [-8, -8]], P, O);
      poly(ctx, [[-6, -10], [-2, 0], [2, -8]], P, O); // cauda
      eye(ctx, 9, -34, 4.5, 3, '#fff');
      ell(ctx, 10, -34, 2, 2, '#1b1b1b');
      eye(ctx, -1, -34, 3.8, 3, '#fff');
      ell(ctx, 0, -34, 1.7, 1.8, '#1b1b1b');
      poly(ctx, [[0, -24], [14, -25], [12, -20], [2, -20]], '#e0607a', O, 1.5);
      // mãos flutuantes
      const h = Math.sin(st.t * 3) * 3;
      for (const [hx, hy] of [[26, -24 + h], [-24, -22 - h]]) {
        poly(ctx, [[hx - 5, hy + 4], [hx - 6, hy - 4], [hx - 3, hy - 8], [hx, hy - 4], [hx + 2, hy - 9], [hx + 5, hy - 3], [hx + 6, hy + 4]], P, O, 1.5);
      }
    } else {
      // Gastly: esfera escura com aura de gás
      const t = st.t;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t * 1.5;
        ell(ctx, Math.cos(a) * 15, -26 + Math.sin(a) * 15, 8, 8, 'rgba(170,110,230,0.32)');
      }
      ell(ctx, 0, -26, 14, 14, '#2c2238', '#120c1a');
      eye(ctx, 7, -30, 4.5, 3.2, '#fff');
      ell(ctx, 8.5, -30, 1.8, 1.8, '#1b1b1b');
      eye(ctx, -3, -30, 4, 3, '#fff');
      ell(ctx, -1.8, -30, 1.6, 1.7, '#1b1b1b');
      ctx.beginPath(); ctx.moveTo(-1, -21); ctx.quadraticCurveTo(5, -16, 11, -21); ctx.closePath();
      ctx.fillStyle = '#e8d8ff'; ctx.fill();
    }
    ctx.restore();
  };

  // ------------------------------------------------------------------ Machop / Machoke
  sprites.machop = function (ctx, st) {
    const E = st.evo;
    const G = E ? '#8c97ad' : '#a8bccb', G2 = E ? '#6f7a90' : '#8aa0b2', O = '#2f3a4a';
    // pernas
    ell(ctx, -5, -6 + st.stepA, 4.5, 7, G2, O);
    ell(ctx, 6, -6 + st.stepB, 4.5, 7, G2, O);
    ell(ctx, -5, -1 + st.stepA, 5.5, 3, G2, O);
    ell(ctx, 7, -1 + st.stepB, 5.5, 3, G2, O);
    if (E) {
      // calção preto com cinto dourado
      poly(ctx, [[-10, -16], [11, -16], [12, -8], [-11, -8]], '#2a2a2a', '#111');
      ctx.fillStyle = '#e8c040'; ctx.fillRect(-10, -17.5, 21, 2.5);
    }
    // tronco
    ell(ctx, 0, -22, E ? 13 : 10.5, E ? 11 : 10, G, O);
    if (E) { ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -18); ctx.moveTo(-7, -24); ctx.quadraticCurveTo(0, -21, 7, -24); stroke(ctx, 'rgba(40,50,70,0.5)', 1.2); }
    // braços (o da frente fechado em punho)
    ell(ctx, -11, -22, 4.5, 6, G2, O);
    ell(ctx, 12, -24, 5.5, 4.5, G, O);
    ell(ctx, 17, -24, 4, 4, G2, O);
    // cabeça
    ctx.save(); ctx.translate(0, st.bob);
    ell(ctx, 2, -38, 10, 9.5, G, O);
    // crista
    if (E) poly(ctx, [[-6, -44], [-4, -54], [0, -46], [3, -55], [6, -46], [10, -52], [10, -43]], G, O, 1.5);
    else poly(ctx, [[-3, -45], [0, -53], [4, -46], [7, -51], [8, -44]], G, O, 1.5);
    eye(ctx, 7.5, -39, 2.4, 3, '#c22');
    eye(ctx, 0, -39, 2, 2.8, '#c22');
    ctx.beginPath(); ctx.moveTo(-2, -42.5); ctx.lineTo(3, -41.5); ctx.moveTo(5, -41.5); ctx.lineTo(10, -42.8); stroke(ctx, O, 1.5);
    ctx.beginPath(); ctx.moveTo(4, -33); ctx.lineTo(10, -33); stroke(ctx, O, 1.3);
    if (E) { ctx.beginPath(); ctx.moveTo(2, -31); ctx.quadraticCurveTo(7, -28, 11, -31); stroke(ctx, '#b06a6a', 1.2); }
    ctx.restore();
  };

  // ------------------------------------------------------------------ Geodude / Graveler
  sprites.geodude = function (ctx, st) {
    const S = '#9c8f7a', S2 = '#7d715e', O = '#3d3428';
    if (st.evo) {
      // Graveler: rocha grande em pé, quatro braços
      ell(ctx, -7, -3 + st.stepA, 6, 3.5, S2, O);
      ell(ctx, 8, -3 + st.stepB, 6, 3.5, S2, O);
      ell(ctx, -16, -16, 5, 6, S2, O); ell(ctx, -15, -28, 5, 6, S2, O);
      poly(ctx, [[-16, -10], [-18, -26], [-12, -40], [0, -46], [14, -42], [20, -28], [18, -12], [8, -4], [-8, -4]], S, O);
      ell(ctx, -6, -34, 4, 3, S2); ell(ctx, 10, -16, 5, 3, S2); ell(ctx, -8, -14, 3, 2, S2);
      ell(ctx, 18, -18, 5.5, 5, S, O); ell(ctx, 20, -32, 5.5, 5, S, O);
      ctx.save(); ctx.translate(0, st.bob * 0.5);
      eye(ctx, 9, -30, 2.4, 2.6, '#2b2520');
      eye(ctx, 1, -30, 2, 2.4, '#2b2520');
      ctx.beginPath(); ctx.moveTo(-2, -34); ctx.lineTo(4, -33); ctx.moveTo(6, -33); ctx.lineTo(13, -35); stroke(ctx, O, 2);
      ctx.beginPath(); ctx.moveTo(2, -23); ctx.lineTo(12, -23); stroke(ctx, O, 1.6);
      ctx.restore();
      return;
    }
    // Geodude: pedra redonda flutuando, dois braços musculosos
    const fl = Math.sin(st.t * 2) * 1.5;
    ell(ctx, 0, -3, 11, 3, 'rgba(0,0,0,0.12)');
    ctx.save(); ctx.translate(0, fl);
    // braço de trás
    ell(ctx, -16, -26, 5, 4, S2, O);
    ell(ctx, -22, -28, 5, 5.5, S2, O);
    poly(ctx, [[-13, -12], [-15, -26], [-8, -36], [4, -38], [14, -30], [15, -16], [8, -8], [-6, -8]], S, O);
    ell(ctx, -6, -30, 3.5, 2.5, S2); ell(ctx, 8, -14, 4, 2.5, S2);
    // braço da frente
    ell(ctx, 16, -22, 5, 4, S, O);
    ell(ctx, 22, -24, 5.5, 5.5, S, O);
    eye(ctx, 8, -26, 2.2, 2.5, '#2b2520');
    eye(ctx, 0, -26, 1.9, 2.3, '#2b2520');
    ctx.beginPath(); ctx.moveTo(-3, -30); ctx.lineTo(3, -29); ctx.moveTo(5, -29); ctx.lineTo(11, -31); stroke(ctx, O, 2);
    ctx.beginPath(); ctx.moveTo(1, -19); ctx.quadraticCurveTo(6, -17, 10, -19); stroke(ctx, O, 1.5);
    ctx.restore();
  };

  // ------------------------------------------------------------------ Abra / Kadabra
  sprites.abra = function (ctx, st) {
    const E = st.evo;
    const Y = E ? '#e7b740' : '#ecc94f', Y2 = E ? '#c99a2a' : '#d4ac36', BR = '#8a5a2e', O = '#4a3515';
    // cauda
    ctx.beginPath(); ctx.moveTo(-6, -10); ctx.quadraticCurveTo(-20, -8, -22, -20 + Math.sin(st.t * 2) * 2);
    stroke(ctx, O, 9); stroke(ctx, Y, 6.5);
    if (!E) { ctx.beginPath(); ctx.moveTo(-17, -12); ctx.lineTo(-19, -15); stroke(ctx, BR, 4); }
    else { ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(-17, -12); ctx.moveTo(-19, -14); ctx.lineTo(-21, -18); stroke(ctx, BR, 3.5); }
    // pés
    ell(ctx, -5, -2 + st.stepA, 5.5, 3.2, Y2, O);
    ell(ctx, 7, -2 + st.stepB, 5.5, 3.2, Y2, O);
    // corpo com "armadura" marrom
    ell(ctx, 0, -16, 10, 12, Y, O);
    poly(ctx, [[-8, -24], [9, -24], [8, -10], [-7, -10]], BR, '#4a2c12', 1.5);
    // braços
    ell(ctx, 11, -18, 3.5, 4, Y2, O);
    if (E) {
      // colher
      ctx.beginPath(); ctx.moveTo(13, -18); ctx.lineTo(22, -30); stroke(ctx, '#9aa0aa', 2);
      ell(ctx, 23, -32, 2.8, 3.6, '#d0d4dc', '#6a707a', 1);
    }
    // cabeça
    ctx.save(); ctx.translate(0, st.bob);
    // orelhas pontudas
    poly(ctx, [[-8, -40], [-12, -58], [-1, -44]], Y, O);
    poly(ctx, [[4, -44], [10, -60], [12, -42]], Y, O);
    ell(ctx, 2, -35, 12, 10, Y, O);
    ell(ctx, 13, -33, 5, 4, Y); // focinho
    if (E) {
      // estrela na testa e olhos abertos, bigode
      poly(ctx, [[3, -45], [4.5, -42], [8, -42], [5.3, -40], [6.5, -37], [3, -39], [-0.5, -37], [0.7, -40], [-2, -42], [1.5, -42]], '#c0392b');
      ctx.beginPath(); ctx.moveTo(4, -36); ctx.lineTo(11, -37); ctx.moveTo(-2, -36); ctx.lineTo(2, -36.5); stroke(ctx, O, 1.8);
      ell(ctx, 8, -36.3, 1.3, 1, '#c0392b');
      ctx.beginPath(); ctx.moveTo(14, -31); ctx.quadraticCurveTo(22, -30, 24, -24); ctx.moveTo(13, -30); ctx.quadraticCurveTo(18, -26, 18, -20); stroke(ctx, BR, 1.8);
    } else {
      // olhos fechados (dormindo)
      ctx.beginPath(); ctx.moveTo(4, -36); ctx.quadraticCurveTo(8, -38, 12, -36); ctx.moveTo(-3, -36); ctx.quadraticCurveTo(-0.5, -37.5, 2, -36);
      stroke(ctx, O, 1.8);
    }
    ell(ctx, 17, -34, 0.8, 0.7, O);
    ctx.restore();
  };

  // ------------------------------------------------------------------ Pidgey / Pidgeotto
  sprites.pidgey = function (ctx, st) {
    const E = st.evo;
    const B = E ? '#a8743e' : '#b98a52', B2 = E ? '#8a5a2a' : '#9c6e3a', CR = '#f1dfb4', O = '#4a3015';
    const flap = Math.sin(st.t * (st.stepA ? 18 : 6)) * 0.35;
    // cauda
    if (E) {
      poly(ctx, [[-10, -14], [-28, -18], [-26, -12], [-32, -10], [-24, -6], [-28, -2], [-10, -8]], '#d24a3a', '#6a1c14', 1.5);
      poly(ctx, [[-10, -13], [-24, -14], [-22, -9], [-10, -9]], '#f0c24a');
    } else poly(ctx, [[-10, -12], [-24, -14], [-22, -6], [-10, -6]], B2, O);
    // pés
    ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(-3, 0 + st.stepA * 0.5); ctx.moveTo(4, -6); ctx.lineTo(4, 0 + st.stepB * 0.5); stroke(ctx, '#e08a8a', 2.5);
    // asa de trás
    ctx.save(); ctx.translate(-4, -20); ctx.rotate(-0.4 - flap);
    poly(ctx, [[0, 0], [-16, -10], [-22, -4], [-14, 4], [0, 6]], B2, O);
    ctx.restore();
    // corpo
    ell(ctx, 0, -16, 12, 11, B, O);
    ell(ctx, 4, -14, 7, 8, CR);
    // asa da frente
    ctx.save(); ctx.translate(-2, -18); ctx.rotate(0.15 + flap * 0.6);
    poly(ctx, [[0, -4], [-14, -6], [-18, 2], [-8, 6], [2, 4]], B, O);
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-14, 0); ctx.moveTo(-6, 2); ctx.lineTo(-12, 4); stroke(ctx, 'rgba(70,45,20,0.6)', 1);
    ctx.restore();
    // cabeça
    ctx.save(); ctx.translate(0, st.bob);
    if (E) {
      // penacho vermelho e amarelo
      poly(ctx, [[-4, -40], [-18, -50], [-10, -42], [-22, -42], [-6, -36]], '#d24a3a', '#6a1c14', 1.5);
      poly(ctx, [[-4, -40], [-14, -46], [-6, -37]], '#f0c24a');
    } else poly(ctx, [[-2, -42], [-6, -48], [1, -44]], B2, O, 1.5);
    ell(ctx, 4, -33, 11, 9.5, B, O);
    ell(ctx, 8, -30, 6.5, 5, CR);
    // máscara preta
    poly(ctx, [[2, -38], [14, -38], [16, -34], [4, -33]], '#2a1c10');
    eye(ctx, 10, -36, 2.4, 2.4, '#1b1b1b');
    poly(ctx, [[14, -33], [22, -31], [14, -28]], '#d8a070', '#6a4020', 1.2); // bico
    ctx.restore();
  };
})(window.PR);
