// Modelos dos Pokémon novos, parte 1 (Normal, Fogo, Água, Planta, Elétrico, Gelo, Lutador,
// Venenoso e Terrestre). Feitos com formas simples, na mesma convenção de models.js.
(function (PR) {
  if (!window.THREE || !PR.Models3D) return;
  const B_ = PR.Models3D.builders;
  const PI = Math.PI;

  // ------------------------------------------------------------------ Munchlax / Snorlax
  B_.munchlax = function (B) {
    const T = '#2e5f7e', C = '#f2e2b8';
    const b = B.body;
    B.sph(b, T, [0, 0.5, 0], [0.44, 0.46, 0.44]);
    B.sph(b, C, [0.2, 0.44, 0], [0.3, 0.3, 0.34]);
    const h = (B.parts.head = B.group(b, [0.04, 1.0, 0]));
    B.sph(h, T, [0, 0, 0], [0.36, 0.3, 0.36]);
    B.sph(h, C, [0.2, -0.05, 0], [0.18, 0.2, 0.28]);
    for (const s of [-1, 1]) {
      B.cone(h, T, [-0.02, 0.22, s * 0.22], [0.1, 0.24, 0.08], [s * 0.6, 0, -0.1]);
      B.cap(h, '#1a1a1a', [0.35, 0.04, s * 0.1], [0.012, 0.035, 0.012], [0, 0, PI / 2 + s * 0.2]);
      B.arm(b, 0.12, 0.66, s * 0.42, 0.22, 0.08, T, C);
      B.leg(B.root, 0.06, s * 0.2, 0.12, 0.1, C);
    }
    B.sph(h, '#7a2a2a', [0.36, -0.1, 0], [0.03, 0.02, 0.12]);
  };

  B_.snorlax = function (B) {
    const T = '#2a5a74', C = '#f2e4c0';
    const b = B.body;
    B.sph(b, T, [0, 0.62, 0], [0.56, 0.6, 0.56]);
    B.sph(b, C, [0.24, 0.56, 0], [0.36, 0.46, 0.44]);
    const h = (B.parts.head = B.group(b, [0.08, 1.28, 0]));
    B.sph(h, T, [0, 0, 0], [0.36, 0.26, 0.36]);
    B.sph(h, C, [0.22, -0.04, 0], [0.18, 0.18, 0.26]);
    for (const s of [-1, 1]) {
      B.cone(h, T, [-0.04, 0.22, s * 0.2], [0.07, 0.16, 0.06], [s * 0.4, 0, -0.1]);
      B.cap(h, '#1a1a1a', [0.38, 0.03, s * 0.1], [0.01, 0.04, 0.01], [0, 0, PI / 2]);
      B.sph(h, '#ffffff', [0.38, -0.12, s * 0.06], [0.02, 0.03, 0.02]);
      const a = B.arm(b, 0.15, 0.95, s * 0.52, 0.32, 0.12, T, T);
      for (let i = -1; i <= 1; i++) B.cone(a, '#ffffff', [0.06, -0.42, i * 0.04], [0.02, 0.06, 0.02], [0, 0, -2.6]);
      const l = B.leg(B.root, 0.12, s * 0.28, 0.12, 0.14, C);
      for (let i = -1; i <= 1; i++) B.cone(l, '#ffffff', [0.3, -0.06, i * 0.06], [0.025, 0.07, 0.025], [0, 0, -PI / 2]);
    }
    B.sph(h, '#7a2a2a', [0.38, -0.08, 0], [0.02, 0.015, 0.14]);
  };

  // ------------------------------------------------------------------ Vulpix / Ninetales
  function fox(B, o) {
    const b = B.body;
    B.sph(b, o.body, [0, 0.42, 0], [0.34, 0.22, 0.2]);
    if (o.ruff) B.sph(b, o.ruff, [0.22, 0.52, 0], [0.18, 0.2, 0.22]);
    const h = (B.parts.head = B.group(b, [0.34, 0.72, 0]));
    B.sph(h, o.body, [0, 0, 0], [0.21, 0.19, 0.2]);
    B.cone(h, o.body, [0.2, -0.05, 0], [0.08, 0.2, 0.08], [0, 0, -PI / 2]);
    B.sph(h, '#1e1a16', [0.31, -0.04, 0], 0.02);
    for (const s of [-1, 1]) {
      const ear = B.group(h, [-0.02, 0.14, s * 0.12]);
      ear.rotation.set(s * 0.35, 0, 0.1);
      B.cone(ear, o.body, [0, 0.1, 0], [0.07, 0.22, 0.05]);
      B.cone(ear, o.earIn, [0.01, 0.09, 0], [0.045, 0.16, 0.03]);
      B.eye(h, 0.14, 0.04, s * 0.11, 0.05, o.eye, '#ffffff');
      B.leg(B.root, 0.2, s * 0.12, o.leg, 0.055, o.body, o.paw);
      B.leg(B.root, -0.2, s * 0.12, o.leg, 0.055, o.body, o.paw);
    }
    for (let i = 0; i < 3; i++) B.tube(h, o.tuft, [[0.02, 0.12, 0], [0.12 - i * 0.04, 0.26, (i - 1) * 0.06], [0.2 - i * 0.05, 0.2, (i - 1) * 0.1]], 0.04, 0.012);
    const t = (B.parts.tail = B.group(b, [-0.32, 0.48, 0]));
    for (let i = 0; i < o.tails; i++) {
      const a = (i / (o.tails - 1) - 0.5) * 2.2;
      const y = 0.25 + Math.cos(a) * 0.2;
      B.tube(t, o.tail, [[0, 0, 0], [-0.25, y * 0.6, Math.sin(a) * 0.18], [-0.5, y, Math.sin(a) * 0.4], [-0.55 + (o.curl ? 0.12 : 0), y + (o.curl ? 0.18 : 0.05), Math.sin(a) * 0.48]], o.tailR, o.tailR * 0.5);
      if (o.tip) B.sph(t, o.tip, [-0.55, y + 0.05, Math.sin(a) * 0.48], o.tailR * 0.8);
    }
  }
  B_.vulpix = (B) => fox(B, { body: '#c8562e', ruff: '#e8a04a', earIn: '#5a2a1a', eye: '#4a2a1a', tuft: '#f08a3a', tail: '#e0682e', tailR: 0.06, tails: 6, curl: true, leg: 0.24, paw: '#8a3a1a' });
  B_.ninetales = (B) => fox(B, { body: '#f4e2a8', ruff: '#fbf0cc', earIn: '#f0d080', eye: '#c82a2a', tuft: '#fbf0cc', tail: '#f6e6b4', tip: '#f0a048', tailR: 0.07, tails: 9, curl: false, leg: 0.32, paw: '#f4e2a8' });

  // ------------------------------------------------------------------ Psyduck / Golduck
  B_.psyduck = function (B) {
    const Y = '#f6d24a', C = '#f4e4b8';
    const b = B.body;
    B.sph(b, Y, [0, 0.44, 0], [0.32, 0.36, 0.32]);
    const h = (B.parts.head = B.group(b, [0.04, 0.98, 0]));
    B.sph(h, Y, [0, 0, 0], [0.33, 0.29, 0.33]);
    B.sph(h, C, [0.3, -0.08, 0], [0.17, 0.06, 0.15]);
    for (let i = -1; i <= 1; i++) B.tube(h, '#1a1a1a', [[0, 0.27, i * 0.03], [0.02, 0.38, i * 0.05], [0.07, 0.42, i * 0.07]], 0.012, 0.008);
    for (const s of [-1, 1]) {
      B.eye(h, 0.25, 0.08, s * 0.13, 0.055, '#1a1a1a', '#ffffff');
      const a = B.arm(b, 0.08, 0.68, s * 0.3, 0.26, 0.065, Y);
      a.rotation.set(s * 2.4, 0, -0.4); // mãos na cabeça
      B.leg(B.root, 0.04, s * 0.15, 0.14, 0.08, Y, C);
    }
    const t = (B.parts.tail = B.group(b, [-0.3, 0.3, 0]));
    B.cone(t, Y, [-0.05, 0, 0], [0.08, 0.16, 0.08], [0, 0, 1.9]);
  };

  B_.golduck = function (B) {
    const BL = '#4a8ad4', C = '#f0e0a8';
    const b = B.body;
    B.cap(b, BL, [0, 0.72, 0], [0.22, 0.24, 0.21]);
    const h = (B.parts.head = B.group(b, [0.08, 1.28, 0]));
    B.sph(h, BL, [0, 0, 0], [0.22, 0.2, 0.2]);
    B.sph(h, C, [0.22, -0.06, 0], [0.16, 0.05, 0.1]);
    B.sph(h, '#e8323a', [0.16, 0.1, 0], [0.05, 0.05, 0.05], null, B.glowy('#ff2030', 0.6));
    B.cone(h, BL, [-0.12, 0.14, 0], [0.04, 0.14, 0.04], [0, 0, 1.6]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.15, 0.05, s * 0.1, 0.05, '#c82a2a', '#ffffff');
      const a = B.arm(b, 0.05, 0.94, s * 0.26, 0.38, 0.055, BL, C);
      B.leg(B.root, 0.02, s * 0.13, 0.4, 0.075, BL, C);
    }
    const t = (B.parts.tail = B.group(b, [-0.24, 0.45, 0]));
    B.cone(t, BL, [-0.1, -0.05, 0], [0.06, 0.24, 0.06], [0, 0, 2]);
  };

  // ------------------------------------------------------------------ Chikorita / Bayleef / Meganium
  function leafy(B, o) {
    const b = B.body;
    B.sph(b, o.body, [0, 0.38, 0], [0.3, 0.24, 0.22]);
    B.cap(b, o.body, [0.2, 0.38 + o.neck * 0.5, 0], [0.09, o.neck * 0.5, 0.09], [0, 0, -0.35]);
    const h = (B.parts.head = B.group(b, [0.32, 0.58 + o.neck, 0]));
    B.sph(h, o.body, [0, 0, 0], [0.2, 0.18, 0.18]);
    B.sph(h, o.body, [0.12, -0.05, 0], [0.12, 0.1, 0.13]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.14, 0.04, s * 0.1, 0.05, '#c8323a', '#ffffff');
      B.leg(B.root, 0.18, s * 0.13, o.leg, 0.06, o.body);
      B.leg(B.root, -0.16, s * 0.13, o.leg, 0.06, o.body);
    }
    // anel de brotos ou pétalas no pescoço
    const ring = B.group(b, [0.22, 0.42 + o.neck * 0.25, 0]);
    for (let i = 0; i < o.n; i++) {
      const a = (i / o.n) * PI * 2;
      if (o.petals) B.sph(ring, o.ring, [Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17], [0.15, 0.03, 0.09], [0, -a, -0.35]);
      else B.sph(ring, o.ring, [Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12], 0.05);
    }
    if (o.petals) B.sph(ring, '#f4e06a', [0, 0.02, 0], 0.05);
    if (o.leaf) {
      const lf = B.group(h, [-0.02, 0.16, 0]);
      lf.rotation.z = 0.5;
      B.sph(lf, '#4aa84a', [-0.12, 0.2, 0], [0.12, 0.28, 0.03], [0, 0, 0.5]);
      B.cyl(lf, '#3a8a3a', [0, 0.05, 0], [0.015, 0.12, 0.015]);
    }
    if (o.antenna) for (const s of [-1, 1]) B.tube(h, o.body, [[-0.02, 0.15, s * 0.06], [-0.08, 0.32, s * 0.1], [-0.14, 0.4, s * 0.12]], 0.018, 0.01);
    if (o.curls) for (const s of [-1, 1]) B.tube(h, '#3f9a3a', [[-0.05, 0.12, s * 0.05], [-0.18, 0.3, s * 0.08], [-0.05, 0.38, s * 0.1], [0.02, 0.3, s * 0.1]], 0.025, 0.012);
    const t = (B.parts.tail = B.group(b, [-0.3, 0.38, 0]));
    B.cone(t, o.body, [-0.06, 0, 0], [0.06, 0.16, 0.06], [0, 0, 1.9]);
  }
  B_.chikorita = (B) => leafy(B, { body: '#b4dc8a', ring: '#3f9a3a', n: 8, neck: 0.12, leg: 0.18, leaf: true });
  B_.bayleef = (B) => leafy(B, { body: '#e4dc94', ring: '#4aa84a', n: 9, neck: 0.32, leg: 0.26, curls: true });
  B_.meganium = (B) => leafy(B, { body: '#a8d47c', ring: '#f37aa2', n: 10, neck: 0.55, leg: 0.32, petals: true, antenna: true });

  // ------------------------------------------------------------------ Magnemite / Magneton / Magnezone
  function magnemite(B, parent, pos, r) {
    const g = B.group(parent, pos);
    B.sph(g, '#b8c2ce', [0, 0, 0], r);
    B.sph(g, '#ffffff', [r * 0.8, 0.02, 0], [r * 0.3, r * 0.48, r * 0.48], null, B.glowy('#ffffff', 0.2));
    B.sph(g, '#111111', [r * 1.06, 0.02, 0], [r * 0.08, r * 0.17, r * 0.17]);
    for (const s of [-1, 1]) {
      const mg = B.group(g, [0, 0, s * r * 1.05]);
      mg.rotation.x = s * PI / 2;
      B.add(mg, new THREE.TorusGeometry(r * 0.32, r * 0.1, 8, 16, PI), '#9aa4b0', [0, r * 0.05, 0], null, [0, 0, 0]);
      B.cyl(mg, '#e8323a', [r * 0.32, -r * 0.05, 0], [r * 0.11, r * 0.22, r * 0.11]);
      B.cyl(mg, '#3a6ae8', [-r * 0.32, -r * 0.05, 0], [r * 0.11, r * 0.22, r * 0.11]);
      B.cyl(g, '#8a929e', [0, s * r * 0.85, 0], [r * 0.12, r * 0.25, r * 0.12]); // parafusos
    }
    return g;
  }
  B_.magnemite = function (B) {
    B.parts.fly = true;
    B.body.position.y = 0.55;
    magnemite(B, B.body, [0, 0.4, 0], 0.32);
    B.parts.head = B.group(B.body, [0, 0.4, 0]);
  };
  B_.magneton = function (B) {
    B.parts.fly = true;
    B.body.position.y = 0.5;
    magnemite(B, B.body, [0, 0.75, 0], 0.28);
    magnemite(B, B.body, [0, 0.3, 0.32], 0.26);
    magnemite(B, B.body, [0, 0.3, -0.32], 0.26);
    B.parts.head = B.group(B.body, [0, 0.5, 0]);
  };
  B_.magnezone = function (B) {
    B.parts.fly = true;
    const b = B.body;
    b.position.y = 0.45;
    B.sph(b, '#b4bec8', [0, 0.6, 0], 0.4);
    B.sph(b, '#ffffff', [0.33, 0.62, 0], [0.12, 0.17, 0.17], null, B.glowy('#ffffff', 0.2));
    B.sph(b, '#111111', [0.42, 0.62, 0], [0.05, 0.07, 0.07]);
    B.cyl(b, '#9aa4b0', [0, 0.92, 0], [0.42, 0.04, 0.42]); // aba (disco)
    B.cyl(b, '#8a929e', [0, 1.05, 0], [0.12, 0.22, 0.12]);
    B.cone(b, '#d8dee6', [0, 1.25, 0], [0.03, 0.22, 0.03]);
    for (const s of [-1, 1]) {
      const mg = B.group(b, [0, 0.62, s * 0.5]);
      mg.rotation.x = s * PI / 2;
      B.add(mg, new THREE.TorusGeometry(0.14, 0.045, 8, 16, PI), '#9aa4b0', [0, 0.02, 0]);
      B.cyl(mg, '#e8323a', [0.14, -0.04, 0], [0.05, 0.1, 0.05]);
      B.cyl(mg, '#3a6ae8', [-0.14, -0.04, 0], [0.05, 0.1, 0.05]);
      B.sph(b, '#a8b2be', [-0.1, 0.25, s * 0.28], 0.12);
    }
    B.sph(b, '#a8b2be', [0, 0.12, 0], 0.13);
    B.parts.head = B.group(b, [0, 0.6, 0]);
  };

  // ------------------------------------------------------------------ Spheal / Sealeo / Walrein
  B_.spheal = function (B) {
    const BL = '#7ab8ea', C = '#f2ead0';
    const b = B.body;
    B.sph(b, BL, [0, 0.42, 0], 0.42);
    B.sph(b, C, [0.26, 0.32, 0], [0.22, 0.26, 0.3]);
    for (const [y, z] of [[0.72, 0.1], [0.62, -0.25], [0.55, 0.3], [0.78, -0.08]]) B.sph(b, '#ffffff', [-0.18, y, z], 0.04);
    const h = (B.parts.head = B.group(b, [0.1, 0.55, 0]));
    for (const s of [-1, 1]) {
      B.eye(h, 0.28, 0.08, s * 0.12, 0.055, '#1a1a1a', '#ffffff');
      for (let i = 0; i < 2; i++) B.cyl(h, '#e8eef4', [0.34, -0.06 - i * 0.03, s * 0.12], [0.006, 0.16, 0.006], [s * 0.2, 0, PI / 2 - s * 0.3]);
      const fl = B.group(b, [0.05, 0.3, s * 0.4]);
      B.sph(fl, BL, [0.05, 0, s * 0.06], [0.14, 0.05, 0.1], [0, s * 0.4, s * 0.4]);
      B.parts.arms.push(fl);
    }
    B.sph(h, '#3a4a6a', [0.38, -0.02, 0], 0.03);
  };

  B_.sealeo = function (B) {
    const BL = '#6aa4dc', C = '#f2ead0';
    const b = B.body;
    B.sph(b, BL, [0, 0.5, 0], [0.42, 0.48, 0.4]);
    B.sph(b, C, [0.25, 0.42, 0], [0.24, 0.34, 0.3]);
    const h = (B.parts.head = B.group(b, [0.2, 0.98, 0]));
    B.sph(h, BL, [0, 0, 0], [0.26, 0.24, 0.26]);
    B.sph(h, '#f4f6fa', [0.18, -0.1, 0], [0.12, 0.1, 0.22]); // bigode branco
    B.sph(h, '#e8a0b0', [0.28, -0.02, 0], 0.04);
    for (const s of [-1, 1]) {
      B.eye(h, 0.18, 0.08, s * 0.12, 0.05, '#1a1a1a', '#ffffff');
      const fl = B.group(b, [0.1, 0.55, s * 0.4]);
      B.sph(fl, BL, [0.08, -0.1, s * 0.05], [0.18, 0.06, 0.12], [0, s * 0.3, s * 0.7]);
      B.parts.arms.push(fl);
      B.sph(B.root, BL, [-0.4, 0.06, s * 0.16], [0.2, 0.05, 0.12], [0, s * 0.5, 0]); // nadadeiras
    }
  };

  B_.walrein = function (B) {
    const BL = '#5a88c8', W = '#f2f6fa';
    const b = B.body;
    B.sph(b, BL, [0, 0.58, 0], [0.55, 0.55, 0.52]);
    B.sph(b, '#f2ead0', [0.3, 0.5, 0], [0.3, 0.4, 0.38]);
    B.sph(b, W, [0.1, 0.92, 0], [0.36, 0.22, 0.52]); // juba branca
    const h = (B.parts.head = B.group(b, [0.3, 1.08, 0]));
    B.sph(h, BL, [0, 0, 0], [0.25, 0.22, 0.25]);
    B.sph(h, W, [0.17, -0.1, 0], [0.13, 0.1, 0.22]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.16, 0.07, s * 0.12, 0.045, '#1a1a1a', '#ffffff');
      B.tube(h, '#fbfbf4', [[0.2, -0.14, s * 0.1], [0.26, -0.36, s * 0.13], [0.36, -0.52, s * 0.11]], 0.04, 0.012); // presas
      const fl = B.group(b, [0.15, 0.55, s * 0.52]);
      B.sph(fl, BL, [0.1, -0.15, s * 0.04], [0.22, 0.07, 0.14], [0, s * 0.3, s * 0.6]);
      B.parts.arms.push(fl);
      B.sph(B.root, BL, [-0.5, 0.06, s * 0.2], [0.26, 0.06, 0.15], [0, s * 0.5, 0]);
    }
    B.sph(h, '#3a3a50', [0.25, 0.0, 0], 0.035);
  };

  // ------------------------------------------------------------------ Snorunt / Glalie
  B_.snorunt = function (B) {
    const H = '#f2e4ae';
    const b = B.body;
    B.cone(b, H, [0, 0.5, 0], [0.36, 0.95, 0.36]);
    B.sph(b, H, [0, 0.62, 0], [0.3, 0.36, 0.3]);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + PI / 4; B.cone(b, H, [Math.cos(a) * 0.3, 0.1, Math.sin(a) * 0.3], [0.1, 0.18, 0.1], [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]); }
    const h = (B.parts.head = B.group(b, [0.12, 0.66, 0]));
    B.sph(h, '#24242c', [0.12, 0, 0], [0.16, 0.2, 0.22]);
    for (const s of [-1, 1]) {
      const e = B.group(h, [0.26, 0.03, s * 0.08]);
      e.rotation.y = -s * 0.4;
      B.sph(e, '#f8e8a8', [0, 0, 0], [0.025, 0.09, 0.055], null, B.glowy('#f8d860', 0.4));
      B.sph(e, '#24242c', [0.015, 0.0, 0], [0.015, 0.045, 0.028]);
      B.leg(B.root, 0.02, s * 0.12, 0.1, 0.07, '#2a2a30');
    }
  };

  B_.glalie = function (B) {
    B.parts.fly = true;
    const b = B.body;
    b.position.y = 0.35;
    B.sph(b, '#d4e4ee', [0, 0.6, 0], 0.5);
    B.sph(b, '#24242e', [0.14, 0.66, 0], [0.42, 0.2, 0.48]); // máscara preta
    const h = (B.parts.head = B.group(b, [0, 0.6, 0]));
    for (const s of [-1, 1]) {
      const e = B.group(h, [0.5, 0.06, s * 0.17]);
      e.rotation.set(0, -s * 0.5, s * -0.3);
      B.sph(e, '#f8e040', [0, 0, 0], [0.03, 0.06, 0.1], null, B.glowy('#f8d020', 0.8));
      B.sph(e, '#24242e', [0.02, 0, 0], [0.015, 0.03, 0.03]);
      B.cone(b, '#24242e', [-0.05, 1.0, s * 0.32], [0.1, 0.36, 0.1], [s * 0.9, 0, -0.3]); // chifres
    }
    B.sph(b, '#ffffff', [0.3, 0.3, 0], [0.26, 0.12, 0.36]); // mandíbula
    for (let i = -2; i <= 2; i++) B.cone(b, '#9ae4ff', [0.44, 0.38, i * 0.09], [0.03, 0.1, 0.03], null, B.glowy('#6ad0ff', 0.4));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; B.add(b, B.G.rock, '#a8dcf0', [-0.1 + Math.cos(a) * 0.36, 0.25, Math.sin(a) * 0.36], 0.12, [i, i, 0], { flatShading: true, transparent: true, opacity: 0.85 }); }
  };

  // ------------------------------------------------------------------ Riolu / Lucario
  B_.riolu = function (B) {
    const BL = '#4a8ad0', K = '#24242e';
    const b = B.body;
    B.cap(b, BL, [0, 0.62, 0], [0.2, 0.16, 0.19]);
    B.sph(b, K, [0, 0.4, 0], [0.22, 0.16, 0.21]);
    const h = (B.parts.head = B.group(b, [0.06, 1.0, 0]));
    B.sph(h, BL, [0, 0, 0], [0.24, 0.22, 0.24]);
    B.sph(h, K, [0.12, 0.04, 0], [0.14, 0.06, 0.26]); // máscara
    B.sph(h, K, [0.2, -0.06, 0], [0.08, 0.07, 0.1]);
    for (const s of [-1, 1]) {
      const ear = B.group(h, [-0.04, 0.12, s * 0.16]);
      ear.rotation.set(s * 1.2, 0, 0.2);
      B.sph(ear, BL, [0, 0.16, 0], [0.06, 0.2, 0.04]);
      B.eye(h, 0.2, 0.04, s * 0.1, 0.05, '#c82a2a', '#ffffff');
      B.arm(b, 0.06, 0.76, s * 0.24, 0.24, 0.055, BL, K);
      B.leg(B.root, 0.02, s * 0.12, 0.22, 0.07, K);
    }
    const t = (B.parts.tail = B.group(b, [-0.2, 0.42, 0]));
    B.sph(t, BL, [-0.1, 0.02, 0], [0.12, 0.08, 0.08], [0, 0, 0.5]);
  };

  B_.lucario = function (B) {
    const BL = '#4a80c8', K = '#24242e', C = '#eadaa8';
    const b = B.body;
    B.cap(b, C, [0, 0.82, 0], [0.18, 0.2, 0.17]);
    B.cap(b, K, [0, 0.5, 0], [0.17, 0.1, 0.16]);
    B.cone(b, '#f2f2f2', [0.2, 0.86, 0], [0.04, 0.14, 0.04], [0, 0, -PI / 2]); // espinho no peito
    const h = (B.parts.head = B.group(b, [0.06, 1.3, 0]));
    B.sph(h, BL, [0, 0, 0], [0.2, 0.19, 0.19]);
    B.cone(h, BL, [0.2, -0.04, 0], [0.08, 0.18, 0.08], [0, 0, -PI / 2]);
    B.sph(h, K, [0.1, 0.03, 0], [0.12, 0.05, 0.21]);
    B.sph(h, K, [0.3, -0.04, 0], 0.025);
    for (const s of [-1, 1]) {
      const ear = B.group(h, [-0.04, 0.12, s * 0.12]);
      ear.rotation.set(s * 0.3, 0, -0.2);
      B.cone(ear, BL, [0, 0.12, 0], [0.06, 0.26, 0.04]);
      B.eye(h, 0.15, 0.04, s * 0.09, 0.045, '#c82a2a', '#ffffff');
      for (let i = 0; i < 2; i++) B.tube(h, K, [[-0.12, 0.0 - i * 0.06, s * 0.06], [-0.24, -0.12 - i * 0.06, s * 0.1], [-0.3, -0.3 - i * 0.06, s * 0.12]], 0.025, 0.035);
      const a = B.arm(b, 0.04, 1.02, s * 0.24, 0.36, 0.055, BL, K);
      B.cone(a, '#f2f2f2', [-0.05, -0.38, 0], [0.025, 0.1, 0.025], [0, 0, 2.2]);
      B.leg(B.root, 0.02, s * 0.12, 0.42, 0.075, K);
    }
    const t = (B.parts.tail = B.group(b, [-0.2, 0.55, 0]));
    B.sph(t, BL, [-0.12, -0.05, 0], [0.16, 0.08, 0.08], [0, 0, 0.6]);
  };

  // ------------------------------------------------------------------ Ekans / Arbok
  function snake(B, o) {
    const b = B.body;
    // corpo enrolado no chão + pescoço erguido
    B.tube(b, o.body, [[0.15, 0.12, 0.22], [-0.2, 0.12, 0.25], [-0.32, 0.12, -0.05], [-0.1, 0.12, -0.25], [0.15, 0.13, -0.15], [0.15, 0.2, 0.05], [0.12, o.neck * 0.6, 0.05], [0.18, o.neck, 0]], o.r, o.r * 0.8);
    B.tube(b, o.body, [[-0.2, 0.1, 0.25], [-0.45, 0.08, 0.3], [-0.6, 0.1, 0.15]], o.r * 0.8, o.r * 0.3);
    B.sph(b, o.belly, [0.2, o.neck * 0.65, 0.05], [o.r * 0.7, o.neck * 0.3, o.r * 0.9]);
    if (o.rattle) B.sph(b, o.rattle, [-0.62, 0.12, 0.15], [0.06, 0.05, 0.05]);
    if (o.hood) {
      const hd = B.group(b, [0.12, o.neck - 0.05, 0]);
      B.sph(hd, o.body, [0, 0, 0], [0.06, 0.32, 0.34]);
      B.sph(hd, '#f2d23a', [0.05, 0.05, 0], [0.02, 0.2, 0.24]);
      B.sph(hd, '#c82a2a', [0.065, 0.06, 0], [0.015, 0.12, 0.16]);
      B.sph(hd, '#24242e', [0.075, 0.06, 0], [0.012, 0.06, 0.1]);
    }
    const h = (B.parts.head = B.group(b, [0.24, o.neck + 0.12, 0]));
    B.sph(h, o.body, [0, 0, 0], [0.2, 0.15, 0.17]);
    B.sph(h, o.body, [0.12, -0.04, 0], [0.12, 0.08, 0.12]);
    if (o.band) B.cyl(b, o.band, [0.18, o.neck - 0.02, 0], [o.r * 1.05, 0.04, o.r * 1.05]);
    for (const s of [-1, 1]) B.eye(h, 0.14, 0.05, s * 0.1, 0.045, '#1a1a1a', o.eye);
    B.sph(h, '#7a1a2a', [0.18, -0.08, 0], [0.04, 0.015, 0.08]);
  }
  B_.ekans = (B) => snake(B, { body: '#8e5ab4', belly: '#e6d27a', r: 0.1, neck: 0.62, band: '#f2d23a', rattle: '#f2d23a', eye: '#f8e870' });
  B_.arbok = (B) => snake(B, { body: '#7a4aa8', belly: '#e6d27a', r: 0.13, neck: 0.95, hood: true, eye: '#f8e870' });

  // ------------------------------------------------------------------ Koffing / Weezing
  function gasBall(B, parent, pos, r) {
    const g = B.group(parent, pos);
    B.sph(g, '#8a6aa8', [0, 0, 0], r);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2, y = Math.sin(i * 2.3) * 0.5;
      B.cyl(g, '#a08ac0', [Math.cos(a) * r * 0.88, y * r, Math.sin(a) * r * 0.88], [r * 0.14, r * 0.2, r * 0.14], [Math.sin(a) * PI / 2, 0, -Math.cos(a) * PI / 2]);
    }
    B.sph(g, '#e8dcb0', [r * 0.75, -r * 0.45, 0], [r * 0.1, r * 0.15, r * 0.2]); // caveira
    for (const s of [-1, 1]) {
      B.eye(g, r * 0.78, r * 0.25, s * r * 0.3, r * 0.17, '#1a1a1a', '#ffffff');
    }
    B.sph(g, '#3a1a3a', [r * 0.9, -r * 0.05, 0], [r * 0.05, r * 0.06, r * 0.3]);
    return g;
  }
  B_.koffing = function (B) {
    B.parts.fly = true;
    B.body.position.y = 0.55;
    gasBall(B, B.body, [0, 0.45, 0], 0.42);
    B.parts.head = B.group(B.body, [0, 0.45, 0]);
    B.parts.gas = [];
  };
  B_.weezing = function (B) {
    B.parts.fly = true;
    B.body.position.y = 0.5;
    gasBall(B, B.body, [0, 0.72, 0.18], 0.4);
    gasBall(B, B.body, [-0.05, 0.38, -0.3], 0.28);
    B.cyl(B.body, '#8a6aa8', [0, 0.55, -0.06], [0.12, 0.32, 0.12], [0.9, 0, 0]);
    B.parts.head = B.group(B.body, [0, 0.6, 0]);
  };

  // ------------------------------------------------------------------ Sandshrew / Sandslash
  B_.sandshrew = function (B) {
    const Y = '#e8c860', C = '#f6ecc8';
    const b = B.body;
    B.sph(b, Y, [0, 0.44, 0], [0.32, 0.36, 0.32]);
    B.sph(b, C, [0.14, 0.4, 0], [0.22, 0.28, 0.25]);
    for (let r = 0; r < 3; r++) B.sph(b, '#c8a040', [-0.2, 0.35 + r * 0.16, 0], [0.16, 0.012, 0.3], [0, 0, 0.5 - r * 0.3]);
    const h = (B.parts.head = B.group(b, [0.08, 0.88, 0]));
    B.sph(h, Y, [0, 0, 0], [0.25, 0.22, 0.25]);
    B.sph(h, Y, [0.18, -0.05, 0], [0.12, 0.08, 0.1]);
    for (const s of [-1, 1]) {
      B.cone(h, Y, [-0.04, 0.18, s * 0.17], [0.06, 0.14, 0.04], [s * 0.6, 0, -0.2]);
      B.eye(h, 0.18, 0.05, s * 0.11, 0.05, '#1a1a1a', '#ffffff');
      const a = B.arm(b, 0.12, 0.6, s * 0.3, 0.2, 0.06, Y, C);
      for (let i = -1; i <= 1; i++) B.cone(a, '#ffffff', [0.03, -0.27, i * 0.03], [0.015, 0.06, 0.015], [0, 0, -2.6]);
      B.leg(B.root, 0.04, s * 0.16, 0.14, 0.08, Y, C);
    }
    B.sph(h, '#3a2a1a', [0.3, -0.04, 0], 0.02);
    const t = (B.parts.tail = B.group(b, [-0.3, 0.2, 0]));
    B.cone(t, '#c8a040', [-0.06, 0, 0], [0.06, 0.16, 0.06], [0, 0, 1.9]);
  };

  B_.sandslash = function (B) {
    const Y = '#e0b848', BR = '#a8702a';
    const b = B.body;
    B.sph(b, Y, [0, 0.55, 0], [0.34, 0.42, 0.32]);
    B.sph(b, '#f6ecc8', [0.15, 0.5, 0], [0.2, 0.32, 0.24]);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * PI * 1.6 - 0.8, row = i % 2;
      B.cone(b, BR, [-0.22 - row * 0.04, 0.5 + Math.cos(a) * 0.32, Math.sin(a) * 0.32], [0.06, 0.36, 0.06], [Math.sin(a) * 0.9, 0, 1.1 + Math.cos(a) * 0.5]);
    }
    const h = (B.parts.head = B.group(b, [0.12, 1.02, 0]));
    B.sph(h, Y, [0, 0, 0], [0.22, 0.2, 0.22]);
    B.cone(h, Y, [0.2, -0.04, 0], [0.07, 0.16, 0.07], [0, 0, -PI / 2]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.15, 0.05, s * 0.1, 0.045, '#1a1a1a', '#ffffff');
      const a = B.arm(b, 0.1, 0.74, s * 0.32, 0.28, 0.065, Y, Y);
      for (let i = -1; i <= 1; i++) B.cone(a, '#f8f8f0', [0.04, -0.38, i * 0.04], [0.02, 0.14, 0.02], [0, 0, -2.6]);
      B.leg(B.root, 0.03, s * 0.16, 0.2, 0.09, Y);
    }
    const t = (B.parts.tail = B.group(b, [-0.3, 0.2, 0]));
    B.cone(t, Y, [-0.08, 0, 0], [0.06, 0.2, 0.06], [0, 0, 1.9]);
  };

  // ------------------------------------------------------------------ Cubone / Marowak
  function boneUser(B, o) {
    const BR = o.body, C = '#f2e2b8', SK = '#ecebe0';
    const b = B.body;
    B.sph(b, BR, [0, 0.42, 0], [0.3, 0.34, 0.3]);
    B.sph(b, C, [0.14, 0.38, 0], [0.18, 0.26, 0.23]);
    const h = (B.parts.head = B.group(b, [0.08, 0.86 + o.tall, 0]));
    B.sph(h, BR, [0.02, -0.04, 0], [0.22, 0.2, 0.22]);
    B.sph(h, SK, [0, 0.04, 0], [0.28, 0.24, 0.27]); // crânio
    B.sph(h, SK, [0.24, -0.06, 0], [0.12, 0.08, 0.12]);
    for (const s of [-1, 1]) {
      B.cone(h, SK, [-0.08, 0.2, s * 0.18], [0.06, o.horn, 0.05], [s * 0.5, 0, 0.6]);
      B.sph(h, '#2a2a2a', [0.24, 0.06, s * 0.1], [0.04, 0.05, 0.05]);
      B.eye(h, 0.25, 0.05, s * 0.1, 0.03, '#1a1a1a', '#ffffff');
      B.leg(B.root, 0.03, s * 0.15, 0.14 + o.tall * 0.5, 0.08, BR, C);
    }
    const ra = B.arm(b, 0.1, 0.62 + o.tall * 0.5, 0.3, 0.22, 0.06, BR);
    B.arm(b, 0.1, 0.62 + o.tall * 0.5, -0.3, 0.22, 0.06, BR);
    const bone = B.group(ra, [0.08, -0.3, 0.06]);
    bone.rotation.set(0.4, 0, -1.25);
    B.cyl(bone, SK, [0, 0.12, 0], [0.025, o.bone, 0.025]);
    for (const k of [-1, 1]) for (const z of [-1, 1]) B.sph(bone, SK, [z * 0.025, 0.12 + k * o.bone * 0.5, 0], 0.04);
    const t = (B.parts.tail = B.group(b, [-0.28, 0.2, 0]));
    B.cone(t, BR, [-0.06, 0, 0], [0.06, 0.16, 0.06], [0, 0, 1.9]);
  }
  B_.cubone = (B) => boneUser(B, { body: '#b08050', tall: 0, horn: 0.12, bone: 0.4 });
  B_.marowak = (B) => boneUser(B, { body: '#8e6844', tall: 0.12, horn: 0.24, bone: 0.55 });
})(window.PR);
