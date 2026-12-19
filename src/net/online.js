// Cliente do modo online: conversa com o servidor de partidas por WebSocket.
// O navegador não simula a luta: ele manda os comandos do jogador (60 por segundo),
// recebe as fotos do servidor e só desenha, suavizando o movimento entre uma foto e outra.
(function (PR) {
  const listeners = new Set();
  const Online = (PR.Online = {
    ws: null,
    status: 'off', // off | connecting | ready | queued | room | playing
    name: '',
    ping: 0,
    you: 0,
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    emit(ev) { for (const fn of listeners) fn(ev); },

    serverUrl() { return PR.NetConfig.SERVER_URL; },

    async connect() {
      if (Online.ws && Online.ws.readyState <= 1) return;
      const url = Online.serverUrl();
      if (!url) throw new Error('O servidor online ainda não foi publicado.');
      const cred = await PR.Auth.credentials();
      Online.status = 'connecting';
      Online.emit({ t: 'status' });
      await new Promise((ok, fail) => {
        const ws = new WebSocket(url);
        Online.ws = ws;
        let welcomed = false;
        const timer = setTimeout(() => { if (!welcomed) { ws.close(); fail(new Error('O servidor não respondeu. Ele pode estar acordando: tente de novo em 1 minuto.')); } }, 60000);
        ws.onopen = () => ws.send(JSON.stringify(Object.assign({ t: 'hello' }, cred)));
        ws.onmessage = (e) => {
          const m = JSON.parse(e.data);
          if (m.t === 'welcome' && !welcomed) { welcomed = true; clearTimeout(timer); Online.name = m.name; Online.status = 'ready'; ok(); }
          if (m.t === 'error' && m.fatal && !welcomed) { clearTimeout(timer); fail(new Error(m.msg)); }
          Online.handle(m);
        };
        ws.onclose = () => {
          clearTimeout(timer);
          if (!welcomed) fail(new Error('Não consegui conectar ao servidor online.'));
          const was = Online.status;
          Online.ws = null;
          Online.status = 'off';
          Online.emit({ t: 'closed', was });
        };
      });
      Online.pinger = Online.pinger || setInterval(() => Online.send({ t: 'ping', c: performance.now() }), 2000);
    },

    send(obj) { if (Online.ws && Online.ws.readyState === 1) Online.ws.send(JSON.stringify(obj)); },

    queue(char) { Online.status = 'queued'; Online.send({ t: 'queue', char }); },
    createRoom(char) { Online.send({ t: 'create', char }); },
    joinRoom(code, char) { Online.send({ t: 'join', code, char }); },
    cancel() { Online.send({ t: 'leave' }); Online.status = 'ready'; },
    rematch() { Online.send({ t: 'rematch' }); },
    leaveMatch() { Online.send({ t: 'leave' }); Online.status = 'ready'; },
    disconnect() { if (Online.ws) Online.ws.close(); },

    handle(m) {
      switch (m.t) {
        case 'pong': Online.ping = Math.round(performance.now() - m.c); break;
        case 'room': Online.status = 'room'; break;
        case 'queued': Online.status = 'queued'; break;
        case 'start': Online.status = 'playing'; Online.you = m.you; break;
        case 's': if (PR.app.game && PR.app.game.online) { PR.Net.apply(PR.app.game, m); PR.Net.replayFx(PR.app.game, m.fx || []); } return;
        case 'opponentLeft': Online.status = 'ready'; break;
      }
      Online.emit(m);
    },

    /** Cria o jogo local que só desenha o que o servidor manda. */
    makeGame(start) {
      const local = PR.Touch && PR.Touch.enabled ? new PR.Controllers.TouchController(null) : new PR.Controllers.MouseKeyboardController(null);
      const remote = { kind: 'remote', intent: () => null };
      const controllers = start.you === 0 ? [local, remote] : [remote, local];
      const g = new PR.Game({
        mode: 'online', p1: start.chars[0], p2: start.chars[1], names: start.names, controllers, localIndex: start.you,
      });
      local.game = g;
      g.online = true;
      g.localController = local;
      return g;
    },

    /** Um passo de 1/60 s no aparelho: lê o controle, manda ao servidor e anima o que já se sabe. */
    step(g, dt) {
      const me = g.local;
      const it = g.localController.intent(me);
      if (it) {
        Online.send({ t: 'in', i: PR.Net.packIntent(it) });
        // a mira responde na hora no próprio aparelho (o servidor confirma em seguida)
        me.aimX = it.aimX; me.aimY = it.aimY;
        if (!me.disabled) me.aim = Math.atan2(it.aimY - me.y, it.aimX - me.x);
      }
      g.clock += dt;
      g.updateCamera(dt);
      if (g.hitstop > 0) { g.hitstop -= dt; }
      else if (g.state === 'fight' || g.state === 'roundEnd') {
        const k = g.state === 'roundEnd' ? 0.35 : 1;
        // entre uma foto e outra, projéteis seguem em linha reta e as animações andam
        for (const p of g.projectiles) { p.x += p.vx * dt * k; p.y += p.vy * dt * k; p.t += dt * k; }
        for (const z of g.zones) z.t += dt * k;
        for (const b of g.beams) b.t += dt * k;
        for (const f of g.fighters) if (f.casting) f.casting.t = Math.min(f.casting.total, f.casting.t + dt * k);
      }
      // lutadores deslizam até a posição que o servidor mandou
      const a = Math.min(1, dt * 20);
      for (const f of g.fighters) {
        if (f.netX == null) continue;
        f.x += (f.netX - f.x) * a;
        f.y += (f.netY - f.y) * a;
      }
      g.updateParticles(dt);
    },
  });
})(window.PR);
