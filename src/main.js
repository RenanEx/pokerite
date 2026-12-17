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
      canvas.focus();
    },
    toMenu() {
      app.running = false;
      app.game = null;
      PR.Menu.show();
    },
    togglePause(force) {
      const g = app.game;
      if (!g || g.state === 'matchEnd') return;
      g.paused = force != null ? force : !g.paused;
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
        g.update(STEP);
        PR.Input.endFrame();
        acc -= STEP;
      }
      Art.render(ctx, g, dpr);
      if (g.state === 'matchEnd' && !app.resultsShown) { app.resultsShown = true; setTimeout(() => PR.Menu.showResults(g), 600); }
    } else {
      PR.Input.endFrame();
      acc = 0;
    }
    requestAnimationFrame(frame);
  }
  const Art = PR.Art;

  PR.Menu.bind(app);
  // Atalho para testes: index.html?mode=bot&p1=pikachu&p2=charmander&difficulty=hard
  const q = new URLSearchParams(location.search);
  if (q.get('mode')) {
    app.start({ mode: q.get('mode'), p1: q.get('p1') || 'pikachu', p2: q.get('p2') || 'charmander', difficulty: q.get('difficulty') || 'normal' });
  } else {
    PR.Menu.show();
  }
  requestAnimationFrame(frame);
})(window.PR);
