export const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
export const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));
export async function pbkdf2(pw, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, k, 256));
}
export const ipHash = async (req, env) => (await sha((req.headers.get('cf-connecting-ip') || '0') + new Date().toISOString().slice(0, 10) + (env.IP_SALT || 'ssal'))).slice(0, 32);
// 고정 창 rate limit: key당 windowSec 동안 max회
export async function limited(env, key, max, windowSec) {
  const now = Math.floor(Date.now() / 1000);
  if (Math.random() < 0.05) await env.DB.prepare('DELETE FROM rl WHERE ts < ?').bind(now - 86400).run();
  const c = await env.DB.prepare('SELECT COUNT(*) n FROM rl WHERE k=? AND ts>?').bind(key, now - windowSec).first();
  if (c.n >= max) return true;
  await env.DB.prepare('INSERT INTO rl(k,ts) VALUES(?,?)').bind(key, now).run(); return false;
}
export async function body(req) { try { const t = await req.text(); if (t.length > 4000) return null; return JSON.parse(t); } catch { return null; } }
