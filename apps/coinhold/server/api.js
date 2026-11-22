// Coinhold bank API: a thin, stateless proxy to Plaid that runs inside the Cloudflare worker.
//
// Security model
// - Plaid credentials (PLAID_CLIENT_ID, PLAID_SECRET) and LINK_KEY live only in the server's env.
// - The Plaid access token is never stored on the server. It is encrypted with LINK_KEY (AES-256-GCM)
//   and handed to the phone as an opaque "item" blob. The phone keeps it in its own (optionally
//   PIN-encrypted) storage and sends it back to sync. Stealing the blob alone, or the server key
//   alone, gets an attacker nothing.
// - Same-origin only: requests must come from this site (Origin check + custom header), bodies are
//   size-capped and validated, responses carry only the fields the app needs, errors are generic.
// - A per-instance rate limit slows abuse (Plaid bills per connected bank in production).

const MAX_BODY = 16 * 1024;
const HITS = new Map(); // ip -> [timestamps]; best effort, per worker instance
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const fail = (status, error) => json({ error }, status);
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function linkKey(env) {
  const raw = unb64(env.LINK_KEY);
  if (raw.length !== 32) throw new Error('LINK_KEY must be 32 bytes, base64');
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
async function seal(env, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode('coinhold-item-v1') }, await linkKey(env), new TextEncoder().encode(text));
  return 'v1.' + b64(iv) + '.' + b64(ct);
}
async function open(env, blob) {
  const m = /^v1\.([A-Za-z0-9+/=]{16})\.([A-Za-z0-9+/=]{20,2000})$/.exec(String(blob || ''));
  if (!m) throw new Error('bad item');
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(m[1]), additionalData: new TextEncoder().encode('coinhold-item-v1') }, await linkKey(env), unb64(m[2]));
  return new TextDecoder().decode(pt);
}
async function plaid(env, path, body) {
  const base = env.PLAID_BASE || `https://${env.PLAID_ENV === 'production' ? 'production' : 'sandbox'}.plaid.com`;
  const r = await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ client_id: env.PLAID_CLIENT_ID, secret: env.PLAID_SECRET, ...body }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error('plaid'); e.code = data.error_code || 'PLAID_ERROR'; e.status = r.status; throw e; }
  return data;
}
const slimTxn = t => ({
  id: String(t.transaction_id).slice(0, 80), account: String(t.account_id).slice(0, 80), date: t.date, amount: t.amount,
  name: String(t.merchant_name || t.name || 'Transaction').slice(0, 80), pending: !!t.pending,
  cat: t.personal_finance_category ? t.personal_finance_category.primary : null,
  detail: t.personal_finance_category ? t.personal_finance_category.detailed : null
});
const slimAcct = a => ({ id: String(a.account_id).slice(0, 80), name: String(a.official_name || a.name || 'Account').slice(0, 60), mask: a.mask || '',
  type: a.type, subtype: a.subtype, current: a.balances ? a.balances.current : null, limit: a.balances ? a.balances.limit : null });

export async function handleApi(request, env) {
  const url = new URL(request.url);
  if (request.method !== 'POST') return fail(405, 'Use POST.');
  const origin = request.headers.get('origin');
  if (!origin || new URL(origin).host !== url.host || request.headers.get('x-coinhold') !== '1') return fail(403, 'Not allowed.');
  if (!env.PLAID_CLIENT_ID || !env.PLAID_SECRET || !env.LINK_KEY) return fail(503, 'Bank connection isn’t set up on this server yet.');
  const ip = request.headers.get('cf-connecting-ip') || 'local', now = Date.now();
  const hits = (HITS.get(ip) || []).filter(t => now - t < 60000); hits.push(now); HITS.set(ip, hits);
  if (hits.length > 30) return fail(429, 'Too many requests. Try again in a minute.');
  const text = await request.text();
  if (text.length > MAX_BODY) return fail(413, 'Request too large.');
  let body; try { body = JSON.parse(text || '{}'); } catch { return fail(400, 'Bad request.'); }

  try {
    switch (url.pathname) {
      case '/api/bank/link-token': {
        const user = /^[a-z0-9]{8,40}$/.test(body.device || '') ? body.device : 'anon';
        const r = await plaid(env, '/link/token/create', { client_name: 'Coinhold', language: 'en', country_codes: ['US'],
          user: { client_user_id: user }, products: ['transactions'], transactions: { days_requested: 180 } });
        return json({ link_token: r.link_token });
      }
      case '/api/bank/exchange': {
        if (!/^public-[\w-]{10,200}$/.test(body.public_token || '')) return fail(400, 'Bad request.');
        const r = await plaid(env, '/item/public_token/exchange', { public_token: body.public_token });
        return json({ item: await seal(env, r.access_token) });
      }
      case '/api/bank/sync': {
        const access_token = await open(env, body.item);
        let cursor = typeof body.cursor === 'string' && body.cursor.length < 500 ? body.cursor : undefined;
        const added = [], modified = [], removed = [];
        for (let page = 0; page < 12; page++) {
          const r = await plaid(env, '/transactions/sync', { access_token, cursor, count: 500 });
          added.push(...r.added.map(slimTxn)); modified.push(...r.modified.map(slimTxn)); removed.push(...r.removed.map(x => String(x.transaction_id)));
          cursor = r.next_cursor;
          if (!r.has_more) break;
        }
        const a = await plaid(env, '/accounts/get', { access_token });
        return json({ added, modified, removed, cursor, accounts: a.accounts.map(slimAcct), institution: a.item && a.item.institution_name || null });
      }
      case '/api/bank/remove': {
        const access_token = await open(env, body.item);
        await plaid(env, '/item/remove', { access_token });
        return json({ ok: true });
      }
      default: return fail(404, 'Not found.');
    }
  } catch (e) {
    if (e.code === 'ITEM_LOGIN_REQUIRED') return fail(409, 'Your bank needs you to sign in again. Reconnect it in the Ledger.');
    if (e.message === 'bad item' || e.name === 'OperationError') return fail(400, 'This bank link is no longer valid. Reconnect it.');
    return fail(502, 'The bank service didn’t answer. Try again soon.');
  }
}
