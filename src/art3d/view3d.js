// Renderizador 3D (WebGL, Three.js). Lê o estado do jogo e desenha a cena; a lógica
// do jogo não muda. O canvas 2D continua por cima, transparente, só para o HUD.
// Efeitos no chão (áreas, avisos, mira) usam o desenho 2D que já existia, pintado
// numa textura que fica deitada sobre o chão, alinhada à câmera em perspectiva.
// Desligar: index.html?gfx=2d
(function (PR) {
  const V = (PR.View3D = { active: false });
  if (!window.THREE) return;
  const THREE = window.THREE;
  const C = PR.Config;
  const U = PR.U;
  const Art = PR.Art;

  const PITCH = (60 * Math.PI) / 180; // inclinação da câmera (90 = vista de cima)
  const FOV = 30;
  const MODEL_SCALE = 1.05; // modelos um pouco maiores que a física, como nos jogos do gênero

  let lastVfx = 0;
  let renderer, scene, camera, composer, bloom, sun, hemi, arena, glCanvas;
  let fx, particles, projPool, dynLights, orbObj, capsuleObjs, ringWall, models;
  let Q, width = 1, height = 1, pixelRatio = 1;
  let lastGame = null;
  let dprScale = 1, frameN = 0, slowT = 0, lastNow = 0;
  const tmpV = new THREE.Vector3();
  const WHITE = new THREE.Color('#ffffff');
  const ray = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  V.supported = function () {
    try {
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch (_) { return false; }
  };

  V.init = function (canvas, touch) {
    glCanvas = canvas;
    const lowEnd = touch || (navigator.hardwareConcurrency || 8) <= 4;
    // Celular: resolução 1x, sem bloom, sem luzes pontuais, materiais simples e
    // sombra atualizada um quadro sim, um não. A resolução ainda cai sozinha se o
    // aparelho não aguentar 60 quadros por segundo.
    Q = {
      maxDpr: touch ? 1 : 2,
      shadow: touch ? 1024 : lowEnd ? 1024 : 2048,
      shadowEvery: touch ? 2 : 1,
      floorRes: touch ? 2048 : 4096,
      fxRes: touch ? 640 : 1536,
      bloom: !touch,
      maxLights: touch ? 0 : 5,
      maxParticles: touch ? 600 : 1500,
      cheap: touch,
    };
    const qp = new URLSearchParams(location.search).get('q');
    if (qp === 'low') Object.assign(Q, { maxDpr: 0.75, shadow: 0, floorRes: 2048, fxRes: 512, bloom: false, maxLights: 0, cheap: true });
    if (qp === 'high') Object.assign(Q, { maxDpr: 2, shadow: 2048, shadowEvery: 1, fxRes: 1536, bloom: true, maxLights: 5, cheap: false });
    PR.Arena3D.cheap = Q.cheap;
    dprScale = 1;

    // antialias ligado também no celular: suaviza o contorno dos Pokémon (estilo anime)
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = Q.shadow > 0;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;

    scene = new THREE.Scene();
    const sky = new THREE.Color('#2c4a4e');
    scene.background = sky;
    scene.fog = new THREE.Fog(sky, 40, 95);

    camera = new THREE.PerspectiveCamera(FOV, 1, 1, 200);

    // luz: sol quente da tarde + céu azulado (como na referência)
    hemi = new THREE.HemisphereLight('#b8dcff', '#5a4028', 0.9);
    scene.add(hemi);
    sun = new THREE.DirectionalLight('#ffdcaa', 2.1);
    sun.position.set(-12, 26, 10);
    sun.castShadow = Q.shadow > 0;
    if (sun.castShadow) {
      sun.shadow.mapSize.set(Q.shadow, Q.shadow);
      const s = sun.shadow.camera;
      s.left = -C.ARENA_R - 6; s.right = C.ARENA_R + 6; s.top = C.ARENA_R + 6; s.bottom = -C.ARENA_R - 6;
      s.near = 5; s.far = 70;
      sun.shadow.bias = -0.0006;
      sun.shadow.normalBias = 0.03;
      sun.shadow.radius = 3;
    }
    scene.add(sun);
    const rimL = new THREE.DirectionalLight('#7ab8ff', 0.6); // contraluz azul
    rimL.position.set(10, 8, -14);
    scene.add(rimL);

    if (PR.VFX3D) PR.VFX3D.init(scene, Q);
    arena = PR.Arena3D.build(scene, { floorRes: Q.floorRes, maxLights: Q.maxLights, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) });

    buildFxLayer();
    buildParticles();
    buildDynamic();
    models = new Map();

    if (Q.bloom) {
      // alvo com multiamostragem: o bloom não perde o antialias
      composer = new THREE.EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
      composer.addPass(new THREE.RenderPass(scene, camera));
      bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.65, 0.4, 0.97);
      composer.addPass(bloom);
      composer.addPass(new THREE.OutputPass());
    }
    V.active = true;
    document.body.classList.add('gl3d');
  };

  V.resize = function (w, h) {
    if (!renderer) return;
    width = Math.max(1, w); height = Math.max(1, h);
    pixelRatio = Math.min(window.devicePixelRatio || 1, Q.maxDpr) * dprScale;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (composer) {
      composer.setPixelRatio(pixelRatio);
      composer.setSize(width, height);
      bloom.resolution.set(width * pixelRatio * 0.5, height * pixelRatio * 0.5);
    }
  };

  // ------------------------------------------------------------------ câmera
  function placeCamera(g) {
    const cam = g.camera;
    const ppm = cam.ppm || 40;
    const ext = (cam.h / ppm) * 0.92; // metros de chão visíveis na vertical
    const d = (ext * Math.sin(PITCH)) / (2 * Math.tan(((FOV / 2) * Math.PI) / 180));
    const tx = cam.x + cam.ox / ppm, tz = cam.y + cam.oy / ppm;
    camera.position.set(tx, Math.sin(PITCH) * d, tz + Math.cos(PITCH) * d);
    camera.lookAt(tx, 0, tz);
    camera.updateMatrixWorld();
    // projeções usadas pelo HUD e pela mira do mouse
    if (!cam.proj) {
      cam.proj = {
        w2s(x, y, h) {
          tmpV.set(x, (h || 0) * (PR.Models3D.style === '2d' ? 1.15 : 1.0), y).project(camera);
          return { x: ((tmpV.x + 1) / 2) * cam.w, y: ((1 - tmpV.y) / 2) * cam.h };
        },
        s2w(sx, sy) {
          ray.setFromCamera({ x: (sx / cam.w) * 2 - 1, y: 1 - (sy / cam.h) * 2 }, camera);
          const hit = ray.ray.intersectPlane(groundPlane, tmpV);
          return hit ? { x: hit.x, y: hit.z } : { x: cam.x, y: cam.y };
        },
      };
    }
  }

  // ------------------------------------------------------------------ camada de efeitos no chão
  function buildFxLayer() {
    const cv = document.createElement('canvas');
    cv.width = Q.fxRes; cv.height = Math.round(Q.fxRes * 0.75);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
    mat.color.setScalar(1.25); // um pouco acima de 1: as cores fortes acendem o bloom
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.03;
    mesh.renderOrder = 1;
    scene.add(mesh);
    fx = { cv, ctx: cv.getContext('2d'), tex, mesh, rect: null };
  }

  // retângulo do chão visto pela câmera (para a textura cobrir só o que aparece)
  function visibleGround(g) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      ray.setFromCamera({ x: sx * 2 - 1, y: 1 - sy * 2 }, camera);
      const hit = ray.ray.intersectPlane(groundPlane, tmpV);
      if (!hit) continue;
      x0 = Math.min(x0, hit.x); x1 = Math.max(x1, hit.x); z0 = Math.min(z0, hit.z); z1 = Math.max(z1, hit.z);
    }
    const L = C.ARENA_R + 3;
    x0 = U.clamp(x0, -L, L); x1 = U.clamp(x1, -L, L); z0 = U.clamp(z0 - 1, -L, L); z1 = U.clamp(z1, -L, L);
    if (!(x1 > x0 + 1 && z1 > z0 + 1)) return { x0: -L, x1: L, z0: -L, z1: L };
    return { x0, x1, z0, z1 };
  }

  function drawFx(g) {
    const r = visibleGround(g);
    const { cv, ctx } = fx;
    const sx = cv.width / (r.x1 - r.x0), sy = cv.height / (r.z1 - r.z0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(sx, 0, 0, sy, -r.x0 * sx, -r.z0 * sy);

    // sombra/anel dos times embaixo de cada lutador
    const ents = g.fighters.filter((f) => f.alive).concat(g.decoys);
    for (const e of ents) {
      const col = Art.TEAM_COLORS[e.team];
      ctx.lineWidth = 0.08;
      ctx.strokeStyle = U.hexA(col, 0.9);
      ctx.beginPath(); ctx.arc(e.x, e.y, 0.72, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = U.hexA(col, 0.12);
      ctx.fill();
      if (e.s && e.s.root > 0) { ctx.strokeStyle = '#ffb36b'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(e.x, e.y, 0.55, 0, Math.PI * 2); ctx.stroke(); }
    }
    for (const z of g.zones) Art.drawZone(ctx, g, z);
    for (const f of g.fighters) if (f.alive) { Art.drawTelegraph(ctx, g, f); Art.drawChannel(ctx, g, f); }
    if (PR.Touch && PR.Touch.enabled) PR.Touch.drawAimPreview(ctx, g);
    for (const f of g.humans) {
      if (!f.alive || (PR.Touch && PR.Touch.enabled && f === g.fighters[0])) continue; // no toque, sem seta
      ctx.save();
      ctx.translate(f.x, f.y); ctx.rotate(f.aim);
      ctx.fillStyle = U.hexA(Art.TEAM_COLORS[f.team], 0.75);
      ctx.beginPath(); ctx.moveTo(0.95, -0.2); ctx.lineTo(1.35, 0); ctx.lineTo(0.95, 0.2); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // brilho dos projéteis refletido no chão
    for (const p of g.projectiles) Art.glow(ctx, p.x, p.y, Math.max(0.6, p.r * 2.4), projStyle(p).color, 0.3);
    for (const b of g.beams) Art.drawBeam(ctx, g, b);
    // vida do orb (arco no chão)
    const o = g.orb;
    if (o.state === 'alive') {
      ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 0.14;
      ctx.beginPath(); ctx.arc(o.x, o.y, 1.25, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#e0ccff';
      ctx.beginPath(); ctx.arc(o.x, o.y, 1.25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, o.hp / o.maxHp)); ctx.stroke();
    }
    Art.drawRing(ctx, g);

    fx.mesh.position.set((r.x0 + r.x1) / 2, 0.03, (r.z0 + r.z1) / 2);
    fx.mesh.scale.set(r.x1 - r.x0, r.z1 - r.z0, 1);
    fx.tex.needsUpdate = true;
  }

  // ------------------------------------------------------------------ partículas
  function buildParticles() {
    const make = (additive) => {
      const n = Q.maxParticles;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('acolor', new THREE.BufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage));
      geo.setAttribute('size', new THREE.BufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage));
      geo.setDrawRange(0, 0);
      const mat = new THREE.ShaderMaterial({
        uniforms: { scale: { value: 300 } },
        vertexShader: `attribute vec4 acolor; attribute float size; uniform float scale; varying vec4 vC;
          void main(){ vC = acolor; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * scale / -mv.z; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
          float a = ${additive ? 'pow(1.0 - d * 2.0, 1.6)' : 'smoothstep(0.5, 0.3, d)'}; gl_FragColor = vec4(vC.rgb, vC.a * a); }`,
        transparent: true, depthWrite: false,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      });
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      pts.renderOrder = 3;
      scene.add(pts);
      return pts;
    };
    particles = { add: make(true), norm: make(false), colorCache: new Map() };
  }

  function linColor(str) {
    let c = particles.colorCache.get(str);
    if (!c) {
      const col = new THREE.Color();
      if (typeof str === 'string' && str.startsWith('rgba')) {
        const m = str.match(/[\d.]+/g);
        col.setRGB(+m[0] / 255, +m[1] / 255, +m[2] / 255, THREE.SRGBColorSpace);
      } else { try { col.set(str); } catch (_) { col.set('#ffffff'); } }
      c = [col.r, col.g, col.b];
      particles.colorCache.set(str, c);
    }
    return c;
  }

  function drawParticles(g) {
    const sc = (height * pixelRatio * camera.projectionMatrix.elements[5]) / 2;
    const fill = (sys, glow) => {
      const pos = sys.geometry.attributes.position.array, col = sys.geometry.attributes.acolor.array, size = sys.geometry.attributes.size.array;
      let n = 0;
      for (const p of g.particles) {
        if (n >= Q.maxParticles) break;
        const isGlow = !(p.glow === false || typeof p.color !== 'string' || p.color[0] !== '#');
        if (isGlow !== glow) continue;
        const k = 1 - p.t / p.life;
        if (k <= 0) continue;
        const c = linColor(p.color);
        pos[n * 3] = p.x; pos[n * 3 + 1] = 0.35 + (p.h != null ? p.h : 0.45) + p.size; pos[n * 3 + 2] = p.y + 0.3;
        const boost = glow ? 1.3 : 1;
        col[n * 4] = c[0] * boost; col[n * 4 + 1] = c[1] * boost; col[n * 4 + 2] = c[2] * boost; col[n * 4 + 3] = glow ? k * 0.75 : k * 0.8;
        size[n] = p.size * (0.5 + k * 0.5) * (glow ? 2.6 : 2.2);
        n++;
      }
      sys.geometry.setDrawRange(0, n);
      sys.geometry.attributes.position.needsUpdate = true;
      sys.geometry.attributes.acolor.needsUpdate = true;
      sys.geometry.attributes.size.needsUpdate = true;
      sys.material.uniforms.scale.value = sc;
    };
    fill(particles.add, true);
    fill(particles.norm, false);
  }

  // ------------------------------------------------------------------ projéteis, orb, cápsulas, anel
  const PROJ = {
    spark: ['#ffe14a', 0.7], eball: ['#ffe14a', 1.3], ember: ['#ff7a2a', 0.9], firespin: ['#ff8a2a', 1], fireblast: ['#ff6a1a', 1.6],
    water: ['#41a6ff', 0.8], bubble: ['#9ad8ff', 1], pulse: ['#41a6ff', 1.1], leaf: ['#5fd36a', 0.7], seed: ['#7ad36a', 0.8],
    shadow: ['#9a6ff0', 0.9], shadowball: ['#7a4fd0', 1.4], hypno: ['#ff8ad8', 1.1], rock: ['#c4a75a', 0.6], boulder: ['#c4a75a', 0.8],
    psy: ['#ff6fb0', 0.9], gust: ['#cfe6ff', 0.9], wind: ['#cfe6ff', 0.9],
  };
  function projStyle(p) {
    const s = PROJ[p.art];
    return { color: (s && s[0]) || p.color || '#ffffff', glow: (s && s[1]) || 1 };
  }

  function buildDynamic() {
    const G = PR.Models3D.G;
    projPool = [];
    const glowTex = PR.Arena3D.glowTexture();
    V._newProj = () => {
      const grp = new THREE.Group();
      const core = new THREE.Mesh(G.sphere, new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: true }));
      const solid = new THREE.Mesh(G.rock, new THREE.MeshStandardMaterial({ color: '#9c8a6a', roughness: 0.9, flatShading: true }));
      solid.castShadow = true;
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      grp.add(core, solid, glow);
      scene.add(grp);
      return { grp, core, solid, glow };
    };
    dynLights = [];
    for (let i = 0; i < Math.min(3, Q.maxLights); i++) {
      const L = new THREE.PointLight('#ffffff', 0, 7, 1.8);
      scene.add(L);
      dynLights.push(L);
    }
    // orb central
    const orbMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), new THREE.MeshStandardMaterial({ color: '#b48cff', emissive: '#8a4ff0', emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.1, flatShading: true }));
    orbMesh.castShadow = true;
    const orbGlow = PR.Arena3D.glowSprite('#b48cff', 3, 0.6);
    const orbGrp = new THREE.Group();
    orbGrp.add(orbMesh, orbGlow);
    orbGrp.visible = false;
    scene.add(orbGrp);
    orbObj = { grp: orbGrp, mesh: orbMesh, glow: orbGlow };
    // cápsulas de vida
    capsuleObjs = C.CAPSULES.map(() => {
      const grp = new THREE.Group();
      const body = new THREE.Group();
      const white = new THREE.Mesh(G.capsule, new THREE.MeshStandardMaterial({ color: '#f4f4f4', roughness: 0.3 }));
      white.scale.set(0.26, 0.24, 0.26); white.rotation.z = Math.PI / 2; white.position.x = 0.12; white.castShadow = true;
      const green = new THREE.Mesh(G.capsule, new THREE.MeshStandardMaterial({ color: '#3ecf6a', emissive: '#1a8a3a', emissiveIntensity: 0.6, roughness: 0.3 }));
      green.scale.set(0.265, 0.24, 0.265); green.rotation.z = Math.PI / 2; green.position.x = -0.12; green.castShadow = true;
      body.add(white, green);
      const glow = PR.Arena3D.glowSprite('#7dffa0', 2.2, 0.9);
      grp.add(body, glow);
      grp.visible = false;
      scene.add(grp);
      return { grp, body };
    });
    // parede do anel de morte súbita
    const wallMat = new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float t; varying vec2 vUv; void main(){ float a = (1.0 - vUv.y) * (0.55 + 0.25 * sin(vUv.x * 120.0 + t * 4.0)); gl_FragColor = vec4(vec3(0.75, 0.3, 1.2) * 1.4, a * 0.6); }',
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    });
    ringWall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.2, 96, 1, true), wallMat);
    ringWall.position.y = 1.1;
    ringWall.visible = false;
    scene.add(ringWall);
  }

  function updateDynamic(g) {
    const t = g.clock;
    // projéteis
    let i = 0;
    const lightsUsed = [];
    for (const p of g.projectiles) {
      const st = projStyle(p);
      if (PR.VFX3D && PR.VFX3D.ready) { if (lightsUsed.length < dynLights.length && p.art !== 'rock' && p.art !== 'boulder') lightsUsed.push([p.x, p.y, st.color, p.r]); continue; }
      if (!projPool[i]) projPool[i] = V._newProj();
      const o = projPool[i++];
      o.grp.visible = true;
      o.grp.position.set(p.x, 0.75, p.y);
      const rocky = p.art === 'rock' || p.art === 'boulder';
      o.solid.visible = rocky; o.core.visible = !rocky;
      if (rocky) { o.solid.scale.setScalar(p.r); o.solid.rotation.set(t * 8, t * 5, 0); }
      else {
        o.core.material.color.set(st.color).lerp(WHITE, 0.12).multiplyScalar(1.25);
        o.core.scale.setScalar(Math.max(0.1, p.r * 0.7));
      }
      o.glow.material.color.set(st.color).multiplyScalar(0.8);
      o.glow.scale.setScalar(Math.max(0.8, p.r * 3.2) * st.glow);
      if (lightsUsed.length < dynLights.length && !rocky) lightsUsed.push([p.x, p.y, st.color, p.r]);
    }
    for (; i < projPool.length; i++) projPool[i].grp.visible = false;

    // orb
    const o = g.orb;
    orbObj.grp.visible = o.state === 'alive';
    if (orbObj.grp.visible) {
      orbObj.grp.position.set(o.x, 1.3 + Math.sin(t * 2) * 0.12, o.y);
      orbObj.mesh.rotation.y = t * 1.2;
      orbObj.mesh.material.emissiveIntensity = o.flash > 0 ? 4 : 0.9;
      if (lightsUsed.length < dynLights.length) lightsUsed.unshift([o.x, o.y, '#b48cff', 1.5]);
    }
    g.capsules.forEach((c, k) => {
      const ob = capsuleObjs[k];
      if (!ob) return;
      ob.grp.visible = !!c.active;
      ob.grp.position.set(c.x, 0.55 + Math.sin(t * 3) * 0.08, c.y);
      ob.body.rotation.y = t * 1.5;
    });
    dynLights.forEach((L, k) => {
      const u = lightsUsed[k];
      if (!u) { L.intensity = 0; return; }
      L.position.set(u[0], 1.1, u[1]);
      L.color.set(u[2]);
      L.intensity = 6 + u[3] * 6;
    });
    // anel de morte súbita
    ringWall.visible = g.ringR < C.ARENA_R - 0.01;
    if (ringWall.visible) { ringWall.scale.set(g.ringR, 1, g.ringR); ringWall.material.uniforms.t.value = t; }
  }

  // ------------------------------------------------------------------ lutadores
  function attach(m, key, make) {
    if (!m.fx[key]) { m.fx[key] = make(); m.root.add(m.fx[key]); }
    return m.fx[key];
  }
  function bubble(color, r, op) {
    const s = new THREE.Mesh(PR.Models3D.G.sphere, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, transparent: true, opacity: op, depthWrite: false, roughness: 0.1 }));
    s.scale.setScalar(r);
    s.position.y = 0.75;
    s.renderOrder = 2;
    return s;
  }

  function modelFor(e) {
    let m = models.get(e);
    const wantArt = e.def ? e.def.art : 'dummy';
    if (m && m.art !== wantArt) { scene.remove(m.root); models.delete(e); m = null; } // evoluiu: troca o modelo
    if (!m) {
      const art = e.def ? e.def.art : 'dummy';
      m = PR.Models3D.build(art);
      m.fx = {};
      m.phase = Math.random() * 10;
      m.yaw = -(e.aim || 0);
      for (const mt of m.mats) { mt.transparent = mt.opacity < 1; }
      scene.add(m.root);
      models.set(e, m);
    }
    m.used = true;
    return m;
  }

  function updateFighter(g, e) {
    const m = modelFor(e);
    const t = g.clock;
    const s = e.s || {};
    const dead = !!e.dead;
    const stunned = s.stun > 0 || s.sleep > 0;
    const moving = !dead && (e.isDecoy ? true : e.moving && !stunned);
    const evo = !!(e.evolved || (e.owner && e.owner.evolved));
    const root = m.root;
    root.visible = true;
    root.position.set(e.x, 0, e.y);
    // vira suavemente para a mira
    const target = -(e.aim || 0);
    let d = target - m.yaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    m.yaw += d * 0.35;
    root.rotation.set(0, m.yaw, 0);
    const sc = MODEL_SCALE * ((e.def && e.def.scale) || 1);
    root.scale.setScalar(sc);
    const jump = e.dash && e.dash.jump ? Math.sin((e.dash.t / e.dash.dur) * Math.PI) * 0.9 : 0;
    root.position.y = jump;
    if (e.dash && e.dash.spin) root.rotation.y = m.yaw + t * 30;
    if (dead) { root.rotation.x = 0; root.rotation.z = Math.PI / 2 * 0.95; root.position.y = 0.3; }

    PR.Models3D.animate(m, {
      t, moving, walk: e.walk || 0,
      flame: e.hp != null ? 0.7 + 0.5 * (e.hp / e.maxHp) : 1,
      attack: e.casting ? 1 : 0,
      faceLeft: Math.cos(e.aim || 0) < 0, evo, flash: e.flash > 0 ? 1 : 0,
    });
    if (m.sprite) { root.rotation.set(0, 0, 0); if (dead) root.position.y = 0; }

    // casco do Squirtle (canalização): só o casco aparece
    const shell = e.channel && e.channel.art === 'shell';
    if (m.parts.shell) {
      for (const c of m.parts.body.children) c.visible = !shell || c === m.parts.shell;
      for (const l of m.parts.legs) l.visible = !shell;
      if (shell) { m.parts.shell.scale.setScalar(1.3); m.parts.shell.position.y = -0.15; }
      else { m.parts.shell.scale.setScalar(1); m.parts.shell.position.y = 0; }
    }

    // brilho de dano, invulnerável, evolução, desmaiado
    let flash = e.flash > 0 ? 1 : 0;
    let alpha = dead ? 0.5 : 1;
    if (s.invuln > 0 && !e.isDecoy) alpha = 0.55 + Math.sin(t * 40) * 0.15;
    const evolving = e.channel && e.channel.art === 'evolve';
    if (evolving) flash = Math.max(flash, 0.5 + Math.sin(t * 30) * 0.4);
    for (const mt of m.mats) {
      if (flash > 0) { mt.emissive.setRGB(flash, flash, flash); mt.emissiveIntensity = 1; }
      else { mt.emissive.copy(mt.userData.baseEmissive); mt.emissiveIntensity = mt.userData.baseIntensity != null ? mt.userData.baseIntensity : (mt.userData.baseIntensity = mt.emissiveIntensity); }
      const op = mt.userData.baseOpacity * alpha;
      mt.opacity = op;
      mt.transparent = op < 0.999;
    }
    const solid = alpha > 0.99;
    if (m.outlineOn !== solid) { m.outlineOn = solid; for (const o of m.outlines) o.visible = solid; }
    const evoGlow = attach(m, 'evo', () => { const sp = PR.Arena3D.glowSprite('#ffffff', 3, 1.5); sp.position.y = 0.7; return sp; });
    evoGlow.visible = !!evolving;
    if (evolving) evoGlow.scale.setScalar(2 + (e.channel.t / e.channel.duration) * 2.5);
    const aura = attach(m, 'aura', () => { const sp = PR.Arena3D.glowSprite(PR.Types.colors[e.def ? e.def.type : 'neutral'] || '#fff', 2.4, 0.5); sp.position.y = 0.6; return sp; });
    aura.visible = evo && !dead;

    // efeitos de status
    const shield = attach(m, 'shield', () => bubble('#c8ffbe', 0.95, 0.22));
    shield.visible = !!s.shield && !dead;
    const block = attach(m, 'block', () => bubble('#8cd2ff', 1.0, 0.25));
    block.visible = s.block > 0 && !dead;
    if (block.visible) block.material.opacity = 0.2 + Math.sin(t * 20) * 0.08;
    const counter = attach(m, 'counter', () => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.04, 6, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffbe96').multiplyScalar(2) })); r.rotation.x = Math.PI / 2; r.position.y = 0.6; return r; });
    counter.visible = !!(e.channel && e.channel.art === 'counter');
    const stars = attach(m, 'stars', () => {
      const grp = new THREE.Group();
      for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(PR.Models3D.G.lowSphere, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe680').multiplyScalar(2) })); st.scale.setScalar(0.08); grp.add(st); }
      grp.position.y = 1.6;
      return grp;
    });
    stars.visible = (s.stun > 0 || s.sleep > 0) && !dead;
    if (stars.visible) stars.children.forEach((st, i) => { const a = t * 6 + (i * Math.PI * 2) / 3; st.position.set(Math.cos(a) * 0.4, Math.sin(t * 8 + i) * 0.05, Math.sin(a) * 0.4); });

    // partículas de status (iguais às do 2D)
    if (!dead) {
      if (s.burn && Math.random() < 0.5) g.particle({ x: e.x + U.rand(-0.35, 0.35), y: e.y + U.rand(-0.2, 0.2), h: U.rand(0.2, 1.1), vy: 0, color: U.pick(['#ff7a2a', '#ffb347']), life: 0.35, size: 0.09 });
      if (s.poison && Math.random() < 0.3) g.particle({ x: e.x + U.rand(-0.35, 0.35), y: e.y, h: U.rand(0.2, 1.1), color: '#b35bd6', life: 0.5, size: 0.09 });
      if (s.soaked > 0 && Math.random() < 0.3) g.particle({ x: e.x + U.rand(-0.35, 0.35), y: e.y, h: 1.1, color: '#7fd8ff', life: 0.4, size: 0.06 });
      if (s.seed && Math.random() < 0.25) g.particle({ x: e.x + U.rand(-0.3, 0.3), y: e.y, vx: (e.s.seed.src.x - e.x) * 0.8, vy: (e.s.seed.src.y - e.y) * 0.8, color: '#7dff9a', life: 0.6, size: 0.07 });
      if (s.paralyze > 0 && Math.random() < 0.3) g.particle({ x: e.x + U.rand(-0.4, 0.4), y: e.y + U.rand(-0.3, 0.3), h: U.rand(0.3, 1.2), color: '#fff27a', life: 0.15, size: 0.08 });
    }
  }

  // ------------------------------------------------------------------ quadro
  V.render = function (g) {
    if (g !== lastGame) {
      for (const m of models.values()) scene.remove(m.root);
      models.clear();
      lastGame = g;
      lastVfx = g.clock;
    }
    adapt();
    placeCamera(g);
    frameN++;
    if (renderer.shadowMap.enabled && frameN % Q.shadowEvery === 0) renderer.shadowMap.needsUpdate = true;
    for (const m of models.values()) m.used = false;
    for (const f of g.fighters) updateFighter(g, f);
    for (const d of g.decoys) updateFighter(g, d);
    for (const [e, m] of models) if (!m.used) { scene.remove(m.root); models.delete(e); }
    updateDynamic(g);
    arena.update(g.clock);
    drawParticles(g);
    drawFx(g);
    if (PR.VFX3D && PR.VFX3D.ready) {
      // tempo do jogo: efeitos congelam na pausa e seguem o ritmo da simulação
      const vdt = Math.max(0, Math.min(0.1, g.clock - lastVfx));
      lastVfx = g.clock;
      PR.VFX3D.update(g, vdt, camera);
    }
    if (composer) composer.render(); else renderer.render(scene, camera);
  };

  // Qualidade automática: se os quadros demoram demais por ~2 s, baixa a resolução.
  function adapt() {
    const now = performance.now();
    const dt = lastNow ? now - lastNow : 16;
    lastNow = now;
    if (dt > 200) return; // aba voltou de segundo plano
    if (dt > 24) slowT += dt; else slowT = Math.max(0, slowT - dt * 0.5);
    if (slowT > 2000 && dprScale > 0.85) {
      dprScale = Math.max(0.85, dprScale - 0.15);
      slowT = 0;
      V.resize(width, height);
    }
  }

  // imagem do quadro atual (para testes automáticos)
  V.snapshot = function () { return glCanvas.toDataURL('image/jpeg', 0.85); };
})(window.PR);
