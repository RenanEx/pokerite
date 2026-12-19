// Estado de um Pokémon em combate. Não sabe desenhar nada: a arte fica em src/art.
(function (PR) {
  const C = PR.Config;

  function freshStatuses() {
    return {
      stun: 0, root: 0, sleep: 0, paralyze: 0, paralyzeCast: false, soaked: 0,
      invuln: 0, block: 0, reflect: 0, stunImmune: 0, blind: 0,
      slows: [], burn: null, poison: null, seed: null, shield: null,
      soakStacks: 0, soakTimer: 0, frozen: 0,
    };
  }

  class Fighter {
    constructor(def, team, slot, controller, name) {
      this.baseDef = def;
      this.def = def;
      this.stage = 0; // estágio de evolução (0 = forma inicial), mantido entre rounds
      this.team = team;
      this.slot = slot;
      this.controller = controller;
      this.name = name;
      this.r = C.FIGHTER_R;
      this.maxHp = def.hp;
      this.ult = 0;
      this.evo = 0; // barra de evolução (0 a 100), mantida entre rounds
      this.isFighter = true;
      this.stats = { dealt: 0, healed: 0, taken: 0, shots: 0, hits: 0 };
      this.resetRound(0, 0);
    }

    resetRound(x, y) {
      this.x = x; this.y = y;
      this.vx = 0; this.vy = 0;
      this.aim = this.team === 0 ? 0 : Math.PI;
      this.aimX = x + Math.cos(this.aim) * 3;
      this.aimY = y;
      this.hp = this.maxHp;
      this.gray = 0;
      this.energy = 0;
      this.cd = { m1: 0, m2: 0, space: 0, q: 0, e: 0, r: 0, evo: 0 };
      this.s = freshStatuses();
      this.casting = null;
      this.channel = null;
      this.dash = null;
      this.push = null;
      this.dead = false;
      this.lastHurt = -99;
      this.flash = 0;
      this.walk = 0;
      this.moving = false;
      this.extra = {}; // estado próprio de cada kit (cargas extras etc.)
      this.intent = null;
    }

    get alive() { return !this.dead; }
    get disabled() { return this.s.stun > 0 || this.s.sleep > 0; }
    get rooted() { return this.s.root > 0 || this.disabled; }
    get protectedFromAll() { return this.s.invuln > 0 || this.s.block > 0; }

    slowAmount() {
      let max = 0, stack = 0;
      for (const sl of this.s.slows) {
        if (sl.stack) stack += sl.amt; else max = Math.max(max, sl.amt);
      }
      let total = Math.min(0.6, max + stack);
      if (this.s.paralyze > 0) total = Math.max(total, C.PARALYZE_SLOW) + (total > 0 ? 0.1 : 0);
      return Math.min(0.7, total);
    }

    get evolved() { return this.stage > 0; }
    get displayName() { return this.def.name; }
    // troca para a forma do estágio (vida, golpes, modelo e tipo vêm da forma)
    setStage(n) {
      const st = this.baseDef.stages ? this.baseDef.stages[n] : null;
      if (!st) return;
      this.stage = n;
      this.def = st;
      this.maxHp = st.hp;
    }
    get artKey() { return this.def.art; }

    moveSpeed() {
      let sp = this.def.speed * (1 - this.slowAmount());
      if (this.extra.hasteUntil > (this.extra.now || 0)) sp *= this.extra.hasteMult || 1;
      if (this.casting) sp *= this.casting.moveMult;
      if (this.channel) sp *= this.channel.moveMult;
      return sp;
    }

    statusList() {
      const s = this.s, out = [];
      if (s.frozen > 0) out.push('frozen');
      else if (s.stun > 0) out.push('stun');
      if (s.blind > 0) out.push('blind');
      if (s.sleep > 0) out.push('sleep');
      if (s.root > 0) out.push('root');
      if (s.paralyze > 0) out.push('paralyze');
      if (s.burn) out.push('burn');
      if (s.poison) out.push('poison');
      if (s.soaked > 0) out.push('soaked');
      if (s.seed) out.push('seed');
      if (s.slows.length && s.paralyze <= 0) out.push('slow');
      if (s.invuln > 0) out.push('invuln');
      if (s.block > 0) out.push('block');
      if (s.shield) out.push('shield');
      return out;
    }
  }

  PR.Fighter = Fighter;
})(window.PR);
