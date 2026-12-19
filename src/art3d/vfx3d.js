// Efeitos visuais 3D dos golpes: projéteis com cara própria (chama, gota, folha, pedra, raio...),
// feixes (jato d'água, raio de gelo, hiper raio), cones (lança-chamas, pó, vento), terremoto
// com rachaduras e pedras voando, raios caindo do céu, meteoros, explosões, "大" da Explosão
// de Fogo, congelamento, evolução etc. Lê g.vfx (eventos de efeito) e o estado do jogo;
// não muda a partida.
(function (PR) {
  if (!window.THREE) return;
  const THREE = window.THREE;
  const U = PR.U;
  const V = (PR.VFX3D = {});
  const PI = Math.PI, TAU = PI * 2;

  let scene, Q, glowTex, noiseTex, lastId = 0, lastGame = null;
  const live = [];
  const chanObjs = new Map();
  const projPools = {};
  const seenZones = new WeakSet(), seenBeams = new WeakSet();
  const G = {};
  const tmpC = new THREE.Color();

  // paletas por tipo (partículas e brilhos)
  const PAL = {
    fire: ['#ff5a1a', '#ff9a2a', '#ffd36b'], water: ['#41a6ff', '#9ad8ff', '#e8f8ff'], grass: ['#53d162', '#2a9a3a', '#c8f0a0'],
    electric: ['#fff27a', '#ffd83a', '#ffffff'], ice: ['#bff4ff', '#8ee8f0', '#ffffff'], fighting: ['#ff8a4a', '#ffd0a0', '#ffb070'],
    poison: ['#b35bd6', '#8a3ab0', '#e0a0ff'], ground: ['#c8a060', '#8a6a40', '#e2bf65'], flying: ['#e8f4ff', '#cfe6ff', '#ffffff'],
    psychic: ['#ff6fb0', '#ffb0d8', '#e070ff'], bug: ['#a8c825', '#d0e870', '#7a9a10'], rock: ['#a89060', '#c4a75a', '#7a6a50'],
    ghost: ['#9a6ff0', '#5a3aa0', '#c8a0ff'], dragon: ['#7a5cff', '#40a0ff', '#c0a0ff'], dark: ['#6a4a7a', '#8a6a58', '#3a2a3a'],
    steel: ['#d8e0f0', '#a8b4c8', '#ffffff'], fairy: ['#ff9ad8', '#ffd0ec', '#ffffff'], normal: ['#ffffff', '#e8e6d0', '#fff6c8'],
  };
  const pal = (el) => PAL[el] || PAL.normal;
  const col = (el) => (PR.Types.colors[el] || '#ffffff');

  // ------------------------------------------------------------------ recursos
  function makeNoise() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 90; i++) {
      const y = Math.random() * 64, w = 10 + Math.random() * 50, h = 1 + Math.random() * 4;
      const gr = x.createLinearGradient(0, 0, w, 0);
      const a = 0.35 + Math.random() * 0.65;
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.save(); x.translate(Math.random() * 128, y); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.restore();
      x.save(); x.translate(Math.random() * 128 - 128, y); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.restore();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  function addMat(color, op, map) {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: op != null ? op : 1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, map: map || null });
    return m;
  }
  function solidMat(color, o) {
    return new THREE.MeshToonMaterial(Object.assign({ color }, o || {}));
  }
  function sprite(color, scale, k) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(color).multiplyScalar(k || 1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
    s.scale.setScalar(scale);
    return s;
  }

  V.init = function (sc, q) {
    scene = sc; Q = q;
    glowTex = PR.Arena3D.glowTexture();
    noiseTex = makeNoise();
    G.sphere = new THREE.SphereGeometry(1, 16, 12);
    G.lowSphere = new THREE.IcosahedronGeometry(1, 1);
    G.rock = new THREE.DodecahedronGeometry(1, 0);
    G.ring = new THREE.RingGeometry(0.82, 1, 56);
    G.disc = new THREE.CircleGeometry(1, 40);
    G.cone = new THREE.ConeGeometry(1, 1, 14, 1, true);
    G.coneSolid = new THREE.ConeGeometry(1, 1, 8);
    G.cyl = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true);
    G.torus = new THREE.TorusGeometry(1, 0.08, 6, 32);
    G.arc = new THREE.TorusGeometry(1, 0.06, 4, 24, PI * 0.9);
    G.box = new THREE.BoxGeometry(1, 1, 1);
    G.ice = new THREE.IcosahedronGeometry(1, 0);
    G.leaf = (() => { const g = new THREE.SphereGeometry(1, 8, 6); g.scale(1, 0.15, 0.45); return g; })();
    // feixe: cilindro deitado ao longo de +X (0..1)
    G.beam = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true); G.beam.rotateZ(-PI / 2); G.beam.translate(0.5, 0, 0);
    // cone: ponta na origem, abrindo em +X
    G.coneX = new THREE.ConeGeometry(1, 1, 18, 1, true); G.coneX.rotateZ(PI / 2); G.coneX.translate(0.5, 0, 0);
    lastId = 0;
    V.ready = true;
  };

  function add(obj, life, update, opts) {
    scene.add(obj);
    const e = Object.assign({ obj, t: 0, life, update }, opts || {});
    live.push(e);
    if (live.length > (Q && Q.cheap ? 70 : 140)) kill(live.shift());
    return e;
  }
  function kill(e) {
    scene.remove(e.obj);
    e.obj.traverse((o) => { if (o.material && o.material !== e.keepMat) { if (o.material.map && o.material.map !== glowTex && o.material.map !== noiseTex) o.material.map.dispose(); o.material.dispose(); } if (o.geometry && o.userData.ownGeo) o.geometry.dispose(); });
  }

  // ------------------------------------------------------------------ peças reutilizáveis
  function ring(x, y, r, color, life, o) {
    o = o || {};
    const m = new THREE.Mesh(G.ring, addMat(color, 0.9));
    m.rotation.x = -PI / 2;
    m.position.set(x, o.h || 0.06, y);
    const r0 = o.from != null ? o.from : 0.2;
    return add(m, life, (e, k) => {
      const kk = o.ease === false ? k : 1 - Math.pow(1 - k, 2.2);
      m.scale.setScalar(r * (r0 + (1 - r0) * kk));
      m.material.opacity = (o.op || 0.95) * (1 - k);
    });
  }
  function disc(x, y, r, color, life, op) {
    const m = new THREE.Mesh(G.disc, addMat(color, op || 0.6));
    m.rotation.x = -PI / 2; m.position.set(x, 0.05, y); m.scale.setScalar(r);
    return add(m, life, (e, k) => { m.material.opacity = (op || 0.6) * (1 - k) * (1 - k); });
  }
  function flash(x, y, h, color, size, life) {
    const s = sprite(color, size, 1.6);
    s.position.set(x, h, y);
    return add(s, life, (e, k) => { s.material.opacity = 1 - k; s.scale.setScalar(size * (0.6 + k * 0.8)); });
  }
  function sphereBlast(x, y, r, color, life, h) {
    const m = new THREE.Mesh(G.sphere, addMat(color, 0.85));
    m.position.set(x, h != null ? h : 0.3, y);
    return add(m, life, (e, k) => { m.scale.setScalar(r * (0.3 + 0.9 * Math.pow(k, 0.5))); m.material.opacity = 0.85 * (1 - k); });
  }
  function burst(g, x, y, el, n, speed, o) {
    o = o || {};
    const P = o.colors || pal(el);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, sp = speed * U.rand(0.3, 1);
      g.particle({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, h: o.h != null ? o.h : U.rand(0, 0.6), vh: o.up != null ? U.rand(o.up * 0.4, o.up) : U.rand(0, 2), grav: o.grav != null ? o.grav : 4, drag: 0.94, color: U.pick(P), life: (o.life || 0.5) * U.rand(0.6, 1.2), size: U.rand(o.smin || 0.07, o.smax || 0.16) });
    }
  }
  // pedras que voam e caem (terremoto, deslizamento, gume de pedra)
  function debris(x, y, n, color, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(G.rock, solidMat(color || '#9a8a6a'));
      const s = U.rand(0.08, o.big || 0.2);
      m.scale.setScalar(s);
      m.castShadow = true;
      const a = Math.random() * TAU, sp = U.rand(1, o.speed || 3.5);
      const st = { x: x + Math.cos(a) * U.rand(0, o.r || 0.5), y: y + Math.sin(a) * U.rand(0, o.r || 0.5), h: 0.1, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vh: U.rand(3, o.up || 6), rx: U.rand(-8, 8), rz: U.rand(-8, 8) };
      m.position.set(st.x, st.h, st.y);
      add(m, U.rand(0.7, 1.1), (e, k, dt) => {
        st.x += st.vx * dt; st.y += st.vy * dt; st.vh -= 18 * dt; st.h = Math.max(s * 0.6, st.h + st.vh * dt);
        if (st.h <= s * 0.6) { st.vx *= 0.8; st.vy *= 0.8; st.vh = Math.abs(st.vh) * 0.3; }
        m.position.set(st.x, st.h, st.y);
        m.rotation.x += st.rx * dt; m.rotation.z += st.rz * dt;
        m.scale.setScalar(s * (k > 0.75 ? (1 - k) / 0.25 : 1));
      });
    }
  }
  // espinhos que saem do chão (gume de pedra, gelo, raízes)
  function spikes(x, y, r, n, color, life, o) {
    o = o || {};
    const grp = new THREE.Group();
    grp.position.set(x, 0, y);
    const list = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + U.rand(-0.3, 0.3), d = i === 0 ? 0 : U.rand(0.25, 1) * r;
      const m = new THREE.Mesh(o.geo || G.coneSolid, o.glow ? addMat(color, 0.85) : solidMat(color, { transparent: !!o.op, opacity: o.op || 1 }));
      const hgt = (i === 0 ? 1.4 : U.rand(0.6, 1.1)) * (o.h || 1.2);
      m.userData.h = hgt; m.userData.w = U.rand(0.16, 0.28) * (o.w || 1);
      m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
      m.rotation.set(U.rand(-0.35, 0.35), U.rand(0, TAU), U.rand(-0.35, 0.35));
      m.castShadow = true;
      grp.add(m); list.push(m);
    }
    return add(grp, life, (e, k) => {
      const up = k < 0.12 ? k / 0.12 : k > 0.75 ? (1 - k) / 0.25 : 1;
      for (const m of list) { m.scale.set(m.userData.w, m.userData.h * up, m.userData.w); m.position.y = m.userData.h * up * 0.5 - 0.05; }
    });
  }
  // raio do céu (tubo em zigue-zague)
  function bolt(x, y, color, life, o) {
    o = o || {};
    const pts = [];
    const top = o.top || 9, n = 9;
    let ox = 0, oz = 0;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      if (i > 0 && i < n) { ox += U.rand(-0.45, 0.45); oz += U.rand(-0.45, 0.45); } else if (i === n) { ox = 0; oz = 0; }
      pts.push(new THREE.Vector3(x + ox + (o.slant || 0) * (1 - k), top * (1 - k), y + oz));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 40, o.w || 0.09, 5, false);
    const grp = new THREE.Group();
    const core = new THREE.Mesh(geo, addMat('#ffffff', 1));
    core.userData.ownGeo = true;
    const halo = new THREE.Mesh(geo, addMat(new THREE.Color(color).multiplyScalar(1.5), 0.6));
    halo.scale.set(1, 1, 1);
    grp.add(core, halo);
    return add(grp, life, (e, k) => { const fl = k < 0.5 ? (Math.random() < 0.7 ? 1 : 0.3) : 1 - k; core.material.opacity = fl; halo.material.opacity = fl * 0.6; });
  }

  // ------------------------------------------------------------------ projéteis
  // estilos: orb (núcleo + brilho), rock (pedra girando), shard (ponta), leaf, ring, star, bone, flame
  const SKIN = {
    fire: ['flame', 'fire', 0.9], ember: ['flame', 'fire', 0.8], wisp: ['flame', 'ghost', 1, '#9a6aff'], firespin: ['ring', 'fire', 1],
    fireblast: ['flame', 'fire', 1.6], water: ['orb', 'water', 0.8], bubble: ['bubble', 'water', 1], pulse: ['ring', 'water', 1.1],
    leaf: ['leaf', 'grass', 0.8], seed: ['orb', 'grass', 0.7], spark: ['bolt', 'electric', 0.8], eball: ['orb', 'electric', 1.4],
    ice: ['shard', 'ice', 0.8], iceball: ['rock', 'ice', 1, '#d8f4ff'], rock: ['rock', 'rock', 1, '#9c8a6a'], boulder: ['rock', 'rock', 1.1, '#8a7a5a'],
    mud: ['rock', 'ground', 0.9, '#6a4a2a'], sludge: ['orb', 'poison', 0.9], sludgebomb: ['orb', 'poison', 1.3], smog: ['orb', 'poison', 1.1],
    shadow: ['orb', 'ghost', 1], shadowball: ['orb', 'ghost', 1.5], shadowfist: ['orb', 'ghost', 1.1], psy: ['orb', 'psychic', 1],
    psyblade: ['ring', 'psychic', 1.1], hypno: ['ring', 'psychic', 1], dragon: ['orb', 'dragon', 1.1], fairy: ['star', 'fairy', 0.9],
    moon: ['orb', 'fairy', 1.6, '#ffe8f8'], star: ['star', 'normal', 0.9, '#fff3a0'], heart: ['star', 'fairy', 1, '#ff7ab8'], wind: ['ring', 'flying', 1.1],
    gust: ['ring', 'flying', 1], sonic: ['ring', 'normal', 1.2], note: ['ring', 'normal', 0.9], dark: ['ring', 'dark', 1], steel: ['star', 'steel', 0.9],
    flash: ['orb', 'steel', 1.2], sting: ['shard', 'bug', 0.7, '#e8e0f0'], silk: ['orb', 'bug', 0.6, '#f4f4f4'], wrap: ['ring', 'normal', 0.9],
    bone: ['bone', 'ground', 1], aura: ['orb', 'fighting', 1.2, '#4aa8ff'], egg: ['rock', 'normal', 0.8, '#fbfbf2'], orb: ['orb', 'normal', 1],
  };
  function skinOf(p) {
    const s = SKIN[p.art] || SKIN[p.element] || ['orb', p.element || 'normal', 1];
    return { style: s[0], el: s[1], k: s[2], color: s[3] || col(s[1]) };
  }

  function newProj(style) {
    const grp = new THREE.Group();
    const o = { grp, style };
    o.glow = sprite('#ffffff', 1, 1);
    grp.add(o.glow);
    if (style === 'rock' || style === 'bone') {
      o.mesh = new THREE.Mesh(style === 'bone' ? G.box : G.rock, solidMat('#9c8a6a'));
      o.mesh.castShadow = true;
      grp.add(o.mesh);
      o.glow.visible = false;
    } else if (style === 'shard' || style === 'leaf') {
      o.mesh = new THREE.Mesh(style === 'leaf' ? G.leaf : G.coneSolid, style === 'leaf' ? solidMat('#53d162') : addMat('#ffffff', 1));
      grp.add(o.mesh);
    } else if (style === 'ring') {
      o.mesh = new THREE.Mesh(G.arc, addMat('#ffffff', 1));
      grp.add(o.mesh);
    } else if (style === 'star') {
      o.mesh = new THREE.Mesh(G.ice, addMat('#ffffff', 1));
      grp.add(o.mesh);
    } else if (style === 'bubble') {
      o.mesh = new THREE.Mesh(G.sphere, new THREE.MeshToonMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.55, emissive: '#3a8acf', emissiveIntensity: 0.4 }));
      grp.add(o.mesh);
    } else {
      o.mesh = new THREE.Mesh(G.sphere, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
      grp.add(o.mesh);
      if (style === 'flame') { o.tail = new THREE.Mesh(G.coneSolid, addMat('#ff7a2a', 0.85)); grp.add(o.tail); }
    }
    scene.add(grp);
    return o;
  }

  function updateProjectiles(g) {
    const used = {};
    const t = g.clock;
    for (const p of g.projectiles) {
      const sk = skinOf(p);
      const pool = projPools[sk.style] || (projPools[sk.style] = []);
      const i = used[sk.style] = (used[sk.style] || 0);
      used[sk.style]++;
      const o = pool[i] || (pool[i] = newProj(sk.style));
      o.grp.visible = true;
      const h = 0.75;
      o.grp.position.set(p.x, h, p.y);
      const ang = Math.atan2(p.vy, p.vx);
      const r = Math.max(0.12, p.r);
      tmpC.set(sk.color);
      o.glow.material.color.copy(tmpC).multiplyScalar(0.9);
      o.glow.scale.setScalar(Math.max(0.7, r * 3.4) * sk.k);
      o.grp.rotation.set(0, -ang, 0);
      switch (sk.style) {
        case 'rock': case 'bone':
          o.mesh.material.color.set(sk.color);
          if (sk.style === 'bone') { o.mesh.scale.set(r * 2.6, r * 0.5, r * 0.5); o.mesh.rotation.set(0, t * 14, 0); }
          else { o.mesh.scale.setScalar(r * 1.05); o.mesh.rotation.set(t * 9, t * 5, 0); }
          break;
        case 'shard':
          o.mesh.material.color.copy(tmpC).multiplyScalar(1.4);
          o.mesh.scale.set(r * 0.7, r * 3.2, r * 0.7); o.mesh.rotation.set(0, 0, -PI / 2);
          break;
        case 'leaf':
          o.mesh.material.color.set(sk.color);
          o.mesh.scale.setScalar(r * 1.6); o.mesh.rotation.set(t * 20, 0, Math.sin(t * 10) * 0.6);
          break;
        case 'ring':
          o.mesh.material.color.copy(tmpC).multiplyScalar(1.6);
          o.mesh.scale.setScalar(r * 1.8); o.mesh.rotation.set(0, PI / 2, PI * 0.55 + (p.art === 'hypno' || p.art === 'sonic' || p.art === 'note' ? t * 8 : 0));
          break;
        case 'star':
          o.mesh.material.color.copy(tmpC).multiplyScalar(1.6);
          o.mesh.scale.setScalar(r * 1.2); o.mesh.rotation.set(t * 6, t * 9, 0);
          break;
        case 'bubble':
          o.mesh.scale.setScalar(r * (1 + Math.sin(t * 12 + p.x) * 0.06));
          break;
        default:
          o.mesh.material.color.copy(tmpC).lerp(new THREE.Color('#ffffff'), 0.35).multiplyScalar(1.3);
          o.mesh.scale.setScalar(r * 0.75);
          if (o.tail) { o.tail.material.color.set(sk.el === 'ghost' ? '#9a6aff' : '#ff6a1a'); o.tail.scale.set(r * 0.7, r * 3.5, r * 0.7); o.tail.position.set(-r * 1.6, 0, 0); o.tail.rotation.set(0, 0, PI / 2); }
      }
      // rastro
      if (!Q.cheap || Math.random() < 0.5) {
        const P = pal(sk.el);
        if (sk.style === 'flame' || p.art === 'fireblast') g.particle({ x: p.x + U.rand(-0.1, 0.1), y: p.y + U.rand(-0.1, 0.1), h: h - 0.35 + U.rand(-0.1, 0.1), vh: U.rand(0.5, 1.5), color: U.pick(sk.el === 'ghost' ? PAL.ghost : PAL.fire), life: 0.35, size: r * U.rand(0.5, 0.9) });
        else if (sk.style === 'bolt') { if (Math.random() < 0.6) g.particle({ x: p.x + U.rand(-0.3, 0.3), y: p.y + U.rand(-0.3, 0.3), h: h - 0.35 + U.rand(-0.2, 0.2), color: U.pick(P), life: 0.12, size: 0.07 }); }
        else if (sk.style !== 'rock' && Math.random() < 0.7) g.particle({ x: p.x, y: p.y, h: h - 0.35 + U.rand(-0.08, 0.08), color: U.pick(P), life: 0.28, size: r * U.rand(0.3, 0.6) });
      }
      if (sk.style === 'bolt') {
        o.mesh.material.color.set('#fffbe0');
        o.mesh.scale.set(r * 1.6, r * 0.25, r * 0.25);
        o.mesh.rotation.set(t * 40, 0, Math.sin(t * 50) * 0.5);
      }
    }
    for (const k in projPools) { const pool = projPools[k]; for (let i = used[k] || 0; i < pool.length; i++) pool[i].grp.visible = false; }
  }

  // ------------------------------------------------------------------ feixes e cones canalizados
  const BEAM = {
    water: { core: '#e8f8ff', edge: '#2a8aff', w: 1, spray: true }, hydrocannon: { core: '#ffffff', edge: '#2a7aff', w: 1.1, spray: true },
    ice: { core: '#ffffff', edge: '#7ae8ff', w: 0.8, crystals: true }, aurora: { core: '#ffffff', edge: '#a0e0ff', w: 0.9, rainbow: true },
    solar: { core: '#fffff0', edge: '#fff27a', w: 1.2 }, hyper: { core: '#ffffff', edge: '#ff9a3a', w: 1.3 }, psy: { core: '#fff0fa', edge: '#ff5ab0', w: 0.9, rings: true },
    dragon: { core: '#f0e8ff', edge: '#6a4aff', w: 1 }, electric: { core: '#ffffff', edge: '#ffe030', w: 0.9, sparks: true },
    aura: { core: '#ffffff', edge: '#3a8aff', w: 1.2 }, poison: { core: '#f0d0ff', edge: '#9a3ad0', w: 1 }, dark: { core: '#c8a0d0', edge: '#4a2a5a', w: 1 },
    fairy: { core: '#ffffff', edge: '#ff8ad0', w: 1 }, steel: { core: '#ffffff', edge: '#b8c8e8', w: 1 }, fire: { core: '#fff0a0', edge: '#ff5a1a', w: 1 },
  };
  const CONE = {
    fire: ['#ffd36b', '#ff5a1a', 'fire'], water: ['#e8f8ff', '#41a6ff', 'water'], ice: ['#ffffff', '#8ee8f0', 'ice'], wind: ['#ffffff', '#cfe6ff', 'flying'],
    powder: ['#f0d0ff', '#b35bd6', 'poison'], sand: ['#f4e0b0', '#c8a060', 'ground'], dragon: ['#e8e0ff', '#7a5cff', 'dragon'], electric: ['#ffffff', '#ffd83a', 'electric'],
    fairy: ['#ffffff', '#ff9ad8', 'fairy'], dark: ['#c8a0d0', '#5a3a6a', 'dark'], sound: ['#ffffff', '#e8e6d0', 'normal'], buzz: ['#f0ffc0', '#a8c825', 'bug'],
    glare: ['#fff6a0', '#f8d040', 'normal'], sing: ['#ffffff', '#ff9ad8', 'fairy'], kick: ['#ffffff', '#ffb070', 'fighting'], psy: ['#fff0fa', '#ff6fb0', 'psychic'],
    lick: ['#ffd0e0', '#ff7aa8', 'ghost'], petal: ['#ffe0ec', '#ff8ab0', 'grass'], leaf: ['#e0ffd0', '#53d162', 'grass'], poison: ['#f0d0ff', '#b35bd6', 'poison'],
  };

  function beamMesh(spec) {
    const grp = new THREE.Group();
    const tex = noiseTex.clone(); tex.needsUpdate = true; tex.repeat.set(2, 1);
    const outer = new THREE.Mesh(G.beam, addMat(new THREE.Color(spec.edge).multiplyScalar(1.4), 0.75, tex));
    const inner = new THREE.Mesh(G.beam, addMat(new THREE.Color(spec.core).multiplyScalar(1.5), 0.95));
    const tip = sprite(spec.edge, 2, 1.5);
    const root = sprite(spec.core, 1.4, 1.5);
    grp.add(outer, inner, tip, root);
    grp.userData = { outer, inner, tip, root, tex };
    return grp;
  }
  function coneMesh(spec) {
    const grp = new THREE.Group();
    const tex = noiseTex.clone(); tex.needsUpdate = true; tex.repeat.set(3, 1);
    const outer = new THREE.Mesh(G.coneX, addMat(new THREE.Color(spec[1]).multiplyScalar(1.3), 0.45, tex));
    const inner = new THREE.Mesh(G.coneX, addMat(new THREE.Color(spec[0]).multiplyScalar(1.2), 0.35, tex));
    grp.add(outer, inner);
    grp.userData = { outer, inner, tex };
    return grp;
  }

  function placeBeam(o, x, y, ang, len, width, t, k) {
    const u = o.userData;
    o.position.set(x + Math.cos(ang) * 0.45, 0.72, y + Math.sin(ang) * 0.45);
    o.rotation.set(0, -ang, 0);
    const w = width * 0.5 * (0.9 + Math.sin(t * 50) * 0.08) * k;
    u.outer.scale.set(len, w, w);
    u.inner.scale.set(len, w * 0.42, w * 0.42);
    u.tip.position.set(len, 0, 0); u.tip.scale.setScalar(width * 2.4 * k);
    u.root.scale.setScalar(width * 1.8 * k);
    u.tex.offset.x = -t * 4;
  }

  function updateChannels(g) {
    const t = g.clock, seen = new Set();
    const ents = g.fighters.filter((f) => f.alive && f.channel);
    for (const f of ents) {
      const ch = f.channel;
      let kind = ch.art, fx = ch.fx, len = ch.len, width = ch.width, half = ch.half;
      if (kind === 'flamethrower') { kind = 'cone'; fx = 'fire'; }
      else if (kind === 'hydro') { kind = 'beam'; fx = 'water'; }
      if (kind !== 'beam' && kind !== 'cone' && kind !== 'evolve') continue;
      seen.add(f);
      let o = chanObjs.get(f);
      const key = kind + ':' + fx;
      if (o && o.userData.key !== key) { scene.remove(o); chanObjs.delete(f); o = null; }
      if (!o) {
        o = kind === 'beam' ? beamMesh(BEAM[fx] || BEAM[ch.el] || BEAM.water) : kind === 'cone' ? coneMesh(CONE[fx] || CONE[ch.el] || CONE.fire) : evolveMesh(f);
        o.userData.key = key;
        scene.add(o); chanObjs.set(f, o);
      }
      const k = Math.min(1, ch.t / 0.12) * Math.min(1, (ch.duration - ch.t) / 0.12 + 0.2);
      if (kind === 'beam') {
        const spec = BEAM[fx] || BEAM.water;
        placeBeam(o, f.x, f.y, f.aim, len, width * (spec.w || 1), t, k);
        const ex = f.x + Math.cos(f.aim) * len, ey = f.y + Math.sin(f.aim) * len;
        const P = pal(ch.el || 'water');
        if (spec.spray || Math.random() < 0.5) g.particle({ x: ex + U.rand(-0.3, 0.3), y: ey + U.rand(-0.3, 0.3), vx: U.rand(-3, 3), vy: U.rand(-3, 3), h: 0.3, vh: U.rand(1, 4), grav: 9, color: U.pick(P), life: 0.45, size: U.rand(0.1, 0.22) });
        if (spec.crystals && Math.random() < 0.5) { const d = Math.random() * len; g.particle({ x: f.x + Math.cos(f.aim) * d, y: f.y + Math.sin(f.aim) * d, h: 0.35 + U.rand(-0.3, 0.3), color: '#ffffff', life: 0.5, size: 0.12 }); }
        if (spec.sparks && Math.random() < 0.7) { const d = Math.random() * len; g.particle({ x: f.x + Math.cos(f.aim) * d + U.rand(-0.4, 0.4), y: f.y + Math.sin(f.aim) * d + U.rand(-0.4, 0.4), h: 0.35 + U.rand(-0.3, 0.3), color: U.pick(P), life: 0.1, size: 0.1 }); }
        if (spec.rings && Math.random() < 0.3) beamRing(f, len, '#ff8ad0');
        if (spec.rainbow) o.userData.outer.material.color.setHSL((t * 0.8) % 1, 0.8, 0.7);
      } else if (kind === 'cone') {
        const spec = CONE[fx] || CONE.fire;
        const L = len * Math.min(1, ch.t / 0.15);
        o.position.set(f.x + Math.cos(f.aim) * 0.35, 0.65, f.y + Math.sin(f.aim) * 0.35);
        o.rotation.set(0, -f.aim, 0);
        const rr = Math.tan(half) * L;
        o.userData.outer.scale.set(L, rr, rr * 0.55);
        o.userData.inner.scale.set(L * 0.8, rr * 0.5, rr * 0.3);
        o.userData.tex.offset.x = -t * 5;
        o.userData.outer.material.opacity = 0.45 * k; o.userData.inner.material.opacity = 0.35 * k;
        const P = pal(spec[2]);
        const n = Q.cheap ? 2 : 4;
        for (let i = 0; i < n; i++) {
          const a = f.aim + U.rand(-half, half) * 0.85, sp = U.rand(len * 1.6, len * 2.4);
          g.particle({ x: f.x + Math.cos(a) * 0.5, y: f.y + Math.sin(a) * 0.5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, h: U.rand(0.15, 0.45), vh: spec[2] === 'fire' ? U.rand(0.5, 2) : 0, drag: 0.97, color: U.pick(P), life: len / sp * 1.15, size: U.rand(0.14, 0.3) });
        }
      } else {
        updateEvolve(o, f, ch, t);
      }
    }
    for (const [f, o] of chanObjs) if (!seen.has(f)) { scene.remove(o); chanObjs.delete(f); }
  }
  function beamRing(f, len, color) {
    const d = U.rand(0.5, len);
    const m = new THREE.Mesh(G.torus, addMat(color, 0.9));
    m.position.set(f.x + Math.cos(f.aim) * d, 0.72, f.y + Math.sin(f.aim) * d);
    m.rotation.set(0, -f.aim + PI / 2, 0);
    add(m, 0.35, (e, k) => { m.scale.setScalar(0.4 + k * 0.5); m.material.opacity = 0.9 * (1 - k); });
  }

  // ------------------------------------------------------------------ evolução
  function evolveMesh() {
    const grp = new THREE.Group();
    const pillar = new THREE.Mesh(G.cyl, addMat('#ffffff', 0.5, noiseTex));
    const glow = sprite('#ffffff', 3, 2);
    const r1 = new THREE.Mesh(G.torus, addMat('#bfe8ff', 0.9)), r2 = new THREE.Mesh(G.torus, addMat('#fff3b0', 0.9));
    grp.add(pillar, glow, r1, r2);
    grp.userData = { pillar, glow, r1, r2 };
    return grp;
  }
  function updateEvolve(o, f, ch, t) {
    const u = o.userData, k = ch.t / ch.duration;
    o.position.set(f.x, 0, f.y);
    u.pillar.scale.set(0.9 + k * 0.4, 7, 0.9 + k * 0.4); u.pillar.position.y = 3.5;
    u.pillar.material.opacity = 0.35 + k * 0.4;
    u.glow.position.y = 0.8; u.glow.scale.setScalar(2 + k * 4);
    u.r1.position.y = 0.2 + ((t * 2) % 1) * 2; u.r1.rotation.x = PI / 2; u.r1.scale.setScalar(1.2 - k * 0.4);
    u.r2.position.y = 0.2 + ((t * 2 + 0.5) % 1) * 2; u.r2.rotation.x = PI / 2; u.r2.scale.setScalar(1 - k * 0.3);
  }

  // ------------------------------------------------------------------ efeitos de evento (g.fx)
  const H = {};
  H.evolved = (g, e) => {
    flash(e.x, e.y, 1, '#ffffff', 9, 0.6);
    ring(e.x, e.y, 5, '#ffffff', 0.7);
    ring(e.x, e.y, 3.5, e.color || '#fff3b0', 0.9, { from: 0.1 });
    burst(g, e.x, e.y, 'normal', 40, 7, { up: 7, colors: ['#ffffff', '#fff3b0', e.color || '#bfe8ff'], life: 0.9 });
  };
  H.impact = (g, e) => {
    const P = pal(e.el);
    flash(e.x, e.y, 0.8, P[0], e.big ? 2.6 : 1.4, e.big ? 0.3 : 0.18);
    burst(g, e.x, e.y, e.el, Q.cheap ? 5 : e.big ? 16 : 8, e.big ? 6 : 4, { h: 0.5, up: 3, life: 0.35 });
  };
  H.melee = (g, e) => {
    const fx = e.fx || 'slash';
    const c = { slash: '#ffffff', claw: '#ffffff', bite: '#ffffff', punch: '#ffe0a0', bigpunch: '#ffb070', steelpunch: '#d8e8ff', aura: '#4aa8ff', peck: '#ffffff', bonehit: '#f4ecd8', tail: col(e.el), dragonclaw: '#9a7aff', firefang: '#ff7a2a', icepunch: '#bff4ff', crosschop: '#ff9a5a' }[fx] || col(e.el);
    const grp = new THREE.Group();
    grp.position.set(e.x, 0.75, e.y);
    grp.rotation.set(0, -e.angle, 0);
    const n = fx === 'claw' || fx === 'dragonclaw' ? 3 : fx === 'bite' || fx === 'firefang' ? 2 : 1;
    const arcs = [];
    if (fx === 'punch' || fx === 'bigpunch' || fx === 'steelpunch' || fx === 'aura' || fx === 'peck' || fx === 'icepunch') {
      const s = sprite(c, fx === 'bigpunch' ? 2.2 : 1.4, 2);
      grp.add(s); arcs.push(s);
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(G.coneSolid, addMat(c, 0.9)); m.rotation.z = (i / 4) * TAU; m.position.set(0.1, 0, 0); grp.add(m); arcs.push(m); m.userData.a = (i / 4) * TAU + PI / 4; }
      add(grp, 0.2, (ev, k) => { for (const m of arcs) { if (m.isSprite) { m.material.opacity = 1 - k; m.scale.setScalar((fx === 'bigpunch' ? 2.2 : 1.4) * (0.6 + k)); } else { const a = m.userData.a; m.position.set(0.15, Math.sin(a) * 0.4 * (0.3 + k), Math.cos(a) * 0.4 * (0.3 + k)); m.rotation.set(a, 0, 0); m.scale.set(0.05, 0.3 * (1 - k), 0.05); m.material.opacity = 1 - k; } } });
    } else {
      for (let i = 0; i < n; i++) {
        const m = new THREE.Mesh(G.arc, addMat(new THREE.Color(c).multiplyScalar(1.6), 1));
        const r = (e.len || 1.9) * 0.55;
        m.scale.set(r, r, r * 1.4);
        m.position.set(-0.6, (i - (n - 1) / 2) * 0.22, 0);
        if (fx === 'bite' || fx === 'firefang') { m.rotation.set(PI / 2, 0, i ? PI * 0.1 : PI * 1.1); m.position.set(0, 0, 0); m.scale.setScalar(0.5); }
        else m.rotation.set(PI / 2 + (e.flip ? 0.5 : -0.5), 0, -PI * 0.45);
        grp.add(m); arcs.push(m);
      }
      add(grp, 0.22, (ev, k) => { for (const m of arcs) { m.material.opacity = 1 - k; if (fx === 'bite' || fx === 'firefang') m.position.y = (m === arcs[0] ? 1 : -1) * 0.25 * (1 - k); else m.rotation.y = (e.flip ? -1 : 1) * (k - 0.5) * 1.6; } });
    }
    if (fx === 'firefang') burst(g, e.x, e.y, 'fire', 8, 3);
    if (fx === 'icepunch') burst(g, e.x, e.y, 'ice', 8, 3);
    if (fx === 'aura') burst(g, e.x, e.y, 'water', 6, 3, { colors: ['#4aa8ff', '#bfe8ff'] });
  };
  H.cone = (g, e) => {
    const spec = CONE[e.fx] || CONE[e.el] || CONE.wind;
    const o = coneMesh(spec);
    o.position.set(e.x + Math.cos(e.angle) * 0.3, 0.6, e.y + Math.sin(e.angle) * 0.3);
    o.rotation.set(0, -e.angle, 0);
    const rr = Math.tan(e.half) * e.len;
    add(o, 0.35, (ev, k) => {
      const L = e.len * Math.min(1, k * 4);
      o.userData.outer.scale.set(L, rr * Math.min(1, k * 4), rr * 0.5);
      o.userData.inner.scale.set(L * 0.8, rr * 0.5, rr * 0.3);
      o.userData.outer.material.opacity = 0.55 * (1 - k); o.userData.inner.material.opacity = 0.45 * (1 - k);
      o.userData.tex.offset.x -= 0.08;
    });
    const P = pal(spec[2]);
    for (let i = 0; i < (Q.cheap ? 10 : 22); i++) {
      const a = e.angle + U.rand(-e.half, e.half), sp = U.rand(e.len * 2, e.len * 3.2);
      g.particle({ x: e.x + Math.cos(a) * 0.4, y: e.y + Math.sin(a) * 0.4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, h: U.rand(0.1, 0.6), drag: 0.95, color: U.pick(P), life: 0.4, size: U.rand(0.12, 0.26) });
    }
    if (e.fx === 'sound' || e.fx === 'sing' || e.fx === 'buzz') for (let i = 0; i < 3; i++) setTimeout(() => waveArc(e, i), i * 70);
  };
  function waveArc(e, i) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 4, 24, e.half * 2), addMat('#ffffff', 0.9));
    m.userData.ownGeo = true;
    m.rotation.set(-PI / 2, 0, -e.angle - e.half);
    m.position.set(e.x, 0.6, e.y);
    add(m, 0.4, (ev, k) => { m.scale.setScalar(0.5 + k * e.len); m.material.opacity = 0.9 * (1 - k); });
  }
  H.beam = (g, e) => {
    const spec = BEAM[e.fx] || BEAM[e.el] || BEAM.solar;
    const o = beamMesh(spec);
    add(o, e.life || 0.45, (ev, k) => {
      const kk = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
      placeBeam(o, e.x, e.y, e.angle, e.len, e.width * (spec.w || 1) * (e.big ? 1.3 : 1), g.clock, Math.max(0.05, kk));
      o.userData.outer.material.opacity = 0.8 * kk; o.userData.inner.material.opacity = kk;
      if (spec.rainbow) o.userData.outer.material.color.setHSL((g.clock * 2) % 1, 0.8, 0.7);
    });
    const ex = e.x + Math.cos(e.angle) * e.len, ey = e.y + Math.sin(e.angle) * e.len;
    flash(ex, ey, 0.75, spec.edge, e.width * 3, 0.3);
    burst(g, ex, ey, e.el, 14, 5, { h: 0.6, up: 3 });
    if (e.fx === 'electric') for (let i = 0; i < 3; i++) { const d = U.rand(1, e.len); bolt(e.x + Math.cos(e.angle) * d, e.y + Math.sin(e.angle) * d, '#ffe030', 0.2, { top: 1.4, w: 0.04 }); }
  };
  H.cast = (g, e) => {
    if (!e.f) return;
    const f = e.f;
    flash(f.x + Math.cos(f.aim) * 0.6, f.y + Math.sin(f.aim) * 0.6, 0.75, pal(e.el)[0], 0.9, 0.12);
  };
  H.dash = (g, e) => {
    const f = e.f;
    ring(f.x, f.y, 1.2, col(e.el), 0.3);
    burst(g, f.x, f.y, e.el, 10, 3, { up: 2 });
  };
  H.teleport = (g, e) => {
    const m = new THREE.Mesh(G.cyl, addMat('#ff9ad8', 0.7, noiseTex));
    m.position.set(e.x, 1.2, e.y);
    add(m, 0.35, (ev, k) => { m.scale.set(0.7 * (1 - k * 0.6), 2.4 * (1 - k * 0.3), 0.7 * (1 - k * 0.6)); m.material.opacity = 0.7 * (1 - k); });
    ring(e.x, e.y, 1.3, '#ff9ad8', 0.35);
    burst(g, e.x, e.y, 'psychic', 12, 2, { up: 4 });
  };
  H.darkblink = (g, e) => { ring(e.x, e.y, 1.4, '#6a3a7a', 0.35); burst(g, e.x, e.y, 'dark', 14, 3, { up: 3 }); };
  H.shadowblink = (g, e) => { sphereBlast(e.x, e.y, 1.4, '#5a2a9a', 0.4, 0.6); burst(g, e.x, e.y, 'ghost', 18, 3, { up: 3 }); };

  // ondas em volta (slam) e marcas no chão (strike): o visual depende do fx
  H.nova = (g, e) => { ring(e.x, e.y, e.r, col(e.el), 0.4); disc(e.x, e.y, e.r, col(e.el), 0.3, 0.35); burst(g, e.x, e.y, e.el, 18, e.r * 2.5, { h: 0.4, up: 2 }); };
  H.quake = (g, e) => {
    cracks(e.x, e.y, e.r, e.i);
    ring(e.x, e.y, e.r, '#e2bf65', 0.45, { op: 0.7 });
    debris(e.x, e.y, Q.cheap ? 4 : 8, '#9a8460', { r: e.r * 0.8, speed: 3 });
    burst(g, e.x, e.y, 'ground', Q.cheap ? 10 : 22, e.r * 2, { h: 0.1, up: 3, grav: 6, colors: ['#c8a878', '#a8875a', '#e2cfa0'], smax: 0.28, life: 0.8 });
  };
  H.firequake = (g, e) => { H.quake(g, e); ring(e.x, e.y, e.r, '#ff7a2a', 0.5); burst(g, e.x, e.y, 'fire', 16, 4, { up: 3 }); };
  H.splash = H.surf = (g, e) => {
    const m = new THREE.Mesh(G.cyl, addMat('#7ac8ff', 0.7, noiseTex));
    m.position.set(e.x, 0.5, e.y);
    add(m, 0.6, (ev, k) => { const r = e.r * (0.25 + k * 0.85); m.scale.set(r, 1.2 * Math.sin(k * PI) + 0.1, r); m.material.opacity = 0.75 * (1 - k); });
    ring(e.x, e.y, e.r, '#e8f8ff', 0.6);
    for (let i = 0; i < (Q.cheap ? 16 : 36); i++) { const a = Math.random() * TAU, d = U.rand(0.3, 1) * e.r; g.particle({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, h: 0.1, vh: U.rand(3, 7), grav: 14, color: U.pick(PAL.water), life: 0.7, size: U.rand(0.12, 0.24) }); }
  };
  H.explode = (g, e) => {
    sphereBlast(e.x, e.y, e.r * 0.9, '#ffb347', 0.5, 0.5);
    sphereBlast(e.x, e.y, e.r * 0.6, '#ffffff', 0.25, 0.6);
    ring(e.x, e.y, e.r * 1.2, '#ffd36b', 0.5);
    flash(e.x, e.y, 1, '#ffd36b', e.r * 4, 0.35);
    debris(e.x, e.y, Q.cheap ? 3 : 6, '#4a3a2a', { r: 0.5 });
    burst(g, e.x, e.y, 'fire', Q.cheap ? 16 : 34, e.r * 3, { up: 6, life: 0.7 });
    smoke(g, e.x, e.y, e.r, '#6a6060');
  };
  function smoke(g, x, y, r, c) {
    for (let i = 0; i < (Q.cheap ? 5 : 10); i++) {
      const m = new THREE.Mesh(G.lowSphere, new THREE.MeshToonMaterial({ color: c, transparent: true, opacity: 0.55, depthWrite: false }));
      const a = Math.random() * TAU, d = U.rand(0, r * 0.8), s = U.rand(0.35, 0.7);
      m.position.set(x + Math.cos(a) * d, 0.4, y + Math.sin(a) * d);
      const vy = U.rand(0.6, 1.4);
      add(m, U.rand(0.8, 1.3), (ev, k, dt) => { m.position.y += vy * dt; m.scale.setScalar(s * (0.6 + k)); m.material.opacity = 0.55 * (1 - k); });
    }
  }
  H.smoke = (g, e) => smoke(g, e.x, e.y, e.r || 2, '#8a7a9a');
  H.sludge = (g, e) => { disc(e.x, e.y, e.r, '#9a3ad0', 0.8, 0.5); sphereBlast(e.x, e.y, e.r * 0.7, '#b35bd6', 0.4, 0.3); burst(g, e.x, e.y, 'poison', 24, e.r * 2.5, { up: 5, grav: 12, life: 0.7 }); smoke(g, e.x, e.y, e.r * 0.6, '#8a4aa8'); };
  H.icenova = (g, e) => { ring(e.x, e.y, e.r, '#bff4ff', 0.6); disc(e.x, e.y, e.r, '#8ee8f0', 1, 0.4); spikes(e.x, e.y, e.r * 0.85, Q.cheap ? 8 : 16, '#bff4ff', 1.3, { glow: false, op: 0.85, geo: G.ice, h: 0.9, w: 1.4 }); burst(g, e.x, e.y, 'ice', 30, e.r * 2.5, { up: 4 }); };
  H.sound = (g, e) => { for (let i = 0; i < 4; i++) setTimeout(() => ring(e.x, e.y, e.r, '#ffffff', 0.4, { h: 0.6 }), i * 70); flash(e.x, e.y, 0.8, '#ffffff', 3, 0.2); };
  H.fairy = H.fairynova = (g, e) => { ring(e.x, e.y, e.r, '#ff9ad8', 0.5); flash(e.x, e.y, 1, '#ffd0ec', e.r * 2.5, 0.4); sparkles(g, e.x, e.y, e.r, PAL.fairy, 26); };
  H.slashes = (g, e) => { for (let i = 0; i < 3; i++) H.melee(g, { x: e.x + U.rand(-1, 1), y: e.y + U.rand(-1, 1), angle: Math.random() * TAU, len: e.r, fx: 'slash', flip: i % 2, el: e.el }); };
  H.punches = (g, e) => { for (let i = 0; i < 2; i++) H.melee(g, { x: e.x + U.rand(-1, 1), y: e.y + U.rand(-1, 1), angle: Math.random() * TAU, fx: 'bigpunch', el: e.el }); ring(e.x, e.y, e.r, '#ffb070', 0.3); };
  H.outrage = (g, e) => { ring(e.x, e.y, e.r, '#7a5cff', 0.35); flash(e.x, e.y, 0.8, '#9a7aff', 3, 0.25); burst(g, e.x, e.y, 'dragon', 16, 5, { up: 3 }); };
  H.bonespin = (g, e) => { ring(e.x, e.y, e.r, '#f4ecd8', 0.3); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + g.clock * 8; burst(g, e.x + Math.cos(a) * e.r * 0.7, e.y + Math.sin(a) * e.r * 0.7, 'ground', 3, 2); } };
  H.ghostnova = (g, e) => { sphereBlast(e.x, e.y, e.r, '#9a6aff', 0.6, 0.4); ring(e.x, e.y, e.r, '#c8a0ff', 0.6); burst(g, e.x, e.y, 'ghost', 30, e.r * 2, { up: 5 }); burst(g, e.x, e.y, 'fire', 16, e.r * 2, { up: 5, colors: ['#9a6aff', '#c8a0ff'] }); };
  H.eruption = (g, e) => { H.explode(g, e); spikes(e.x, e.y, e.r * 0.8, Q.cheap ? 6 : 12, '#ff6a1a', 0.9, { glow: true, h: 2.2, w: 1.1 }); };
  H.firepillar = (g, e) => fireStar(g, e.x, e.y, e.r);
  H.roots = (g, e) => { spikes(e.x, e.y, e.r, Q.cheap ? 7 : 12, '#4a8a3a', 1.2, { h: 1.3, w: 0.8 }); burst(g, e.x, e.y, 'grass', 16, 3, { up: 4 }); cracks(e.x, e.y, e.r, 0); };
  H.petal = (g, e) => { sparkles(g, e.x, e.y, e.r, ['#ff8ab0', '#ffd0e0', '#ffffff'], 20); ring(e.x, e.y, e.r, '#ff8ab0', 0.35); };
  H.icenova = H.icenova;

  // golpes que caem num ponto: aviso (sem "Hit") e impacto ("...Hit")
  H.thunder = (g, e) => { for (let i = 0; i < (e.pulses || 1); i++) setTimeout(() => cloud(e.x, e.y, e.r, e.warn), i * 10); };
  H.thunderHit = (g, e) => { bolt(e.x, e.y, '#ffe030', 0.35, { w: e.big ? 0.14 : 0.1 }); bolt(e.x + U.rand(-0.6, 0.6), e.y + U.rand(-0.6, 0.6), '#fff27a', 0.25, { w: 0.05 }); flash(e.x, e.y, 0.6, '#fff27a', e.r * 3, 0.3); ring(e.x, e.y, e.r, '#fff27a', 0.4); burst(g, e.x, e.y, 'electric', 26, 6, { up: 4 }); };
  H.meteor = H.dracometeor = H.moonfall = H.steelrain = H.rocks = H.bones = H.hail = H.icicle = H.blizzard = (g, e) => fallers(g, e);
  H.strike = (g, e) => {};
  H.meteorHit = (g, e) => { H.explode(g, Object.assign({}, e, { r: e.r * 0.8 })); cracks(e.x, e.y, e.r, 0); };
  H.dracometeorHit = (g, e) => { sphereBlast(e.x, e.y, e.r * 0.7, '#8a6aff', 0.4, 0.4); ring(e.x, e.y, e.r * 0.9, '#c0a0ff', 0.45); burst(g, e.x, e.y, 'dragon', 20, 5, { up: 5 }); debris(e.x, e.y, 3, '#5a4a8a'); };
  H.moonfallHit = H.moonHit = (g, e) => { sphereBlast(e.x, e.y, e.r * 0.9, '#ffd0f0', 0.5, 0.5); ring(e.x, e.y, e.r, '#ff9ad8', 0.5); sparkles(g, e.x, e.y, e.r, PAL.fairy, 30); };
  H.steelrainHit = (g, e) => { burst(g, e.x, e.y, 'steel', 16, 5, { up: 4 }); ring(e.x, e.y, e.r, '#d8e0f0', 0.3); };
  H.rocksHit = (g, e) => { debris(e.x, e.y, Q.cheap ? 3 : 6, '#9a8a6a', { r: e.r * 0.5 }); ring(e.x, e.y, e.r, '#c4a75a', 0.35); burst(g, e.x, e.y, 'rock', 14, 4, { up: 3 }); };
  H.bonesHit = (g, e) => { ring(e.x, e.y, e.r, '#f4ecd8', 0.35); burst(g, e.x, e.y, 'ground', 12, 4, { up: 3 }); };
  H.hailHit = (g, e) => { spikes(e.x, e.y, e.r * 0.4, 3, '#bff4ff', 0.6, { geo: G.ice, op: 0.85, h: 0.5 }); burst(g, e.x, e.y, 'ice', 12, 3, { up: 2 }); };
  H.icicleHit = (g, e) => { spikes(e.x, e.y, e.r * 0.6, Q.cheap ? 5 : 9, '#bff4ff', 1.0, { geo: G.coneSolid, op: 0.9, h: 1.6, w: 1.2 }); ring(e.x, e.y, e.r, '#bff4ff', 0.4); burst(g, e.x, e.y, 'ice', 20, 4, { up: 4 }); };
  H.blizzardHit = (g, e) => { spikes(e.x, e.y, e.r * 0.8, Q.cheap ? 8 : 14, '#d8f8ff', 1.3, { geo: G.ice, op: 0.85, h: 0.9, w: 1.3 }); disc(e.x, e.y, e.r, '#bff4ff', 1.2, 0.5); burst(g, e.x, e.y, 'ice', 30, 5, { up: 4 }); };
  H.spikes = (g, e) => {};
  H.spikesHit = (g, e) => { spikes(e.x, e.y, e.r, Q.cheap ? 5 : 9, '#a89070', 1.0, { h: 1.4 }); debris(e.x, e.y, 3, '#9a8a6a', { r: 0.4 }); cracks(e.x, e.y, e.r, 0); };
  H.roots = H.roots;
  H.rootsHit = (g, e) => H.roots(g, e);
  H.psystrike = (g, e) => {};
  H.psystrikeHit = H.futuresightHit = (g, e) => { const m = new THREE.Mesh(G.sphere, addMat('#ff6fb0', 0.6)); m.position.set(e.x, 0.8, e.y); add(m, 0.6, (ev, k) => { m.scale.set(e.r * (0.6 + k * 0.5), 1.4 * (1 - k) + 0.2, e.r * (0.6 + k * 0.5)); m.material.opacity = 0.6 * (1 - k); }); ring(e.x, e.y, e.r, '#ffb0d8', 0.6); burst(g, e.x, e.y, 'psychic', 26, 3, { up: 6, grav: 2 }); };
  H.futuresight = (g, e) => { const m = new THREE.Mesh(G.torus, addMat('#ff6fb0', 0.8)); m.rotation.x = PI / 2; m.position.set(e.x, 3, e.y); add(m, e.warn || 1.3, (ev, k) => { m.scale.setScalar(e.r * (1 - k * 0.6)); m.position.y = 3 - k * 2.6; m.rotation.z += 0.1; }); };
  H.ghostfire = H.darkfire = (g, e) => {};
  H.ghostfireHit = (g, e) => { fireStar(g, e.x, e.y, e.r, '#9a6aff'); };
  H.darkfireHit = (g, e) => { fireStar(g, e.x, e.y, e.r * 0.9, '#ff6a1a'); burst(g, e.x, e.y, 'dark', 16, 4, { up: 4 }); };
  H.hurricane = (g, e) => {};
  H.hurricaneHit = (g, e) => tornado(g, e.x, e.y, e.r, 0.6);
  H.powder = (g, e) => {};
  H.powderHit = (g, e) => { smoke(g, e.x, e.y, e.r, '#c8a0f0'); sparkles(g, e.x, e.y, e.r, ['#e0c0ff', '#ffffff', '#b35bd6'], 26); };
  H.fireblastHit = (g, e) => { fireStar(g, e.x, e.y, e.r); H.explode(g, Object.assign({}, e, { r: e.r * 0.7 })); };
  H.shadowHit = (g, e) => { sphereBlast(e.x, e.y, e.r, '#5a2a9a', 0.5, 0.5); ring(e.x, e.y, e.r, '#9a6ff0', 0.5); burst(g, e.x, e.y, 'ghost', 30, 5, { up: 4 }); };
  H.smokeHit = H.smoke;

  // pedras/gelo/ossos/meteoros caindo do céu, cronometrados para cair junto com o golpe
  function fallers(g, e) {
    const fx = e.type;
    const n = e.pulses || 1;
    for (let i = 0; i < n; i++) {
      const delay = (e.warn || 0.7) + i * (e.gap || 0.3);
      const fall = Math.min(0.55, delay);
      const start = delay - fall;
      const jx = n > 1 && i > 0 ? U.rand(-e.r * 0.35, e.r * 0.35) : 0, jy = n > 1 && i > 0 ? U.rand(-e.r * 0.35, e.r * 0.35) : 0;
      const x = e.x + jx, y = e.y + jy;
      let obj;
      const big = fx === 'meteor' ? 0.9 : fx === 'moonfall' ? 1.1 : fx === 'dracometeor' ? 0.45 : fx === 'blizzard' ? 0.5 : fx === 'icicle' ? 0.6 : fx === 'hail' ? 0.25 : 0.4;
      if (fx === 'moonfall') obj = new THREE.Mesh(G.sphere, addMat('#ffe8f8', 0.95));
      else if (fx === 'dracometeor') obj = new THREE.Mesh(G.sphere, addMat('#a08aff', 1));
      else if (fx === 'steelrain') obj = new THREE.Mesh(G.coneSolid, solidMat('#c8d0e0'));
      else if (fx === 'bones') obj = new THREE.Mesh(G.box, solidMat('#f4ecd8'));
      else if (fx === 'icicle' || fx === 'hail' || fx === 'blizzard') obj = new THREE.Mesh(fx === 'icicle' ? G.coneSolid : G.ice, new THREE.MeshToonMaterial({ color: '#d8f8ff', transparent: true, opacity: 0.85, emissive: '#5ac8ff', emissiveIntensity: 0.3 }));
      else obj = new THREE.Mesh(G.rock, solidMat(fx === 'meteor' ? '#8a90a8' : '#9a8a6a'));
      const grp = new THREE.Group();
      grp.add(obj);
      if (fx === 'meteor' || fx === 'dracometeor') grp.add(sprite(fx === 'meteor' ? '#ff8a3a' : '#8a6aff', big * 3, 1.4));
      if (fx === 'bones') obj.scale.set(0.12, 0.7, 0.12); else if (fx === 'icicle' || fx === 'steelrain') obj.scale.set(big * 0.4, big * 2, big * 0.4); else obj.scale.setScalar(big);
      if (fx === 'icicle' || fx === 'steelrain') obj.rotation.x = PI;
      grp.visible = false;
      const sx = fx === 'meteor' || fx === 'dracometeor' ? -4 : 0;
      add(grp, delay + 0.02, (ev, k) => {
        const tt = ev.t - start;
        if (tt < 0) return;
        grp.visible = true;
        const q = Math.min(1, tt / fall);
        grp.position.set(x + sx * (1 - q), 0.3 + 10 * (1 - q * q), y);
        obj.rotation.y += 0.2;
        if ((fx === 'meteor' || fx === 'dracometeor') && Math.random() < 0.8) g.particle({ x: grp.position.x, y, h: grp.position.y - 0.4, color: U.pick(fx === 'meteor' ? PAL.fire : PAL.dragon), life: 0.4, size: big * 0.5 });
      });
    }
    if (fx === 'blizzard' || fx === 'hail') snowfall(g, e.x, e.y, e.r, (e.warn || 0.7) + n * (e.gap || 0.3));
  }
  function cloud(x, y, r, warn) {
    const grp = new THREE.Group();
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(G.lowSphere, new THREE.MeshToonMaterial({ color: '#4a4a5a', transparent: true, opacity: 0.8, depthWrite: false })); m.position.set(U.rand(-r * 0.6, r * 0.6), U.rand(-0.2, 0.2), U.rand(-r * 0.4, r * 0.4)); m.scale.setScalar(U.rand(0.6, 1.1)); grp.add(m); }
    grp.position.set(x, 6.5, y);
    add(grp, (warn || 0.7) + 0.4, (e, k) => { grp.children.forEach((m) => { m.material.opacity = 0.8 * Math.min(1, k * 4) * (k > 0.85 ? (1 - k) / 0.15 : 1); }); });
  }
  function snowfall(g, x, y, r, dur) {
    const n = Q.cheap ? 20 : 50;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r;
      g.particle({ x: x + Math.cos(a) * d + 1, y: y + Math.sin(a) * d, vx: -2, vy: 0, h: U.rand(2, 6), vh: -6, color: U.pick(['#ffffff', '#d8f8ff']), life: U.rand(0.5, dur), size: U.rand(0.06, 0.12), drag: 1 });
    }
  }
  function sparkles(g, x, y, r, colors, n) {
    for (let i = 0; i < (Q.cheap ? n / 2 : n); i++) {
      const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r;
      g.particle({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, h: U.rand(0, 1.2), vh: U.rand(0.5, 2.5), color: U.pick(colors), life: U.rand(0.4, 0.9), size: U.rand(0.06, 0.15) });
    }
  }
  function tornado(g, x, y, r, life) {
    const m = new THREE.Mesh(G.cone, addMat('#e8f4ff', 0.45, noiseTex));
    m.rotation.x = PI;
    m.position.set(x, 1.6, y);
    add(m, life, (e, k) => { m.scale.set(r * 0.8, 3.2, r * 0.8); m.rotation.y += 0.35; m.material.opacity = 0.5 * Math.sin(k * PI); });
    for (let i = 0; i < (Q.cheap ? 8 : 18); i++) { const a = Math.random() * TAU; g.particle({ x: x + Math.cos(a) * r * 0.6, y: y + Math.sin(a) * r * 0.6, vx: -Math.sin(a) * 6, vy: Math.cos(a) * 6, h: U.rand(0, 2.5), vh: 1.5, color: U.pick(PAL.flying), life: 0.5, size: 0.12 }); }
  }
  // "大": a Explosão de Fogo do anime abre em cinco braços de chama
  function fireStar(g, x, y, r, color) {
    const grp = new THREE.Group();
    grp.position.set(x, 0.2, y);
    const arms = [[0, 1], [PI * 0.5, 1], [-PI * 0.5, 1], [PI * 0.82, 0.9], [-PI * 0.82, 0.9]];
    const c1 = color || '#ff6a1a';
    for (const [a, l] of arms) {
      const m = new THREE.Mesh(G.coneSolid, addMat(new THREE.Color(c1).multiplyScalar(1.4), 0.9));
      const hm = new THREE.Mesh(G.coneSolid, addMat(new THREE.Color(color ? '#e0d0ff' : '#ffe08a').multiplyScalar(1.3), 0.9));
      const arm = new THREE.Group();
      arm.rotation.z = a;
      arm.add(m, hm);
      arm.userData.l = l;
      grp.add(arm);
    }
    grp.add(sprite(c1, r * 2.5, 1.5));
    const pillar = new THREE.Mesh(G.cyl, addMat(c1, 0.6, noiseTex));
    grp.add(pillar);
    add(grp, 0.85, (e, k, dt, cam) => {
      if (cam) { grp.quaternion.copy(cam.quaternion); }
      const grow = Math.min(1, k * 5), fade = k > 0.55 ? (1 - k) / 0.45 : 1;
      grp.children.forEach((arm) => {
        if (!arm.userData.l) return;
        const L = r * 0.9 * arm.userData.l * grow;
        arm.children[0].scale.set(r * 0.22, L, r * 0.22); arm.children[0].position.set(0, L * 0.5 + 0.6, 0);
        arm.children[1].scale.set(r * 0.11, L * 0.8, r * 0.11); arm.children[1].position.set(0, L * 0.4 + 0.6, 0);
        arm.children[0].rotation.x = PI; arm.children[1].rotation.x = PI;
        arm.children[0].material.opacity = 0.9 * fade; arm.children[1].material.opacity = 0.9 * fade;
      });
      pillar.visible = false;
      grp.position.y = 0.9;
    }, { face: true });
    for (let i = 0; i < (Q.cheap ? 14 : 30); i++) { const a = Math.random() * TAU, d = U.rand(0, r); g.particle({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, h: 0.1, vh: U.rand(2, 6), color: U.pick(color ? PAL.ghost : PAL.fire), life: 0.7, size: U.rand(0.15, 0.35) }); }
    ring(x, y, r, c1, 0.5);
  }
  // rachaduras no chão (somem devagar)
  function cracks(x, y, r, seed) {
    const grp = new THREE.Group();
    grp.position.set(x, 0.045, y);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (seed || 0) + U.rand(-0.3, 0.3);
      let px = 0, pz = 0;
      const segs = 4;
      for (let s = 0; s < segs; s++) {
        const len = r / segs * U.rand(0.7, 1.2), aa = a + U.rand(-0.5, 0.5);
        const m = new THREE.Mesh(G.box, new THREE.MeshBasicMaterial({ color: '#2a1e14', transparent: true, opacity: 0.85, depthWrite: false }));
        m.scale.set(len, 0.01, 0.07 * (1 - s / segs) + 0.02);
        m.position.set(px + Math.cos(aa) * len / 2, 0, pz + Math.sin(aa) * len / 2);
        m.rotation.y = -aa;
        grp.add(m);
        px += Math.cos(aa) * len; pz += Math.sin(aa) * len;
      }
    }
    add(grp, 2.2, (e, k) => { const op = k > 0.6 ? (1 - k) / 0.4 : 1; grp.children.forEach((m) => { m.material.opacity = 0.85 * op; }); });
  }

  // campos que ficam no chão
  H.field = (g, e) => {
    const fx = e.fx || 'toxic';
    const spec = {
      toxic: ['#9a4ad0', 'poison'], web: ['#f4f4f4', 'bug'], fire: ['#ff6a1a', 'fire'], firespin: ['#ff6a1a', 'fire'], sand: ['#d8b070', 'ground'], whirlpool: ['#41a6ff', 'water'],
      petal: ['#ff8ab0', 'grass'], blessing: ['#ffd0ec', 'fairy'], wispfield: ['#9a6aff', 'ghost'], smoke: ['#8a7a9a', 'poison'], grassy: ['#53d162', 'grass'],
    }[fx] || [col(e.el), e.el];
    const grp = new THREE.Group();
    grp.position.set(e.x, 0.06, e.y);
    const rg = new THREE.Mesh(G.ring, addMat(spec[0], 0.6));
    rg.rotation.x = -PI / 2; rg.scale.setScalar(e.r);
    grp.add(rg);
    let spin = null;
    if (fx === 'whirlpool' || fx === 'firespin' || fx === 'sand') {
      spin = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 4, 40, PI * 1.5), addMat(spec[0], 0.8));
      spin.userData.ownGeo = true;
      spin.rotation.x = -PI / 2;
      grp.add(spin);
    }
    if (fx === 'web') {
      for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(G.box, new THREE.MeshBasicMaterial({ color: '#f4f4f4', transparent: true, opacity: 0.7 })); m.scale.set(e.r * 2, 0.01, 0.03); m.rotation.y = (i / 6) * PI; grp.add(m); }
      for (let i = 1; i <= 3; i++) { const m = new THREE.Mesh(G.ring, new THREE.MeshBasicMaterial({ color: '#f4f4f4', transparent: true, opacity: 0.6, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.scale.setScalar(e.r * i / 3.2); grp.add(m); }
    }
    const follow = e.f && (fx === 'petal' || fx === 'blessing');
    add(grp, e.life, (ev, k, dt) => {
      if (follow && e.f && !e.f.dead) grp.position.set(e.f.x, 0.06, e.f.y);
      const fade = Math.min(1, k * 8, (1 - k) * 6);
      rg.material.opacity = 0.6 * fade;
      if (spin) { spin.rotation.z += dt * 5; spin.scale.setScalar(e.r * (0.6 + 0.3 * Math.sin(g.clock * 3))); spin.material.opacity = 0.8 * fade; }
      const px = grp.position.x, py = grp.position.z;
      const rate = Q.cheap ? 0.35 : 0.8;
      if (Math.random() < rate) {
        const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * e.r;
        const P = pal(spec[1]);
        if (fx === 'toxic' || fx === 'smoke') g.particle({ x: px + Math.cos(a) * d, y: py + Math.sin(a) * d, h: U.rand(0, 0.4), vh: 0.5, color: U.pick(P), life: 1, size: U.rand(0.25, 0.45) });
        else if (fx === 'whirlpool' || fx === 'sand' || fx === 'firespin' || fx === 'petal') g.particle({ x: px + Math.cos(a) * d, y: py + Math.sin(a) * d, vx: -Math.sin(a) * 4, vy: Math.cos(a) * 4, h: U.rand(0, 1), vh: fx === 'petal' ? 0.6 : 1.2, color: U.pick(fx === 'petal' ? ['#ff8ab0', '#ffd0e0', '#ffffff'] : P), life: 0.6, size: U.rand(0.1, 0.2) });
        else if (fx !== 'web') g.particle({ x: px + Math.cos(a) * d, y: py + Math.sin(a) * d, h: U.rand(0, 0.3), vh: U.rand(1, 2), color: U.pick(P), life: 0.7, size: U.rand(0.1, 0.2) });
      }
    });
  };

  // defensivas e reforços
  H.guard = (g, e) => {
    const f = e.f;
    const c = { heal: '#7dff9a', moonlight: '#ffe8ff', harden: '#e0e8ff', protect: '#7dffb0', detect: '#ffffff', reflect: '#ff9ad8', haste: '#cfe6ff', agility: '#cfe6ff', power: '#ff5a3a', swords: '#e0e8ff', howl: '#ff7a3a', shield: '#bfffb0', rest: '#9ad8ff', fade: '#ffffff', shed: '#e0c0ff', sandstorm: '#d8b070', spikesguard: '#d8b070', smokescreen: '#8a7a9a' }[e.fx] || '#ffffff';
    ring(f.x, f.y, 1.5, c, 0.45);
    if (e.fx === 'heal' || e.fx === 'moonlight' || e.fx === 'rest') { sparkles(g, f.x, f.y, 0.9, [c, '#ffffff'], 24); const m = new THREE.Mesh(G.cyl, addMat(c, 0.5, noiseTex)); m.position.set(f.x, 1.2, f.y); add(m, 0.7, (ev, k) => { m.scale.set(0.8, 2.4, 0.8); m.material.opacity = 0.5 * (1 - k); m.position.set(f.x, 1.2, f.y); }); }
    else if (e.fx === 'swords') { for (let i = 0; i < 4; i++) { const sw = new THREE.Mesh(G.coneSolid, addMat('#e0e8ff', 0.9)); const a0 = (i / 4) * TAU; add(sw, 0.9, (ev, k) => { const a = a0 + k * 6; sw.position.set(f.x + Math.cos(a) * 1, 1.3 + k * 0.5, f.y + Math.sin(a) * 1); sw.scale.set(0.08, 0.6, 0.08); sw.rotation.set(PI, 0, 0); sw.material.opacity = 0.9 * (1 - k); }); } }
    else if (e.fx === 'power' || e.fx === 'howl') { flash(f.x, f.y, 0.8, c, 3, 0.5); burst(g, f.x, f.y, 'fire', 16, 2, { up: 4, colors: [c, '#ffd0a0'] }); }
    else if (e.fx === 'agility' || e.fx === 'haste') burst(g, f.x, f.y, 'flying', 14, 4, { up: 1 });
    else if (e.fx === 'smokescreen') smoke(g, f.x, f.y, 2.2, '#6a6a7a');
    else if (e.fx === 'sandstorm') tornado(g, f.x, f.y, 2.2, 0.9);
    else flash(f.x, f.y, 0.8, c, 2.4, 0.35);
  };
  H.counter = (g, e) => { flash(e.x, e.y, 0.8, '#ffb070', 3, 0.3); ring(e.x, e.y, 2, '#ffb070', 0.3); };
  H.freeze = (g, e) => {
    const t = e.tgt;
    const m = new THREE.Mesh(G.ice, new THREE.MeshToonMaterial({ color: '#c8f4ff', transparent: true, opacity: 0.55, emissive: '#5ac8ff', emissiveIntensity: 0.35, depthWrite: false }));
    add(m, e.dur || 1, (ev, k) => {
      if (!t || t.dead || !(t.s && t.s.frozen > 0)) { ev.t = ev.life; return; }
      m.position.set(t.x, 0.75, t.y);
      const sc = (t.def && t.def.scale) || 1;
      m.scale.set(0.8 * sc, 1.05 * sc, 0.8 * sc);
    });
    burst(g, e.x, e.y, 'ice', 14, 3, { up: 3 });
  };
  H.metronome = (g, e) => { if (e.f) { flash(e.f.x, e.f.y, 1.6, '#ffffff', 1.4, 0.3); sparkles(g, e.f.x, e.f.y, 0.6, PAL.fairy, 8); } };
  H.channel = () => {};
  H.evolve = () => {};

  // ------------------------------------------------------------------ golpes antigos (kits originais)
  function legacy(g) {
    for (const z of g.zones) {
      if (seenZones.has(z) || z.t < z.delay) continue;
      seenZones.add(z);
      const r = z.r || 2;
      switch (z.art) {
        case 'thunderMark': H.thunderHit(g, { x: z.x, y: z.y, r, big: true }); break;
        case 'explosion': H.fireblastHit(g, { x: z.x, y: z.y, r }); break;
        case 'quake': H.quake(g, { x: z.x, y: z.y, r, i: 0 }); break;
        case 'rockfall': H.rocksHit(g, { x: z.x, y: z.y, r }); debris(z.x, z.y, 3, '#9a8a6a'); break;
        case 'psychicMark': H.psystrikeHit(g, { x: z.x, y: z.y, r }); break;
        case 'nightmare': H.shadowHit(g, { x: z.x, y: z.y, r }); break;
        case 'sleepPowder': H.powderHit(g, { x: z.x, y: z.y, r }); break;
        case 'smoke': smoke(g, z.x, z.y, r, '#9a9aa0'); break;
        case 'fireRing': ring(z.x, z.y, r, '#ff7a2a', 0.5); burst(g, z.x, z.y, 'fire', 14, 3, { up: 3 }); break;
        case 'hurricane': tornado(g, z.x, z.y, r, z.life || 1.5); break;
        case 'shockwave': case 'psywave': ring(z.x, z.y, r, z.art === 'psywave' ? '#ff6fb0' : '#ffb070', 0.4); break;
        case 'whirl': tornado(g, z.x, z.y, r, 0.5); break;
        case 'waveCone': H.cone(g, { x: z.x, y: z.y, angle: z.angle, len: r, half: z.half, fx: 'electric', el: 'electric' }); break;
        case 'synthesis': sparkles(g, z.x, z.y, r, PAL.grass, 24); break;
        case 'sand': H.cone(g, { x: z.x, y: z.y, angle: z.angle || 0, len: r, half: z.half || 0.5, fx: 'sand', el: 'ground' }); break;
        default: break;
      }
    }
    for (const b of g.beams) {
      if (seenBeams.has(b)) continue;
      seenBeams.add(b);
      if (b.art === 'solar') H.beam(g, { x: b.x, y: b.y, angle: b.angle, len: b.len, width: b.width, fx: 'solar', el: 'grass', life: b.life, big: true });
      else if (b.art === 'psybeam') H.beam(g, { x: b.x, y: b.y, angle: b.angle, len: b.len, width: b.width, fx: 'psy', el: 'psychic', life: b.life });
      else if (b.art === 'vine') vine(b);
    }
  }
  function vine(b) {
    const o = b.owner;
    const pts = [new THREE.Vector3(o.x, 0.6, o.y), new THREE.Vector3((o.x + b.bx) / 2, 1.3, (o.y + b.by) / 2), new THREE.Vector3(b.bx, 0.5, b.by)];
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.06, 5, false), solidMat('#3f9a3a'));
    m.userData.ownGeo = true;
    add(m, b.life || 0.3, () => {});
  }

  // ------------------------------------------------------------------ quadro
  V.update = function (g, dt, camera) {
    if (!scene) return;
    if (g !== lastGame) {
      for (const e of live) kill(e);
      live.length = 0;
      for (const o of chanObjs.values()) scene.remove(o);
      chanObjs.clear();
      lastGame = g;
      lastId = 0;
    }
    // eventos novos
    for (const e of g.vfx) {
      if (e.id <= lastId) continue;
      lastId = e.id;
      const fn = H[e.type];
      if (fn) { try { fn(g, e); } catch (err) { console.warn('vfx', e.type, err); } }
      else if (e.type.endsWith('Hit')) H.nova(g, e);
    }
    legacy(g);
    for (let i = live.length - 1; i >= 0; i--) {
      const e = live[i];
      e.t += dt;
      const k = Math.min(1, e.t / e.life);
      if (e.update) e.update(e, k, dt, camera);
      if (e.t >= e.life) { kill(e); live.splice(i, 1); }
    }
    updateProjectiles(g);
    updateChannels(g);
  };
  V.count = () => live.length;
  V.debug = () => live.map((e) => [e.obj.type, +e.obj.position.x.toFixed(1), +e.obj.position.z.toFixed(1), e.life, +e.t.toFixed(2)]);
})(window.PR);
