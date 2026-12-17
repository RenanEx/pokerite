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
    orb(ctx, p) { glow(ctx, p.x, p.y, p.r * 2, p.color, 0.6); },
  };

  Art.drawProjectile = function (ctx, g, p) {
    (proj[p.art] || proj.orb)(ctx, p, g.clock);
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

  Art.drawBeam = function (ctx, g, b) { const fn = beams[b.art]; if (fn) fn(ctx, b); };

  // Efeitos de canalização (lança-chamas, hidro bomba) e avisos de conjuração.
  Art.drawChannel = function (ctx, g, f) {
    const ch = f.channel;
    if (!ch) return;
    if (ch.art === 'flamethrower') {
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
    } else if (tg.shape === 'cone') {
      conePath(ctx, f.x, f.y, f.aim, tg.len, tg.half);
      ctx.fillStyle = U.hexA(color, 0.22); ctx.fill();
      ctx.strokeStyle = U.hexA(color, 0.8); ctx.lineWidth = 0.05; ctx.stroke();
    }
    ctx.restore();
  };
})(window.PR);
