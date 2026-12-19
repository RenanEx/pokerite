// Elenco novo, parte 1: Normal, Fogo, Água, Planta, Elétrico, Gelo, Lutador, Venenoso e Terrestre.
// Cada forma evoluída troca pelo menos um golpe (inspirados nos golpes dos jogos e do anime).
(function (PR) {
  const { shot, beam, cone, melee, dash, blink, slam, strike, field, guard } = PR.Kit;
  const P = PR.Kit.passive;
  const reg = (d) => PR.Characters.register(d);

  // ------------------------------------------------------------------ NORMAL: Munchlax → Snorlax
  reg({
    id: 'munchlax', name: 'Munchlax', types: ['normal'], type: 'normal', role: 'Tanque guloso, empurra e aguenta', hp: 205, speed: 3.7, art: 'munchlax',
    cry: { text: 'Munch-lax!', pitch: 1.5, rate: 1.1 },
    passive: P.thick('Gordura Grossa'),
    ai: { range: 2.2, aggression: 0.7 },
    abilities: {
      m1: melee({ name: 'Tapa', el: 'normal', dmg: 9, fx: 'punch', lunge: 0.3 }),
      m2: melee({ name: 'Mega Soco', el: 'normal', dmg: 17, cd: 4.5, len: 2.3, fx: 'bigpunch', on: { knock: 2 }, ex: { text: 'Atordoa por 0,6 s', on: { stun: 0.6 } } }),
      space: dash({ name: 'Rolagem', el: 'rock', dist: 5, dmg: 8, fx: 'roll', spin: true, on: { knock: 1.5 } }),
      q: guard({ name: 'Descansar', kind: 'heal', amt: 40, also: [{ kind: 'block', dur: 0.8 }], cd: 15, fx: 'rest' }),
      e: shot({ name: 'Bocejo', el: 'normal', dmg: 2, speed: 9, range: 7, r: 0.4, fx: 'note', cd: 12, on: { sleep: 1.4 } }),
      r: dash({ name: 'Impacto Gigante', el: 'normal', dist: 7, dur: 0.3, dmg: 36, fx: 'giga', on: { knock: 3, stun: 0.6 } }),
    },
    evos: [{
      name: 'Snorlax', art: 'snorlax', hp: 265, speed: 3.5, scale: 1.4, cry: { text: 'Snor-laaax', pitch: 0.6, rate: 0.8 },
      abilities: {
        m2: dash({ name: 'Pancada Corporal', el: 'normal', dist: 4.5, jump: true, cd: 6, land: { r: 2.4, dmg: 20, on: { paralyze: 2 }, fx: 'quake' } }),
        r: dash({ name: 'Impacto Gigante', el: 'normal', dist: 8, jump: true, dur: 0.45, land: { r: 3.6, dmg: 46, on: { stun: 1 }, fx: 'quake' } }),
      },
    }],
  });

  // ------------------------------------------------------------------ FOGO: Vulpix → Ninetales
  reg({
    id: 'vulpix', name: 'Vulpix', types: ['fire'], type: 'fire', role: 'Maga de fogo, queima com o tempo', hp: 145, speed: 4.3, art: 'vulpix',
    cry: { text: 'Vul-pix!', pitch: 1.7, rate: 1.15 },
    passive: P.resist('Absorver Fogo', ['fire'], 0.6, 'Fogo'),
    ai: { range: 5.5, aggression: 0.6 },
    abilities: {
      m1: shot({ name: 'Brasa', el: 'fire', dmg: 7, range: 6.5, speed: 15, fx: 'fire', on: { burn: [1, 2] } }),
      m2: shot({ name: 'Fogo Fátuo', el: 'fire', dmg: 6, range: 8, speed: 10, r: 0.32, cd: 5, fx: 'wisp', on: { burn: [3, 4] }, ex: { text: 'Três chamas em leque', n: 3, spread: 0.25 } }),
      space: dash({ name: 'Ataque Rápido', el: 'normal', dist: 4.8, dur: 0.18, dmg: 5, fx: 'quick' }),
      q: guard({ name: 'Ataque Fingido', kind: 'invuln', dur: 0.7, also: [{ kind: 'haste', dur: 1.5, mult: 1.35 }], cd: 12, fx: 'fade' }),
      e: field({ name: 'Giro de Fogo', el: 'fire', range: 7, r: 2, life: 2.5, dps: 5, fx: 'firespin', cd: 12, on: { slow: [0.35, 0.6] } }),
      r: shot({ name: 'Explosão de Fogo', el: 'fire', dmg: 30, range: 10, speed: 12, r: 0.6, fx: 'fireblast', explode: { r: 2.8, dmg: 32, on: { burn: [4, 4] }, fx: 'fireblastHit' } }),
    },
    evos: [{
      name: 'Ninetales', art: 'ninetales', hp: 190, speed: 4.4, scale: 1.3, cry: { text: 'Nine-tales', pitch: 1.0, rate: 0.9 },
      abilities: {
        m2: shot({ name: 'Extrassensorial', el: 'psychic', dmg: 16, range: 8.5, speed: 16, r: 0.32, pierce: true, cd: 5, fx: 'psy', on: { confuse: 1.5 } }),
        r: slam({ name: 'Inferno', el: 'fire', r: 4.2, pulses: 2, gap: 0.4, dmg: 22, cast: 0.35, fx: 'firepillar', on: { burn: [5, 4] } }),
      },
    }],
  });

  // ------------------------------------------------------------------ ÁGUA: Psyduck → Golduck
  reg({
    id: 'psyduck', name: 'Psyduck', types: ['water'], type: 'water', role: 'Confuso, mas com poderes psíquicos', hp: 165, speed: 4.0, art: 'psyduck',
    cry: { text: 'Psy-yai-yai?', pitch: 1.3, rate: 1.0 },
    passive: P.lowHp('Dor de Cabeça', 'psychic'),
    ai: { range: 5, aggression: 0.55 },
    abilities: {
      m1: shot({ name: 'Revólver d’Água', el: 'water', dmg: 7, range: 6, speed: 16, fx: 'water' }),
      m2: shot({ name: 'Confusão', el: 'psychic', dmg: 14, range: 7.5, speed: 15, r: 0.35, cd: 5, cast: 0.3, fx: 'psy', on: { confuse: 1.5 } }),
      space: dash({ name: 'Aqua Jato', el: 'water', dist: 5, dur: 0.2, dmg: 6, fx: 'water' }),
      q: guard({ name: 'Proteção', kind: 'block', dur: 1, cd: 12, fx: 'protect' }),
      e: beam({ name: 'Raio Psíquico', el: 'psychic', len: 8, width: 0.8, dmg: 12, cast: 0.3, cd: 10, fx: 'psy', on: { confuse: 1.5, slow: [0.3, 1.5] } }),
      r: slam({ name: 'Surfar', el: 'water', r: 4.6, dmg: 30, cast: 0.35, fx: 'surf', on: { knock: 3, soak: 3 } }),
    },
    evos: [{
      name: 'Golduck', art: 'golduck', hp: 205, speed: 4.3, scale: 1.25, cry: { text: 'Gol-duck!', pitch: 0.9, rate: 1 },
      abilities: {
        m2: beam({ name: 'Hidro Bomba', el: 'water', len: 9, width: 1.1, dmg: 22, cast: 0.45, cd: 6, fx: 'water', on: { knock: 2.5, soak: 2 } }),
        space: dash({ name: 'Aqua Jato', el: 'water', dist: 6.5, dur: 0.2, dmg: 8, fx: 'water' }),
      },
    }],
  });

  // ------------------------------------------------------------------ PLANTA: Chikorita → Bayleef → Meganium
  reg({
    id: 'chikorita', name: 'Chikorita', types: ['grass'], type: 'grass', role: 'Suporte que cura e prende', hp: 160, speed: 4.0, art: 'chikorita',
    cry: { text: 'Chiko-rita!', pitch: 1.7, rate: 1.1 },
    passive: P.lowHp('Supercrescimento', 'grass'),
    ai: { range: 5.5, aggression: 0.5 },
    abilities: {
      m1: shot({ name: 'Folha Navalha', el: 'grass', dmg: 7, range: 6.5, speed: 16, fx: 'leaf' }),
      m2: shot({ name: 'Folha Mágica', el: 'grass', dmg: 5, n: 3, spread: 0.16, range: 7, speed: 15, cd: 5, fx: 'leaf' }),
      space: dash({ name: 'Ataque Rápido', el: 'normal', dist: 4.6, dur: 0.18, dmg: 5, fx: 'quick' }),
      q: guard({ name: 'Síntese', kind: 'heal', amt: 22, cd: 13, fx: 'heal' }),
      e: cone({ name: 'Pó Venenoso', el: 'poison', len: 3.6, half: 0.5, dmg: 4, cd: 10, fx: 'powder', on: { poison: [3, 4], slow: [0.3, 1.5] } }),
      r: slam({ name: 'Pétalas Dançantes', el: 'grass', r: 3, pulses: 4, gap: 0.3, dmg: 9, fx: 'petal', follow: true, heal: 12 }),
    },
    evos: [
      {
        name: 'Bayleef', art: 'bayleef', hp: 195, scale: 1.15, cry: { text: 'Bay-leef!', pitch: 1.2, rate: 1 },
        abilities: { e: strike({ name: 'Nó de Grama', el: 'grass', range: 7.5, r: 1.6, delay: 0.45, dmg: 12, cd: 10, fx: 'roots', on: { root: 1.4 } }) },
      },
      {
        name: 'Meganium', art: 'meganium', hp: 235, scale: 1.35, cry: { text: 'Mega-nium', pitch: 0.85, rate: 0.9 },
        abilities: {
          q: guard({ name: 'Aromaterapia', kind: 'cleanse', amt: 25, also: [{ kind: 'shield', amt: 20, dur: 2 }], cd: 13, fx: 'heal' }),
          r: field({ name: 'Nevasca de Pétalas', el: 'grass', r: 4, life: 3.5, dps: 9, heal: 6, follow: true, fx: 'petal', on: { slow: [0.25, 0.6] } }),
        },
      },
    ],
  });

  // ------------------------------------------------------------------ ELÉTRICO: Magnemite → Magneton → Magnezone
  reg({
    id: 'magnemite', name: 'Magnemite', types: ['electric', 'steel'], type: 'electric', role: 'Artilharia elétrica que flutua', hp: 140, speed: 3.9, art: 'magnemite',
    cry: { text: 'Bzz... Magne-mite', pitch: 1.6, rate: 1.3 },
    passive: P.levitate('Levitação Magnética'),
    ai: { range: 6.5, aggression: 0.55 },
    abilities: {
      m1: shot({ name: 'Choque do Trovão', el: 'electric', dmg: 7.5, range: 7, speed: 18, fx: 'spark' }),
      m2: shot({ name: 'Canhão de Flash', el: 'steel', dmg: 16, range: 8.5, speed: 17, r: 0.38, cd: 5, cast: 0.35, fx: 'flash', on: { blind: 1.2 } }),
      space: dash({ name: 'Voo Magnético', el: 'electric', dist: 5, dur: 0.22, fx: 'spark' }),
      q: guard({ name: 'Proteção', kind: 'block', dur: 0.9, cd: 12, fx: 'protect' }),
      e: cone({ name: 'Onda Trovão', el: 'electric', len: 4.2, half: 0.55, dmg: 4, cd: 10, cast: 0.15, fx: 'electric', on: { paralyze: 2 } }),
      r: shot({ name: 'Canhão Zap', el: 'electric', dmg: 38, range: 10, speed: 13, r: 0.6, cast: 0.5, fx: 'eball', on: { paralyze: 3, stun: 1 } }),
    },
    evos: [
      {
        name: 'Magneton', art: 'magneton', hp: 175, scale: 1.1, cry: { text: 'Magne-ton', pitch: 1.2, rate: 1.3 },
        abilities: { m1: shot({ name: 'Tri Choque', el: 'electric', dmg: 3.5, n: 3, spread: 0.13, range: 7, speed: 18, fx: 'spark' }) },
      },
      {
        name: 'Magnezone', art: 'magnezone', hp: 215, scale: 1.3, cry: { text: 'Magne-zone', pitch: 0.7, rate: 1.1 },
        abilities: { r: beam({ name: 'Raio Magnético', el: 'electric', len: 12, width: 1.6, dmg: 42, cast: 0.5, fx: 'electric', on: { paralyze: 2.5 } }) },
      },
    ],
  });

  // ------------------------------------------------------------------ GELO: Spheal → Sealeo → Walrein
  reg({
    id: 'spheal', name: 'Spheal', types: ['ice', 'water'], type: 'ice', role: 'Bola de gelo que congela e rola', hp: 175, speed: 3.8, art: 'spheal',
    cry: { text: 'Sphe-al!', pitch: 1.6, rate: 1.1 },
    passive: P.thick('Gordura Grossa'),
    ai: { range: 4.5, aggression: 0.6 },
    abilities: {
      m1: shot({ name: 'Neve em Pó', el: 'ice', dmg: 7, range: 6.5, speed: 15, fx: 'ice', on: { slow: [0.15, 1] } }),
      m2: shot({ name: 'Bola de Gelo', el: 'ice', dmg: 14, range: 7, speed: 13, r: 0.42, cd: 5, fx: 'iceball', on: { knock: 1.5 } }),
      space: dash({ name: 'Rolagem', el: 'ice', dist: 5.5, dmg: 8, fx: 'roll', spin: true }),
      q: guard({ name: 'Enrolar', kind: 'shield', amt: 30, dur: 2.5, cd: 12, fx: 'shield' }),
      e: cone({ name: 'Vento Gelado', el: 'ice', len: 4.6, half: 0.5, dmg: 8, cd: 10, fx: 'ice', on: { slow: [0.45, 2] } }),
      r: strike({ name: 'Nevasca', el: 'ice', range: 9, r: 3.2, delay: 0.7, dmg: 30, fx: 'blizzard', on: { freeze: 1.2 } }),
    },
    evos: [
      {
        name: 'Sealeo', art: 'sealeo', hp: 210, scale: 1.15, cry: { text: 'Sea-leo!', pitch: 1.1, rate: 1 },
        abilities: { m2: beam({ name: 'Raio Aurora', el: 'ice', len: 8, width: 0.8, dmg: 18, cast: 0.3, cd: 5, fx: 'aurora', on: { slow: [0.35, 2] } }) },
      },
      {
        name: 'Walrein', art: 'walrein', hp: 265, speed: 3.7, scale: 1.4, cry: { text: 'Wal-rein', pitch: 0.55, rate: 0.85 },
        abilities: {
          e: melee({ name: 'Presa de Gelo', el: 'ice', dmg: 16, len: 2.3, cd: 10, fx: 'bite', on: { freeze: 0.9 } }),
          r: slam({ name: 'Frio Absoluto', el: 'ice', r: 5, dmg: 32, cast: 0.8, fx: 'icenova', on: { freeze: 1.5 } }),
        },
      },
    ],
  });

  // ------------------------------------------------------------------ GELO: Snorunt → Glalie
  reg({
    id: 'snorunt', name: 'Snorunt', types: ['ice'], type: 'ice', role: 'Atirador de gelo de longe', hp: 150, speed: 4.2, art: 'snorunt',
    cry: { text: 'Sno-runt!', pitch: 1.8, rate: 1.2 },
    passive: P.resist('Corpo de Gelo', ['ice', 'water'], 0.8, 'Gelo e Água'),
    ai: { range: 6, aggression: 0.6 },
    abilities: {
      m1: shot({ name: 'Caco de Gelo', el: 'ice', dmg: 6.5, range: 6.5, speed: 20, fx: 'ice' }),
      m2: beam({ name: 'Raio de Gelo', el: 'ice', len: 8.5, width: 0.8, dmg: 16, cast: 0.35, cd: 5, fx: 'ice', on: { slow: [0.35, 2] }, ex: { text: 'Congela por 0,8 s', on: { freeze: 0.8 } } }),
      space: dash({ name: 'Ataque Rápido', el: 'normal', dist: 5, dur: 0.18, dmg: 5, fx: 'quick' }),
      q: guard({ name: 'Proteção', kind: 'block', dur: 1, cd: 12, fx: 'protect' }),
      e: strike({ name: 'Granizo', el: 'ice', range: 8, r: 2.8, delay: 0.4, pulses: 3, gap: 0.3, dmg: 6, cd: 11, fx: 'hail', on: { slow: [0.3, 1] } }),
      r: strike({ name: 'Queda de Pingentes', el: 'ice', range: 9, r: 2.4, delay: 0.6, dmg: 36, fx: 'icicle', on: { stun: 1 } }),
    },
    evos: [{
      name: 'Glalie', art: 'glalie', hp: 210, scale: 1.3, cry: { text: 'Gla-lie', pitch: 0.7, rate: 0.9 },
      abilities: {
        e: melee({ name: 'Presa de Gelo', el: 'ice', dmg: 16, len: 2.3, cd: 10, fx: 'bite', on: { freeze: 0.8 } }),
        r: slam({ name: 'Explosão Gélida', el: 'ice', r: 4.3, dmg: 42, cast: 0.5, fx: 'icenova', on: { freeze: 1 } }),
      },
    }],
  });

  // ------------------------------------------------------------------ LUTADOR: Riolu → Lucario
  reg({
    id: 'riolu', name: 'Riolu', types: ['fighting'], type: 'fighting', role: 'Lutador ágil que lê a aura', hp: 155, speed: 4.5, art: 'riolu',
    cry: { text: 'Rio-lu!', pitch: 1.7, rate: 1.2 },
    passive: P.lowHp('Foco Interior', 'fighting'),
    ai: { range: 1.8, aggression: 0.8 },
    abilities: {
      m1: melee({ name: 'Soco Rápido', el: 'fighting', dmg: 7.5, cd: 0.4, lunge: 0.35, fx: 'punch' }),
      m2: melee({ name: 'Palma de Força', el: 'fighting', dmg: 15, len: 2.3, cd: 5, fx: 'aura', on: { paralyze: 1.5 } }),
      space: dash({ name: 'Ataque Rápido', el: 'normal', dist: 5, dur: 0.16, dmg: 6, fx: 'quick' }),
      q: guard({ name: 'Detectar', kind: 'invuln', dur: 0.8, cd: 11, fx: 'detect' }),
      e: cone({ name: 'Rasteira', el: 'fighting', len: 2.7, half: 0.7, dmg: 10, cd: 9, fx: 'kick', on: { slow: [0.4, 1.5] }, ex: { text: 'Derruba: atordoa por 0,6 s', on: { stun: 0.6 } } }),
      r: dash({ name: 'Combo Final', el: 'fighting', dist: 5.5, dur: 0.2, dmg: 34, fx: 'aura', on: { stun: 1 } }),
    },
    evos: [{
      name: 'Lucario', art: 'lucario', types: ['fighting', 'steel'], hp: 205, speed: 4.6, scale: 1.3, cry: { text: 'Lu-cario!', pitch: 0.95, rate: 1 },
      abilities: {
        m2: shot({ name: 'Esfera de Aura', el: 'fighting', dmg: 18, range: 8.5, speed: 16, r: 0.42, cd: 4.5, fx: 'aura', ex: { text: 'Atordoa por 0,5 s', on: { stun: 0.5 } } }),
        r: beam({ name: 'Tempestade de Aura', el: 'fighting', len: 11, width: 1.8, dmg: 45, cast: 0.5, fx: 'aura', on: { knock: 2 } }),
      },
    }],
  });

  // ------------------------------------------------------------------ VENENOSO: Ekans → Arbok
  reg({
    id: 'ekans', name: 'Ekans', types: ['poison'], type: 'poison', role: 'Cobra que envenena e paralisa', hp: 155, speed: 4.3, art: 'ekans',
    cry: { text: 'Ek-kaaans', pitch: 1.2, rate: 0.9 },
    passive: P.contact('Ponto Venenoso', { poison: [2, 3] }, 0.3, 'ficar Envenenado'),
    ai: { range: 4.5, aggression: 0.65 },
    abilities: {
      m1: shot({ name: 'Ferrão Venenoso', el: 'poison', dmg: 6, range: 6.5, speed: 17, fx: 'sting', on: { poison: [1.5, 2] } }),
      m2: shot({ name: 'Ácido', el: 'poison', dmg: 5, n: 3, spread: 0.2, range: 6.5, speed: 14, cd: 5, fx: 'sludge', on: { poison: [2, 3] } }),
      space: dash({ name: 'Bote', el: 'poison', dist: 4.6, dur: 0.18, dmg: 8, fx: 'poison' }),
      q: guard({ name: 'Troca de Pele', kind: 'cleanse', amt: 14, also: [{ kind: 'invuln', dur: 0.4 }], cd: 12, fx: 'shed' }),
      e: cone({ name: 'Encarar', el: 'normal', len: 4.2, half: 0.5, dmg: 3, cd: 11, cast: 0.15, fx: 'glare', on: { paralyze: 2.5 } }),
      r: shot({ name: 'Tiro de Gosma', el: 'poison', dmg: 30, range: 9.5, speed: 12, r: 0.55, fx: 'sludgebomb', explode: { r: 2.6, dmg: 32, on: { poison: [5, 4] }, fx: 'sludge' } }),
    },
    evos: [{
      name: 'Arbok', art: 'arbok', hp: 205, scale: 1.35, cry: { text: 'Char-bok!', pitch: 0.75, rate: 0.85 },
      abilities: {
        m2: melee({ name: 'Presa Venenosa', el: 'poison', dmg: 15, len: 2.4, cd: 4.5, fx: 'bite', on: { poison: [4, 3] } }),
        e: shot({ name: 'Enrolar', el: 'normal', dmg: 10, range: 6, speed: 15, r: 0.32, cd: 11, fx: 'wrap', on: { root: 1.4, pull: 2 } }),
      },
    }],
  });

  // ------------------------------------------------------------------ VENENOSO: Koffing → Weezing
  reg({
    id: 'koffing', name: 'Koffing', types: ['poison'], type: 'poison', role: 'Nuvem tóxica que controla a área', hp: 165, speed: 3.7, art: 'koffing',
    cry: { text: 'Kof-fing!', pitch: 1.2, rate: 1 },
    passive: P.levitate('Levitação'),
    ai: { range: 5, aggression: 0.55 },
    abilities: {
      m1: shot({ name: 'Bomba de Lodo', el: 'poison', dmg: 7, range: 6.5, speed: 13, r: 0.28, fx: 'sludge' }),
      m2: shot({ name: 'Fumaça Tóxica', el: 'poison', dmg: 10, range: 7, speed: 12, r: 0.35, cd: 5, cast: 0.25, fx: 'smog', explode: { r: 1.8, dmg: 10, on: { poison: [3, 3] }, fx: 'smoke' } }),
      space: dash({ name: 'Flutuar', el: 'poison', dist: 4.6, dur: 0.24, fx: 'smoke' }),
      q: guard({ name: 'Cortina de Fumaça', kind: 'invuln', dur: 0.6, cd: 12, fx: 'smokescreen', dmgAround: { r: 2.6, dmg: 3, on: { blind: 2 }, fx: 'smoke' } }),
      e: field({ name: 'Gás Tóxico', el: 'poison', range: 7, r: 2.6, life: 4, dps: 3, cd: 12, fx: 'toxic', on: { slow: [0.3, 0.6] } }),
      r: slam({ name: 'Autodestruição', el: 'poison', r: 4, dmg: 42, cast: 0.6, fx: 'explode', selfInvuln: 0.8, on: { poison: [3, 3] } }),
    },
    evos: [{
      name: 'Weezing', art: 'weezing', hp: 210, scale: 1.25, cry: { text: 'Wee-zing!', pitch: 0.85, rate: 1 },
      abilities: {
        m2: shot({ name: 'Bomba de Lodo', el: 'poison', dmg: 13, range: 7.5, speed: 13, r: 0.42, cd: 5, cast: 0.25, fx: 'sludgebomb', explode: { r: 2.2, dmg: 13, on: { poison: [4, 3] }, fx: 'sludge' } }),
        r: slam({ name: 'Explosão', el: 'normal', r: 5, dmg: 50, cast: 0.7, fx: 'explode', selfInvuln: 0.9, on: { knock: 2 } }),
      },
    }],
  });

  // ------------------------------------------------------------------ TERRESTRE: Sandshrew → Sandslash
  reg({
    id: 'sandshrew', name: 'Sandshrew', types: ['ground'], type: 'ground', role: 'Cavador que surge embaixo do inimigo', hp: 175, speed: 4.1, art: 'sandshrew',
    cry: { text: 'Sand-shrew!', pitch: 1.6, rate: 1.1 },
    passive: P.resist('Véu de Areia', ['rock', 'electric'], 0.8, 'Pedra e Elétrico'),
    ai: { range: 2, aggression: 0.75 },
    abilities: {
      m1: melee({ name: 'Arranhão', el: 'normal', dmg: 8, cd: 0.45, fx: 'claw' }),
      m2: cone({ name: 'Ataque de Areia', el: 'ground', len: 3.6, half: 0.5, dmg: 6, cd: 5, fx: 'sand', on: { blind: 2 } }),
      space: dash({ name: 'Cavar', el: 'ground', dist: 5.5, dur: 0.4, invuln: true, cd: 9, fx: 'dig', land: { r: 1.8, dmg: 12, on: { slow: [0.3, 1] }, fx: 'quake' } }),
      q: guard({ name: 'Enrolar', kind: 'shield', amt: 30, dur: 2.5, cd: 12, fx: 'shield' }),
      e: field({ name: 'Tumba de Areia', el: 'ground', range: 7, r: 2, life: 3, dps: 4, cd: 11, fx: 'sand', on: { slow: [0.45, 0.6] } }),
      r: slam({ name: 'Terremoto', el: 'ground', ground: true, r: 4.6, pulses: 3, gap: 0.35, dmg: 14, fx: 'quake', on: { slow: [0.3, 1] } }),
    },
    evos: [{
      name: 'Sandslash', art: 'sandslash', hp: 215, scale: 1.25, cry: { text: 'Sand-slash!', pitch: 1.0, rate: 1 },
      abilities: {
        m1: melee({ name: 'Corte', el: 'normal', dmg: 10, cd: 0.45, len: 2.1, fx: 'slash' }),
        q: guard({ name: 'Espinhos Afiados', kind: 'counter', dur: 0.9, dmg: 16, el: 'ground', cd: 12, fx: 'spikesguard' }),
      },
    }],
  });

  // ------------------------------------------------------------------ TERRESTRE: Cubone → Marowak
  reg({
    id: 'cubone', name: 'Cubone', types: ['ground'], type: 'ground', role: 'Guerreiro do osso bumerangue', hp: 170, speed: 4.0, art: 'cubone',
    cry: { text: 'Cu-bone...', pitch: 1.5, rate: 1 },
    passive: P.sturdy('Cabeça de Pedra'),
    ai: { range: 4, aggression: 0.65 },
    abilities: {
      m1: melee({ name: 'Clava de Osso', el: 'ground', dmg: 9, len: 2.1, cd: 0.5, fx: 'bonehit' }),
      m2: shot({ name: 'Bumerangue de Osso', el: 'ground', dmg: 11, range: 7, speed: 15, r: 0.32, cd: 5, fx: 'bone', boomerang: true }),
      space: dash({ name: 'Cabeçada', el: 'normal', dist: 4.6, dur: 0.2, dmg: 8, fx: 'quick', on: { knock: 1 } }),
      q: guard({ name: 'Endurecer', kind: 'guard', mult: 0.5, dur: 2, cd: 12, fx: 'harden' }),
      e: shot({ name: 'Lama nos Olhos', el: 'ground', dmg: 8, range: 6.5, speed: 14, r: 0.32, cd: 10, fx: 'mud', on: { blind: 2, slow: [0.3, 1.5] } }),
      r: strike({ name: 'Chuva de Ossos', el: 'ground', range: 9, r: 2.8, delay: 0.5, pulses: 3, gap: 0.3, dmg: 13, fx: 'bones', on: { stun: 0.4 } }),
    },
    evos: [{
      name: 'Marowak', art: 'marowak', hp: 215, scale: 1.25, cry: { text: 'Maro-wak!', pitch: 0.9, rate: 1 },
      abilities: {
        m2: shot({ name: 'Bumerangue de Osso', el: 'ground', dmg: 13, range: 8, speed: 16, r: 0.36, cd: 4.5, fx: 'bone', boomerang: true, on: { slow: [0.2, 1] } }),
        r: slam({ name: 'Turbilhão de Ossos', el: 'ground', r: 3.2, pulses: 4, gap: 0.25, dmg: 12, fx: 'bonespin', follow: true, on: { knock: 0.8 } }),
      },
    }],
  });
})(window.PR);
