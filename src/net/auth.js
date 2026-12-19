// Login do modo online, usando o Supabase Auth.
// - Usuário e senha: o Supabase só aceita e-mail, então "renan" vira renan@<domínio interno>.
//   (no painel do Supabase a confirmação de e-mail precisa estar DESLIGADA)
// - Google: botão "Entrar com Google" (provedor ligado no painel do Supabase).
// Sem Supabase configurado, o jogo entra em modo teste: só apelido, sem senha.
(function (PR) {
  const C = () => PR.NetConfig;
  let client = null;
  let loading = null;

  function loadLib() {
    if (window.supabase) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
      s.onload = ok;
      s.onerror = () => { loading = null; fail(new Error('Sem internet para carregar o login.')); };
      document.head.appendChild(s);
    });
    return loading;
  }

  const USER_RE = /^[a-zA-Z0-9_]{3,16}$/;

  function friendly(err) {
    const m = (err && err.message) || String(err);
    if (/invalid login credentials/i.test(m)) return 'Usuário ou senha errados.';
    if (/already registered|already been registered|exists/i.test(m)) return 'Esse nome de usuário já existe.';
    if (/password should be at least|weak/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (/email not confirmed/i.test(m)) return 'Conta criada, mas o Supabase está pedindo confirmação de e-mail (desligue em Authentication > Sign In / Providers > Email).';
    if (/provider is not enabled/i.test(m)) return 'O login com Google ainda não foi ligado no Supabase.';
    return m;
  }

  const Auth = (PR.Auth = {
    /** true quando há Supabase configurado; senão é modo teste (apelido). */
    get enabled() { return !!(C().SUPABASE_URL && C().SUPABASE_ANON_KEY); },
    user: null, // { name, guest }
    guestName: '',

    async init() {
      if (!Auth.enabled) {
        Auth.guestName = localStorage.getItem('pokerite.guest') || '';
        Auth.user = Auth.guestName ? { name: Auth.guestName, guest: true } : null;
        return Auth.user;
      }
      await loadLib();
      client = client || window.supabase.createClient(C().SUPABASE_URL, C().SUPABASE_ANON_KEY);
      const { data } = await client.auth.getSession(); // também conclui a volta do login com Google
      Auth.user = data.session ? Auth.describe(data.session.user) : null;
      return Auth.user;
    },

    describe(u) {
      const md = u.user_metadata || {};
      return { name: md.username || md.full_name || md.name || (u.email || '').split('@')[0], guest: false };
    },

    checkUser(username) {
      if (!USER_RE.test(username)) throw new Error('Nome de usuário: 3 a 16 letras, números ou _ (sem espaço nem acento).');
    },

    emailFor(username) { return `${username.toLowerCase()}@${C().USERNAME_EMAIL_DOMAIN}`; },

    async signUp(username, password) {
      Auth.checkUser(username);
      if (!password || password.length < 6) throw new Error('A senha precisa ter pelo menos 6 caracteres.');
      await Auth.init();
      const { data, error } = await client.auth.signUp({ email: Auth.emailFor(username), password, options: { data: { username } } });
      if (error) throw new Error(friendly(error));
      if (!data.session) throw new Error(friendly({ message: 'email not confirmed' }));
      Auth.user = Auth.describe(data.user);
      return Auth.user;
    },

    async signIn(username, password) {
      Auth.checkUser(username);
      await Auth.init();
      const { data, error } = await client.auth.signInWithPassword({ email: Auth.emailFor(username), password });
      if (error) throw new Error(friendly(error));
      Auth.user = Auth.describe(data.user);
      return Auth.user;
    },

    async signInGoogle() {
      await Auth.init();
      // sai do site, faz o login no Google e volta para esta mesma página já logado
      const back = location.origin + location.pathname + '?online=1';
      const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: back } });
      if (error) throw new Error(friendly(error));
    },

    /** Modo teste: entra só com apelido. */
    guest(name) {
      name = String(name || '').trim().slice(0, 16);
      if (!name) throw new Error('Escolha um apelido.');
      localStorage.setItem('pokerite.guest', name);
      Auth.user = { name, guest: true };
      return Auth.user;
    },

    async signOut() {
      if (client) await client.auth.signOut();
      localStorage.removeItem('pokerite.guest');
      Auth.user = null;
    },

    /** O que o servidor precisa para saber quem é: token do Supabase ou apelido. */
    async credentials() {
      if (Auth.enabled && client) {
        const { data } = await client.auth.getSession();
        if (data.session) return { token: data.session.access_token };
      }
      return { guest: Auth.user ? Auth.user.name : '' };
    },
  });
})(window.PR);
