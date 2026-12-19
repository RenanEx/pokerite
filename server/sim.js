// Carrega a MESMA simulação do jogo (src/) dentro do Node, sem navegador.
// Os arquivos são lidos na ordem do index.html, então personagem novo entra sozinho.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
// só a lógica: utilidades, regras, lutadores, personagens e o codec de rede
const WANT = /^src\/(core\/util\.js|game\/|characters\/|net\/codec\.js)/;

function loadPR() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]).filter((f) => WANT.test(f));
  const sandbox = { console };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  for (const f of files) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), sandbox, { filename: f });
  }
  if (!sandbox.PR || !sandbox.PR.Game || !sandbox.PR.Net) throw new Error('não consegui carregar a simulação de src/');
  return sandbox.PR;
}

module.exports = { loadPR };
