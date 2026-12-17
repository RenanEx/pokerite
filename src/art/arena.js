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

  function buildFloor() {
    const R = C.ARENA_R;
    const size = Math.ceil((R + MARGIN) * 2 * PPM);
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const ctx = cv.getContext('2d');
    ctx.translate(size / 2, size / 2);
    ctx.scale(PPM, PPM);
    const rnd = seeded(7);

    // grama do lado de fora
    ctx.fillStyle = '#2f6b3a';
    ctx.fillRect(-R - MARGIN, -R - MARGIN, (R + MARGIN) * 2, (R + MARGIN) * 2);
    for (let i = 0; i < 900; i++) {
      const x = (rnd() - 0.5) * (R + MARGIN) * 2, y = (rnd() - 0.5) * (R + MARGIN) * 2;
      ctx.fillStyle = rnd() < 0.5 ? 'rgba(80,150,80,0.5)' : 'rgba(30,80,40,0.5)';
      ctx.beginPath(); ctx.ellipse(x, y, 0.15 + rnd() * 0.3, 0.08 + rnd() * 0.12, rnd() * 3, 0, TAU); ctx.fill();
    }
    // árvores
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU + rnd() * 0.15, r = R + 3 + rnd() * 4;
      const x = Math.cos(a) * r, y = Math.sin(a) * r, s = 1.4 + rnd() * 1.2;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x + 0.4, y + 0.5, s, s * 0.8, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#25562f'; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
      ctx.fillStyle = '#367a3f'; ctx.beginPath(); ctx.arc(x - s * 0.25, y - s * 0.25, s * 0.65, 0, TAU); ctx.fill();
      ctx.fillStyle = '#4c9a52'; ctx.beginPath(); ctx.arc(x - s * 0.4, y - s * 0.4, s * 0.3, 0, TAU); ctx.fill();
    }

    // muro externo
    ctx.fillStyle = '#7d7466';
    ctx.beginPath(); ctx.arc(0, 0, R + 0.9, 0, TAU); ctx.fill();
    ctx.fillStyle = '#958b7b';
    ctx.beginPath(); ctx.arc(0, 0, R + 0.55, 0, TAU); ctx.fill();

    // chão de pedra clara
    const gr = ctx.createRadialGradient(0, 0, 2, 0, 0, R);
    gr.addColorStop(0, '#e3dac6');
    gr.addColorStop(1, '#cfc4ab');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();

    // ladrilhos em anéis
    ctx.strokeStyle = 'rgba(120,105,80,0.28)';
    ctx.lineWidth = 0.05;
    for (let r = 3; r < R; r += 2.4) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
    for (let r = 3; r < R; r += 2.4) {
      const n = Math.round(r * 2.2);
      const off = rnd() * TAU;
      for (let i = 0; i < n; i++) {
        const a = off + (i / n) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a) * Math.min(R, r + 2.4), Math.sin(a) * Math.min(R, r + 2.4));
        ctx.stroke();
      }
    }
    // manchas e rachaduras
    for (let i = 0; i < 120; i++) {
      const a = rnd() * TAU, r = rnd() * R;
      ctx.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '90,70,40'},0.06)`;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 0.3 + rnd() * 0.9, 0.2 + rnd() * 0.5, rnd() * 3, 0, TAU); ctx.fill();
    }

    // linha do meio e círculo central (estilo quadra de ginásio)
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 0.12;
    ctx.beginPath(); ctx.moveTo(0, -R); ctx.lineTo(0, R); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, TAU); ctx.stroke();
    // plataforma do orb
    ctx.fillStyle = '#b9a9d6';
    ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#7c6aa6'; ctx.lineWidth = 0.12;
    ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 1.0, 0, TAU); ctx.stroke();
    // símbolo de esfera no centro (genérico: círculo dividido)
    ctx.beginPath(); ctx.moveTo(-1.6, 0); ctx.lineTo(1.6, 0); ctx.stroke();

    // bases dos times
    const bases = [{ x: C.SPAWNS[0].x, c: 'rgba(79,163,255,' }, { x: C.SPAWNS[1].x, c: 'rgba(255,90,90,' }];
    for (const b of bases) {
      ctx.fillStyle = b.c + '0.18)';
      ctx.beginPath(); ctx.arc(b.x, 0, 2.2, 0, TAU); ctx.fill();
      ctx.strokeStyle = b.c + '0.6)'; ctx.lineWidth = 0.1;
      ctx.beginPath(); ctx.arc(b.x, 0, 2.2, 0, TAU); ctx.stroke();
    }
    // bases das cápsulas
    for (const c of C.CAPSULES) {
      ctx.fillStyle = 'rgba(60,140,80,0.25)';
      ctx.beginPath(); ctx.arc(c.x, c.y, 0.9, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(60,140,80,0.6)'; ctx.lineWidth = 0.06;
      ctx.beginPath(); ctx.arc(c.x, c.y, 0.9, 0, TAU); ctx.stroke();
    }
    // sombra interna da borda
    const sh = ctx.createRadialGradient(0, 0, R - 1.2, 0, 0, R);
    sh.addColorStop(0, 'rgba(0,0,0,0)');
    sh.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = sh;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();

    return { cv, size };
  }

  Art.drawArenaFloor = function (ctx) {
    if (!cache) cache = buildFloor();
    const half = cache.size / 2 / PPM;
    ctx.drawImage(cache.cv, -half, -half, half * 2, half * 2);
  };

  // Pilares: desenhados depois dos personagens que estão "atrás" deles (ordenados por y).
  Art.drawPillar = function (ctx, p) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(p.x + 0.25, p.y + 0.3, p.r * 1.05, p.r * 0.75, 0, 0, TAU); ctx.fill();
    // corpo do pilar (cilindro visto de cima, inclinado)
    const h = 1.6;
    ctx.fillStyle = '#8f8576';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r, p.r * 0.7, 0, 0, Math.PI);
    ctx.lineTo(p.x - p.r, p.y - h);
    ctx.ellipse(p.x, p.y - h, p.r, p.r * 0.7, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,50,40,0.35)'; ctx.lineWidth = 0.05;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(p.x + i * p.r * 0.38, p.y - h + 0.3); ctx.lineTo(p.x + i * p.r * 0.38, p.y + p.r * 0.6 * Math.cos((i * 0.38 * Math.PI) / 2)); ctx.stroke(); }
    ctx.fillStyle = '#b7ad9c';
    ctx.beginPath(); ctx.ellipse(p.x, p.y - h, p.r, p.r * 0.7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#cfc6b4';
    ctx.beginPath(); ctx.ellipse(p.x - 0.15, p.y - h - 0.08, p.r * 0.7, p.r * 0.45, 0, 0, TAU); ctx.fill();
  };

  Art.drawOrb = function (ctx, g, orb) {
    if (orb.state !== 'alive') return;
    const t = g.clock;
    const fl = 1 + Math.sin(t * 3) * 0.05;
    Art.glow(ctx, orb.x, orb.y - 0.5, 1.8, '#b48cff', 0.45);
    ctx.save();
    ctx.translate(orb.x, orb.y - 0.5 + Math.sin(t * 2) * 0.08);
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
    ctx.translate(c.x, c.y - 0.35 + b);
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
