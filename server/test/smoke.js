// Teste rápido: sobe o servidor, conecta dois convidados, cria sala, entra e confere as fotos.
// Uso: npm test (dentro de server/)
const { spawn } = require('child_process');
const path = require('path');
const WebSocket = require('ws');

const PORT = 18787;
const srv = spawn(process.execPath, [path.join(__dirname, '..', 'index.js')], { env: Object.assign({}, process.env, { PORT, SUPABASE_URL: '', SUPABASE_ANON_KEY: '' }), stdio: 'inherit' });
const fail = (m) => { console.error('FALHOU:', m); srv.kill(); process.exit(1); };
setTimeout(() => fail('tempo esgotado'), 20000);

function client(name) {
  const ws = new WebSocket(`ws://localhost:${PORT}`);
  const c = { ws, msgs: [], send: (o) => ws.send(JSON.stringify(o)), wait: (t) => new Promise((ok) => {
    const f = () => { const m = c.msgs.find((x) => x.t === t); if (m) { c.msgs.splice(c.msgs.indexOf(m), 1); ok(m); } else setTimeout(f, 20); }; f();
  }) };
  ws.on('message', (d) => c.msgs.push(JSON.parse(d)));
  ws.on('open', () => c.send({ t: 'hello', guest: name }));
  return c;
}

setTimeout(async () => {
  const a = client('Ana'), b = client('Beto');
  await a.wait('welcome'); await b.wait('welcome');
  a.send({ t: 'create', char: 'charmander' });
  const room = await a.wait('room');
  b.send({ t: 'join', code: room.code, char: 'squirtle' });
  const sa = await a.wait('start'), sb = await b.wait('start');
  if (sa.you !== 0 || sb.you !== 1) fail('lados errados');
  const t0 = Date.now();
  while (Date.now() - t0 < 4500) { a.send({ t: 'in', i: { mx: 1, my: 0, ax: 10, ay: 0, m1: 1, ex: 0, p: [] } }); await new Promise((r) => setTimeout(r, 16)); }
  const snaps = a.msgs.filter((m) => m.t === 's');
  if (snaps.length < 60) fail('poucas fotos: ' + snaps.length);
  const last = snaps[snaps.length - 1];
  if (last.st !== 'fight') fail('estado inesperado ' + last.st);
  if (!(last.F[0].x > -9)) fail('Ana não andou: x=' + last.F[0].x);
  b.ws.close();
  await a.wait('opponentLeft');
  console.log(`OK: ${snaps.length} fotos, Ana em x=${last.F[0].x}, ${last.P.length} projéteis`);
  srv.kill(); process.exit(0);
}, 600);
