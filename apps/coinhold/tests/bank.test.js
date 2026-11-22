#!/usr/bin/env node
/*
 * Bank sync end to end, against a fake Plaid API and a fake Plaid Link script (no real bank, no keys).
 * Checks: connect flow, transactions and categories, cards/loans/savings created from accounts,
 * re-sync without duplicates, Plaid edits and removals applied, disconnect, and API hardening.
 *
 *   node apps/coinhold/tests/bank.test.js
 */
const { chromium } = require('playwright');
const http = require('http');
const crypto = require('crypto');
const serve = require('./serve');

let failed = 0, passed = 0;
const check = (ok, name, detail = '') => { if (ok) { passed++; console.log('  ok   ' + name); } else { failed++; console.log('  FAIL ' + name + (detail ? ' :: ' + detail : '')); } };

// ---- fake Plaid ----
const calls = [];
const ACCESS = 'access-sandbox-0f1e2d3c-secret';
const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
const T = (id, n, name, amount, cat, detail, extra = {}) => ({ transaction_id: id, account_id: 'chk', date: day(n), amount, name, merchant_name: name, pending: false, personal_finance_category: { primary: cat, detailed: detail }, ...extra });
const page1 = [T('t1', 2, 'ACME Corp Payroll', -2100, 'INCOME', 'INCOME_WAGES'), T('t2', 3, 'Whole Foods', 86.4, 'FOOD_AND_DRINK', 'FOOD_AND_DRINK_GROCERIES'),
  T('t3', 4, 'Chipotle', 14.2, 'FOOD_AND_DRINK', 'FOOD_AND_DRINK_RESTAURANT'), T('t4', 5, 'Netflix', 15.49, 'ENTERTAINMENT', 'ENTERTAINMENT_TV_AND_MOVIES')];
const page2 = [T('t5', 6, 'Transfer to Savings', 200, 'TRANSFER_OUT', 'TRANSFER_OUT_SAVINGS'), T('t6', 6, 'Transfer from Checking', -200, 'TRANSFER_IN', 'TRANSFER_IN_ACCOUNT_TRANSFER'),
  T('t7', 7, 'Chase Card Payment', 150, 'LOAN_PAYMENTS', 'LOAN_PAYMENTS_CREDIT_CARD_PAYMENT'), T('t8', 1, 'Pending Coffee', 4.5, 'FOOD_AND_DRINK', 'FOOD_AND_DRINK_COFFEE', { pending: true })];
let syncRound = 0;
const plaid = http.createServer((req, res) => {
  let b = ''; req.on('data', c => b += c); req.on('end', () => {
    const body = JSON.parse(b || '{}'); calls.push({ path: req.url, body });
    const send = (o, st = 200) => { res.writeHead(st, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (body.client_id !== 'cid' || body.secret !== 'shh') return send({ error_code: 'INVALID_API_KEYS' }, 400);
    if (req.url !== '/link/token/create' && req.url !== '/item/public_token/exchange' && body.access_token !== ACCESS) return send({ error_code: 'INVALID_ACCESS_TOKEN' }, 400);
    switch (req.url) {
      case '/link/token/create': return send({ link_token: 'link-sandbox-123' });
      case '/item/public_token/exchange': return send({ access_token: ACCESS, item_id: 'item1' });
      case '/transactions/sync':
        if (!body.cursor) return send({ added: page1, modified: [], removed: [], next_cursor: 'c1', has_more: true });
        if (body.cursor === 'c1') return send({ added: page2, modified: [], removed: [], next_cursor: 'c2', has_more: false });
        syncRound++;
        return send({ added: [T('t9', 0, 'Shell Gas', 41, 'TRANSPORTATION', 'TRANSPORTATION_GAS')], modified: [T('t3', 4, 'Chipotle', 18.75, 'FOOD_AND_DRINK', 'FOOD_AND_DRINK_RESTAURANT')], removed: [{ transaction_id: 't4' }], next_cursor: 'c3', has_more: false });
      case '/accounts/get': return send({ accounts: [
        { account_id: 'chk', name: 'Everyday Checking', mask: '1111', type: 'depository', subtype: 'checking', balances: { current: 1800 } },
        { account_id: 'sav', name: 'High Yield Savings', mask: '2222', type: 'depository', subtype: 'savings', balances: { current: 5200 } },
        { account_id: 'cc', name: 'Sapphire Card', mask: '3333', type: 'credit', subtype: 'credit card', balances: { current: 1240.5, limit: 6000 } },
        { account_id: 'auto', name: 'Auto Loan', mask: '4444', type: 'loan', subtype: 'auto', balances: { current: 8800 } }], item: {} });
      case '/item/remove': return send({ removed: true });
      default: return send({ error_code: 'NOT_FOUND' }, 404);
    }
  });
}).listen(0, '127.0.0.1');

(async () => {
  await new Promise(r => plaid.once('listening', r));
  const env = { PLAID_CLIENT_ID: 'cid', PLAID_SECRET: 'shh', LINK_KEY: crypto.randomBytes(32).toString('base64'), PLAID_BASE: `http://127.0.0.1:${plaid.address().port}` };
  const srv = await serve(0, env);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 } });
  const errors = [];
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await ctx.route('https://cdn.plaid.com/**', r => r.fulfill({ contentType: 'text/javascript',
    body: "window.Plaid={create:function(o){return{open:function(){window.__linkToken=o.token;setTimeout(function(){o.onSuccess('public-sandbox-abc123def456',{institution:{name:'Test Bank'}})},50)}}}};" }));
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(e.message));
  p.on('dialog', d => { errors.push('dialog'); d.dismiss(); });

  console.log('Connect');
  await p.goto(srv.url + '#ledger'); await p.waitForSelector('#bankconnect');
  await p.click('#bankconnect'); await p.waitForSelector('#okbtn'); await p.click('#okbtn');
  await p.waitForSelector('.link-row', { timeout: 15000 });
  await p.waitForFunction(() => /Last synced/.test((document.querySelector('.link-row') || {}).textContent || '') && !document.querySelector('#bankconnect').disabled, null, { timeout: 15000 });
  await p.waitForTimeout(400); // saves are batched
  check((await p.locator('.link-row').innerText()).includes('Test Bank'), 'bank appears as connected');
  check(await p.evaluate(() => window.__linkToken) === 'link-sandbox-123', 'Plaid Link opened with a server-made link token');
  const stored = await p.evaluate(() => localStorage.getItem('coinhold.v1'));
  check(!stored.includes(ACCESS) && /"item":"v1\./.test(stored), 'phone stores only the sealed item, never the Plaid access token');

  console.log('Import');
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('coinhold.v1')));
  const byPid = Object.fromEntries(st.txns.filter(t => t.pid).map(t => [t.pid, t]));
  check(byPid.t1 && byPid.t1.cat === 'job' && byPid.t1.amount === 2100, 'payroll imported as job income (+2,100)');
  check(byPid.t2 && byPid.t2.cat === 'groceries' && byPid.t2.amount === -86.4, 'groceries mapped');
  check(byPid.t3 && byPid.t3.cat === 'dining', 'restaurant mapped to dining out');
  check(byPid.t4 && byPid.t4.cat === 'subs', 'Netflix recognised as a subscription');
  check(byPid.t5 && byPid.t5.cat === 'save', 'transfer to savings counts as saving');
  check(!byPid.t6, 'incoming transfer between own accounts is not counted as income');
  check(byPid.t7 && byPid.t7.cat === 'debt', 'card payment counts as a debt payment');
  check(!byPid.t8, 'pending transactions are skipped');
  const card = st.debts.find(d => /Sapphire/.test(d.name)), loan = st.debts.find(d => /Auto Loan/.test(d.name));
  check(card && card.kind === 'card' && card.limit === 6000 && card.balance === 1240.5, 'credit card becomes a dragon with its limit');
  check(loan && loan.kind === 'loan' && loan.balance === 8800, 'loan becomes a dragon');
  check(st.accounts.some(a => /High Yield/.test(a.name) && a.balance === 5200 && a.kind === 'emergency'), 'savings account feeds the castle walls');
  check(!st.accounts.some(a => /Checking/.test(a.name)), 'checking is cash flow, not a savings account');
  check(st.xp >= 100, 'connecting the first bank earns XP');

  console.log('Re-sync');
  const before = st.txns.length;
  if (await p.locator('.modal [data-close]').count()) await p.click('.modal [data-close]'); // level-up celebration
  await p.click('#banksync'); await p.waitForFunction(() => document.querySelector('#banksync') && !document.querySelector('#banksync').disabled && !/Syncing/.test(document.querySelector('#banksync').textContent), null, { timeout: 15000 });
  await p.waitForTimeout(400);
  const st2 = await p.evaluate(() => JSON.parse(localStorage.getItem('coinhold.v1')));
  const pid2 = Object.fromEntries(st2.txns.filter(t => t.pid).map(t => [t.pid, t]));
  check(st2.txns.length === before, 'sync adds the new one and drops the removed one (no duplicates)', `${before} -> ${st2.txns.length}`);
  check(pid2.t9 && pid2.t9.cat === 'transport', 'new transaction added and mapped');
  check(pid2.t3 && pid2.t3.amount === -18.75, 'edited transaction updated (tip added)');
  check(!pid2.t4, 'transaction removed at the bank is removed here');
  check(st2.debts.filter(d => /Sapphire/.test(d.name)).length === 1, 'accounts are matched, not duplicated');

  console.log('Disconnect');
  await p.click('[data-unlink]'); await p.click('#okbtn'); await p.waitForFunction(() => !document.querySelector('.link-row'), null, { timeout: 10000 });
  check(calls.some(c => c.path === '/item/remove'), 'disconnect tells Plaid to remove the link');
  check((await p.evaluate(() => JSON.parse(localStorage.getItem('coinhold.v1')))).txns.some(t => t.pid === 't1'), 'imported history stays after disconnecting');

  console.log('API hardening');
  const post = (path, body, headers = {}) => p.request.post(srv.url + 'api/bank/' + path, { data: body, headers: { origin: srv.url.replace(/\/$/, ''), 'x-coinhold': '1', ...headers } });
  check((await post('link-token', {}, { 'x-coinhold': '' })).status() === 403, 'requests without the app header are refused');
  check((await post('link-token', {}, { origin: 'https://evil.example' })).status() === 403, 'requests from other websites are refused');
  check((await post('sync', { item: 'v1.AAAAAAAAAAAAAAAAAAAAAA==.' + 'A'.repeat(40) })).status() === 400, 'a forged or tampered bank link is rejected');
  check((await post('exchange', { public_token: 'not-a-token' })).status() === 400, 'malformed public tokens are rejected');
  check((await post('sync', { item: 'x'.repeat(20000) })).status() === 413, 'oversized requests are rejected');
  const ex = await (await post('exchange', { public_token: 'public-sandbox-zzz999' })).json();
  check(typeof ex.item === 'string' && !JSON.stringify(ex).includes('access-'), 'the server never returns the raw access token');
  check(!calls.some(c => c.path !== '/link/token/create' && c.path !== '/item/public_token/exchange' && c.body.access_token !== ACCESS), 'Plaid only ever receives the real token, decrypted on the server');

  check(!errors.length, 'no page errors', errors.join(' | '));
  await browser.close(); srv.close(); plaid.close();
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
