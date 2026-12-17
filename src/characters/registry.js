// Registro de personagens. Cada arquivo em src/characters descreve um Pokémon:
// números, papel e o que cada golpe faz. Nome, tipo e arte podem ser trocados
// aqui sem mexer no motor (útil se um dia as criaturas virarem originais).
(function (PR) {
  const list = [];
  PR.Characters = {
    register(def) { list.push(def); },
    get(id) { return list.find((c) => c.id === id) || list[0]; },
    all() { return list.slice(); },
  };

  // Bônus de passiva padrão: abaixo de 35% de vida, golpes do próprio tipo causam +20%.
  PR.Characters.lowHpBoost = (name, element, label) => ({
    name,
    desc: `Abaixo de 35% de vida, golpes de ${label} causam +20% de dano`,
    outMult: (f, o) => (o.element === element && f.hp < f.maxHp * 0.35 ? 1.2 : 1),
  });
})(window.PR);
