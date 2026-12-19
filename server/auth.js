// Confere quem é o jogador.
// - Com SUPABASE_URL e SUPABASE_ANON_KEY definidos: o cliente manda o token de login do
//   Supabase (usuário e senha ou Google) e o servidor pergunta ao Supabase de quem é.
// - Sem eles (ou com ALLOW_GUESTS=1): aceita convidado só com apelido, para testes.
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';
const supabaseOn = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
const guestsOn = !supabaseOn || process.env.ALLOW_GUESTS === '1';

function cleanName(s) {
  return String(s || '').replace(/[^\p{L}\p{N}_ .-]/gu, '').trim().slice(0, 16);
}

async function identify(hello) {
  if (hello.token && supabaseOn) {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${hello.token}` },
    });
    if (!r.ok) throw new Error('Login expirado. Entre de novo.');
    const u = await r.json();
    const md = u.user_metadata || {};
    const name = cleanName(md.username || md.full_name || md.name || (u.email || '').split('@')[0]) || 'Treinador';
    return { id: u.id, name, guest: false };
  }
  if (guestsOn) {
    const name = cleanName(hello.guest) || 'Convidado';
    return { id: 'guest:' + Math.random().toString(36).slice(2, 10), name, guest: true };
  }
  throw new Error('Faça login para jogar online.');
}

module.exports = { identify, supabaseOn, guestsOn };
