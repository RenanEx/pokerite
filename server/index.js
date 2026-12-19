// Servidor de partidas online do Pokerite.
// Ele é a autoridade: roda a simulação a 60 Hz, recebe só os comandos de cada jogador
// e manda o estado da partida para os dois ~30 vezes por segundo. Assim ninguém trapaceia
// mexendo no próprio navegador.
//
// Mensagens (JSON por WebSocket):
//   cliente -> servidor: hello {token|guest}, queue {char}, create {char}, join {code, char},
//                        leave, in {intent}, rematch, ping {c}
//   servidor -> cliente: welcome {name}, queued, room {code}, start {you, chars, names},
//                        s {snapshot + fx}, end, rematchWait, opponentLeft, error {msg}, pong {c}
const http = require('http');
const { WebSocketServer } = require('ws');
const { loadPR } = require('./sim');
const auth = require('./auth');

const PR = loadPR();
const PORT = Number(process.env.PORT) || 8787;
const STEP = 1 / 60;
const SNAP_EVERY = 2; // 60 Hz / 2 = 30 fotos por segundo
const CHAR_IDS = new Set(PR.Characters.all().map((c) => c.id));

// ------------------------------------------------------------------ partidas
class RemoteController {
  constructor() { this.kind = 'remote'; this.last = null; this.pending = new Set(); this.pendingEx = false; }
  push(it) {
    this.last = it;
    for (const s of it.pressed) this.pending.add(s);
    if (it.pressed.size && it.ex) this.pendingEx = true;
  }
  intent(f) {
    const l = this.last || { mx: 0, my: 0, aimX: f.aimX, aimY: f.aimY, m1: false, ex: false };
    const it = { mx: l.mx, my: l.my, aimX: l.aimX, aimY: l.aimY, m1: l.m1, ex: l.ex || this.pendingEx, pressed: this.pending };
    this.pending = new Set();
    this.pendingEx = false;
    return it;
  }
}

const matches = new Set();

class Match {
  constructor(players) {
    this.players = players; // [conn, conn]
    this.rematch = new Set();
    players.forEach((p, i) => { p.match = this; p.index = i; });
    this.begin();
  }

  begin() {
    const [a, b] = this.players;
    this.controllers = [new RemoteController(), new RemoteController()];
    this.game = new PR.Game({
      mode: 'online', p1: a.char, p2: b.char, controllers: this.controllers, names: [a.user.name, b.user.name],
    });
    this.fx = [];
    PR.Net.captureFx(this.game, this.fx);
    this.ticks = 0;
    this.ended = false;
    this.rematch.clear();
    this.players.forEach((p, i) => send(p, { t: 'start', you: i, chars: [a.char, b.char], names: [a.user.name, b.user.name] }));
    matches.add(this);
    log(`partida: ${a.user.name} (${a.char}) x ${b.user.name} (${b.char})`);
  }

  input(p, m) {
    if (this.ended || !m.i) return;
    this.controllers[p.index].push(PR.Net.unpackIntent(m.i));
  }

  step() {
    const g = this.game;
    g.update(STEP);
    this.ticks += 1;
    const over = g.state === 'matchEnd';
    if (this.ticks % SNAP_EVERY === 0 || over) {
      const msg = JSON.stringify(Object.assign({ t: 's', fx: this.fx.splice(0) }, PR.Net.snapshot(g)));
      for (const p of this.players) sendRaw(p, msg);
    }
    if (over) {
      this.ended = true;
      matches.delete(this);
      for (const p of this.players) send(p, { t: 'end' });
    }
  }

  wantRematch(p) {
    if (!this.ended) return;
    this.rematch.add(p.index);
    if (this.rematch.size === 2) this.begin();
    else send(this.players[1 - p.index], { t: 'rematchWait' });
  }

  leave(p) {
    matches.delete(this);
    this.ended = true;
    const other = this.players[1 - p.index];
    p.match = null;
    if (other && other.match === this) { other.match = null; send(other, { t: 'opponentLeft' }); }
  }
}

// ------------------------------------------------------------------ fila e salas
let queue = null; // um jogador esperando adversário
const rooms = new Map(); // código -> conn

function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c;
  do { c = Array.from({ length: 4 }, () => A[(Math.random() * A.length) | 0]).join(''); } while (rooms.has(c));
  return c;
}

function unwait(p) {
  if (queue === p) queue = null;
  if (p.room) { rooms.delete(p.room); p.room = null; }
}

function pickChar(m) { return CHAR_IDS.has(m.char) ? m.char : 'pikachu'; }

function onMessage(p, m) {
  if (m.t === 'ping') return send(p, { t: 'pong', c: m.c });
  if (m.t === 'hello') {
    if (p.user) return;
    auth.identify(m).then((user) => {
      p.user = user;
      send(p, { t: 'welcome', name: user.name, guest: user.guest });
    }).catch((e) => { send(p, { t: 'error', msg: e.message, fatal: true }); p.ws.close(); });
    return;
  }
  if (!p.user) return send(p, { t: 'error', msg: 'Faça login primeiro.' });
  if (m.t === 'in') return p.match && p.match.input(p, m);
  if (m.t === 'rematch') return p.match && p.match.wantRematch(p);
  if (m.t === 'leave') { unwait(p); if (p.match) p.match.leave(p); return; }
  if (p.match) return; // já está jogando
  if (m.t === 'queue') {
    unwait(p);
    p.char = pickChar(m);
    if (queue && queue !== p && queue.ws.readyState === 1) { const other = queue; queue = null; new Match([other, p]); }
    else { queue = p; send(p, { t: 'queued' }); }
  } else if (m.t === 'create') {
    unwait(p);
    p.char = pickChar(m);
    p.room = newCode();
    rooms.set(p.room, p);
    send(p, { t: 'room', code: p.room });
  } else if (m.t === 'join') {
    const code = String(m.code || '').toUpperCase().trim();
    const host = rooms.get(code);
    if (!host || host === p) return send(p, { t: 'error', msg: 'Sala não encontrada. Confira o código.' });
    unwait(p);
    rooms.delete(code); host.room = null;
    p.char = pickChar(m);
    new Match([host, p]);
  }
}

// ------------------------------------------------------------------ rede
function sendRaw(p, s) { if (p.ws.readyState === 1) p.ws.send(s); }
function send(p, obj) { sendRaw(p, JSON.stringify(obj)); }
function log(...a) { console.log(new Date().toISOString(), ...a); }

const server = http.createServer((req, res) => {
  // página simples para o serviço de hospedagem saber que está vivo
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify({ ok: true, game: 'pokerite', matches: matches.size, supabase: auth.supabaseOn, guests: auth.guestsOn }));
});

const wss = new WebSocketServer({ server, maxPayload: 4096, perMessageDeflate: { threshold: 512 } }); // comprime as fotos (~5x menos dados)
wss.on('connection', (ws) => {
  const p = { ws, user: null, match: null, room: null, char: 'pikachu', index: 0 };
  ws.on('message', (data) => {
    let m;
    try { m = JSON.parse(data); } catch (_) { return; }
    if (m && typeof m.t === 'string') onMessage(p, m);
  });
  ws.on('close', () => { unwait(p); if (p.match) p.match.leave(p); });
});

// laço de simulação: passo fixo de 60 Hz para todas as partidas
let last = performance.now(), acc = 0;
setInterval(() => {
  const now = performance.now();
  acc += Math.min(0.25, (now - last) / 1000);
  last = now;
  while (acc >= STEP) {
    acc -= STEP;
    for (const m of matches) {
      try { m.step(); } catch (e) { log('erro na partida', e); for (const p of m.players) send(p, { t: 'error', msg: 'Erro no servidor. Partida encerrada.' }); m.leave(m.players[0]); }
    }
  }
}, 5);

server.listen(PORT, () => log(`Pokerite online na porta ${PORT} · login Supabase: ${auth.supabaseOn ? 'ligado' : 'desligado'} · convidados: ${auth.guestsOn ? 'sim' : 'não'}`));
