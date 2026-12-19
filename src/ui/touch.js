// Controles de toque para celular (documento de design, "Mobile depois"):
//  - lado esquerdo: analógico que aparece onde o dedo encosta;
//  - lado direito: botão grande de ataque básico (segure; mira automática leve)
//    e 5 botões de golpe em arco. Tocar = mira automática no alvo mais perto;
//    arrastar = mirar na direção do arrasto e soltar para usar;
//  - soltar em cima do "X" cancela; o botão EX arma a versão EX do próximo golpe.
(function (PR) {
  const U = PR.U;
  const SLOT_ORDER = ['m2', 'space', 'e', 'q', 'r'];
  // ângulo (graus, 180 = esquerda, 270 = cima) de cada botão em volta do M1
  const ARC = { space: 152, m2: 191, e: 229, q: 267, r: 305 };
  const DRAG_DEAD = 14; // px até contar como arrasto

  const Touch = (PR.Touch = {
    enabled: false,
    layoutCache: null,
    stick: null, // { id, ox, oy, x, y }
    aiming: null, // { id, slot, ox, oy, x, y, moved }
    exArmed: false,
    releases: [], // golpes soltos neste frame: { slot, dx, dy, manual, cancel }
    pausePressed: false,
    lastManual: null, // { dx, dy, until }
  });

  Touch.detect = function () {
    const q = new URLSearchParams(location.search);
    if (q.get('touch') === '1') return true;
    if (q.get('touch') === '0') return false;
    return (window.matchMedia && matchMedia('(pointer: coarse)').matches) || navigator.maxTouchPoints > 0;
  };

  Touch.layout = function (W, H) {
    const c = Touch.layoutCache;
    if (c && c.W === W && c.H === H) return c;
    const u = U.clamp(Math.min(W, H) * 0.13, 38, 78);
    const m1 = { x: W - 2.15 * u, y: H - 2.05 * u, r: 1.12 * u };
    const btn = { m1 };
    for (const s of SLOT_ORDER) {
      const a = (ARC[s] * Math.PI) / 180;
      btn[s] = { x: m1.x + Math.cos(a) * 2.35 * u, y: m1.y + Math.sin(a) * 2.35 * u, r: 0.74 * u };
    }
    const ex = { x: btn.r.x + 0.15 * u, y: btn.r.y - 1.55 * u, r: 0.5 * u };
    const evo = { x: ex.x - 1.3 * u, y: ex.y, r: 0.55 * u };
    const cancel = { x: W / 2, y: 1.95 * u, r: 0.7 * u };
    Touch.layoutCache = { W, H, u, btn, ex, evo, cancel, stickHome: { x: 2.3 * u, y: H - 2.3 * u }, stickR: 1.05 * u };
    return Touch.layoutCache;
  };

  function hit(b, x, y, pad = 1.15) { return Math.hypot(x - b.x, y - b.y) <= b.r * pad; }

  Touch.attach = function (canvas) {
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    // evita rolagem, zoom e os cliques de mouse "fantasmas" depois do toque
    canvas.addEventListener('touchstart', (e) => { if (Touch.enabled) e.preventDefault(); }, { passive: false });
    canvas.addEventListener('touchmove', (e) => { if (Touch.enabled) e.preventDefault(); }, { passive: false });

    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !Touch.enabled) Touch.enabled = true;
      if (!Touch.enabled || (e.pointerType === 'mouse' && !Touch.mouseAllowed)) return;
      const p = pos(e);
      const L = Touch.layout(canvas.clientWidth, canvas.clientHeight);
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* sem captura */ }
      // pausa: toque no relógio
      if (p.y < L.u * 1.3 && Math.abs(p.x - L.W / 2) < L.u * 2.2) { Touch.pausePressed = true; return; }
      if (hit(L.ex, p.x, p.y, 1.3)) { Touch.exArmed = !Touch.exArmed; return; }
      if (hit(L.evo, p.x, p.y, 1.3)) { Touch.releases.push({ slot: 'evo' }); return; }
      for (const s of ['m1', ...SLOT_ORDER]) {
        if (hit(L.btn[s], p.x, p.y, s === 'm1' ? 1.1 : 1.2)) {
          if (!Touch.aiming) Touch.aiming = { id: e.pointerId, slot: s, ox: L.btn[s].x, oy: L.btn[s].y, sx: p.x, sy: p.y, x: p.x, y: p.y, moved: false };
          return;
        }
      }
      if (p.x < L.W * 0.55 && !Touch.stick) Touch.stick = { id: e.pointerId, ox: p.x, oy: p.y, x: p.x, y: p.y };
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!Touch.enabled) return;
      const p = pos(e);
      if (Touch.stick && Touch.stick.id === e.pointerId) { Touch.stick.x = p.x; Touch.stick.y = p.y; }
      const a = Touch.aiming;
      if (a && a.id === e.pointerId) {
        a.x = p.x; a.y = p.y;
        if (Math.hypot(p.x - a.sx, p.y - a.sy) > DRAG_DEAD) a.moved = true;
      }
    });
    const end = (e) => {
      if (!Touch.enabled) return;
      if (Touch.stick && Touch.stick.id === e.pointerId) Touch.stick = null;
      const a = Touch.aiming;
      if (a && a.id === e.pointerId) {
        const L = Touch.layout(canvas.clientWidth, canvas.clientHeight);
        const cancel = a.moved && hit(L.cancel, a.x, a.y, 1.4);
        if (a.slot !== 'm1' && !cancel && e.type !== 'pointercancel') {
          Touch.releases.push({ slot: a.slot, dx: a.x - a.sx, dy: a.y - a.sy, manual: a.moved });
        }
        Touch.aiming = null;
      }
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  };

  Touch.endFrame = function () { Touch.releases.length = 0; };
  Touch.reset = function () { Touch.stick = null; Touch.aiming = null; Touch.releases.length = 0; Touch.exArmed = false; };

  // Distância de arrasto em px que corresponde ao alcance máximo de um golpe mirado em ponto.
  function dragToWorld(L, dx, dy, ab) {
    const d = Math.hypot(dx, dy);
    if (d < 1e-3) return null;
    const n = { x: dx / d, y: dy / d };
    if (ab && ab.aimType === 'point') {
      const k = U.clamp((d - DRAG_DEAD) / (L.u * 2.2), 0.1, 1);
      return { x: n.x * ab.range * k, y: n.y * ab.range * k };
    }
    const range = (ab && ab.range) || 6;
    return { x: n.x * range, y: n.y * range };
  }

  // Sem trava no alvo: um toque usa a direção para onde o Pokémon está virado
  // (a do analógico). Só o ataque básico tem uma ajuda leve: se houver um alvo a
  // até ~10° dessa direção, o tiro vai nele.
  function assist(g, f, dir, range, maxAng) {
    let best = null, bestA = maxAng;
    for (const t of g.targetsFor(f)) {
      const d = U.dist(f, t);
      if (d > range + 1) continue;
      const a = Math.abs(U.angDiff(dir, Math.atan2(t.y - f.y, t.x - f.x)));
      if (a < bestA) { bestA = a; best = t; }
    }
    return best;
  }
  Touch.facing = 0;

  function facingPoint(f, dir, ab) {
    const range = (ab && ab.range) || 6;
    const k = ab && ab.aimType === 'point' ? 0.6 : 1;
    return { x: f.x + Math.cos(dir) * range * k, y: f.y + Math.sin(dir) * range * k };
  }

  class TouchController {
    constructor(game) { this.game = game; this.kind = 'human'; this.label = 'Toque'; this.init = false; }
    intent(f) {
      const g = this.game;
      if (!this.init) { Touch.facing = f.aim; this.init = true; }
      const L = Touch.layout(g.camera.w, g.camera.h);
      let mx = 0, my = 0;
      const st = Touch.stick;
      if (st) {
        const dx = st.x - st.ox, dy = st.y - st.oy, d = Math.hypot(dx, dy);
        if (d > 6) {
          const k = Math.min(1, d / L.stickR);
          mx = (dx / d) * k; my = (dy / d) * k;
          if (k < 0.35) { mx *= 0.6; my *= 0.6; }
          Touch.facing = Math.atan2(dy, dx);
        }
      }
      let aim = null;
      const a = Touch.aiming;
      if (a && a.moved) {
        const v = dragToWorld(L, a.x - a.sx, a.y - a.sy, f.def.abilities[a.slot]);
        if (v) { aim = { x: f.x + v.x, y: f.y + v.y }; if (a.slot === 'm1') Touch.facing = Math.atan2(v.y, v.x); }
      }
      const pressed = new Set();
      let ex = false;
      for (const r of Touch.releases) {
        if (r.slot === 'evo') { pressed.add('evo'); continue; }
        const ab = f.def.abilities[r.slot];
        if (r.manual) {
          const v = dragToWorld(L, r.dx, r.dy, ab);
          if (v) { aim = { x: f.x + v.x, y: f.y + v.y }; Touch.facing = Math.atan2(v.y, v.x); Touch.lastManual = { dx: v.x, dy: v.y, until: g.clock + 1.4 }; }
        } else {
          aim = facingPoint(f, Touch.facing, ab);
          Touch.lastManual = null;
        }
        pressed.add(r.slot);
        if (Touch.exArmed && ab && ab.ex) { ex = true; Touch.exArmed = false; }
      }
      if (!aim && Touch.lastManual && Touch.lastManual.until > g.clock && (f.casting || f.channel)) {
        aim = { x: f.x + Touch.lastManual.dx, y: f.y + Touch.lastManual.dy };
      }
      const m1 = !!(a && a.slot === 'm1');
      if (!aim && m1) {
        const ab = f.def.abilities.m1;
        const t = assist(g, f, Touch.facing, ab.range || 6, 0.18);
        aim = t ? { x: t.x, y: t.y } : facingPoint(f, Touch.facing, ab);
      }
      if (!aim) aim = { x: f.x + Math.cos(Touch.facing) * 3, y: f.y + Math.sin(Touch.facing) * 3 };
      return { mx, my, aimX: aim.x, aimY: aim.y, m1, pressed, ex };
    }
  }
  PR.Controllers.TouchController = TouchController;

  // ------------------------------------------------------------------ desenho
  function shortName(name) {
    const w = name.split(' ');
    if (w.length === 1) return [name];
    const h = Math.ceil(w.length / 2);
    return [w.slice(0, h).join(' '), w.slice(h).join(' ')];
  }

  Touch.draw = function (ctx, g) {
    const L = Touch.layout(g.camera.w, g.camera.h);
    const f = g.local || g.fighters[0];
    const u = L.u;
    const color = PR.Types.colors[f.def.type];
    ctx.save();
    ctx.textAlign = 'center';
    // analógico
    const st = Touch.stick;
    const base = st ? { x: st.ox, y: st.oy } : L.stickHome;
    ctx.globalAlpha = st ? 0.9 : 0.4;
    ctx.fillStyle = 'rgba(12,14,22,0.45)';
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(base.x, base.y, L.stickR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    let kx = base.x, ky = base.y;
    if (st) {
      const dx = st.x - st.ox, dy = st.y - st.oy, d = Math.hypot(dx, dy), k = d > L.stickR ? L.stickR / d : 1;
      kx += dx * k; ky += dy * k;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(kx, ky, L.stickR * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    // botões
    for (const s of ['m1', ...SLOT_ORDER]) {
      const b = L.btn[s], ab = f.def.abilities[s];
      const active = Touch.aiming && Touch.aiming.slot === s;
      const gr = ctx.createRadialGradient(b.x, b.y - b.r * 0.4, b.r * 0.2, b.x, b.y, b.r);
      gr.addColorStop(0, U.hexA(color, active ? 1 : 0.92));
      gr.addColorStop(1, U.hexA(color, active ? 0.8 : 0.5));
      ctx.fillStyle = 'rgba(12,14,22,0.7)';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (active ? 1.06 : 1), 0, Math.PI * 2); ctx.fill();
      // ultimate carregando
      if (s === 'r' && f.ult < 100) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.beginPath(); ctx.moveTo(b.x, b.y);
        ctx.arc(b.x, b.y, b.r, -Math.PI / 2 + (Math.PI * 2 * f.ult) / 100, Math.PI * 1.5); ctx.closePath(); ctx.fill();
      }
      // recarga
      const cd = f.cd[s];
      if (cd > 0 && ab.cd > 0 && s !== 'm1') {
        const k = Math.min(1, cd / ab.cd);
        ctx.fillStyle = 'rgba(0,0,0,0.62)';
        ctx.beginPath(); ctx.moveTo(b.x, b.y);
        ctx.arc(b.x, b.y, b.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.closePath(); ctx.fill();
      }
      // texto
      ctx.fillStyle = 'rgba(15,15,25,0.95)';
      const fs = Math.max(9, b.r * (s === 'm1' ? 0.3 : 0.27));
      ctx.font = `800 ${fs}px system-ui, sans-serif`;
      const lines = shortName(ab.name);
      lines.forEach((ln, i) => ctx.fillText(ln, b.x, b.y + fs * 0.35 + (i - (lines.length - 1) / 2) * fs * 1.1, b.r * 1.8));
      if (cd > 0 && ab.cd > 0 && s !== 'm1') {
        ctx.font = `900 ${b.r * 0.55}px system-ui, sans-serif`;
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.8)';
        const tx = cd >= 1 ? String(Math.ceil(cd)) : cd.toFixed(1);
        ctx.strokeText(tx, b.x, b.y + b.r * 0.2); ctx.fillStyle = '#fff'; ctx.fillText(tx, b.x, b.y + b.r * 0.2);
      } else if (s === 'r' && f.ult < 100) {
        ctx.font = `900 ${b.r * 0.36}px system-ui, sans-serif`;
        ctx.fillStyle = '#ffcf3a'; ctx.fillText(Math.floor(f.ult) + '%', b.x, b.y + b.r * 0.78);
      }
      if (ab.ex && Touch.exArmed && f.energy >= PR.Config.EX_COST) {
        ctx.strokeStyle = '#5fe0ff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 4, 0, Math.PI * 2); ctx.stroke();
      }
    }
    // EX
    const e = L.ex, can = f.energy >= PR.Config.EX_COST;
    ctx.fillStyle = Touch.exArmed ? '#5fe0ff' : can ? 'rgba(95,224,255,0.35)' : 'rgba(60,60,70,0.7)';
    ctx.strokeStyle = can ? '#5fe0ff' : '#666'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = Touch.exArmed ? '#06222b' : can ? '#e8fbff' : '#999';
    ctx.font = `900 ${e.r * 0.62}px system-ui, sans-serif`;
    ctx.fillText('EX', e.x, e.y + e.r * 0.22);

    // evolução
    if (f.def.evo) {
      const v = L.evo, ready = g.canEvolve(f), locked = g.round < PR.Config.EVO_MIN_ROUND;
      ctx.fillStyle = ready ? 'rgba(255,255,255,0.95)' : 'rgba(12,14,22,0.7)';
      ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = f.evolved ? '#666' : '#7dffb0'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(v.x, v.y, v.r - 2, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (f.evolved ? 1 : f.evo)) / 100); ctx.stroke();
      ctx.fillStyle = ready ? '#0b3a22' : '#cfe';
      ctx.font = `900 ${v.r * 0.42}px system-ui, sans-serif`;
      ctx.fillText(f.evolved ? '✓' : 'EVO', v.x, v.y + v.r * 0.05);
      ctx.font = `700 ${v.r * 0.3}px system-ui, sans-serif`;
      ctx.fillText(f.evolved ? '' : locked ? `R${PR.Config.EVO_MIN_ROUND}` : Math.floor(f.evo) + '%', v.x, v.y + v.r * 0.5);
    }

    // área de cancelar enquanto mira
    const a = Touch.aiming;
    if (a && a.moved && a.slot !== 'm1') {
      const c = L.cancel, over = hit(c, a.x, a.y, 1.4);
      ctx.fillStyle = over ? 'rgba(255,80,80,0.85)' : 'rgba(12,14,22,0.6)';
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
      const k = c.r * 0.35;
      ctx.beginPath(); ctx.moveTo(c.x - k, c.y - k); ctx.lineTo(c.x + k, c.y + k); ctx.moveTo(c.x + k, c.y - k); ctx.lineTo(c.x - k, c.y + k); ctx.stroke();
      ctx.font = `700 ${Math.max(11, u * 0.25)}px system-ui, sans-serif`;
      ctx.fillStyle = '#fff'; ctx.fillText('solte aqui para cancelar', c.x, c.y + c.r + u * 0.4);
    }
    ctx.restore();
  };

  // Prévia da mira no chão (espaço do mundo), enquanto o dedo arrasta um golpe.
  Touch.drawAimPreview = function (ctx, g) {
    const a = Touch.aiming;
    const f = g.local || g.fighters[0];
    if (!a || !f || f.dead) return;
    const ab = f.def.abilities[a.slot];
    const L = Touch.layout(g.camera.w, g.camera.h);
    const color = PR.Types.colors[f.def.type];
    const v = a.moved ? dragToWorld(L, a.x - a.sx, a.y - a.sy, ab) : null;
    let tx, ty;
    if (v) { tx = f.x + v.x; ty = f.y + v.y; }
    else { const p = facingPoint(f, Touch.facing, ab); tx = p.x; ty = p.y; }
    ctx.save();
    if (ab.aimType === 'point') {
      const p = g.aimPoint({ x: f.x, y: f.y, aimX: tx, aimY: ty }, ab.range);
      ctx.strokeStyle = U.hexA(color, 0.35); ctx.lineWidth = 0.06; ctx.setLineDash([0.3, 0.2]);
      ctx.beginPath(); ctx.arc(f.x, f.y, ab.range, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = U.hexA(color, 0.22); ctx.strokeStyle = U.hexA(color, 0.9);
      ctx.beginPath(); ctx.arc(p.x, p.y, ab.aoe || 1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      const ang = Math.atan2(ty - f.y, tx - f.x);
      const len = ab.range || 6;
      ctx.translate(f.x, f.y); ctx.rotate(ang);
      ctx.fillStyle = U.hexA(color, 0.2); ctx.fillRect(0.4, -0.3, len - 0.4, 0.6);
      ctx.strokeStyle = U.hexA(color, 0.85); ctx.lineWidth = 0.05; ctx.strokeRect(0.4, -0.3, len - 0.4, 0.6);
      ctx.fillStyle = U.hexA(color, 0.9);
      ctx.beginPath(); ctx.moveTo(len, -0.45); ctx.lineTo(len + 0.5, 0); ctx.lineTo(len, 0.45); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  };
})(window.PR);
