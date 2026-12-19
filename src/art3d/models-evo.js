// Modelos das evoluções dos 9 primeiros Pokémon (Raichu, Charmeleon, Charizard...).
// Mesma convenção de src/art3d/models.js: origem nos pés, +X frente, +Y cima.
(function (PR) {
  if (!window.THREE || !PR.Models3D) return;
  const M3 = PR.Models3D;
  const B_ = M3.builders;
  const PI = Math.PI;

  // ------------------------------------------------------------------ Raichu
  B_.raichu = function (B) {
    const O = '#f08a2a', C = '#f8d8a0', D = '#5a3418';
    const b = B.body;
    B.sph(b, O, [0, 0.5, 0], [0.36, 0.42, 0.35]);
    B.sph(b, C, [0.15, 0.45, 0], [0.24, 0.32, 0.27]);
    const h = (B.parts.head = B.group(b, [0.08, 1.02, 0]));
    B.sph(h, O, [0, 0, 0], [0.33, 0.3, 0.36]);
    for (const s of [-1, 1]) {
      const ear = B.group(h, [-0.06, 0.16, s * 0.2]);
      ear.rotation.set(s * 0.95, 0, -0.35);
      B.sph(ear, D, [0, 0.24, 0], [0.09, 0.3, 0.05]);
      B.sph(ear, '#f4c040', [0.01, 0.2, s * 0.01], [0.06, 0.2, 0.04]);
      B.eye(h, 0.26, 0.06, s * 0.14, 0.075);
      B.sph(h, '#ffe84a', [0.2, -0.09, s * 0.25], [0.05, 0.07, 0.07]);
      B.arm(b, 0.16, 0.7, s * 0.29, 0.26, 0.065, O, '#f0c890');
      B.leg(B.root, 0.02, s * 0.17, 0.18, 0.08, O, D);
    }
    B.sph(h, '#1e1a16', [0.34, -0.02, 0], [0.02, 0.015, 0.025]);
    const t = (B.parts.tail = B.group(b, [-0.32, 0.25, 0]));
    B.tube(t, D, [[0, 0, 0], [-0.3, 0.05, 0], [-0.5, 0.3, 0], [-0.55, 0.6, 0]], 0.03, 0.02);
    const bolt = B.group(t, [-0.55, 0.72, 0]);
    B.cone(bolt, '#ffd83a', [0, 0, 0], [0.09, 0.28, 0.04], [0, 0, 0.6], B.glowy('#ffb000', 0.4));
    B.cone(bolt, '#ffd83a', [0.05, 0.12, 0], [0.07, 0.22, 0.04], [0, 0, -2.4], B.glowy('#ffb000', 0.4));
  };

  // ------------------------------------------------------------------ Charmeleon (vermelho, chifre atrás da cabeça, garras)
  B_.charmeleon = function (B) {
    const R = '#d9472e', C = '#f6cf8a';
    const b = B.body;
    B.cap(b, R, [0, 0.6, 0], [0.26, 0.2, 0.25], [0, 0, -0.12]);
    B.sph(b, C, [0.12, 0.52, 0], [0.18, 0.3, 0.2]);
    const h = (B.parts.head = B.group(b, [0.14, 1.12, 0]));
    B.sph(h, R, [0, 0, 0], [0.26, 0.24, 0.25]);
    B.sph(h, R, [0.2, -0.06, 0], [0.22, 0.13, 0.17]);
    B.cone(h, R, [-0.24, 0.06, 0], [0.07, 0.3, 0.06], [0, 0, 1.9]); // chifre para trás
    for (const s of [-1, 1]) {
      B.eye(h, 0.2, 0.06, s * 0.14, 0.07, '#1e4a7a', '#ffffff');
      B.sph(h, '#3a1a0a', [0.34, 0.0, s * 0.05], 0.012);
      const a = B.arm(b, 0.1, 0.78, s * 0.25, 0.3, 0.065, R, R);
      for (let i = -1; i <= 1; i++) B.cone(a, '#ffffff', [0.04, -0.38, i * 0.03], [0.018, 0.07, 0.018], [0, 0, -2.6]);
      const l = B.leg(B.root, 0.0, s * 0.15, 0.3, 0.09, R);
      for (let i = -1; i <= 1; i++) B.cone(l, '#ffffff', [0.17, -0.28, i * 0.04], [0.02, 0.06, 0.02], [0, 0, -PI / 2]);
    }
    const t = (B.parts.tail = B.group(b, [-0.24, 0.36, 0]));
    B.tube(t, R, [[0, 0, 0], [-0.3, -0.12, 0], [-0.6, 0.0, 0], [-0.72, 0.3, 0]], 0.09, 0.035);
    B.flame(t, [-0.72, 0.42, 0], 0.1);
  };

  // ------------------------------------------------------------------ Charizard (laranja, asas com membrana azul-esverdeada, pescoço longo)
  B_.charizard = function (B) {
    const O = '#f08a36', C = '#f6d48e', W = '#2f8a92';
    const b = B.body;
    B.sph(b, O, [0, 0.66, 0], [0.33, 0.42, 0.32]);
    B.sph(b, C, [0.14, 0.6, 0], [0.22, 0.36, 0.25]);
    B.tube(b, O, [[0.05, 0.95, 0], [0.12, 1.15, 0], [0.16, 1.3, 0]], 0.13, 0.11); // pescoço
    const h = (B.parts.head = B.group(b, [0.2, 1.42, 0]));
    B.sph(h, O, [0, 0, 0], [0.22, 0.19, 0.19]);
    B.sph(h, O, [0.18, -0.05, 0], [0.2, 0.11, 0.14]);
    for (const s of [-1, 1]) {
      B.cone(h, O, [-0.18, 0.12, s * 0.08], [0.045, 0.26, 0.045], [s * 0.2, 0, 2.0]); // chifres
      B.eye(h, 0.14, 0.05, s * 0.12, 0.055, '#1e4a7a', '#ffffff');
      B.sph(h, '#3a1a0a', [0.36, 0.0, s * 0.045], 0.012);
      const a = B.arm(b, 0.12, 0.95, s * 0.28, 0.28, 0.06, O, O);
      for (let i = -1; i <= 1; i++) B.cone(a, '#ffffff', [0.04, -0.35, i * 0.03], [0.016, 0.06, 0.016], [0, 0, -2.6]);
      const l = B.leg(B.root, -0.02, s * 0.18, 0.34, 0.12, O);
      for (let i = -1; i <= 1; i++) B.cone(l, '#ffffff', [0.22, -0.32, i * 0.05], [0.022, 0.06, 0.022], [0, 0, -PI / 2]);
      B.wing(b, [-0.12, 1.0, s * 0.18], s, { span: 0.95, chord: 0.9, color: W, bone: O, boneR: 1.4, lift: 0.75, sweep: 0.25, flap: 0.3 });
    }
    B.sph(h, '#6a2a1a', [0.3, -0.1, 0], [0.06, 0.012, 0.09]);
    const t = (B.parts.tail = B.group(b, [-0.28, 0.42, 0]));
    B.tube(t, O, [[0, 0, 0], [-0.35, -0.2, 0], [-0.7, -0.08, 0], [-0.85, 0.25, 0]], 0.12, 0.04);
    B.flame(t, [-0.85, 0.38, 0], 0.13);
  };

  // ------------------------------------------------------------------ Wartortle (orelhas de pena, cauda felpuda)
  B_.wartortle = function (B) {
    const S = '#7d9fe8', SH = '#a8693a', P = '#f2e3a0';
    const b = B.body;
    B.sph(b, S, [0, 0.52, 0], [0.31, 0.4, 0.31]);
    const shell = B.group(b, [0, 0, 0]);
    B.sph(shell, SH, [-0.12, 0.53, 0], [0.29, 0.42, 0.37]);
    B.sph(shell, '#f4ecd0', [-0.1, 0.53, 0], [0.28, 0.43, 0.38], null, { side: THREE.BackSide });
    B.sph(shell, P, [0.14, 0.5, 0], [0.2, 0.34, 0.27]);
    B.parts.shell = shell;
    const h = (B.parts.head = B.group(b, [0.08, 1.06, 0]));
    B.sph(h, S, [0, 0, 0], [0.29, 0.27, 0.28]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.21, 0.06, s * 0.13, 0.08, '#4a2a1a', '#ffffff');
      const ear = B.group(h, [-0.08, 0.14, s * 0.22]);
      ear.rotation.set(s * 0.6, 0, 0.4);
      B.sph(ear, '#eef4ff', [0, 0.14, 0], [0.06, 0.2, 0.05]);
      B.sph(ear, S, [0.02, 0.08, s * 0.01], [0.05, 0.12, 0.045]);
      B.arm(b, 0.12, 0.7, s * 0.29, 0.26, 0.065, S);
      B.leg(B.root, 0.02, s * 0.16, 0.2, 0.085, S);
    }
    B.sph(h, '#5a2a20', [0.27, -0.1, 0], [0.03, 0.02, 0.08]);
    const t = (B.parts.tail = B.group(b, [-0.38, 0.25, 0]));
    B.sph(t, '#eef4ff', [-0.15, 0.08, 0], [0.24, 0.14, 0.12], [0, 0, 0.6]);
    B.sph(t, '#b8c8f0', [-0.3, 0.2, 0], [0.16, 0.1, 0.09], [0, 0, 1.0]);
  };

  // ------------------------------------------------------------------ Blastoise (canhões no casco)
  B_.blastoise = function (B) {
    const S = '#5a8ad8', SH = '#8a5a30', P = '#f2e3a0';
    const b = B.body;
    B.sph(b, S, [0, 0.62, 0], [0.38, 0.48, 0.38]);
    const shell = B.group(b, [0, 0, 0]);
    B.sph(shell, SH, [-0.14, 0.63, 0], [0.36, 0.52, 0.46]);
    B.sph(shell, '#f4ecd0', [-0.12, 0.63, 0], [0.35, 0.53, 0.47], null, { side: THREE.BackSide });
    B.sph(shell, P, [0.17, 0.6, 0], [0.24, 0.4, 0.32]);
    for (const s of [-1, 1]) {
      const cn = B.group(shell, [-0.15, 1.02, s * 0.3]);
      cn.rotation.z = -1.25;
      B.cyl(cn, '#b8c0cc', [0, 0.12, 0], [0.065, 0.36, 0.065], null, {});
      B.cyl(cn, '#5a606a', [0, 0.3, 0], [0.05, 0.02, 0.05]);
      B.cyl(cn, '#8a909a', [0, -0.05, 0], [0.09, 0.08, 0.09]);
    }
    B.parts.shell = shell;
    const h = (B.parts.head = B.group(b, [0.14, 1.2, 0]));
    B.sph(h, S, [0, 0, 0], [0.25, 0.22, 0.24]);
    B.sph(h, S, [0.13, -0.06, 0], [0.17, 0.12, 0.18]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.17, 0.06, s * 0.12, 0.06, '#4a2a1a', '#ffffff');
      B.sph(h, S, [-0.04, 0.16, s * 0.15], [0.07, 0.08, 0.06]);
      B.arm(b, 0.12, 0.85, s * 0.36, 0.34, 0.1, S);
      B.leg(B.root, 0.02, s * 0.2, 0.26, 0.13, S);
    }
    const t = (B.parts.tail = B.group(b, [-0.45, 0.22, 0]));
    B.cone(t, S, [-0.1, 0, 0], [0.08, 0.25, 0.08], [0, 0, 1.9]);
  };

  // ------------------------------------------------------------------ Ivysaur (botão de flor rosa)
  B_.ivysaur = function (B) {
    const K = '#6cbfb0', SP = '#3f8a80';
    const b = B.body;
    B.sph(b, K, [0, 0.46, 0], [0.46, 0.31, 0.35]);
    for (const [x, z] of [[0.12, 0.22], [-0.18, -0.24], [0.22, -0.2]]) B.sph(b, SP, [x, 0.6, z], [0.09, 0.04, 0.08]);
    const h = (B.parts.head = B.group(b, [0.42, 0.68, 0]));
    B.sph(h, K, [0, 0, 0], [0.3, 0.24, 0.32]);
    B.sph(h, K, [0.14, -0.06, 0], [0.2, 0.16, 0.27]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.2, 0.06, s * 0.18, 0.07, '#c8323a', '#ffffff');
      const ear = B.group(h, [-0.06, 0.2, s * 0.2]);
      ear.rotation.x = s * 0.5;
      B.cone(ear, K, [0, 0.07, 0], [0.065, 0.16, 0.05]);
      B.leg(B.root, 0.24, s * 0.22, 0.26, 0.095, K, '#e8f8f0');
      B.leg(B.root, -0.24, s * 0.22, 0.26, 0.095, K, '#e8f8f0');
    }
    const bud = B.group(b, [-0.08, 0.8, 0]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + 0.4;
      B.sph(bud, '#3f9a3a', [Math.cos(a) * 0.22, 0.04, Math.sin(a) * 0.22], [0.26, 0.04, 0.12], [0, -a, 0]);
    }
    B.sph(bud, '#e87aa0', [0, 0.2, 0], [0.18, 0.22, 0.18]);
    B.sph(bud, '#3f9a3a', [0, 0.1, 0], [0.16, 0.12, 0.16]);
    B.parts.bulb = bud;
  };

  // ------------------------------------------------------------------ Venusaur (flor gigante nas costas)
  B_.venusaur = function (B) {
    const K = '#5fb0a6', SP = '#3a7a70';
    const b = B.body;
    B.sph(b, K, [0, 0.55, 0], [0.55, 0.38, 0.45]);
    for (const [x, z] of [[0.12, 0.3], [-0.22, -0.3], [0.25, -0.28], [-0.05, 0.38]]) B.sph(b, SP, [x, 0.75, z], [0.1, 0.05, 0.09]);
    const h = (B.parts.head = B.group(b, [0.5, 0.72, 0]));
    B.sph(h, K, [0, 0, 0], [0.28, 0.22, 0.32]);
    B.sph(h, K, [0.14, -0.06, 0], [0.18, 0.13, 0.27]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.18, 0.06, s * 0.17, 0.055, '#c8323a', '#ffffff');
      const ear = B.group(h, [-0.06, 0.18, s * 0.2]);
      ear.rotation.x = s * 0.6;
      B.cone(ear, K, [0, 0.06, 0], [0.06, 0.14, 0.05]);
      B.leg(B.root, 0.3, s * 0.3, 0.3, 0.13, K, '#e8f8f0');
      B.leg(B.root, -0.3, s * 0.3, 0.3, 0.13, K, '#e8f8f0');
    }
    const fl = B.group(b, [-0.1, 0.95, 0]);
    B.cyl(fl, '#8a5a3a', [0, 0.08, 0], [0.12, 0.2, 0.12]);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2;
      const pt = B.group(fl, [Math.cos(a) * 0.32, 0.22, Math.sin(a) * 0.32]);
      pt.rotation.y = -a;
      B.sph(pt, '#f06a8a', [0, 0, 0], [0.34, 0.05, 0.22], [0, 0, 0.12]);
      for (const k of [-1, 1]) B.sph(pt, '#fff2f6', [0.05, 0.035, k * 0.08], [0.06, 0.012, 0.04]);
    }
    B.sph(fl, '#ffe04a', [0, 0.28, 0], [0.12, 0.06, 0.12]);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2 + 0.6;
      B.sph(fl, '#3f8a3a', [Math.cos(a) * 0.4, 0.05, Math.sin(a) * 0.4], [0.32, 0.04, 0.13], [0, -a, -0.3]);
    }
    B.parts.bulb = fl;
  };

  // ------------------------------------------------------------------ Haunter (mãos soltas, cabeça com espinhos)
  B_.haunter = function (B) {
    const P = '#6a4aa8', D = '#3e2a6a';
    const b = B.body;
    b.position.y = 0.4;
    B.parts.fly = true;
    B.sph(b, P, [0, 0.55, 0], [0.34, 0.36, 0.34]);
    B.cone(b, P, [-0.1, 0.18, 0], [0.22, 0.42, 0.2], [0, 0, PI + 0.5]); // cauda de fumaça
    for (let i = 0; i < 4; i++) B.cone(b, P, [-0.08 - i * 0.05, 0.85 - i * 0.04, (i % 2 ? 1 : -1) * 0.12], [0.07, 0.22, 0.07], [(i % 2 ? 1 : -1) * 0.4, 0, 0.6 + i * 0.3]);
    const h = (B.parts.head = B.group(b, [0, 0.55, 0]));
    for (const s of [-1, 1]) {
      const e = B.group(h, [0.28, 0.1, s * 0.13]);
      e.rotation.set(s * -0.25, -s * 0.45, s * 0.25);
      B.sph(e, '#ffffff', [0, 0, 0], [0.04, 0.09, 0.1], null, B.glowy('#ffffff', 0.3));
      B.sph(e, '#111', [0.03, 0, 0.02], [0.025, 0.035, 0.035]);
      const hand = B.group(b, [0.32, 0.55, s * 0.55]);
      B.sph(hand, P, [0, 0, 0], [0.12, 0.08, 0.1]);
      for (let i = -1; i <= 1; i++) B.sph(hand, P, [0.1, 0, i * 0.05], [0.07, 0.035, 0.03]);
      (B.parts.float = B.parts.float || []).push(hand);
      hand.userData.baseY = hand.position.y;
    }
    B.sph(h, '#3a0a1a', [0.3, -0.12, 0], [0.04, 0.05, 0.16]);
    B.sph(h, '#e86a9a', [0.3, -0.15, 0], [0.03, 0.02, 0.07]);
  };

  // ------------------------------------------------------------------ Gengar (sorriso, espinhos nas costas)
  B_.gengar = function (B) {
    const P = '#5a4a9a';
    const b = B.body;
    B.sph(b, P, [0, 0.62, 0], [0.42, 0.48, 0.44]);
    for (let i = 0; i < 6; i++) B.cone(b, P, [-0.3 + (i % 2) * 0.02, 0.8 + (i % 3) * 0.12, ((i % 3) - 1) * 0.22], [0.08, 0.24, 0.08], [((i % 3) - 1) * 0.5, 0, 1.1 + (i % 2) * 0.3]);
    const h = (B.parts.head = B.group(b, [0.08, 0.72, 0]));
    for (const s of [-1, 1]) {
      B.cone(h, P, [-0.02, 0.48, s * 0.24], [0.1, 0.26, 0.08], [s * 0.35, 0, -0.1]); // orelhas
      const e = B.group(h, [0.33, 0.14, s * 0.15]);
      e.rotation.set(s * -0.2, -s * 0.45, s * 0.2);
      B.sph(e, '#f03a3a', [0, 0, 0], [0.04, 0.07, 0.1], null, B.glowy('#ff2020', 0.8));
      B.sph(e, '#111', [0.03, 0, 0], [0.02, 0.03, 0.03]);
      B.arm(b, 0.15, 0.68, s * 0.42, 0.24, 0.07, P);
      B.leg(B.root, 0.03, s * 0.2, 0.2, 0.1, P);
    }
    B.sph(h, '#ffffff', [0.36, -0.06, 0], [0.04, 0.06, 0.22], null, B.glowy('#ffffff', 0.3)); // sorriso
    B.sph(h, '#2a1a3a', [0.39, -0.06, 0], [0.02, 0.01, 0.2]);
    const t = (B.parts.tail = B.group(b, [-0.4, 0.3, 0]));
    B.cone(t, P, [-0.08, 0, 0], [0.07, 0.2, 0.07], [0, 0, 2.2]);
  };

  // ------------------------------------------------------------------ Machoke (cinto, crista, mais musculoso)
  B_.machoke = function (B) {
    const K = '#8fa4c4', R = '#d0b070';
    const b = B.body;
    B.cap(b, K, [0, 0.74, 0], [0.28, 0.25, 0.25]);
    B.sph(b, '#a8bcd8', [0.14, 0.82, 0], [0.16, 0.16, 0.22]);
    const h = (B.parts.head = B.group(b, [0.04, 1.3, 0]));
    B.sph(h, K, [0, 0, 0], [0.22, 0.23, 0.22]);
    B.cone(h, '#a8b8d0', [-0.02, 0.24, 0], [0.06, 0.2, 0.18], [0, 0, 0.3]); // crista
    for (const s of [-1, 1]) {
      B.eye(h, 0.18, 0.03, s * 0.09, 0.055, '#c8322a', '#ffffff');
      const a = B.arm(b, 0.02, 1.0, s * 0.36, 0.5, 0.1, K, K);
      a.children[1].scale.setScalar(0.15);
      B.sph(a, '#a8bcd8', [0, -0.15, 0], [0.13, 0.15, 0.13]);
      B.leg(B.root, 0, s * 0.15, 0.42, 0.1, K);
    }
    B.cyl(b, '#2a2a38', [0, 0.46, 0], [0.27, 0.08, 0.26]);
    B.cyl(b, '#e0b440', [0.25, 0.46, 0], [0.06, 0.09, 0.06], [0, 0, PI / 2]);
  };

  // ------------------------------------------------------------------ Machamp (4 braços)
  B_.machamp = function (B) {
    const K = '#7a8ab8', R = '#c84a3a';
    const b = B.body;
    B.cap(b, K, [0, 0.82, 0], [0.32, 0.28, 0.29]);
    B.sph(b, '#9aa8d0', [0.16, 0.9, 0], [0.17, 0.2, 0.26]);
    const h = (B.parts.head = B.group(b, [0.04, 1.42, 0]));
    B.sph(h, K, [0, 0, 0], [0.21, 0.22, 0.21]);
    for (let i = 0; i < 3; i++) B.cone(h, R, [-0.02 - i * 0.07, 0.22, 0], [0.05, 0.16, 0.06], [0, 0, 0.25 + i * 0.35]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.17, 0.03, s * 0.09, 0.055, '#c8322a', '#ffffff');
      B.sph(h, '#d8c890', [0.18, -0.08, s * 0.07], [0.05, 0.04, 0.05]);
      const a1 = B.arm(b, 0.04, 1.18, s * 0.4, 0.5, 0.1, K, K);
      a1.rotation.x = s * 0.9;
      a1.children[1].scale.setScalar(0.16);
      const a2 = B.arm(b, 0.04, 0.88, s * 0.38, 0.46, 0.095, K, K);
      a2.rotation.x = s * 0.45;
      a2.children[1].scale.setScalar(0.15);
      B.leg(B.root, 0, s * 0.17, 0.46, 0.11, K);
    }
    B.cyl(b, '#2a2a3a', [0, 0.52, 0], [0.31, 0.1, 0.3]);
    B.cyl(b, '#f0c040', [0.29, 0.52, 0], [0.07, 0.11, 0.07], [0, 0, PI / 2]);
  };

  // ------------------------------------------------------------------ Graveler (4 braços de pedra)
  B_.graveler = function (B) {
    const R = '#9a8f78';
    const b = B.body;
    b.position.y = 0.1;
    B.add(b, B.G.rockFine, R, [0, 0.55, 0], 0.48, [0.3, 0.2, 0.1], { flatShading: true });
    for (let i = 0; i < 6; i++) B.add(b, B.G.rock, '#8a806a', [Math.cos(i) * 0.3 - 0.1, 0.75 + (i % 2) * 0.1, Math.sin(i * 2.1) * 0.3], 0.13, [i, i * 2, 0], { flatShading: true });
    const h = (B.parts.head = B.group(b, [0, 0.55, 0]));
    for (const s of [-1, 1]) {
      B.eye(h, 0.4, 0.08, s * 0.13, 0.065, '#111', '#ffffff');
      B.cap(h, '#2a2418', [0.42, 0.18, s * 0.13], [0.025, 0.06, 0.025], [s * 0.4, 0, PI / 2]);
      for (const y of [0.62, 0.38]) {
        const arm = B.group(b, [0, y, s * 0.42]);
        B.cap(arm, R, [0.06, 0, s * 0.12], [0.07, 0.12, 0.07], [PI / 2, 0, 0.3]);
        B.add(arm, B.G.rock, R, [0.15, 0.02, s * 0.24], 0.13, [0.4, 0.2, 0.1], { flatShading: true });
        B.parts.arms.push(arm);
      }
      B.leg(B.root, 0, s * 0.2, 0.18, 0.1, R);
    }
    B.sph(h, '#3a2a20', [0.44, -0.12, 0], [0.02, 0.03, 0.12]);
  };

  // ------------------------------------------------------------------ Golem (casco de pedra, corpo laranja)
  B_.golem = function (B) {
    const R = '#7a7468', S = '#c09060';
    const b = B.body;
    B.add(b, B.G.rockFine, R, [-0.04, 0.68, 0], [0.55, 0.52, 0.55], [0.2, 0.1, 0.1], { flatShading: true });
    const h = (B.parts.head = B.group(b, [0.34, 0.86, 0]));
    B.sph(h, S, [0, 0, 0], [0.2, 0.17, 0.2]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.15, 0.05, s * 0.1, 0.05, '#c82a2a', '#ffffff');
      const a = B.arm(b, 0.3, 0.75, s * 0.45, 0.3, 0.09, S, S);
      a.children[1].scale.setScalar(0.13);
      B.leg(B.root, 0.08, s * 0.25, 0.22, 0.12, S);
    }
    B.sph(h, '#3a2a20', [0.18, -0.08, 0], [0.02, 0.02, 0.08]);
  };

  // ------------------------------------------------------------------ Kadabra (colher, bigode, estrela na testa)
  B_.kadabra = function (B) {
    const Y = '#e2bf48', A = '#8a5a30';
    const b = B.body;
    B.cap(b, Y, [0, 0.66, 0], [0.2, 0.22, 0.2]);
    B.sph(b, A, [0.02, 0.58, 0], [0.22, 0.17, 0.23]);
    const h = (B.parts.head = B.group(b, [0.06, 1.16, 0]));
    B.sph(h, Y, [0, 0, 0], [0.22, 0.2, 0.22]);
    B.sph(h, Y, [0.17, -0.06, 0], [0.12, 0.07, 0.11]);
    B.cone(h, '#e83a3a', [0.18, 0.12, 0], [0.04, 0.06, 0.02], [0, 0, -0.3], B.glowy('#ff2a2a', 0.5));
    for (const s of [-1, 1]) {
      const ear = B.group(h, [-0.05, 0.16, s * 0.12]);
      ear.rotation.set(s * 0.35, 0, -0.1);
      B.cone(ear, Y, [0, 0.15, 0], [0.065, 0.34, 0.05]);
      B.eye(h, 0.18, 0.04, s * 0.09, 0.05, '#2a1a0a', '#ffffff');
      B.tube(h, A, [[0.2, -0.1, s * 0.05], [0.24, -0.2, s * 0.16], [0.18, -0.36, s * 0.22]], 0.012, 0.006);
      B.arm(b, 0.04, 0.86, s * 0.24, 0.32, 0.05, Y);
      B.leg(B.root, 0.02, s * 0.12, 0.34, 0.07, Y);
    }
    const sp = B.group(B.parts.arms[1], [0.06, -0.4, 0]);
    B.cyl(sp, '#c8ccd8', [0, 0.06, 0], [0.012, 0.2, 0.012]);
    B.sph(sp, '#e0e4f0', [0, 0.2, 0], [0.04, 0.06, 0.03]);
    const t = (B.parts.tail = B.group(b, [-0.2, 0.42, 0]));
    B.tube(t, Y, [[0, 0, 0], [-0.25, -0.1, 0], [-0.45, 0, 0], [-0.55, 0.22, 0]], 0.08, 0.04);
    B.sph(t, A, [-0.3, -0.07, 0], [0.06, 0.09, 0.09]);
  };

  // ------------------------------------------------------------------ Alakazam (duas colheres, bigode longo, ombreiras)
  B_.alakazam = function (B) {
    const Y = '#e2bf48', A = '#8a5a30';
    const b = B.body;
    B.cap(b, A, [0, 0.72, 0], [0.18, 0.22, 0.18]);
    B.sph(b, A, [0, 0.95, 0], [0.24, 0.1, 0.34]);
    const h = (B.parts.head = B.group(b, [0.06, 1.24, 0]));
    B.sph(h, Y, [0, 0, 0], [0.2, 0.19, 0.2]);
    B.sph(h, Y, [0.16, -0.06, 0], [0.1, 0.06, 0.1]);
    for (const s of [-1, 1]) {
      const ear = B.group(h, [-0.04, 0.14, s * 0.12]);
      ear.rotation.set(s * 0.3, 0, -0.2);
      B.cone(ear, Y, [0, 0.12, 0], [0.05, 0.28, 0.04]);
      B.eye(h, 0.16, 0.04, s * 0.08, 0.045, '#2a1a0a', '#ffffff');
      B.tube(h, A, [[0.18, -0.1, s * 0.05], [0.24, -0.3, s * 0.14], [0.2, -0.55, s * 0.18]], 0.014, 0.006);
      const a = B.arm(b, 0.05, 0.92, s * 0.3, 0.36, 0.05, Y);
      const sp = B.group(a, [0.06, -0.42, 0]);
      B.cyl(sp, '#c8ccd8', [0, 0.08, 0], [0.012, 0.24, 0.012]);
      B.sph(sp, '#e0e4f0', [0, 0.24, 0], [0.04, 0.06, 0.03]);
      B.leg(B.root, 0.02, s * 0.12, 0.44, 0.07, Y);
    }
  };

  // ------------------------------------------------------------------ Pidgeotto (crista vermelha e amarela)
  B_.pidgeotto = function (B) {
    const BR = '#b07a44', CR = '#f2e2bc';
    const b = B.body;
    b.position.y = 0.3;
    B.parts.fly = true;
    B.sph(b, BR, [0, 0.5, 0], [0.36, 0.34, 0.32]);
    B.sph(b, CR, [0.15, 0.46, 0], [0.24, 0.27, 0.25]);
    const h = (B.parts.head = B.group(b, [0.26, 0.88, 0]));
    B.sph(h, BR, [0, 0, 0], [0.21, 0.19, 0.19]);
    B.cone(h, '#4a4a50', [0.24, -0.03, 0], [0.04, 0.13, 0.035], [0, 0, -PI / 2]);
    for (let i = 0; i < 4; i++) B.cone(h, i % 2 ? '#f0c040' : '#d83a30', [-0.04 - i * 0.04, 0.17, 0], [0.04, 0.3, 0.025], [0, 0, 1.0 + i * 0.12]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.13, 0.03, s * 0.11, 0.045);
      B.wing(b, [-0.02, 0.62, s * 0.26], s, { style: 'feather', span: 0.75, chord: 0.55, color: '#9a6438', lift: 0.35, flap: 0.5 });
      const lg = B.group(B.root, [0.02, 0.35, s * 0.1]);
      B.cyl(lg, '#e0a060', [0, -0.15, 0], [0.025, 0.3, 0.025]);
      B.sph(lg, '#e0a060', [0.04, -0.3, 0], [0.07, 0.02, 0.06]);
      B.parts.legs.push(lg);
    }
    const t = (B.parts.tail = B.group(b, [-0.32, 0.45, 0]));
    for (let i = -1; i <= 1; i++) B.sph(t, i ? '#8a5a30' : '#d84a30', [-0.18, -0.02, i * 0.07], [0.22, 0.025, 0.06], [0, i * 0.3, -0.25]);
  };

  // ------------------------------------------------------------------ Pidgeot (crista longa vermelha e amarela)
  B_.pidgeot = function (B) {
    const BR = '#b88a50', CR = '#f4e6c4';
    const b = B.body;
    b.position.y = 0.35;
    B.parts.fly = true;
    B.sph(b, BR, [0, 0.55, 0], [0.38, 0.36, 0.33]);
    B.sph(b, CR, [0.16, 0.5, 0], [0.26, 0.29, 0.27]);
    const h = (B.parts.head = B.group(b, [0.3, 0.95, 0]));
    B.sph(h, BR, [0, 0, 0], [0.2, 0.18, 0.18]);
    B.cone(h, '#d8a050', [0.24, -0.03, 0], [0.04, 0.13, 0.035], [0, 0, -PI / 2]);
    for (let i = 0; i < 4; i++) B.tube(h, i % 2 ? '#f0c040' : '#e04030', [[-0.05, 0.12, (i - 1.5) * 0.03], [-0.3, 0.3 - i * 0.04, (i - 1.5) * 0.05], [-0.65, 0.18 - i * 0.06, (i - 1.5) * 0.06]], 0.035, 0.015);
    for (const s of [-1, 1]) {
      B.eye(h, 0.12, 0.03, s * 0.1, 0.045, '#1a1a1a', '#ffffff');
      B.wing(b, [-0.02, 0.68, s * 0.27], s, { style: 'feather', span: 1.05, chord: 0.65, color: '#a87a48', lift: 0.3, flap: 0.5 });
      const lg = B.group(B.root, [0.02, 0.38, s * 0.11]);
      B.cyl(lg, '#d89a60', [0, -0.16, 0], [0.025, 0.32, 0.025]);
      B.sph(lg, '#d89a60', [0.04, -0.32, 0], [0.07, 0.02, 0.06]);
      B.parts.legs.push(lg);
    }
    const t = (B.parts.tail = B.group(b, [-0.34, 0.5, 0]));
    for (let i = -2; i <= 2; i++) B.sph(t, Math.abs(i) === 1 ? '#f0c040' : '#e04030', [-0.25, -0.02, i * 0.07], [0.3, 0.025, 0.06], [0, i * 0.25, -0.2]);
  };
})(window.PR);
