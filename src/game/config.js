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
    EVO_MIN_ROUND: 3, // liberada a partir deste round
    EVO_PER_DEALT: 0.34, // ~1% a cada 3 de dano causado
    EVO_CAST: 0.9, // tempo da transformação (invulnerável)
    EVO_HP: 1.25, // vida máxima
    EVO_DMG: 1.15, // dano causado
    EVO_SPEED: 1.06, // velocidade
    EVO_CDR: 0.9, // recarga das habilidades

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
  // Imunidades do jogo original viram 0,8x. Com dois tipos, os multiplicadores se somam,
  // mas o total fica sempre entre 0,8x e 1,25x.
  PR.Types = {
    chart: {
      electric: { electric: 0.8, grass: 0.8, water: 1.25, flying: 1.25, ground: 0.8 },
      fire: { fire: 0.8, water: 0.8, rock: 0.8, grass: 1.25 },
      water: { water: 0.8, grass: 0.8, fire: 1.25, rock: 1.25, ground: 1.25 },
      grass: { fire: 0.8, grass: 0.8, flying: 0.8, poison: 0.8, water: 1.25, rock: 1.25, ground: 1.25 },
      ghost: { ghost: 1.25, psychic: 1.25 },
      fighting: { psychic: 0.8, flying: 0.8, ghost: 0.8, poison: 0.8, rock: 1.25 },
      rock: { fighting: 0.8, ground: 0.8, fire: 1.25, flying: 1.25 },
      psychic: { psychic: 0.8, fighting: 1.25, poison: 1.25 },
      flying: { electric: 0.8, rock: 0.8, grass: 1.25, fighting: 1.25 },
    },
    colors: {
      electric: '#ffd83a',
      fire: '#ff7a2a',
      water: '#41a6ff',
      grass: '#53d162',
      ghost: '#9a6ff0',
      fighting: '#e0603f',
      rock: '#c4a75a',
      psychic: '#ff6fb0',
      flying: '#8fc0ff',
      poison: '#b35bd6',
      neutral: '#e8e8e8',
    },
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
