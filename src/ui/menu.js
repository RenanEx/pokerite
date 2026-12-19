// Tela de escolha (vitrine 3D, filtros por tipo, cadeia de evolução), pausa e resultado.
(function (PR) {
  const $ = (id) => document.getElementById(id);
  const KEYS = { m1: 'M1', m2: 'M2', space: 'Espaço', q: 'Q', e: 'E', r: 'R' };
  const KEYS_TOUCH = { m1: 'Básico', m2: 'Golpe 1', space: 'Mobilidade', q: 'Defesa', e: 'Golpe 2', r: 'Ultimate' };
  const LS = 'pokerite.menu';
  const saved = (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })();

  const state = Object.assign({ mode: 'bot', difficulty: 'normal', p1: 'pikachu', p2: 'charmander' }, saved);
  const ui = { side: 'p1', filter: 'all', view: { p1: 0, p2: 0 } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tcol = (t) => PR.Types.colors[t] || '#999';
  const audio = () => PR.Audio || { ui() {}, say() {}, music() {} };

  function save() { try { localStorage.setItem(LS, JSON.stringify({ mode: state.mode, difficulty: state.difficulty, p1: state.p1, p2: state.p2 })); } catch (e) { /* sem armazenamento */ } }

  // ------------------------------------------------------------------ golpes
  function kitHtml(def) {
    const keys = PR.Touch && PR.Touch.enabled ? KEYS_TOUCH : KEYS;
    const fresh = new Set(def.newSlots || []);
    const rows = PR.SLOTS.map((s) => {
      const a = def.abilities[s];
      const ex = a.ex ? ` <span class="ex">EX: ${a.ex}.</span>` : '';
      const nw = fresh.has(s) ? ' <span class="new">NOVO</span>' : '';
      const el = a.el || a.element;
      const dot = el ? `<span class="tdot" style="background:${tcol(el)}"></span>` : '';
      return `<tr><td class="k">${keys[s]}</td><td class="n">${dot}${esc(a.name)}${nw}</td><td>${esc(a.desc || '')}.${ex}</td></tr>`;
    }).join('');
    return `<h4>${esc(def.name)} · ${esc(def.typeLabel)} · ${esc(def.role)} · ${def.hp} de vida</h4>
      <div class="passive"><b>Passiva — ${esc(def.passive.name)}:</b> ${esc(def.passive.desc)}.</div>
      <table>${rows}</table>`;
  }
  function kitModal() {
    const id = state[ui.side], base = PR.Characters.get(id);
    const stages = base.stages || [base];
    let cur = ui.view[ui.side] || 0;
    const draw = () => {
      const tabs = stages.length > 1 ? `<div class="tabs">${stages.map((s, i) => `<button data-i="${i}" class="${i === cur ? 'on' : ''}">${esc(s.name)}</button>`).join('')}</div>` : '';
      $('modalBody').innerHTML = `<div class="kit">${tabs}${kitHtml(stages[cur])}</div>
        <p class="hint">Evolui durante a luta: a barra enche causando dano. 1ª evolução a partir do round ${PR.Config.EVO_ROUNDS[0]}, 2ª a partir do round ${PR.Config.EVO_ROUNDS[1]}. Cada forma ganha vida, força e pelo menos um golpe novo.</p>`;
      $('modalBody').querySelectorAll('.tabs button').forEach((b) => { b.onclick = () => { cur = +b.dataset.i; audio().ui('type'); draw(); }; });
    };
    draw();
    openModal();
  }

  function touchControlsHtml() {
    return `<div class="box"><b>Controles no celular</b> (jogue com o celular deitado)<br>
      <b>Andar:</b> encoste o polegar esquerdo em qualquer lugar da metade esquerda e arraste.<br>
      <b>Ataque básico:</b> segure o botão grande. A mira vai sozinha no inimigo mais perto.<br>
      <b>Golpes:</b> toque para usar com mira automática, ou arraste para mirar e solte para usar.
      Para cancelar, solte em cima do <b>X</b>.<br>
      <b>EX:</b> toque em EX e depois no golpe (gasta 25 de energia). <b>Evoluir:</b> botão EVO quando a barra encher. <b>Pausa:</b> toque no relógio.</div>`;
  }
  function rulesHtml() {
    return `<div class="box"><b>Regras do round</b><br>
      Melhor de 5 rounds. Aos 15 s surge o <b>orb</b> no centro (cura e energia para quem der o último golpe).
      Aos 30 s aparecem as <b>cápsulas de vida</b>. Aos 60 s começa a <b>morte súbita</b>: o anel fecha e tira vida de quem ficar fora.<br>
      <b>Evolução:</b> a barra enche causando dano; 1ª evolução a partir do round ${PR.Config.EVO_ROUNDS[0]}, 2ª a partir do round ${PR.Config.EVO_ROUNDS[1]}.<br>
      <b>Tipos:</b> golpe forte contra o tipo causa 25% a mais; fraco, 20% a menos.</div>`;
  }
  function controlsHtml() {
    if (PR.Touch && PR.Touch.enabled) return touchControlsHtml() + rulesHtml();
    const p2 = state.mode === 'versus'
      ? `<div class="box"><b>Jogador 2</b> (mira automática no oponente)<br>
         Mover: <b>setas</b><br>
         M1 <b>Num2</b> ou <b>J</b> · M2 <b>Num1</b> ou <b>K</b> · Mobilidade <b>Num0</b> ou <b>L</b><br>
         Q <b>Num4</b> ou <b>U</b> · E <b>Num5</b> ou <b>I</b> · R <b>Num6</b> ou <b>O</b> · EX <b>Num Enter</b> ou <b>H</b><br>
         Controle de videogame também funciona (sticks + botões).</div>` : '';
    return `<div class="box"><b>Jogador 1</b><br>
      Mover: <b>WASD</b> · Mirar: <b>mouse</b><br>
      Ataque básico: <b>botão esquerdo</b> (segure) · Habilidade: <b>botão direito</b><br>
      Mobilidade: <b>Espaço</b> · Defensiva: <b>Q</b> · Controle: <b>E</b> · Ultimate: <b>R</b><br>
      <b>Shift</b> + golpe = versão EX (gasta 25 de energia) · <b>F</b> evoluir · <b>Tab</b> placar · <b>Esc</b> pausa</div>${p2}${rulesHtml()}`;
  }
  function openModal() { $('modal').classList.remove('hidden'); }
  function closeModal() { $('modal').classList.add('hidden'); }

  // ------------------------------------------------------------------ retratos
  const imgCache = new Map();
  function portraitInto(holder, art, color) {
    holder.innerHTML = '';
    const cv = document.createElement('canvas');
    cv.width = cv.height = 160;
    holder.appendChild(cv);
    const paint = (img) => {
      const c = cv.getContext('2d');
      c.clearRect(0, 0, 160, 160);
      if (img) c.drawImage(img, 0, 0);
      else {
        c.fillStyle = color || '#888';
        c.globalAlpha = 0.5; c.beginPath(); c.arc(80, 80, 60, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
        PR.Art.drawPortrait(c, art, 84, 70, 120);
      }
    };
    if (imgCache.has(art)) paint(imgCache.get(art));
    else if (PR.Showcase && PR.Showcase.ok) { paint(null); holder.classList.add('loading'); pending.push({ art, paint, holder }); }
    else paint(null);
  }
  let pending = [];
  function flushPortraits() {
    if (!pending.length) return;
    const list = pending; pending = [];
    const arts = [...new Set(list.map((p) => p.art))];
    PR.Showcase.queue(arts, (art, img) => {
      imgCache.set(art, img);
      list.filter((p) => p.art === art).forEach((p) => { p.holder.classList.remove('loading'); p.paint(img); });
    });
  }

  // ------------------------------------------------------------------ painéis dos lados
  function bar(label, v, max, color) {
    const k = Math.max(0.08, Math.min(1, v / max));
    return `<div class="stat"><span>${label}</span><i><b style="width:${(k * 100).toFixed(0)}%;background:${color}"></b></i></div>`;
  }
  function sidePanel(key) {
    const el = $(key === 'p1' ? 'side1' : 'side2');
    const base = PR.Characters.get(state[key]);
    const stages = base.stages || [base];
    const vi = Math.min(ui.view[key] || 0, stages.length - 1);
    const def = stages[vi];
    const types = (def.types || [def.type]).map((t) => `<span class="type" style="--c:${tcol(t)}">${esc(PR.Types.labels[t] || t)}</span>`).join('');
    const who = key === 'p1' ? 'Jogador 1' : state.mode === 'versus' ? 'Jogador 2' : state.mode === 'training' ? 'Boneco de treino' : 'Oponente · bot';
    const chain = stages.length > 1 ? `<div class="chain">${stages.map((s, i) => `${i ? '<span class="arr">›</span>' : ''}<button class="st ${i === vi ? 'on' : ''}" data-i="${i}" title="${esc(s.name)}"><div class="ph"></div><span>${esc(s.name)}</span></button>`).join('')}</div>` : '<div class="chain none">Não evolui · mais forte desde o início</div>';
    const c = tcol(def.type);
    el.style.setProperty('--tc', c);
    el.innerHTML = `<div class="who">${who}</div>
      <div class="name">${esc(def.name)}</div>
      <div class="badges">${types}</div>
      <div class="role">${esc(def.role || '')}</div>
      ${bar('Vida', def.hp, 280, '#5fe08a')}${bar('Velocidade', def.speed, 5, '#5fc8ff')}
      <div class="passive">✦ ${esc(def.passive.name)}</div>
      ${chain}`;
    el.querySelectorAll('.chain .st').forEach((b) => {
      portraitInto(b.querySelector('.ph'), stages[+b.dataset.i].art, c);
      b.onclick = () => { ui.view[key] = +b.dataset.i; ui.side = key; audio().ui('select'); audio().say(stages[+b.dataset.i]); refreshSides(); refreshPickFor(); };
    });
    el.onclick = (ev) => { if (!ev.target.closest('.st') && ui.side !== key) { ui.side = key; audio().ui('type'); refreshPickFor(); } };
    el.classList.toggle('active', ui.side === key);
    if (PR.Showcase) PR.Showcase.set(key === 'p1' ? 0 : 1, def, c);
  }
  function refreshSides() { sidePanel('p1'); sidePanel('p2'); flushPortraits(); }

  // ------------------------------------------------------------------ elenco e filtros
  function typesOf(def) {
    const s = new Set();
    (def.stages || [def]).forEach((st) => (st.types || [st.type]).forEach((t) => s.add(t)));
    return s;
  }
  function buildTypes() {
    const el = $('types');
    const chip = (v, label, color) => `<button data-t="${v}" class="${ui.filter === v ? 'on' : ''}" style="--c:${color}">${label}</button>`;
    el.innerHTML = chip('all', 'Todos', '#8a93b0') + PR.Types.order.map((t) => chip(t, PR.Types.labels[t], tcol(t))).join('');
    el.querySelectorAll('button').forEach((b) => { b.onclick = () => { ui.filter = b.dataset.t; audio().ui('type'); buildTypes(); buildRoster(); }; });
  }
  function buildRoster() {
    const el = $('roster');
    el.innerHTML = '';
    const all = PR.Characters.all();
    const list = ui.filter === 'all' ? all : all.filter((d) => typesOf(d).has(ui.filter));
    for (const def of list) {
      const card = document.createElement('button');
      card.className = 'pk';
      card.dataset.id = def.id;
      card.style.setProperty('--tc', tcol(def.type));
      const ph = document.createElement('div'); ph.className = 'ph';
      card.appendChild(ph);
      const dots = (def.types || [def.type]).map((t) => `<i style="background:${tcol(t)}"></i>`).join('');
      card.insertAdjacentHTML('beforeend', `<div class="nm">${esc(def.name)}</div><div class="td">${dots}</div><span class="tag t1">J1</span><span class="tag t2">${state.mode === 'versus' ? 'J2' : 'CPU'}</span>`);
      card.onclick = () => pick(def.id);
      el.appendChild(card);
      portraitInto(ph, def.art, tcol(def.type));
    }
    markRoster();
    flushPortraits();
  }
  function markRoster() {
    $('roster').querySelectorAll('.pk').forEach((c) => {
      c.classList.toggle('p1', c.dataset.id === state.p1);
      c.classList.toggle('p2', c.dataset.id === state.p2);
    });
  }
  function pick(id) {
    state[ui.side] = id;
    ui.view[ui.side] = 0;
    save();
    audio().ui('select');
    audio().say(PR.Characters.get(id));
    markRoster();
    refreshSides();
    // depois de escolher o jogador 1, passa para o oponente (só na primeira vez)
    if (ui.side === 'p1' && !ui.autoSwitched) { ui.autoSwitched = true; ui.side = 'p2'; refreshPickFor(); refreshSides(); }
  }
  function refreshPickFor() {
    document.querySelectorAll('.pickfor button[data-side]').forEach((b) => b.classList.toggle('on', b.dataset.side === ui.side));
    $('side1').classList.toggle('active', ui.side === 'p1');
    $('side2').classList.toggle('active', ui.side === 'p2');
    $('roster').classList.toggle('for2', ui.side === 'p2');
  }

  function segment(id, key) {
    const el = $(id);
    el.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('on', b.dataset.v === state[key]);
      b.onclick = () => { state[key] = b.dataset.v; save(); audio().ui('type'); refresh(); };
    });
  }
  function soundIcons() {
    const A = PR.Audio;
    if (!A) return;
    const set = (id, on) => $(id).classList.toggle('off', !on);
    set('sndSfx', A.sfxOn); set('sndMusic', A.musicOn); set('sndVoice', A.voiceOn);
  }

  function refresh() {
    const touch = PR.Touch && PR.Touch.enabled;
    if (touch && state.mode === 'versus') state.mode = 'bot';
    const vsBtn = document.querySelector('#mode button[data-v="versus"]');
    if (vsBtn) vsBtn.style.display = touch ? 'none' : '';
    segment('mode', 'mode');
    segment('difficulty', 'difficulty');
    $('difficulty').style.visibility = state.mode === 'bot' ? 'visible' : 'hidden';
    $('p2label').textContent = state.mode === 'versus' ? 'Jogador 2' : state.mode === 'training' ? 'Boneco' : 'Oponente';
    buildTypes();
    buildRoster();
    refreshSides();
    refreshPickFor();
    soundIcons();
  }

  // posiciona a vitrine 3D sobre a área do palco
  function placeShowcase() {
    const cv = $('showcase'), st = document.querySelector('.sel-stage');
    if (!cv || !st) return;
    const r = st.getBoundingClientRect();
    Object.assign(cv.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    if (PR.Showcase) PR.Showcase.layout();
  }

  const Menu = (PR.Menu = {
    state,
    show() {
      $('menu').classList.remove('hidden'); $('pause').classList.add('hidden'); $('results').classList.add('hidden');
      if (PR.Showcase && PR.Showcase.ok && !Menu.sc) Menu.sc = PR.Showcase.init($('showcase'));
      if (!Menu.sc) $('showcase').style.display = 'none';
      refresh();
      requestAnimationFrame(() => { placeShowcase(); if (Menu.sc) PR.Showcase.start(); });
      audio().music('menu');
    },
    hide() {
      $('menu').classList.add('hidden');
      closeModal();
      if (PR.Showcase) PR.Showcase.stop();
      audio().music('battle');
    },
    showPause(g) {
      $('pauseKit').innerHTML = kitHtml(g.fighters[0].def);
      $('pause').classList.remove('hidden');
    },
    hidePause() { $('pause').classList.add('hidden'); },
    showResults(g) {
      const win = g.score[0] > g.score[1] ? 0 : 1;
      const wf = g.fighters.find((f) => f.team === win);
      $('resultTitle').innerHTML = `<span style="color:${PR.Art.TEAM_COLORS[win]}">${esc(wf.name)} venceu</span> · ${g.score[0]} x ${g.score[1]}`;
      const rows = g.fighters.map((f) => {
        const acc = f.stats.shots ? Math.round((f.stats.hits / f.stats.shots) * 100) + '%' : '—';
        return `<tr><td style="color:${PR.Art.TEAM_COLORS[f.team]}">${esc(f.name)}</td><td>${esc(f.def.name)}</td><td>${Math.round(f.stats.dealt)}</td><td>${Math.round(f.stats.taken)}</td><td>${Math.round(f.stats.healed)}</td><td>${acc}</td></tr>`;
      }).join('');
      $('resultTable').innerHTML = `<tr><th>Jogador</th><th>Pokémon</th><th>Dano causado</th><th>Dano recebido</th><th>Cura</th><th>Precisão</th></tr>${rows}`;
      $('results').classList.remove('hidden');
    },
    hideResults() { $('results').classList.add('hidden'); },
  });

  Menu.bind = function (app) {
    $('start').onclick = () => { audio().ui('confirm'); app.start(Object.assign({}, state)); };
    $('resume').onclick = () => app.togglePause(false);
    $('restart').onclick = () => app.start(app.game.opts);
    $('toMenu').onclick = () => app.toMenu();
    $('rematch').onclick = () => app.start(app.game.opts);
    $('resultsMenu').onclick = () => app.toMenu();
    document.querySelectorAll('.pickfor button[data-side]').forEach((b) => { b.onclick = () => { ui.side = b.dataset.side; audio().ui('type'); refreshPickFor(); }; });
    $('btnRandom').onclick = () => { const all = PR.Characters.all(); pick(all[Math.floor(Math.random() * all.length)].id); };
    $('btnKit').onclick = () => { audio().ui('select'); kitModal(); };
    $('btnHelp').onclick = () => { audio().ui('select'); $('modalBody').innerHTML = `<h2>Controles e regras</h2><div class="controls">${controlsHtml()}</div>`; openModal(); };
    $('modalClose').onclick = () => { audio().ui('back'); closeModal(); };
    $('modal').onclick = (e) => { if (e.target === $('modal')) closeModal(); };
    const A = PR.Audio;
    if (A) {
      $('sndSfx').onclick = () => { A.toggleSfx(); soundIcons(); audio().ui('select'); };
      $('sndMusic').onclick = () => { A.toggleMusic(); soundIcons(); };
      $('sndVoice').onclick = () => { A.toggleVoice(); soundIcons(); if (A.voiceOn) A.say(PR.Characters.get(state.p1)); };
    }
    // roda do mouse rola o elenco na horizontal
    $('roster').addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('roster').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    window.addEventListener('resize', () => { if (!$('menu').classList.contains('hidden')) placeShowcase(); });
  };
})(window.PR);
