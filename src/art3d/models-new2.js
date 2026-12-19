// Modelos dos Pokémon novos, parte 2 (Voador, Psíquico, Inseto, Pedra, Fantasma, Dragão,
// Sombrio, Aço e Fada).
(function (PR) {
  if (!window.THREE || !PR.Models3D) return;
  const B_ = PR.Models3D.builders;
  const PI = Math.PI;

  function birdLegs(B, y, color, w) {
    for (const s of [-1, 1]) {
      const lg = B.group(B.root, [0.02, y, s * (w || 0.1)]);
      B.cyl(lg, color, [0, -y / 2, 0], [0.025, y, 0.025]);
      B.sph(lg, color, [0.05, -y, 0], [0.07, 0.02, 0.06]);
      B.parts.legs.push(lg);
    }
  }

  // ------------------------------------------------------------------ Rookidee / Corvisquire / Corviknight
  B_.rookidee = function (B) {
    const N = '#2e4a8a', L = '#8ab0e0';
    const b = B.body;
    b.position.y = 0.22;
    B.sph(b, N, [0, 0.45, 0], [0.3, 0.3, 0.28]);
    B.sph(b, L, [0.14, 0.4, 0], [0.18, 0.2, 0.2]);
    const h = (B.parts.head = B.group(b, [0.14, 0.78, 0]));
    B.sph(h, N, [0, 0, 0], [0.22, 0.2, 0.21]);
    B.cone(h, '#f0c040', [0.24, -0.03, 0], [0.035, 0.1, 0.03], [0, 0, -PI / 2]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.15, 0.04, s * 0.11, 0.05, '#c82a2a', '#ffffff');
      B.sph(h, '#f4f4f8', [0.13, 0.12, s * 0.12], [0.07, 0.02, 0.04], [0, 0, -0.3]);
      B.wing(b, [-0.02, 0.55, s * 0.24], s, { style: 'feather', span: 0.4, chord: 0.35, color: '#24386e', lift: 0.2, flap: 0.4 });
    }
    for (let i = -1; i <= 1; i++) B.sph(b, '#24386e', [-0.3, 0.45, i * 0.05], [0.14, 0.02, 0.04], [0, i * 0.3, -0.3]);
    birdLegs(B, 0.22, '#2a2a30');
  };

  B_.corvisquire = function (B) {
    const N = '#2a3e78', L = '#7ea0d8';
    const b = B.body;
    b.position.y = 0.3;
    B.sph(b, N, [0, 0.52, 0], [0.32, 0.36, 0.3]);
    B.sph(b, L, [0.15, 0.48, 0], [0.18, 0.26, 0.22]);
    const h = (B.parts.head = B.group(b, [0.16, 0.92, 0]));
    B.sph(h, N, [0, 0, 0], [0.2, 0.19, 0.19]);
    B.cone(h, '#34343c', [0.24, -0.03, 0], [0.04, 0.15, 0.035], [0, 0, -PI / 2]);
    for (let i = 0; i < 3; i++) B.cone(h, '#5a78c0', [-0.08 - i * 0.04, 0.14, 0], [0.03, 0.18, 0.02], [0, 0, 1.0 + i * 0.2]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.13, 0.04, s * 0.1, 0.045, '#c82a2a', '#ffffff');
      B.wing(b, [-0.04, 0.64, s * 0.26], s, { style: 'feather', span: 0.62, chord: 0.5, color: '#1e2a50', lift: 0.25, flap: 0.4 });
    }
    for (let i = -1; i <= 1; i++) B.sph(b, '#1e2a50', [-0.34, 0.45, i * 0.06], [0.2, 0.025, 0.05], [0, i * 0.3, -0.35]);
    birdLegs(B, 0.3, '#2a2a30');
  };

  B_.corviknight = function (B) {
    const K = '#262a40', S = '#5a6a90';
    const b = B.body;
    b.position.y = 0.35;
    B.sph(b, K, [0, 0.62, 0], [0.38, 0.44, 0.34]);
    B.sph(b, S, [0.2, 0.62, 0], [0.18, 0.34, 0.26], null, { color: S });
    for (let i = 0; i < 3; i++) B.sph(b, '#7a8ab0', [0.27, 0.42 + i * 0.14, 0], [0.06, 0.03, 0.18]);
    const h = (B.parts.head = B.group(b, [0.2, 1.12, 0]));
    B.sph(h, K, [0, 0, 0], [0.2, 0.18, 0.18]);
    B.cone(h, '#3a3a48', [0.26, -0.04, 0], [0.05, 0.2, 0.04], [0, 0, -PI / 2]);
    B.cone(h, '#3a4a78', [-0.1, 0.12, 0], [0.04, 0.25, 0.08], [0, 0, 1.2]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.13, 0.04, s * 0.1, 0.04, '#e02a2a', '#ffd040');
      B.wing(b, [-0.06, 0.88, s * 0.3], s, { style: 'feather', span: 1.05, chord: 0.75, color: '#1c2036', lift: 0.45, flap: 0.3 });
    }
    for (let i = -1; i <= 1; i++) B.sph(b, '#1c2036', [-0.42, 0.5, i * 0.08], [0.25, 0.03, 0.06], [0, i * 0.3, -0.3]);
    birdLegs(B, 0.35, '#4a4a58', 0.13);
  };

  // ------------------------------------------------------------------ Noibat / Noivern
  B_.noibat = function (B) {
    const P = '#7a5aa8', D = '#3a2a5a';
    const b = B.body;
    b.position.y = 0.4;
    B.parts.fly = true;
    B.sph(b, P, [0, 0.42, 0], [0.24, 0.24, 0.24]);
    const h = (B.parts.head = B.group(b, [0.06, 0.5, 0]));
    for (const s of [-1, 1]) {
      const ear = B.group(h, [-0.02, 0.15, s * 0.14]);
      ear.rotation.set(s * 0.35, 0, 0);
      B.sph(ear, P, [0, 0.24, 0], [0.12, 0.28, 0.06]);
      B.sph(ear, '#3ad8a0', [0.04, 0.22, 0], [0.08, 0.2, 0.04], null, B.glowy('#20a070', 0.2));
      B.eye(h, 0.2, 0.02, s * 0.08, 0.03, '#2a2a2a', '#f8e070');
      B.cone(h, '#ffffff', [0.22, -0.08, s * 0.05], [0.015, 0.05, 0.015], [0, 0, PI]);
      B.wing(b, [0, 0.45, s * 0.2], s, { span: 0.5, chord: 0.45, color: D, bone: P, lift: 0.3, flap: 0.6 });
    }
    B.sph(b, '#3ad8a0', [0.2, 0.3, 0], [0.05, 0.08, 0.12]);
  };

  B_.noivern = function (B) {
    const K = '#2a2a36', P = '#6a4a9a';
    const b = B.body;
    b.position.y = 0.2;
    B.cap(b, K, [0, 0.72, 0], [0.2, 0.24, 0.2]);
    B.sph(b, '#c8c8d0', [0.12, 0.72, 0], [0.1, 0.24, 0.14]);
    const h = (B.parts.head = B.group(b, [0.12, 1.22, 0]));
    B.sph(h, K, [0, 0, 0], [0.19, 0.16, 0.17]);
    B.cone(h, K, [0.18, -0.04, 0], [0.07, 0.16, 0.07], [0, 0, -PI / 2]);
    for (const s of [-1, 1]) {
      const ear = B.group(h, [-0.04, 0.14, s * 0.18]);
      ear.rotation.set(s * 0.6, 0, 0.1);
      B.cyl(ear, '#3ad890', [0, 0.14, 0], [0.11, 0.24, 0.11], null, B.glowy('#20a060', 0.15));
      B.cyl(ear, K, [0, 0.27, 0], [0.08, 0.02, 0.08]);
      B.eye(h, 0.13, 0.04, s * 0.09, 0.04, '#c82a2a', '#f8e070');
      B.wing(b, [-0.04, 0.95, s * 0.18], s, { span: 1.0, chord: 0.85, color: P, bone: K, boneR: 1.3, lift: 0.6, sweep: 0.2, flap: 0.3 });
      B.leg(B.root, 0.02, s * 0.12, 0.35, 0.07, K);
    }
    const t = (B.parts.tail = B.group(b, [-0.2, 0.5, 0]));
    B.tube(t, K, [[0, 0, 0], [-0.3, -0.2, 0], [-0.55, -0.25, 0]], 0.06, 0.02);
  };

  // ------------------------------------------------------------------ Ralts / Kirlia / Gardevoir
  B_.ralts = function (B) {
    const W = '#f6f6f6', G = '#6ad078';
    const b = B.body;
    B.cone(b, W, [0, 0.38, 0], [0.24, 0.66, 0.24]);
    const h = (B.parts.head = B.group(b, [0.02, 0.8, 0]));
    B.sph(h, W, [0, -0.04, 0], [0.18, 0.18, 0.18]);
    B.sph(h, G, [-0.02, 0.06, 0], [0.22, 0.2, 0.23]); // cabelo cobrindo os olhos
    B.sph(h, G, [0.08, -0.04, 0], [0.18, 0.12, 0.22]);
    for (const s of [-1, 1]) {
      B.cone(h, '#f27a8a', [0.0, 0.2, s * 0.1], [0.04, 0.12, 0.03], [s * 0.4, 0, -0.3]);
      B.eye(h, 0.17, -0.04, s * 0.07, 0.035, '#c82a2a', '#ffffff');
      B.leg(B.root, 0.02, s * 0.08, 0.08, 0.05, W);
    }
  };

  B_.kirlia = function (B) {
    const W = '#f6f6f6', G = '#6ad078';
    const b = B.body;
    B.cap(b, W, [0, 0.7, 0], [0.1, 0.1, 0.1]);
    B.cone(b, W, [0, 0.55, 0], [0.3, 0.22, 0.3], [PI, 0, 0]); // saia (tutu)
    B.sph(b, '#f6f6f6', [0, 0.5, 0], [0.32, 0.03, 0.32]);
    const h = (B.parts.head = B.group(b, [0.02, 1.05, 0]));
    B.sph(h, W, [0, -0.02, 0], [0.13, 0.14, 0.13]);
    B.sph(h, G, [-0.03, 0.04, 0], [0.16, 0.14, 0.17]);
    for (const s of [-1, 1]) {
      B.cone(h, '#f27a8a', [0.04, 0.16, s * 0.08], [0.03, 0.1, 0.03], [s * 0.3, 0, -0.5]);
      B.tube(h, G, [[-0.05, 0.02, s * 0.14], [-0.08, -0.12, s * 0.22], [-0.04, -0.22, s * 0.24]], 0.05, 0.02);
      B.eye(h, 0.11, 0.0, s * 0.06, 0.035, '#c82a2a', '#ffffff');
      B.arm(b, 0.02, 0.8, s * 0.12, 0.22, 0.03, W);
      B.leg(B.root, 0.0, s * 0.07, 0.48, 0.035, G);
    }
  };

  B_.gardevoir = function (B) {
    const W = '#f6f6f6', G = '#62c874';
    const b = B.body;
    B.cone(b, W, [0, 0.5, 0], [0.36, 1.0, 0.32]); // vestido
    B.cap(b, W, [0, 1.1, 0], [0.11, 0.12, 0.1]);
    B.cone(b, '#e83a4a', [0.11, 1.08, 0], [0.04, 0.24, 0.06], [0, 0, -0.9], B.glowy('#ff2a3a', 0.3)); // espinho vermelho do peito
    B.cone(b, '#e83a4a', [-0.11, 1.08, 0], [0.04, 0.2, 0.06], [0, 0, 0.9]);
    for (const s of [-1, 1]) B.sph(b, G, [0.04, 0.68, s * 0.16], [0.08, 0.38, 0.06], [s * 0.25, 0, 0]); // faixas verdes
    const h = (B.parts.head = B.group(b, [0.02, 1.48, 0]));
    B.sph(h, W, [0, -0.02, 0], [0.13, 0.14, 0.13]);
    B.sph(h, G, [-0.04, 0.03, 0], [0.16, 0.15, 0.17]);
    for (const s of [-1, 1]) {
      B.sph(h, G, [0.02, -0.08, s * 0.15], [0.08, 0.14, 0.05]);
      B.eye(h, 0.11, 0.0, s * 0.06, 0.035, '#c82a2a', '#ffffff');
      B.arm(b, 0.02, 1.22, s * 0.14, 0.4, 0.035, G, W);
    }
  };

  // ------------------------------------------------------------------ Scyther / Scizor
  B_.scyther = function (B) {
    const G = '#6cc04a', C = '#f2e8b0';
    const b = B.body;
    B.cap(b, G, [-0.05, 0.75, 0], [0.16, 0.2, 0.15], [0, 0, 0.3]);
    B.sph(b, C, [0.06, 0.72, 0], [0.12, 0.2, 0.13]);
    B.sph(b, G, [-0.3, 0.55, 0], [0.22, 0.14, 0.14], [0, 0, 0.3]);
    const h = (B.parts.head = B.group(b, [0.12, 1.18, 0]));
    B.sph(h, G, [0, 0, 0], [0.17, 0.15, 0.15]);
    B.cone(h, G, [-0.1, 0.12, 0], [0.04, 0.22, 0.04], [0, 0, 1.0]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.12, 0.03, s * 0.08, 0.045, '#1a1a1a', '#ffffff');
      const a = B.arm(b, 0.06, 0.98, s * 0.2, 0.26, 0.05, G, null);
      const bl = B.group(a, [0.02, -0.32, 0]);
      bl.rotation.z = -2.0;
      B.cone(bl, '#e8f0e0', [0, 0.25, 0], [0.04, 0.55, 0.1], null, { color: '#e8f0e0' });
      B.wing(b, [-0.12, 1.0, s * 0.08], s, { style: 'insect', span: 0.5, chord: 0.35, color: '#f4f8ff', lift: 0.9, sweep: 0.5, flap: 0.15 });
      B.leg(B.root, 0.02, s * 0.12, 0.42, 0.055, G);
    }
  };

  B_.scizor = function (B) {
    const R = '#d8323a', K = '#2a2a30';
    const b = B.body;
    B.cap(b, R, [0, 0.8, 0], [0.16, 0.2, 0.15]);
    B.cyl(b, K, [0, 0.55, 0], [0.1, 0.1, 0.1]);
    B.sph(b, R, [-0.1, 0.45, 0], [0.16, 0.1, 0.13]);
    const h = (B.parts.head = B.group(b, [0.1, 1.22, 0]));
    B.sph(h, R, [0, 0, 0], [0.16, 0.14, 0.14]);
    B.cone(h, R, [-0.08, 0.14, 0], [0.05, 0.2, 0.05], [0, 0, 0.6]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.12, 0.02, s * 0.07, 0.045, '#e8d040', '#e8d040');
      const a = B.arm(b, 0.04, 1.02, s * 0.22, 0.28, 0.05, '#9aa0aa', null);
      const cl = B.group(a, [0.06, -0.4, 0]);
      B.sph(cl, R, [0, 0, 0], [0.16, 0.12, 0.13]);
      B.cone(cl, R, [0.14, 0.05, 0], [0.06, 0.2, 0.06], [0, 0, -PI / 2 - 0.3]);
      B.cone(cl, R, [0.14, -0.06, 0], [0.06, 0.2, 0.06], [0, 0, -PI / 2 + 0.3]);
      B.sph(cl, '#f4f4f4', [0.06, 0.04, s * 0.11], [0.04, 0.04, 0.02]);
      B.sph(cl, K, [0.07, 0.04, s * 0.12], [0.02, 0.02, 0.012]);
      B.wing(b, [-0.12, 1.0, s * 0.08], s, { style: 'insect', span: 0.32, chord: 0.25, color: '#f0f4ff', lift: 0.9, sweep: 0.5, flap: 0.15 });
      B.leg(B.root, 0.02, s * 0.12, 0.42, 0.055, '#9aa0aa');
    }
  };

  // ------------------------------------------------------------------ Caterpie / Metapod / Butterfree
  B_.caterpie = function (B) {
    const G = '#7ac850', C = '#f2e8a0';
    const b = B.body;
    const segs = [[-0.42, 0.14, 0.14], [-0.26, 0.18, 0.17], [-0.08, 0.22, 0.19], [0.1, 0.32, 0.2]];
    segs.forEach(([x, y, r]) => { B.sph(b, G, [x, y, 0], r); B.sph(b, C, [x + r * 0.3, y - r * 0.3, 0], r * 0.7); });
    const h = (B.parts.head = B.group(b, [0.24, 0.52, 0]));
    B.sph(h, G, [0, 0, 0], 0.22);
    B.sph(h, C, [0.15, -0.06, 0], [0.1, 0.12, 0.16]);
    for (const s of [-1, 1]) {
      B.sph(h, '#f2d23a', [0.08, 0.1, s * 0.17], [0.06, 0.07, 0.04]);
      B.sph(h, '#1a1a1a', [0.1, 0.1, s * 0.19], [0.03, 0.04, 0.02]);
      B.eye(h, 0.18, 0.04, s * 0.09, 0.03, '#1a1a1a', '#1a1a1a');
    }
    B.cyl(h, '#e85a3a', [-0.02, 0.26, 0], [0.03, 0.12, 0.03]);
    for (const s of [-1, 1]) B.cone(h, '#e85a3a', [-0.02, 0.34, s * 0.04], [0.025, 0.1, 0.025], [s * 0.5, 0, 0]);
  };

  B_.metapod = function (B) {
    const G = '#6aa84a';
    const b = B.body;
    B.cap(b, G, [0, 0.55, 0], [0.24, 0.3, 0.2], [0, 0, -0.25]);
    B.cone(b, G, [0.1, 1.0, 0], [0.16, 0.3, 0.14], [0, 0, -0.5]);
    for (let i = 0; i < 3; i++) B.sph(b, '#5a9a3a', [0.14, 0.3 + i * 0.18, 0], [0.12, 0.02, 0.2], [0, 0, -0.2]);
    const h = (B.parts.head = B.group(b, [0.2, 0.75, 0]));
    for (const s of [-1, 1]) {
      const e = B.group(h, [0.0, 0, s * 0.08]);
      e.rotation.y = -s * 0.3;
      B.sph(e, '#ffffff', [0, 0, 0], [0.02, 0.025, 0.06]);
      B.sph(e, '#1a1a1a', [0.01, 0, 0], [0.012, 0.02, 0.03]);
    }
  };

  B_.butterfree = function (B) {
    const P = '#5a5aa0';
    const b = B.body;
    b.position.y = 0.45;
    B.parts.fly = true;
    B.sph(b, P, [0, 0.45, 0], [0.2, 0.24, 0.2]);
    const h = (B.parts.head = B.group(b, [0.08, 0.72, 0]));
    B.sph(h, P, [0, 0, 0], [0.18, 0.17, 0.18]);
    for (const s of [-1, 1]) {
      const e = B.group(h, [0.12, 0.02, s * 0.1]);
      B.sph(e, '#e83a4a', [0, 0, 0], [0.07, 0.09, 0.08], null, B.glowy('#c82030', 0.3));
      B.tube(h, '#2a2a3a', [[-0.02, 0.14, s * 0.04], [0.02, 0.3, s * 0.08], [0.1, 0.38, s * 0.1]], 0.012, 0.01);
      B.wing(b, [-0.02, 0.5, s * 0.12], s, { style: 'insect', span: 0.7, chord: 0.6, color: '#f8f8fc', lift: 1.0, sweep: 0.1, flap: 0.5 });
      B.wing(b, [-0.06, 0.38, s * 0.12], s, { style: 'insect', span: 0.45, chord: 0.4, color: '#e8eaf8', lift: 0.6, sweep: -0.3, flap: 0.4 });
      B.sph(b, '#a8c8f0', [0.05, 0.22, s * 0.08], [0.04, 0.08, 0.04]);
    }
  };

  // ------------------------------------------------------------------ Larvitar / Pupitar / Tyranitar
  B_.larvitar = function (B) {
    const G = '#86c050';
    const b = B.body;
    B.sph(b, G, [0, 0.42, 0], [0.28, 0.32, 0.27]);
    B.sph(b, '#3a6ab0', [0.24, 0.38, 0], [0.04, 0.1, 0.08]); // buraco em losango
    const h = (B.parts.head = B.group(b, [0.06, 0.88, 0]));
    B.sph(h, G, [0, 0, 0], [0.24, 0.22, 0.23]);
    B.cone(h, G, [-0.02, 0.24, 0], [0.06, 0.18, 0.06], [0, 0, -0.2]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.18, 0.04, s * 0.1, 0.055, '#c82a2a', '#ffffff');
      B.sph(h, '#2a2a2a', [0.16, -0.02, s * 0.15], [0.04, 0.05, 0.04]); // faixas pretas
      B.arm(b, 0.1, 0.58, s * 0.26, 0.18, 0.06, G);
      B.leg(B.root, 0.03, s * 0.14, 0.16, 0.08, G);
    }
    const t = (B.parts.tail = B.group(b, [-0.26, 0.2, 0]));
    B.cone(t, G, [-0.06, 0, 0], [0.07, 0.16, 0.07], [0, 0, 1.9]);
  };

  B_.pupitar = function (B) {
    const S = '#8a9cbc';
    const b = B.body;
    b.position.y = 0.18;
    B.parts.fly = true;
    B.cap(b, S, [0, 0.55, 0], [0.26, 0.28, 0.26]);
    for (let i = 0; i < 4; i++) B.cyl(b, '#6a7c9c', [0, 0.3 + i * 0.15, 0], [0.27, 0.03, 0.27]);
    B.cone(b, S, [0, 1.12, 0], [0.12, 0.3, 0.12]);
    const h = (B.parts.head = B.group(b, [0.22, 0.75, 0]));
    for (const s of [-1, 1]) {
      const e = B.group(h, [0.0, 0, s * 0.09]);
      e.rotation.y = -s * 0.4;
      B.sph(e, '#ffffff', [0, 0, 0], [0.02, 0.03, 0.07]);
      B.sph(e, '#c82a2a', [0.01, 0, 0], [0.015, 0.025, 0.03]);
      B.cone(b, '#6a7c9c', [0.05, 0.08, s * 0.18], [0.07, 0.18, 0.07], [0, 0, PI]);
    }
  };

  B_.tyranitar = function (B) {
    const G = '#6e9a5a', D = '#3a6ab0';
    const b = B.body;
    B.sph(b, G, [0, 0.82, 0], [0.38, 0.5, 0.36]);
    B.sph(b, '#b8c0a8', [0.24, 0.72, 0], [0.16, 0.34, 0.24]);
    B.sph(b, D, [0.38, 0.74, 0], [0.03, 0.1, 0.08]);
    for (let i = 0; i < 6; i++) B.cone(b, '#5a8048', [-0.3, 0.6 + i * 0.13, (i % 2 ? 1 : -1) * 0.12], [0.08, 0.22, 0.08], [(i % 2 ? 1 : -1) * 0.4, 0, 1.3]);
    const h = (B.parts.head = B.group(b, [0.22, 1.42, 0]));
    B.sph(h, G, [0, 0, 0], [0.22, 0.18, 0.2]);
    B.sph(h, G, [0.14, -0.06, 0], [0.14, 0.1, 0.15]);
    B.cone(h, G, [-0.02, 0.18, 0], [0.06, 0.24, 0.06], [0, 0, -0.4]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.14, 0.05, s * 0.11, 0.045, '#c82a2a', '#ffffff');
      B.cone(h, G, [-0.12, 0.08, s * 0.14], [0.05, 0.2, 0.04], [s * 0.6, 0, 1.6]);
      const a = B.arm(b, 0.16, 1.05, s * 0.36, 0.36, 0.09, G, G);
      for (let i = -1; i <= 1; i++) B.cone(a, '#f4f4f0', [0.05, -0.45, i * 0.04], [0.02, 0.07, 0.02], [0, 0, -2.6]);
      B.leg(B.root, 0.02, s * 0.2, 0.36, 0.13, G);
    }
    const t = (B.parts.tail = B.group(b, [-0.34, 0.45, 0]));
    B.tube(t, G, [[0, 0, 0], [-0.3, -0.2, 0], [-0.62, -0.32, 0]], 0.16, 0.05);
  };

  // ------------------------------------------------------------------ Litwick / Lampent / Chandelure
  B_.litwick = function (B) {
    const W = '#f4f2ea';
    const b = B.body;
    B.cyl(b, W, [0, 0.38, 0], [0.22, 0.72, 0.22]);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + 0.4; B.cap(b, W, [Math.cos(a) * 0.2, 0.62, Math.sin(a) * 0.2], [0.04, 0.06, 0.04]); }
    B.cyl(b, '#2a2a30', [0, 0.78, 0], [0.012, 0.1, 0.012]);
    B.flame(b, [0, 0.82, 0], 0.11, false);
    B.parts.flames[0].children.forEach((m) => { m.material.color.set('#8a5aff'); m.material.emissive.set('#6a3aff'); });
    const h = (B.parts.head = B.group(b, [0.18, 0.5, 0]));
    const e = B.group(h, [0.03, 0, 0.06]);
    B.sph(e, '#f8e040', [0, 0, 0], [0.025, 0.06, 0.05], null, B.glowy('#f8d020', 0.6));
    B.sph(e, '#1a1a1a', [0.01, 0, 0], [0.015, 0.03, 0.025]);
    B.sph(h, '#f0e8d8', [0.04, 0.06, -0.06], [0.03, 0.08, 0.07]); // cera escorrendo sobre o outro olho
  };

  function purpleFlame(B, parent, pos, s) {
    const fl = B.flame(parent, pos, s, false);
    fl.children.forEach((m) => { m.material = m.material.clone(); m.material.color.set('#9a6aff'); m.material.emissive.set('#7a3aff'); m.userData.baseEmissive = m.material.emissive.clone(); B.mats.push(m.material); });
    return fl;
  }

  B_.lampent = function (B) {
    const b = B.body;
    b.position.y = 0.4;
    B.parts.fly = true;
    B.sph(b, '#e8e4f8', [0, 0.45, 0], 0.28, null, { transparent: true, opacity: 0.5, depthWrite: false });
    purpleFlame(B, b, [0, 0.3, 0], 0.12);
    B.cone(b, '#2a2a34', [0, 0.82, 0], [0.24, 0.28, 0.24]);
    B.cyl(b, '#e8c040', [0, 0.7, 0], [0.25, 0.04, 0.25]);
    B.sph(b, '#2a2a34', [0, 0.98, 0], 0.04);
    const h = (B.parts.head = B.group(b, [0.22, 0.58, 0]));
    for (const s of [-1, 1]) {
      B.sph(h, '#f8e040', [0, 0, s * 0.06], [0.02, 0.04, 0.04], null, B.glowy('#f8d020', 0.6));
      const arm = B.group(b, [0, 0.7, s * 0.26]);
      B.tube(arm, '#2a2a34', [[0, 0, 0], [0, -0.1, s * 0.12], [0.05, -0.25, s * 0.14]], 0.03, 0.02);
      B.parts.arms.push(arm);
    }
  };

  B_.chandelure = function (B) {
    const K = '#2a2a34';
    const b = B.body;
    b.position.y = 0.35;
    B.parts.fly = true;
    B.sph(b, '#e8e4f8', [0, 0.45, 0], [0.2, 0.26, 0.2], null, { transparent: true, opacity: 0.55, depthWrite: false });
    purpleFlame(B, b, [0, 0.35, 0], 0.1);
    B.cone(b, K, [0, 0.82, 0], [0.18, 0.3, 0.18]);
    purpleFlame(B, b, [0, 1.0, 0], 0.08);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + PI / 4;
      const arm = B.group(b, [0, 0.72, 0]);
      arm.rotation.y = -a;
      B.tube(arm, K, [[0, 0, 0], [0.25, 0.08, 0], [0.42, 0.0, 0], [0.48, -0.1, 0]], 0.025, 0.02);
      B.cyl(arm, K, [0.48, -0.02, 0], [0.04, 0.1, 0.04]);
      purpleFlame(B, arm, [0.48, 0.05, 0], 0.07);
    }
    const h = (B.parts.head = B.group(b, [0.17, 0.55, 0]));
    for (const s of [-1, 1]) B.sph(h, '#f8e040', [0, 0, s * 0.06], [0.02, 0.04, 0.035], null, B.glowy('#f8d020', 0.6));
  };

  // ------------------------------------------------------------------ Dratini / Dragonair / Dragonite
  function serpent(B, o) {
    const b = B.body;
    B.tube(b, o.body, [[0.12, 0.1, 0.2], [-0.25, 0.1, 0.25], [-0.38, 0.1, -0.05], [-0.15, 0.1, -0.28], [0.15, 0.12, -0.15], [0.18, 0.25, 0.05], [0.14, o.neck * 0.6, 0.03], [0.2, o.neck, 0]], o.r, o.r * 0.85);
    B.tube(b, o.body, [[-0.25, 0.1, 0.25], [-0.5, 0.08, 0.32], [-0.7, 0.1, 0.18]], o.r * 0.8, o.r * 0.25);
    B.sph(b, o.belly, [0.24, o.neck * 0.6, 0.03], [o.r * 0.55, o.neck * 0.3, o.r * 0.75]);
    const h = (B.parts.head = B.group(b, [0.26, o.neck + 0.12, 0]));
    B.sph(h, o.body, [0, 0, 0], [0.18, 0.16, 0.16]);
    B.sph(h, o.body, [0.12, -0.04, 0], [0.11, 0.09, 0.11]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.12, 0.04, s * 0.09, 0.05, o.eye, '#ffffff');
      const wg = B.group(h, [-0.08, 0.02, s * 0.15]);
      wg.rotation.set(s * 0.4, 0, 0.3);
      B.sph(wg, '#f4f6ff', [-0.05, 0.05, 0], [0.12, 0.05, 0.02]);
      B.sph(wg, '#f4f6ff', [-0.1, 0.1, 0], [0.08, 0.03, 0.02]);
    }
    if (o.horn) B.cone(h, '#f4f6ff', [0.06, 0.18, 0], [0.025, 0.12, 0.025]);
    if (o.orbs) {
      B.sph(b, '#3a6ae8', [0.18, o.neck - 0.08, 0.08], 0.05, null, B.glowy('#3a8aff', 0.5));
      B.sph(b, '#3a6ae8', [-0.72, 0.1, 0.18], 0.05, null, B.glowy('#3a8aff', 0.5));
    }
  }
  B_.dratini = (B) => serpent(B, { body: '#78a2ec', belly: '#f4f0e8', r: 0.1, neck: 0.62, eye: '#2a2a6a' });
  B_.dragonair = (B) => serpent(B, { body: '#5e8ee8', belly: '#f4f0e8', r: 0.12, neck: 0.95, eye: '#2a2a6a', horn: true, orbs: true });

  B_.dragonite = function (B) {
    const O = '#f2a046', C = '#f6e0a8';
    const b = B.body;
    B.sph(b, O, [0, 0.65, 0], [0.42, 0.52, 0.4]);
    B.sph(b, C, [0.2, 0.58, 0], [0.26, 0.4, 0.3]);
    for (let i = 0; i < 4; i++) B.sph(b, '#e8c890', [0.38, 0.36 + i * 0.13, 0], [0.04, 0.012, 0.18]);
    const h = (B.parts.head = B.group(b, [0.12, 1.3, 0]));
    B.sph(h, O, [0, 0, 0], [0.22, 0.2, 0.21]);
    B.sph(h, O, [0.15, -0.06, 0], [0.14, 0.11, 0.15]);
    for (const s of [-1, 1]) {
      B.tube(h, O, [[0.04, 0.16, s * 0.06], [0.08, 0.3, s * 0.08], [0.16, 0.36, s * 0.07]], 0.015, 0.012); // antenas
      B.cone(h, O, [-0.08, 0.16, s * 0.1], [0.04, 0.12, 0.04], [s * 0.3, 0, 0.5]);
      B.eye(h, 0.16, 0.06, s * 0.1, 0.045, '#2a2a2a', '#ffffff');
      B.arm(b, 0.16, 0.92, s * 0.4, 0.28, 0.08, O, O);
      B.leg(B.root, 0.04, s * 0.22, 0.24, 0.12, O, C);
      B.wing(b, [-0.3, 1.0, s * 0.18], s, { span: 0.4, chord: 0.38, color: '#3aa8a0', bone: O, lift: 0.5, flap: 0.35 });
    }
    const t = (B.parts.tail = B.group(b, [-0.36, 0.35, 0]));
    B.tube(t, O, [[0, 0, 0], [-0.3, -0.2, 0], [-0.55, -0.28, 0]], 0.16, 0.04);
  };

  // ------------------------------------------------------------------ Gible / Gabite / Garchomp
  B_.gible = function (B) {
    const BL = '#5a6ab4', R = '#e04a3a';
    const b = B.body;
    B.sph(b, BL, [0, 0.42, 0], [0.3, 0.32, 0.28]);
    B.sph(b, R, [0.16, 0.34, 0], [0.16, 0.2, 0.2]);
    const h = (B.parts.head = B.group(b, [0.08, 0.86, 0]));
    B.sph(h, BL, [0, 0, 0], [0.32, 0.26, 0.28]);
    B.sph(h, R, [0.22, -0.12, 0], [0.12, 0.06, 0.22]); // boca grande
    for (let i = -2; i <= 2; i++) B.cone(h, '#ffffff', [0.3, -0.07, i * 0.06], [0.015, 0.04, 0.015], [0, 0, PI]);
    B.cone(h, BL, [-0.08, 0.3, 0], [0.04, 0.24, 0.12], [0, 0, 0.4]); // barbatana
    for (const s of [-1, 1]) {
      B.eye(h, 0.24, 0.1, s * 0.12, 0.045, '#1a1a1a', '#f8e070');
      B.cyl(h, BL, [-0.02, 0.05, s * 0.28], [0.07, 0.1, 0.07], [PI / 2, 0, 0]);
      B.arm(b, 0.1, 0.58, s * 0.28, 0.16, 0.06, BL);
      B.leg(B.root, 0.03, s * 0.14, 0.14, 0.08, BL);
    }
    const t = (B.parts.tail = B.group(b, [-0.26, 0.25, 0]));
    B.cone(t, BL, [-0.08, 0, 0], [0.08, 0.22, 0.08], [0, 0, 1.9]);
  };

  B_.gabite = function (B) {
    const BL = '#4a58a0', R = '#d8403a';
    const b = B.body;
    B.cap(b, BL, [0, 0.6, 0], [0.22, 0.2, 0.2], [0, 0, -0.15]);
    B.sph(b, R, [0.12, 0.55, 0], [0.13, 0.24, 0.16]);
    const h = (B.parts.head = B.group(b, [0.14, 1.05, 0]));
    B.sph(h, BL, [0, 0, 0], [0.22, 0.17, 0.18]);
    B.cone(h, BL, [0.18, -0.02, 0], [0.09, 0.2, 0.09], [0, 0, -PI / 2]);
    B.cone(h, BL, [-0.12, 0.16, 0], [0.04, 0.26, 0.1], [0, 0, 0.7]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.12, 0.05, s * 0.1, 0.04, '#1a1a1a', '#f8e070');
      B.cone(h, '#e8e8f0', [-0.05, -0.02, s * 0.17], [0.03, 0.12, 0.03], [PI / 2 * s, 0, 0]);
      const a = B.arm(b, 0.06, 0.82, s * 0.24, 0.26, 0.055, BL, '#e8e8f0');
      B.cone(a, BL, [-0.05, -0.2, 0], [0.03, 0.18, 0.08], [0, 0, 2.4]);
      B.leg(B.root, 0.02, s * 0.13, 0.28, 0.08, BL);
    }
    const t = (B.parts.tail = B.group(b, [-0.24, 0.35, 0]));
    B.cone(t, BL, [-0.12, 0, 0], [0.07, 0.3, 0.07], [0, 0, 1.9]);
  };

  B_.garchomp = function (B) {
    const BL = '#3e4c8e', R = '#d8403a';
    const b = B.body;
    B.cap(b, BL, [0, 0.82, 0], [0.24, 0.3, 0.22], [0, 0, -0.15]);
    B.sph(b, R, [0.13, 0.74, 0], [0.14, 0.32, 0.18]);
    B.cone(b, BL, [-0.2, 1.05, 0], [0.04, 0.4, 0.16], [0, 0, 1.0]); // barbatana nas costas
    const h = (B.parts.head = B.group(b, [0.16, 1.42, 0]));
    B.sph(h, BL, [0, 0, 0], [0.2, 0.15, 0.17]);
    B.cone(h, BL, [0.2, -0.02, 0], [0.09, 0.24, 0.09], [0, 0, -PI / 2]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.12, 0.05, s * 0.1, 0.04, '#1a1a1a', '#f8e070');
      B.cyl(h, BL, [-0.12, 0.08, s * 0.14], [0.07, 0.14, 0.07], [PI / 2, 0, 0.3]);
      B.sph(h, '#f8d040', [-0.12, 0.08, s * 0.22], [0.03, 0.03, 0.01], null, B.glowy('#f8c020', 0.3));
      const a = B.arm(b, 0.06, 1.08, s * 0.26, 0.3, 0.06, BL, BL);
      B.cone(a, BL, [-0.06, -0.3, 0], [0.04, 0.4, 0.14], [0, 0, 2.6]); // nadadeiras-foice
      B.leg(B.root, 0.02, s * 0.15, 0.38, 0.1, BL);
    }
    const t = (B.parts.tail = B.group(b, [-0.24, 0.45, 0]));
    B.tube(t, BL, [[0, 0, 0], [-0.3, -0.15, 0], [-0.55, -0.32, 0]], 0.1, 0.03);
  };

  // ------------------------------------------------------------------ Houndour / Houndoom
  function hound(B, o) {
    const K = '#2a2a32', O = '#c8642e', W = '#ecebe0';
    const b = B.body;
    B.sph(b, K, [0, 0.46, 0], [0.34, 0.2, 0.2]);
    B.sph(b, O, [0.06, 0.38, 0], [0.24, 0.1, 0.15]);
    for (let i = 0; i < o.ribs; i++) B.cyl(b, W, [-0.12 + i * 0.1, 0.62, 0], [0.025, 0.02, 0.12], [PI / 2, 0, 0]);
    const h = (B.parts.head = B.group(b, [0.36, 0.74, 0]));
    B.sph(h, K, [0, 0, 0], [0.18, 0.16, 0.16]);
    B.sph(h, O, [0.15, -0.06, 0], [0.12, 0.08, 0.1]);
    B.sph(h, '#1a1a1a', [0.26, -0.04, 0], 0.025);
    for (const s of [-1, 1]) {
      B.eye(h, 0.12, 0.05, s * 0.09, 0.04, '#c82a2a', '#f8e070');
      if (o.horns) B.tube(h, '#c8c8d0', [[-0.04, 0.12, s * 0.08], [-0.16, 0.26, s * 0.12], [-0.3, 0.24, s * 0.14], [-0.36, 0.1, s * 0.14]], 0.04, 0.012);
      else B.cone(h, K, [-0.02, 0.14, s * 0.1], [0.06, 0.16, 0.04], [s * 0.3, 0, 0.2]);
      for (const x of [0.2, -0.2]) {
        const l = B.leg(B.root, x, s * 0.12, o.leg, 0.05, K, O);
        B.cyl(l, W, [0, -o.leg * 0.55, 0], [0.065, 0.03, 0.065]);
      }
    }
    const t = (B.parts.tail = B.group(b, [-0.32, 0.5, 0]));
    B.tube(t, K, [[0, 0, 0], [-0.2, 0.1, 0], [-0.35, 0.3, 0]], 0.03, 0.02);
    B.cone(t, K, [-0.37, 0.38, 0], [0.06, 0.12, 0.03]);
  }
  B_.houndour = (B) => hound(B, { ribs: 2, leg: 0.26, horns: false });
  B_.houndoom = (B) => hound(B, { ribs: 4, leg: 0.34, horns: true });

  // ------------------------------------------------------------------ Sneasel / Weavile
  function weasel(B, o) {
    const K = o.body;
    const b = B.body;
    B.cap(b, K, [0, 0.58, 0], [0.18, 0.18, 0.16], [0, 0, -0.2]);
    B.sph(b, o.chest, [0.12, 0.66, 0], [0.08, 0.1, 0.12]);
    const h = (B.parts.head = B.group(b, [0.12, 1.0, 0]));
    B.sph(h, K, [0, 0, 0], [0.19, 0.17, 0.18]);
    if (o.gem) B.sph(h, '#f8d040', [0.15, 0.08, 0], [0.03, 0.04, 0.04], null, B.glowy('#f8b020', 0.4));
    for (let i = 0; i < o.feathers; i++) B.sph(h, '#e83a4a', [-0.1 - i * 0.05, 0.14 + i * 0.02, (i - (o.feathers - 1) / 2) * 0.08], [0.05, 0.2, 0.025], [0, 0, 0.9 + i * 0.1]);
    for (const s of [-1, 1]) {
      B.cone(h, o.ear, [-0.02, 0.14, s * 0.12], [0.05, 0.14, 0.03], [s * 0.4, 0, -0.1]);
      B.eye(h, 0.14, 0.04, s * 0.09, 0.045, '#e8c040', '#f8f0a0');
      const a = B.arm(b, 0.06, 0.74, s * 0.2, 0.22, 0.045, K, K);
      for (let i = -1; i <= 1; i++) B.cone(a, '#f4f4f8', [0.05, -0.3, i * 0.03], [0.015, o.claw, 0.015], [0, 0, -2.4]);
      B.leg(B.root, 0.02, s * 0.11, 0.3, 0.06, K);
    }
    const t = (B.parts.tail = B.group(b, [-0.2, 0.45, 0]));
    B.sph(t, o.tail, [-0.15, 0.05, 0], [0.18, 0.04, 0.04], [0, 0, 0.6]);
  }
  B_.sneasel = (B) => weasel(B, { body: '#2a3a5a', chest: '#e8c860', ear: '#2a3a5a', feathers: 1, claw: 0.07, tail: '#e83a4a' });
  B_.weavile = (B) => weasel(B, { body: '#24243a', chest: '#e83a4a', ear: '#e83a4a', feathers: 3, claw: 0.12, tail: '#e83a4a', gem: true });

  // ------------------------------------------------------------------ Aron / Lairon / Aggron
  B_.aron = function (B) {
    const S = '#b8c0cc', K = '#2a2a32';
    const b = B.body;
    B.sph(b, K, [0, 0.32, 0], [0.32, 0.2, 0.22]);
    B.sph(b, S, [0.02, 0.42, 0], [0.33, 0.18, 0.23]);
    const h = (B.parts.head = B.group(b, [0.28, 0.42, 0]));
    B.sph(h, S, [0, 0.02, 0], [0.16, 0.14, 0.16]);
    B.sph(h, K, [0.08, -0.05, 0], [0.1, 0.07, 0.12]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.12, -0.03, s * 0.07, 0.035, '#3a6ae8', '#ffffff');
      B.leg(B.root, 0.15, s * 0.14, 0.14, 0.06, K, S);
      B.leg(B.root, -0.15, s * 0.14, 0.14, 0.06, K, S);
    }
  };

  B_.lairon = function (B) {
    const S = '#c0c8d4', K = '#2a2a32';
    const b = B.body;
    B.sph(b, K, [0, 0.4, 0], [0.4, 0.22, 0.26]);
    B.sph(b, S, [0, 0.55, 0], [0.38, 0.16, 0.26]);
    for (let i = 0; i < 3; i++) B.cone(b, S, [-0.2 + i * 0.18, 0.72, 0], [0.06, 0.14, 0.06]);
    const h = (B.parts.head = B.group(b, [0.38, 0.55, 0]));
    B.sph(h, S, [0, 0, 0], [0.18, 0.14, 0.17]);
    B.sph(h, K, [0.08, -0.06, 0], [0.12, 0.07, 0.13]);
    for (const s of [-1, 1]) {
      B.cone(h, S, [-0.06, 0.12, s * 0.12], [0.04, 0.2, 0.04], [s * 0.4, 0, 0.9]);
      B.eye(h, 0.13, -0.02, s * 0.08, 0.035, '#3a6ae8', '#ffffff');
      B.leg(B.root, 0.2, s * 0.17, 0.2, 0.075, K, S);
      B.leg(B.root, -0.2, s * 0.17, 0.2, 0.075, K, S);
    }
    const t = (B.parts.tail = B.group(b, [-0.38, 0.4, 0]));
    B.cone(t, K, [-0.08, 0, 0], [0.07, 0.2, 0.07], [0, 0, 1.9]);
  };

  B_.aggron = function (B) {
    const S = '#c4ccd8', K = '#2e2e36';
    const b = B.body;
    B.sph(b, K, [0, 0.8, 0], [0.34, 0.48, 0.32]);
    B.sph(b, S, [-0.1, 0.95, 0], [0.32, 0.34, 0.34]);
    for (let i = 0; i < 3; i++) B.cone(b, S, [-0.32, 0.7 + i * 0.2, 0], [0.06, 0.18, 0.06], [0, 0, 1.4]);
    const h = (B.parts.head = B.group(b, [0.22, 1.42, 0]));
    B.sph(h, S, [0, 0, 0], [0.2, 0.17, 0.18]);
    B.sph(h, K, [0.12, -0.08, 0], [0.12, 0.08, 0.13]);
    for (const s of [-1, 1]) {
      B.cone(h, S, [-0.08, 0.14, s * 0.11], [0.05, 0.36, 0.05], [s * 0.2, 0, 1.2]); // chifres para trás
      B.eye(h, 0.14, 0.03, s * 0.09, 0.04, '#3a6ae8', '#ffffff');
      const a = B.arm(b, 0.12, 1.12, s * 0.36, 0.36, 0.09, K, S);
      B.sph(a, S, [0, -0.05, 0], [0.12, 0.1, 0.12]);
      B.leg(B.root, 0.02, s * 0.2, 0.36, 0.12, K, S);
    }
    const t = (B.parts.tail = B.group(b, [-0.34, 0.42, 0]));
    B.tube(t, K, [[0, 0, 0], [-0.3, -0.2, 0], [-0.58, -0.32, 0]], 0.13, 0.05);
  };

  // ------------------------------------------------------------------ Beldum / Metang / Metagross
  B_.beldum = function (B) {
    const BL = '#5a8ac8', G = '#b8c0cc';
    const b = B.body;
    b.position.y = 0.45;
    B.parts.fly = true;
    B.cap(b, BL, [0, 0.5, 0], [0.22, 0.14, 0.2], [0, 0, -0.5]);
    B.sph(b, '#e8323a', [0.22, 0.62, 0], [0.05, 0.07, 0.07], null, B.glowy('#ff2a2a', 0.6));
    for (const s of [-1, 0, 1]) B.cone(b, G, [0.0, 0.2, s * 0.1], [0.04, 0.2, 0.04], [0, 0, PI]);
    B.sph(b, G, [-0.18, 0.32, 0], [0.1, 0.08, 0.12]);
    B.parts.head = B.group(b, [0.1, 0.55, 0]);
  };

  B_.metang = function (B) {
    const BL = '#5a8ac8', G = '#b8c0cc';
    const b = B.body;
    b.position.y = 0.45;
    B.parts.fly = true;
    B.sph(b, BL, [0, 0.55, 0], [0.26, 0.24, 0.4]);
    B.sph(b, G, [0.2, 0.58, 0], [0.08, 0.1, 0.12]);
    const h = (B.parts.head = B.group(b, [0.2, 0.58, 0]));
    for (const s of [-1, 1]) {
      B.sph(h, '#e8323a', [0.05, 0.04, s * 0.14], [0.03, 0.04, 0.05], null, B.glowy('#ff2a2a', 0.6));
      const arm = B.group(b, [0, 0.55, s * 0.36]);
      B.cap(arm, BL, [0.04, -0.12, s * 0.06], [0.07, 0.1, 0.07], [s * 0.3, 0, 0]);
      for (const k of [-1, 0, 1]) B.cone(arm, G, [0.06 + k * 0.05, -0.32, s * 0.1], [0.03, 0.12, 0.03], [0, 0, PI]);
      B.parts.arms.push(arm);
    }
  };

  B_.metagross = function (B) {
    const BL = '#5a8ac8', G = '#c0c8d4';
    const b = B.body;
    B.sph(b, BL, [0, 0.7, 0], [0.48, 0.22, 0.48]);
    B.sph(b, G, [0.0, 0.82, 0], [0.18, 0.08, 0.34], [0, PI / 4, 0]); // X na cara
    B.sph(b, G, [0.0, 0.82, 0], [0.18, 0.08, 0.34], [0, -PI / 4, 0]);
    const h = (B.parts.head = B.group(b, [0.3, 0.72, 0]));
    for (const s of [-1, 1]) B.sph(h, '#e8323a', [0.05, 0.02, s * 0.14], [0.03, 0.04, 0.05], null, B.glowy('#ff2a2a', 0.6));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + PI / 4;
      const lg = B.group(B.root, [Math.cos(a) * 0.42, 0.62, Math.sin(a) * 0.42]);
      B.cap(lg, BL, [Math.cos(a) * 0.08, -0.12, Math.sin(a) * 0.08], [0.08, 0.1, 0.08], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]);
      B.cap(lg, G, [Math.cos(a) * 0.14, -0.42, Math.sin(a) * 0.14], [0.08, 0.12, 0.08]);
      B.sph(lg, G, [Math.cos(a) * 0.16, -0.6, Math.sin(a) * 0.16], [0.1, 0.04, 0.1]);
      B.parts.legs.push(lg);
    }
  };

  // ------------------------------------------------------------------ Clefairy / Clefable
  function clef(B, o) {
    const P = '#f6b4c6', BR = '#8a5a4a';
    const b = B.body;
    B.sph(b, P, [0, 0.48, 0], [0.34, 0.4, 0.34]);
    const h = (B.parts.head = B.group(b, [0.04, 0.88, 0]));
    B.tube(h, P, [[0.05, 0.2, 0], [0.12, 0.34, 0], [0.04, 0.42, 0], [-0.02, 0.36, 0]], 0.035, 0.02); // cacho
    for (const s of [-1, 1]) {
      const ear = B.group(h, [-0.02, -0.12, s * 0.17]);
      ear.rotation.set(s * 0.5, 0, 0);
      B.cone(ear, P, [0, o.ear * 0.5, 0], [0.08, o.ear, 0.04]);
      B.cone(ear, BR, [0, o.ear * 0.85, 0], [0.04, o.ear * 0.3, 0.02]);
      B.eye(h, 0.28, 0.0, s * 0.12, 0.05, '#2a2a2a', '#ffffff');
      B.sph(h, '#f88aa8', [0.26, -0.12, s * 0.2], [0.03, 0.04, 0.04]);
      B.arm(b, 0.1, 0.62, s * 0.32, 0.18, 0.06, P);
      B.leg(B.root, 0.03, s * 0.16, 0.12, 0.08, P, BR);
      B.wing(b, [-0.24, 0.62, s * 0.18], s, { style: 'angel', span: o.wing, chord: o.wing * 0.8, color: '#f8d0dc', lift: 0.4, flap: 0.2 });
    }
    const t = (B.parts.tail = B.group(b, [-0.32, 0.3, 0]));
    B.tube(t, P, [[0, 0, 0], [-0.15, 0.05, 0], [-0.2, 0.18, 0], [-0.1, 0.2, 0]], 0.04, 0.02);
  }
  B_.clefairy = (B) => clef(B, { ear: 0.22, wing: 0.18 });
  B_.clefable = (B) => clef(B, { ear: 0.34, wing: 0.3 });

  // ------------------------------------------------------------------ Togepi / Togetic / Togekiss
  function eggPattern(B, parent, pos, r) {
    const cols = ['#e83a3a', '#3a6ae8'];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2;
      B.cone(parent, cols[i % 2], [pos[0] + Math.cos(a) * r, pos[1], pos[2] + Math.sin(a) * r], [r * 0.25, r * 0.4, r * 0.05], [0, -a + PI / 2, 0]);
    }
  }
  B_.togepi = function (B) {
    const C = '#f8eec0', W = '#fbfbf6';
    const b = B.body;
    B.sph(b, W, [0, 0.36, 0], [0.3, 0.34, 0.3]); // casca
    eggPattern(B, b, [0, 0.42, 0], 0.29);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; B.cone(b, W, [Math.cos(a) * 0.24, 0.66, Math.sin(a) * 0.24], [0.06, 0.1, 0.06]); }
    const h = (B.parts.head = B.group(b, [0, 0.76, 0]));
    B.sph(h, C, [0, 0, 0], [0.22, 0.2, 0.22]);
    for (let i = 0; i < 5; i++) B.cone(h, C, [-0.02 + (i % 2) * 0.04, 0.2, (i - 2) * 0.06], [0.04, 0.12, 0.04], [(i - 2) * 0.3, 0, -0.2]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.18, 0.02, s * 0.08, 0.04, '#2a2a2a', '#2a2a2a');
      B.arm(b, 0.05, 0.62, s * 0.25, 0.12, 0.05, C);
      B.leg(B.root, 0.04, s * 0.12, 0.06, 0.06, C);
    }
  };

  B_.togetic = function (B) {
    const W = '#fbfbf6';
    const b = B.body;
    b.position.y = 0.3;
    B.parts.fly = true;
    B.sph(b, W, [0, 0.5, 0], [0.24, 0.36, 0.24]);
    eggPattern(B, b, [0.04, 0.45, 0], 0.22);
    const h = (B.parts.head = B.group(b, [0.04, 0.94, 0]));
    B.sph(h, W, [0, 0, 0], [0.2, 0.18, 0.19]);
    for (let i = 0; i < 5; i++) B.cone(h, W, [-0.02, 0.18, (i - 2) * 0.06], [0.035, 0.12, 0.035], [(i - 2) * 0.3, 0, -0.2]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.16, 0.02, s * 0.07, 0.035, '#2a2a2a', '#2a2a2a');
      B.arm(b, 0.06, 0.62, s * 0.22, 0.14, 0.05, W);
      B.cap(b, W, [0.03, 0.12, s * 0.1], [0.05, 0.06, 0.05]);
      B.wing(b, [-0.1, 0.72, s * 0.15], s, { style: 'angel', span: 0.38, chord: 0.32, color: '#fbfbf6', lift: 0.5, flap: 0.4 });
    }
  };

  B_.togekiss = function (B) {
    const W = '#fbfbf6';
    const b = B.body;
    b.position.y = 0.45;
    B.parts.fly = true;
    B.sph(b, W, [0, 0.4, 0], [0.42, 0.22, 0.3]);
    eggPattern(B, b, [0.04, 0.24, 0], 0.18);
    const h = (B.parts.head = B.group(b, [0.32, 0.62, 0]));
    B.sph(h, W, [0, 0, 0], [0.16, 0.15, 0.16]);
    for (let i = 0; i < 5; i++) B.cone(h, i % 2 ? '#e83a3a' : '#3a6ae8', [-0.05, 0.14, (i - 2) * 0.05], [0.025, 0.12, 0.02], [(i - 2) * 0.3, 0, 0.5]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.14, 0.02, s * 0.06, 0.035, '#2a2a2a', '#2a2a2a');
      B.wing(b, [0.0, 0.48, s * 0.22], s, { style: 'feather', span: 0.85, chord: 0.6, color: W, lift: 0.25, sweep: 0.2, flap: 0.3 });
    }
    const t = (B.parts.tail = B.group(b, [-0.4, 0.4, 0]));
    for (let i = -1; i <= 1; i++) B.sph(t, W, [-0.12, 0, i * 0.07], [0.18, 0.025, 0.06], [0, i * 0.3, -0.2]);
  };
})(window.PR);
