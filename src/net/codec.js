// Transforma o estado da partida em JSON (servidor) e aplica de volta num jogo local (cliente).
// Roda igual no navegador e no servidor (Node), por isso é um script clássico que só usa window.PR.
//
// O servidor é a autoridade: ele simula a partida e manda "fotos" do estado ~30 vezes por segundo.
// Funções (onHit, trail...) não viajam: o cliente só desenha. Referências a lutadores, ao orb,
// a Pokémon e a golpes viram marcadores ($f, $o, $r) e são religadas do lado do cliente.
(function (PR) {
  const Net = (PR.Net = PR.Net || {});

  // campos que não vão para a rede
  const SKIP = new Set(['controller', 'intent', 'hitSet']);
  const MAX_DEPTH = 6;

  let tokens = null; // objeto fixo (Pokémon, golpe...) -> nome
  let byToken = null; // nome -> objeto
  function buildTokens() {
    tokens = new Map();
    byToken = new Map();
    const add = (obj, name) => { if (obj && typeof obj === 'object' && !tokens.has(obj)) { tokens.set(obj, name); byToken.set(name, obj); } };
    for (const def of PR.Characters.all()) {
      add(def, 'd:' + def.id);
      for (const slot in def.abilities) add(def.abilities[slot], 'a:' + def.id + ':' + slot);
      add(def.evo, 'e:' + def.id);
      add(def.passive, 'p:' + def.id);
    }
  }

  function num(v) {
    if (Number.isFinite(v)) return Math.round(v * 1000) / 1000;
    if (v === Infinity) return { $n: 1 };
    if (v === -Infinity) return { $n: -1 };
    return null;
  }

  function enc(v, g, depth) {
    if (v == null) return v;
    const t = typeof v;
    if (t === 'number') return num(v);
    if (t === 'string' || t === 'boolean') return v;
    if (t !== 'object') return undefined; // funções etc.
    const tok = tokens.get(v);
    if (tok) return { $r: tok };
    if (v.isFighter) return { $f: g.fighters.indexOf(v) };
    if (v === g.orb) return { $o: 1 };
    if (v instanceof Set || v instanceof Map) return undefined;
    if (depth > MAX_DEPTH) return undefined;
    if (Array.isArray(v)) return v.map((x) => { const e = enc(x, g, depth + 1); return e === undefined ? null : e; });
    const out = {};
    for (const k in v) {
      if (SKIP.has(k)) continue;
      const e = enc(v[k], g, depth + 1);
      if (e !== undefined) out[k] = e;
    }
    return out;
  }

  function encFighter(f, g) {
    const out = {};
    for (const k in f) {
      if (SKIP.has(k) || k === 'def' || k === 'name') continue;
      const e = enc(f[k], g, 1);
      if (e !== undefined) out[k] = e;
    }
    return out;
  }

  function dec(v, g) {
    if (v == null || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map((x) => dec(x, g));
    if ('$f' in v) return g.fighters[v.$f] || null;
    if ('$o' in v) return g.orb;
    if ('$r' in v) return byToken.get(v.$r) || null;
    if ('$n' in v) return v.$n > 0 ? Infinity : -Infinity;
    const out = {};
    for (const k in v) out[k] = dec(v[k], g);
    return out;
  }

  /** Estado completo da partida, pronto para JSON.stringify. */
  Net.snapshot = function (g) {
    if (!tokens) buildTokens();
    return {
      c: num(g.clock), st: g.state, sT: num(g.stateT), rd: g.round, rt: num(g.roundTime),
      sc: g.score.slice(), lw: g.lastRoundWinner, hs: num(g.hitstop), ring: num(g.ringR),
      orb: enc(Object.assign({}, g.orb), g, 0),
      caps: enc(g.capsules, g, 0),
      F: g.fighters.map((f) => encFighter(f, g)),
      P: enc(g.projectiles, g, 0),
      Z: enc(g.zones, g, 0),
      B: enc(g.beams, g, 0),
      D: enc(g.decoys, g, 0),
    };
  };

  /** Copia uma foto do servidor para o jogo local do cliente. */
  Net.apply = function (g, s) {
    if (!tokens) buildTokens();
    g.clock = s.c; g.state = s.st; g.stateT = s.sT; g.round = s.rd; g.roundTime = s.rt;
    g.score = s.sc; g.lastRoundWinner = s.lw; g.hitstop = s.hs; g.ringR = s.ring;
    Object.assign(g.orb, dec(s.orb, g));
    g.capsules = dec(s.caps, g);
    s.F.forEach((data, i) => {
      const f = g.fighters[i];
      if (!f) return;
      const shownX = f.x, shownY = f.y;
      Object.assign(f, dec(data, g));
      // a posição mostrada desliza até a do servidor (sem tranco a cada foto)
      f.netX = f.x; f.netY = f.y;
      if (shownX != null && Math.hypot(shownX - f.x, shownY - f.y) < 3) { f.x = shownX; f.y = shownY; }
    });
    g.projectiles = dec(s.P, g);
    g.zones = dec(s.Z, g);
    g.beams = dec(s.B, g);
    g.decoys = dec(s.D, g);
  };

  // ---------------------------------------------------------------- efeitos visuais
  // No servidor, partículas, textos e tremidas de câmera não ficam no estado: viram uma
  // lista de efeitos que vai junto com a foto e é refeita no cliente.
  Net.captureFx = function (g, out) {
    if (!tokens) buildTokens();
    g.text = (...a) => { out.push(['t', a.map((x) => (typeof x === 'number' ? num(x) : x))]); };
    g.burst = (...a) => { out.push(['b', a.map((x) => (typeof x === 'number' ? num(x) : x))]); };
    g.particle = (p) => { out.push(['p', enc(p, g, 0)]); };
    g.shakeCam = (a) => { out.push(['s', a]); };
  };

  Net.replayFx = function (g, fx) {
    for (const [k, a] of fx) {
      if (k === 't') g.text(...a);
      else if (k === 'b') g.burst(...a);
      else if (k === 'p') g.particle(dec(a, g));
      else if (k === 's') g.shakeCam(a);
    }
  };

  // ---------------------------------------------------------------- intenção (comandos)
  const SLOTS = ['m1', 'm2', 'space', 'q', 'e', 'r', 'evo'];

  /** Intenção do controle local -> mensagem curta. */
  Net.packIntent = function (it) {
    return {
      mx: num(it.mx || 0), my: num(it.my || 0), ax: num(it.aimX), ay: num(it.aimY),
      m1: it.m1 ? 1 : 0, ex: it.ex ? 1 : 0, p: it.pressed ? Array.from(it.pressed) : [],
    };
  };

  /** Mensagem do cliente -> intenção validada (o servidor não confia em nada que chega). */
  Net.unpackIntent = function (m) {
    const n = (v, lim) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(-lim, Math.min(lim, v)) : 0);
    let mx = n(m.mx, 1), my = n(m.my, 1);
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    const pressed = new Set();
    if (Array.isArray(m.p)) for (const s of m.p) if (SLOTS.includes(s)) pressed.add(s);
    return { mx, my, aimX: n(m.ax, 100), aimY: n(m.ay, 100), m1: !!m.m1, ex: !!m.ex, pressed };
  };
})(window.PR);
