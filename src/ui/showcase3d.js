// Vitrine 3D da tela de escolha: os dois Pokémon escolhidos em pedestais com luz da cor do tipo,
// faíscas subindo e entrada com brilho. Também gera os retratos (miniaturas) dos modelos 3D,
// usados nos cartões do menu e no placar da partida.
(function (PR) {
  const S = (PR.Showcase = {});
  const THREE = window.THREE;
  const PI = Math.PI;
  let R = null, scene, camera, clock0 = performance.now(), running = false, raf = 0, glowTex = null;
  const sides = [null, null];

  function canWebGL() {
    if (!THREE || !PR.Models3D || PR.Models3D.style === '2d') return false;
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
  }
  S.ok = canWebGL();

  function makeGlowTex() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  function lights(sc) {
    sc.add(new THREE.HemisphereLight('#cfe6ff', '#5a4a3a', 1.3));
    const d = new THREE.DirectionalLight('#fff2d8', 2.4); d.position.set(-3, 6, 7); sc.add(d);
    const rim = new THREE.DirectionalLight('#9ab8ff', 1.4); rim.position.set(4, 3, -6); sc.add(rim);
  }
  // tamanho e centro do modelo (para caber no quadro)
  function fit(m) {
    m.root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    m.root.traverse((o) => { if (o.isMesh && !o.userData.outline && o.visible) box.expandByObject(o); });
    const size = new THREE.Vector3(), c = new THREE.Vector3();
    box.getSize(size); box.getCenter(c);
    return { size, c, min: box.min };
  }
  const ST = (t) => ({ t, moving: false, walk: 0, flame: 1, attack: 0 });

  // ------------------------------------------------------------------ retratos
  let TR = null, tScene, tCam;
  const thumbs = new Map();
  function thumbRenderer() {
    if (TR) return TR;
    const cv = document.createElement('canvas');
    TR = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
    TR.setPixelRatio(1);
    TR.setSize(160, 160, false);
    TR.toneMapping = THREE.ACESFilmicToneMapping;
    TR.outputColorSpace = THREE.SRGBColorSpace;
    tScene = new THREE.Scene();
    lights(tScene);
    tCam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
    return TR;
  }
  // devolve um canvas 160x160 com o retrato (busto) do modelo; null se não houver 3D
  S.thumb = function (art) {
    if (!S.ok) return null;
    if (thumbs.has(art)) return thumbs.get(art);
    try {
      thumbRenderer();
      const m = PR.Models3D.build(art);
      m.phase = 0;
      m.root.rotation.y = -PI / 2 + 0.55;
      PR.Models3D.animate(m, ST(0.4));
      tScene.add(m.root);
      const f = fit(m);
      const h = Math.max(f.size.y, f.size.x * 0.8, 0.5);
      // enquadra a parte de cima (rosto) um pouco maior
      const cy = f.c.y + f.size.y * 0.1;
      const dist = h * 2.15 + 0.4;
      tCam.position.set(f.c.x + dist * 0.12, cy + h * 0.15, f.c.z + dist);
      tCam.lookAt(f.c.x, cy, f.c.z);
      TR.render(tScene, tCam);
      tScene.remove(m.root);
      const out = document.createElement('canvas'); out.width = out.height = 160;
      out.getContext('2d').drawImage(TR.domElement, 0, 0);
      thumbs.set(art, out);
      return out;
    } catch (e) { console.warn('retrato', art, e); thumbs.set(art, null); return null; }
  };
  // gera vários retratos aos poucos (não trava o menu); cb(art, canvas) a cada um
  S.queue = function (arts, cb) {
    const list = arts.filter((a) => !thumbs.has(a));
    arts.filter((a) => thumbs.has(a)).forEach((a) => cb(a, thumbs.get(a)));
    let i = 0;
    const step = () => {
      const t0 = performance.now();
      while (i < list.length && performance.now() - t0 < 12) { const a = list[i++]; cb(a, S.thumb(a)); }
      if (i < list.length) setTimeout(step, 0);
    };
    if (list.length) setTimeout(step, 30);
  };

  // ------------------------------------------------------------------ vitrine
  function pedestal(color) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 0.35, 48), new THREE.MeshStandardMaterial({ color: '#1b2236', roughness: 0.5, metalness: 0.4 }));
    base.position.y = -0.175;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.04, 48), new THREE.MeshStandardMaterial({ color: '#2a3350', roughness: 0.3, metalness: 0.6 }));
    top.position.y = 0.01;
    const addM = (op) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.035, 8, 64), addM(1));
    ring.rotation.x = PI / 2; ring.position.y = 0.02;
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), addM(0.55));
    ring2.rotation.x = -PI / 2; ring2.position.y = 0.04;
    const glow = new THREE.Mesh(new THREE.CircleGeometry(2.4, 48), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.rotation.x = -PI / 2; glow.position.y = 0.05;
    // feixe de luz vertical
    const beamGeo = new THREE.CylinderGeometry(1.15, 1.3, 5, 40, 1, true);
    const beamMat = new THREE.ShaderMaterial({
      uniforms: { c: { value: new THREE.Color(color) }, t: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 c; uniform float t; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 2.2) * (0.55 + 0.25 * sin(vUv.x * 40.0 + t * 2.0)); gl_FragColor = vec4(c * 1.3, a * 0.35); }',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 2.5;
    // faíscas subindo
    const N = 40, pos = new Float32Array(N * 3), seed = [];
    for (let i = 0; i < N; i++) seed.push([Math.random() * PI * 2, 0.4 + Math.random() * 1.0, Math.random(), 0.4 + Math.random() * 0.8]);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: glowTex, color, size: 0.16, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    // brilho da entrada
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    flash.position.y = 1; flash.scale.setScalar(5);
    const wave = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), addM(0));
    wave.rotation.x = -PI / 2; wave.position.y = 0.06;
    g.add(base, top, glow, ring, ring2, beam, pts, flash, wave);
    g.userData = { ring, ring2, glow, beam, pts, seed, flash, wave, mats: [ring.material, ring2.material, glow.material, pts.material, wave.material] };
    return g;
  }
  function setColor(p, color) {
    const u = p.userData;
    u.mats.forEach((m) => m.color.set(color));
    u.beam.material.uniforms.c.value.set(color);
  }

  S.init = function (canvas) {
    if (!S.ok || R) return !!R;
    try {
      R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) { S.ok = false; return false; }
    const touch = PR.Touch && PR.Touch.enabled;
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 2));
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.outputColorSpace = THREE.SRGBColorSpace;
    glowTex = makeGlowTex();
    scene = new THREE.Scene();
    lights(scene);
    camera = new THREE.PerspectiveCamera(30, 2, 0.1, 100);
    for (let i = 0; i < 2; i++) {
      const p = pedestal(i ? '#ff5a5a' : '#4fa3ff');
      scene.add(p);
      sides[i] = { ped: p, model: null, art: null, t0: 0, def: null };
    }
    S.layout();
    window.addEventListener('resize', () => S.layout());
    return true;
  };
  S.layout = function () {
    if (!R) return;
    const cv = R.domElement, w = cv.clientWidth || 1, h = cv.clientHeight || 1;
    R.setSize(w, h, false);
    camera.aspect = w / h;
    // altura visível fixa (~4 m: pedestal + Pokémon); pedestais a ~38% da metade da largura
    const tanH = Math.tan((camera.fov * PI) / 360);
    const dist = 4.1 / 2 / tanH;
    const halfW = tanH * dist * camera.aspect;
    const spread = Math.max(1.7, halfW * 0.4);
    sides[0].ped.position.set(-spread, 0, 0);
    sides[1].ped.position.set(spread, 0, 0);
    camera.position.set(0, 2.6, dist);
    camera.lookAt(0, 1.45, 0);
    camera.updateProjectionMatrix();
  };

  // mostra o Pokémon (forma def) no pedestal i
  S.set = function (i, def, color) {
    if (!R) return;
    const sd = sides[i];
    if (color) setColor(sd.ped, color);
    if (sd.def === def) return;
    sd.def = def;
    if (sd.model) { sd.ped.remove(sd.model.root); sd.model = null; }
    const m = PR.Models3D.build(def.art);
    m.phase = i * 1.7;
    PR.Models3D.animate(m, ST(0));
    const f = fit(m);
    // altura padrão ~2,1; formas maiores um pouco mais altas
    const target = 1.7 + Math.min(1, ((def.scale || 1) - 1) * 0.9) * 0.9;
    const k = target / Math.max(0.4, f.size.y, f.size.x * 0.75);
    m.fit = k;
    m.root.scale.setScalar(k);
    m.root.position.set(-f.c.x * k, -f.min.y * k + 0.03, -f.c.z * k);
    sd.ped.add(m.root);
    sd.model = m;
    sd.t0 = performance.now();
  };

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!running || document.hidden) return;
    const t = (performance.now() - clock0) / 1000;
    sides.forEach((sd, i) => {
      const u = sd.ped.userData;
      u.ring2.rotation.z = t * (i ? -0.6 : 0.6);
      u.beam.material.uniforms.t.value = t;
      u.glow.material.opacity = 0.6 + Math.sin(t * 2 + i) * 0.15;
      const pos = u.pts.geometry.attributes.position.array;
      u.seed.forEach((s, j) => {
        const k = (s[2] + t * 0.25 * s[3]) % 1;
        pos[j * 3] = Math.cos(s[0] + t * 0.3) * s[1];
        pos[j * 3 + 1] = k * 4;
        pos[j * 3 + 2] = Math.sin(s[0] + t * 0.3) * s[1];
      });
      u.pts.geometry.attributes.position.needsUpdate = true;
      u.pts.material.opacity = 0.9;
      const m = sd.model;
      if (!m) return;
      const e = (performance.now() - sd.t0) / 1000;
      // entrada: cresce com "pulinho", brilho e onda no chão
      const k = Math.min(1, e / 0.45);
      const back = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
      m.root.scale.setScalar(m.fit * Math.max(0.01, back));
      u.flash.material.opacity = Math.max(0, 1 - e / 0.5) * 0.9;
      u.wave.material.opacity = Math.max(0, 1 - e / 0.7);
      u.wave.scale.setScalar(1 + e * 3);
      m.root.rotation.y = (i ? -PI / 2 - 0.5 : -PI / 2 + 0.5) + Math.sin(t * 0.6 + i) * 0.25;
      PR.Models3D.animate(m, ST(t));
    });
    R.render(scene, camera);
  }
  S.start = function () {
    if (!R) return;
    running = true;
    S.layout();
    if (!raf) raf = requestAnimationFrame(frame);
  };
  S.stop = function () {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
})(window.PR);
