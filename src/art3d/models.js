// Modelos 3D dos Pokémon, montados com formas simples (esferas, cones, cilindros).
// Sem arquivos externos: dá para trocar por modelos .glb feitos num programa 3D depois,
// mantendo a mesma interface (build devolve { root, parts, mats }).
// Convenção: origem nos pés, +X é a frente, +Y é para cima, 1 unidade = 1 metro.
(function (PR) {
  if (!window.THREE) return;
  const THREE = window.THREE;
  const M3 = (PR.Models3D = {});

  // Estilo dos Pokémon (?estilo=...):
  //  anime (padrão) = liso, sombreado em faixas e contorno escuro (escolha do Renan)
  //  lowpoly         = facetado, poucas faces, sem contorno
  //  2d              = a arte 2D desenhada em pé dentro da cena 3D
  const ESTILOS = ['lowpoly', 'anime', '2d'];
  const qs = new URLSearchParams(location.search).get('estilo');
  M3.style = ESTILOS.includes(qs) ? qs : 'anime';
  const LP = M3.style === 'lowpoly';

  // geometrias unitárias compartilhadas (cada peça só muda escala/posição)
  const G = {
    sphere: LP ? new THREE.IcosahedronGeometry(1, 1) : new THREE.SphereGeometry(1, 20, 14),
    lowSphere: LP ? new THREE.IcosahedronGeometry(1, 0) : new THREE.SphereGeometry(1, 10, 8),
    eye: new THREE.SphereGeometry(1, 12, 9),
    cone: new THREE.ConeGeometry(1, 1, LP ? 5 : 14),
    cyl: new THREE.CylinderGeometry(1, 1, 1, LP ? 6 : 14),
    capsule: new THREE.CapsuleGeometry(1, 1, LP ? 2 : 6, LP ? 6 : 12),
    rock: new THREE.DodecahedronGeometry(1, 0),
    rockFine: new THREE.DodecahedronGeometry(1, LP ? 0 : 1),
    torusTail: new THREE.TorusGeometry(0.12, 0.045, LP ? 4 : 8, LP ? 8 : 18, Math.PI * 1.6),
  };
  M3.G = G;

  // Estilo anime: sombreado em faixas (toon) + contorno escuro (casco invertido).
  const toonRamp = (() => {
    const t = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  })();
  const OUTLINE_W = 0.013; // espessura do contorno em metros
  const outlineMat = new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color('#2e2018') } },
    vertexShader: `uniform float w; void main(){
        vec3 sc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
        vec3 p = position + normal * (${OUTLINE_W.toFixed(3)} / max(sc, vec3(1e-3)));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'uniform vec3 color; void main(){ gl_FragColor = vec4(color, 1.0); }',
    side: THREE.BackSide,
  });
  M3.outlineMat = outlineMat;

  function lightning() {
    // cauda em raio do Pikachu (perfil em zigue-zague extrudado)
    const s = new THREE.Shape();
    const pts = [[0, 0], [0.12, 0.02], [0.06, 0.2], [0.26, 0.24], [0.2, 0.44], [0.46, 0.5], [0.42, 0.78], [0.05, 0.66], [0.1, 0.46], [-0.1, 0.4], [-0.03, 0.2], [-0.12, 0.14]];
    s.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 });
    g.translate(0, 0, -0.03);
    return g;
  }
  let boltGeo = null;

  function curveTube(points, radius, radEnd) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2] || 0)));
    const g = new THREE.TubeGeometry(curve, 16, radius, LP ? 5 : 8, false);
    if (radEnd != null) {
      // afina a ponta
      const pos = g.attributes.position;
      const n = 17, ring = (LP ? 5 : 8) + 1;
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1), c = curve.getPoint(k), sc = 1 + (radEnd / radius - 1) * k;
        for (let j = 0; j < ring; j++) {
          const idx = i * ring + j;
          if (idx >= pos.count) continue;
          pos.setXYZ(idx, c.x + (pos.getX(idx) - c.x) * sc, c.y + (pos.getY(idx) - c.y) * sc, c.z + (pos.getZ(idx) - c.z) * sc);
        }
      }
      g.computeVertexNormals();
    }
    return g;
  }

  // ------------------------------------------------------------------ montagem
  function Builder() {
    const root = new THREE.Group();
    const body = new THREE.Group(); // parte que balança (tudo menos pés)
    root.add(body);
    const mats = [];
    const parts = { body, legs: [], arms: [], wings: [], tail: null, head: null, extra: [] };
    const matCache = new Map();
    function mat(color, o) {
      const key = color + JSON.stringify(o || {});
      if (matCache.has(key)) return matCache.get(key);
      let m;
      if (LP) {
        const opts = Object.assign({ color, flatShading: true }, o || {});
        delete opts.roughness; delete opts.metalness;
        m = new THREE.MeshLambertMaterial(opts);
      } else {
        const opts = Object.assign({ color, gradientMap: toonRamp }, o || {});
        delete opts.roughness; delete opts.metalness; delete opts.flatShading;
        m = new THREE.MeshToonMaterial(opts);
      }
      m.userData.baseEmissive = m.emissive.clone();
      m.userData.baseOpacity = m.opacity;
      mats.push(m);
      matCache.set(key, m);
      return m;
    }
    function add(parent, geo, color, pos, scl, rot, o) {
      const m = new THREE.Mesh(geo, typeof color === 'string' ? mat(color, o) : color);
      if (pos) m.position.set(pos[0], pos[1], pos[2] || 0);
      if (scl) typeof scl === 'number' ? m.scale.setScalar(scl) : m.scale.set(scl[0], scl[1], scl[2]);
      if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
      m.castShadow = true;
      parent.add(m);
      const big = Math.max(m.scale.x, m.scale.y, m.scale.z);
      if (!LP && !(o && o.transparent) && big > 0.035) {
        const ol = new THREE.Mesh(geo, outlineMat);
        ol.castShadow = false;
        ol.userData.outline = true;
        m.add(ol);
      }
      return m;
    }
    function group(parent, pos) {
      const g = new THREE.Group();
      if (pos) g.position.set(pos[0], pos[1], pos[2] || 0);
      parent.add(g);
      return g;
    }
    // olho: esclera opcional, íris e brilho
    function eye(parent, x, y, z, r, iris, sclera) {
      r *= 1.25; // olhos maiores, mais "anime"
      const side = Math.sign(z) || 1;
      const g = group(parent, [x, y, z]);
      g.rotation.y = -side * 0.5;
      if (sclera) add(g, G.eye, sclera, [0, 0, 0], [r * 0.6, r * 1.15, r * 1.0], null, { flatShading: false });
      add(g, G.eye, iris || '#141414', [sclera ? r * 0.25 : 0, 0, 0], [r * 0.55, r * (sclera ? 0.85 : 1.15), r * (sclera ? 0.7 : 0.85)], null, { flatShading: false });
      add(g, G.eye, '#ffffff', [r * 0.45, r * 0.4, 0], r * 0.3, null, { emissive: '#ffffff', emissiveIntensity: 0.6, flatShading: false });
      return g;
    }
    function leg(parent, x, z, len, rad, color, footColor) {
      const g = group(root, [x, len, z]);
      add(g, G.capsule, color, [0, -len * 0.5, 0], [rad, len * 0.35, rad]);
      add(g, G.sphere, footColor || color, [rad * 0.6, -len + rad * 0.5, 0], [rad * 1.5, rad * 0.8, rad * 1.1]);
      parts.legs.push(g);
      return g;
    }
    function arm(parent, x, y, z, len, rad, color, handColor) {
      const g = group(parent, [x, y, z]);
      add(g, G.capsule, color, [0, -len * 0.45, 0], [rad, len * 0.4, rad]);
      if (handColor !== null) add(g, G.sphere, handColor || color, [0, -len * 0.95, 0], rad * 1.25);
      g.rotation.x = Math.sign(z) * 0.35;
      parts.arms.push(g);
      return g;
    }
    // atalhos para os modelos novos (src/art3d/models-*.js)
    const sph = (p, c, pos, scl, rot, o) => add(p, G.sphere, c, pos, scl, rot, o);
    const cone = (p, c, pos, scl, rot, o) => add(p, G.cone, c, pos, scl, rot, o);
    const cyl = (p, c, pos, scl, rot, o) => add(p, G.cyl, c, pos, scl, rot, o);
    const cap = (p, c, pos, scl, rot, o) => add(p, G.capsule, c, pos, scl, rot, o);
    const tube = (p, c, pts, r, rEnd, o) => add(p, curveTube(pts, r, rEnd), c, null, null, null, o);
    const glowy = (c, k) => ({ emissive: c, emissiveIntensity: k || 1.5 });
    // chama animada (ponta da cauda, vela, costas)
    function flame(p, pos, s, hot) {
      const fl = group(p, pos);
      add(fl, G.cone, hot ? '#7ad8ff' : '#ff6a1a', [0, 0.06 * s / 0.1, 0], [s, 2.8 * s, s], null, { emissive: hot ? '#2a8aff' : '#ff4a00', emissiveIntensity: 2.2 });
      add(fl, G.cone, hot ? '#e8f8ff' : '#ffe08a', [0, 0.02 * s / 0.1, 0], [s * 0.55, 1.8 * s, s * 0.55], null, { emissive: hot ? '#bfe8ff' : '#ffcc33', emissiveIntensity: 2.5 });
      (parts.flames = parts.flames || []).push(fl);
      return fl;
    }
    // asa: 'bat' (membrana, dragões), 'feather' (pássaros), 'insect' (translúcida), 'angel' (pequena e redonda)
    function wing(p, pos, side, o) {
      const g = group(p, pos);
      const span = o.span || 0.8, chord = o.chord || 0.5;
      const shape = new THREE.Shape();
      const pts = WING_SHAPES[o.style || 'bat'];
      shape.moveTo(pts[0][0] * chord, pts[0][1] * span);
      for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0] * chord, pts[i][1] * span);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: o.depth || 0.025, bevelEnabled: false });
      const op = o.style === 'insect' ? { transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false } : { side: THREE.DoubleSide };
      const m = add(g, geo, o.color, [0, 0, 0], null, [side * Math.PI / 2, 0, 0], op);
      m.castShadow = true;
      if (o.bone) add(g, curveTube([[pts[0][0] * chord, 0, 0], [pts[1][0] * chord, 0.02, side * pts[1][1] * span], [pts[2][0] * chord, 0.03, side * pts[2][1] * span]], 0.025 * (o.boneR || 1), 0.012), o.bone);
      g.rotation.set(-side * (o.lift != null ? o.lift : 0.5), side * (o.sweep || 0), o.tilt || 0);
      g.userData.baseRot = [g.rotation.x, g.rotation.y, g.rotation.z];
      g.userData.side = side;
      g.userData.flap = o.flap != null ? o.flap : 0.35;
      parts.wings.push(g);
      return g;
    }
    return { root, body, parts, mats, mat, add, group, eye, leg, arm, sph, cone, cyl, cap, tube, glowy, flame, wing, G };
  }
  const WING_SHAPES = {
    bat: [[0.15, 0], [0.35, 0.55], [-0.1, 1.0], [-0.35, 0.78], [-0.42, 0.62], [-0.62, 0.5], [-0.66, 0.32], [-0.8, 0.18], [-0.55, 0]],
    feather: [[0.2, 0], [0.35, 0.5], [0.1, 0.95], [-0.15, 1.0], [-0.35, 0.85], [-0.5, 0.65], [-0.75, 0.45], [-0.7, 0.2], [-0.4, 0]],
    insect: [[0.1, 0], [0.45, 0.45], [0.4, 0.85], [0.1, 1.0], [-0.25, 0.85], [-0.45, 0.5], [-0.35, 0.15]],
    angel: [[0.1, 0], [0.3, 0.4], [0.15, 0.8], [-0.15, 0.9], [-0.4, 0.7], [-0.5, 0.35], [-0.35, 0]],
    blade: [[0.1, 0], [0.18, 0.4], [0.05, 1.0], [-0.08, 0.6], [-0.15, 0.1]],
  };
  M3.curveTube = curveTube;

  const builders = (M3.builders = {});

  builders.pikachu = function (B) {
    const Y = '#f7cf3a', D = '#3a2410', R = '#e8463a';
    const b = B.body;
    B.add(b, G.sphere, Y, [0, 0.47, 0], [0.34, 0.4, 0.33]);
    B.add(b, G.sphere, '#a86a2a', [-0.2, 0.62, 0], [0.16, 0.05, 0.26], [0, 0, 0.3]); // listra das costas
    B.add(b, G.sphere, '#a86a2a', [-0.24, 0.48, 0], [0.12, 0.04, 0.24], [0, 0, 0.5]);
    const h = (B.parts.head = B.group(b, [0.06, 0.98, 0]));
    B.add(h, G.sphere, Y, [0, 0, 0], [0.34, 0.31, 0.37]);
    for (const s of [-1, 1]) {
      const ear = B.group(h, [-0.04, 0.22, s * 0.18]);
      ear.rotation.set(s * 0.45, 0, -0.25);
      B.add(ear, G.cone, Y, [0, 0.27, 0], [0.085, 0.55, 0.06]);
      B.add(ear, G.cone, '#1e1a16', [0, 0.47, 0], [0.042, 0.16, 0.03]);
      B.eye(h, 0.27, 0.06, s * 0.14, 0.075);
      B.add(h, G.sphere, R, [0.22, -0.09, s * 0.25], [0.05, 0.075, 0.075], null, { roughness: 0.4 });
      B.arm(b, 0.16, 0.66, s * 0.27, 0.24, 0.06, Y);
      B.leg(B.root, 0.02, s * 0.16, 0.16, 0.07, Y);
    }
    B.add(h, G.lowSphere, '#1e1a16', [0.34, -0.02, 0], [0.02, 0.015, 0.025]);
    B.add(h, G.sphere, '#7a2a1a', [0.31, -0.1, 0], [0.03, 0.025, 0.06]);
    const t = (B.parts.tail = B.group(b, [-0.3, 0.3, 0]));
    boltGeo = boltGeo || lightning();
    B.add(t, boltGeo, Y, [0, 0, 0], [-1.05, 1.05, 1]);
    B.add(t, G.sphere, '#a86a2a', [0.02, 0.04, 0], [0.09, 0.07, 0.05]);
  };

  builders.charmander = function (B) {
    const O = '#f48a3c', C = '#f9d690';
    const b = B.body;
    B.add(b, G.sphere, O, [0, 0.46, 0], [0.31, 0.38, 0.3]);
    B.add(b, G.sphere, C, [0.12, 0.42, 0], [0.22, 0.3, 0.23]);
    const h = (B.parts.head = B.group(b, [0.1, 0.97, 0]));
    B.add(h, G.sphere, O, [0, 0, 0], [0.32, 0.3, 0.3]);
    B.add(h, G.sphere, O, [0.2, -0.06, 0], [0.2, 0.16, 0.21]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.24, 0.07, s * 0.15, 0.085, '#1f3a6a', '#ffffff');
      B.add(h, G.lowSphere, '#3a1a0a', [0.38, -0.02, s * 0.05], 0.012);
      B.arm(b, 0.14, 0.66, s * 0.26, 0.24, 0.06, O);
      B.leg(B.root, 0.02, s * 0.15, 0.18, 0.08, O);
    }
    const t = (B.parts.tail = B.group(b, [-0.24, 0.3, 0]));
    B.add(t, curveTube([[0, 0], [-0.25, 0.02], [-0.45, 0.15], [-0.55, 0.38]], 0.08, 0.035), O);
    const flame = B.group(t, [-0.55, 0.48, 0]);
    B.add(flame, G.cone, '#ff6a1a', [0, 0.06, 0], [0.1, 0.28, 0.1], null, { emissive: '#ff4a00', emissiveIntensity: 2.2 });
    B.add(flame, G.cone, '#ffe08a', [0, 0.02, 0], [0.055, 0.18, 0.055], null, { emissive: '#ffcc33', emissiveIntensity: 2.5 });
    B.parts.flame = flame;
  };

  builders.squirtle = function (B) {
    const S = '#7cc6e8', SH = '#b5793a', P = '#f2e3a0';
    const b = B.body;
    B.add(b, G.sphere, S, [0, 0.46, 0], [0.3, 0.38, 0.3]);
    const shell = B.group(b, [0, 0, 0]);
    B.add(shell, G.sphere, SH, [-0.1, 0.47, 0], [0.28, 0.4, 0.36], null, { roughness: 0.4 });
    B.add(shell, G.sphere, '#f2e3a0', [-0.08, 0.47, 0], [0.27, 0.41, 0.37], null, { roughness: 0.5, side: THREE.BackSide });
    B.add(shell, G.sphere, P, [0.13, 0.45, 0], [0.2, 0.32, 0.27]);
    B.parts.shell = shell;
    const h = (B.parts.head = B.group(b, [0.08, 0.98, 0]));
    B.add(h, G.sphere, S, [0, 0, 0], [0.31, 0.29, 0.3]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.22, 0.06, s * 0.14, 0.085, '#6a2a1a', '#ffffff');
      B.arm(b, 0.12, 0.64, s * 0.28, 0.24, 0.065, S);
      B.leg(B.root, 0.02, s * 0.15, 0.18, 0.08, S);
    }
    B.add(h, G.sphere, '#5a2a20', [0.28, -0.11, 0], [0.03, 0.02, 0.08]);
    const t = (B.parts.tail = B.group(b, [-0.32, 0.2, 0]));
    B.add(t, G.torusTail, S, [-0.05, 0.08, 0], [1.1, 1.1, 1.4], [0, 0, 2.6]);
  };

  builders.bulbasaur = function (B) {
    const K = '#7fcfae', SP = '#3f9a80', BU = '#5aa84a';
    const b = B.body;
    B.add(b, G.sphere, K, [0, 0.4, 0], [0.42, 0.28, 0.32]);
    for (const [x, z] of [[0.1, 0.2], [-0.15, -0.22], [0.2, -0.18], [-0.05, 0.27]]) B.add(b, G.lowSphere, SP, [x, 0.52, z], [0.08, 0.04, 0.07]);
    const h = (B.parts.head = B.group(b, [0.38, 0.6, 0]));
    B.add(h, G.sphere, K, [0, 0, 0], [0.3, 0.24, 0.33]);
    B.add(h, G.sphere, K, [0.14, -0.06, 0], [0.2, 0.16, 0.28]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.2, 0.06, s * 0.18, 0.075, '#c8323a', '#ffffff');
      const ear = B.group(h, [-0.06, 0.2, s * 0.2]);
      ear.rotation.x = s * 0.5;
      B.add(ear, G.cone, K, [0, 0.06, 0], [0.06, 0.14, 0.05]);
      B.leg(B.root, 0.22, s * 0.2, 0.22, 0.085, K, '#e8f8f0');
      B.leg(B.root, -0.22, s * 0.2, 0.22, 0.085, K, '#e8f8f0');
    }
    B.add(h, G.sphere, '#2a5a4a', [0.28, -0.12, 0], [0.02, 0.02, 0.1]);
    const bulb = B.group(b, [-0.08, 0.72, 0]);
    B.add(bulb, G.sphere, BU, [0, 0.08, 0], [0.27, 0.28, 0.27], null, { roughness: 0.5 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      B.add(bulb, G.sphere, '#3f8a3a', [Math.cos(a) * 0.12, 0.12, Math.sin(a) * 0.12], [0.06, 0.24, 0.12], [Math.sin(a) * 0.35, -a, -Math.cos(a) * 0.35]);
    }
    B.parts.bulb = bulb;
  };

  builders.gastly = function (B) {
    const b = B.body;
    b.position.y = 0.55;
    B.add(b, G.sphere, '#2a1838', [0, 0.45, 0], 0.36, null, { roughness: 0.25 });
    const gas = [];
    for (let i = 0; i < 3; i++) {
      const m = B.add(b, G.sphere, '#a070e0', [0, 0.45, 0], 0.55 + i * 0.12, null, { transparent: true, opacity: 0.22 - i * 0.05, emissive: '#7a3ad0', emissiveIntensity: 0.8, depthWrite: false });
      m.castShadow = false;
      m.renderOrder = 2;
      gas.push(m);
    }
    B.parts.gas = gas;
    const h = (B.parts.head = B.group(b, [0, 0.45, 0]));
    for (const s of [-1, 1]) {
      const e = B.group(h, [0.29, 0.08, s * 0.13]);
      e.rotation.set(s * -0.3, -s * 0.45, s * 0.2);
      B.add(e, G.sphere, '#ffffff', [0, 0, 0], [0.05, 0.1, 0.12], null, { emissive: '#ffffff', emissiveIntensity: 0.3 });
      B.add(e, G.sphere, '#111', [0.03, 0.0, 0.02], [0.03, 0.04, 0.04]);
      B.add(h, G.cone, '#ffffff', [0.33, -0.12, s * 0.09], [0.025, 0.07, 0.025], [0, 0, Math.PI]);
    }
    B.add(h, G.sphere, '#7a1020', [0.31, -0.1, 0], [0.03, 0.05, 0.16]);
  };

  builders.machop = function (B) {
    const K = '#9cb0c6', R = '#b8a070';
    const b = B.body;
    B.add(b, G.capsule, K, [0, 0.62, 0], [0.24, 0.22, 0.22]);
    B.add(b, G.sphere, '#b8c8d8', [0.12, 0.62, 0], [0.16, 0.22, 0.2]);
    const h = (B.parts.head = B.group(b, [0.04, 1.12, 0]));
    B.add(h, G.sphere, K, [0, 0, 0], [0.25, 0.25, 0.25]);
    for (let i = 0; i < 3; i++) B.add(h, G.cone, R, [0.02 - i * 0.06, 0.24, (i - 1) * 0.08], [0.04, 0.14, 0.03], [(i - 1) * 0.35, 0, 0.3]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.2, 0.04, s * 0.1, 0.065, '#c8322a', '#ffffff');
      B.add(h, G.capsule, '#4a5468', [0.21, 0.11, s * 0.1], [0.012, 0.04, 0.012], [s * 0.6, 0, Math.PI / 2]);
      const a = B.arm(b, 0.02, 0.82, s * 0.3, 0.42, 0.08, K, K);
      a.children[1].scale.setScalar(0.13);
      B.leg(B.root, 0, s * 0.13, 0.36, 0.09, K);
    }
    B.add(b, G.cyl, '#3a3a48', [0, 0.38, 0], [0.24, 0.06, 0.23]);
    B.add(b, G.cyl, '#d8b440', [0.2, 0.38, 0], [0.05, 0.07, 0.05], [0, 0, Math.PI / 2]);
  };

  builders.geodude = function (B) {
    const R = '#9a8f78';
    const b = B.body;
    b.position.y = 0.3;
    B.add(b, G.rockFine, R, [0, 0.45, 0], 0.4, [0.3, 0.2, 0.1], { flatShading: true, roughness: 0.9 });
    const h = (B.parts.head = B.group(b, [0, 0.45, 0]));
    for (const s of [-1, 1]) {
      B.eye(h, 0.33, 0.06, s * 0.12, 0.07, '#111', '#ffffff');
      B.add(h, G.capsule, '#2a2418', [0.35, 0.16, s * 0.12], [0.025, 0.06, 0.025], [s * 0.4, 0, Math.PI / 2 - s * 0.0], { roughness: 1 });
      const arm = B.group(b, [0, 0.5, s * 0.35]);
      B.add(arm, G.capsule, R, [0.08, 0, s * 0.18], [0.07, 0.18, 0.07], [Math.PI / 2, 0, 0.3]);
      B.add(arm, G.rock, R, [0.22, 0.05, s * 0.34], 0.16, [0.4, 0.2, 0.1], { flatShading: true, roughness: 0.9 });
      B.parts.arms.push(arm);
    }
    B.add(h, G.sphere, '#3a2a20', [0.36, -0.1, 0], [0.02, 0.03, 0.1]);
  };

  builders.abra = function (B) {
    const Y = '#e2bf48', A = '#8a5a30';
    const b = B.body;
    b.position.y = 0.12;
    B.add(b, G.capsule, A, [0, 0.62, 0], [0.24, 0.22, 0.22], null, { roughness: 0.45 });
    B.add(b, G.sphere, A, [0.0, 0.84, 0], [0.26, 0.12, 0.3]);
    const h = (B.parts.head = B.group(b, [0.04, 1.08, 0]));
    B.add(h, G.sphere, Y, [0, 0, 0], [0.24, 0.23, 0.25]);
    B.add(h, G.sphere, Y, [0.18, -0.07, 0], [0.13, 0.08, 0.12]);
    for (const s of [-1, 1]) {
      const ear = B.group(h, [-0.04, 0.18, s * 0.14]);
      ear.rotation.set(s * 0.4, 0, -0.15);
      B.add(ear, G.cone, Y, [0, 0.13, 0], [0.07, 0.3, 0.05]);
      B.add(h, G.capsule, '#3a2414', [0.2, 0.05, s * 0.1], [0.012, 0.045, 0.012], [s * -0.4, 0, Math.PI / 2]);
      B.arm(b, 0.04, 0.78, s * 0.26, 0.3, 0.055, Y);
      B.leg(B.root, 0.02, s * 0.13, 0.3, 0.075, Y);
    }
    const t = (B.parts.tail = B.group(b, [-0.2, 0.42, 0]));
    B.add(t, curveTube([[0, 0], [-0.25, -0.05], [-0.45, 0.05], [-0.55, 0.25]], 0.09, 0.05), Y);
    B.add(t, G.sphere, A, [-0.34, -0.02, 0], [0.07, 0.1, 0.1]);
  };

  builders.pidgey = function (B) {
    const BR = '#b88850', CR = '#f2e2bc';
    const b = B.body;
    b.position.y = 0.35;
    B.add(b, G.sphere, BR, [0, 0.42, 0], [0.34, 0.3, 0.3]);
    B.add(b, G.sphere, CR, [0.14, 0.38, 0], [0.22, 0.24, 0.24]);
    const h = (B.parts.head = B.group(b, [0.22, 0.75, 0]));
    B.add(h, G.sphere, BR, [0, 0, 0], [0.22, 0.2, 0.2]);
    B.add(h, G.sphere, CR, [0.1, -0.04, 0], [0.13, 0.12, 0.16]);
    B.add(h, G.cone, '#3a3a40', [0.24, -0.03, 0], [0.04, 0.12, 0.035], [0, 0, -Math.PI / 2]);
    for (let i = 0; i < 3; i++) B.add(h, G.cone, i === 1 ? '#e8b060' : '#c84a30', [-0.05 - i * 0.02, 0.2, (i - 1) * 0.04], [0.03, 0.18, 0.02], [0, 0, 0.7 + i * 0.1]);
    for (const s of [-1, 1]) {
      B.eye(h, 0.13, 0.03, s * 0.12, 0.045);
      const w = B.group(b, [-0.02, 0.5, s * 0.25]);
      B.add(w, G.sphere, '#a07040', [-0.12, 0, s * 0.18], [0.24, 0.05, 0.2], [0, s * 0.3, 0]);
      B.add(w, G.sphere, '#7a4a28', [-0.28, -0.01, s * 0.26], [0.1, 0.04, 0.12]);
      B.parts.wings.push(w);
      const lg = B.group(B.root, [0.02, 0.35, s * 0.1]);
      B.add(lg, G.cyl, '#e0a060', [0, -0.15, 0], [0.02, 0.3, 0.02]);
      B.add(lg, G.sphere, '#e0a060', [0.04, -0.3, 0], [0.06, 0.02, 0.05]);
      B.parts.legs.push(lg);
    }
    const t = (B.parts.tail = B.group(b, [-0.3, 0.4, 0]));
    for (let i = -1; i <= 1; i++) B.add(t, G.sphere, '#8a5a30', [-0.12, -0.02, i * 0.06], [0.16, 0.025, 0.05], [0, i * 0.3, -0.25]);
  };

  // Boneco de treino (usado quando falta arte)
  builders.dummy = function (B) {
    B.add(B.body, G.capsule, '#b89a6a', [0, 0.7, 0], [0.28, 0.5, 0.28]);
    B.add(B.body, G.sphere, '#c8aa7a', [0, 1.35, 0], 0.22);
  };

  // Estilo 2D: um quadro (billboard) sempre virado para a câmera com a arte 2D do jogo,
  // redesenhada a cada quadro com a animação (pulinho, passos, chama).
  const SPR_PX = 192, SPR_M = 2.6; // pixels do quadro e tamanho em metros
  function buildSprite(artKey) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = SPR_PX;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.05, toneMapped: false });
    mat.userData.baseEmissive = new THREE.Color(0, 0, 0);
    mat.userData.baseOpacity = 1;
    mat.emissive = new THREE.Color(0, 0, 0); // só para a lógica de brilho não quebrar
    const spr = new THREE.Sprite(mat);
    spr.center.set(0.5, 0.08);
    spr.position.y = 0.3; // a câmera é inclinada: sem isto os pés entram no chão
    spr.scale.set(SPR_M, SPR_M, 1);
    const root = new THREE.Group();
    const body = new THREE.Group();
    body.add(spr);
    root.add(body);
    return { root, parts: { body, legs: [], arms: [], wings: [], tail: null, head: null, extra: [] }, mats: [mat], outlines: [], art: artKey, sprite: { cv, ctx: cv.getContext('2d'), tex, spr } };
  }

  function drawSpriteFrame(m, st) {
    const sp = m.sprite, c = sp.ctx, Art = PR.Art;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, SPR_PX, SPR_PX);
    const ppm = SPR_PX / SPR_M, k = (ppm * 0.95) / 40;
    c.setTransform(k * (st.faceLeft ? -1 : 1), 0, 0, k, SPR_PX / 2, SPR_PX * 0.92);
    const w = st.walk;
    Art.drawSprite(c, m.art, {
      t: st.t,
      bob: st.moving ? Math.abs(Math.sin(w)) * -2.5 : Math.sin(st.t * 2) * 0.8,
      stepA: st.moving ? Math.sin(w) * 2 : 0,
      stepB: st.moving ? -Math.sin(w) * 2 : 0,
      flame: st.flame, evo: !!st.evo,
    });
    if (st.flash > 0) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = `rgba(255,255,255,${Math.min(1, st.flash) * 0.8})`;
      c.fillRect(0, 0, SPR_PX, SPR_PX);
      c.globalCompositeOperation = 'source-over';
    }
    sp.tex.needsUpdate = true;
  }

  M3.build = function (artKey) {
    if (M3.style === '2d') return buildSprite(artKey);
    const B = Builder();
    (builders[artKey] || builders.dummy)(B);
    if (B.parts.head) B.parts.head.scale.multiplyScalar(1.12); // cabeça maior (proporção chibi)
    B.root.traverse((o) => { if (o.isMesh && o.castShadow !== false) o.receiveShadow = false; });
    const outlines = [];
    B.root.traverse((o) => { if (o.userData.outline) outlines.push(o); });
    return { root: B.root, parts: B.parts, mats: B.mats, outlines, art: artKey };
  };

  // Animação procedural: respiração, passos, cauda, asas, gás.
  M3.animate = function (m, st) {
    if (m.sprite) { drawSpriteFrame(m, st); return; }
    const p = m.parts, t = st.t;
    const moving = st.moving;
    const w = st.walk;
    const fly = p.fly || m.art === 'gastly' || m.art === 'geodude' || m.art === 'pidgey' || m.art === 'abra';
    const baseY = p.body.userData.baseY != null ? p.body.userData.baseY : (p.body.userData.baseY = p.body.position.y);
    if (fly) {
      p.body.position.y = baseY + Math.sin(t * 3 + m.phase) * 0.06 + (moving ? 0.03 : 0);
      p.body.rotation.z = moving ? -0.18 : 0;
    } else {
      p.body.position.y = baseY + (moving ? Math.abs(Math.sin(w)) * 0.06 : Math.sin(t * 2.2 + m.phase) * 0.012);
      p.body.rotation.z = moving ? -0.08 : 0;
      p.body.scale.y = 1 + (moving ? 0 : Math.sin(t * 2.2 + m.phase) * 0.012);
    }
    p.legs.forEach((g, i) => { g.rotation.z = moving ? Math.sin(w + (i % 2) * Math.PI + (i > 1 ? Math.PI : 0)) * 0.7 : 0; });
    p.arms.forEach((g, i) => { g.rotation.z = moving ? Math.sin(w + (i % 2 ? 0 : Math.PI)) * 0.6 : Math.sin(t * 2 + i) * 0.05; });
    if (p.tail) p.tail.rotation.y = Math.sin(t * (moving ? 9 : 3) + m.phase) * 0.25;
    if (p.head) p.head.rotation.z = st.attack > 0 ? -0.25 * st.attack : Math.sin(t * 1.5 + m.phase) * 0.03;
    p.wings.forEach((g, i) => {
      const u = g.userData;
      if (u.baseRot) { g.rotation.x = u.baseRot[0] + u.side * Math.sin(t * (moving ? 16 : 7) + m.phase) * u.flap; return; }
      g.rotation.x = (i % 2 ? 1 : -1) * (0.3 + Math.sin(t * (moving ? 22 : 12)) * 0.55);
    });
    if (p.flames) for (const fl of p.flames) { const f = 0.85 + Math.sin(t * 23 + fl.id) * 0.12 + Math.sin(t * 37) * 0.08; fl.scale.set(f * st.flame, f * (0.8 + 0.4 * st.flame) * 1.1, f * st.flame); }
    if (p.spin) for (const sp of p.spin) sp.rotation[sp.userData.axis || 'y'] = t * (sp.userData.speed || 2);
    if (p.float) for (const fo of p.float) fo.position.y = fo.userData.baseY + Math.sin(t * 2.5 + fo.id) * 0.04;
    if (p.gas) p.gas.forEach((g, i) => { const k = 1 + Math.sin(t * (3 + i) + i) * 0.08; g.scale.setScalar((0.55 + i * 0.12) * k); g.rotation.y = t * (0.5 + i * 0.3); });
    if (p.flame) { const f = 0.85 + Math.sin(t * 23) * 0.12 + Math.sin(t * 37) * 0.08; p.flame.scale.set(f * st.flame, f * (0.8 + 0.4 * st.flame) * 1.1, f * st.flame); }
  };
})(window.PR);
