// POST /api/calc — 강화 판매 효율 계산기 '계산하기' 입력값 저장 (익명). IP·계정·개인정보 저장 안 함.
import { j, body, limited } from '../_lib/util.js';
import { runCleanup } from '../_lib/retention.js';
const s = (v, n) => String(v ?? '').trim().slice(0, n);
const n = v => { const x = Number(v); return Number.isFinite(x) && x >= 0 && x < 1e9 ? x : null; };
export async function onRequestPost({ request, env, waitUntil }) {
  waitUntil(runCleanup(env));   // 제보 보관 기간 정리(하루 1회)
  const b = await body(request); if (!b) return j({ ok: false }, 400);
  const server = s(b.server, 20), item = s(b.item, 60), part = s(b.part, 6), level = parseInt(b.level, 10);
  if (!/^[가-힣]{2,8}\d{2}$/.test(server) || !['무기', '방어구', '장신구'].includes(part) || !(level >= 1 && level <= 15)) return j({ ok: false }, 400);
  if (await limited(env, 'calc:all', 600, 3600)) return j({ ok: false, error: 'busy' }, 429);   // 전체 단위 제한(IP 미사용)
  const memo = JSON.stringify({ part, level, stone_price: n(b.stone_price), item_price: n(b.item_price), ts: s(b.ts, 30) });
  await env.DB.prepare("INSERT INTO reports(kind,game,server,item,price,memo,ip_hash,status) VALUES('calc_input','eclipse',?,?,?,?,'','raw')")
    .bind(server, (item || part) + ' +' + level, n(b.sale_price) == null ? null : String(n(b.sale_price)), memo).run();
  return j({ ok: true });
}
export const onRequest = () => j({ ok: false }, 405);
