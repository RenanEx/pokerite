// HUD em pixels de tela: placar, cartões dos jogadores, barra de habilidades e avisos.
(function (PR) {
  const U = PR.U;
  const C = PR.Config;

  const P1_KEYS = { m1: 'M1', m2: 'M2', space: 'Espaço', q: 'Q', e: 'E', r: 'R', evo: 'F' };
  const P2_KEYS = { m1: 'Num2/J', m2: 'Num1/K', space: 'Num0/L', q: 'Num4/U', e: 'Num5/I', r: 'Num6/O', evo: 'Num7/Y' };

  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  function fmtTime(t) {
    const s = Math.max(0, Math.floor(t));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  const HUD = (PR.HUD = {});

  HUD.draw = function (ctx, g) {
    const W = g.camera.w, H = g.camera.h;
    const scale = U.clamp(Math.min(W / 1280, H / 720), PR.Touch && PR.Touch.enabled ? 0.55 : 0.7, 1.4);
    ctx.save();
    ctx.textAlign = 'center';
    drawTop(ctx, g, W, scale);
    drawCard(ctx, g, g.fighters[0], 12 * scale, 12 * scale, scale, false);
    drawCard(ctx, g, g.fighters[1], W - 12 * scale, 12 * scale, scale, true);
    if (PR.Touch && PR.Touch.enabled) {
      PR.Touch.draw(ctx, g);
    } else if (g.opts.mode === 'versus') {
      drawBar(ctx, g, g.fighters[0], W * 0.27, H - 16 * scale, scale, P1_KEYS);
      drawBar(ctx, g, g.fighters[1], W * 0.73, H - 16 * scale, scale, P2_KEYS);
    } else {
      drawBar(ctx, g, g.local || g.fighters[0], W / 2, H - 16 * scale, scale, P1_KEYS);
    }
    drawBanners(ctx, g, W, H, scale);
    if (PR.Input.down('Tab')) drawStats(ctx, g, W, H, scale);
    ctx.restore();
  };

  function drawTop(ctx, g, W, s) {
    const cx = W / 2, y = 10 * s;
    const w = 360 * s, h = 46 * s;
    ctx.fillStyle = 'rgba(12,14,22,0.78)';
    rr(ctx, cx - w / 2, y, w, h, 10 * s); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `800 ${24 * s}px system-ui, sans-serif`;
    const t = g.state === 'countdown' ? 0 : g.roundTime;
    ctx.fillText(fmtTime(t), cx, y + 31 * s);
    ctx.font = `600 ${11 * s}px system-ui, sans-serif`;
    ctx.fillStyle = '#aab';
    ctx.fillText(`ROUND ${g.round}`, cx, y + 43 * s);
    // pontos de round
    for (let team = 0; team < 2; team++) {
      for (let i = 0; i < C.ROUNDS_TO_WIN; i++) {
        const dir = team === 0 ? -1 : 1;
        const px = cx + dir * (62 + i * 20) * s;
        ctx.beginPath(); ctx.arc(px, y + 23 * s, 7 * s, 0, Math.PI * 2);
        ctx.fillStyle = i < g.score[team] ? PR.Art.TEAM_COLORS[team] : 'rgba(255,255,255,0.12)';
        ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke();
      }
      // % de vida do time
      const fs = g.fighters.filter((f) => f.team === team);
      const pct = Math.round((fs.reduce((a, f) => a + Math.max(0, f.hp), 0) / fs.reduce((a, f) => a + f.maxHp, 0)) * 100);
      ctx.font = `800 ${15 * s}px system-ui, sans-serif`;
      ctx.fillStyle = PR.Art.TEAM_COLORS[team];
      ctx.fillText(pct + '%', cx + (team === 0 ? -1 : 1) * 145 * s, y + 29 * s);
    }
  }

  function drawCard(ctx, g, f, x, y, s, right) {
    const w = 250 * s, h = 66 * s;
    const x0 = right ? x - w : x;
    ctx.fillStyle = 'rgba(12,14,22,0.78)';
    rr(ctx, x0, y, w, h, 10 * s); ctx.fill();
    // retrato
    const pc = right ? x0 + w - 34 * s : x0 + 34 * s;
    ctx.save();
    ctx.beginPath(); ctx.arc(pc, y + h / 2, 26 * s, 0, Math.PI * 2);
    ctx.fillStyle = PR.Art.TEAM_COLORS[f.team]; ctx.fill();
    ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(pc - 30 * s, y, 60 * s, h);
    PR.Art.drawPortrait(ctx, f.def.art, pc + 2 * s, y + h / 2 - 4 * s, 60 * s, g.clock);
    ctx.restore();
    if (f.dead) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.arc(pc, y + h / 2, 26 * s, 0, Math.PI * 2); ctx.fill(); }
    // textos e barras
    const bx = right ? x0 + 12 * s : x0 + 68 * s, bw = w - 82 * s;
    ctx.textAlign = 'left';
    ctx.font = `700 ${13 * s}px system-ui, sans-serif`;
    ctx.fillStyle = '#fff';
    ctx.fillText(`${f.name} · ${f.displayName}`, bx, y + 18 * s);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx, y + 25 * s, bw, 12 * s);
    ctx.fillStyle = '#7d7d7d'; ctx.fillRect(bx, y + 25 * s, bw * Math.min(1, (Math.max(0, f.hp) + f.gray) / f.maxHp), 12 * s);
    ctx.fillStyle = PR.Art.TEAM_COLORS[f.team]; ctx.fillRect(bx, y + 25 * s, bw * Math.max(0, f.hp) / f.maxHp, 12 * s);
    ctx.font = `700 ${10 * s}px system-ui, sans-serif`;
    ctx.fillStyle = '#fff';
    ctx.fillText(`${Math.ceil(Math.max(0, f.hp))} / ${f.maxHp}`, bx + 4 * s, y + 35 * s);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx, y + 40 * s, bw, 8 * s);
    ctx.fillStyle = '#5fe0ff'; ctx.fillRect(bx, y + 40 * s, bw * f.energy / 100, 8 * s);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx, y + 50 * s, bw, 8 * s);
    ctx.fillStyle = f.ult >= 100 ? '#ffcf3a' : '#c79a2a'; ctx.fillRect(bx, y + 50 * s, bw * f.ult / 100, 8 * s);
    ctx.font = `700 ${8 * s}px system-ui, sans-serif`;
    ctx.fillStyle = '#e8f8ff';
    ctx.fillText(`ENERGIA ${Math.floor(f.energy)}`, bx + 3 * s, y + 47 * s);
    ctx.fillStyle = '#fff3cf';
    ctx.fillText(`ULT ${Math.floor(f.ult)}%`, bx + 3 * s, y + 57 * s);
    if (f.def.evo && !f.evolved) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx, y + 60 * s, bw, 3 * s);
      ctx.fillStyle = g.round >= C.EVO_MIN_ROUND ? '#7dffb0' : '#4a8a68'; ctx.fillRect(bx, y + 60 * s, bw * f.evo / 100, 3 * s);
    }
    ctx.textAlign = 'center';
  }

  function drawBar(ctx, g, f, cx, bottom, s, keys) {
    const slots = PR.SLOTS;
    const size = 54 * s, gap = 8 * s;
    const n = slots.length + (f.def.evo ? 1 : 0);
    const total = n * size + (n - 1) * gap;
    let x = cx - total / 2;
    const y = bottom - size;
    const color = PR.Types.colors[f.def.type];
    const exHeld = f.intent && f.intent.ex;
    for (const slot of slots) {
      const ab = f.def.abilities[slot];
      ctx.fillStyle = 'rgba(12,14,22,0.85)';
      rr(ctx, x - 3 * s, y - 3 * s, size + 6 * s, size + 6 * s, 10 * s); ctx.fill();
      const gr = ctx.createLinearGradient(x, y, x, y + size);
      gr.addColorStop(0, U.hexA(color, 0.95));
      gr.addColorStop(1, U.hexA(color, 0.45));
      ctx.fillStyle = gr;
      rr(ctx, x, y, size, size, 8 * s); ctx.fill();
      // nome curto
      ctx.fillStyle = 'rgba(20,20,30,0.9)';
      ctx.font = `800 ${9.5 * s}px system-ui, sans-serif`;
      const words = ab.name.split(' ');
      const lines = words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [ab.name];
      lines.forEach((ln, i) => ctx.fillText(ln, x + size / 2, y + size * 0.55 + (i - (lines.length - 1) / 2) * 11 * s, size - 4));
      // ultimate
      if (slot === 'r' && f.ult < 100) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        rr(ctx, x, y, size, size * (1 - f.ult / 100), 8 * s); ctx.fill();
        ctx.fillStyle = '#ffcf3a'; ctx.font = `800 ${13 * s}px system-ui, sans-serif`;
        ctx.fillText(Math.floor(f.ult) + '%', x + size / 2, y + size - 8 * s);
      }
      // cooldown
      const cd = f.cd[slot];
      if (cd > 0 && ab.cd > 0 && slot !== 'm1') {
        const k = Math.min(1, cd / ab.cd);
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        rr(ctx, x, y + size * (1 - k), size, size * k, 8 * s); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `800 ${17 * s}px system-ui, sans-serif`;
        ctx.fillText(cd >= 1 ? Math.ceil(cd) : cd.toFixed(1), x + size / 2, y + size / 2 + 6 * s);
      }
      // EX
      if (ab.ex) {
        const can = f.energy >= C.EX_COST;
        ctx.fillStyle = can ? (exHeld ? '#5fe0ff' : 'rgba(95,224,255,0.65)') : 'rgba(60,60,70,0.9)';
        rr(ctx, x + size - 20 * s, y - 7 * s, 22 * s, 13 * s, 4 * s); ctx.fill();
        ctx.fillStyle = can ? '#06222b' : '#999';
        ctx.font = `800 ${9 * s}px system-ui, sans-serif`;
        ctx.fillText('EX', x + size - 9 * s, y + 3 * s);
      }
      // tecla
      ctx.fillStyle = 'rgba(12,14,22,0.92)';
      const kw = Math.max(20 * s, ctx.measureText(keys[slot]).width + 8 * s);
      ctx.font = `800 ${10 * s}px system-ui, sans-serif`;
      const kw2 = Math.max(20 * s, ctx.measureText(keys[slot]).width + 8 * s);
      rr(ctx, x + size / 2 - kw2 / 2, y + size - 6 * s, kw2, 15 * s, 4 * s); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(keys[slot], x + size / 2, y + size + 5 * s);
      x += size + gap;
    }
    // evolução
    if (f.def.evo) {
      const ready = g.canEvolve(f), locked = g.round < C.EVO_MIN_ROUND;
      ctx.fillStyle = 'rgba(12,14,22,0.85)';
      rr(ctx, x - 3 * s, y - 3 * s, size + 6 * s, size + 6 * s, 10 * s); ctx.fill();
      ctx.fillStyle = ready ? '#f4fff8' : 'rgba(40,70,55,0.9)';
      rr(ctx, x, y, size, size, 8 * s); ctx.fill();
      ctx.fillStyle = '#7dffb0';
      const k = f.evolved ? 1 : f.evo / 100;
      rr(ctx, x, y + size * (1 - k), size, size * k, 8 * s); ctx.globalAlpha = ready ? 0.0 : 0.35; ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = ready ? '#0b3a22' : '#dfe';
      ctx.font = `800 ${9.5 * s}px system-ui, sans-serif`;
      ctx.fillText(f.evolved ? f.def.evo.name : 'Evoluir', x + size / 2, y + size * 0.42, size - 4);
      ctx.font = `800 ${11 * s}px system-ui, sans-serif`;
      ctx.fillText(f.evolved ? '✓' : locked ? `round ${C.EVO_MIN_ROUND}` : Math.floor(f.evo) + '%', x + size / 2, y + size * 0.72, size - 4);
      ctx.fillStyle = 'rgba(12,14,22,0.92)';
      ctx.font = `800 ${10 * s}px system-ui, sans-serif`;
      const kw = Math.max(20 * s, ctx.measureText(keys.evo).width + 8 * s);
      rr(ctx, x + size / 2 - kw / 2, y + size - 6 * s, kw, 15 * s, 4 * s); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(keys.evo, x + size / 2, y + size + 5 * s);
    }
    // dica de EX
    ctx.font = `600 ${10 * s}px system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText(keys === P1_KEYS ? 'Shift + golpe = versão EX (25 de energia)  ·  Tab = placar  ·  Esc = pausa' : 'Num Enter / H + golpe = EX  ·  mira automática', cx, y - 14 * s);
  }

  function banner(ctx, W, H, text, sub, color, s, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${64 * s}px system-ui, sans-serif`;
    ctx.lineWidth = 8 * s; ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.strokeText(text, W / 2, H * 0.38);
    ctx.fillStyle = color; ctx.fillText(text, W / 2, H * 0.38);
    if (sub) {
      ctx.font = `700 ${20 * s}px system-ui, sans-serif`;
      ctx.lineWidth = 5 * s; ctx.strokeText(sub, W / 2, H * 0.38 + 40 * s);
      ctx.fillStyle = '#fff'; ctx.fillText(sub, W / 2, H * 0.38 + 40 * s);
    }
    ctx.globalAlpha = 1;
  }

  function drawBanners(ctx, g, W, H, s) {
    if (g.state === 'countdown') {
      const n = Math.ceil(g.stateT);
      banner(ctx, W, H, String(n), g.round === 1 ? 'Melhor de 5 rounds' : `Round ${g.round}`, '#ffe14a', s);
    } else if (g.state === 'fight' && g.roundTime < 0.8) {
      banner(ctx, W, H, 'LUTEM!', null, '#ffffff', s, 1 - g.roundTime / 0.8);
    } else if (g.state === 'fight' && g.roundTime > C.RING_START - 5 && g.roundTime < C.RING_START) {
      ctx.font = `800 ${22 * s}px system-ui, sans-serif`;
      ctx.fillStyle = '#e3a6ff';
      ctx.fillText(`Morte súbita em ${Math.ceil(C.RING_START - g.roundTime)}`, W / 2, 90 * s);
    } else if (g.state === 'fight' && g.roundTime >= C.RING_START && g.roundTime < C.RING_START + 2) {
      ctx.font = `800 ${22 * s}px system-ui, sans-serif`;
      ctx.fillStyle = '#e3a6ff';
      ctx.fillText('MORTE SÚBITA: o anel está fechando!', W / 2, 90 * s);
    } else if (g.state === 'roundEnd') {
      const w = g.lastRoundWinner;
      if (w < 0) banner(ctx, W, H, 'EMPATE', 'Ninguém pontua', '#ddd', s);
      else {
        const f = g.fighters.find((x) => x.team === w);
        banner(ctx, W, H, `${f.name} vence o round`, `${g.score[0]}  x  ${g.score[1]}`, PR.Art.TEAM_COLORS[w], s * 0.75);
      }
    }
  }

  function drawStats(ctx, g, W, H, s) {
    const w = 520 * s, h = 170 * s, x = W / 2 - w / 2, y = H / 2 - h / 2;
    ctx.fillStyle = 'rgba(12,14,22,0.9)';
    rr(ctx, x, y, w, h, 12 * s); ctx.fill();
    ctx.font = `700 ${13 * s}px system-ui, sans-serif`;
    const cols = ['Jogador', 'Pokémon', 'Dano', 'Cura', 'Precisão', 'Ult'];
    const cx = [0.13, 0.33, 0.5, 0.62, 0.76, 0.9];
    ctx.fillStyle = '#aab';
    cols.forEach((c, i) => ctx.fillText(c, x + w * cx[i], y + 30 * s));
    g.fighters.forEach((f, r) => {
      const yy = y + (65 + r * 40) * s;
      ctx.fillStyle = PR.Art.TEAM_COLORS[f.team];
      const acc = f.stats.shots ? Math.round((f.stats.hits / f.stats.shots) * 100) + '%' : '—';
      [f.name, f.def.name, Math.round(f.stats.dealt), Math.round(f.stats.healed), acc, Math.floor(f.ult) + '%'].forEach((v, i) => ctx.fillText(String(v), x + w * cx[i], yy));
    });
    ctx.fillStyle = '#889';
    ctx.font = `600 ${11 * s}px system-ui, sans-serif`;
    ctx.fillText(`Placar ${g.score[0]} x ${g.score[1]}  ·  round ${g.round}`, W / 2, y + h - 14 * s);
  }
})(window.PR);
