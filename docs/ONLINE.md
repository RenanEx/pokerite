# Modo online (1 contra 1, cada um na sua casa)

## Como funciona

```
 celular/PC do jogador A ──┐                      ┌── Supabase (contas: usuário e senha, Google)
                           ├── servidor de partidas (server/, Node.js) ─┘  confere o login de cada um
 celular/PC do jogador B ──┘
```

- **O site continua no GitHub Pages** (https://renanex.github.io/pokerite/). Nada muda para quem joga contra o bot.
- **Servidor de partidas (`server/`)**: roda a MESMA simulação do jogo (`src/`) dentro do Node.js.
  Cada aparelho manda só os comandos do jogador (andar, mirar, golpes) e o servidor devolve o estado da
  luta 30 vezes por segundo. Como quem decide o resultado é o servidor, ninguém trapaceia mexendo no navegador.
- **Login (Supabase Auth)**: conta com nome de usuário e senha, ou "Entrar com Google".
  O servidor pergunta ao Supabase de quem é cada login antes de deixar jogar.
- **Lobby**: "Procurar partida" junta os dois primeiros da fila; "Criar sala com amigo" gera um código de 4 letras
  para o amigo digitar em "Entrar na sala". No fim tem revanche.

Sem Supabase configurado, o jogo fica em **modo teste**: entra só com apelido, sem senha.

## Testar no próprio PC

```
cd server && npm install && npm start          # servidor em ws://localhost:8787
# em outro terminal, na raiz do projeto:
python -m http.server 8080                     # ou qualquer servidor de arquivos
```

Abra http://localhost:8080 em duas janelas, escolha **Online** e entre com dois apelidos.
`cd server && npm test` faz um teste automático com dois jogadores falsos.

## Colocar no ar (só o Renan pode criar estas contas)

Tudo abaixo tem plano grátis suficiente para começar (confira na hora do cadastro se algum pedir cartão).

### 1. Supabase (contas dos jogadores)
1. Crie uma conta em https://supabase.com e um projeto novo. Região: **South America (São Paulo)**.
2. Em **Authentication > Sign In / Providers > Email**: deixe Email ligado e **desligue "Confirm email"**
   (o login por usuário usa um e-mail interno que não recebe mensagens).
3. Em **Authentication > URL Configuration**: Site URL = `https://renanex.github.io/pokerite/`
   e adicione o mesmo endereço em Redirect URLs (mais `http://localhost:8080/**` para testes).
4. Em **Project Settings > API** copie a **Project URL** e a chave **anon / publishable**
   (é pública por design, pode ir no código; NUNCA use a `service_role`).

### 2. Google (botão "Entrar com Google")
1. Em https://console.cloud.google.com crie um projeto, configure a tela de consentimento (tipo Externo)
   e crie uma credencial **ID do cliente OAuth** do tipo **Aplicativo da Web**.
2. Em "URIs de redirecionamento autorizados" cole o endereço que o Supabase mostra em
   **Authentication > Sign In / Providers > Google** (termina em `/auth/v1/callback`).
3. Cole o Client ID e o Client Secret nessa mesma tela do Supabase e ligue o Google.

### 3. Render (servidor de partidas)
1. Crie uma conta em https://render.com entrando com o GitHub.
2. **New > Blueprint**, escolha o repositório `pokerite`. O arquivo `render.yaml` já diz tudo.
3. Preencha `SUPABASE_URL` e `SUPABASE_ANON_KEY` com os valores do passo 1.
4. Quando terminar, o Render mostra um endereço tipo `https://pokerite-server.onrender.com`.

### 4. Ligar tudo no jogo
Em `src/net/config.js` preencha `SUPABASE_URL`, `SUPABASE_ANON_KEY` e
`SERVER_URL: 'wss://pokerite-server.onrender.com'` (o endereço do Render com `wss://`).

## Limites que vale saber
- **Render grátis** dorme depois de 15 minutos sem ninguém jogando; a primeira conexão depois disso
  demora cerca de 1 minuto (a tela avisa). E o Render não tem servidor no Brasil: do Brasil até a
  Virgínia (EUA) dá uns 120 a 160 ms de ping. Dá para jogar, mas sente.
- Para ping baixo, o mesmo servidor roda sem mudança no **Fly.io em São Paulo** (região `gru`, ~5 a 10 USD/mês,
  pede cartão) ou numa VPS no Brasil.
- **Supabase grátis**: 50 mil jogadores ativos por mês; o projeto pausa se ficar 1 semana sem uso
  (é só reativar no painel).

## Próximos passos técnicos
- Previsão do próprio movimento no aparelho (o seu Pokémon responder na hora, sem esperar o ping).
- Perfil com nome de usuário único para quem entra pelo Google, ranking e histórico de partidas (tabelas no Supabase).
- Mandar só o que mudou em cada foto (hoje cada foto tem ~2 KB antes da compressão).
