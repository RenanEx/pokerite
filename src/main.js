// Ponto de entrada: laço de jogo com passo fixo de 60 Hz e ligação entre menu e partida.
(function (PR) {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  // Gráfico 3D (WebGL) por padrão; ?gfx=2d volta ao desenho 2D antigo.
  const want3D = new URLSearchParams(location.search).get('gfx') !== '2d';
  const glCanvas = document.getElementById('gl');
  let use3D = false;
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
    toMenu() {
      document.body.classList.remove('ingame');
      app.running = false;
      app.game = null;
      PR.Menu.show();
    },
    togglePause(force) {
      const g = app.game;
      if (!g || g.state === 'matchEnd') return;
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
    if (use3D) PR.View3D.resize(canvas.clientWidth, canvas.clientHeight);
  }
  window.addEventListener('resize', resize);

  PR.Input.attach(canvas);
  PR.Touch.enabled = PR.Touch.detect();
  if (want3D && PR.View3D && PR.View3D.supported()) {
    try { PR.View3D.init(glCanvas, PR.Touch.enabled); use3D = true; } catch (err) { console.warn('3D indisponível, usando 2D', err); }
  }
  if (!use3D) glCanvas.style.display = 'none';
  resize();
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
        g.update(STEP);
        PR.Input.endFrame();
        PR.Touch.endFrame();
        acc -= STEP;
      }
      if (PR.Touch.pausePressed) { PR.Touch.pausePressed = false; app.togglePause(); }
      if (use3D) {
        PR.View3D.render(g);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        Art.renderOverlay(ctx, g, dpr);
      } else Art.render(ctx, g, dpr);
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
