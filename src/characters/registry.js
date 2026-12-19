// Registro de personagens. Cada arquivo em src/characters descreve um Pokémon:
// números, papel e o que cada golpe faz. Nome, tipo e arte podem ser trocados
// aqui sem mexer no motor (útil se um dia as criaturas virarem originais).
//
// Evoluções: def.evos = [{ name, art, hp, speed, types, abilities: { slot: golpe novo }, ... }, ...]
// Cada forma herda tudo da anterior e troca só o que disser. O registro monta
// def.stages = [forma 0, forma 1, forma 2]; em cada forma, .evo aponta para a próxima
// (ou null na forma final) e .stage diz o número do estágio.
(function (PR) {
  const list = [];
  const SLOTS = ['m1', 'm2', 'space', 'q', 'e', 'r'];

  function prepAbility(ab, slot) {
    if (!ab || ab._slot === slot) return ab;
    ab._slot = slot;
    if (slot === 'r') { ab.ult = true; if (ab.cd == null) ab.cd = 0; }
    if (!ab.kind) ab.kind = slot === 'm1' ? 'm1' : slot === 'r' ? 'ult' : 'ability';
    return ab;
  }

  function buildStages(def) {
    const C = PR.Config;
    def.stage = 0;
    def.base = def;
    if (!def.types) def.types = [def.type];
    if (!def.typeLabel) def.typeLabel = def.types.map((t) => PR.Types.labels[t]).join('/');
    for (const s of SLOTS) prepAbility(def.abilities[s], s);
    const stages = [def];
    const evos = def.evos || (def.evo && def.evo.name ? [def.evo] : []);
    let prev = def;
    evos.forEach((e, i) => {
      const st = Object.assign({}, prev, e);
      st.stage = i + 1;
      st.base = def;
      st.id = def.id;
      st.art = e.art || prev.art;
      st.hp = e.hp || Math.round(prev.hp * C.EVO_HP);
      st.speed = e.speed || +(prev.speed * C.EVO_SPEED).toFixed(2);
      st.types = e.types || prev.types;
      st.type = e.type || st.types[0];
      st.typeLabel = e.typeLabel || (e.types ? st.types.map((t) => PR.Types.labels[t]).join('/') : prev.typeLabel);
      st.abilities = Object.assign({}, prev.abilities, e.abilities || {});
      for (const s of SLOTS) prepAbility(st.abilities[s], s);
      st.newSlots = Object.keys(e.abilities || {});
      st.scale = e.scale || (prev.scale || 1) * 1.12;
      st.cry = e.cry || { text: st.name, pitch: Math.max(0.4, (prev.cry ? prev.cry.pitch : 1.4) - 0.3), rate: 1 };
      stages.push(st);
      prev = st;
    });
    stages.forEach((st, i) => { st.evo = stages[i + 1] || null; st.stages = stages; });
    if (!def.cry) def.cry = { text: def.name, pitch: 1.4, rate: 1.1 };
    if (!def.scale) def.scale = 1;
    def.stages = stages;
    return def;
  }

  PR.Characters = {
    register(def) { list.push(def); if (PR.Types) buildStages(def); },
    get(id) { return list.find((c) => c.id === id) || list[0]; },
    all() { return list.slice(); },
    SLOTS,
  };

  // Bônus de passiva padrão: abaixo de 35% de vida, golpes do próprio tipo causam +20%.
  PR.Characters.lowHpBoost = (name, element, label) => ({
    name,
    desc: `Abaixo de 35% de vida, golpes de ${label} causam +20% de dano`,
    outMult: (f, o) => (o.element === element && f.hp < f.maxHp * 0.35 ? 1.2 : 1),
  });
})(window.PR);
