// Som do jogo, todo sintetizado na hora com Web Audio (sem arquivos): cada tipo tem a sua "cara"
// (fogo crepita, água borbulha, elétrico zumbe, pedra estala, aço ressoa, fada brilha...),
// golpes fortes têm explosões e tremores, e os Pokémon falam o próprio nome como no desenho
// (voz do navegador, com tom e velocidade de cada um). Também toca uma trilha de batalha simples.
// Escuta os eventos da partida (g.emit / g.fx) e não muda nada no jogo.
(function (PR) {
  const A = (PR.Audio = {});
  const LS = 'pokerite.audio';
  const saved = (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })();
  A.sfxOn = saved.sfx !== false;
  A.musicOn = saved.music !== false;
  A.voiceOn = saved.voice !== false;

  let ctx = null, master, sfxBus, musicBus, comp, noiseBuf, unlocked = false;
  const lastPlay = {};
  let voices = 0;

  function save() { try { localStorage.setItem(LS, JSON.stringify({ sfx: A.sfxOn, music: A.musicOn, voice: A.voiceOn })); } catch (e) { /* sem armazenamento */ } }

  function init() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.003; comp.release.value = 0.2;
    master = ctx.createGain(); master.gain.value = 0.9;
    sfxBus = ctx.createGain(); sfxBus.gain.value = A.sfxOn ? 0.75 : 0;
    musicBus = ctx.createGain(); musicBus.gain.value = A.musicOn ? 0.32 : 0;
    sfxBus.connect(comp); musicBus.connect(comp); comp.connect(master); master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  // navegadores só liberam som depois de um toque/tecla
  function unlock() {
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (!unlocked) { unlocked = true; if (A.wantMusic) A.music(A.wantMusic); }
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));

  const ready = () => ctx && unlocked && ctx.state === 'running';
  const now = () => ctx.currentTime;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ------------------------------------------------------------------ peças básicas
  function out(pan, bus) {
    const g = ctx.createGain();
    if (ctx.createStereoPanner && pan) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-0.8, Math.min(0.8, pan));
      g.connect(p); p.connect(bus || sfxBus);
    } else g.connect(bus || sfxBus);
    return g;
  }
  function env(g, t, a, peak, dur, curve) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a + 0.01, dur));
    if (curve) g.gain.setTargetAtTime(0.0001, t + dur * 0.6, dur * 0.2);
  }
  // tom com glissando: o = { type, f0, f1, dur, vol, a, t, pan, vib, vibRate, detune, bus }
  function tone(o) {
    const t = (o.t || now()) + (o.delay || 0);
    const osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f0, t);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t + (o.glide || o.dur));
    if (o.detune) osc.detune.value = o.detune;
    let vib;
    if (o.vib) {
      vib = ctx.createOscillator(); const vg = ctx.createGain();
      vib.frequency.value = o.vibRate || 6; vg.gain.value = o.vib;
      vib.connect(vg); vg.connect(osc.frequency); vib.start(t); vib.stop(t + o.dur + 0.05);
    }
    const g = out(o.pan, o.bus);
    let node = osc;
    if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = o.q || 1; osc.connect(f); node = f; }
    node.connect(g);
    env(g, t, o.a || 0.005, o.vol || 0.3, o.dur);
    osc.start(t); osc.stop(t + o.dur + 0.05);
    return osc;
  }
  // ruído filtrado: o = { ft: 'lowpass'|'bandpass'|'highpass', f0, f1, q, dur, vol, a, t, pan }
  function noise(o) {
    const t = (o.t || now()) + (o.delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    src.playbackRate.value = o.rate || 1;
    const f = ctx.createBiquadFilter();
    f.type = o.ft || 'lowpass';
    f.frequency.setValueAtTime(o.f0 || 1000, t);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t + (o.glide || o.dur));
    f.Q.value = o.q || 0.8;
    const g = out(o.pan, o.bus);
    src.connect(f); f.connect(g);
    env(g, t, o.a || 0.005, o.vol || 0.3, o.dur);
    src.start(t, Math.random() * 1.5); src.stop(t + o.dur + 0.05);
  }
  // pancada grave (bumbo/impacto)
  function thump(t, f0, vol, dur, pan) {
    tone({ t, type: 'sine', f0, f1: f0 * 0.35, dur: dur || 0.25, vol, pan });
    noise({ t, ft: 'lowpass', f0: 900, f1: 120, dur: (dur || 0.25) * 0.5, vol: vol * 0.6, pan });
  }
  function boom(t, vol, dur, pan) {
    thump(t, 90, vol, dur || 0.6, pan);
    noise({ t, ft: 'lowpass', f0: 2200, f1: 90, dur: dur || 0.8, vol: vol * 0.9, a: 0.004, pan });
    noise({ t: t + 0.05, ft: 'lowpass', f0: 300, f1: 60, dur: (dur || 0.8) * 1.4, vol: vol * 0.5, a: 0.05, pan });
  }
  // sino metálico: parciais desafinadas
  function clang(t, f, vol, dur, pan) {
    [1, 2.76, 5.4, 8.93].forEach((r, i) => tone({ t, type: 'sine', f0: f * r, dur: dur * (1 - i * 0.18), vol: vol / (1 + i * 0.9), pan }));
    noise({ t, ft: 'highpass', f0: 4000, dur: 0.04, vol: vol * 0.5, pan });
  }
  function chime(t, notes, vol, gap, type, pan) {
    notes.forEach((n, i) => tone({ t: t + i * gap, type: type || 'triangle', f0: n, dur: 0.35, vol, pan }));
  }
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  // ------------------------------------------------------------------ assinaturas por tipo
  // size: 0 = golpe leve, 1 = médio, 2 = forte (ultimate/explosão)
  const EL = {
    fire(t, s, p) {
      noise({ t, ft: 'bandpass', f0: 400, f1: 2400 + s * 600, q: 0.7, dur: 0.25 + s * 0.3, vol: 0.28 + s * 0.12, a: 0.03, pan: p });
      noise({ t, ft: 'lowpass', f0: 600, f1: 150, dur: 0.3 + s * 0.4, vol: 0.2 + s * 0.15, pan: p });
      for (let i = 0; i < 3 + s * 4; i++) noise({ t: t + rnd(0, 0.25 + s * 0.3), ft: 'highpass', f0: rnd(2500, 6000), dur: 0.02, vol: rnd(0.05, 0.14), pan: p }); // estalos
    },
    water(t, s, p) {
      noise({ t, ft: 'bandpass', f0: 1800, f1: 600, q: 1.2, dur: 0.22 + s * 0.3, vol: 0.22 + s * 0.12, pan: p });
      for (let i = 0; i < 3 + s * 3; i++) { const f = rnd(300, 900); tone({ t: t + i * rnd(0.03, 0.07), type: 'sine', f0: f, f1: f * 2.6, dur: 0.07, vol: 0.12, pan: p }); } // bolhas
    },
    electric(t, s, p) {
      const o = tone({ t, type: 'sawtooth', f0: 1600 + s * 200, f1: 120, dur: 0.18 + s * 0.25, vol: 0.12 + s * 0.05, lp: 5000, pan: p, vib: 600, vibRate: 60 });
      noise({ t, ft: 'highpass', f0: 3000, dur: 0.06 + s * 0.15, vol: 0.2 + s * 0.1, pan: p });
      if (s) tone({ t: t + 0.02, type: 'square', f0: 90, dur: 0.25 * s, vol: 0.06, vib: 30, vibRate: 40, pan: p }); // zumbido
      return o;
    },
    grass(t, s, p) {
      noise({ t, ft: 'bandpass', f0: 3200, f1: 1600, q: 2, dur: 0.18 + s * 0.15, vol: 0.18 + s * 0.08, a: 0.02, pan: p });
      tone({ t, type: 'triangle', f0: 660, f1: 990, dur: 0.12, vol: 0.08, pan: p });
    },
    ice(t, s, p) {
      chime(t, [2093, 2637, 3136, 2349].slice(0, 2 + s), 0.07 + s * 0.02, 0.04, 'sine', p);
      noise({ t, ft: 'highpass', f0: 6000, dur: 0.18 + s * 0.2, vol: 0.12, a: 0.01, pan: p });
      if (s) noise({ t: t + 0.05, ft: 'bandpass', f0: 1200, q: 4, dur: 0.12, vol: 0.12, pan: p }); // rachar
    },
    fighting(t, s, p) {
      noise({ t, ft: 'bandpass', f0: 900, f1: 2500, q: 1, dur: 0.08, vol: 0.18, pan: p }); // vulto
      thump(t + 0.05, 150 - s * 30, 0.35 + s * 0.15, 0.18 + s * 0.1, p);
    },
    poison(t, s, p) {
      for (let i = 0; i < 3 + s * 2; i++) { const f = rnd(120, 260); tone({ t: t + i * 0.06, type: 'sine', f0: f, f1: f * 1.8, dur: 0.12, vol: 0.14, vib: 30, vibRate: 18, pan: p }); }
      noise({ t, ft: 'lowpass', f0: 700, f1: 300, dur: 0.3 + s * 0.2, vol: 0.12, a: 0.04, pan: p });
    },
    ground(t, s, p) {
      noise({ t, ft: 'lowpass', f0: 400, f1: 70, dur: 0.4 + s * 0.6, vol: 0.32 + s * 0.15, a: 0.02, pan: p });
      thump(t, 70, 0.3 + s * 0.2, 0.35 + s * 0.2, p);
    },
    flying(t, s, p) {
      noise({ t, ft: 'bandpass', f0: 500, f1: 2500, q: 1.5, dur: 0.22 + s * 0.25, vol: 0.22 + s * 0.08, a: 0.06, pan: p, glide: 0.15 });
      noise({ t: t + 0.08, ft: 'bandpass', f0: 2500, f1: 700, q: 1.5, dur: 0.2, vol: 0.12, pan: p });
    },
    psychic(t, s, p) {
      tone({ t, type: 'sine', f0: 440, f1: 880 + s * 300, dur: 0.35 + s * 0.3, vol: 0.12, vib: 40, vibRate: 9, pan: p });
      tone({ t, type: 'triangle', f0: 446, f1: 884 + s * 300, dur: 0.35 + s * 0.3, vol: 0.07, vib: 30, vibRate: 7, pan: p });
    },
    bug(t, s, p) {
      tone({ t, type: 'sawtooth', f0: 260, f1: 230, dur: 0.18 + s * 0.2, vol: 0.08, lp: 2200, vib: 25, vibRate: 70, pan: p });
      noise({ t, ft: 'bandpass', f0: 3000, f1: 1500, q: 2, dur: 0.12, vol: 0.12, pan: p });
    },
    rock(t, s, p) {
      for (let i = 0; i < 3 + s * 3; i++) noise({ t: t + i * rnd(0.03, 0.07), ft: 'lowpass', f0: rnd(800, 1800), f1: 200, dur: 0.08, vol: rnd(0.18, 0.3), pan: p });
      thump(t, 110, 0.2 + s * 0.15, 0.2, p);
    },
    ghost(t, s, p) {
      tone({ t, type: 'sine', f0: 600, f1: 220, dur: 0.45 + s * 0.3, vol: 0.13, vib: 25, vibRate: 5, a: 0.06, pan: p });
      tone({ t, type: 'sine', f0: 612, f1: 230, dur: 0.45 + s * 0.3, vol: 0.09, vib: 20, vibRate: 4, a: 0.08, pan: p });
      noise({ t, ft: 'bandpass', f0: 900, q: 3, dur: 0.4, vol: 0.06, a: 0.1, pan: p });
    },
    dragon(t, s, p) {
      tone({ t, type: 'sawtooth', f0: 110 + s * 10, f1: 70, dur: 0.35 + s * 0.35, vol: 0.14 + s * 0.04, lp: 900, vib: 8, vibRate: 22, a: 0.03, pan: p });
      noise({ t, ft: 'bandpass', f0: 700, f1: 300, q: 1, dur: 0.35 + s * 0.3, vol: 0.18, a: 0.03, pan: p });
    },
    dark(t, s, p) {
      noise({ t, ft: 'bandpass', f0: 4000, f1: 1200, q: 2, dur: 0.1, vol: 0.2, pan: p }); // corte
      tone({ t: t + 0.03, type: 'sine', f0: 180, f1: 70, dur: 0.25 + s * 0.15, vol: 0.22, pan: p });
    },
    steel(t, s, p) { clang(t, 520 - s * 120, 0.18 + s * 0.05, 0.5 + s * 0.4, p); },
    fairy(t, s, p) {
      const base = 76 + Math.floor(rnd(0, 3));
      chime(t, [midi(base), midi(base + 4), midi(base + 7), midi(base + 12)].slice(0, 2 + s * 2), 0.08, 0.05, 'sine', p);
      noise({ t, ft: 'highpass', f0: 7000, dur: 0.3, vol: 0.06, a: 0.05, pan: p });
    },
    normal(t, s, p) {
      noise({ t, ft: 'bandpass', f0: 800, f1: 2000, q: 1, dur: 0.12, vol: 0.18, pan: p });
      thump(t + 0.02, 180, 0.18 + s * 0.12, 0.15, p);
    },
  };
  function elSound(el, size, x, delay) {
    const fn = EL[el] || EL.normal;
    fn(now() + (delay || 0), size || 0, panOf(x));
  }
  let camX = 0;
  const panOf = (x) => (x == null ? 0 : (x - camX) / 14);

  // limite de repetição (vários projéteis no mesmo quadro não viram barulho)
  function gate(key, ms) {
    const t = performance.now();
    if (lastPlay[key] && t - lastPlay[key] < ms) return false;
    lastPlay[key] = t;
    return true;
  }

  // ------------------------------------------------------------------ eventos da partida
  A.onEvent = function (type, d, g) {
    if (!ready()) return;
    if (g && g.fighters && g.fighters[0]) camX = g.fighters[0].x;
    if (type === 'hit') {
      const big = d.d >= 18, eff = d.typeMult > 1.01, weak = d.typeMult < 0.99;
      if (!gate('hit' + (d.tgt && d.tgt.id), 70)) return;
      const p = panOf(d.tgt && d.tgt.x);
      thump(now(), big ? 120 : 170, Math.min(0.5, 0.16 + d.d * 0.012), big ? 0.22 : 0.12, p);
      noise({ ft: 'bandpass', f0: big ? 1500 : 2600, q: 1.2, dur: 0.06, vol: 0.18, pan: p });
      if (eff) tone({ type: 'square', f0: 1300, f1: 1900, dur: 0.08, vol: 0.06, lp: 4000, pan: p, delay: 0.02 });
      if (weak) tone({ type: 'sine', f0: 300, f1: 200, dur: 0.1, vol: 0.08, pan: p });
    } else if (type === 'ability') {
      const ab = d.f.def.abilities[d.slot];
      if (!ab || !gate('ab' + d.f.id + d.slot, 60)) return;
      const el = ab.el || ab.element || d.f.def.type;
      elSound(el, d.slot === 'r' ? 2 : d.slot === 'm1' ? 0 : 1, d.f.x);
      if (d.slot === 'r') A.say(d.f.def, 0.05);
    } else if (type === 'ko') {
      const p = panOf(d.x);
      tone({ type: 'square', f0: 700, f1: 90, dur: 0.6, vol: 0.08, lp: 1800, pan: p });
      boom(now() + 0.05, 0.35, 0.7, p);
    } else if (type === 'roundStart') {
      [0, 0.85, 1.7].forEach((dt) => tone({ type: 'square', f0: 660, dur: 0.12, vol: 0.06, lp: 3000, delay: dt + 0.3 }));
    } else if (type === 'fight') {
      tone({ type: 'square', f0: 1320, dur: 0.35, vol: 0.07, lp: 4000 });
      clang(now(), 330, 0.12, 0.9);
    } else if (type === 'roundEnd') {
      const t = now() + 0.2;
      chime(t, [midi(72), midi(76), midi(79), midi(84)], 0.09, 0.1, 'square');
    } else if (type === 'matchEnd') {
      const t = now() + 0.4;
      chime(t, [midi(67), midi(72), midi(76), midi(79), midi(84), midi(88)], 0.09, 0.12, 'square');
      tone({ t: t + 0.8, type: 'triangle', f0: midi(48), dur: 1, vol: 0.2 });
    } else if (type === 'orbTaken') {
      chime(now(), [midi(84), midi(88), midi(91), midi(96)], 0.09, 0.05, 'triangle');
    } else if (type === 'evolving') {
      // brilho que sobe, como no desenho
      const t = now();
      for (let i = 0; i < 16; i++) tone({ t: t + i * 0.09, type: 'triangle', f0: midi(60 + i * 2), dur: 0.16, vol: 0.06 });
      tone({ t, type: 'sine', f0: 200, f1: 1200, dur: 1.5, vol: 0.08, vib: 15, vibRate: 8 });
      noise({ t, ft: 'highpass', f0: 5000, dur: 1.5, vol: 0.05, a: 0.6 });
    } else if (type === 'evolved') {
      const t = now();
      [60, 64, 67, 72].forEach((n) => tone({ t, type: 'sawtooth', f0: midi(n), dur: 0.9, vol: 0.06, lp: 2500, a: 0.01 }));
      clang(t, 520, 0.1, 1.2);
      A.say(d.def, 0.35);
    }
  };

  // efeitos visuais com som próprio (explosões, terremoto, raios do céu...)
  const BIG = { explode: 2, eruption: 2, firequake: 2, quake: 2, dracometeor: 2, meteor: 2, outrage: 2, hyper: 2, giga: 2, steelrain: 2, moonfall: 2 };
  A.onFx = function (e, g) {
    if (!ready()) return;
    const t = e.type, el = e.el;
    if (t === 'impact' || t === 'cast' || t === 'melee' || t === 'channel' || t === 'evolve' || t === 'evolved') return;
    if (!gate('fx' + t, 90)) return;
    const p = panOf(e.x);
    if (t === 'quake' || t === 'firequake' || t === 'quakeHit') {
      boom(now(), 0.4, 1.1, p);
      noise({ ft: 'lowpass', f0: 160, f1: 50, dur: 1.4, vol: 0.4, a: 0.05, pan: p });
      if (t === 'firequake') EL.fire(now(), 2, p);
    } else if (t === 'explode' || t === 'eruption' || BIG[t] || (e.big && t.endsWith('Hit'))) {
      boom(now(), e.big ? 0.5 : 0.35, e.big ? 1 : 0.6, p);
      if (el && el !== 'normal') elSound(el, 1, e.x);
    } else if (t === 'thunder' || t === 'thunderHit') {
      if (t === 'thunder') { noise({ ft: 'highpass', f0: 2000, dur: 0.3, vol: 0.04, a: 0.25, pan: p }); return; }
      noise({ ft: 'highpass', f0: 2500, dur: 0.08, vol: 0.35, pan: p });
      boom(now() + 0.03, 0.3, 0.9, p);
    } else if (t.endsWith('Hit')) {
      elSound(el, 1, e.x);
      thump(now(), 110, 0.25, 0.25, p);
    } else if (t === 'beam') {
      elSound(el, e.big ? 2 : 1, e.x);
      tone({ type: 'sawtooth', f0: 300, f1: 900, dur: 0.3, vol: 0.05, lp: 2000, pan: p });
    } else if (t === 'freeze') {
      EL.ice(now(), 1, p);
    } else if (t === 'guard' || t === 'protect' || t === 'shield' || t === 'reflect') {
      tone({ type: 'sine', f0: 500, f1: 1000, dur: 0.3, vol: 0.1, pan: p });
      chime(now(), [midi(79), midi(86)], 0.05, 0.06, 'sine', p);
    } else if (t === 'heal' || t === 'field' && el === 'grass') {
      chime(now(), [midi(72), midi(76), midi(79), midi(84)], 0.06, 0.07, 'sine', p);
    } else if (t === 'teleport' || t === 'shadowblink' || t === 'darkblink') {
      tone({ type: 'sine', f0: e.out ? 1200 : 300, f1: e.out ? 300 : 1200, dur: 0.18, vol: 0.12, pan: p });
    } else if (t === 'dash') {
      noise({ ft: 'bandpass', f0: 600, f1: 2200, q: 1.2, dur: 0.22, vol: 0.18, pan: p });
    } else if (t === 'metronome') {
      [0, 0.12, 0.24, 0.36].forEach((d2, i) => tone({ type: 'square', f0: i % 2 ? 1400 : 1000, dur: 0.05, vol: 0.06, lp: 4000, delay: d2 }));
    } else if (e.r) {
      elSound(el, e.big ? 2 : 1, e.x);
    }
  };

  // ------------------------------------------------------------------ vozes (o Pokémon diz o nome)
  let ptVoice = null, lastSay = 0;
  function pickVoice() {
    if (!window.speechSynthesis) return null;
    const vs = speechSynthesis.getVoices();
    ptVoice = vs.find((v) => /pt[-_]BR/i.test(v.lang)) || vs.find((v) => /^pt/i.test(v.lang)) || vs.find((v) => /^ja/i.test(v.lang)) || null;
    return ptVoice;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  // pio sintetizado no ritmo das sílabas (quando o aparelho não tem voz)
  function chirp(def, delay) {
    if (!ctx) return;
    const cry = def.cry || {}, txt = cry.text || def.name;
    const syl = (txt.match(/[^aeiou\s!,.-]*[aeiou]+/gi) || [txt]).slice(0, 6);
    let t = now() + (delay || 0);
    const base = 180 * (cry.pitch || 1.2);
    syl.forEach((s, i) => {
      const len = 0.07 + s.length * 0.025;
      const f = base * (1 + (s.charCodeAt(0) % 5) * 0.12) * (i === syl.length - 1 ? 1.2 : 1);
      tone({ t, type: 'square', f0: f, f1: f * (i === syl.length - 1 ? 0.7 : 1.15), dur: len, vol: 0.07, lp: 2200, vib: f * 0.04, vibRate: 22 });
      t += len + 0.03;
    });
  }
  A.say = function (def, delay) {
    if (!def || !A.voiceOn || !A.sfxOn) return;
    const tnow = performance.now();
    if (tnow - lastSay < 900) return;
    lastSay = tnow;
    const cry = def.cry || { text: def.name, pitch: 1.3, rate: 1.1 };
    if (window.speechSynthesis && (ptVoice || pickVoice())) {
      const go = () => {
        try {
          speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(cry.text);
          u.voice = ptVoice; u.lang = ptVoice.lang;
          u.pitch = Math.max(0, Math.min(2, cry.pitch || 1));
          u.rate = Math.max(0.5, Math.min(2, cry.rate || 1));
          u.volume = 0.9;
          speechSynthesis.speak(u);
        } catch (e) { chirp(def); }
      };
      if (delay) setTimeout(go, delay * 1000); else go();
    } else if (ready()) chirp(def, delay);
  };

  // ------------------------------------------------------------------ interface (cliques do menu)
  A.ui = function (kind) {
    if (!ready()) return;
    if (kind === 'hover') tone({ type: 'triangle', f0: 1200, dur: 0.04, vol: 0.04 });
    else if (kind === 'select') { tone({ type: 'square', f0: 880, f1: 1320, dur: 0.08, vol: 0.06, lp: 4000 }); }
    else if (kind === 'confirm') chime(now(), [midi(76), midi(83), midi(88)], 0.08, 0.06, 'square');
    else if (kind === 'back') tone({ type: 'square', f0: 600, f1: 300, dur: 0.1, vol: 0.06, lp: 3000 });
    else if (kind === 'type') noise({ ft: 'bandpass', f0: 3000, q: 3, dur: 0.05, vol: 0.08 });
  };

  // ------------------------------------------------------------------ trilha (sequenciador simples)
  // 'battle': baixo pulsante + bateria + arpejo em lá menor; 'menu': acordes calmos.
  let mTimer = null, mStep = 0, mNext = 0, mKind = null;
  const SONGS = {
    battle: { bpm: 138, prog: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]], drums: true, arp: true },
    menu: { bpm: 92, prog: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], drums: false, arp: true },
  };
  function schedStep(song, step, t) {
    const beat = 60 / song.bpm / 2; // colcheias
    const bar = Math.floor(step / 16) % song.prog.length, chord = song.prog[bar], s = step % 16;
    const mb = musicBus;
    if (song.drums) {
      if (s % 8 === 0 || s === 11) thumpM(t, 0.5);
      if (s % 8 === 4) noise({ t, ft: 'bandpass', f0: 1800, q: 0.7, dur: 0.12, vol: 0.22, bus: mb });
      if (s % 2 === 0) noise({ t, ft: 'highpass', f0: 7000, dur: 0.03, vol: s % 4 === 2 ? 0.08 : 0.04, bus: mb });
      if (s % 2 === 0 || s % 4 === 3) tone({ t, type: 'sawtooth', f0: midi(chord[0] - 24), dur: beat * 0.9, vol: 0.16, lp: 500, bus: mb });
    } else if (s % 8 === 0) {
      chord.forEach((n) => tone({ t, type: 'triangle', f0: midi(n - 12), dur: beat * 7.5, vol: 0.05, a: 0.3, bus: mb }));
      tone({ t, type: 'sine', f0: midi(chord[0] - 24), dur: beat * 7.5, vol: 0.12, a: 0.1, bus: mb });
    }
    if (song.arp) {
      const ns = chord.concat(chord.map((n) => n + 12));
      const n = ns[(s * (song.drums ? 3 : 1)) % ns.length];
      if (song.drums || s % 2 === 0) tone({ t, type: song.drums ? 'square' : 'sine', f0: midi(n + (song.drums ? 12 : 12)), dur: beat * 0.8, vol: song.drums ? 0.035 : 0.05, lp: song.drums ? 2500 : 0, bus: mb });
    }
    return beat;
  }
  function thumpM(t, vol) { tone({ t, type: 'sine', f0: 140, f1: 45, dur: 0.22, vol, bus: musicBus }); }
  A.music = function (kind) {
    A.wantMusic = kind;
    if (!ready()) return;
    if (mKind === kind && mTimer) return;
    A.stopMusic();
    if (!kind) return;
    mKind = kind; mStep = 0; mNext = now() + 0.1;
    const song = SONGS[kind];
    mTimer = setInterval(() => {
      if (!ctx || !A.musicOn) return;
      while (mNext < now() + 0.25) { mNext += schedStep(song, mStep++, mNext); }
    }, 60);
  };
  A.stopMusic = function () {
    if (mTimer) clearInterval(mTimer);
    mTimer = null; mKind = null;
  };

  // ------------------------------------------------------------------ chaves
  A.toggleSfx = function (on) {
    A.sfxOn = on != null ? on : !A.sfxOn; save();
    if (sfxBus) sfxBus.gain.value = A.sfxOn ? 0.75 : 0;
    if (!A.sfxOn && window.speechSynthesis) speechSynthesis.cancel();
    return A.sfxOn;
  };
  A.toggleMusic = function (on) {
    A.musicOn = on != null ? on : !A.musicOn; save();
    if (musicBus) musicBus.gain.value = A.musicOn ? 0.32 : 0;
    return A.musicOn;
  };
  A.toggleVoice = function (on) { A.voiceOn = on != null ? on : !A.voiceOn; save(); return A.voiceOn; };
})(window.PR);
