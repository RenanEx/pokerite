// Utilitários de matemática e o namespace global do jogo.
// Os scripts são carregados como <script> comuns (sem módulos ES) para que
// o jogo rode abrindo o index.html direto do disco (file://).
window.PR = window.PR || {};

(function (PR) {
  const U = (PR.U = {});
  const TAU = Math.PI * 2;
  U.TAU = TAU;

  U.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.len = (x, y) => Math.hypot(x, y);
  U.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  U.dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  U.rand = (a, b) => a + Math.random() * (b - a);
  U.chance = (p) => Math.random() < p;
  U.pick = (arr) => arr[(Math.random() * arr.length) | 0];

  U.norm = (x, y) => {
    const l = Math.hypot(x, y);
    return l > 1e-6 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
  };

  U.angDiff = (a, b) => {
    let d = b - a;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    return d;
  };

  // Ponto mais próximo de (px,py) no segmento AB.
  U.closestOnSeg = (ax, ay, bx, by, px, py) => {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = U.clamp(t, 0, 1);
    return { x: ax + dx * t, y: ay + dy * t, t };
  };

  U.segCircle = (ax, ay, bx, by, cx, cy, r) => {
    const p = U.closestOnSeg(ax, ay, bx, by, cx, cy);
    return (p.x - cx) ** 2 + (p.y - cy) ** 2 <= r * r;
  };

  // Alvo dentro de um cone (origem, ângulo, alcance, meia-abertura), considerando o raio do alvo.
  U.inCone = (ox, oy, ang, range, half, tx, ty, tr = 0) => {
    const dx = tx - ox, dy = ty - oy;
    const d = Math.hypot(dx, dy);
    if (d > range + tr) return false;
    if (d < tr + 0.2) return true;
    const a = Math.atan2(dy, dx);
    const slack = Math.asin(Math.min(1, tr / Math.max(d, 1e-3)));
    return Math.abs(U.angDiff(ang, a)) <= half + slack;
  };

  U.hexA = (hex, a) => {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };
})(window.PR);
