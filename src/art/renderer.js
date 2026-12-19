// Desenha o estado do jogo: mundo (em metros, via câmera) e depois o HUD (em pixels).
(function (PR) {
  const Art = PR.Art;
  const C = PR.Config;
  const U = PR.U;

  const TEAM_COLORS = ['#4fa3ff', '#ff5a5a'];
  Art.TEAM_COLORS = TEAM_COLORS;

  Art.render = function (ctx, g, dpr) {
    const cam = g.camera;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#4a4a2c';
    ctx.fillRect(0, 0, cam.w, cam.h);

    const ppm = cam.ppm, ppy = ppm * C.TILT;
    ctx.setTransform(ppm * dpr, 0, 0, ppy * dpr, (cam.w / 2 - cam.x * ppm + cam.ox) * dpr, (cam.h / 2 - cam.y * ppy + cam.oy) * dpr);

    Art.drawArenaFloor(ctx);
    for (const z of g.zones) Art.drawZone(ctx, g, z);
    for (const c of g.capsules) Art.drawCapsule(ctx, g, c);
    for (const f of g.fighters) if (f.alive) { Art.drawTelegraph(ctx, g, f); Art.drawChannel(ctx, g, f); }

    if (PR.Touch && PR.Touch.enabled) PR.Touch.drawAimPreview(ctx, g);

    // indicador de mira dos humanos
    for (const f of g.humans) {
      if (!f.alive || (PR.Touch && PR.Touch.enabled && f === g.fighters[0])) continue;
      ctx.save();
      ctx.translate(f.x, f.y); ctx.rotate(f.aim);
      ctx.fillStyle = U.hexA(TEAM_COLORS[f.team], 0.55);
      ctx.beginPath(); ctx.moveTo(0.95, -0.18); ctx.lineTo(1.3, 0); ctx.lineTo(0.95, 0.18); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // objetos com profundidade, ordenados por y
    const items = [];
    for (const p of C.PILLARS) items.push({ y: p.y, draw: () => Art.drawPillar(ctx, p) });
    if (g.orb.state === 'alive') items.push({ y: g.orb.y, draw: () => Art.drawOrb(ctx, g, g.orb) });
    for (const f of g.fighters) {
      if (f.dead) items.push({ y: f.y - 0.01, draw: () => drawFainted(ctx, f) });
      else items.push({ y: f.y, draw: () => Art.drawFighter(ctx, g, f, TEAM_COLORS[f.team]) });
    }
    for (const d of g.decoys) items.push({ y: d.y, draw: () => Art.drawFighter(ctx, g, d, TEAM_COLORS[d.team]) });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();

    for (const p of g.projectiles) Art.drawProjectile(ctx, g, p);
    for (const b of g.beams) Art.drawBeam(ctx, g, b);
    // partículas: as de luz somam brilho (modo aditivo); poeira/fumaça não
    for (const p of g.particles) {
      const k = 1 - p.t / p.life;
      if (k <= 0) continue;
      ctx.globalAlpha = k;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.5 + k * 0.5), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const p of g.particles) {
      if (p.glow === false || typeof p.color !== 'string' || p.color[0] !== '#') continue;
      const k = 1 - p.t / p.life;
      if (k <= 0) continue;
      ctx.globalAlpha = k * 0.35;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    Art.drawTorches(ctx, g);
    Art.drawRing(ctx, g);

    Art.renderOverlay(ctx, g, dpr);
  };

  // Camada de tela (HUD, barras de vida, textos). No modo 3D, só ela vai no canvas 2D.
  Art.renderOverlay = function (ctx, g, dpr) {
    const cam = g.camera;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // luz quente e vinheta (dá o clima de arena ao entardecer)
    drawLighting(ctx, cam);
    for (const f of g.fighters) if (f.alive) overhead(ctx, g, f);
    for (const d of g.decoys) overhead(ctx, g, d);
    drawTexts(ctx, g);
    PR.HUD.draw(ctx, g);
  };

  let lightCache = null;
  function drawLighting(ctx, cam) {
    const w = Math.round(cam.w), h = Math.round(cam.h);
    if (!lightCache || lightCache.w !== w || lightCache.h !== h) {
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(w / 2)); cv.height = Math.max(1, Math.round(h / 2));
      const c = cv.getContext('2d');
      const r = Math.hypot(cv.width, cv.height) / 2;
      // luz quente vindo de cima
      const warm = c.createLinearGradient(0, 0, 0, cv.height);
      warm.addColorStop(0, 'rgba(255,200,120,0.10)'); warm.addColorStop(1, 'rgba(60,30,90,0.10)');
      c.fillStyle = warm; c.fillRect(0, 0, cv.width, cv.height);
      const vg = c.createRadialGradient(cv.width / 2, cv.height / 2, r * 0.45, cv.width / 2, cv.height / 2, r);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,5,0,0.55)');
      c.fillStyle = vg; c.fillRect(0, 0, cv.width, cv.height);
      lightCache = { w, h, cv };
    }
    ctx.drawImage(lightCache.cv, 0, 0, w, h);
  }

  function drawFainted(ctx, f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.globalAlpha = 0.55;
    ctx.scale(1 / 40, 1 / 40);
    ctx.rotate(Math.PI / 2 * (Math.cos(f.aim) < 0 ? -1 : 1));
    ctx.translate(16, 0);
    Art.drawSprite(ctx, f.def.art, { t: 0, bob: 0, stepA: 0, stepB: 0, flame: 0.3 });
    ctx.restore();
  }

  function overhead(ctx, g, f) {
    const cam = g.camera;
    const p = cam.worldToScreen(f.x, f.y, (f.evolved || (f.owner && f.owner.evolved)) ? 2.5 : 2.2);
    const w = U.clamp(cam.ppm * 1.5, 50, 90), h = Math.max(6, cam.ppm * 0.16);
    const x = p.x - w / 2, y = p.y;
    // nome
    ctx.font = `600 ${Math.round(h * 1.6)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillText(f.name, p.x + 1, y - 5);
    ctx.fillStyle = TEAM_COLORS[f.team];
    ctx.fillText(f.name, p.x, y - 6);
    // vida
    ctx.fillStyle = 'rgba(10,10,15,0.8)';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    const hpK = Math.max(0, f.hp / f.maxHp), grayK = Math.max(0, (f.gray || 0) / f.maxHp);
    ctx.fillStyle = '#8b8b8b';
    ctx.fillRect(x, y, w * Math.min(1, hpK + grayK), h);
    ctx.fillStyle = TEAM_COLORS[f.team];
    ctx.fillRect(x, y, w * hpK, h);
    // marcas a cada 25 de vida
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for (let v = 25; v < f.maxHp; v += 25) ctx.fillRect(x + (w * v) / f.maxHp, y, 1, h);
    if (f.s && f.s.shield) {
      ctx.fillStyle = 'rgba(230,255,220,0.9)';
      ctx.fillRect(x, y - 3, w * Math.min(1, f.s.shield.amt / f.maxHp), 2);
    }
    // energia
    ctx.fillStyle = 'rgba(10,10,15,0.8)';
    ctx.fillRect(x - 1, y + h + 1, w + 2, 4);
    ctx.fillStyle = '#5fe0ff';
    ctx.fillRect(x, y + h + 2, w * (f.energy || 0) / 100, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    for (let k = 1; k < 4; k++) ctx.fillRect(x + (w * k) / 4, y + h + 2, 1, 2);
    // barra de conjuração
    const c = f.casting;
    if (c) {
      const cy = cam.worldToScreen(f.x, f.y).y + cam.ppm * 0.4;
      ctx.fillStyle = 'rgba(10,10,15,0.8)'; ctx.fillRect(p.x - w / 2, cy, w, 5);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(p.x - w / 2 + 1, cy + 1, (w - 2) * (c.t / c.total), 3);
    }
    // ícones de status
    if (f.statusList) {
      const st = f.statusList();
      ctx.font = `700 ${Math.round(h * 1.3)}px system-ui, sans-serif`;
      let sx = x;
      for (const s of st.slice(0, 4)) {
        const info = STATUS[s];
        if (!info) continue;
        const tw = ctx.measureText(info.t).width + 6;
        ctx.fillStyle = info.c; ctx.fillRect(sx, y + h + 7, tw, h * 1.6);
        ctx.fillStyle = '#111'; ctx.textAlign = 'left';
        ctx.fillText(info.t, sx + 3, y + h + 7 + h * 1.25);
        sx += tw + 2;
      }
      ctx.textAlign = 'center';
    }
  }

  const STATUS = {
    stun: { t: 'ATORD', c: '#ffe680' }, sleep: { t: 'SONO', c: '#d9b3ff' }, root: { t: 'RAIZ', c: '#ffb36b' },
    paralyze: { t: 'PARAL', c: '#fff27a' }, burn: { t: 'QUEIM', c: '#ff9a5a' }, poison: { t: 'VENEN', c: '#c88be0' },
    soaked: { t: 'ENCH', c: '#8fd8ff' }, seed: { t: 'SEMEN', c: '#8fe08a' }, slow: { t: 'LENTO', c: '#a8c4ff' },
    invuln: { t: 'INVUL', c: '#ffffff' }, blind: { t: 'CEGO', c: '#d9c38a' }, block: { t: 'CASCO', c: '#9ad' }, shield: { t: 'ESCUDO', c: '#ccffc0' },
  };
  Art.STATUS = STATUS;

  function drawTexts(ctx, g) {
    const cam = g.camera;
    ctx.textAlign = 'center';
    for (const t of g.texts) {
      const p = cam.worldToScreen(t.x, t.y);
      const k = t.t / t.life;
      const pop = k < 0.15 ? 1 + (0.15 - k) * 3 : 1;
      const size = Math.round(U.clamp(cam.ppm * 0.42, 13, 24) * t.size * pop);
      ctx.font = `800 ${size}px system-ui, sans-serif`;
      ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.strokeText(t.str, p.x, p.y);
      ctx.fillStyle = t.color; ctx.fillText(t.str, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }
})(window.PR);
