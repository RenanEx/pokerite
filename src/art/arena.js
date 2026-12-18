// Arena: "Ginásio ao ar livre". O chão é pré-desenhado uma vez numa imagem.
(function (PR) {
  const Art = PR.Art;
  const C = PR.Config;
  const U = PR.U;
  const TAU = Math.PI * 2;

  const PPM = 48; // resolução da imagem pré-desenhada
  const MARGIN = 9;
  let cache = null;

  function seeded(seed) {
    let s = seed;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  const WALL_H = 1.5; // altura do muro em "metros de tela" (desfeita a inclinação)

  function buildFloor() {
    const R = C.ARENA_R, T = C.TILT;
    const size = Math.ceil((R + MARGIN) * 2 * PPM);
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const ctx = cv.getContext('2d');
    ctx.translate(size / 2, size / 2);
    ctx.scale(PPM, PPM);
    const rnd = seeded(7);
    const H = WALL_H / T; // altura no espaço do chão

    // terreno de fora: terra quente com tufos de grama seca
    const out = ctx.createRadialGradient(0, 0, R, 0, 0, R + MARGIN);
    out.addColorStop(0, '#6b5a3a'); out.addColorStop(1, '#4a5a2c');
    ctx.fillStyle = out;
    ctx.fillRect(-R - MARGIN, -R - MARGIN, (R + MARGIN) * 2, (R + MARGIN) * 2);
    for (let i = 0; i < 1400; i++) {
      const x = (rnd() - 0.5) * (R + MARGIN) * 2, y = (rnd() - 0.5) * (R + MARGIN) * 2;
      ctx.fillStyle = ['rgba(120,140,60,0.45)', 'rgba(60,80,30,0.45)', 'rgba(150,120,70,0.35)'][Math.floor(rnd() * 3)];
      ctx.beginPath(); ctx.ellipse(x, y, 0.12 + rnd() * 0.35, 0.08 + rnd() * 0.14, rnd() * 3, 0, TAU); ctx.fill();
    }

    // muro: face externa (frente) e base
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 0.6, R + 1.6, R + 1.6, 0, 0, TAU); ctx.fill();

    // chão de pedra: ladrilhos em anéis com tons variados
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
    ctx.fillStyle = '#b9a27c'; ctx.fillRect(-R, -R, R * 2, R * 2);
    const ringW = 1.6;
    for (let r0 = 0; r0 < R; r0 += ringW) {
      const r1 = Math.min(R, r0 + ringW);
      const n = Math.max(6, Math.round(((r0 + r1) / 2) * TAU / 1.7));
      const off = rnd() * TAU;
      for (let i = 0; i < n; i++) {
        const a0 = off + (i / n) * TAU, a1 = off + ((i + 1) / n) * TAU;
        const v = rnd();
        const base = v < 0.15 ? [168, 140, 104] : v < 0.6 ? [204, 184, 148] : v < 0.9 ? [190, 168, 130] : [214, 198, 166];
        ctx.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`;
        ctx.beginPath(); ctx.arc(0, 0, r1 - 0.04, a0 + 0.012, a1 - 0.012); ctx.arc(0, 0, r0 + 0.04, a1 - 0.012, a0 + 0.012, true); ctx.closePath(); ctx.fill();
        // desgaste
        if (rnd() < 0.35) {
          const am = (a0 + a1) / 2, rm = (r0 + r1) / 2;
          ctx.fillStyle = 'rgba(90,70,45,0.18)';
          ctx.beginPath(); ctx.ellipse(Math.cos(am) * rm, Math.sin(am) * rm, 0.3 + rnd() * 0.3, 0.15 + rnd() * 0.15, am, 0, TAU); ctx.fill();
        }
      }
    }
    // rachaduras
    ctx.strokeStyle = 'rgba(70,55,35,0.35)'; ctx.lineWidth = 0.04;
    for (let i = 0; i < 40; i++) {
      let x = (rnd() - 0.5) * R * 1.8, y = (rnd() - 0.5) * R * 1.8;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 1.2; y += (rnd() - 0.5) * 1.2; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    // musgo e areia nas bordas
    for (let i = 0; i < 160; i++) {
      const a = rnd() * TAU, r = R - rnd() * 3;
      ctx.fillStyle = rnd() < 0.5 ? 'rgba(90,120,50,0.25)' : 'rgba(220,190,130,0.25)';
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 0.4 + rnd() * 0.8, 0.25 + rnd() * 0.4, a, 0, TAU); ctx.fill();
    }
    ctx.restore();

    // círculo de runas no centro (plataforma do orb)
    ctx.strokeStyle = 'rgba(70,50,30,0.55)'; ctx.lineWidth = 0.1;
    ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 2.7, 0, TAU); ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU, r = 3.05;
      ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a);
      ctx.beginPath();
      if (i % 2) { ctx.moveTo(0, -0.18); ctx.lineTo(0.12, 0); ctx.lineTo(0, 0.18); ctx.lineTo(-0.12, 0); ctx.closePath(); }
      else { ctx.moveTo(-0.15, -0.15); ctx.lineTo(0.15, 0.15); ctx.moveTo(0.15, -0.15); ctx.lineTo(-0.15, 0.15); }
      ctx.stroke(); ctx.restore();
    }
    const pl = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.8);
    pl.addColorStop(0, '#a99ac8'); pl.addColorStop(1, '#7e6ea0');
    ctx.fillStyle = pl; ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#4e4070'; ctx.lineWidth = 0.12;
    ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 1.1, 0, TAU); ctx.stroke();

    // bases dos times: emblemas pintados no chão
    const bases = [{ x: C.SPAWNS[0].x, c: '79,163,255' }, { x: C.SPAWNS[1].x, c: '255,90,90' }];
    for (const b of bases) {
      ctx.fillStyle = `rgba(${b.c},0.16)`;
      ctx.beginPath(); ctx.arc(b.x, 0, 2.3, 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(${b.c},0.65)`; ctx.lineWidth = 0.12;
      ctx.beginPath(); ctx.arc(b.x, 0, 2.3, 0, TAU); ctx.stroke();
      ctx.lineWidth = 0.06;
      ctx.beginPath(); ctx.arc(b.x, 0, 1.7, 0, TAU); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(b.x + Math.cos(a) * 1.7, Math.sin(a) * 1.7); ctx.lineTo(b.x + Math.cos(a) * 2.3, Math.sin(a) * 2.3); ctx.stroke();
      }
    }
    // bases das cápsulas
    for (const c of C.CAPSULES) {
      ctx.fillStyle = 'rgba(60,140,80,0.22)';
      ctx.beginPath(); ctx.arc(c.x, c.y, 0.9, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(40,110,60,0.6)'; ctx.lineWidth = 0.07;
      ctx.beginPath(); ctx.arc(c.x, c.y, 0.9, 0, TAU); ctx.stroke();
    }
    // sombra projetada pelo muro do fundo
    const sh = ctx.createRadialGradient(0, 0, R - 2, 0, 0, R);
    sh.addColorStop(0, 'rgba(30,15,0,0)'); sh.addColorStop(1, 'rgba(30,15,0,0.35)');
    ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();

    // muro em volta: alto no fundo, baixo na frente (para não esconder a luta)
    const RW = R + 0.15, RO = RW + 0.9, Hf = H * 0.4;
    const hAt = (a) => Hf + (H - Hf) * Math.max(0, -Math.sin(a));
    const N = 96;
    const pt = (a, r, up) => [Math.cos(a) * r, Math.sin(a) * r - up];
    // face interna (metade do fundo)
    const face = ctx.createLinearGradient(0, -R - H, 0, -R + 3);
    face.addColorStop(0, '#9a8a70'); face.addColorStop(1, '#5a4e3c');
    ctx.fillStyle = face;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) { const an = Math.PI + (i / N) * Math.PI; const q = pt(an, RW, 0); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    for (let i = N; i >= 0; i--) { const an = Math.PI + (i / N) * Math.PI; const q = pt(an, RW, hAt(an)); ctx.lineTo(q[0], q[1]); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,30,20,0.45)'; ctx.lineWidth = 0.05;
    for (let row = 1; row < 3; row++) {
      ctx.beginPath();
      for (let i = 0; i <= N; i++) { const an = Math.PI + (i / N) * Math.PI; const q = pt(an, RW, (hAt(an) * row) / 3); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
      ctx.stroke();
    }
    for (let i = 0; i <= 48; i++) {
      const an = Math.PI + (i / 48) * Math.PI, h = hAt(an), row = i % 2;
      const q = pt(an, RW, 0);
      ctx.beginPath(); ctx.moveTo(q[0], q[1] - (h * row) / 3); ctx.lineTo(q[0], q[1] - (h * (row + 1)) / 3); ctx.stroke();
    }
    // face externa (metade da frente)
    const ff = ctx.createLinearGradient(0, R - Hf, 0, R + 1);
    ff.addColorStop(0, '#7d6e58'); ff.addColorStop(1, '#3e352a');
    ctx.fillStyle = ff;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) { const an = (i / N) * Math.PI; const q = pt(an, RO, 0); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    for (let i = N; i >= 0; i--) { const an = (i / N) * Math.PI; const q = pt(an, RO, hAt(an)); ctx.lineTo(q[0], q[1]); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,22,14,0.4)';
    for (let i = 0; i <= 40; i++) { const an = (i / 40) * Math.PI, q = pt(an, RO, 0); ctx.beginPath(); ctx.moveTo(q[0], q[1] - hAt(an)); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    // topo do muro, toda a volta
    ctx.fillStyle = '#c9b996';
    ctx.beginPath();
    for (let i = 0; i <= N * 2; i++) { const an = (i / (N * 2)) * TAU; const q = pt(an, RO, hAt(an)); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    for (let i = N * 2; i >= 0; i--) { const an = (i / (N * 2)) * TAU; const q = pt(an, RW, hAt(an)); ctx.lineTo(q[0], q[1]); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,210,0.35)'; ctx.lineWidth = 0.06;
    ctx.beginPath();
    for (let i = 0; i <= N * 2; i++) { const an = (i / (N * 2)) * TAU; const q = pt(an, RO - 0.05, hAt(an)); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    ctx.stroke();
    Art.wallTop = (a) => pt(a, RW + 0.45, hAt(a));

    // estandartes dos times pendurados no muro do fundo
    for (const [a, col] of [[Math.PI * 1.18, '#3d7fd0'], [Math.PI * 1.82, '#d04848'], [Math.PI * 1.5, '#7a5ab0']]) {
      const hb = hAt(a), x = Math.cos(a) * RW, y = Math.sin(a) * RW - hb;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(x - 0.5, y + 0.1); ctx.lineTo(x + 0.5, y + 0.1); ctx.lineTo(x + 0.5, y + hb * 0.8); ctx.lineTo(x, y + hb * 0.65); ctx.lineTo(x - 0.5, y + hb * 0.8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e8c870'; ctx.lineWidth = 0.06; ctx.stroke();
      ctx.fillStyle = '#e8c870'; ctx.beginPath(); ctx.arc(x, y + hb * 0.35, 0.18, 0, TAU); ctx.fill();
    }

    // vegetação do lado de fora: palmeiras e arbustos
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * TAU + rnd() * 0.15, r = R + 3 + rnd() * 4.5;
      const x = Math.cos(a) * r, y = Math.sin(a) * r, s = 1.1 + rnd() * 1.1;
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x + 0.5, y + 0.4, s * 1.1, s * 0.7, 0, 0, TAU); ctx.fill();
      if (rnd() < 0.5) {
        // palmeira: tronco e folhas em estrela
        ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 0.28; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 0.4, y - s * 1.2, x + 0.2, y - s * 2.4); ctx.stroke();
        const tx = x + 0.2, ty = y - s * 2.4;
        for (let k = 0; k < 7; k++) {
          const b = (k / 7) * TAU;
          ctx.fillStyle = k % 2 ? '#3f7a32' : '#4f9a3a';
          ctx.beginPath(); ctx.ellipse(tx + Math.cos(b) * s * 0.8, ty + Math.sin(b) * s * 0.5, s * 0.9, 0.3, b, 0, TAU); ctx.fill();
        }
      } else {
        ctx.fillStyle = '#2f5a2a'; ctx.beginPath(); ctx.arc(x, y - s * 0.6, s, 0, TAU); ctx.fill();
        ctx.fillStyle = '#467a36'; ctx.beginPath(); ctx.arc(x - s * 0.25, y - s * 0.85, s * 0.65, 0, TAU); ctx.fill();
        ctx.fillStyle = '#6a9a46'; ctx.beginPath(); ctx.arc(x - s * 0.4, y - s, s * 0.3, 0, TAU); ctx.fill();
      }
    }
    return { cv, size };
  }

  Art.drawArenaFloor = function (ctx) {
    if (!cache) cache = buildFloor();
    const half = cache.size / 2 / PPM;
    ctx.drawImage(cache.cv, -half, -half, half * 2, half * 2);
  };

  // Tochas no topo do muro, com chama animada e luz aditiva.
  const TORCHES = [];
  for (let i = 0; i < 10; i++) TORCHES.push((i / 10) * TAU + TAU / 20);
  Art.drawTorches = function (ctx, g) {
    if (!cache) cache = buildFloor();
    const t = g.clock;
    for (let i = 0; i < TORCHES.length; i++) {
      const [x, y] = Art.wallTop(TORCHES[i]);
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 1 / C.TILT);
      ctx.fillStyle = '#4a3a2a'; ctx.fillRect(-0.12, -0.5, 0.24, 0.5);
      ctx.fillStyle = '#2a2018'; ctx.fillRect(-0.2, -0.6, 0.4, 0.12);
      const fl = 1 + Math.sin(t * 17 + i) * 0.12 + Math.sin(t * 29 + i * 2) * 0.08;
      ctx.globalCompositeOperation = 'lighter';
      Art.glow(ctx, 0, -0.85, 2.4 * fl, '#ff9a3a', 0.22);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#ff6a1a';
      ctx.beginPath(); ctx.moveTo(-0.2, -0.6); ctx.quadraticCurveTo(-0.22, -1.0, 0, -0.6 - 0.65 * fl); ctx.quadraticCurveTo(0.22, -1.0, 0.2, -0.6); ctx.fill();
      ctx.fillStyle = '#ffd36b';
      ctx.beginPath(); ctx.moveTo(-0.1, -0.62); ctx.quadraticCurveTo(-0.1, -0.85, 0, -0.62 - 0.38 * fl); ctx.quadraticCurveTo(0.1, -0.85, 0.1, -0.62); ctx.fill();
      ctx.restore();
    }
  };

  // Pilares: desenhados "em pé" (desfazendo a inclinação), ordenados por y com os personagens.
  Art.drawPillar = function (ctx, p) {
    const T = C.TILT, r = p.r, ry = r * T, h = 1.6;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath(); ctx.ellipse(0.35, 0.25, r * 1.15, r * 0.85, 0.3, 0, TAU); ctx.fill();
    ctx.scale(1, 1 / T);
    // base larga
    ctx.fillStyle = '#6e6250';
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.12, ry * 1.12, 0, 0, Math.PI); ctx.lineTo(-r * 1.12, -0.25); ctx.ellipse(0, -0.25, r * 1.12, ry * 1.12, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    // fuste com sombreamento cilíndrico
    const gr = ctx.createLinearGradient(-r, 0, r, 0);
    gr.addColorStop(0, '#c8bca4'); gr.addColorStop(0.35, '#a89a80'); gr.addColorStop(1, '#5e5242');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.ellipse(0, -0.25, r, ry, 0, 0, Math.PI); ctx.lineTo(-r, -h); ctx.ellipse(0, -h, r, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    // caneluras
    ctx.strokeStyle = 'rgba(50,40,30,0.35)'; ctx.lineWidth = 0.05;
    for (let i = -3; i <= 3; i++) {
      const xx = (i / 3.6) * r, yy = Math.sqrt(Math.max(0, 1 - (xx / r) ** 2)) * ry;
      ctx.beginPath(); ctx.moveTo(xx, -h + yy + 0.1); ctx.lineTo(xx, -0.25 + yy - 0.05); ctx.stroke();
    }
    // runa brilhante
    ctx.fillStyle = 'rgba(160,130,255,0.55)';
    ctx.beginPath(); ctx.moveTo(-0.15, -h * 0.55); ctx.lineTo(0, -h * 0.68); ctx.lineTo(0.15, -h * 0.55); ctx.lineTo(0, -h * 0.42); ctx.closePath(); ctx.fill();
    // capitel
    ctx.fillStyle = '#7e705c';
    ctx.beginPath(); ctx.ellipse(0, -h, r * 1.15, ry * 1.15, 0, 0, Math.PI); ctx.lineTo(-r * 1.15, -h - 0.25); ctx.ellipse(0, -h - 0.25, r * 1.15, ry * 1.15, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    const top = ctx.createRadialGradient(-r * 0.3, -h - 0.35, 0.1, 0, -h - 0.25, r * 1.2);
    top.addColorStop(0, '#e4d8bc'); top.addColorStop(1, '#a8987a');
    ctx.fillStyle = top;
    ctx.beginPath(); ctx.ellipse(0, -h - 0.25, r * 1.15, ry * 1.15, 0, 0, TAU); ctx.fill();
    ctx.restore();
  };

  Art.drawOrb = function (ctx, g, orb) {
    if (orb.state !== 'alive') return;
    const t = g.clock;
    const fl = 1 + Math.sin(t * 3) * 0.05;
    ctx.save();
    ctx.translate(orb.x, orb.y); ctx.scale(1, 1 / C.TILT);
    ctx.globalCompositeOperation = 'lighter';
    Art.glow(ctx, 0, -0.7, 2, '#b48cff', 0.35);
    ctx.globalCompositeOperation = 'source-over';
    ctx.translate(0, -0.8 + Math.sin(t * 2) * 0.08);
    ctx.scale(fl, fl);
    ctx.fillStyle = orb.flash > 0 ? '#ffffff' : '#a77cf2';
    ctx.beginPath(); ctx.moveTo(0, -orb.r); ctx.lineTo(orb.r * 0.75, 0); ctx.lineTo(0, orb.r); ctx.lineTo(-orb.r * 0.75, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.moveTo(0, -orb.r); ctx.lineTo(orb.r * 0.3, -0.1); ctx.lineTo(-orb.r * 0.3, -0.1); ctx.closePath(); ctx.fill();
    ctx.restore();
    // vida do orb
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 0.12;
    ctx.beginPath(); ctx.arc(orb.x, orb.y, 1.2, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#d8c4ff';
    ctx.beginPath(); ctx.arc(orb.x, orb.y, 1.2, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, orb.hp / orb.maxHp)); ctx.stroke();
  };

  Art.drawCapsule = function (ctx, g, c) {
    if (!c.active) return;
    const b = Math.sin(g.clock * 3) * 0.08;
    Art.glow(ctx, c.x, c.y, 1.1, '#7dffa0', 0.4);
    ctx.save();
    ctx.translate(c.x, c.y); ctx.scale(1, 1 / C.TILT);
    ctx.translate(0, -0.45 + b);
    ctx.fillStyle = '#f4f4f4'; ctx.strokeStyle = '#2a5d36'; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.roundRect(-0.45, -0.25, 0.9, 0.5, 0.25); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3ecf6a';
    ctx.beginPath(); ctx.roundRect(-0.45, -0.25, 0.45, 0.5, [0.25, 0, 0, 0.25]); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(-0.3, -0.04, 0.2, 0.08); ctx.fillRect(-0.24, -0.1, 0.08, 0.2);
    ctx.restore();
  };

  Art.drawRing = function (ctx, g) {
    if (g.ringR >= C.ARENA_R - 0.01) {
      // aviso nos 5 s antes
      if (g.state === 'fight' && g.roundTime > C.RING_START - 5) {
        ctx.strokeStyle = `rgba(200,90,255,${0.4 + Math.sin(g.clock * 10) * 0.3})`;
        ctx.lineWidth = 0.15;
        ctx.beginPath(); ctx.arc(0, 0, C.ARENA_R - 0.1, 0, TAU); ctx.stroke();
      }
      return;
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(-60, -60, 120, 120);
    ctx.arc(0, 0, g.ringR, 0, TAU, true);
    ctx.fillStyle = 'rgba(120,40,170,0.33)';
    ctx.fill('evenodd');
    ctx.strokeStyle = '#d07bff';
    ctx.lineWidth = 0.15;
    ctx.beginPath(); ctx.arc(0, 0, g.ringR, 0, TAU); ctx.stroke();
    ctx.restore();
  };
})(window.PR);
