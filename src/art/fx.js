// Arte de projéteis, áreas no chão, feixes e avisos (telegraphs). Espaço do mundo, em metros.
(function (PR) {
  const Art = PR.Art;
  const U = PR.U;
  const TAU = Math.PI * 2;

  function glow(ctx, x, y, r, color, a = 0.5) {
    const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, U.hexA(color, a));
    gr.addColorStop(1, U.hexA(color, 0));
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  Art.glow = glow;

  function bolt(ctx, x1, y1, x2, y2, jag, segs, color, width) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    for (let i = 1; i < segs; i++) {
      const k = i / segs, o = (Math.random() - 0.5) * jag;
      ctx.lineTo(x1 + dx * k + nx * o, y1 + dy * k + ny * o);
    }
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.stroke();
  }
  Art.bolt = bolt;

  // ------------------------------------------------------------------ projéteis
  const proj = {
    spark(ctx, p) {
      const a = Math.atan2(p.vy, p.vx);
      glow(ctx, p.x, p.y, 0.5, '#ffe14a', 0.5);
      bolt(ctx, p.x - Math.cos(a) * 0.6, p.y - Math.sin(a) * 0.6, p.x + Math.cos(a) * 0.15, p.y + Math.sin(a) * 0.15, 0.25, 4, '#fff8b0', 0.08);
    },
    eball(ctx, p, t) {
      glow(ctx, p.x, p.y, p.r * 2.4, '#ffe14a', 0.6);
      ctx.fillStyle = '#fff7c2'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.75, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffd000'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * TAU;
        bolt(ctx, p.x, p.y, p.x + Math.cos(a) * p.r * 1.6, p.y + Math.sin(a) * p.r * 1.6, 0.2, 3, '#fffbe0', 0.04);
      }
    },
    ember(ctx, p) {
      const a = Math.atan2(p.vy, p.vx);
      for (let i = 4; i >= 0; i--) {
        const k = i * 0.12;
        ctx.fillStyle = i === 0 ? '#fff0a0' : U.hexA(i < 2 ? '#ffb347' : '#ff5a1a', 0.8 - i * 0.15);
        ctx.beginPath(); ctx.arc(p.x - Math.cos(a) * k, p.y - Math.sin(a) * k, p.r * (1 - i * 0.12), 0, TAU); ctx.fill();
      }
      glow(ctx, p.x, p.y, 0.6, '#ff7a2a', 0.35);
    },
    firespin(ctx, p, t) {
      glow(ctx, p.x, p.y, 0.7, '#ff7a2a', 0.4);
      ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 0.1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, t * 12, t * 12 + 4.5); ctx.stroke();
      ctx.strokeStyle = '#ff5a1a';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.6, -t * 14, -t * 14 + 4); ctx.stroke();
    },
    fireblast(ctx, p, t) {
      glow(ctx, p.x, p.y, 1.6, '#ff7a2a', 0.55);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * 5);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5, rr = i % 2 ? p.r * 0.5 : p.r * 1.3;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fillStyle = '#ff6a1a'; ctx.fill();
      ctx.scale(0.55, 0.55); ctx.fillStyle = '#ffe08a'; ctx.fill();
      ctx.restore();
    },
    water(ctx, p) {
      const a = Math.atan2(p.vy, p.vx);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a);
      ctx.fillStyle = 'rgba(80,170,255,0.85)';
      ctx.beginPath(); ctx.ellipse(-0.15, 0, 0.42, 0.16, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(220,245,255,0.9)';
      ctx.beginPath(); ctx.ellipse(-0.05, -0.04, 0.18, 0.06, 0, 0, TAU); ctx.fill();
      ctx.restore();
    },
    bubble(ctx, p, t) {
      const r = p.r * (1 + Math.sin(t * 12 + p.angle * 5) * 0.08);
      ctx.fillStyle = 'rgba(140,210,255,0.35)'; ctx.strokeStyle = 'rgba(200,240,255,0.95)'; ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x - r * 0.35, p.y - r * 0.35, r * 0.22, 0, TAU); ctx.fill();
    },
    pulse(ctx, p, t) {
      glow(ctx, p.x, p.y, 0.8, '#41a6ff', 0.5);
      for (let i = 0; i < 3; i++) {
        const k = ((t * 3 + i / 3) % 1);
        ctx.strokeStyle = `rgba(180,225,255,${1 - k})`; ctx.lineWidth = 0.06;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + k), 0, TAU); ctx.stroke();
      }
    },
    leaf(ctx, p, t) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * 20);
      ctx.fillStyle = '#5fd36a'; ctx.strokeStyle = '#2f7a35'; ctx.lineWidth = 0.03;
      ctx.beginPath(); ctx.moveTo(-0.22, 0); ctx.quadraticCurveTo(0, -0.14, 0.22, 0); ctx.quadraticCurveTo(0, 0.14, -0.22, 0); ctx.fill(); ctx.stroke();
      ctx.restore();
    },
    seed(ctx, p, t) {
      glow(ctx, p.x, p.y, 0.55, '#53d162', 0.35);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * 8);
      ctx.fillStyle = '#a8794a'; ctx.strokeStyle = '#4c331a'; ctx.lineWidth = 0.03;
      ctx.beginPath(); ctx.ellipse(0, 0, 0.2, 0.14, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6fd36a'; ctx.beginPath(); ctx.ellipse(0.12, -0.08, 0.08, 0.04, -0.6, 0, TAU); ctx.fill();
      ctx.restore();
    },
    shadow(ctx, p, t) {
      glow(ctx, p.x, p.y, 0.55, '#9a6ff0', 0.5);
      ctx.fillStyle = '#2a1a40'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      ctx.fillStyle = '#b48cff'; ctx.beginPath(); ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.35, 0, TAU); ctx.fill();
    },
    shadowball(ctx, p, t) {
      glow(ctx, p.x, p.y, p.r * 2.4, '#7a4fd0', 0.6);
      ctx.fillStyle = '#1e1030'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#c9a8ff'; ctx.lineWidth = 0.06;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.5 + i * 0.22), t * (6 + i * 3), t * (6 + i * 3) + 2.4); ctx.stroke(); }
    },
    hypno(ctx, p, t) {
      glow(ctx, p.x, p.y, p.r * 2.2, '#ff8ad8', 0.4);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * 9);
      ctx.strokeStyle = '#ffd1f2'; ctx.lineWidth = 0.07; ctx.beginPath();
      for (let i = 0; i < 40; i++) { const a = i * 0.45, r = (i / 40) * p.r; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.stroke(); ctx.restore();
    },
    rock(ctx, p, t) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * 10);
      Art.poly(ctx, [[-p.r, -p.r * 0.4], [-p.r * 0.3, -p.r], [p.r * 0.8, -p.r * 0.6], [p.r, p.r * 0.3], [0, p.r], [-p.r * 0.8, p.r * 0.6]], '#9c8a6a', '#4e4232', 0.04);
      ctx.restore();
    },
    boulder(ctx, p, t) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * 6);
      Art.ell(ctx, 0, 0, p.r, p.r * 0.92, '#8f7d5c', '#3f3526', 0.06);
      ctx.strokeStyle = 'rgba(60,50,35,0.6)'; ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.moveTo(-p.r * 0.5, -p.r * 0.2); ctx.lineTo(0, 0.1); ctx.lineTo(p.r * 0.4, -p.r * 0.4); ctx.stroke();
      ctx.restore();
    },
    psy(ctx, p, t) {
      glow(ctx, p.x, p.y, 0.6, '#ff6fb0', 0.55);
      ctx.fillStyle = '#ffd6ea'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.7, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ff6fb0'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + Math.sin(t * 20) * 0.2), 0, TAU); ctx.stroke();
    },
    gust(ctx, p, t) {
      const a = Math.atan2(p.vy, p.vx);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a);
      ctx.strokeStyle = 'rgba(235,245,255,0.9)'; ctx.lineWidth = 0.07; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-0.2 - i * 0.15, 0, p.r * (1 - i * 0.2), -1.1, 1.1); ctx.stroke(); }
      ctx.restore();
    },
    orb(ctx, p) { glow(ctx, p.x, p.y, p.r * 2, p.color, 0.6); },
  };

  // Projéteis voam um pouco acima do chão (com sombra), como numa câmera inclinada.
  const LIFT = 0.45;
  Art.drawProjectile = function (ctx, g, p) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.9 + 0.08, p.r * 0.6 + 0.05, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(0, -LIFT);
    (proj[p.art] || proj.orb)(ctx, p, g.clock);
    ctx.restore();
  };

  // ------------------------------------------------------------------ áreas no chão
  function conePath(ctx, x, y, ang, r, half) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, ang - half, ang + half); ctx.closePath();
  }
  function linePath(ctx, ax, ay, bx, by, w) {
    const a = Math.atan2(by - ay, bx - ax), l = Math.hypot(bx - ax, by - ay);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(a);
    ctx.beginPath(); ctx.rect(0, -w / 2, l, w);
    ctx.restore();
  }

  const zones = {
    waveCone(ctx, z) {
      const k = z.t / z.life;
      conePath(ctx, z.x, z.y, z.angle, z.r * (0.4 + k * 0.6), z.half);
      ctx.fillStyle = `rgba(255,230,80,${0.45 * (1 - k)})`; ctx.fill();
      for (let i = 0; i < 4; i++) {
        const a = z.angle + U.rand(-z.half, z.half), r = z.r * (0.4 + k * 0.6);
        bolt(ctx, z.x, z.y, z.x + Math.cos(a) * r, z.y + Math.sin(a) * r, 0.5, 5, `rgba(255,250,200,${1 - k})`, 0.05);
      }
    },
    thunderMark(ctx, z, g) {
      if (!z.triggered) {
        const k = z.t / z.delay;
        ctx.fillStyle = 'rgba(255,225,74,0.12)';
        ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,225,74,0.28)';
        ctx.beginPath(); ctx.arc(z.x, z.y, z.r * k, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 0.08;
        ctx.setLineDash([0.4, 0.25]);
        ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const k = (z.t - z.delay) / z.life;
        ctx.fillStyle = `rgba(255,250,200,${0.7 * (1 - k)})`;
        ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
        for (let i = 0; i < 3; i++) bolt(ctx, z.x + U.rand(-0.4, 0.4), z.y - 14, z.x + U.rand(-0.3, 0.3), z.y, 1.4, 12, `rgba(255,255,230,${1 - k})`, 0.22 - i * 0.05);
      }
    },
    fireGround(ctx, z, g) {
      const fade = Math.min(1, (z.life - z.t) / 0.4);
      ctx.globalAlpha = fade;
      if (z.shape === 'cone') conePath(ctx, z.x, z.y, z.angle, z.r, z.half);
      else { ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); }
      ctx.fillStyle = 'rgba(255,110,30,0.22)'; ctx.fill();
      if (Math.random() < 0.6) {
        const a = z.shape === 'cone' ? z.angle + U.rand(-z.half, z.half) : U.rand(0, TAU);
        const r = U.rand(0.6, z.r);
        g.particle({ x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r, vy: -1.4, color: U.pick(['#ff7a2a', '#ffb347', '#ff5a1a']), life: 0.4, size: 0.13 });
      }
      ctx.globalAlpha = 1;
    },
    fireTrail(ctx, z, g) {
      const fade = Math.min(1, (z.life - z.t) / 0.4);
      ctx.globalAlpha = fade;
      linePath(ctx, z.ax, z.ay, z.bx, z.by, z.width);
      ctx.fillStyle = 'rgba(255,110,30,0.28)'; ctx.fill();
      if (Math.random() < 0.7) {
        const k = Math.random();
        g.particle({ x: U.lerp(z.ax, z.bx, k) + U.rand(-0.3, 0.3), y: U.lerp(z.ay, z.by, k) + U.rand(-0.3, 0.3), vy: -1.4, color: U.pick(['#ff7a2a', '#ffb347']), life: 0.4, size: 0.13 });
      }
      ctx.globalAlpha = 1;
    },
    smoke(ctx, z, g) {
      const fade = Math.min(1, (z.life - z.t) / 0.5, z.t / 0.2);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + z.t * 0.4, r = z.r * 0.55;
        ctx.fillStyle = `rgba(150,150,160,${0.3 * fade})`;
        ctx.beginPath(); ctx.arc(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r, z.r * 0.55, 0, TAU); ctx.fill();
      }
    },
    fireRing(ctx, z, g) {
      const n = Math.max(8, Math.round(z.r * 10));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + g.clock * 3;
        const fx = z.x + Math.cos(a) * z.r, fy = z.y + Math.sin(a) * z.r * 0.8;
        const h = 0.25 + Math.sin(g.clock * 20 + i) * 0.08;
        ctx.fillStyle = i % 2 ? '#ff6a1a' : '#ffb347';
        ctx.beginPath(); ctx.moveTo(fx - 0.1, fy); ctx.lineTo(fx, fy - h); ctx.lineTo(fx + 0.1, fy); ctx.fill();
      }
    },
    explosion(ctx, z) {
      const k = z.t / z.life;
      glow(ctx, z.x, z.y, z.r * (0.6 + k * 0.6), '#ff7a2a', 0.8 * (1 - k));
      ctx.strokeStyle = `rgba(255,220,140,${1 - k})`; ctx.lineWidth = 0.12;
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r * (0.5 + k * 0.6), 0, TAU); ctx.stroke();
    },
    synthesis(ctx, z) {
      const k = z.t / z.life;
      ctx.strokeStyle = `rgba(168,255,138,${1 - k})`; ctx.lineWidth = 0.1;
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r * k, 0, TAU); ctx.stroke();
    },
    sleepPowder(ctx, z, g) {
      if (!z.triggered) {
        const k = z.t / z.delay;
        ctx.fillStyle = 'rgba(217,179,255,0.14)'; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(217,179,255,0.3)'; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * k, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#d9b3ff'; ctx.lineWidth = 0.07; ctx.setLineDash([0.35, 0.25]);
        ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      } else {
        const k = (z.t - z.delay) / z.life;
        ctx.fillStyle = `rgba(230,200,255,${0.4 * (1 - k)})`; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
        if (Math.random() < 0.8) {
          const a = U.rand(0, TAU), r = U.rand(0, z.r);
          g.particle({ x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r, vy: -0.6, color: '#f0dcff', life: 0.6, size: 0.08 });
        }
      }
    },
  };

  // Marca no chão que enche até explodir (usada por várias ultimates e por Magnitude).
  function marker(ctx, z, color, burst) {
    if (!z.triggered && z.delay) {
      const k = Math.min(1, z.t / z.delay);
      ctx.fillStyle = U.hexA(color, 0.13); ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
      ctx.fillStyle = U.hexA(color, 0.28); ctx.beginPath(); ctx.arc(z.x, z.y, z.r * k, 0, TAU); ctx.fill();
      ctx.strokeStyle = U.hexA(color, 0.9); ctx.lineWidth = 0.08; ctx.setLineDash([0.4, 0.25]);
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      return false;
    }
    const k = Math.min(1, (z.t - (z.delay || 0)) / z.life);
    burst(k);
    return true;
  }
  Object.assign(zones, {
    nightmare(ctx, z, g) {
      marker(ctx, z, '#9a6ff0', (k) => {
        glow(ctx, z.x, z.y, z.r * 1.1, '#5a2fa0', 0.8 * (1 - k));
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + g.clock * 2, r = z.r * (0.3 + k * 0.6);
          ctx.fillStyle = `rgba(40,15,70,${0.7 * (1 - k)})`;
          ctx.beginPath(); ctx.arc(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r, 0.5, 0, TAU); ctx.fill();
        }
      });
    },
    psychicMark(ctx, z, g) {
      marker(ctx, z, '#ff6fb0', (k) => {
        glow(ctx, z.x, z.y, z.r * 1.2, '#ff6fb0', 0.85 * (1 - k));
        ctx.strokeStyle = `rgba(255,220,240,${1 - k})`; ctx.lineWidth = 0.14;
        ctx.beginPath(); ctx.arc(z.x, z.y, z.r * (0.4 + k * 0.7), 0, TAU); ctx.stroke();
      });
    },
    rockfall(ctx, z, g) {
      if (!z.triggered && z.delay) {
        marker(ctx, z, '#c4a75a', () => {});
        const k = z.t / z.delay, h = (1 - k) * 9;
        ctx.save(); ctx.translate(z.x, z.y - h);
        Art.poly(ctx, [[-z.r * 0.6, -0.2], [-0.2, -z.r * 0.6], [z.r * 0.5, -z.r * 0.4], [z.r * 0.6, 0.2], [0, z.r * 0.5]], '#8f7d5c', '#3f3526', 0.06);
        ctx.restore();
        return;
      }
      const k = (z.t - z.delay) / z.life;
      ctx.fillStyle = `rgba(110,90,60,${0.6 * (1 - k)})`; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * (0.6 + k * 0.5), 0, TAU); ctx.fill();
      if (z.t - z.delay < 0.05) for (let i = 0; i < 8; i++) { const a = U.rand(0, TAU), sp = U.rand(2, 5); g.particle({ x: z.x, y: z.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: U.pick(['#8f7d5c', '#b8a47e']), life: 0.5, size: 0.16, glow: false }); }
    },
    quake(ctx, z, g) {
      marker(ctx, z, '#c4a75a', (k) => {
        ctx.strokeStyle = `rgba(90,70,40,${1 - k})`; ctx.lineWidth = 0.08;
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU; ctx.beginPath(); ctx.moveTo(z.x, z.y);
          ctx.lineTo(z.x + Math.cos(a + 0.2) * z.r * 0.5, z.y + Math.sin(a + 0.2) * z.r * 0.5); ctx.lineTo(z.x + Math.cos(a) * z.r, z.y + Math.sin(a) * z.r); ctx.stroke();
        }
        ctx.fillStyle = `rgba(160,130,80,${0.35 * (1 - k)})`; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
      });
    },
    slash(ctx, z) {
      const k = z.t / z.life;
      ctx.strokeStyle = U.hexA(z.color || '#ffffff', 1 - k); ctx.lineWidth = 0.18 * (1 - k * 0.5); ctx.lineCap = 'round';
      const a0 = z.angle - z.half, sweep = z.half * 2 * Math.min(1, k * 2.5);
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r * 0.85, a0, a0 + sweep); ctx.stroke();
      ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * 0.6, a0, a0 + sweep); ctx.stroke();
    },
    shockwave(ctx, z) {
      const k = z.t / z.life;
      ctx.strokeStyle = `rgba(240,215,160,${1 - k})`; ctx.lineWidth = 0.2 * (1 - k);
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r * (0.3 + k), 0, TAU); ctx.stroke();
    },
    psywave(ctx, z) {
      const k = z.t / z.life;
      for (let i = 0; i < 3; i++) {
        const kk = Math.min(1, k + i * 0.15);
        ctx.strokeStyle = `rgba(255,140,200,${(1 - kk) * 0.9})`; ctx.lineWidth = 0.1;
        ctx.beginPath(); ctx.arc(z.x, z.y, z.r * kk, z.angle - z.half, z.angle + z.half); ctx.stroke();
      }
      conePath(ctx, z.x, z.y, z.angle, z.r * k, z.half); ctx.fillStyle = `rgba(255,111,176,${0.18 * (1 - k)})`; ctx.fill();
    },
    whirl(ctx, z, g) {
      const k = z.t / z.life;
      ctx.strokeStyle = `rgba(230,240,255,${0.8 * (1 - k)})`; ctx.lineWidth = 0.08;
      for (let i = 0; i < 4; i++) { const a = g.clock * 10 + i * 1.57; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * (0.4 + i * 0.17), a, a + 2); ctx.stroke(); }
    },
    sand(ctx, z, g) {
      const k = z.t / z.life;
      conePath(ctx, z.x, z.y, z.angle, z.r * Math.min(1, k * 2), z.half);
      ctx.fillStyle = `rgba(217,195,138,${0.35 * (1 - k)})`; ctx.fill();
      if (Math.random() < 0.8) { const a = z.angle + U.rand(-z.half, z.half), sp = U.rand(5, 9); g.particle({ x: z.x, y: z.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: U.pick(['#d9c38a', '#b8a06a']), life: 0.4, size: 0.1, glow: false }); }
    },
    hurricane(ctx, z, g) {
      const fade = Math.min(1, (z.life - z.t) / 0.3, z.t / 0.15);
      ctx.fillStyle = `rgba(200,220,255,${0.15 * fade})`; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.09;
      for (let i = 0; i < 5; i++) {
        const a = g.clock * 12 + i * 1.26, r = z.r * (0.25 + i * 0.16);
        ctx.strokeStyle = `rgba(240,248,255,${0.85 * fade})`;
        ctx.beginPath(); ctx.arc(z.x, z.y - i * 0.18, r, a, a + 2.4); ctx.stroke();
      }
    },
  });

  // áreas dos moldes (src/characters/kit.js): desenho simples no chão; o 3D faz o resto
  zones.fxcone = function (ctx, z) {
    const k = z.t / z.life;
    conePath(ctx, z.x, z.y, z.angle, z.r, z.half);
    ctx.fillStyle = U.hexA(z.color, 0.3 * (1 - k)); ctx.fill();
  };
  zones.fxring = function (ctx, z) {
    if (z.t < z.delay) return;
    const k = (z.t - z.delay) / z.life;
    ctx.strokeStyle = U.hexA(z.color, 0.8 * (1 - k)); ctx.lineWidth = 0.18;
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r * (0.5 + 0.5 * k), 0, TAU); ctx.stroke();
  };
  zones.fxmark = function (ctx, z, g) {
    if (z.t >= z.delay) return;
    const k = z.t / Math.max(0.01, z.delay);
    ctx.fillStyle = U.hexA(z.color, 0.12 + 0.12 * k); ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
    ctx.strokeStyle = U.hexA(z.color, 0.9); ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke();
    ctx.fillStyle = U.hexA(z.color, 0.3); ctx.beginPath(); ctx.arc(z.x, z.y, z.r * k, 0, TAU); ctx.fill();
  };
  zones.fxfield = function (ctx, z, g) {
    const fade = Math.min(1, (z.life - z.t) / 0.4, z.t / 0.2);
    const gr = ctx.createRadialGradient(z.x, z.y, z.r * 0.2, z.x, z.y, z.r);
    gr.addColorStop(0, U.hexA(z.color, 0.32 * fade)); gr.addColorStop(1, U.hexA(z.color, 0.08 * fade));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
    ctx.strokeStyle = U.hexA(z.color, 0.6 * fade); ctx.lineWidth = 0.06; ctx.setLineDash([0.4, 0.25]);
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r, g.clock * 0.6, g.clock * 0.6 + TAU); ctx.stroke(); ctx.setLineDash([]);
  };

  Art.drawZone = function (ctx, g, z) {
    const fn = zones[z.art];
    if (fn) fn(ctx, z, g);
  };

  // ------------------------------------------------------------------ feixes
  const beams = {
    vine(ctx, b) {
      const k = b.t / b.life;
      ctx.strokeStyle = `rgba(60,150,70,${1 - k * 0.5})`; ctx.lineWidth = 0.14; ctx.lineCap = 'round';
      const sx = b.owner.x, sy = b.owner.y - 0.4;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      const mx = (sx + b.bx) / 2, my = (sy + b.by) / 2 - 0.4;
      ctx.quadraticCurveTo(mx, my, b.bx, b.by); ctx.stroke();
      ctx.strokeStyle = '#8fe08a'; ctx.lineWidth = 0.05; ctx.stroke();
    },
    solar(ctx, b) {
      const k = b.t / b.life;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.angle);
      ctx.fillStyle = `rgba(255,255,190,${0.75 * (1 - k)})`;
      ctx.fillRect(0, -b.width / 2 * (1 - k * 0.5), b.len, b.width * (1 - k * 0.5));
      ctx.fillStyle = `rgba(255,255,255,${1 - k})`;
      ctx.fillRect(0, -b.width / 6, b.len, b.width / 3);
      ctx.restore();
    },
  };

  beams.psybeam = function (ctx, b) {
    const k = b.t / b.life;
    ctx.save(); ctx.translate(b.x, b.y - 0.45); ctx.rotate(b.angle);
    const w = b.width * (1 - k * 0.6);
    ctx.fillStyle = `rgba(255,111,176,${0.6 * (1 - k)})`; ctx.fillRect(0, -w / 2, b.len, w);
    ctx.fillStyle = `rgba(255,235,250,${1 - k})`; ctx.fillRect(0, -w / 6, b.len, w / 3);
    for (let x = 0.5; x < b.len; x += 0.9) { ctx.strokeStyle = `rgba(255,200,240,${1 - k})`; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.ellipse(x, 0, 0.12, w * 0.7, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
  };

  beams.fxbeam = function (ctx, b) {
    const k = b.t / b.life;
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.angle);
    ctx.fillStyle = U.hexA(b.color, 0.35 * (1 - k)); ctx.fillRect(0, -b.width / 2, b.len, b.width);
    ctx.restore();
  };
  Art.drawBeam = function (ctx, g, b) { const fn = beams[b.art]; if (fn) fn(ctx, b); };

  // Efeitos de canalização (lança-chamas, hidro bomba) e avisos de conjuração.
  Art.drawChannel = function (ctx, g, f) {
    const ch = f.channel;
    if (!ch) return;
    if (ch.art === 'beam' || ch.art === 'cone') {
      const col = PR.Types.colors[ch.el] || '#fff';
      if (ch.art === 'beam') {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.aim);
        ctx.fillStyle = U.hexA(col, 0.3); ctx.fillRect(0.3, -ch.width / 2, ch.len, ch.width);
        ctx.restore();
      } else {
        conePath(ctx, f.x, f.y, f.aim, ch.len * Math.min(1, ch.t / 0.15), ch.half);
        ctx.fillStyle = U.hexA(col, 0.16); ctx.fill();
      }
      if (!PR.View3D || !PR.View3D.active) {
        for (let i = 0; i < 3; i++) {
          const a = f.aim + (ch.art === 'cone' ? U.rand(-ch.half, ch.half) * 0.8 : 0), sp = U.rand(8, 12);
          g.particle({ x: f.x + Math.cos(a) * 0.5, y: f.y + Math.sin(a) * 0.5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: col, life: ch.len / 11, size: U.rand(0.12, 0.22) });
        }
      }
    } else if (ch.art === 'flamethrower') {
      const r = ch.len * Math.min(1, ch.t / 0.15);
      conePath(ctx, f.x, f.y, f.aim, r, ch.half);
      ctx.fillStyle = 'rgba(255,120,30,0.16)'; ctx.fill();
      for (let i = 0; i < 5; i++) {
        const a = f.aim + U.rand(-ch.half, ch.half) * 0.8, sp = U.rand(6, 10);
        g.particle({ x: f.x + Math.cos(a) * 0.5, y: f.y + Math.sin(a) * 0.5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: U.pick(['#ff5a1a', '#ff9a2a', '#ffd36b']), life: 0.45, size: U.rand(0.12, 0.24) });
      }
    } else if (ch.art === 'hydro') {
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.aim);
      const w = ch.width * (0.85 + Math.sin(g.clock * 40) * 0.08);
      ctx.fillStyle = 'rgba(65,166,255,0.55)'; ctx.fillRect(0.3, -w / 2, ch.len, w);
      ctx.fillStyle = 'rgba(220,245,255,0.8)'; ctx.fillRect(0.3, -w / 6, ch.len, w / 3);
      ctx.restore();
      if (Math.random() < 0.8) {
        const k = Math.random() * ch.len;
        g.particle({ x: f.x + Math.cos(f.aim) * k, y: f.y + Math.sin(f.aim) * k, vx: U.rand(-2, 2), vy: U.rand(-2, 2), color: '#bfe6ff', life: 0.3, size: 0.1 });
      }
    }
  };

  Art.drawTelegraph = function (ctx, g, f) {
    const c = f.casting;
    if (!c || !c.ab.telegraph) return;
    const tg = c.ab.telegraph, color = PR.Types.colors[f.def.type] || '#fff';
    const k = c.t / c.total;
    ctx.save();
    if (tg.shape === 'line') {
      ctx.translate(f.x, f.y); ctx.rotate(f.aim);
      ctx.fillStyle = U.hexA(color, 0.15); ctx.fillRect(0, -tg.width / 2, tg.len, tg.width);
      ctx.fillStyle = U.hexA(color, 0.3); ctx.fillRect(0, -tg.width / 2, tg.len * k, tg.width);
      ctx.strokeStyle = U.hexA(color, 0.8); ctx.lineWidth = 0.05; ctx.strokeRect(0, -tg.width / 2, tg.len, tg.width);
    } else if (tg.shape === 'circle') {
      const c = tg.self ? { x: f.x, y: f.y } : g.aimPoint(f, tg.range || 9);
      ctx.fillStyle = U.hexA(color, 0.15); ctx.beginPath(); ctx.arc(c.x, c.y, tg.r, 0, TAU); ctx.fill();
      ctx.fillStyle = U.hexA(color, 0.3); ctx.beginPath(); ctx.arc(c.x, c.y, tg.r * k, 0, TAU); ctx.fill();
      ctx.strokeStyle = U.hexA(color, 0.85); ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(c.x, c.y, tg.r, 0, TAU); ctx.stroke();
    } else if (tg.shape === 'cone') {
      conePath(ctx, f.x, f.y, f.aim, tg.len, tg.half);
      ctx.fillStyle = U.hexA(color, 0.22); ctx.fill();
      ctx.strokeStyle = U.hexA(color, 0.8); ctx.lineWidth = 0.05; ctx.stroke();
    }
    ctx.restore();
  };
})(window.PR);
