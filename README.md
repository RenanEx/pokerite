# Pokerite — protótipo de combate

Arena PvP de ação com câmera de cima, no estilo de Battlerite, com 9 Pokémon
(Pikachu, Charmander, Squirtle, Bulbasaur, Gastly, Machop, Geodude, Abra e Pidgey), cada um com evolução. Feito em JavaScript puro,
sem build: basta abrir o `index.html` no navegador.

### Gráfico 3D

O jogo é desenhado em 3D com WebGL ([three.js](https://threejs.org), já incluído em `vendor/`):
arena com luz do sol, sombras, brilho (bloom), braseiros, estandartes e palmeiras, e os Pokémon
como modelos 3D montados no código (`src/art3d/`). A lógica do jogo continua a mesma; o HUD
segue em 2D por cima.

- `?gfx=2d` volta ao desenho 2D antigo. `?q=low` deixa ainda mais leve; `?q=high` liga tudo no celular.
- No celular o jogo já sai no modo leve (sem bloom e sem luzes extras) e baixa a resolução sozinho se travar.
- `?estilo=anime` (padrão: 3D liso com contorno), `?estilo=lowpoly` (3D facetado) ou `?estilo=2d` (a arte 2D em pé na cena 3D).
- `dev/modelos.html` mostra todos os modelos lado a lado (abrir por um servidor local).
- Os modelos de código são provisórios: dá para trocar por modelos `.glb` feitos no Blender
  sem mexer na lógica.

## Como jogar

1. Baixe o repositório (botão **Code → Download ZIP** no GitHub) e descompacte.
2. Dê dois cliques em `index.html` (Chrome, Edge ou Firefox).
3. Escolha o modo, os Pokémon e clique em **Começar partida**.

Modos: **contra o bot** (Fácil, Normal, Difícil), **2 jogadores no mesmo PC** e **treino**
com um boneco que só anda.

### No celular

Abra https://renanex.github.io/pokerite/ no navegador do celular e jogue com ele deitado. Dá para
adicionar à tela inicial ("Adicionar à tela de início"), e aí o jogo abre em tela cheia.

- **Andar:** encoste o polegar esquerdo em qualquer lugar da metade esquerda da tela e arraste.
- **Ataque básico:** segure o botão grande. Ele atira para onde você está andando (não trava no inimigo).
- **Golpes:** toque para usar na direção em que você anda, ou arraste a partir do botão para mirar e solte.
  Soltar em cima do X cancela.
- **EX:** toque em EX e depois no golpe. **Evoluir:** botão EVO (a partir do round 3, com a barra cheia). **Pausa:** toque no relógio.

O modo de 2 jogadores no mesmo aparelho só aparece no PC.

### Controles no PC

| Ação | Jogador 1 | Jogador 2 |
|---|---|---|
| Mover | WASD | Setas |
| Mirar | Mouse | Direção em que anda (ou stick direito do controle) |
| Ataque básico (segure) | Botão esquerdo | Num2 ou J |
| Habilidade principal | Botão direito | Num1 ou K |
| Mobilidade | Espaço | Num0 ou L |
| Defensiva | Q | Num4 ou U |
| Controle | E | Num5 ou I |
| Ultimate | R | Num6 ou O |
| Versão EX (25 de energia) | Shift + golpe | Num Enter ou H + golpe |
| Evoluir (round 3 em diante) | F | Num7 ou Y |

`Tab` mostra o placar e `Esc` pausa. Um controle de videogame conectado funciona para o Jogador 2.

Para pular o menu (útil para testar): `index.html?mode=bot&p1=pikachu&p2=charmander&difficulty=hard`.

## O que está implementado

Tudo segue o documento de design do MVP:

- Melhor de 5 rounds, contagem de 3 s, ultimate mantida entre rounds.
- Vida cinza (30% do dano volta devagar após 3 s sem apanhar), energia (+5 por M1, +3 por habilidade) e golpes EX.
- Orb central aos 15 s, cápsulas de vida aos 30 s, morte súbita com anel aos 60 s.
- Tabela de tipos 1,25x / 0,8x, "Super efetivo!", Encharcado + Elétrico, Água apaga Fogo, Fogo queima Planta por mais tempo, Semente drena mais de Água.
- Atordoar, enraizar, lento, paralisar, queimar, encharcar, envenenar, dormir, empurrar, com 1 s de imunidade depois de um atordoamento.
- Os 6 golpes e a passiva de cada um dos 9 Pokémon.
- Evolução na batalha: a barra enche causando dano (como a ultimate) e só pode ser usada do round 3
  em diante. Evoluído fica com +25% de vida, +15% de dano, +6% de velocidade e recarga 10% menor até o fim da partida.
- Mira livre: nada trava no inimigo; os projéteis ficaram mais lentos e com área de acerto menor.
- Visual a caminho do estilo Battlerite: câmera inclinada, personagens com volume, arena de pedra com muro, tochas, luz e sombras.
- 4 pilares que bloqueiam projéteis e movimento.

## Estrutura

A lógica do jogo não sabe desenhar, e a arte não decide nada. Trocar nomes, criaturas ou
arte (por exemplo, para criaturas originais) não exige mexer no motor.

```
index.html            página e ordem de carregamento dos scripts
css/style.css         menu e telas em HTML
src/core/             utilidades e entrada (teclado, mouse, controle)
src/game/             regras (config.js), lutador e simulação da partida (game.js)
src/characters/       um arquivo por Pokémon: números e o que cada golpe faz
src/ai/               bot de treino e boneco
src/art/              desenho dos personagens, efeitos, arena e renderizador
src/ui/               HUD, menus e controles de toque (touch.js)
manifest.webmanifest  instalação como app no celular (tela cheia, paisagem)
```

Para ajustar o balanceamento, mude os números em `src/game/config.js` (regras gerais) e em
`src/characters/*.js` (dano, alcance e cooldown de cada golpe).

Projeto pessoal de fã para fã.
