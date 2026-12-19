// Elenco novo, parte 2: Voador, Psíquico, Inseto, Pedra, Fantasma, Dragão, Sombrio, Aço e Fada.
(function (PR) {
  const { shot, beam, cone, melee, dash, blink, slam, strike, field, guard } = PR.Kit;
  const P = PR.Kit.passive;
  const U = PR.U;
  const reg = (d) => PR.Characters.register(d);

  // ------------------------------------------------------------------ VOADOR: Rookidee → Corvisquire → Corviknight
  reg({
    id: 'rookidee', name: 'Rookidee', types: ['flying'], type: 'flying', role: 'Pássaro valente que mergulha no alvo', hp: 140, speed: 4.5, art: 'rookidee',
    cry: { text: 'Roo-kidee!', pitch: 1.8, rate: 1.3 },
    passive: P.lowHp('Olhar Aguçado', 'flying'),
    ai: { range: 3.5, aggression: 0.75 },
    abilities: {
      m1: melee({ name: 'Bicada', el: 'flying', dmg: 8, cd: 0.42, lunge: 0.4, fx: 'peck' }),
      m2: shot({ name: 'Ar Cortante', el: 'flying', dmg: 13, range: 7.5, speed: 17, r: 0.32, cd: 4.5, pierce: true, fx: 'wind' }),
      space: dash({ name: 'Ataque de Asa', el: 'flying', dist: 6, dur: 0.2, dmg: 7, fx: 'wind' }),
      q: guard({ name: 'Agilidade', kind: 'haste', mult: 1.45, dur: 2.5, also: [{ kind: 'invuln', dur: 0.3 }], cd: 12, fx: 'agility' }),
      e: cone({ name: 'Rajada de Vento', el: 'flying', len: 4.2, half: 0.55, dmg: 8, cd: 10, fx: 'wind', on: { knock: 2.6 } }),
      r: dash({ name: 'Ave Brava', el: 'flying', dist: 8.5, dur: 0.3, dmg: 40, fx: 'bravebird', on: { knock: 3 } }),
    },
    evos: [
      {
        name: 'Corvisquire', art: 'corvisquire', hp: 175, scale: 1.15, cry: { text: 'Corvi-squire!', pitch: 1.3, rate: 1.2 },
        abilities: { m2: shot({ name: 'Ás Aéreo', el: 'flying', dmg: 15, range: 8, speed: 22, r: 0.34, cd: 4.5, pierce: true, fx: 'wind' }) },
      },
      {
        name: 'Corviknight', art: 'corviknight', types: ['flying', 'steel'], hp: 235, speed: 4.3, scale: 1.4, cry: { text: 'Corvi-knight', pitch: 0.6, rate: 0.9 },
        abilities: {
          q: guard({ name: 'Defesa de Ferro', kind: 'guard', mult: 0.5, dur: 3, also: [{ kind: 'shield', amt: 20, dur: 3 }], cd: 13, fx: 'harden' }),
          r: strike({ name: 'Chuva de Penas de Aço', el: 'steel', range: 9, r: 3.2, delay: 0.5, pulses: 4, gap: 0.22, dmg: 12, fx: 'steelrain', on: { slow: [0.3, 1] } }),
        },
      },
    ],
  });

  // ------------------------------------------------------------------ VOADOR: Noibat → Noivern
  reg({
    id: 'noibat', name: 'Noibat', types: ['flying', 'dragon'], type: 'flying', role: 'Morcego que ataca com ondas de som', hp: 145, speed: 4.5, art: 'noibat',
    cry: { text: 'Noi-bat!', pitch: 1.9, rate: 1.3 },
    passive: P.resist('Infiltração', ['grass', 'ground'], 0.8, 'Planta e Terrestre'),
    ai: { range: 5.5, aggression: 0.65 },
    abilities: {
      m1: shot({ name: 'Onda Sonora', el: 'flying', dmg: 7, range: 7, speed: 16, fx: 'note' }),
      m2: cone({ name: 'Sopro do Dragão', el: 'dragon', len: 4.2, half: 0.5, dmg: 13, cd: 5, fx: 'dragon', on: { paralyze: 1.5 } }),
      space: dash({ name: 'Voo Rasante', el: 'flying', dist: 6, dur: 0.24, fx: 'wind' }),
      q: guard({ name: 'Detectar', kind: 'invuln', dur: 0.8, cd: 11, fx: 'detect' }),
      e: shot({ name: 'Supersônico', el: 'normal', dmg: 3, range: 7, speed: 12, r: 0.45, cd: 10, fx: 'sonic', on: { confuse: 2, slow: [0.3, 2] } }),
      r: slam({ name: 'Estrondo', el: 'normal', r: 5, dmg: 36, cast: 0.4, fx: 'sound', on: { knock: 3 } }),
    },
    evos: [{
      name: 'Noivern', art: 'noivern', hp: 205, scale: 1.4, cry: { text: 'Noi-vern!', pitch: 0.9, rate: 1 },
      abilities: {
        m2: shot({ name: 'Pulso do Dragão', el: 'dragon', dmg: 18, range: 8.5, speed: 15, r: 0.45, cd: 4.5, fx: 'dragon', ex: { text: 'Atravessa inimigos', pierce: true } }),
        e: strike({ name: 'Furacão', el: 'flying', range: 8, r: 2.8, delay: 0.4, pulses: 3, gap: 0.3, dmg: 9, cd: 11, fx: 'hurricane', on: { confuse: 1.5 } }),
      },
    }],
  });

  // ------------------------------------------------------------------ PSÍQUICO: Ralts → Kirlia → Gardevoir
  reg({
    id: 'ralts', name: 'Ralts', types: ['psychic', 'fairy'], type: 'psychic', role: 'Psíquica que sente emoções e controla', hp: 130, speed: 4.1, art: 'ralts',
    cry: { text: 'Ralts!', pitch: 1.9, rate: 1.1 },
    passive: P.lowHp('Sincronizar', 'psychic'),
    ai: { range: 6.5, aggression: 0.55 },
    abilities: {
      m1: shot({ name: 'Confusão', el: 'psychic', dmg: 7, range: 7.5, speed: 15, fx: 'psy' }),
      m2: cone({ name: 'Voz Desarmante', el: 'fairy', len: 4.2, half: 0.6, dmg: 12, cd: 5, fx: 'fairy' }),
      space: blink({ name: 'Teleporte', el: 'psychic', dist: 6, cd: 10 }),
      q: guard({ name: 'Reflexo', kind: 'reflect', dur: 1, cd: 11, fx: 'reflect' }),
      e: shot({ name: 'Hipnose', el: 'psychic', dmg: 2, range: 7, speed: 9, r: 0.4, cd: 13, fx: 'hypno', on: { sleep: 1.5 } }),
      r: shot({ name: 'Força Lunar', el: 'fairy', dmg: 32, range: 10, speed: 12, r: 0.55, fx: 'moon', explode: { r: 2.6, dmg: 34, on: { slow: [0.4, 2] }, fx: 'moonHit' } }),
    },
    evos: [
      {
        name: 'Kirlia', art: 'kirlia', hp: 165, scale: 1.2, cry: { text: 'Kir-lia!', pitch: 1.5, rate: 1.1 },
        abilities: { m2: slam({ name: 'Brilho Deslumbrante', el: 'fairy', r: 3.2, dmg: 14, cd: 5, fx: 'fairy', on: { blind: 1.5 } }) },
      },
      {
        name: 'Gardevoir', art: 'gardevoir', hp: 200, speed: 4.2, scale: 1.4, cry: { text: 'Garde-voir', pitch: 1.2, rate: 0.95 },
        abilities: {
          q: guard({ name: 'Desejo', kind: 'heal', amt: 30, also: [{ kind: 'shield', amt: 20, dur: 2 }], cd: 13, fx: 'heal' }),
          r: strike({ name: 'Psíquico', el: 'psychic', range: 9.5, r: 3.2, delay: 0.5, dmg: 44, fx: 'psystrike', on: { stun: 1.2 } }),
        },
      },
    ],
  });

  // ------------------------------------------------------------------ INSETO: Scyther → Scizor
  reg({
    id: 'scyther', name: 'Scyther', types: ['bug', 'flying'], type: 'bug', role: 'Assassino de lâminas, muito rápido', hp: 165, speed: 4.6, art: 'scyther',
    cry: { text: 'Scy-ther!', pitch: 1.1, rate: 1.3 },
    passive: P.lowHp('Enxame', 'bug'),
    ai: { range: 1.9, aggression: 0.85 },
    abilities: {
      m1: melee({ name: 'Corte de Fúria', el: 'bug', dmg: 8, cd: 0.38, fx: 'slash', lunge: 0.25 }),
      m2: dash({ name: 'Tesoura X', el: 'bug', dist: 4, dur: 0.16, dmg: 16, cd: 5, fx: 'xscissor' }),
      space: dash({ name: 'Ataque Rápido', el: 'normal', dist: 5.5, dur: 0.16, dmg: 6, fx: 'quick' }),
      q: guard({ name: 'Duplicata', kind: 'decoy', dur: 0.6, cd: 12, fx: 'fade' }),
      e: guard({ name: 'Dança das Espadas', kind: 'power', mult: 1.35, dur: 4, also: [{ kind: 'haste', dur: 2, mult: 1.2 }], cd: 14, fx: 'swords' }),
      r: slam({ name: 'Mil Cortes', el: 'bug', r: 3, pulses: 5, gap: 0.15, dmg: 8, fx: 'slashes', follow: true }),
    },
    evos: [{
      name: 'Scizor', art: 'scizor', types: ['bug', 'steel'], hp: 215, speed: 4.4, scale: 1.25, cry: { text: 'Sci-zor!', pitch: 0.85, rate: 1.1 },
      abilities: {
        m1: melee({ name: 'Soco Projétil', el: 'steel', dmg: 9, cd: 0.42, lunge: 0.6, fx: 'steelpunch' }),
        r: dash({ name: 'Pinça de Ferro', el: 'steel', dist: 7, dur: 0.22, dmg: 40, fx: 'steel', on: { stun: 1 } }),
      },
    }],
  });

  // ------------------------------------------------------------------ INSETO: Caterpie → Metapod → Butterfree
  reg({
    id: 'caterpie', name: 'Caterpie', types: ['bug'], type: 'bug', role: 'Prende com seda e vira borboleta', hp: 145, speed: 4.0, art: 'caterpie',
    cry: { text: 'Cater-piii!', pitch: 1.9, rate: 1.2 },
    passive: P.lowHp('Pó de Escudo', 'bug'),
    ai: { range: 5, aggression: 0.55 },
    abilities: {
      m1: shot({ name: 'Picada', el: 'bug', dmg: 7, range: 6, speed: 15, fx: 'sting' }),
      m2: shot({ name: 'Fio de Seda', el: 'bug', dmg: 4, range: 7, speed: 13, r: 0.3, cd: 5, fx: 'silk', on: { slow: [0.5, 2.5], root: 0.6 } }),
      space: dash({ name: 'Investida', el: 'normal', dist: 4.5, dur: 0.22, dmg: 7, fx: 'quick' }),
      q: guard({ name: 'Endurecer', kind: 'shield', amt: 25, dur: 2.5, cd: 12, fx: 'harden' }),
      e: field({ name: 'Teia Pegajosa', el: 'bug', range: 7, r: 2.5, life: 4, cd: 12, fx: 'web', on: { slow: [0.5, 0.6] } }),
      r: cone({ name: 'Zumbido', el: 'bug', len: 5.5, half: 0.6, dmg: 30, cast: 0.3, fx: 'buzz', on: { confuse: 2 } }),
    },
    evos: [
      {
        name: 'Metapod', art: 'metapod', hp: 205, speed: 3.6, scale: 1.1, cry: { text: 'Meta-pod.', pitch: 1.0, rate: 0.8 },
        abilities: { q: guard({ name: 'Endurecer Máximo', kind: 'guard', mult: 0.4, dur: 3, also: [{ kind: 'shield', amt: 30, dur: 3 }], cd: 12, fx: 'harden' }) },
      },
      {
        name: 'Butterfree', art: 'butterfree', types: ['bug', 'flying'], hp: 190, speed: 4.4, scale: 1.3, cry: { text: 'Free! Free!', pitch: 1.6, rate: 1.1 },
        abilities: {
          m2: beam({ name: 'Raio Psíquico', el: 'psychic', len: 8, width: 0.8, dmg: 15, cast: 0.3, cd: 5, fx: 'psy', on: { confuse: 1.5 } }),
          e: strike({ name: 'Pó do Sono', el: 'grass', range: 7.5, r: 2.5, delay: 0.55, dmg: 3, cd: 13, fx: 'powder', on: { sleep: 1.6 } }),
          r: strike({ name: 'Furacão', el: 'flying', range: 9, r: 3.2, delay: 0.4, pulses: 4, gap: 0.25, dmg: 10, fx: 'hurricane', on: { confuse: 1.5 } }),
        },
      },
    ],
  });

  // ------------------------------------------------------------------ PEDRA: Larvitar → Pupitar → Tyranitar
  reg({
    id: 'larvitar', name: 'Larvitar', types: ['rock', 'ground'], type: 'rock', role: 'Pequeno brigão que vira monstro', hp: 185, speed: 3.9, art: 'larvitar',
    cry: { text: 'Lar-vitar!', pitch: 1.6, rate: 1.1 },
    passive: P.tough('Pele de Pedra', 0.85),
    ai: { range: 3, aggression: 0.7 },
    abilities: {
      m1: melee({ name: 'Mordida', el: 'dark', dmg: 9, cd: 0.5, fx: 'bite' }),
      m2: strike({ name: 'Gume de Pedra', el: 'rock', range: 7, r: 1.6, delay: 0.4, dmg: 17, cd: 5, fx: 'spikes' }),
      space: dash({ name: 'Cabeçada', el: 'rock', dist: 4.6, dur: 0.2, dmg: 8, fx: 'rock', on: { knock: 1.2 } }),
      q: guard({ name: 'Tempestade de Areia', kind: 'guard', mult: 0.6, dur: 2.5, cd: 12, fx: 'sandstorm', dmgAround: { r: 2.8, dmg: 4, on: { blind: 1.5 }, fx: 'sand' } }),
      e: shot({ name: 'Tumba de Pedras', el: 'rock', dmg: 12, range: 7.5, speed: 12, r: 0.36, cd: 10, cast: 0.3, fx: 'boulder', on: { slow: [0.45, 2] } }),
      r: strike({ name: 'Deslizamento de Pedras', el: 'rock', range: 9, r: 3, delay: 0.5, pulses: 4, gap: 0.22, dmg: 12, fx: 'rocks', on: { stun: 0.4 } }),
    },
    evos: [
      {
        name: 'Pupitar', art: 'pupitar', hp: 220, speed: 4.2, scale: 1.1, cry: { text: 'Pupi-tar!', pitch: 1.1, rate: 1.2 },
        abilities: { space: dash({ name: 'Jato de Casulo', el: 'rock', dist: 7, dur: 0.24, dmg: 10, spin: true, fx: 'jet', on: { knock: 1.5 } }) },
      },
      {
        name: 'Tyranitar', art: 'tyranitar', types: ['rock', 'dark'], hp: 275, speed: 3.8, scale: 1.45, cry: { text: 'Tyrani-taaar!', pitch: 0.45, rate: 0.8 },
        abilities: {
          m1: melee({ name: 'Triturar', el: 'dark', dmg: 12, len: 2.3, cd: 0.55, fx: 'bite' }),
          r: beam({ name: 'Hiper Raio', el: 'normal', len: 12, width: 1.8, dmg: 50, cast: 0.6, fx: 'hyper', on: { knock: 2.5 } }),
        },
      },
    ],
  });

  // ------------------------------------------------------------------ FANTASMA: Litwick → Lampent → Chandelure
  reg({
    id: 'litwick', name: 'Litwick', types: ['ghost', 'fire'], type: 'ghost', role: 'Vela assombrada que suga a vida', hp: 130, speed: 4.0, art: 'litwick',
    cry: { text: 'Lit-wick...', pitch: 1.7, rate: 1 },
    passive: P.contact('Corpo em Chamas', { burn: [2, 3] }, 0.3, 'Queimar'),
    ai: { range: 6, aggression: 0.55 },
    abilities: {
      m1: shot({ name: 'Chama Fantasma', el: 'fire', dmg: 7, range: 6.5, speed: 14, fx: 'wisp', on: { burn: [1, 2] } }),
      m2: shot({ name: 'Bola Sombria', el: 'ghost', dmg: 15, range: 8, speed: 12, r: 0.42, cd: 5, cast: 0.3, fx: 'shadow', on: { drain: 0.3 } }),
      space: dash({ name: 'Sombra Furtiva', el: 'ghost', dist: 4.6, dur: 0.26, invuln: true, fx: 'shadow' }),
      q: guard({ name: 'Minimizar', kind: 'invuln', dur: 0.6, also: [{ kind: 'haste', dur: 1.5, mult: 1.3 }], cd: 12, fx: 'fade' }),
      e: field({ name: 'Fogo Fátuo', el: 'fire', range: 7, r: 2.2, life: 3, dps: 4, cd: 12, fx: 'wispfield', on: { burn: [2, 2] } }),
      r: strike({ name: 'Inferno Fantasma', el: 'fire', range: 9, r: 3, delay: 0.6, dmg: 34, fx: 'ghostfire', on: { burn: [5, 4] } }),
    },
    evos: [
      {
        name: 'Lampent', art: 'lampent', hp: 165, scale: 1.15, cry: { text: 'Lam-pent', pitch: 1.3, rate: 1 },
        passive: P.levitate('Levitação'),
        abilities: { m2: cone({ name: 'Lança-chamas', el: 'fire', len: 5, half: 0.42, dmg: 4, dur: 1.2, interval: 0.2, cd: 6, fx: 'fire', on: { burn: [2, 2] } }) },
      },
      {
        name: 'Chandelure', art: 'chandelure', hp: 205, scale: 1.35, cry: { text: 'Chande-lure', pitch: 1.0, rate: 0.9 },
        abilities: {
          e: shot({ name: 'Hex', el: 'ghost', dmg: 14, range: 8, speed: 14, r: 0.38, cd: 10, fx: 'shadow', on: { sleep: 1.2 } }),
          r: slam({ name: 'Calor Infernal', el: 'fire', r: 4.6, dmg: 42, cast: 0.5, fx: 'ghostnova', on: { burn: [5, 4] } }),
        },
      },
    ],
  });

  // ------------------------------------------------------------------ DRAGÃO: Dratini → Dragonair → Dragonite
  reg({
    id: 'dratini', name: 'Dratini', types: ['dragon'], type: 'dragon', role: 'Serpente dragão que cresce forte', hp: 150, speed: 4.3, art: 'dratini',
    cry: { text: 'Dra-tini!', pitch: 1.7, rate: 1.1 },
    passive: P.regen('Troca de Pele', 2),
    ai: { range: 5.5, aggression: 0.6 },
    abilities: {
      m1: shot({ name: 'Sopro do Dragão', el: 'dragon', dmg: 7.5, range: 7, speed: 16, fx: 'dragon' }),
      m2: shot({ name: 'Enrolar', el: 'normal', dmg: 8, range: 6, speed: 15, r: 0.3, cd: 5.5, fx: 'wrap', on: { root: 1.1 } }),
      space: dash({ name: 'Agilidade', el: 'dragon', dist: 5, dur: 0.18, fx: 'dragon' }),
      q: guard({ name: 'Proteção', kind: 'block', dur: 1, cd: 12, fx: 'protect' }),
      e: cone({ name: 'Onda Trovão', el: 'electric', len: 4, half: 0.55, dmg: 4, cd: 10, cast: 0.15, fx: 'electric', on: { paralyze: 2 } }),
      r: dash({ name: 'Investida do Dragão', el: 'dragon', dist: 8, dur: 0.28, dmg: 38, fx: 'dragonrush', on: { stun: 1 } }),
    },
    evos: [
      {
        name: 'Dragonair', art: 'dragonair', hp: 185, scale: 1.25, cry: { text: 'Dragon-air', pitch: 1.3, rate: 1 },
        abilities: { m2: melee({ name: 'Cauda do Dragão', el: 'dragon', dmg: 16, len: 2.6, half: 1, cd: 5, fx: 'tail', on: { knock: 3 } }) },
      },
      {
        name: 'Dragonite', art: 'dragonite', types: ['dragon', 'flying'], hp: 250, speed: 4.2, scale: 1.45, cry: { text: 'Dragon-iiite!', pitch: 0.75, rate: 0.9 },
        abilities: {
          space: dash({ name: 'Voo', el: 'flying', dist: 7, jump: true, dur: 0.45, cd: 9, land: { r: 2.2, dmg: 14, fx: 'quake' } }),
          r: strike({ name: 'Meteoro do Dragão', el: 'dragon', range: 9.5, r: 3.6, delay: 0.9, pulses: 5, gap: 0.16, dmg: 13, fx: 'dracometeor' }),
        },
      },
    ],
  });

  // ------------------------------------------------------------------ DRAGÃO: Gible → Gabite → Garchomp
  reg({
    id: 'gible', name: 'Gible', types: ['dragon', 'ground'], type: 'dragon', role: 'Tubarão de terra, morde e cava', hp: 170, speed: 4.2, art: 'gible',
    cry: { text: 'Gi-ble!', pitch: 1.6, rate: 1.2 },
    passive: P.tough('Pele Áspera', 0.85),
    ai: { range: 2, aggression: 0.8 },
    abilities: {
      m1: melee({ name: 'Mordida', el: 'dark', dmg: 9, cd: 0.5, fx: 'bite' }),
      m2: melee({ name: 'Garra do Dragão', el: 'dragon', dmg: 15, len: 2.3, cd: 4, fx: 'dragonclaw' }),
      space: dash({ name: 'Cavar', el: 'ground', dist: 5.5, dur: 0.4, invuln: true, cd: 9, fx: 'dig', land: { r: 1.8, dmg: 10, fx: 'quake' } }),
      q: guard({ name: 'Tempestade de Areia', kind: 'guard', mult: 0.65, dur: 2.5, cd: 12, fx: 'sandstorm' }),
      e: field({ name: 'Tumba de Areia', el: 'ground', range: 7, r: 2, life: 3, dps: 4, cd: 11, fx: 'sand', on: { slow: [0.45, 0.6] } }),
      r: slam({ name: 'Ira do Dragão', el: 'dragon', r: 2.8, pulses: 5, gap: 0.25, dmg: 10, fx: 'outrage', follow: true }),
    },
    evos: [
      {
        name: 'Gabite', art: 'gabite', hp: 205, speed: 4.4, scale: 1.2, cry: { text: 'Ga-bite!', pitch: 1.1, rate: 1.1 },
        abilities: { space: dash({ name: 'Corte Duplo', el: 'dragon', dist: 6, dur: 0.18, dmg: 12, fx: 'dragonclaw' }) },
      },
      {
        name: 'Garchomp', art: 'garchomp', hp: 245, speed: 4.6, scale: 1.4, cry: { text: 'Gar-chomp!', pitch: 0.6, rate: 0.9 },
        abilities: {
          m1: melee({ name: 'Golpe Duplo', el: 'dragon', dmg: 11, len: 2.3, cd: 0.48, fx: 'dragonclaw' }),
          r: slam({ name: 'Terremoto', el: 'ground', ground: true, r: 5.2, pulses: 3, gap: 0.35, dmg: 17, fx: 'quake', on: { slow: [0.3, 1] } }),
        },
      },
    ],
  });

  // ------------------------------------------------------------------ SOMBRIO: Houndour → Houndoom
  reg({
    id: 'houndour', name: 'Houndour', types: ['dark', 'fire'], type: 'dark', role: 'Cão das trevas que cospe fogo', hp: 155, speed: 4.4, art: 'houndour',
    cry: { text: 'Houn-dour!', pitch: 1.5, rate: 1.2 },
    passive: P.resist('Absorver Fogo', ['fire'], 0.7, 'Fogo'),
    ai: { range: 4, aggression: 0.7 },
    abilities: {
      m1: shot({ name: 'Brasa', el: 'fire', dmg: 7, range: 6, speed: 15, fx: 'fire', on: { burn: [1, 2] } }),
      m2: melee({ name: 'Mordida', el: 'dark', dmg: 15, len: 2.2, cd: 4, fx: 'bite', on: { blind: 1 } }),
      space: dash({ name: 'Ataque Rápido', el: 'normal', dist: 5, dur: 0.16, dmg: 5, fx: 'quick' }),
      q: guard({ name: 'Uivo', kind: 'power', mult: 1.3, dur: 4, also: [{ kind: 'haste', dur: 2, mult: 1.25 }], cd: 13, fx: 'howl' }),
      e: cone({ name: 'Pulso Sombrio', el: 'dark', len: 4.6, half: 0.55, dmg: 12, cd: 9, fx: 'dark', on: { blind: 1.5 } }),
      r: cone({ name: 'Lança-chamas', el: 'fire', len: 6, half: 0.45, dmg: 6, dur: 1.6, interval: 0.16, fx: 'fire', on: { burn: [4, 3] } }),
    },
    evos: [{
      name: 'Houndoom', art: 'houndoom', hp: 205, scale: 1.3, cry: { text: 'Houn-doom!', pitch: 0.8, rate: 1 },
      abilities: {
        m2: melee({ name: 'Presa de Fogo', el: 'fire', dmg: 17, len: 2.3, cd: 4, fx: 'firefang', on: { burn: [3, 3] } }),
        r: strike({ name: 'Inferno Sombrio', el: 'fire', range: 9, r: 3.4, delay: 0.55, pulses: 2, gap: 0.35, dmg: 22, fx: 'darkfire', on: { burn: [5, 3], blind: 1.5 } }),
      },
    }],
  });

  // ------------------------------------------------------------------ SOMBRIO: Sneasel → Weavile
  reg({
    id: 'sneasel', name: 'Sneasel', types: ['dark', 'ice'], type: 'dark', role: 'Ladino rápido de garras geladas', hp: 145, speed: 4.7, art: 'sneasel',
    cry: { text: 'Snee-zel!', pitch: 1.6, rate: 1.3 },
    passive: P.lowHp('Foco Interior', 'dark'),
    ai: { range: 1.9, aggression: 0.85 },
    abilities: {
      m1: melee({ name: 'Arranhão', el: 'dark', dmg: 8, cd: 0.38, fx: 'claw', lunge: 0.3 }),
      m2: shot({ name: 'Caco de Gelo', el: 'ice', dmg: 12, range: 7, speed: 22, r: 0.3, cd: 3.5, fx: 'ice', on: { slow: [0.3, 1] } }),
      space: blink({ name: 'Finta', el: 'dark', dist: 5, dmg: 8, r: 1.5, cd: 9, fx: 'darkblink' }),
      q: guard({ name: 'Agilidade', kind: 'invuln', dur: 0.5, also: [{ kind: 'haste', dur: 2, mult: 1.4 }], cd: 11, fx: 'agility' }),
      e: melee({ name: 'Soco de Gelo', el: 'ice', dmg: 12, len: 2.2, cd: 10, fx: 'icepunch', on: { freeze: 0.9 } }),
      r: dash({ name: 'Corte Noturno', el: 'dark', dist: 6, dur: 0.18, dmg: 38, fx: 'nightslash', on: { blind: 2 } }),
    },
    evos: [{
      name: 'Weavile', art: 'weavile', hp: 185, speed: 4.8, scale: 1.25, cry: { text: 'Wea-vile!', pitch: 1.1, rate: 1.2 },
      abilities: {
        m2: beam({ name: 'Raio de Gelo', el: 'ice', len: 8, width: 0.8, dmg: 16, cast: 0.3, cd: 5, fx: 'ice', on: { slow: [0.4, 2] } }),
        r: slam({ name: 'Golpe Sombrio', el: 'dark', r: 3, pulses: 4, gap: 0.15, dmg: 12, fx: 'slashes', follow: true, on: { freeze: 0.5 } }),
      },
    }],
  });

  // ------------------------------------------------------------------ AÇO: Aron → Lairon → Aggron
  reg({
    id: 'aron', name: 'Aron', types: ['steel', 'rock'], type: 'steel', role: 'Blindado que esmaga de perto', hp: 195, speed: 3.7, art: 'aron',
    cry: { text: 'A-ron!', pitch: 1.6, rate: 1.1 },
    passive: P.sturdy('Robustez'),
    ai: { range: 2, aggression: 0.75 },
    abilities: {
      m1: melee({ name: 'Cabeça de Ferro', el: 'steel', dmg: 9, cd: 0.5, lunge: 0.3, fx: 'steelpunch' }),
      m2: melee({ name: 'Garra de Metal', el: 'steel', dmg: 15, len: 2.2, cd: 4, fx: 'claw' }),
      space: dash({ name: 'Investida', el: 'normal', dist: 4.6, dur: 0.22, dmg: 8, fx: 'quick', on: { knock: 1.5 } }),
      q: guard({ name: 'Defesa de Ferro', kind: 'guard', mult: 0.5, dur: 2.5, cd: 12, fx: 'harden' }),
      e: shot({ name: 'Tumba de Pedras', el: 'rock', dmg: 12, range: 7.5, speed: 12, r: 0.36, cd: 10, cast: 0.3, fx: 'boulder', on: { slow: [0.45, 2] } }),
      r: dash({ name: 'Pancada Pesada', el: 'steel', dist: 6, jump: true, dur: 0.4, land: { r: 3, dmg: 36, on: { stun: 0.8 }, fx: 'quake' } }),
    },
    evos: [
      {
        name: 'Lairon', art: 'lairon', hp: 230, scale: 1.2, cry: { text: 'Lai-ron!', pitch: 1.1, rate: 1 },
        abilities: { m2: melee({ name: 'Cauda de Ferro', el: 'steel', dmg: 18, len: 2.6, half: 1, cd: 4.5, fx: 'tail', on: { knock: 2.5 } }) },
      },
      {
        name: 'Aggron', art: 'aggron', hp: 285, speed: 3.6, scale: 1.45, cry: { text: 'Ag-grooon!', pitch: 0.45, rate: 0.8 },
        abilities: {
          e: strike({ name: 'Gume de Pedra', el: 'rock', range: 8, r: 2, delay: 0.4, dmg: 20, cd: 9, fx: 'spikes', on: { stun: 0.5 } }),
          r: slam({ name: 'Terremoto', el: 'ground', ground: true, r: 5, pulses: 2, gap: 0.4, dmg: 24, fx: 'quake', on: { stun: 0.6 } }),
        },
      },
    ],
  });

  // ------------------------------------------------------------------ AÇO: Beldum → Metang → Metagross
  reg({
    id: 'beldum', name: 'Beldum', types: ['steel', 'psychic'], type: 'steel', role: 'Cérebro de metal que vira supercomputador', hp: 170, speed: 4.0, art: 'beldum',
    cry: { text: 'Bel-dum', pitch: 1.4, rate: 1.2 },
    passive: P.levitate('Levitação'),
    ai: { range: 4, aggression: 0.65 },
    abilities: {
      m1: shot({ name: 'Bala de Ferro', el: 'steel', dmg: 8, range: 6.5, speed: 17, fx: 'steel' }),
      m2: dash({ name: 'Investida', el: 'normal', dist: 5, dur: 0.2, dmg: 14, cd: 6, fx: 'steel', on: { knock: 2 } }),
      space: dash({ name: 'Levitar Magnético', el: 'steel', dist: 5, dur: 0.22, fx: 'steel' }),
      q: guard({ name: 'Defesa de Ferro', kind: 'shield', amt: 30, dur: 2.5, cd: 12, fx: 'harden' }),
      e: shot({ name: 'Confusão', el: 'psychic', dmg: 10, range: 7.5, speed: 15, r: 0.35, cd: 10, fx: 'psy', on: { confuse: 2, slow: [0.3, 1.5] } }),
      r: dash({ name: 'Punho Meteoro', el: 'steel', dist: 7, dur: 0.24, dmg: 36, fx: 'meteorpunch', on: { stun: 1 } }),
    },
    evos: [
      {
        name: 'Metang', art: 'metang', hp: 210, scale: 1.2, cry: { text: 'Me-tang', pitch: 1.0, rate: 1.1 },
        abilities: { e: strike({ name: 'Psíquico', el: 'psychic', range: 8, r: 2.2, delay: 0.45, dmg: 16, cd: 10, fx: 'psystrike', on: { stun: 0.6 } }) },
      },
      {
        name: 'Metagross', art: 'metagross', hp: 255, scale: 1.4, cry: { text: 'Meta-gross', pitch: 0.5, rate: 0.85 },
        abilities: {
          m2: dash({ name: 'Punho Meteoro', el: 'steel', dist: 5, dur: 0.2, dmg: 20, cd: 5.5, fx: 'meteorpunch', on: { knock: 3 } }),
          r: strike({ name: 'Chuva de Meteoros', el: 'steel', range: 9.5, r: 3.5, delay: 0.8, dmg: 46, fx: 'meteor', on: { stun: 1 } }),
        },
      },
    ],
  });

  // ------------------------------------------------------------------ FADA: Clefairy → Clefable
  // Metrônomo: sorteia um golpe de outro tipo a cada uso (como no anime, nunca se sabe o que vem).
  const metro = [
    shot({ name: 'Explosão de Fogo', el: 'fire', dmg: 16, range: 8, speed: 13, r: 0.45, fx: 'fireblast', explode: { r: 2, dmg: 14, on: { burn: [3, 3] }, fx: 'fireblastHit' } }),
    beam({ name: 'Raio de Gelo', el: 'ice', len: 8, width: 0.8, dmg: 18, fx: 'ice', on: { freeze: 0.8 } }),
    strike({ name: 'Trovão', el: 'electric', range: 9, r: 2.4, delay: 0.5, dmg: 22, fx: 'thunder', on: { paralyze: 2 } }),
    beam({ name: 'Hidro Bomba', el: 'water', len: 9, width: 1.1, dmg: 20, fx: 'water', on: { knock: 2.5 } }),
    slam({ name: 'Terremoto', el: 'ground', ground: true, r: 3.6, dmg: 18, fx: 'quake' }),
    shot({ name: 'Bola Sombria', el: 'ghost', dmg: 20, range: 8, speed: 12, r: 0.45, fx: 'shadow' }),
    cone({ name: 'Canção', el: 'normal', len: 4.5, half: 0.6, dmg: 2, fx: 'sing', on: { sleep: 1.5 } }),
  ];
  const metronome = {
    name: 'Metrônomo', cd: 6, range: 8, fx: 'metronome',
    desc: 'Balança os dedos e usa um golpe aleatório: Explosão de Fogo, Raio de Gelo, Trovão, Hidro Bomba, Terremoto, Bola Sombria ou Canção',
    use(g, f, ex) {
      const ab = U.pick(metro);
      ab._slot = 'm2'; ab.kind = 'ability';
      g.text(f.x, f.y - 2.6, ab.name + '!', PR.Types.colors[ab.fx === 'sing' ? 'fairy' : 'normal'], 1, 0.9);
      g.fx('metronome', { f });
      ab.use(g, f, ex);
    },
  };

  reg({
    id: 'clefairy', name: 'Clefairy', types: ['fairy'], type: 'fairy', role: 'Fada da lua, imprevisível', hp: 165, speed: 4.0, art: 'clefairy',
    cry: { text: 'Clefairy! Pi pi!', pitch: 1.8, rate: 1.1 },
    passive: P.regen('Guarda Mágica', 2.5),
    ai: { range: 5.5, aggression: 0.55 },
    abilities: {
      m1: shot({ name: 'Brilho Lunar', el: 'fairy', dmg: 7, range: 6.5, speed: 15, fx: 'fairy' }),
      m2: metronome,
      space: dash({ name: 'Salto Lunar', el: 'fairy', dist: 5, jump: true, dur: 0.38, fx: 'fairy' }),
      q: guard({ name: 'Luz da Lua', kind: 'heal', amt: 28, cd: 13, fx: 'moonlight' }),
      e: cone({ name: 'Canção', el: 'normal', len: 4.5, half: 0.6, dmg: 2, cd: 13, cast: 0.2, fx: 'sing', on: { sleep: 1.6 } }),
      r: strike({ name: 'Meteoro Lunar', el: 'fairy', range: 9, r: 3.2, delay: 0.7, dmg: 34, fx: 'moonfall', on: { slow: [0.5, 2] } }),
    },
    evos: [{
      name: 'Clefable', art: 'clefable', hp: 210, scale: 1.25, cry: { text: 'Cle-fable!', pitch: 1.2, rate: 1 },
      abilities: {
        m1: melee({ name: 'Tapa Duplo', el: 'fairy', dmg: 9, len: 2, cd: 0.45, fx: 'punch' }),
        q: guard({ name: 'Luz da Lua', kind: 'heal', amt: 38, also: [{ kind: 'shield', amt: 15, dur: 2 }], cd: 13, fx: 'moonlight' }),
      },
    }],
  });

  // ------------------------------------------------------------------ FADA: Togepi → Togetic → Togekiss
  reg({
    id: 'togepi', name: 'Togepi', types: ['fairy'], type: 'fairy', role: 'Ovinho da sorte que vira anjo', hp: 145, speed: 4.0, art: 'togepi',
    cry: { text: 'Toge-priii!', pitch: 2.0, rate: 1.2 },
    passive: P.sturdy('Esperança'),
    ai: { range: 5.5, aggression: 0.5 },
    abilities: {
      m1: shot({ name: 'Estrelas Mágicas', el: 'normal', dmg: 7, range: 6.5, speed: 15, fx: 'star' }),
      m2: shot({ name: 'Ovo Bomba', el: 'normal', dmg: 10, range: 7, speed: 11, r: 0.36, cd: 5, fx: 'egg', explode: { r: 1.8, dmg: 12, fx: 'explode' } }),
      space: dash({ name: 'Rolagem', el: 'normal', dist: 4.6, dmg: 6, spin: true, fx: 'roll' }),
      q: guard({ name: 'Proteção', kind: 'block', dur: 1, cd: 12, fx: 'protect' }),
      e: shot({ name: 'Doce Beijo', el: 'fairy', dmg: 3, range: 6.5, speed: 11, r: 0.4, cd: 11, fx: 'heart', on: { confuse: 2, slow: [0.35, 2] } }),
      r: field({ name: 'Bênção Estelar', el: 'fairy', r: 4, life: 3, dps: 7, heal: 8, follow: true, fx: 'blessing' }),
    },
    evos: [
      {
        name: 'Togetic', art: 'togetic', types: ['fairy', 'flying'], hp: 180, speed: 4.2, scale: 1.15, cry: { text: 'Toge-tic!', pitch: 1.6, rate: 1.1 },
        abilities: { space: dash({ name: 'Voo', el: 'flying', dist: 6.5, jump: true, dur: 0.42, fx: 'wind', land: { r: 1.8, dmg: 10, fx: 'fairy' } }) },
      },
      {
        name: 'Togekiss', art: 'togekiss', hp: 220, speed: 4.4, scale: 1.4, cry: { text: 'Toge-kiss!', pitch: 1.3, rate: 1 },
        abilities: {
          m2: shot({ name: 'Ar Cortante', el: 'flying', dmg: 10, n: 2, spread: 0.12, range: 8, speed: 17, cd: 4.5, pierce: true, fx: 'wind', on: { blind: 0.6 } }),
          r: slam({ name: 'Brilho Celestial', el: 'fairy', r: 5, dmg: 38, cast: 0.4, fx: 'fairynova', heal: 20, on: { blind: 2 } }),
        },
      },
    ],
  });
})(window.PR);
