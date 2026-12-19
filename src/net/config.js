// Configuração do modo online. Preencha depois de criar o projeto no Supabase e publicar o servidor
// (passo a passo em docs/ONLINE.md). Nada aqui é segredo: a "anon key" do Supabase é pública por design.
(function (PR) {
  const q = new URLSearchParams(location.search);
  const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  PR.NetConfig = {
    // Supabase (login com usuário e senha e com Google)
    SUPABASE_URL: '',
    SUPABASE_ANON_KEY: '',
    // o login por usuário vira um e-mail interno do tipo nome@DOMINIO (nunca recebe mensagens)
    USERNAME_EMAIL_DOMAIN: 'jogadores.pokerite.app',
    // servidor de partidas (wss://...). Para testar: ?server=ws://localhost:8787
    SERVER_URL: q.get('server') || (local ? 'ws://localhost:8787' : ''),
  };
})(window.PR);
