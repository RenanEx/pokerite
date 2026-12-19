// Tela "Jogar online": login (usuário e senha, Google ou apelido no modo teste) e lobby
// (procurar partida, criar sala com código, entrar na sala de um amigo).
(function (PR) {
  const $ = (id) => document.getElementById(id);
  let app = null;

  function status(msg, err) {
    const el = $('onStatus');
    el.className = 'status' + (err ? ' err' : '');
    el.innerHTML = msg || '';
  }

  function busy(on) {
    document.querySelectorAll('#online button, #online input').forEach((b) => { if (b.id !== 'onBack') b.disabled = on; });
  }

  async function run(fn) {
    busy(true);
    try { await fn(); } catch (e) { status(e.message || String(e), true); } finally { busy(false); }
  }

  function render() {
    const A = PR.Auth;
    const logged = !!A.user;
    $('onLogin').classList.toggle('hidden', logged);
    $('onLobby').classList.toggle('hidden', !logged);
    // modo teste: sem Supabase, entra só com apelido
    $('onPass').classList.toggle('hidden', !A.enabled);
    $('onSignUp').classList.toggle('hidden', !A.enabled);
    $('onGoogleBox').classList.toggle('hidden', !A.enabled);
    $('onUser').placeholder = A.enabled ? 'Nome de usuário' : 'Seu apelido';
    $('onNote').textContent = A.enabled
      ? 'Entre com seu usuário e senha, crie uma conta nova ou use sua conta Google.'
      : 'Modo teste: entre só com um apelido. O login com senha e com Google liga quando o Supabase for configurado.';
    if (logged) {
      $('onName').textContent = A.user.name;
      $('onChar').textContent = PR.Characters.get(PR.Menu.state.p1).name;
    }
    const waiting = PR.Online.status === 'queued' || PR.Online.status === 'room';
    $('onQueue').textContent = PR.Online.status === 'queued' ? 'Cancelar busca' : 'Procurar partida';
    $('onCreate').textContent = PR.Online.status === 'room' ? 'Fechar sala' : 'Criar sala com amigo';
    $('onQueue').disabled = PR.Online.status === 'room';
    $('onCreate').disabled = PR.Online.status === 'queued';
    $('onJoin').disabled = waiting;
  }

  const OnlineMenu = (PR.OnlineMenu = {
    async open(msg, err) {
      $('menu').classList.add('hidden');
      $('online').classList.remove('hidden');
      status(msg || '', err);
      render();
      if (!PR.NetConfig.SERVER_URL) status('O servidor online ainda não foi publicado. Veja docs/ONLINE.md.', true);
      try { await PR.Auth.init(); } catch (e) { status(e.message, true); }
      render();
    },
    close() { $('online').classList.add('hidden'); },
  });

  async function ensureConnected() {
    if (PR.Online.status !== 'off') return;
    status('Conectando ao servidor...');
    await PR.Online.connect();
    status('');
  }

  OnlineMenu.bind = function (theApp) {
    app = theApp;
    const char = () => PR.Menu.state.p1;

    $('onSignIn').onclick = () => run(async () => {
      const u = $('onUser').value.trim();
      if (PR.Auth.enabled) { status('Entrando...'); await PR.Auth.signIn(u, $('onPass').value); }
      else PR.Auth.guest(u);
      status(''); render();
    });
    $('onSignUp').onclick = () => run(async () => {
      status('Criando conta...');
      await PR.Auth.signUp($('onUser').value.trim(), $('onPass').value);
      status('Conta criada!'); render();
    });
    $('onPass').onkeydown = (e) => { if (e.key === 'Enter') $('onSignIn').click(); };
    $('onUser').onkeydown = (e) => { if (e.key === 'Enter' && !PR.Auth.enabled) $('onSignIn').click(); };
    $('onGoogle').onclick = () => run(async () => { status('Abrindo o Google...'); await PR.Auth.signInGoogle(); });
    $('onLogout').onclick = () => run(async () => { PR.Online.disconnect(); await PR.Auth.signOut(); status(''); render(); });

    $('onQueue').onclick = () => run(async () => {
      if (PR.Online.status === 'queued') { PR.Online.cancel(); status(''); render(); return; }
      await ensureConnected();
      PR.Online.queue(char());
      status('Procurando adversário...'); render();
    });
    $('onCreate').onclick = () => run(async () => {
      if (PR.Online.status === 'room') { PR.Online.cancel(); status(''); render(); return; }
      await ensureConnected();
      PR.Online.createRoom(char());
    });
    $('onJoin').onclick = () => run(async () => {
      const code = $('onCode').value.trim().toUpperCase();
      if (code.length !== 4) throw new Error('O código tem 4 letras.');
      await ensureConnected();
      PR.Online.joinRoom(code, char());
      status('Entrando na sala...');
    });
    $('onCode').onkeydown = (e) => { if (e.key === 'Enter') $('onJoin').click(); };
    $('onBack').onclick = () => {
      if (PR.Online.status === 'queued' || PR.Online.status === 'room') PR.Online.cancel();
      OnlineMenu.close();
      app.toMenu();
    };

    PR.Online.on((m) => {
      if (m.t === 'room') { status(`Mande este código para seu amigo:<span class="code">${m.code}</span>Esperando ele entrar...`); render(); }
      else if (m.t === 'error') { status(m.msg, true); render(); }
      else if (m.t === 'start') { OnlineMenu.close(); app.startOnline(m); }
      else if (m.t === 'rematchWait') PR.Menu.onlineNote('Seu adversário quer revanche!');
      else if (m.t === 'opponentLeft') { app.toMenu(); OnlineMenu.open('Seu adversário saiu da partida.', true); }
      else if (m.t === 'closed') {
        if (m.was === 'playing') { app.toMenu(); OnlineMenu.open('A conexão caiu.', true); }
        else if (!$('online').classList.contains('hidden')) { status('Desconectado do servidor.', true); render(); }
      } else render();
    });

    // volta do login com Google, ou link direto para o modo online
    const q = new URLSearchParams(location.search);
    if (q.get('online') === '1') {
      q.delete('online');
      const rest = q.toString();
      history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
      PR.Menu.state.mode = 'online';
      OnlineMenu.open();
    }
  };
})(window.PR);
