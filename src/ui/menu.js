// Menu inicial, pausa e tela de resultado (HTML por cima do canvas).
(function (PR) {
  const $ = (id) => document.getElementById(id);
  const KEYS = { m1: 'M1', m2: 'M2', space: 'Espaço', q: 'Q', e: 'E', r: 'R' };

  const state = { mode: 'bot', difficulty: 'normal', p1: 'pikachu', p2: 'charmander' };

  function kitHtml(def) {
    const rows = PR.SLOTS.map((s) => {
      const a = def.abilities[s];
      const ex = a.ex ? ` <span class="ex">EX: ${a.ex}.</span>` : '';
      return `<tr><td class="k">${KEYS[s]}</td><td class="n">${a.name}</td><td>${a.desc}.${ex}</td></tr>`;
    }).join('');
    return `<h4>${def.name} · ${def.typeLabel} · ${def.role} · ${def.hp} de vida</h4>
      <div class="passive"><b>Passiva — ${def.passive.name}:</b> ${def.passive.desc}.</div>
      <table>${rows}</table>`;
  }

  function touchControlsHtml() {
    return `<div class="box"><b>Controles no celular</b> (jogue com o celular deitado)<br>
      <b>Andar:</b> encoste o polegar esquerdo em qualquer lugar da metade esquerda e arraste.<br>
      <b>Ataque básico:</b> segure o botão grande. A mira vai sozinha no inimigo mais perto.<br>
      <b>Golpes:</b> toque para usar com mira automática, ou arraste para mirar e solte para usar.
      Para cancelar, solte em cima do <b>X</b>.<br>
      <b>EX:</b> toque em EX e depois no golpe (gasta 25 de energia). <b>Pausa:</b> toque no relógio.</div>
      <div class="box"><b>Regras do round</b><br>
      Melhor de 5 rounds. Aos 15 s surge o <b>orb</b> no centro (cura e energia para quem der o último golpe).
      Aos 30 s aparecem as <b>cápsulas de vida</b>. Aos 60 s começa a <b>morte súbita</b>: o anel fecha e tira vida de quem ficar fora.</div>`;
  }

  function controlsHtml() {
    if (PR.Touch && PR.Touch.enabled) return touchControlsHtml();
    const p2 = state.mode === 'versus'
      ? `<div class="box"><b>Jogador 2</b> (mira automática no oponente)<br>
         Mover: <b>setas</b><br>
         M1 <b>Num2</b> ou <b>J</b> · M2 <b>Num1</b> ou <b>K</b> · Mobilidade <b>Num0</b> ou <b>L</b><br>
         Q <b>Num4</b> ou <b>U</b> · E <b>Num5</b> ou <b>I</b> · R <b>Num6</b> ou <b>O</b> · EX <b>Num Enter</b> ou <b>H</b><br>
         Controle de videogame também funciona (sticks + botões).</div>`
      : `<div class="box"><b>Regras do round</b><br>
         Melhor de 5 rounds. Aos 15 s surge o <b>orb</b> no centro (cura e energia para quem der o último golpe).
         Aos 30 s aparecem as <b>cápsulas de vida</b>. Aos 60 s começa a <b>morte súbita</b>: o anel fecha e tira vida de quem ficar fora.</div>`;
    return `<div class="box"><b>Jogador 1</b><br>
      Mover: <b>WASD</b> · Mirar: <b>mouse</b><br>
      Ataque básico: <b>botão esquerdo</b> (segure) · Habilidade: <b>botão direito</b><br>
      Mobilidade: <b>Espaço</b> · Defensiva: <b>Q</b> · Controle: <b>E</b> · Ultimate: <b>R</b><br>
      <b>Shift</b> + golpe = versão EX (gasta 25 de energia) · <b>Tab</b> placar · <b>Esc</b> pausa</div>${p2}`;
  }

  function buildCards(el, key) {
    el.innerHTML = '';
    for (const def of PR.Characters.all()) {
      const card = document.createElement('div');
      card.className = 'card' + (state[key] === def.id ? ' on' : '');
      const cv = document.createElement('canvas');
      cv.width = 168; cv.height = 168;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = PR.U.hexA(PR.Types.colors[def.type], 0.25);
      ctx.beginPath(); ctx.arc(84, 84, 78, 0, Math.PI * 2); ctx.fill();
      PR.Art.drawPortrait(ctx, def.art, 88, 64, 130);
      card.appendChild(cv);
      card.insertAdjacentHTML('beforeend', `<div class="nm">${def.name}</div><div class="tp">${def.typeLabel}</div>`);
      card.onclick = () => { state[key] = def.id; refresh(); };
      card.dataset.id = def.id;
      el.appendChild(card);
    }
  }

  function segment(id, key) {
    const el = $(id);
    el.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('on', b.dataset.v === state[key]);
      b.onclick = () => { state[key] = b.dataset.v; refresh(); };
    });
  }

  function refresh() {
    const touch = PR.Touch && PR.Touch.enabled;
    if (touch && state.mode === 'versus') state.mode = 'bot';
    const vsBtn = document.querySelector('#mode button[data-v="versus"]');
    if (vsBtn) vsBtn.style.display = touch ? 'none' : '';
    segment('mode', 'mode');
    segment('difficulty', 'difficulty');
    $('diffGroup').style.visibility = state.mode === 'bot' ? 'visible' : 'hidden';
    // online: o adversário escolhe o próprio Pokémon
    document.querySelector('.pickers').classList.toggle('solo', state.mode === 'online');
    $('start').textContent = state.mode === 'online' ? 'Jogar online' : 'Começar partida';
    $('p2label').textContent = state.mode === 'versus' ? 'Jogador 2' : state.mode === 'training' ? 'Boneco de treino' : 'Oponente (bot)';
    buildCards($('p1'), 'p1');
    buildCards($('p2'), 'p2');
    $('kit').innerHTML = kitHtml(PR.Characters.get(state.p1)) + (state.mode === 'versus' ? '<div style="height:12px"></div>' + kitHtml(PR.Characters.get(state.p2)) : '');
    $('controls').innerHTML = controlsHtml();
  }

  const Menu = (PR.Menu = {
    state,
    show() { $('menu').classList.remove('hidden'); $('pause').classList.add('hidden'); $('results').classList.add('hidden'); refresh(); },
    hide() { $('menu').classList.add('hidden'); },
    showPause(g) {
      $('pauseKit').innerHTML = kitHtml(g.fighters[0].def);
      $('pause').classList.remove('hidden');
    },
    hidePause() { $('pause').classList.add('hidden'); },
    showResults(g) {
      const win = g.score[0] > g.score[1] ? 0 : 1;
      const wf = g.fighters.find((f) => f.team === win);
      $('resultTitle').innerHTML = `<span style="color:${PR.Art.TEAM_COLORS[win]}">${wf.name} venceu</span> · ${g.score[0]} x ${g.score[1]}`;
      const rows = g.fighters.map((f) => {
        const acc = f.stats.shots ? Math.round((f.stats.hits / f.stats.shots) * 100) + '%' : '—';
        return `<tr><td style="color:${PR.Art.TEAM_COLORS[f.team]}">${f.name}</td><td>${f.def.name}</td><td>${Math.round(f.stats.dealt)}</td><td>${Math.round(f.stats.taken)}</td><td>${Math.round(f.stats.healed)}</td><td>${acc}</td></tr>`;
      }).join('');
      $('resultTable').innerHTML = `<tr><th>Jogador</th><th>Pokémon</th><th>Dano causado</th><th>Dano recebido</th><th>Cura</th><th>Precisão</th></tr>${rows}`;
      $('results').classList.remove('hidden');
    },
    hideResults() { $('results').classList.add('hidden'); },
    onlineNote(msg) { $('resultTitle').insertAdjacentHTML('beforeend', `<div class="fine" style="color:#ffd83a">${msg}</div>`); },
  });

  Menu.bind = function (app) {
    $('start').onclick = () => (state.mode === 'online' ? PR.OnlineMenu.open() : app.start(Object.assign({}, state)));
    $('resume').onclick = () => app.togglePause(false);
    $('restart').onclick = () => app.start(app.game.opts);
    $('toMenu').onclick = () => app.toMenu();
    $('rematch').onclick = () => {
      if (app.game && app.game.online) { PR.Online.rematch(); PR.Menu.onlineNote('Esperando o adversário aceitar a revanche...'); }
      else app.start(app.game.opts);
    };
    $('resultsMenu').onclick = () => {
      if (app.game && app.game.online) { PR.Online.leaveMatch(); app.toMenu(); PR.OnlineMenu.open(); }
      else app.toMenu();
    };
  };
})(window.PR);
