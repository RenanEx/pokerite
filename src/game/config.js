// Regras e números base do MVP (documento de design, seção "Sistemas compartilhados").
// Unidades: metros e segundos. Mudar aqui afeta todos os Pokémon.
(function (PR) {
  PR.Config = {
    ARENA_R: 15, // arena circular de ~30 m de diâmetro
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
  PR.Types = {
    chart: {
      electric: { electric: 0.8, fire: 1, water: 1.25, grass: 0.8 },
      fire: { electric: 1, fire: 0.8, water: 0.8, grass: 1.25 },
      water: { electric: 1, fire: 1.25, water: 0.8, grass: 0.8 },
      grass: { electric: 1, fire: 0.8, water: 1.25, grass: 0.8 },
    },
    colors: {
      electric: '#ffd83a',
      fire: '#ff7a2a',
      water: '#41a6ff',
      grass: '#53d162',
      poison: '#b35bd6',
      neutral: '#e8e8e8',
    },
    mult(atk, def) {
      const row = this.chart[atk];
      return row && row[def] != null ? row[def] : 1;
    },
  };
})(window.PR);
