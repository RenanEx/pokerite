// Ponto de entrada: laço de jogo com passo fixo de 60 Hz e ligação entre menu e partida.
(function (PR) {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const STEP = 1 / 60;
  let dpr = 1;

  const app = (PR.app = {
    game: null,
    running: false,
    start(opts) {
      PR.Menu.hide();
      PR.Menu.hidePause();
      PR.Menu.hideResults();
      app.game = new PR.Game(opts);
      app.game.camera.resize(canvas.clientWidth, canvas.clientHeight);
      app.running = true;
      app.resultsShown = false;
      PR.Touch.reset();
      document.body.classList.add('ingame');
      if (PR.Touch.enabled) app.goFullscreen();
      canvas.focus();
    },
    goFullscreen() {
      // tela cheia e trava em paisagem quando o navegador permite (Android/Chrome)
      const el = document.documentElement;
      try {
        const p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null;
        const lock = () => { try { const r = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (r && r.catch) r.catch(() => {}); } catch (_) { /* sem suporte */ } };
        if (p && p.then) p.then(lock).catch(() => {}); else lock();
      } catch (_) { /* sem suporte (iPhone): usa o aviso de girar a tela */ }
    },
    // partida online: o servidor simula, este aparelho manda comandos e desenha
    startOnline(start) {
      PR.Menu.hide();
      PR.Menu.hidePause();
      PR.Menu.hideResults();
      app.game = PR.Online.makeGame(start);
      app.game.camera.resize(canvas.clientWidth, canvas.clientHeight);
      app.running = true;
      app.resultsShown = false;
      PR.Touch.reset();
      document.body.classList.add('ingame');
      document.getElementById('netinfo').classList.remove('hidden');
      if (PR.Touch.enabled) app.goFullscreen();
      canvas.focus();
    },
    toMenu() {
      document.getElementById('netinfo').classList.add('hidden');
      document.body.classList.remove('ingame');
      app.running = false;
      app.game = null;
      PR.Menu.show();
    },
    togglePause(force) {
      const g = app.game;
      if (!g || g.state === 'matchEnd' || g.online) return; // online não pausa
      g.paused = force != null ? force : !g.paused;
      PR.Touch.reset();
      if (g.paused) PR.Menu.showPause(g); else PR.Menu.hidePause();
    },
  });

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    if (app.game) app.game.camera.resize(canvas.clientWidth, canvas.clientHeight);
  }
  window.addEventListener('resize', resize);
  resize();

  PR.Input.attach(canvas);
  PR.Touch.enabled = PR.Touch.detect();
  PR.Touch.mouseAllowed = new URLSearchParams(location.search).get('touch') === '1';
  PR.Touch.attach(canvas);
  if (PR.Touch.enabled) document.body.classList.add('touch');
  // pausa sozinho quando o app vai para segundo plano
  document.addEventListener('visibilitychange', () => { if (document.hidden && app.game && !app.game.paused) app.togglePause(true); });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && app.game) app.togglePause();
    if (e.code === 'Tab') e.preventDefault();
  });

  let last = performance.now(), acc = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const g = app.game;
    if (g && app.running) {
      acc += dt;
      while (acc >= STEP) {
        if (g.online) PR.Online.step(g, STEP); else g.update(STEP);
        PR.Input.endFrame();
        PR.Touch.endFrame();
        acc -= STEP;
      }
      if (PR.Touch.pausePressed) { PR.Touch.pausePressed = false; app.togglePause(); }
      Art.render(ctx, g, dpr);
      if (g.online) netinfo.textContent = `Online · ${PR.Online.ping} ms`;
      if (g.state === 'matchEnd' && !app.resultsShown) { app.resultsShown = true; setTimeout(() => PR.Menu.showResults(g), 600); }
    } else {
      PR.Input.endFrame();
      acc = 0;
    }
    requestAnimationFrame(frame);
  }
  const Art = PR.Art;
  const netinfo = document.getElementById('netinfo');

  PR.Menu.bind(app);
  PR.OnlineMenu.bind(app);
  // Atalho para testes: index.html?mode=bot&p1=pikachu&p2=charmander&difficulty=hard
  const q = new URLSearchParams(location.search);
  if (q.get('mode')) {
    app.start({ mode: q.get('mode'), p1: q.get('p1') || 'pikachu', p2: q.get('p2') || 'charmander', difficulty: q.get('difficulty') || 'normal' });
  } else {
    PR.Menu.show();
  }
  requestAnimationFrame(frame);
})(window.PR);
