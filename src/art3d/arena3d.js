// Arena em 3D: chão de pedra pintado (textura gerada na hora), muro, pilares,
// plataforma central, monumentos com estandartes, palmeiras, vasos e braseiros.
// Tudo procedural, sem arquivos de arte externos.
(function (PR) {
  if (!window.THREE) return;
  const THREE = window.THREE;
  const C = PR.Config;
  const TAU = Math.PI * 2;
  const A3 = (PR.Arena3D = {});
  const G = () => PR.Models3D.G;

  function seeded(seed) {
    let s = seed;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  // ------------------------------------------------------------------ textura do chão
  const OUT = 12; // metros de chão desenhados além da borda da arena
  function floorCanvas(size) {
    const R = C.ARENA_R, half = R + OUT;
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const ctx = cv.getContext('2d');
    const ppm = size / (half * 2);
    ctx.translate(size / 2, size / 2);
    ctx.scale(ppm, ppm);
    const rnd = seeded(11);

    // fora da arena: terra, pedras soltas e grama
    ctx.fillStyle = '#5e5236'; ctx.fillRect(-half, -half, half * 2, half * 2);
    for (let i = 0; i < 2600; i++) {
      const x = (rnd() - 0.5) * half * 2, y = (rnd() - 0.5) * half * 2;
      if (Math.hypot(x, y) < R + 0.5) continue;
      ctx.fillStyle = ['rgba(98,130,58,0.55)', 'rgba(70,96,40,0.55)', 'rgba(140,116,74,0.4)', 'rgba(60,50,34,0.35)'][Math.floor(rnd() * 4)];
      ctx.beginPath(); ctx.ellipse(x, y, 0.2 + rnd() * 0.9, 0.12 + rnd() * 0.4, rnd() * 3, 0, TAU); ctx.fill();
    }
    // lajotas do pátio externo (anel de pedra escura)
    tiles(ctx, rnd, R + 0.6, R + 6, 2.2, [[120, 104, 80], [104, 90, 70], [132, 116, 90], [92, 80, 62]], 0.07);

    // chão da arena: lajotas em anéis, tons quentes como pedra de templo
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R + 0.6, 0, TAU); ctx.clip();
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(-R - 1, -R - 1, R * 2 + 2, R * 2 + 2);
    tiles(ctx, rnd, 3.6, R + 0.6, 1.7, [[164, 116, 74], [148, 104, 66], [178, 130, 86], [134, 94, 60], [188, 142, 96]], 0.06);
    // desgaste, manchas e musgo
    for (let i = 0; i < 260; i++) {
      const a = rnd() * TAU, r = 3.5 + rnd() * (R - 3.5);
      ctx.fillStyle = rnd() < 0.55 ? 'rgba(70,50,30,0.16)' : rnd() < 0.5 ? 'rgba(90,120,50,0.28)' : 'rgba(230,200,150,0.14)';
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 0.3 + rnd() * 1.1, 0.2 + rnd() * 0.5, rnd() * 3, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(50,34,20,0.5)'; ctx.lineWidth = 0.035;
    for (let i = 0; i < 50; i++) {
      let x = (rnd() - 0.5) * R * 1.8, y = (rnd() - 0.5) * R * 1.8;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 1.3; y += (rnd() - 0.5) * 1.3; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    ctx.restore();

    // anel decorativo de runas em volta do centro
    ctx.fillStyle = '#8a6c4c';
    ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, TAU); ctx.arc(0, 0, 2.6, 0, TAU, true); ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(40,26,14,0.7)'; ctx.lineWidth = 0.06;
    for (const r of [2.6, 3.6]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(60,40,22,0.8)'; ctx.lineWidth = 0.08;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU, r = 3.1;
      ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a);
      ctx.beginPath();
      if (i % 2) { ctx.moveTo(0, -0.2); ctx.lineTo(0.14, 0); ctx.lineTo(0, 0.2); ctx.lineTo(-0.14, 0); ctx.closePath(); }
      else { ctx.moveTo(-0.16, -0.16); ctx.lineTo(0.16, 0.16); ctx.moveTo(0.16, -0.16); ctx.lineTo(-0.16, 0.16); }
      ctx.stroke(); ctx.restore();
    }

    // emblemas das bases dos times
    for (const [x, c] of [[C.SPAWNS[0].x, '79,163,255'], [C.SPAWNS[1].x, '255,90,90']]) {
      ctx.fillStyle = `rgba(${c},0.14)`;
      ctx.beginPath(); ctx.arc(x, 0, 2.3, 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(${c},0.7)`; ctx.lineWidth = 0.12;
      ctx.beginPath(); ctx.arc(x, 0, 2.3, 0, TAU); ctx.stroke();
      ctx.lineWidth = 0.06;
      ctx.beginPath(); ctx.arc(x, 0, 1.7, 0, TAU); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 1.7, Math.sin(a) * 1.7); ctx.lineTo(x + Math.cos(a) * 2.3, Math.sin(a) * 2.3); ctx.stroke();
      }
    }
    for (const c of C.CAPSULES) {
      ctx.fillStyle = 'rgba(60,140,80,0.25)';
      ctx.beginPath(); ctx.arc(c.x, c.y, 0.95, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(40,110,60,0.7)'; ctx.lineWidth = 0.07;
      ctx.beginPath(); ctx.arc(c.x, c.y, 0.95, 0, TAU); ctx.stroke();
    }
    return cv;
  }

  function tiles(ctx, rnd, rIn, rOut, ringW, palette, gap) {
    for (let r0 = rIn; r0 < rOut; r0 += ringW) {
      const r1 = Math.min(rOut, r0 + ringW);
      const n = Math.max(6, Math.round(((r0 + r1) / 2) * TAU / (ringW * 1.15)));
      const off = rnd() * TAU;
      for (let i = 0; i < n; i++) {
        const a0 = off + (i / n) * TAU, a1 = off + ((i + 1) / n) * TAU;
        const base = palette[Math.floor(rnd() * palette.length)];
        const j = (rnd() - 0.5) * 14;
        const gr = ctx.createRadialGradient(0, 0, r0, 0, 0, r1);
        gr.addColorStop(0, `rgb(${base[0] + j - 8},${base[1] + j - 8},${base[2] + j - 8})`);
        gr.addColorStop(1, `rgb(${base[0] + j + 8},${base[1] + j + 8},${base[2] + j + 6})`);
        ctx.fillStyle = gr;
        const ga = gap / ((r0 + r1) / 2);
        ctx.beginPath(); ctx.arc(0, 0, r1 - gap, a0 + ga, a1 - ga); ctx.arc(0, 0, r0 + gap, a1 - ga, a0 + ga, true); ctx.closePath(); ctx.fill();
      }
    }
  }

  // textura de brilho (círculo suave) para chamas e luzes
  let glowTex = null;
  A3.glowTexture = function () {
    if (glowTex) return glowTex;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    glowTex = new THREE.CanvasTexture(cv);
    glowTex.colorSpace = THREE.SRGBColorSpace;
    return glowTex;
  };
  A3.glowSprite = function (color, scale, intensity) {
    const m = new THREE.SpriteMaterial({ map: A3.glowTexture(), color: new THREE.Color(color).multiplyScalar(intensity || 1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const s = new THREE.Sprite(m);
    s.scale.setScalar(scale);
    return s;
  };

  // No celular usa material Lambert (bem mais leve); no PC, o padrão com rugosidade.
  function std(color, o) {
    if (A3.cheap) {
      const opts = Object.assign({ color }, o || {});
      delete opts.roughness; delete opts.metalness;
      return new THREE.MeshLambertMaterial(opts);
    }
    return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.85, metalness: 0 }, o || {}));
  }
  function mesh(geo, mat, x, y, z, parent) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    if (parent) parent.add(m);
    return m;
  }

  // ------------------------------------------------------------------ peças
  function flameGroup(parent, x, y, z, s, flames) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const outer = mesh(G().cone, std('#ff6a1a', { emissive: '#ff4a00', emissiveIntensity: 2.6, roughness: 1 }), 0, 0.25 * s, 0, g);
    outer.scale.set(0.22 * s, 0.6 * s, 0.22 * s); outer.castShadow = false;
    const inner = mesh(G().cone, std('#ffe08a', { emissive: '#ffcc33', emissiveIntensity: 3, roughness: 1 }), 0, 0.18 * s, 0, g);
    inner.scale.set(0.12 * s, 0.38 * s, 0.12 * s); inner.castShadow = false;
    const glow = A3.glowSprite('#ff8a2a', 2.6 * s, 1.4);
    glow.position.y = 0.3 * s;
    g.add(glow);
    parent.add(g);
    flames.push({ g, outer, inner, glow, s, ph: Math.random() * 10 });
    return g;
  }

  function brazier(parent, x, z, h, flames) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const stone = std('#8a7a62');
    mesh(new THREE.CylinderGeometry(0.28, 0.38, h, 8), stone, 0, h / 2, 0, g);
    const bowl = mesh(new THREE.CylinderGeometry(0.5, 0.28, 0.32, 10), std('#4a3a2a', { roughness: 0.6, metalness: 0.3 }), 0, h + 0.14, 0, g);
    bowl.castShadow = false;
    flameGroup(g, 0, h + 0.25, 0, 1.2, flames);
    parent.add(g);
    return g;
  }

  // presa curva (marfim) para os monumentos
  function tusk(parent, x, z, ang, s) {
    const pts = [];
    for (let i = 0; i <= 6; i++) { const k = i / 6; pts.push(new THREE.Vector3(Math.sin(k * 1.3) * 0.9 * s * 0.6, k * 2.6 * s, 0)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 14, 0.28 * s, 9, false);
    const pos = geo.attributes.position;
    for (let i = 0; i <= 14; i++) {
      const k = i / 14, c = curve.getPoint(k), sc = 1 - k * 0.85;
      for (let j = 0; j < 10; j++) {
        const idx = i * 10 + j; if (idx >= pos.count) continue;
        pos.setXYZ(idx, c.x + (pos.getX(idx) - c.x) * sc, c.y + (pos.getY(idx) - c.y) * sc, c.z + (pos.getZ(idx) - c.z) * sc);
      }
    }
    geo.computeVertexNormals();
    const m = mesh(geo, std('#e8dcc0', { roughness: 0.55 }), x, 0, z, parent);
    m.rotation.y = ang;
    return m;
  }

  // estandarte de pano (vermelho), balança com o vento
  const banners = [];
  function banner(parent, x, y, z, ang, color, w, h) {
    const geo = new THREE.PlaneGeometry(w, h, 4, 8);
    geo.translate(0, -h / 2, 0);
    const pos = geo.attributes.position;
    // ponta em "V" embaixo
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i);
      if (py < -h + 0.01) pos.setY(i, py + (1 - Math.abs(px) / (w / 2)) * h * 0.18);
    }
    const m = mesh(geo, std(color, { side: THREE.DoubleSide, roughness: 0.9 }), x, y, z, parent);
    m.rotation.y = ang;
    m.userData.base = Float32Array.from(pos.array);
    banners.push(m);
    const bar = mesh(G().cyl, std('#5a4028', { roughness: 0.6 }), 0, 0.02, 0, m);
    bar.scale.set(0.05, w * 1.15, 0.05); bar.rotation.z = Math.PI / 2;
    return m;
  }

  function monument(parent, a, flames, lights) {
    const R = C.ARENA_R + 2.6;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R);
    g.rotation.y = -a + Math.PI / 2;
    const stone = std('#8e7c62'), dark = std('#5e4e3c');
    // base em degraus
    mesh(new THREE.BoxGeometry(4.4, 0.8, 2.0), dark, 0, 0.4, 0, g);
    mesh(new THREE.BoxGeometry(3.8, 1.0, 1.6), stone, 0, 1.3, 0, g);
    const cap = mesh(new THREE.BoxGeometry(4.0, 0.25, 1.8), std('#b29c78'), 0, 1.9, 0, g);
    cap.castShadow = false;
    // presas dos dois lados
    tusk(g, -1.7, 0, Math.PI, 0.9);
    tusk(g, 1.7, 0, 0, 0.9);
    // aros de metal nas presas
    for (const sx of [-1.7, 1.7]) {
      const ring = mesh(new THREE.TorusGeometry(0.3, 0.07, 6, 14), std('#3a3a3a', { metalness: 0.6, roughness: 0.4 }), sx, 0.5, 0, g);
      ring.rotation.x = Math.PI / 2;
    }
    banner(g, 0, 1.85, 0.82, 0, '#b8282a', 2.4, 2.4);
    // braseiro no topo
    const bowl = mesh(new THREE.CylinderGeometry(0.42, 0.24, 0.3, 10), std('#3a2e24', { metalness: 0.4, roughness: 0.5 }), 0, 2.17, 0, g);
    bowl.castShadow = false;
    const fl = flameGroup(g, 0, 2.3, 0, 1.1, flames);
    if (lights) {
      const L = new THREE.PointLight('#ff9a4a', 9, 11, 1.6);
      L.position.set(0, 0.6, 0.4);
      fl.add(L);
      lights.push(L);
    }
    parent.add(g);
  }

  function palm(parent, x, z, s, rnd) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const lean = rnd() * TAU;
    const pts = [];
    const H = 4.2 * s;
    for (let i = 0; i <= 6; i++) { const k = i / 6; pts.push(new THREE.Vector3(Math.cos(lean) * k * k * 1.4 * s, k * H, Math.sin(lean) * k * k * 1.4 * s)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const trunk = mesh(new THREE.TubeGeometry(curve, 12, 0.2 * s, 7, false), std('#7a5a38', { roughness: 0.95 }), 0, 0, 0, g);
    trunk.receiveShadow = false;
    // anéis do tronco
    for (let i = 1; i < 6; i++) {
      const p = curve.getPoint(i / 6);
      const r = mesh(G().cyl, std('#5e4428'), p.x, p.y, p.z, g);
      r.scale.set(0.24 * s, 0.1, 0.24 * s);
    }
    const top = curve.getPoint(1);
    const leafMat = std('#4f8f3a', { side: THREE.DoubleSide, roughness: 0.8 });
    const leafMat2 = std('#3e7a30', { side: THREE.DoubleSide, roughness: 0.8 });
    for (let k = 0; k < 8; k++) {
      const L = 2.4 * s, geo = new THREE.PlaneGeometry(L, 0.55 * s, 8, 1);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i) + L / 2, py = pos.getY(i);
        const k2 = px / L;
        // folha que se curva para baixo e afina na ponta
        pos.setXYZ(i, px, -k2 * k2 * 1.3 * s, py * (1 - k2 * 0.85));
      }
      geo.computeVertexNormals();
      const leaf = mesh(geo, k % 2 ? leafMat : leafMat2, top.x, top.y, top.z, g);
      leaf.rotation.set(0, (k / 8) * TAU + rnd() * 0.3, 0.25 + rnd() * 0.2);
      leaf.receiveShadow = false;
    }
    mesh(G().lowSphere, std('#5a3a1a'), top.x, top.y - 0.1, top.z, g).scale.setScalar(0.25 * s);
    parent.add(g);
  }

  function pot(parent, x, z, s, color) {
    const pts = [[0, 0], [0.22, 0], [0.32, 0.1], [0.36, 0.3], [0.3, 0.5], [0.16, 0.6], [0.14, 0.68], [0.2, 0.72]].map((p) => new THREE.Vector2(p[0] * s, p[1] * s));
    const m = mesh(new THREE.LatheGeometry(pts, 10), std(color, { roughness: 0.75 }), x, 0, z, parent);
    m.rotation.z = (Math.random() - 0.5) * 0.15;
    return m;
  }

  function bush(parent, x, z, s, rnd) {
    const mat = std(rnd() < 0.5 ? '#3f6a2c' : '#4f7a34', { roughness: 0.9, flatShading: true });
    for (let i = 0; i < 3; i++) {
      const m = mesh(G().rock, mat, x + (rnd() - 0.5) * s, s * (0.4 + rnd() * 0.3), z + (rnd() - 0.5) * s, parent);
      m.scale.setScalar(s * (0.5 + rnd() * 0.4));
    }
  }

  // ------------------------------------------------------------------ cena
  A3.build = function (scene, opts) {
    const R = C.ARENA_R;
    const rnd = seeded(23);
    const root = new THREE.Group();
    scene.add(root);
    const flames = [];
    const lights = [];

    // chão
    const half = R + OUT;
    const tex = new THREE.CanvasTexture(floorCanvas(opts.floorRes));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = opts.anisotropy || 1;
    const floorMat = std('#ffffff', { map: tex, bumpMap: tex, bumpScale: 2.2, roughness: 0.92 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, half * 2), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);
    // chão distante (para não ver a borda)
    const far = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std('#55492f', { roughness: 1 }));
    far.rotation.x = -Math.PI / 2; far.position.y = -0.02;
    root.add(far);

    // muro baixo em volta (blocos de pedra com alturas variadas)
    const N = 64;
    const blockGeo = new THREE.BoxGeometry(1, 1, 1);
    const wall = new THREE.InstancedMesh(blockGeo, std('#9a8466', { roughness: 0.9 }), N);
    const capW = new THREE.InstancedMesh(blockGeo, std('#bfa883', { roughness: 0.85 }), N);
    const dm = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU, rr = R + 0.55;
      const back = Math.max(0, -Math.sin(a));
      const h = 0.7 + back * 0.6 + rnd() * 0.15;
      dm.position.set(Math.cos(a) * rr, h / 2, Math.sin(a) * rr);
      dm.rotation.set(0, -a, 0);
      dm.scale.set(0.9, h, (TAU * rr) / N + 0.05);
      dm.updateMatrix();
      wall.setMatrixAt(i, dm.matrix);
      col.setHSL(0.08, 0.22, 0.42 + rnd() * 0.08); wall.setColorAt(i, col);
      dm.position.y = h + 0.08; dm.scale.set(1.1, 0.16, (TAU * rr) / N + 0.08); dm.updateMatrix();
      capW.setMatrixAt(i, dm.matrix);
    }
    wall.castShadow = wall.receiveShadow = true;
    capW.castShadow = capW.receiveShadow = true;
    root.add(wall, capW);

    // degrau interno (borda de pedra mais clara no limite da arena)
    const rim = new THREE.Mesh(new THREE.RingGeometry(R - 0.05, R + 0.15, 96), std('#c2a882'));
    rim.rotation.x = -Math.PI / 2; rim.position.y = 0.012; rim.receiveShadow = true;
    root.add(rim);

    // plataforma central (onde nasce o orb)
    const plat = new THREE.Group();
    const runeCv = document.createElement('canvas');
    runeCv.width = runeCv.height = 256;
    const rc = runeCv.getContext('2d');
    rc.translate(128, 128);
    rc.fillStyle = '#1a1030'; rc.fillRect(-128, -128, 256, 256);
    for (const [r, w, c] of [[120, 8, '#b48cff'], [92, 5, '#8a5ae0'], [60, 6, '#c9a7ff'], [26, 10, '#e8d8ff']]) { rc.strokeStyle = c; rc.lineWidth = w; rc.beginPath(); rc.arc(0, 0, r, 0, TAU); rc.stroke(); }
    rc.strokeStyle = '#9a6ff0'; rc.lineWidth = 4;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; rc.beginPath(); rc.moveTo(Math.cos(a) * 64, Math.sin(a) * 64); rc.lineTo(Math.cos(a) * 90, Math.sin(a) * 90); rc.stroke(); }
    const runeTex = new THREE.CanvasTexture(runeCv);
    runeTex.colorSpace = THREE.SRGBColorSpace;
    mesh(new THREE.CylinderGeometry(2.55, 2.7, 0.14, 40), std('#6e5c48'), 0, 0.07, 0, plat).castShadow = false;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.0, 40), std('#2a1a40', { emissive: '#ffffff', emissiveMap: runeTex, emissiveIntensity: 1.1, map: runeTex, roughness: 0.35 }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.145; disc.receiveShadow = true;
    plat.add(disc);
    const bollards = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4;
      const bx = Math.cos(a) * 2.35, bz = Math.sin(a) * 2.35;
      mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.35, 10), std('#d8ccb0', { roughness: 0.6 }), bx, 0.2, bz, plat);
      const cap = mesh(G().sphere, std('#b48cff', { emissive: '#9a6ff0', emissiveIntensity: 1.8 }), bx, 0.4, bz, plat);
      cap.scale.set(0.16, 0.08, 0.16); cap.castShadow = false;
      bollards.push(cap);
    }
    root.add(plat);

    // pilares de cobertura (mesmo lugar e raio da física)
    const pillarStone = std('#b8a688', { roughness: 0.8 });
    const pillarDark = std('#7e6c54', { roughness: 0.85 });
    const runeMat = std('#b48cff', { emissive: '#9a6ff0', emissiveIntensity: 2.2, roughness: 0.4 });
    const pillarRunes = [];
    for (const p of C.PILLARS) {
      const g = new THREE.Group();
      g.position.set(p.x, 0, p.y);
      g.rotation.y = rnd() * TAU;
      const r = p.r;
      mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.25, 0.35, 10), pillarDark, 0, 0.175, 0, g);
      mesh(new THREE.CylinderGeometry(r * 0.9, r * 1.0, 1.6, 12), pillarStone, 0, 1.15, 0, g);
      mesh(new THREE.CylinderGeometry(r * 1.12, r * 0.95, 0.3, 12), pillarDark, 0, 2.1, 0, g);
      // anel de pedra clara no topo
      const top = mesh(new THREE.CylinderGeometry(r * 0.75, r * 1.05, 0.18, 12), std('#cdbb98', { roughness: 0.7 }), 0, 2.34, 0, g);
      top.castShadow = false;
      for (let i = 0; i < 3; i++) {
        const rn = mesh(new THREE.BoxGeometry(0.06, 0.5, 0.26), runeMat, 0, 0, 0, g);
        const a = i * 2.1;
        rn.position.set(Math.cos(a) * r * 0.93, 1.2, Math.sin(a) * r * 0.93);
        rn.rotation.y = -a;
        rn.castShadow = false;
        pillarRunes.push(rn);
      }
      root.add(g);
    }

    // monumentos com presas, estandartes vermelhos e braseiros (com luz)
    const monAngles = [Math.PI * 1.25, Math.PI * 1.75, Math.PI * 0.75, Math.PI * 0.25, Math.PI * 1.5];
    monAngles.forEach((a, i) => monument(root, a, flames, i < opts.maxLights ? lights : null));

    // braseiros menores no topo do muro
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + TAU / 16;
      if (monAngles.some((m) => Math.abs(((a - m + TAU * 1.5) % TAU) - Math.PI) < 0.25)) continue;
      brazier(root, Math.cos(a) * (R + 1.6), Math.sin(a) * (R + 1.6), 1.0, flames);
    }

    // palmeiras, arbustos e vasos do lado de fora
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + rnd() * 0.2, r = R + 4.5 + rnd() * 6;
      if (monAngles.some((m) => Math.abs(((a - m + TAU * 1.5) % TAU) - Math.PI) < 0.22) && r < R + 6) continue;
      if (rnd() < 0.55) palm(root, Math.cos(a) * r, Math.sin(a) * r, 0.85 + rnd() * 0.45, rnd);
      else bush(root, Math.cos(a) * r, Math.sin(a) * r, 0.9 + rnd() * 0.8, rnd);
    }
    for (let i = 0; i < 26; i++) {
      const a = rnd() * TAU, r = R + 1.5 + rnd() * 2.2;
      pot(root, Math.cos(a) * r, Math.sin(a) * r, 0.7 + rnd() * 0.8, ['#a8643a', '#8a6a48', '#b88a5a', '#6e5a44'][Math.floor(rnd() * 4)]);
    }
    // tufos de grama dentro da arena, perto da borda (só visual)
    const tuftGeo = new THREE.ConeGeometry(0.06, 0.35, 4);
    const tufts = new THREE.InstancedMesh(tuftGeo, std('#5f8f3a', { roughness: 1 }), 260);
    for (let i = 0; i < 260; i++) {
      const a = rnd() * TAU, r = i < 160 ? R - rnd() * 1.2 : R + 1.2 + rnd() * 8;
      dm.position.set(Math.cos(a) * r, 0.15, Math.sin(a) * r);
      dm.rotation.set((rnd() - 0.5) * 0.6, rnd() * 3, (rnd() - 0.5) * 0.6);
      dm.scale.setScalar(0.6 + rnd() * 0.9);
      dm.updateMatrix(); tufts.setMatrixAt(i, dm.matrix);
    }
    root.add(tufts);

    return {
      root, flames, lights, bollards, pillarRunes, disc,
      update(t) {
        for (const f of flames) {
          const k = 1 + Math.sin(t * 17 + f.ph) * 0.12 + Math.sin(t * 29 + f.ph * 2) * 0.08;
          f.outer.scale.set(0.22 * f.s * (2 - k), 0.6 * f.s * k, 0.22 * f.s * (2 - k));
          f.inner.scale.set(0.12 * f.s, 0.38 * f.s * k, 0.12 * f.s);
          f.glow.scale.setScalar(2.6 * f.s * (0.9 + k * 0.1));
        }
        for (const L of lights) L.intensity = 9 * (0.9 + Math.sin(t * 13 + L.id) * 0.06 + Math.sin(t * 31) * 0.04);
        for (const b of banners) {
          const pos = b.geometry.attributes.position, base = b.userData.base;
          for (let i = 0; i < pos.count; i++) {
            const y = base[i * 3 + 1], x = base[i * 3];
            pos.setZ(i, Math.sin(t * 2.2 + x * 1.5 + y * 1.2) * 0.08 * -y);
          }
          pos.needsUpdate = true;
        }
        disc.material.emissiveIntensity = 1.0 + Math.sin(t * 2) * 0.25;
      },
    };
  };
})(window.PR);
