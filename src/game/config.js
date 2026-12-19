// Regras e números base do MVP (documento de design, seção "Sistemas compartilhados").
// Unidades: metros e segundos. Mudar aqui afeta todos os Pokémon.
(function (PR) {
  PR.Config = {
    ARENA_R: 15, // arena circular de ~30 m de diâmetro
    TILT: 0.74, // câmera inclinada: o chão é achatado na vertical (efeito de perspectiva)
    FIGHTER_R: 0.55,

    ROUNDS_TO_WIN: 3, // melhor de 5
    COUNTDOWN: 3,
    ROUND_END_TIME: 3,

    ORB_TIME: 15,
    ORB_HP: 40,
    ORB_R: 0.8,
    ORB_HEAL: 20,
    ORB_ENERGY: 25,

    CAPSULE_TIME: 30,
    CAPSULE_HEAL: 15,
    CAPSULE_RESPAWN: 20,
    CAPSULE_R: 0.6,

    RING_START: 60, // 1v1
    RING_CLOSE_TIME: 20,
    RING_MIN_FRAC: 0.25,
    RING_DPS: 8,

    GRAY_FRAC: 0.3,
    GRAY_DELAY: 3,
    GRAY_REGEN: 2,

    ENERGY_M1: 5,
    ENERGY_ABILITY: 3,
    EX_COST: 25,

    ULT_PER_DEALT: 0.5, // 1% a cada 2 de dano causado
    ULT_PER_TAKEN: 0.25, // 1% a cada 4 de dano recebido

    // Evolução: barra própria que só enche batendo no inimigo, mantida entre rounds.
    EVO_MIN_ROUND: 2, // 1ª evolução liberada a partir deste round
    EVO_ROUNDS: [2, 3], // round mínimo de cada estágio (2ª evolução a partir do round 3)
    EVO_PER_DEALT: 0.34, // ~1% a cada 3 de dano causado
    EVO_CAST: 0.9, // tempo da transformação (invulnerável)
    EVO_HP: 1.2, // vida máxima por estágio (se a forma não disser a própria vida)
    EVO_DMG: 0.1, // +10% de dano causado por estágio
    EVO_SPEED: 1.03, // velocidade por estágio
    EVO_CDR: 0.95, // recarga das habilidades por estágio

    // Hitbox contra projéteis um pouco menor que o corpo: errar fica mais fácil de punir.
    HURTBOX: 0.8,

    STUN_IMMUNE: 1,
    MAX_CC: 1.5,
    PARALYZE_SLOW: 0.25,
    PARALYZE_CAST: 0.3,

    // Pilares de cobertura nas diagonais (bloqueiam projéteis e movimento).
    PILLARS: [
      { x: -6, y: -6, r: 1.2 },
      { x: 6, y: -6, r: 1.2 },
      { x: -6, y: 6, r: 1.2 },
      { x: 6, y: 6, r: 1.2 },
    ],
    // Cápsulas de vida, uma de cada lado do eixo entre as bases.
    CAPSULES: [
      { x: 0, y: -9.5 },
      { x: 0, y: 9.5 },
    ],
    SPAWNS: [
      { x: -10, y: 0 },
      { x: 10, y: 0 },
    ],
  };

  // Vantagem de tipo: 1,25x forte, 0,8x fraco (linha ataca, coluna defende).
  // Tabela completa dos 18 tipos. Imunidades do jogo original viram 0,8x. Com dois tipos,
  // os multiplicadores se somam, mas o total fica sempre entre 0,8x e 1,25x.
  const S = 1.25, W = 0.8;
  PR.Types = {
    chart: {
      normal: { rock: W, ghost: W, steel: W },
      fire: { fire: W, water: W, grass: S, ice: S, bug: S, rock: W, dragon: W, steel: S },
      water: { fire: S, water: W, grass: W, ground: S, rock: S, dragon: W },
      electric: { water: S, electric: W, grass: W, ground: W, flying: S, dragon: W },
      grass: { fire: W, water: S, grass: W, poison: W, ground: S, flying: W, bug: W, rock: S, dragon: W, steel: W },
      ice: { fire: W, water: W, grass: S, ice: W, ground: S, flying: S, dragon: S, steel: W },
      fighting: { normal: S, ice: S, poison: W, flying: W, psychic: W, bug: W, rock: S, ghost: W, dark: S, steel: S, fairy: W },
      poison: { grass: S, poison: W, ground: W, rock: W, ghost: W, steel: W, fairy: S },
      ground: { fire: S, electric: S, grass: W, poison: S, flying: W, bug: W, rock: S, steel: S },
      flying: { electric: W, grass: S, fighting: S, bug: S, rock: W, steel: W },
      psychic: { fighting: S, poison: S, psychic: W, dark: W, steel: W },
      bug: { fire: W, grass: S, fighting: W, poison: W, flying: W, psychic: S, ghost: W, dark: S, steel: W, fairy: W },
      rock: { fire: S, ice: S, fighting: W, ground: W, flying: S, bug: S, steel: W },
      ghost: { normal: W, psychic: S, ghost: S, dark: W },
      dragon: { dragon: S, steel: W, fairy: W },
      dark: { fighting: W, psychic: S, ghost: S, dark: W, fairy: W },
      steel: { fire: W, water: W, electric: W, ice: S, rock: S, steel: W, fairy: S },
      fairy: { fire: W, fighting: S, poison: W, dragon: S, dark: S, steel: W },
    },
    colors: {
      normal: '#c8c6a4',
      fire: '#ff7a2a',
      water: '#41a6ff',
      electric: '#ffd83a',
      grass: '#53d162',
      ice: '#8ee8f0',
      fighting: '#e0603f',
      poison: '#b35bd6',
      ground: '#e2bf65',
      flying: '#8fc0ff',
      psychic: '#ff6fb0',
      bug: '#a8c825',
      rock: '#c4a75a',
      ghost: '#9a6ff0',
      dragon: '#7a5cff',
      dark: '#8a6a58',
      steel: '#b8c4d8',
      fairy: '#ff9ad8',
      neutral: '#e8e8e8',
    },
    labels: {
      normal: 'Normal', fire: 'Fogo', water: 'Água', electric: 'Elétrico', grass: 'Planta', ice: 'Gelo',
      fighting: 'Lutador', poison: 'Venenoso', ground: 'Terrestre', flying: 'Voador', psychic: 'Psíquico', bug: 'Inseto',
      rock: 'Pedra', ghost: 'Fantasma', dragon: 'Dragão', dark: 'Sombrio', steel: 'Aço', fairy: 'Fada',
    },
    order: ['normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'],
    mult(atk, defTypes) {
      const row = this.chart[atk];
      if (!row) return 1;
      const list = Array.isArray(defTypes) ? defTypes : [defTypes];
      let m = 1;
      for (const t of list) if (row[t] != null) m *= row[t];
      return Math.min(1.25, Math.max(0.8, m));
    },
  };
})(window.PR);
