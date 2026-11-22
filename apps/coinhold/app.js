// Coinhold: a personal finance game. No dependencies, no network calls; data stays in this browser.
(() => {
'use strict';
/* ---------- constants ---------- */
const CATS = {
  home: { name: 'Home & bills', slot: 1 }, dining: { name: 'Dining out', slot: 2 }, groceries: { name: 'Groceries', slot: 3 },
  transport: { name: 'Transport', slot: 4 }, shopping: { name: 'Shopping', slot: 5 }, health: { name: 'Health & other', slot: 6 },
  subs: { name: 'Subscriptions', slot: 7 }, fun: { name: 'Fun', slot: 8 },
  debt: { name: 'Debt payments' }, save: { name: 'Savings & investing' }, bizcost: { name: 'Business costs' },
  job: { name: 'Job / paycheck', inc: 1 }, business: { name: 'Business income', inc: 1 }, side: { name: 'Side gigs', inc: 1 },
  passive: { name: 'Investments & rent', inc: 1 }, otherinc: { name: 'Other income', inc: 1 }
};
const INCOME = ['job', 'business', 'side', 'passive', 'otherinc'];
// Each income stream is a building in the realm. Colours come from the categorical palette, in order.
const STREAMS = {
  job: { building: 'Guild Hall', color: 'var(--s1)', blurb: 'Steady wages from your work' },
  business: { building: 'Market', color: 'var(--s3)', blurb: 'Your business: revenue minus its costs' },
  side: { building: 'Workshop', color: 'var(--s4)', blurb: 'Freelance and gig work' },
  passive: { building: 'Gold Mine', color: 'var(--s7)', blurb: 'Dividends, interest and rent' },
  otherinc: { building: 'Trading Post', color: 'var(--s5)', blurb: 'Gifts, refunds and everything else' }
};
const DEBT_KINDS = { card: 'Credit card', loan: 'Loan', other: 'Other debt' };
const SPEND = ['home', 'dining', 'groceries', 'transport', 'shopping', 'health', 'subs', 'fun'];
const ESSENTIAL = ['home', 'groceries', 'transport', 'health'];
const DISCRETIONARY = ['dining', 'shopping', 'fun'];
const TITLES = ['Peasant', 'Farmhand', 'Merchant', 'Squire', 'Knight', 'Baron', 'Earl', 'Duke', 'Prince', 'Monarch'];
const KEY = 'coinhold.v1';
// Illustrated icon set in the art's style: filled shapes, #2B2140 outline, a light top highlight.
const O = 'stroke="#2B2140" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const svgI = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true" class="ic24">${body}</svg>`;
const ICON = {
  coin: svgI(`<circle cx="12" cy="12" r="9" fill="#F2BC45" ${O}/><circle cx="12" cy="12" r="5.6" fill="#FFD86B" stroke="#C98A12" stroke-width="1.2"/><path d="M12 9v6M10.4 10.3h2.4a1 1 0 0 1 0 2h-1.6a1 1 0 0 0 0 2h2.4" stroke="#8A5A00" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M6.5 8.5a6.5 6.5 0 0 1 3-3" stroke="#FFF3C4" stroke-width="1.4" fill="none" stroke-linecap="round"/>`),
  sword: svgI(`<path d="M14.5 3.5h6v6L10 20l-6-6Z" fill="#D9DDEA" ${O}/><path d="M15.2 5h3.8v3.8L9.6 18.2" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/><path d="M4 14l6 6-2 2-6-6Z" fill="#8A5A32" ${O}/><path d="M7 11l6 6" stroke="#F2BC45" stroke-width="3.2" stroke-linecap="round"/><path d="M7 11l6 6" stroke="#2B2140" stroke-width="1.2" stroke-linecap="round" opacity=".25"/>`),
  shield: svgI(`<path d="M12 2.5 20 5.5v6c0 5-3.5 8.7-8 10.3-4.5-1.6-8-5.3-8-10.3v-6Z" fill="#6C4FD8" ${O}/><path d="M12 5.5v13.2c3-1.4 5.2-4.2 5.2-7.4V7.4Z" fill="#8F75F0"/><path d="M12 8.5l1.1 2.2 2.4.3-1.8 1.6.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.6 2.4-.3Z" fill="#F2BC45" stroke="#2B2140" stroke-width=".8"/>`),
  wall: svgI(`<path d="M3 21V9h3V6h3v3h2V6h2v3h2V6h3v3h3v12Z" fill="#CFCBDB" ${O}/><path d="M3 14h18M8 14v7M16 14v7M12 9v5" stroke="#9A94AE" stroke-width="1.2"/><path d="M10 21v-3.5a2 2 0 0 1 4 0V21" fill="#8A5A32" ${O}/>`),
  seed: svgI(`<path d="M12 21v-8" ${O}/><path d="M12 13C12 7.5 8 5 3.5 5c0 4.5 2.5 8 8.5 8Z" fill="#7BC46A" ${O}/><path d="M12 15c0-4.5 3.2-7 8.5-7 0 4.5-3.2 7-8.5 7Z" fill="#4FA34A" ${O}/><circle cx="17" cy="11" r="1.6" fill="#F2BC45" stroke="#2B2140" stroke-width=".8"/>`),
  flame: svgI(`<path d="M12 2.5c1 3.8 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.4 1.2-4 2.4-5 .1 2 1 3.2 2.2 3.4C11 8 10 5.5 12 2.5Z" fill="#FF8A3D" ${O}/><path d="M12 11.5c.6 1.7 2.6 2.6 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.5 1.4-2.6 2.6-5Z" fill="#FFD86B"/>`),
  chart: svgI(`<rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="#ECE7FA" ${O}/><rect x="7" y="12" width="2.6" height="5.5" rx=".8" fill="#4CA3E6" stroke="#2B2140" stroke-width="1"/><rect x="10.7" y="8.5" width="2.6" height="9" rx=".8" fill="#2BC496" stroke="#2B2140" stroke-width="1"/><rect x="14.4" y="10.5" width="2.6" height="7" rx=".8" fill="#F2BC45" stroke="#2B2140" stroke-width="1"/>`),
  plate: svgI(`<circle cx="12" cy="12.5" r="8" fill="#fff" ${O}/><circle cx="12" cy="12.5" r="5" fill="#FFD3A8" stroke="#2B2140" stroke-width="1"/><path d="M4 3v5M2.6 3v3.5a1.4 1.4 0 0 0 2.8 0V3M20.5 3c-1.4 1-1.4 4 0 5v8" ${O} fill="none"/>`),
  scissors: svgI(`<circle cx="6.5" cy="17.5" r="3" fill="#FF8A7E" ${O}/><circle cx="17.5" cy="17.5" r="3" fill="#FF8A7E" ${O}/><path d="M8.6 15.4 18 3M15.4 15.4 6 3" stroke="#2B2140" stroke-width="3.2" stroke-linecap="round"/><path d="M8.6 15.4 18 3M15.4 15.4 6 3" stroke="#D9DDEA" stroke-width="1.6" stroke-linecap="round"/>`),
  crown: svgI(`<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5Z" fill="#F2BC45" ${O}/><path d="M5 19h14" ${O}/><circle cx="12" cy="13.5" r="1.6" fill="#D23B30" stroke="#2B2140" stroke-width=".9"/>`),
  bank: svgI(`<path d="M12 2.8 21 7.5v1.8H3V7.5Z" fill="#6C4FD8" ${O}/><path d="M5 10.5v7M9.7 10.5v7M14.3 10.5v7M19 10.5v7" stroke="#2B2140" stroke-width="3.4" stroke-linecap="round"/><path d="M5 10.5v7M9.7 10.5v7M14.3 10.5v7M19 10.5v7" stroke="#E9E6F2" stroke-width="1.8" stroke-linecap="round"/><rect x="2.5" y="18" width="19" height="3" rx="1" fill="#CFCBDB" ${O}/><circle cx="12" cy="6.4" r="1.2" fill="#F2BC45"/>`),
  trophy: svgI(`<path d="M7 9H4.5a3 3 0 0 0 3.8 4M17 9h2.5a3 3 0 0 1-3.8 4" fill="none" ${O}/><path d="M7 3.5h10v6.5a5 5 0 0 1-10 0Z" fill="#F2BC45" ${O}/><path d="M10 15.5h4l.8 3.5H9.2Z" fill="#C98A12" ${O}/><rect x="7" y="19" width="10" height="2.5" rx="1" fill="#6C4FD8" ${O}/>`),
  book: svgI(`<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5Z" fill="#B0588F" ${O}/><path d="M4 19.5A1.5 1.5 0 0 1 5.5 18H19v3H5.5A1.5 1.5 0 0 1 4 19.5Z" fill="#fff" ${O}/><path d="M8 7.5h7M8 10.5h5" stroke="#FFD3E8" stroke-width="1.4" stroke-linecap="round"/>`),
  bulb: svgI(`<path d="M12 2.8a6.5 6.5 0 0 0-4 11.6c.8.7 1.1 1.4 1.1 2.4h5.8c0-1 .3-1.7 1.1-2.4A6.5 6.5 0 0 0 12 2.8Z" fill="#FFD86B" ${O}/><rect x="9" y="16.8" width="6" height="4.2" rx="1.2" fill="#CFCBDB" ${O}/><path d="M9.5 7.5a3 3 0 0 1 2.5-1.7" stroke="#fff" stroke-width="1.4" stroke-linecap="round" fill="none"/>`),
  map: svgI(`<path d="M3 6.5 8.5 4l7 2.5L21 4v13.5L15.5 20l-7-2.5L3 20Z" fill="#E9F3D6" ${O}/><path d="M8.5 4v13.5M15.5 6.5V20" stroke="#2B2140" stroke-width="1.2"/><path d="M5 11c2 0 2.5 2 4.5 2s2.5-3 5-3 2.5 2 4.5 2" stroke="#4CA3E6" stroke-width="1.4" fill="none" stroke-linecap="round"/>`),
  castle: svgI(`<path d="M4 21V8.5h3V6h2.5v2.5h1.5V4h2v4.5h1.5V6H17v2.5h3V21Z" fill="#CFCBDB" ${O}/><path d="M4 8.5 5.5 5 7 8.5M17 8.5 18.5 5 20 8.5" fill="#6C4FD8" ${O}/><path d="M10 21v-4a2 2 0 0 1 4 0v4" fill="#8A5A32" ${O}/><path d="M12 4V1.5h3l-1 1 1 1h-3" fill="#F2BC45" stroke="#2B2140" stroke-width="1"/>`),
  sync: svgI(`<circle cx="12" cy="12" r="9" fill="#2BC496" ${O}/><path d="M8 10.5a4.3 4.3 0 0 1 7.6-1.6M16 13.5a4.3 4.3 0 0 1-7.6 1.6" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M15.8 6.6v2.6h-2.6M8.2 17.4v-2.6h2.6" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  ok: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#2BB673" stroke="#2B2140" stroke-width="1.2"/><path d="M4.6 8.2 7 10.4l4.4-4.8" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  warn: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.4 15 14H1Z" fill="#F2BC45" stroke="#2B2140" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 6v3.5M8 11.6v.3" stroke="#2B2140" stroke-width="1.8" stroke-linecap="round"/></svg>',
  over: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#E5483C" stroke="#2B2140" stroke-width="1.2"/><path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>'
};

/* ---------- utils ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const uid = () => Math.random().toString(36).slice(2, 10);
const round2 = n => Math.round(n * 100) / 100;
const money = (n, dec = 0) => {
  const s = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  return (n < 0 ? '−$' : '$') + s;
};
const pct = n => (isFinite(n) ? Math.round(n * 100) : 0) + '%';
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const monthOf = ds => ds.slice(0, 7);
const daysIn = m => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo, 0).getDate(); };
const monthName = (m, long) => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo - 1, 1).toLocaleString('en-US', { month: long ? 'long' : 'short', year: long ? 'numeric' : undefined }); };
const addMonths = (m, k) => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + k, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
function isoWeek(ds) {
  const [y, m, d] = ds.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const wk = Math.ceil(((date - yStart) / 864e5 + 1) / 7);
  return date.getUTCFullYear() * 100 + wk;
}
function weekIndex(ds) { const [y, m, d] = ds.split('-').map(Number); return Math.floor((Date.UTC(y, m - 1, d) / 864e5 + 3) / 7); }
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- input hardening ---------- */
const MAX_TXNS = 20000, MAX_TEXT = 80, MAX_AMT = 1e7;
const clampNum = (v, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : 0; };
const cleanText = (s, fallback = '') => { s = String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, MAX_TEXT); return s || fallback; };
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/, ID_RE = /^[a-z0-9]{1,16}$/;
// Rebuilds state from untrusted input (a restored backup or stored data) field by field, so nothing unexpected
// (extra keys, __proto__, scripts in strings, absurd numbers) can get in.
function sanitizeState(o) {
  if (!o || typeof o !== 'object') throw new Error('not an object');
  const out = emptyState();
  out.sample = o.sample === true;
  const id = v => (typeof v === 'string' && ID_RE.test(v)) ? v : uid();
  if (Array.isArray(o.txns)) out.txns = o.txns.slice(0, MAX_TXNS).map(t => (t && t.cat === 'income') ? { ...t, cat: 'job' } : t).filter(t => t && typeof t.date === 'string' && DATE_RE.test(t.date) && CATS[t.cat] && Object.hasOwn(CATS, t.cat))
    .map(t => ({ id: id(t.id), date: t.date, desc: cleanText(t.desc, 'Transaction'), amount: round2(clampNum(t.amount, -MAX_AMT, MAX_AMT)), cat: t.cat, ...(t.extra === true ? { extra: true } : {}), ...(typeof t.pid === 'string' && /^[\w-]{1,80}$/.test(t.pid) ? { pid: t.pid } : {}) }));
  if (Array.isArray(o.accounts)) out.accounts = o.accounts.slice(0, 50).filter(a => a && typeof a === 'object')
    .map(a => ({ id: id(a.id), name: cleanText(a.name, 'Account'), kind: a.kind === 'invest' ? 'invest' : 'emergency', balance: round2(clampNum(a.balance, -MAX_AMT, MAX_AMT)) }));
  if (Array.isArray(o.debts)) out.debts = o.debts.slice(0, 50).filter(d => d && typeof d === 'object')
    .map(d => { const b = round2(clampNum(d.balance, 0, MAX_AMT)); return { id: id(d.id), name: cleanText(d.name, 'Debt'), kind: Object.hasOwn(DEBT_KINDS, d.kind) ? d.kind : (/card/i.test(String(d.name)) ? 'card' : 'loan'), limit: round2(clampNum(d.limit, 0, MAX_AMT)), balance: b, start: Math.max(b, round2(clampNum(d.start, 0, MAX_AMT))), apr: clampNum(d.apr, 0, 100), min: clampNum(d.min, 0, MAX_AMT) }; });
  if (Array.isArray(o.history)) out.history = o.history.slice(-240).filter(h => h && /^\d{4}-\d{2}$/.test(h.month)).map(h => ({ month: h.month, nw: Math.round(clampNum(h.nw, -1e9, 1e9)) }));
  if (o.budgets && typeof o.budgets === 'object') SPEND.forEach(c => out.budgets[c] = clampNum(o.budgets[c], 0, MAX_AMT));
  out.xp = Math.round(clampNum(o.xp, 0, 1e7));
  if (o.claimed && typeof o.claimed === 'object') for (const k of Object.keys(o.claimed).slice(0, 500)) if (/^[a-z0-9_-]{1,40}$/i.test(k) && DATE_RE.test(o.claimed[k])) out.claimed[k] = o.claimed[k];
  if (o.subs && typeof o.subs === 'object') for (const k of Object.keys(o.subs).slice(0, 200)) { const v = o.subs[k]; if ((v === 'keep' || v === 'cancelled') && k !== '__proto__') out.subs[cleanText(k)] = v; }
  const st = o.streak || {};
  out.streak = { count: Math.round(clampNum(st.count, 0, 1e4)), last: Number.isInteger(st.last) ? st.last : null, shields: Math.round(clampNum(st.shields, 0, 2)), total: Math.round(clampNum(st.total, 0, 1e5)) };
  if (Array.isArray(o.links)) out.links = o.links.slice(0, 10).filter(l => l && typeof l.item === 'string' && /^v1\.[A-Za-z0-9+/=.]{30,2100}$/.test(l.item)).map(l => {
    const map = {}; if (l.map && typeof l.map === 'object') for (const k of Object.keys(l.map).slice(0, 50)) if (/^[\w-]{1,80}$/.test(k) && ID_RE.test(l.map[k])) map[k] = l.map[k];
    return { id: id(l.id), item: l.item, inst: cleanText(l.inst, 'Your bank'), cursor: typeof l.cursor === 'string' ? l.cursor.slice(0, 500) : '', last: Math.round(clampNum(l.last, 0, 1e14)), map, error: '' }; });
  if (typeof o.device === 'string' && /^[a-z0-9]{8,40}$/.test(o.device)) out.device = o.device;
  out.extraPaid = clampNum(o.extraPaid, 0, 1e9); out.manualCount = Math.round(clampNum(o.manualCount, 0, 1e7)); out.invested = o.invested === true;
  return out;
}

/* ---------- storage: plain, or AES-GCM encrypted behind a PIN ---------- */
let storageOK = true, cryptoKey = null, lockedBlob = null;
const hasCrypto = !!(window.crypto && crypto.subtle && window.isSecureContext !== false);
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pin, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
function load() {
  try {
    const raw = localStorage.getItem(KEY); if (!raw) return null;
    const o = JSON.parse(raw);
    if (o && o.enc === 1) { lockedBlob = o; return null; }
    return sanitizeState(o);
  } catch { storageOK = false; return null; }
}
let saveTimer = null;
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(flushSave, 120); }
async function flushSave() {
  if (!S) return;
  try {
    if (cryptoKey) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cryptoKey, new TextEncoder().encode(JSON.stringify(S)));
      localStorage.setItem(KEY, JSON.stringify({ enc: 1, salt: lockedSalt, iv: b64(iv), ct: b64(ct) }));
    } else localStorage.setItem(KEY, JSON.stringify(S));
  } catch { storageOK = false; }
}
let lockedSalt = null;
async function setPin(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  cryptoKey = await deriveKey(pin, salt); lockedSalt = b64(salt);
  await flushSave();
}
async function removePin() { cryptoKey = null; lockedSalt = null; await flushSave(); }
function failState() { try { return JSON.parse(localStorage.getItem(KEY + '.fails')) || { n: 0, until: 0 }; } catch { return { n: 0, until: 0 }; } }
async function tryUnlock(pin) {
  const f = failState();
  if (Date.now() < f.until) return `Too many tries. Wait ${Math.ceil((f.until - Date.now()) / 1000)} seconds.`;
  try {
    const key = await deriveKey(pin, unb64(lockedBlob.salt));
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(lockedBlob.iv) }, key, unb64(lockedBlob.ct));
    S = sanitizeState(JSON.parse(new TextDecoder().decode(pt)));
    cryptoKey = key; lockedSalt = lockedBlob.salt; lockedBlob = null;
    try { localStorage.removeItem(KEY + '.fails'); } catch {}
    return null;
  } catch {
    f.n++; if (f.n >= 3) f.until = Date.now() + Math.min(300000, 15000 * 2 ** (f.n - 3));
    try { localStorage.setItem(KEY + '.fails', JSON.stringify(f)); } catch {}
    return f.n >= 3 ? 'Wrong PIN. Locked for a little while to stop guessing.' : 'Wrong PIN. Try again.';
  }
}
function lockNow() {
  if (!cryptoKey) return;
  flushSave().then(() => {
    try { lockedBlob = JSON.parse(localStorage.getItem(KEY)); } catch {}
    S = null; cryptoKey = null; aggCache.clear(); closeModal(); renderLock();
  });
}
// Auto-lock after 5 minutes without input, and when the tab is hidden for 5 minutes.
let idleT = null, hiddenAt = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (cryptoKey && hiddenAt && Date.now() - hiddenAt > 300000) lockNow(); });
function bumpIdle() { if (!cryptoKey) return; clearTimeout(idleT); idleT = setTimeout(lockNow, 300000); }
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, bumpIdle, { passive: true }));

/* ---------- sample kingdom ---------- */
function sampleState() {
  const r = rng(11);
  const pick = a => a[Math.floor(r() * a.length)];
  const today = todayStr();
  const cur = monthOf(today), curDay = Number(today.slice(8));
  const months = []; for (let k = -5; k <= 0; k++) months.push(addMonths(cur, k));
  const txns = [];
  const add = (m, d, desc, amt, cat) => {
    d = Math.min(d, daysIn(m));
    if (m === cur && d > curDay) return;
    txns.push({ id: uid(), date: `${m}-${pad(d)}`, desc, amount: round2(amt), cat });
  };
  months.forEach((m, i) => {
    add(m, 1, 'Rent', -1450, 'home'); add(m, 1, 'Iron Gym membership', -45, 'subs');
    add(m, 3, 'Paycheck', 2100, 'job'); add(m, 17, 'Paycheck', 2100, 'job');
    if (i % 2 === 1) add(m, 24, 'Freelance design job', 180 + Math.round(r() * 220), 'side');
    [6, 14, 27].forEach(d => add(m, d, 'Etsy shop sales', 160 + Math.round(r() * 180), 'business'));
    add(m, 9, 'Craft supplies', -(70 + r() * 60), 'bizcost'); add(m, 28, 'Etsy fees', -(28 + r() * 14), 'bizcost');
    if (i % 3 === 2) add(m, 15, 'Dividend payout', 42, 'passive');
    add(m, 19, 'Store card payment', -35, 'debt');
    add(m, 4, 'Transfer to emergency fund', -200, 'save'); add(m, 18, 'Brokerage deposit', -150, 'save');
    add(m, 5, 'Car insurance', -128, 'transport');
    add(m, 6, 'Netflix', -15.49, 'subs'); add(m, 11, 'Spotify', -11.99, 'subs'); add(m, 14, 'Cloud storage', -2.99, 'subs'); add(m, 22, 'StreamMax', -12.99, 'subs');
    add(m, 8, 'Internet', -70, 'home'); add(m, 12, 'Electric bill', -(88 + r() * 45), 'home'); add(m, 20, 'Phone plan', -55, 'home');
    add(m, 10, 'Car loan payment', -310, 'debt'); add(m, 15, 'Credit card payment', -150, 'debt'); add(m, 25, 'Student loan payment', -160, 'debt');
    [2, 9, 16, 23, 30].forEach(d => add(m, d, pick(['FreshMart', 'Green Basket', 'FreshMart', 'Corner Grocer']), -(85 + r() * 60), 'groceries'));
    [4, 11, 18, 26].forEach(d => add(m, d, 'Gas station', -(40 + r() * 16), 'transport'));
    const dn = 6 + Math.floor(r() * 4);
    for (let k = 0; k < dn; k++) add(m, 1 + Math.floor(r() * 28), pick(['Taco Loco', 'Pho Bar', 'Burger Den', 'Sushi Go', 'Coffee House', 'Pizza Night']), -(14 + r() * 48), 'dining');
    for (let k = 0; k < 2 + Math.floor(r() * 2); k++) add(m, 1 + Math.floor(r() * 28), pick(['Online order', 'Target run', 'Shoe store', 'Home goods']), -(25 + r() * 115), 'shopping');
    for (let k = 0; k < 2 + Math.floor(r() * 2); k++) add(m, 1 + Math.floor(r() * 28), pick(['Movie tickets', 'Concert', 'Bowling', 'Game purchase']), -(18 + r() * 60), 'fun');
    add(m, 1 + Math.floor(r() * 28), pick(['Pharmacy', 'Haircut', 'Gift']), -(15 + r() * 45), 'health');
  });
  const accounts = [
    { id: uid(), name: 'Emergency fund', kind: 'emergency', balance: 2600 },
    { id: uid(), name: 'Brokerage account', kind: 'invest', balance: 5400 }
  ];
  const debts = [
    { id: uid(), name: 'Credit card', kind: 'card', limit: 8000, balance: 3400, start: 4800, apr: 24.9, min: 95 },
    { id: uid(), name: 'Store card', kind: 'card', limit: 1500, balance: 640, start: 900, apr: 27.9, min: 35 },
    { id: uid(), name: 'Car loan', kind: 'loan', limit: 0, balance: 9800, start: 12500, apr: 6.5, min: 310 },
    { id: uid(), name: 'Student loan', kind: 'loan', limit: 0, balance: 14200, start: 15800, apr: 5.0, min: 160 }
  ];
  const nwNow = 2600 + 5400 - 28040;
  const history = months.map((m, i) => ({ month: m, nw: Math.round(nwNow - (5 - i) * 690 + (i % 2 ? 120 : -80) * (i < 5 ? 1 : 0)) }));
  const lastWeek = weekIndex(today) - 1;
  return {
    v: 1, sample: true, txns, accounts, debts, history,
    budgets: { home: 1750, dining: 250, groceries: 560, transport: 330, shopping: 200, health: 80, subs: 60, fun: 150 },
    xp: 640, claimed: { logger_first: today }, subs: {},
    streak: { count: 3, last: lastWeek, shields: 0, total: 9 },
    extraPaid: 0, manualCount: 0, invested: false, links: [], device: uid() + uid()
  };
}
function emptyState() {
  return { v: 1, sample: false, txns: [], accounts: [{ id: uid(), name: 'Emergency fund', kind: 'emergency', balance: 0 }], debts: [], history: [],
    budgets: { home: 0, dining: 0, groceries: 0, transport: 0, shopping: 0, health: 0, subs: 0, fun: 0 }, xp: 0, claimed: {}, subs: {},
    streak: { count: 0, last: null, shields: 0, total: 0 }, extraPaid: 0, manualCount: 0, invested: false, links: [], device: uid() + uid() };
}
let S = load();
if (!S && !lockedBlob) S = sampleState();

/* ---------- derived numbers ---------- */
const aggCache = new Map();
function monthAgg(m) {
  const hit = aggCache.get(m); if (hit) return hit;
  const a = { income: 0, spend: 0, debt: 0, extra: 0, save: 0, bizcost: 0, cats: {}, inc: {}, n: 0 };
  SPEND.forEach(c => a.cats[c] = 0); INCOME.forEach(c => a.inc[c] = 0);
  for (const t of S.txns) {
    if (monthOf(t.date) !== m) continue;
    a.n++;
    if (a.inc[t.cat] !== undefined) { a.inc[t.cat] += t.amount; a.income += t.amount; }
    else if (t.cat === 'bizcost') a.bizcost += -t.amount;
    else if (t.cat === 'debt') { a.debt += -t.amount; if (t.extra) a.extra += -t.amount; }
    else if (t.cat === 'save') a.save += -t.amount;
    else if (a.cats[t.cat] !== undefined) { a.cats[t.cat] += -t.amount; a.spend += -t.amount; }
  }
  a.kept = a.save + a.extra;
  a.rate = a.income > 0 ? a.kept / a.income : 0;
  a.flow = a.income - a.spend - a.debt - a.save - a.bizcost;
  aggCache.set(m, a);
  return a;
}
const curMonth = () => monthOf(todayStr());
function monthsWithData() {
  const set = new Set(S.txns.map(t => monthOf(t.date)));
  set.add(curMonth());
  return [...set].sort();
}
const debtTotal = () => S.debts.reduce((s, d) => s + d.balance, 0);
const acctTotal = kind => S.accounts.filter(a => !kind || a.kind === kind).reduce((s, a) => s + a.balance, 0);
const netWorth = () => acctTotal() - debtTotal();
function essentials() {
  const cm = curMonth();
  const prev = [1, 2, 3].map(k => addMonths(cm, -k)).filter(m => S.txns.some(t => monthOf(t.date) === m));
  const mins = S.debts.filter(d => d.balance > 0).reduce((s, d) => s + d.min, 0);
  if (!prev.length) {
    const a = monthAgg(cm);
    return ESSENTIAL.reduce((s, c) => s + a.cats[c], 0) + mins;
  }
  const avg = prev.map(monthAgg).reduce((s, a) => s + ESSENTIAL.reduce((x, c) => x + a.cats[c], 0), 0) / prev.length;
  return avg + mins;
}
function wallMonths() { const e = essentials(); return e > 0 ? acctTotal('emergency') / e : 0; }
function wallTier() { const m = wallMonths(); return m >= 6 ? 3 : m >= 3 ? 2 : m >= 1 ? 1 : 0; }
function levelInfo(xp) {
  let lvl = 1; while (lvl < 10 && xp >= 50 * lvl * (lvl + 1)) lvl++;
  const lo = 50 * (lvl - 1) * lvl, hi = 50 * lvl * (lvl + 1);
  return { lvl, title: TITLES[lvl - 1], lo, hi, into: xp - lo, need: hi - lo, max: lvl === 10 };
}
function recordHistory() {
  const m = curMonth();
  const h = S.history.find(x => x.month === m);
  if (h) h.nw = Math.round(netWorth()); else S.history.push({ month: m, nw: Math.round(netWorth()) });
  S.history.sort((a, b) => a.month < b.month ? -1 : 1);
}
function detectSubs() {
  const map = {};
  for (const t of S.txns) {
    if (t.cat !== 'subs') continue;
    const k = t.desc.trim();
    (map[k] = map[k] || { name: k, months: new Set(), total: 0, n: 0, last: 0 });
    map[k].months.add(monthOf(t.date)); map[k].total += -t.amount; map[k].n++; map[k].last = -t.amount;
  }
  return Object.values(map).filter(s => s.months.size >= 2 || S.subs[s.name]).map(s => ({ name: s.name, monthly: s.last, status: S.subs[s.name] || 'unreviewed' }))
    .sort((a, b) => b.monthly - a.monthly);
}
function noSpendDays(m) {
  const today = todayStr();
  const last = m === monthOf(today) ? Number(today.slice(8)) : daysIn(m);
  const spent = new Set(S.txns.filter(t => monthOf(t.date) === m && DISCRETIONARY.includes(t.cat)).map(t => Number(t.date.slice(8))));
  let n = 0; for (let d = 1; d <= last; d++) if (!spent.has(d)) n++;
  return n;
}

/* ---------- quests ---------- */
function questList() {
  const cm = curMonth(), lm = addMonths(cm, -1);
  const wm = wallMonths();
  const ess = essentials();
  const subs = detectSubs();
  const slain = S.debts.filter(d => d.balance <= 0).length;
  const lastAgg = monthAgg(lm);
  const underLast = S.budgets ? SPEND.filter(c => S.budgets[c] > 0 && lastAgg.cats[c] <= S.budgets[c]).length : 0;
  const budgeted = SPEND.filter(c => S.budgets[c] > 0).length;
  const cur = monthAgg(cm);
  const q = [
    { id: 'walls1', kind: 'Castle walls', name: 'Castle Walls I', desc: 'Emergency fund covers 1 month of essentials.', xp: 100, value: wm, target: 1, fmt: v => v.toFixed(1) + ' / 1 month', hint: ess > 0 ? `${money(Math.max(0, ess - acctTotal('emergency')))} to go` : '' },
    { id: 'walls2', kind: 'Castle walls', name: 'Castle Walls II', desc: 'Emergency fund covers 3 months of essentials.', xp: 250, value: wm, target: 3, fmt: v => v.toFixed(1) + ' / 3 months', after: 'walls1' },
    { id: 'walls3', kind: 'Castle walls', name: 'Castle Walls III', desc: 'Emergency fund covers 6 months. Your keep is siege-proof.', xp: 500, value: wm, target: 6, fmt: v => v.toFixed(1) + ' / 6 months', after: 'walls2' },
    { id: 'slay1', kind: 'Dragon hunt', name: 'First Blood', desc: 'Slay your first dragon: pay a debt down to $0.', xp: 300, value: slain, target: 1, fmt: v => `${v} / 1 slain`, hide: !S.debts.length },
    { id: 'extra500', kind: 'Dragon hunt', name: 'Sharpened Blade', desc: 'Pay $500 extra toward debt, beyond the minimums.', xp: 150, value: S.extraPaid, target: 500, fmt: v => `${money(v)} / $500`, hide: !S.debts.length },
    { id: 'subs', kind: 'Treasury', name: 'Royal Audit', desc: 'Decide keep or cancel for every subscription Coinhold found.', xp: 80, value: subs.filter(s => s.status !== 'unreviewed').length, target: Math.max(1, subs.length), fmt: (v, t) => `${v} / ${t} reviewed`, hide: !subs.length },
    { id: 'nospend-' + cm, kind: monthName(cm) + ' quest', name: 'Quiet Purse', desc: 'Have 12 days this month with no dining, shopping or fun spending.', xp: 120, value: noSpendDays(cm), target: 12, fmt: v => `${v} / 12 days` },
    { id: 'save20-' + cm, kind: monthName(cm) + ' quest', name: 'Pay Your Future Self', desc: 'Keep 20% of this month’s income: savings deposits plus extra debt payments.', xp: 200, value: cur.rate, target: 0.2, fmt: v => `${pct(v)} / 20%` },
    { id: 'upkeep-' + lm, kind: monthName(lm) + ' review', name: 'Steady Upkeep', desc: `Finish ${monthName(lm, true)} under budget in at least 6 categories.`, xp: 150, value: underLast, target: 6, fmt: v => `${v} / 6 categories`, hide: budgeted < 6 || !lastAgg.n },
    { id: 'streak4', kind: 'Habit', name: 'Faithful Steward', desc: 'Check in 4 weeks in a row.', xp: 150, value: S.streak.count, target: 4, fmt: v => `${v} / 4 weeks` },
    { id: 'streak12', kind: 'Habit', name: 'Season of Discipline', desc: 'Check in 12 weeks in a row.', xp: 400, value: S.streak.count, target: 12, fmt: v => `${v} / 12 weeks`, after: 'streak4' },
    { id: 'logger', kind: 'Habit', name: 'Royal Scribe', desc: 'Log or import 25 transactions yourself.', xp: 60, value: S.manualCount, target: 25, fmt: v => `${Math.min(v, 25)} / 25` },
    { id: 'streams2', kind: 'Realm', name: 'Two Banners', desc: 'Earn from two or more income streams this month.', xp: 150, value: INCOME.filter(c => cur.inc[c] > 0).length, target: 2, fmt: v => `${v} / 2 streams` },
    { id: 'util30', kind: 'Credit', name: 'Tame the Plastic', desc: 'Keep every credit card under 30% of its limit.', xp: 200, value: S.debts.filter(d => d.kind === 'card' && d.limit > 0 && d.balance / d.limit < .3).length, target: Math.max(1, S.debts.filter(d => d.kind === 'card' && d.limit > 0).length), fmt: (v, t) => `${v} / ${t} cards under 30%`, hide: !S.debts.some(d => d.kind === 'card' && d.limit > 0) },
    { id: 'invest1', kind: 'Growth', name: 'Plant the Orchard', desc: 'Make a deposit into an investment account through Coinhold.', xp: 50, value: S.invested ? 1 : 0, target: 1, fmt: v => v ? 'Done' : 'Not yet' }
  ];
  return q.filter(x => !x.hide && (!x.after || S.claimed[x.after]));
}
const questReady = q => q.value >= q.target && !S.claimed[q.id];
const readyCount = () => questList().filter(questReady).length;

/* ---------- actions ---------- */
function gainXP(n, reason, fromEl) {
  if (n <= 0) return;
  const before = levelInfo(S.xp).lvl;
  S.xp += Math.round(n);
  toast(`<b>+${Math.round(n)} XP</b> ${esc(reason)}`);
  if (fromEl) coinBurst(fromEl, Math.min(14, 4 + Math.round(n / 25)));
  const after = levelInfo(S.xp);
  if (after.lvl > before) setTimeout(() => showLevelUp(after), 450);
}
function commit() { aggCache.clear(); recordHistory(); save(); render(); }
function addTxn(t, manual) {
  if (S.txns.length >= MAX_TXNS) { toast('The ledger is full. Remove old transactions to add more.'); return; }
  S.txns.push({ id: uid(), date: t.date, desc: cleanText(t.desc, 'Transaction'), amount: round2(clampNum(t.amount, -MAX_AMT, MAX_AMT)), cat: t.cat, ...(t.extra ? { extra: true } : {}) });
  aggCache.clear();
  if (manual) S.manualCount++;
}
function attack(debtId, amount, kind, el) {
  const d = S.debts.find(x => x.id === debtId); if (!d || amount <= 0) return;
  amount = Math.min(amount, d.balance + d.balance * d.apr / 1200);
  const interest = kind === 'min' ? d.balance * d.apr / 1200 : 0;
  const principal = Math.min(d.balance, Math.max(0, amount - interest));
  d.balance = round2(Math.max(0, d.balance - principal));
  addTxn({ date: todayStr(), desc: (kind === 'min' ? 'Payment: ' : 'Extra payment: ') + d.name, amount: -amount, cat: 'debt', extra: kind !== 'min' }, true);
  if (kind !== 'min') S.extraPaid += amount;
  const card = el && el.closest('.dragon');
  document.querySelectorAll(`#dragon-${d.id} .portrait-img, [data-dragon="${d.id}"] > img`).forEach(im => { im.src = dragonImg(d, 'hit'); im.parentElement.classList.add('hit'); });
  if (card) { const f = document.createElement('div'); f.className = 'dmg'; f.textContent = '−' + money(principal); card.appendChild(f); setTimeout(() => f.remove(), 1200); }
  gainXP(kind === 'min' ? 10 : amount / 10, kind === 'min' ? `for paying ${d.name} on time` : `for striking ${d.name}`, el);
  if (d.balance <= 0) setTimeout(() => modal(`<div class="levelup"><div class="label">Dragon slain</div><div class="big">${esc(d.name)} is defeated</div><p>That ${d.apr}% fire is out for good. Its old ${money(d.min)} minimum is now free to attack the next dragon.</p></div><div class="btns"><button class="btn primary" data-close>Onward</button></div>`), 700);
  setTimeout(commit, 650);
}
function deposit(acctId, amount, el) {
  const a = S.accounts.find(x => x.id === acctId); if (!a || amount <= 0) return;
  a.balance = round2(a.balance + amount);
  addTxn({ date: todayStr(), desc: (a.kind === 'invest' ? 'Investment deposit: ' : 'Deposit: ') + a.name, amount: -amount, cat: 'save' }, true);
  if (a.kind === 'invest') S.invested = true;
  gainXP(amount / 10, a.kind === 'invest' ? 'for planting gold in the orchard' : 'for raising the castle walls', el);
  commit();
}
function claim(id, el) {
  const q = questList().find(x => x.id === id); if (!q || !questReady(q)) return;
  S.claimed[id] = todayStr();
  gainXP(q.xp, `for completing ${q.name}`, el);
  commit();
}
function checkIn(el) {
  const today = todayStr(), wk = weekIndex(today);
  const st = S.streak;
  if (st.last === wk) return;
  let note = '';
  if (st.last === wk - 1) st.count++;
  else if (st.last !== null && wk - st.last === 2 && st.shields > 0) { st.shields--; st.count++; note = 'A shield saved your streak after a missed week.'; }
  else { if (st.count > 1) note = `Your ${st.count}-week streak ended. A new one starts today.`; st.count = 1; }
  st.last = wk; st.total = (st.total || 0) + 1;
  if (st.count % 4 === 0 && st.shields < 2) { st.shields++; note += (note ? ' ' : '') + 'You earned a streak shield.'; }
  const cm = curMonth(), a = monthAgg(cm);
  const dayFrac = Number(today.slice(8)) / daysIn(cm);
  const onPace = SPEND.filter(c => S.budgets[c] > 0 && a.cats[c] <= S.budgets[c] * Math.max(dayFrac, .15) * 1.05);
  const xp = 50 + onPace.length * 10 + Math.min(st.count, 10) * 5;
  const rows = SPEND.filter(c => S.budgets[c] > 0).map(c => {
    const ok = onPace.includes(c);
    return `<div class="kv"><span>${CATS[c].name}</span><span class="status">${ok ? ICON.ok + ' On pace' : ICON.warn + ' Ahead of pace'}</span></div>`;
  }).join('');
  modal(`<div class="label">Weekly check-in</div><h2>Week ${st.count} of your streak</h2>
    <p>Spent so far in ${monthName(cm, true)}: <b>${money(a.spend)}</b> on living costs, ${money(a.debt)} on debt, ${money(a.save)} saved.</p>
    ${rows ? `<div>${rows}</div>` : '<p class="muted">Set budgets in the Ledger to get on-pace bonuses.</p>'}
    ${note ? `<p class="small">${esc(note)}</p>` : ''}
    <p><b>+${xp} XP</b>: 50 for showing up, ${onPace.length * 10} for categories on pace, ${Math.min(st.count, 10) * 5} streak bonus.</p>
    <div class="btns"><button class="btn gold" data-close>Collect</button></div>`);
  gainXP(xp, 'for your weekly check-in', el);
  commit();
}

/* ---------- feedback ---------- */
function toast(html) {
  const z = $('#toasts'); const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = '<span class="tc">' + ICON.coin + '</span><span>' + html + '</span>'; z.appendChild(t);
  setTimeout(() => t.remove(), 3200);
  while (z.children.length > 3) z.firstChild.remove();
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function coinBurst(el, n) {
  if (reduced || !el || !el.getBoundingClientRect) return;
  const r = el.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const target = $('#rank .xpbar'); const tr = target ? target.getBoundingClientRect() : { left: innerWidth - 100, top: 20, width: 0, height: 0 };
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div'); c.className = 'coin'; document.body.appendChild(c);
    const dx = (Math.random() - .5) * 120, dy = -40 - Math.random() * 70;
    const tx = tr.left + tr.width * Math.random() - cx, ty = tr.top + tr.height / 2 - cy;
    c.style.left = cx - 7 + 'px'; c.style.top = cy - 7 + 'px';
    c.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(1)`, opacity: 1, offset: .35 }, { transform: `translate(${tx}px,${ty}px) scale(.5)`, opacity: .2 }],
      { duration: 900 + Math.random() * 300, easing: 'cubic-bezier(.3,.7,.4,1)', delay: i * 30 }).onfinish = () => c.remove();
  }
}
function modal(html) {
  const m = $('#modal');
  m.innerHTML = `<div class="modal-back"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const first = m.querySelector('button, input, textarea'); if (first) first.focus();
}
function closeModal() { $('#modal').innerHTML = ''; }
function confirmBox(title, body, okLabel, fn) {
  modal(`<h2>${esc(title)}</h2><p>${body}</p><div class="btns"><button class="btn" data-close>Cancel</button><button class="btn primary" id="okbtn">${esc(okLabel)}</button></div>`);
  $('#okbtn').onclick = () => { closeModal(); fn(); };
}
function showLevelUp(info) {
  const rays = Array.from({ length: 12 }, (_, k) => `<path d="M80 80 L${80 + 80 * Math.cos(k * Math.PI / 6 - .12)} ${80 + 80 * Math.sin(k * Math.PI / 6 - .12)} L${80 + 80 * Math.cos(k * Math.PI / 6 + .12)} ${80 + 80 * Math.sin(k * Math.PI / 6 + .12)}Z"/>`).join('');
  const keepStage = info.lvl >= 8 ? 4 : info.lvl >= 5 ? 3 : info.lvl >= 3 ? 2 : 1;
  modal(`<div class="levelup"><img class="keep" src="${art('keep-stage-' + keepStage)}" alt="Your keep at stage ${keepStage}"><svg hidden class="burst" viewBox="0 0 160 160" aria-hidden="true"><g class="rays" fill="var(--gold-fill)" opacity=".35">${rays}</g>
    <path d="M80 30 L112 42 V70 C112 94 96 110 80 118 C64 110 48 94 48 70 V42 Z" fill="var(--royal)" stroke="var(--gold-fill)" stroke-width="4"/><text x="80" y="88" text-anchor="middle" font-family="Cinzel, serif" font-weight="700" font-size="34" fill="#ffd668">${info.lvl}</text></svg>
    <div class="label">Level ${info.lvl}</div><div class="big">You are now a ${info.title}</div>
    <p>${info.lvl >= 5 ? 'Your keep gains a new tower.' : 'Your kingdom grows.'} ${info.max ? 'You reached the highest rank in the land.' : `${info.need} XP to the next rank.`}</p></div>
    <div class="btns"><button class="btn gold" data-close>Long live the ${info.title}</button></div>`);
}

/* ---------- tooltip ---------- */
const tip = $('#tip');
function showTip(html, x, y) { tip.innerHTML = html; tip.hidden = false; const w = tip.offsetWidth, h = tip.offsetHeight; let left = x + 14, top = y - h - 10; if (left + w > innerWidth - 8) left = x - w - 14; if (top < 8) top = y + 16; tip.style.left = left + 'px'; tip.style.top = top + 'px'; }
function hideTip() { tip.hidden = true; }
document.addEventListener('pointermove', e => { const t = e.target.closest && e.target.closest('[data-tip]'); if (t) showTip(t.getAttribute('data-tip'), e.clientX, e.clientY); else if (!e.target.closest || !e.target.closest('[data-cross]')) hideTip(); });
document.addEventListener('scroll', hideTip, true);

/* ---------- header ---------- */
const short = v => { const a = Math.abs(v); return (v < 0 ? '−$' : '$') + (a >= 1e6 ? (a / 1e6).toFixed(1) + 'M' : a >= 1e4 ? Math.round(a / 1000) + 'k' : a >= 1000 ? (a / 1000).toFixed(1) + 'k' : Math.round(a)); };
function renderHeader() {
  const L = levelInfo(S.xp), av = avgAgg();
  $('#rank').innerHTML = `
    <div class="hud-l">
      <span class="lvl-badge" aria-hidden="true"><svg viewBox="0 0 46 52"><path d="M23 2 L43 9 V24 C43 37 33 46 23 50 C13 46 3 37 3 24 V9 Z" fill="#F2BC45" stroke="#2B2140" stroke-width="3" stroke-linejoin="round"/><path d="M23 7 L38 12.5 V24 C38 33 31 40 23 43.5" fill="none" stroke="#FFE7A3" stroke-width="2.5" stroke-linecap="round" opacity=".8"/><text x="23" y="31" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" font-size="18" fill="#2B2140">${L.lvl}</text></svg></span>
      <div class="rankbox"><div class="rankline"><b>${L.title}</b><span>${L.max ? S.xp + ' XP' : `${L.into}/${L.need} XP`}</span></div>
        <div class="xpbar" role="progressbar" aria-label="Experience to next level" aria-valuemin="0" aria-valuemax="${L.need}" aria-valuenow="${L.into}"><i style="width:${L.max ? 100 : Math.min(100, L.into / L.need * 100)}%"></i></div></div>
    </div>
    <div class="hud-r">
      <span class="res-pill" title="Average income a month"><span class="ri gold">${ICON.coin}</span><b>${short(av.income)}</b><small>/mo</small></span>
      <span class="res-pill hide-xs" title="Debt left"><span class="ri red">${ICON.sword}</span><b>${short(debtTotal())}</b></span>
      <span class="res-pill" title="Weekly check-in streak · ${S.streak.shields} shield${S.streak.shields === 1 ? '' : 's'}"><span class="ri fire">${ICON.flame}</span><b>${S.streak.count}</b></span>
      ${installPrompt && !isStandalone() ? '<button class="btn sm" id="installbtn2">Install</button>' : ''}
    </div>`;
  $('#banner').innerHTML = (S.sample ? `<div class="banner"><span><b>Example kingdom.</b> These are sample numbers so you can see how it plays.</span><span class="btns"><button class="btn sm primary" id="fresh">Start my own kingdom</button></span></div>` : '')
    + (!storageOK ? `<div class="banner" style="margin-top:8px"><span>This browser is blocking storage, so progress will reset when you close the page. Use Ledger → Backup to keep a copy.</span></div>` : '');
}

/* ---------- the world: full-width kingdom behind everything ---------- */
const HORIZON = 290; // y of the horizon in the 800x420 castle art
function renderWorld() {
  const tier = wallTier(), stage = WALL_STAGES[tier], wm = wallMonths(), inv = acctTotal('invest');
  const wk = weekIndex(todayStr()), done = S.streak.last === wk, ready = readyCount();
  const live = S.debts.filter(d => d.balance > 0).sort((a, b) => b.apr - a.apr).slice(0, 4);
  const spots = [[17, .46], [83, .56], [37, .2], [64, .26]];
  let h = `<div class="art"><img class="backdrop day-art" src="${art('castle-' + stage + '-day')}" alt="Your castle with ${stage} walls" width="800" height="420">
      <img class="backdrop night-art" src="${art('castle-' + stage + '-night')}" alt="" width="800" height="420"></div>`;
  h += `<button class="pin" data-ix="400" data-iy="218" data-scrollto="treasury-panel" aria-label="Treasury: emergency fund covers ${wm.toFixed(1)} months">${ICON.wall}<span>Walls ${wm.toFixed(1)} mo</span></button>`;
  h += `<a class="pin" data-ix="150" data-iy="228" href="#realm" aria-label="Open your realm">${ICON.coin}<span>Realm</span></a>`;
  if (inv > 0) h += `<button class="pin" data-ix="682" data-iy="250" data-scrollto="treasury-panel" aria-label="Orchard ${money(inv)}">${ICON.seed}<span>${short(inv)}</span></button>`;
  live.forEach((d, i) => {
    const hp = Math.max(0, Math.min(1, d.balance / (d.start || d.balance)));
    h += `<button class="sdragon" data-fy="${spots[i][1]}" style="left:${spots[i][0]}%;--d:${i * .5}s;--sz:${(.85 + Math.min(1, d.balance / 15000) * .3).toFixed(2)}" data-goto="dragon-${d.id}" data-dragon="${d.id}" aria-label="${esc(d.name)} dragon, ${money(d.balance)} at ${d.apr}%" data-tip="<b>${esc(esc(d.name))}</b><br>${money(d.balance)} at ${d.apr}%<br>Breathes ${money(d.balance * d.apr / 1200)} of interest a month">
      <img src="${dragonImg(d)}" alt=""><span class="hpmini"><i style="width:${hp * 100}%"></i></span><span class="dname">${esc(d.name)}</span></button>`;
  });
  h += `<div class="world-actions">
    ${ready ? `<a class="orb" href="#quests" aria-label="${ready} quest rewards to claim">${ICON.coin}<b>${ready}</b><span>Rewards</span></a>` : ''}
    <button class="orb ${done ? 'done' : 'gold'}" id="checkin" ${done ? 'disabled' : ''} aria-label="${done ? 'Checked in this week' : 'Weekly check-in'}">${done ? ICON.ok : ICON.flame}<span>${done ? 'Done' : 'Check in'}</span></button>
  </div>`;
  $('#world').innerHTML = h;
  layoutWorld();
}
// Scale the art to the world's height and keep the horizon lined up with the backdrop gradient.
function layoutWorld() {
  const w = $('#world'); if (!w) return;
  const W = w.clientWidth, H = w.clientHeight; if (!W || !H) return;
  const sc = Math.max(H * .84 / 420, Math.min(W / 800, H / 420));
  const iw = 800 * sc, ih = 420 * sc, left = (W - iw) / 2, top = H - ih;
  const artBox = w.querySelector('.art'); if (!artBox) return;
  Object.assign(artBox.style, { left: left + 'px', top: top + 'px', width: iw + 'px', height: ih + 'px' });
  artBox.classList.toggle('blend', iw < W);
  w.style.setProperty('--hz', (top + HORIZON * sc) + 'px');
  w.querySelectorAll('[data-ix]').forEach(el => { const x = left + el.dataset.ix * sc; el.style.left = x + 'px'; el.style.top = (top + el.dataset.iy * sc) + 'px'; el.hidden = x < 40 || x > W - 40; });
  const hudH = ($('#rank') || {}).offsetHeight || 64, sky0 = hudH + 30, sky1 = top + HORIZON * sc - 40;
  w.querySelectorAll('[data-fy]').forEach(el => { el.style.top = (sky0 + (sky1 - sky0) * el.dataset.fy) + 'px'; });
}
addEventListener('resize', () => layoutWorld(), { passive: true });
addEventListener('scroll', () => { const h = $('#rank'); if (h) h.classList.toggle('solid', scrollY > 24); }, { passive: true });

/* ---------- kingdom view ---------- */
// Artwork from the Coinhold design kit (art/*.svg). The single-file build swaps these paths for inline copies.
const ART_INLINE = typeof window.__COINHOLD_ART__ === 'object' ? window.__COINHOLD_ART__ : null;
const art = name => (ART_INLINE && ART_INLINE[name]) || 'art/' + name + '.svg';
const dragonKind = d => d.apr >= 15 ? 'red' : d.apr >= 7 ? 'orange' : 'violet';
const dragonImg = (d, pose) => art(`dragon-${dragonKind(d)}-${pose || (d.balance <= 0 ? 'defeated' : 'idle')}`);
const WALL_STAGES = ['palisade', 'stone', 'gatehouse', 'moat'];
function renderKingdom() {
  const cm = curMonth(), a = monthAgg(cm), pm = monthAgg(addMonths(cm, -1));
  const nw = netWorth();
  const prevH = S.history.filter(h => h.month < cm).slice(-1)[0];
  const nwDelta = prevH ? nw - prevH.nw : 0;
  const wm = wallMonths(), tier = wallTier();
  const ready = readyCount();
  const isEmpty = !S.txns.length && !S.debts.length && acctTotal() === 0;
  const welcome = isEmpty ? `<section class="panel welcome"><h2>Found your kingdom</h2><p>Three steps and your castle comes to life:</p>
    <ol><li><b>Add your money.</b> Enter your savings balance and any debts in the <a href="#ledger">Ledger</a>. Each debt becomes a dragon.</li>
    <li><b>Bring in your spending.</b> Export a CSV from your bank and import it, or log a few transactions by hand.</li>
    <li><b>Set budgets</b> for each category, then come back weekly to check in and keep your streak.</li></ol>
    <p><a class="btn primary" href="#ledger" style="text-decoration:none;display:inline-block">Open the Ledger</a></p></section>` : '';
  const dragons = S.debts.length ? S.debts.map(d => {
    const hp = d.start ? d.balance / d.start : 1, fire = d.balance * d.apr / 1200, kind = dragonKind(d);
    return `<article class="dragon foe ${d.balance <= 0 ? 'slain' : ''} k-${kind}" id="dragon-${d.id}">
      <div class="foe-art"><img class="portrait-img" src="${dragonImg(d)}" alt=""></div>
      <div class="foe-body">
        <div class="foe-top"><h3>${esc(d.name)}</h3><span class="apr k-${kind}">${d.apr}%</span></div>
        <div class="foe-hp"><b>${money(d.balance)}</b><span>${d.start ? `of ${money(d.start)}` : ''}</span></div>
        <div class="hp" role="progressbar" aria-label="${esc(d.name)} remaining balance" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(hp * 100)}"><i style="width:${Math.max(0, Math.min(100, hp * 100))}%"></i></div>
        ${d.balance > 0 ? `<div class="foe-fire">${ICON.flame}<span><b>${money(fire, 2)}</b> interest a month</span></div>
        <div class="foe-act"><button class="btn primary" data-attack="${d.id}">${ICON.sword}<span>Attack</span></button><button class="btn" data-min="${d.id}">Min ${money(d.min)}</button></div>
        <form class="inline-form" data-attackform="${d.id}" hidden><input id="atk-${d.id}" type="number" min="1" step="any" placeholder="Extra amount" aria-label="Extra payment amount" required><button class="btn gold">Strike</button></form>`
        : `<div class="foe-fire done">${ICON.ok}<span><b>Slain.</b> This debt is paid off.</span></div>`}
      </div></article>`;
  }).join('') : '<div class="empty">No dragons yet. Add debts in the Ledger, and each one appears here with a health bar you can whittle down.</div>';
  const accts = S.accounts.map(ac => `<article class="dragon foe vault" >
      <div class="foe-art"><img class="portrait-img" src="${art(ac.kind === 'invest' ? 'scene-gold-tree' : 'keep-stage-' + (wallTier() + 1))}" alt=""></div>
      <div class="foe-body">
        <div class="foe-top"><h3>${esc(ac.name)}</h3><span class="apr k-gold">${ac.kind === 'invest' ? 'Orchard' : 'Walls'}</span></div>
        <div class="foe-hp"><b>${money(ac.balance)}</b><span>${ac.kind === 'emergency' ? `${wm.toFixed(1)} months covered` : 'invested'}</span></div>
        <div class="foe-act"><button class="btn gold" data-dep="${ac.id}">${ICON.coin}<span>Deposit</span></button></div>
        <form class="inline-form" data-depform="${ac.id}" hidden><input id="dep-${ac.id}" type="number" min="1" step="any" placeholder="Amount" aria-label="Deposit amount" required><button class="btn gold">Add gold</button></form>
      </div></article>`).join('');
  const hot = S.debts.filter(d => d.balance > 0).sort((x, y) => y.apr - x.apr)[0];
  const headline = isEmpty ? '' : `<section class="report">
      <div class="rp-main"><span class="rp-label">${monthName(cm, true)}</span>
        <span class="rp-big ${a.flow >= 0 ? 'up' : 'down'}">${a.flow >= 0 ? '+' : '−'}${money(Math.abs(a.flow))}</span>
        <span class="rp-sub">${a.flow >= 0 ? 'ahead so far' : 'behind so far'} · ${money(a.income)} in, ${money(a.spend + a.debt + a.save + a.bizcost)} out</span></div>
      ${hot ? `<button class="rp-threat" data-goto="dragon-${hot.id}"><img src="${dragonImg(hot)}" alt=""><span><small>Biggest threat</small><b>${esc(hot.name)}</b><em>${hot.apr}% interest</em></span></button>` : ''}
    </section>`;
  const hs = S.history.slice(-12);
  const spark = (() => { if (hs.length < 2) return ''; const v = hs.map(h => h.nw), lo = Math.min(...v), hi = Math.max(...v), rg = hi - lo || 1;
    const pts = v.map((x, i) => `${(i / (v.length - 1) * 100).toFixed(1)},${(30 - (x - lo) / rg * 26).toFixed(1)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--royal)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`; })();
  const startDebt = S.debts.reduce((x, d) => x + (d.start || d.balance), 0);
  $('#view').innerHTML = `<div class="wrap" style="gap:16px">
    ${welcome}
    ${headline}
    <div class="actions-row">
      <button class="btn primary big" data-scrollto="dragons-panel">${ICON.sword}<span>Fight a dragon</span></button>
      <a class="btn big" href="#ledger">${ICON.chart}<span>Log money</span></a>
      ${ready ? `<a class="btn gold big" href="#quests">${ICON.coin}<span>Claim ${ready} reward${ready > 1 ? 's' : ''}</span></a>` : `<a class="btn big" href="#quests">${ICON.flame}<span>Quests</span></a>`}
    </div>
    <div class="stats">
      <div class="stat"><span class="ico">${ICON.coin}</span><span class="label">Kingdom value</span><span class="v">${money(nw)}</span><span class="d">${prevH ? `<span class="${nwDelta >= 0 ? 'up' : 'down'}">${nwDelta >= 0 ? '▲' : '▼'} ${money(Math.abs(nwDelta))}</span> since ${monthName(prevH.month)}` : 'Net worth: savings minus debts'}</span>${spark}</div>
      <div class="stat"><span class="ico">${ICON.chart}</span><span class="label">Left this month</span><span class="v ${a.flow < 0 ? 'down' : ''}">${money(a.flow)}</span><span class="d">${money(a.income)} in, ${money(a.spend + a.debt + a.save)} out</span></div>
      <div class="stat"><span class="ico">${ICON.seed}</span><span class="label">Saved this month</span><span class="v">${pct(a.rate)}</span><span class="d">of income this month · goal 20%</span><div class="mini" aria-hidden="true"><i style="width:${Math.min(100, a.rate / .3 * 100)}%;background:${a.rate >= .2 ? 'var(--good-fill)' : 'var(--s1)'}"></i><b style="left:${.2 / .3 * 100}%"></b></div></div>
      <div class="stat"><span class="ico">${ICON.sword}</span><span class="label">Debt left</span><span class="v">${money(debtTotal())}</span><span class="d">${money(S.debts.reduce((s, d) => s + d.balance * d.apr / 1200, 0))} interest a month</span><div class="mini" aria-hidden="true"><i style="width:${startDebt ? (1 - debtTotal() / startDebt) * 100 : 0}%;background:var(--good-fill)"></i></div></div>
    </div>
    <section class="panel" id="dragons-panel"><div class="panel-head"><h2>Dragons</h2><span class="muted small">Every debt is a dragon. Payments are attacks; interest is the fire it breathes.</span></div><div class="dragons">${dragons}</div></section>
    <section class="panel" id="treasury-panel"><div class="panel-head"><h2>Treasury</h2><span class="muted small">Your emergency fund builds the walls. Investments grow the orchard.</span><span class="right"><a href="#ledger" class="small">Edit accounts</a></span></div><div class="dragons">${accts}</div></section>
  </div>`;
}

/* ---------- charts ---------- */
const slotColor = c => `var(--s${CATS[c].slot})`;
function niceMax(v) { if (v <= 0) return 100; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
const kfmt = v => Math.abs(v) >= 1000 ? (v < 0 ? '−' : '') + '$' + (Math.abs(v) / 1000).toFixed(Math.abs(v) % 1000 ? 1 : 0) + 'k' : money(v);
function donutSVG(a) {
  const total = a.spend; const R = 100, r = 66, C = 120;
  if (total <= 0) return `<svg viewBox="0 0 240 240"><circle cx="${C}" cy="${C}" r="${(R + r) / 2}" fill="none" stroke="var(--line)" stroke-width="${R - r}"/><text x="${C}" y="${C + 4}" text-anchor="middle" style="font-size:13px">No spending yet</text></svg>`;
  let ang = -Math.PI / 2, out = '';
  SPEND.forEach(c => {
    const v = a.cats[c]; if (v <= 0) return;
    const sweep = v / total * Math.PI * 2; const a2 = ang + sweep;
    const large = sweep > Math.PI ? 1 : 0;
    const p = (rad, ang) => `${C + rad * Math.cos(ang)} ${C + rad * Math.sin(ang)}`;
    const d = sweep >= Math.PI * 2 - 1e-6
      ? `M${p(R, ang)} A${R} ${R} 0 1 1 ${p(R, ang + Math.PI)} A${R} ${R} 0 1 1 ${p(R, ang)} M${p(r, ang)} A${r} ${r} 0 1 0 ${p(r, ang + Math.PI)} A${r} ${r} 0 1 0 ${p(r, ang)}Z`
      : `M${p(R, ang)} A${R} ${R} 0 ${large} 1 ${p(R, a2)} L${p(r, a2)} A${r} ${r} 0 ${large} 0 ${p(r, ang)}Z`;
    out += `<path d="${d}" data-c="${c}" fill="${slotColor(c)}" stroke="var(--surface)" stroke-width="2" data-tip="<b>${CATS[c].name}</b><br>${money(v)} · ${pct(v / total)} of spending"/>`;
    ang = a2;
  });
  return `<svg class="donut" viewBox="0 0 240 240" role="img" aria-label="Spending by category">${out}
    <text x="${C}" y="${C - 4}" text-anchor="middle" style="font-size:22px;font-weight:700;fill:var(--ink)">${money(total)}</text>
    <text x="${C}" y="${C + 16}" text-anchor="middle" style="font-size:11px">living costs</text></svg>`;
}
function barsSVG(months, W) {
  const H = 230, padL = 46, padB = 26, padT = 10, padR = 8;
  const data = months.map(m => { const a = monthAgg(m); return { m, inc: a.income, out: a.spend + a.debt }; });
  const raw = Math.max(...data.map(d => Math.max(d.inc, d.out)), 1);
  const step = niceMax(raw / 4), nt = Math.max(1, Math.ceil(raw / step)), max = step * nt;
  const ih = H - padB - padT, iw = W - padL - padR, gw = iw / data.length;
  const bw = Math.min(26, (gw - 14) / 2);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Income versus spending by month">`;
  for (let k = 0; k <= nt; k++) { const v = step * k, y = padT + ih - ih * k / nt; s += `<line x1="${padL}" x2="${W - padR}" y1="${y}" y2="${y}" stroke="${k ? 'var(--line)' : 'var(--base)'}" stroke-width="1"/><text x="${padL - 6}" y="${y + 4}" text-anchor="end">${kfmt(v)}</text>`; }
  const bar = (x, v, col, tipTxt) => { const h = Math.max(0, ih * v / max); const y = padT + ih - h; const rr = Math.min(4, h, bw / 2);
    return `<path d="M${x} ${padT + ih} V${y + rr} Q${x} ${y} ${x + rr} ${y} H${x + bw - rr} Q${x + bw} ${y} ${x + bw} ${y + rr} V${padT + ih}Z" fill="${col}"/><rect x="${x - 3}" y="${padT}" width="${bw + 6}" height="${ih}" fill="transparent" data-tip="${tipTxt}"/>`; };
  data.forEach((d, i) => {
    const cx = padL + gw * i + gw / 2;
    s += bar(cx - bw - 1, d.inc, 'var(--s1)', `<b>${monthName(d.m, true)}</b><br>Income ${money(d.inc)}<br>Net ${money(d.inc - d.out)} before savings`);
    s += bar(cx + 1, d.out, 'var(--s2)', `<b>${monthName(d.m, true)}</b><br>Spending + debt ${money(d.out)}<br>Net ${money(d.inc - d.out)} before savings`);
    s += `<text x="${cx}" y="${H - 8}" text-anchor="middle">${monthName(d.m)}${d.m === curMonth() ? '*' : ''}</text>`;
  });
  return s + '</svg>';
}
function lineSVG(hist, W, id) {
  const H = 220, padL = 56, padB = 26, padT = 16, padR = 16;
  if (hist.length < 2) return `<div class="empty">Your net worth line starts after your second month in Coinhold.</div>`;
  const vals = hist.map(h => h.nw);
  let lo = Math.min(...vals), hi = Math.max(...vals); if (lo === hi) { lo -= 500; hi += 500; }
  const span = niceMax((hi - lo) / 4); lo = Math.floor(lo / span) * span; hi = Math.ceil(hi / span) * span;
  const ih = H - padT - padB, iw = W - padL - padR;
  const X = i => padL + iw * i / (hist.length - 1), Y = v => padT + ih - (v - lo) / (hi - lo) * ih;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Net worth by month" data-cross="${id}">`;
  for (let v = lo; v <= hi + 1e-6; v += span) s += `<line x1="${padL}" x2="${W - padR}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === lo ? 'var(--base)' : 'var(--line)'}"/><text x="${padL - 6}" y="${Y(v) + 4}" text-anchor="end">${kfmt(v)}</text>`;
  const pts = hist.map((h, i) => `${X(i)},${Y(h.nw)}`).join(' ');
  s += `<defs><linearGradient id="nwg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--royal)" stop-opacity=".28"/><stop offset="1" stop-color="var(--royal)" stop-opacity="0"/></linearGradient></defs>`;
  s += `<polygon points="${padL},${padT + ih} ${pts} ${X(hist.length - 1)},${padT + ih}" fill="url(#nwg)"/>`;
  s += `<polyline points="${pts}" fill="none" stroke="var(--royal)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  hist.slice(0, -1).forEach((h, i) => s += `<circle cx="${X(i)}" cy="${Y(h.nw)}" r="3" fill="var(--surface)" stroke="var(--royal)" stroke-width="2"/>`);
  hist.forEach((h, i) => s += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${monthName(h.month)}</text>`);
  const li = hist.length - 1;
  s += `<circle cx="${X(li)}" cy="${Y(hist[li].nw)}" r="5" fill="var(--royal)" stroke="var(--surface)" stroke-width="2"/>`;
  s += `<text x="${X(li) - 8}" y="${Y(hist[li].nw) - 10}" text-anchor="end" style="fill:var(--ink);font-weight:700;font-size:12px">${money(hist[li].nw)}</text>`;
  s += `<line class="xh" x1="0" x2="0" y1="${padT}" y2="${padT + ih}" stroke="var(--muted)" stroke-dasharray="3 3" visibility="hidden"/><circle class="xd" r="4" fill="var(--royal)" stroke="var(--surface)" stroke-width="2" visibility="hidden"/>`;
  s += `<rect x="${padL}" y="${padT}" width="${iw}" height="${ih}" fill="transparent" class="hit"/>`;
  s += '</svg>';
  lineMeta[id] = { hist, X, Y, padL, iw, W };
  return s;
}
const lineMeta = {};
function wireLine(id) {
  const svg = document.querySelector(`svg[data-cross="${id}"]`); if (!svg) return;
  const m = lineMeta[id]; const xh = svg.querySelector('.xh'), xd = svg.querySelector('.xd');
  svg.addEventListener('pointermove', e => {
    const r = svg.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * m.W;
    const i = Math.max(0, Math.min(m.hist.length - 1, Math.round((x - m.padL) / m.iw * (m.hist.length - 1))));
    const h = m.hist[i]; const px = m.X(i), py = m.Y(h.nw);
    xh.setAttribute('x1', px); xh.setAttribute('x2', px); xh.setAttribute('visibility', 'visible');
    xd.setAttribute('cx', px); xd.setAttribute('cy', py); xd.setAttribute('visibility', 'visible');
    const prev = m.hist[i - 1];
    showTip(`<b>${monthName(h.month, true)}</b><br>Net worth ${money(h.nw)}${prev ? `<br>${h.nw - prev.nw >= 0 ? '+' : '−'}${money(Math.abs(h.nw - prev.nw))} vs prior month` : ''}`, e.clientX, e.clientY);
  });
  svg.addEventListener('pointerleave', () => { xh.setAttribute('visibility', 'hidden'); xd.setAttribute('visibility', 'hidden'); hideTip(); });
}
function budgetRows(m) {
  const a = monthAgg(m);
  const cm = curMonth();
  const frac = m === cm ? Number(todayStr().slice(8)) / daysIn(m) : 1;
  const rows = SPEND.filter(c => S.budgets[c] > 0 || a.cats[c] > 0).map(c => {
    const b = S.budgets[c] || 0, v = a.cats[c];
    const scale = b ? Math.max(b, v) : v || 1;
    let st;
    if (!b) st = `<span class="status muted">No budget set</span>`;
    else if (v > b) st = `<span class="status down">${ICON.over} Over by ${money(v - b)}</span>`;
    else if (m === cm && v > b * frac * 1.1) st = `<span class="status">${ICON.warn} Spending fast</span>`;
    else st = `<span class="status up">${ICON.ok} ${money(b - v)} left</span>`;
    const fill = b && v > b ? b / scale : v / scale;
    const initials = CATS[c].name.split(/[\s&]+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2);
    return `<div class="upk"><span class="ic" style="background:color-mix(in srgb, ${slotColor(c)} 20%, var(--surface));box-shadow:inset 0 0 0 2px ${slotColor(c)}" aria-hidden="true">${initials}</span>
      <div class="ln"><b>${CATS[c].name}</b><span class="amt">${money(v)}${b ? ` of ${money(b)}` : ''}</span>${st}</div>
      <div class="track" data-tip="<b>${CATS[c].name}</b><br>${money(v)} spent${b ? ` of ${money(b)}` : ''}${m === cm && b ? `<br>On-pace amount today: ${money(b * frac)}` : ''}">
        <i style="width:${fill * 100}%;background:${slotColor(c)}"></i>${b && v > b ? `<span class="over" style="left:${b / scale * 100}%"></span>` : ''}${b && m === cm && v <= b ? `<span class="pace" style="left:${frac * 100}%" title="Where you should be today"></span>` : ''}</div></div>`;
  });
  return rows.join('') || '<div class="empty">No spending or budgets for this month yet.</div>';
}
let mapMonth = null;
function renderMap() {
  const months = monthsWithData();
  if (!mapMonth || !months.includes(mapMonth)) mapMonth = curMonth();
  const a = monthAgg(mapMonth);
  const cats = SPEND.filter(c => a.cats[c] > 0);
  const last6 = months.slice(-6);
  $('#view').innerHTML = `<div class="grid">
    <section class="panel span2"><div class="panel-head"><h2>Where your money goes</h2>
      <span class="right"><label class="small muted" for="mm">Month</label><select id="mm">${months.map(m => `<option value="${m}" ${m === mapMonth ? 'selected' : ''}>${monthName(m, true)}</option>`).join('')}</select></span></div>
      <div class="donut-wrap"><div class="chart" style="max-width:240px">${donutSVG(a)}</div>
      <div class="catlist">${cats.map(c => `<div class="row" data-c="${c}"><i style="background:${slotColor(c)}"></i><span>${CATS[c].name}</span><b>${money(a.cats[c])}</b><span class="pct">${pct(a.cats[c] / a.spend)}</span><span class="share"><span style="width:${a.cats[c] / Math.max(...cats.map(x => a.cats[x])) * 100}%;background:${slotColor(c)}"></span></span></div>`).join('') || '<p class="muted">Nothing logged this month.</p>'}
      ${a.debt || a.save ? `<p class="small muted" style="margin-top:6px">Not counted above: ${money(a.debt)} to debt dragons and ${money(a.save)} into savings.</p>` : ''}</div></div>
      <details><summary>Show as table</summary><div class="scroll"><table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Budget</th><th class="num">Share</th></tr></thead><tbody>
      ${SPEND.map(c => `<tr><td>${CATS[c].name}</td><td class="num">${money(a.cats[c], 2)}</td><td class="num">${S.budgets[c] ? money(S.budgets[c]) : '—'}</td><td class="num">${a.spend ? pct(a.cats[c] / a.spend) : '—'}</td></tr>`).join('')}
      </tbody></table></div></details></section>
    <section class="panel span2"><div class="panel-head"><h2>Budgets</h2><span class="muted small">${mapMonth === curMonth() ? 'The small line shows where you should be by today.' : monthName(mapMonth, true)}</span><span class="right"><a class="small" href="#ledger">Edit budgets</a></span></div>
      <div>${budgetRows(mapMonth)}</div></section>
    <section class="panel"><div class="panel-head"><h2>Income vs spending</h2></div>
      <div class="legend"><span><i style="background:var(--s1)"></i>Income</span><span><i style="background:var(--s2)"></i>Spending + debt payments</span></div>
      <div class="chart" id="bars"></div><div class="nets" id="nets"></div><p class="note">The row under the bars is what was left each month after spending and debt. * This month so far.</p>
      <details><summary>Show as table</summary><div class="scroll"><table><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Debt</th><th class="num">Saved</th></tr></thead><tbody>
      ${last6.map(m => { const x = monthAgg(m); return `<tr><td>${monthName(m, true)}</td><td class="num">${money(x.income)}</td><td class="num">${money(x.spend)}</td><td class="num">${money(x.debt)}</td><td class="num">${money(x.save)}</td></tr>`; }).join('')}
      </tbody></table></div></details></section>
    <section class="panel"><div class="panel-head"><h2>Kingdom value</h2></div>${(() => { const h = S.history.slice(-12); if (h.length < 2) return ''; const d = h[h.length - 1].nw - h[0].nw; return `<div><span class="bignum ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '+' : '−'}${money(Math.abs(d))}</span> <span class="muted small">since ${monthName(h[0].month, true)}</span></div>`; })()}<p class="small muted">Net worth: savings and investments minus debts, at each month’s end.</p>
      <div class="chart" id="nwline"></div></section>
  </div>`;
  $('#mm').onchange = e => { mapMonth = e.target.value; renderMap(); };
  const dn = document.querySelector('.donut'), wrap = document.querySelector('.donut-wrap');
  const hl = c => { if (!dn) return; dn.classList.toggle('dim', !!c); wrap.querySelectorAll('[data-c]').forEach(el => el.classList.toggle('on', el.dataset.c === c)); };
  if (wrap) { wrap.addEventListener('pointerover', e => { const el = e.target.closest('[data-c]'); hl(el ? el.dataset.c : null); }); wrap.addEventListener('pointerleave', () => hl(null)); }
  drawMapCharts(last6);
}
function drawMapCharts(last6) {
  const b = $('#bars'), l = $('#nwline'); if (!b) return;
  const ms6 = last6 || monthsWithData().slice(-6);
  const W = Math.max(300, b.clientWidth);
  b.innerHTML = barsSVG(ms6, W);
  const nets = $('#nets'); if (nets) { const r = b.clientWidth / W || 1; nets.style.paddingLeft = (46 * r) + 'px'; nets.style.paddingRight = (8 * r) + 'px';
    nets.style.gridTemplateColumns = `repeat(${ms6.length}, minmax(0,1fr))`;
    nets.innerHTML = ms6.map(m => { const x = monthAgg(m), n = x.income - x.spend - x.debt; return `<span class="${n >= 0 ? 'up' : 'down'}">${n >= 0 ? '+' : '−'}${kfmt(Math.abs(n))}</span>`; }).join(''); }
  l.innerHTML = lineSVG(S.history.slice(-12), Math.max(300, l.clientWidth), 'nw');
  wireLine('nw');
}

/* ---------- realm: resources, trade routes, holdings, upkeep, credit ---------- */
function avgAgg(n = 3) {
  const cm = curMonth();
  const ms = monthsWithData().filter(m => m < cm).slice(-n);
  const aggs = (ms.length ? ms : [cm]).map(monthAgg);
  const out = { income: 0, spend: 0, debt: 0, save: 0, bizcost: 0, inc: {}, months: ms.length || 1 };
  INCOME.forEach(c => out.inc[c] = 0);
  for (const a of aggs) { ['income', 'spend', 'debt', 'save', 'bizcost'].forEach(k => out[k] += a[k] / aggs.length); INCOME.forEach(c => out.inc[c] += a.inc[c] / aggs.length); }
  out.flow = out.income - out.spend - out.debt - out.save - out.bizcost;
  return out;
}
const BILL_CATS = ['home', 'subs', 'transport', 'health', 'debt'];
function recurringBills() {
  const cm = curMonth(), today = Number(todayStr().slice(8));
  const recent = new Set([cm, ...[1, 2, 3].map(k => addMonths(cm, -k))]);
  const map = {};
  for (const t of S.txns) {
    const m = monthOf(t.date);
    if (!recent.has(m) || !BILL_CATS.includes(t.cat) || t.amount >= 0 || t.extra) continue;
    const k = t.desc.toLowerCase();
    const b = map[k] || (map[k] = { name: t.desc, cat: t.cat, months: new Set(), perMonth: {}, amts: [], last: '', amount: 0, paid: false });
    b.months.add(m); b.perMonth[m] = (b.perMonth[m] || 0) + 1; b.amts.push(-t.amount);
    if (t.date > b.last) { b.last = t.date; b.amount = -t.amount; }
    if (m === cm) b.paid = true;
  }
  // A bill comes once a month at a steady amount (utilities on Home & bills may swing more).
  return Object.values(map).filter(b => b.months.size >= 2 && Math.max(...Object.values(b.perMonth)) === 1
    && Math.max(...b.amts) / Math.min(...b.amts) <= (b.cat === 'home' ? 1.8 : 1.2)).map(b => {
    const day = Number(b.last.slice(8));
    const status = b.paid ? 'paid' : day < today ? 'late' : day - today <= 5 ? 'soon' : 'later';
    return { ...b, day, status };
  }).sort((a, b) => a.day - b.day);
}
const ordinal = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
function buildingLevel(v) { return v <= 0 ? 0 : v < 250 ? 1 : v < 1000 ? 2 : v < 3000 ? 3 : 4; }
const BUILDING_ART = { job: 'guild-hall', business: 'market', side: 'workshop', passive: 'gold-mine', otherinc: 'trading-post' };
function buildingImg(kind, lvl) {
  return `<img class="bld-img${lvl ? '' : ' unbuilt'}" src="${art('building-' + BUILDING_ART[kind] + '-' + Math.max(1, lvl))}" alt="" loading="lazy">
    <div class="stars" aria-label="${lvl} of 4 stars">${[1, 2, 3, 4].map(k => k <= lvl ? '<b>★</b>' : '★').join('')}</div>`;
}
function sankeySVG(av, bills, W) {
  const billsNonDebt = bills.filter(b => b.cat !== 'debt').reduce((s, b) => s + b.amount, 0);
  const left = INCOME.filter(c => av.inc[c] > 0).map(c => ({ key: c, name: STREAMS[c].building, sub: CATS[c].name, v: av.inc[c], color: STREAMS[c].color }));
  const upkeep = Math.min(av.spend, billsNonDebt);
  const right = [
    { key: 'bills', name: 'Bills & upkeep', v: upkeep, color: 'var(--s8)' },
    { key: 'living', name: 'Living costs', v: Math.max(0, av.spend - upkeep), color: 'var(--s2)' },
    { key: 'bizcost', name: 'Business costs', v: av.bizcost, color: 'var(--s5)' },
    { key: 'debt', name: 'Debt payments', v: av.debt, color: 'var(--crit-fill)' },
    { key: 'save', name: 'Savings', v: av.save, color: 'var(--good-fill)' },
    { key: 'surplus', name: 'Left over', v: Math.max(0, av.flow), color: 'var(--s3)' }
  ].filter(n => n.v > 0.5);
  if (av.flow < 0) left.push({ key: 'short', name: 'Shortfall', sub: 'Covered by savings or credit', v: -av.flow, color: 'var(--muted)' });
  const T = left.reduce((s, n) => s + n.v, 0);
  if (!T || !right.length) return '<div class="empty">Log some income and spending to see your trade routes.</div>';
  const narrow = W < 560, H = narrow ? 360 : 320, gap = 10, bw = 14;
  const x1 = narrow ? 4 : 150, x2 = narrow ? W - 18 : W - 164;
  const place = nodes => { const sc = (H - gap * (nodes.length - 1)) / T; let y = 0; nodes.forEach(n => { n.h = Math.max(2, n.v * sc); n.y = y; n.o = 0; y += n.h + gap; }); return sc; };
  const sc = place(left); place(right);
  let s = `<svg viewBox="0 0 ${W} ${H + 8}" role="img" aria-label="How income flows into bills, living costs, debt and savings each month">`;
  for (const a of left) for (const b of right) {
    const v = a.v * b.v / T, h = v * sc; if (h < .3) continue;
    const ya = a.y + a.o, yb = b.y + b.o; a.o += h; b.o += h;
    const mx = (x1 + bw + x2) / 2;
    s += `<path d="M${x1 + bw} ${ya} C${mx} ${ya} ${mx} ${yb} ${x2} ${yb} L${x2} ${yb + h} C${mx} ${yb + h} ${mx} ${ya + h} ${x1 + bw} ${ya + h}Z" fill="${a.color}" opacity=".32" class="rib" data-tip="<b>${a.name} → ${b.name}</b><br>about ${money(v)} a month"/>`;
  }
  // Labels sit beside their bar, nudged apart so small neighbours never overlap.
  const spread = nodes => { let last = -Infinity; nodes.forEach(n => { n.ly = Math.max(n.y + n.h / 2, last + 30); last = n.ly; });
    const over = last + 16 - H; if (over > 0) { let next = Infinity; for (let i = nodes.length - 1; i >= 0; i--) { nodes[i].ly = Math.min(nodes[i].ly - over, next - 30); next = nodes[i].ly; } } };
  spread(left); spread(right);
  const label = (n, x, anchor) => `<text x="${x}" y="${n.ly - 2}" text-anchor="${anchor}" class="sk-name">${n.name}</text><text x="${x}" y="${n.ly + 13}" text-anchor="${anchor}" class="sk-val">${money(n.v)}/mo</text>`;
  left.forEach(n => s += `<rect x="${x1}" y="${n.y}" width="${bw}" height="${n.h}" rx="3" fill="${n.color}" data-tip="<b>${n.name}</b> (${n.sub})<br>${money(n.v)} a month"/>` + label(n, narrow ? x1 + bw + 6 : x1 - 8, narrow ? 'start' : 'end', narrow));
  right.forEach(n => s += `<rect x="${x2}" y="${n.y}" width="${bw}" height="${n.h}" rx="3" fill="${n.color}" data-tip="<b>${n.name}</b><br>${money(n.v)} a month (${pct(n.v / T)})"/>` + label(n, narrow ? x2 - 6 : x2 + bw + 8, narrow ? 'end' : 'start', narrow));
  return s + '</svg>';
}
function renderRealm() {
  const av = avgAgg(), cur = monthAgg(curMonth()), prev = monthAgg(addMonths(curMonth(), -1));
  const bills = recurringBills();
  const billTotal = bills.reduce((s, b) => s + b.amount, 0);
  const cards = S.debts.filter(d => d.kind === 'card' && d.balance >= 0);
  const loans = S.debts.filter(d => d.kind !== 'card');
  const lim = cards.reduce((s, d) => s + d.limit, 0), cbal = cards.reduce((s, d) => s + d.balance, 0);
  const util = lim ? cbal / lim : 0;
  const utilState = u => u < .3 ? ['up', ICON.ok, 'Healthy'] : u < .5 ? ['', ICON.warn, 'Getting high'] : ['down', ICON.over, 'Too high'];
  const next7 = bills.filter(b => !b.paid && b.day >= Number(todayStr().slice(8)) && b.day - Number(todayStr().slice(8)) <= 7);
  const res = [
    ['Gold in', av.income, ICON.coin, `${INCOME.filter(c => av.inc[c] > 0).length} income streams`],
    ['Upkeep', billTotal, ICON.wall, `${bills.length} regular bills`],
    ['Tribute', av.debt, ICON.sword, 'paid to debt dragons'],
    ['Treasury', acctTotal(), ICON.seed, 'savings and investments'],
    ['Surplus', av.flow, ICON.chart, av.flow >= 0 ? 'left each month' : 'short each month']
  ];
  const streamCard = c => {
    const v = av.inc[c], lvl = buildingLevel(v), st = STREAMS[c];
    const delta = cur.inc[c] - prev.inc[c];
    const biz = c === 'business' && (av.inc.business > 0 || av.bizcost > 0);
    return `<div class="holding ${lvl ? '' : 'empty-h'}">${buildingImg(c, lvl)}
      <div class="hh"><h3>${st.building}</h3><span class="tag">${lvl ? 'Level ' + lvl : 'Not built'}</span></div>
      <p class="small muted">${CATS[c].name}: ${st.blurb.toLowerCase()}.</p>
      ${lvl ? `<div class="kv"><span>Average a month</span><b>${money(v)}</b></div>
      <div class="kv"><span>This month so far</span><b>${money(cur.inc[c])} <span class="small ${delta >= 0 ? 'up' : 'down'}">${delta >= 0 ? '▲' : '▼'} ${money(Math.abs(delta))}</span></b></div>
      <div class="kv"><span>Share of income</span><b>${pct(v / (av.income || 1))}</b></div>
      ${biz ? `<div class="kv"><span>Costs a month</span><b class="down">−${money(av.bizcost)}</b></div><div class="kv"><span>Profit a month</span><b class="${v - av.bizcost >= 0 ? 'up' : 'down'}">${money(v - av.bizcost)} (${pct((v - av.bizcost) / (v || 1))} margin)</b></div>` : ''}
      ${lvl < 4 ? `<p class="small muted">Next level at ${money([0, 250, 1000, 3000][lvl])} a month.</p>` : '<p class="small up">Maximum level.</p>'}`
      : `<p class="small">Log income as <b>${CATS[c].name}</b> in the Ledger to build it.</p>`}</div>`;
  };
  $('#view').innerHTML = `<div class="wrap" style="gap:16px">
    <div class="resbar">${res.map(([n, v, ic, d]) => `<div class="res"><span class="ric">${ic}</span><span class="label">${n}</span><span class="rv ${n === 'Surplus' && v < 0 ? 'neg' : ''}">${money(v)}${n === 'Treasury' ? '' : '<small>/mo</small>'}</span><span class="rd">${d}</span></div>`).join('')}</div>
    <section class="panel"><div class="panel-head"><h2>Trade routes</h2><span class="muted small">Where each month’s gold comes from and where it goes. Average of your last ${av.months} full month${av.months > 1 ? 's' : ''}.</span></div>
      <div class="chart" id="sankey"></div>
      <p class="note">Money is pooled, so each income stream is drawn flowing out in proportion to your spending. Hover a route for its amount.</p></section>
    <section class="panel"><div class="panel-head"><h2>Holdings</h2><span class="muted small">Every income stream is a building. Earn more from it to level it up.</span></div>
      <div class="holdings">${INCOME.map(streamCard).join('')}</div></section>
    <div class="grid">
    <section class="panel"><div class="panel-head"><h2>Upkeep: regular bills</h2><span class="muted small">${money(billTotal)} a month${next7.length ? ` · ${next7.length} due in the next 7 days` : ''}</span></div>
      ${bills.length ? `<div class="scroll"><table><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>
      ${bills.map(b => `<tr><td>${esc(b.name)}<div class="small muted">${CATS[b.cat].name}</div></td><td>${ordinal(b.day)}</td><td class="num">${money(b.amount, 2)}</td><td><span class="status ${b.status === 'paid' ? 'up' : b.status === 'late' ? 'down' : ''}">${b.status === 'paid' ? ICON.ok + ' Paid' : b.status === 'late' ? ICON.over + ' Not paid yet' : b.status === 'soon' ? ICON.warn + ' Due soon' : 'Upcoming'}</span></td></tr>`).join('')}
      </tbody></table></div><p class="note">Found automatically: charges that repeat in at least two of the last four months.</p>` : '<div class="empty">Regular bills show up here once they repeat in two months.</div>'}</section>
    <section class="panel"><div class="panel-head"><h2>Credit and loans</h2><span class="right"><a class="small" href="#ledger">Edit</a></span></div>
      ${cards.length ? `<div class="kv"><span><b>All cards</b>: ${money(cbal)} of ${lim ? money(lim) : 'no limit set'}</span>${lim ? `<span class="status ${utilState(util)[0]}">${utilState(util)[1]} ${pct(util)} used · ${utilState(util)[2]}</span>` : ''}</div>
      ${cards.map(d => { const u = d.limit ? d.balance / d.limit : 0, us = utilState(u); return `<div class="credit"><div class="ln"><b>${esc(d.name)}</b><span class="small muted">${d.apr}% APR</span>${d.limit ? `<span class="status ${us[0]}">${us[1]} ${pct(u)} used</span>` : '<span class="small muted">Add a limit in the Ledger</span>'}</div>
        ${d.limit ? `<div class="track" data-tip="<b>${esc(esc(d.name))}</b><br>${money(d.balance)} of ${money(d.limit)} limit"><i style="width:${Math.min(100, u * 100)}%;background:${u < .3 ? 'var(--good-fill)' : u < .5 ? 'var(--warn)' : 'var(--crit-fill)'}"></i><span class="pace" style="left:30%" title="30% line"></span></div>` : ''}</div>`; }).join('')}
      <p class="note">Keeping each card under 30% of its limit (the line) helps your credit score.</p>` : '<p class="muted">No credit cards. Add one in the Ledger and set its type to Credit card.</p>'}
      ${loans.length ? `<div class="scroll"><table><thead><tr><th>Loan</th><th class="num">Balance</th><th class="num">Rate</th><th class="num">Paid off at minimums</th></tr></thead><tbody>
      ${loans.map(d => { const r = simulate([d], 0, 'avalanche'); return `<tr><td>${esc(d.name)}</td><td class="num">${money(d.balance)}</td><td class="num">${d.apr}%</td><td class="num">${d.balance <= 0 ? 'Paid off' : r.capped ? 'Never' : yrs(r.months)}</td></tr>`; }).join('')}</tbody></table></div>` : ''}</section>
    </div>
  </div>`;
  drawRealmCharts();
}
function drawRealmCharts() {
  const el = $('#sankey'); if (!el) return;
  el.innerHTML = sankeySVG(avgAgg(), recurringBills(), Math.max(320, el.clientWidth));
}

/* ---------- quests view ---------- */
function trophySVG(locked) { if (!locked) return `<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".5" stop-color="#f2b632"/><stop offset="1" stop-color="#b8830c"/></linearGradient></defs>
  <path d="M12 9H7a5 5 0 0 0 6 7M28 9h5a5 5 0 0 1-6 7" stroke="#d99a14" stroke-width="2.2" fill="none"/><path d="M11 5h18v9a9 9 0 0 1-18 0Z" fill="url(#tg)"/><path d="M15 7v7a5 5 0 0 0 2 4" stroke="#fff" stroke-width="1.6" opacity=".7" fill="none" stroke-linecap="round"/>
  <path d="M20 9l1.4 2.8 3 .4-2.2 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.2-2.1 3-.4Z" fill="#fff6d6"/><rect x="18" y="22" width="4" height="6" fill="#c98f12"/><rect x="12" y="28" width="16" height="6" rx="2" fill="var(--royal)"/></svg>`;
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 6h16v8a8 8 0 0 1-16 0Z" fill="${locked ? 'var(--base)' : 'var(--gold-fill)'}"/><path d="M12 9H7a5 5 0 0 0 6 7M28 9h5a5 5 0 0 1-6 7" stroke="${locked ? 'var(--base)' : 'var(--gold-fill)'}" stroke-width="2" fill="none"/><rect x="18" y="21" width="4" height="7" fill="${locked ? 'var(--base)' : 'var(--gold)'}"/><rect x="13" y="28" width="14" height="5" rx="1.5" fill="${locked ? 'var(--base)' : 'var(--gold)'}"/></svg>`; }
function renderQuests() {
  const qs = questList();
  const active = qs.filter(q => !S.claimed[q.id]).sort((a, b) => (questReady(b) - questReady(a)) || (b.value / b.target - a.value / a.target));
  const all = questDefsForTrophies();
  $('#view').innerHTML = `<div class="wrap" style="gap:16px">
    <section class="panel"><div class="panel-head"><h2>Active quests</h2><span class="muted small">Finish a quest, then claim its XP. Monthly quests reset on the 1st.</span></div>
    <div class="quests">${active.map(q => {
      const p = Math.max(0, Math.min(1, q.value / q.target)), ready = questReady(q);
      return `<div class="quest ${ready ? 'ready' : ''}"><div class="qtop"><span class="tag">${esc(q.kind)}</span><span class="xp">+${q.xp} XP</span></div>
        <div class="qhead"><span class="medal" aria-hidden="true">${questIcon(q.id)}</span><h3>${esc(q.name)}</h3></div><p class="small muted">${esc(q.desc)}</p>
        <div class="qbar" role="progressbar" aria-label="${esc(q.name)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p * 100)}"><i style="width:${p * 100}%"></i></div>
        <div class="qtop small"><span>${q.fmt(q.value, q.target)}</span><span class="muted">${q.hint && !ready ? esc(q.hint) : ''}</span></div>
        ${ready ? `<button class="btn gold" data-claim="${q.id}">Claim ${q.xp} XP</button>` : ''}</div>`;
    }).join('') || '<div class="empty">Every quest is done. New monthly quests arrive on the 1st.</div>'}</div></section>
    ${subsPanel()}
    <section class="panel"><div class="panel-head"><h2>Trophy hall</h2><span class="muted small">${Object.keys(S.claimed).length} earned</span></div>
    <div class="trophies">${all.map(t => `<div class="trophy ${t.got ? '' : 'locked'}">${trophySVG(!t.got)}<b>${esc(t.name)}</b><span class="muted small">${t.got ? 'Earned ' + new Date(t.got + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : esc(t.how)}</span></div>`).join('')}</div></section>
  </div>`;
}
function questIcon(id) {
  const k = id.split(/[-_0-9]/)[0];
  return ({ streams: ICON.coin, util: ICON.shield, walls: ICON.wall, slay: ICON.sword, extra: ICON.sword, subs: ICON.scissors, nospend: ICON.plate, save: ICON.seed, upkeep: ICON.chart, streak: ICON.flame, logger: ICON.chart, invest: ICON.seed })[k] || ICON.coin;
}
function questDefsForTrophies() {
  const base = [
    ['logger_first', 'Opened the Ledger', 'Start your kingdom'], ['walls1', 'Castle Walls I', '1 month emergency fund'], ['walls2', 'Castle Walls II', '3 months emergency fund'],
    ['walls3', 'Castle Walls III', '6 months emergency fund'], ['slay1', 'First Blood', 'Pay off a debt'], ['extra500', 'Sharpened Blade', '$500 extra to debt'],
    ['subs', 'Royal Audit', 'Review subscriptions'], ['streak4', 'Faithful Steward', '4-week streak'], ['streak12', 'Season of Discipline', '12-week streak'],
    ['logger', 'Royal Scribe', 'Log 25 transactions'], ['invest1', 'Plant the Orchard', 'First investment'], ['streams2', 'Two Banners', 'Two income streams'], ['util30', 'Tame the Plastic', 'Cards under 30%']
  ].map(([id, name, how]) => ({ name, how, got: S.claimed[id] }));
  const monthly = Object.keys(S.claimed).filter(k => /-\d{4}-\d{2}$/.test(k)).map(k => {
    const m = k.slice(-7), kind = k.slice(0, -8);
    const nm = { nospend: 'Quiet Purse', save20: 'Pay Your Future Self', upkeep: 'Steady Upkeep' }[kind] || kind;
    return { name: `${nm} · ${monthName(m)}`, how: '', got: S.claimed[k] };
  });
  return [...base.filter(b => b.got), ...monthly, ...base.filter(b => !b.got)];
}
function subsPanel() {
  const subs = detectSubs(); if (!subs.length) return '';
  const total = subs.filter(s => s.status !== 'cancelled').reduce((x, s) => x + s.monthly, 0);
  const saved = subs.filter(s => s.status === 'cancelled').reduce((x, s) => x + s.monthly, 0);
  return `<section class="panel"><div class="panel-head"><h2>Royal Audit: subscriptions</h2><span class="muted small">Charges that repeat every month. Keep the ones you use; cut the rest.</span></div>
    <div class="scroll"><table><thead><tr><th>Charge</th><th class="num">Monthly</th><th class="num">Yearly</th><th>Decision</th></tr></thead><tbody>
    ${subs.map(s => `<tr><td>${esc(s.name)}</td><td class="num">${money(s.monthly, 2)}</td><td class="num">${money(s.monthly * 12)}</td>
      <td><div class="row" style="display:flex;gap:6px;flex-wrap:wrap">${s.status === 'unreviewed'
        ? `<button class="btn sm" data-sub="${esc(s.name)}" data-v="keep">Keep</button><button class="btn sm danger" data-sub="${esc(s.name)}" data-v="cancelled">Cancel it</button>`
        : `<span class="status ${s.status === 'cancelled' ? 'up' : ''}">${s.status === 'cancelled' ? ICON.ok + ' Cancelled' : 'Kept'}</span> <button class="linkbtn small" data-sub="${esc(s.name)}" data-v="">Undo</button>`}</div></td></tr>`).join('')}
    </tbody></table></div>
    <p class="small">Still paying <b>${money(total, 2)}</b> a month (${money(total * 12)} a year).${saved ? ` You freed up <b class="up">${money(saved * 12)}</b> a year by cutting.` : ''} Marking a charge cancelled here doesn’t cancel it with the company, so do that too.</p></section>`;
}

/* ---------- advisor ---------- */
function simulate(debts, extra, mode) {
  const ds = debts.filter(d => d.balance > 0).map(d => ({ name: d.name, apr: d.apr, min: d.min, bal: d.balance, done: false }));
  let month = 0, interest = 0; const order = [];
  while (ds.some(d => !d.done) && month < 600) {
    month++;
    let pool = extra;
    ds.forEach(d => { if (d.done) { pool += d.min; return; } const i = d.bal * d.apr / 1200; d.bal += i; interest += i; const p = Math.min(d.min, d.bal); d.bal -= p; pool += d.min - p; });
    const live = ds.filter(d => !d.done && d.bal > 0.005).sort(mode === 'avalanche' ? (a, b) => b.apr - a.apr || a.bal - b.bal : (a, b) => a.bal - b.bal);
    for (const d of live) { if (pool <= 0) break; const p = Math.min(pool, d.bal); d.bal -= p; pool -= p; }
    ds.forEach(d => { if (!d.done && d.bal <= 0.005) { d.done = true; order.push({ name: d.name, month }); } });
  }
  return { months: month, interest, order, capped: ds.some(d => !d.done) };
}
const yrs = m => m >= 12 ? `${Math.floor(m / 12)} yr${m >= 24 ? 's' : ''}${m % 12 ? ` ${m % 12} mo` : ''}` : `${m} mo`;
function fv(p, c, years, rate = 0.07) { const i = rate / 12, n = years * 12; return p * Math.pow(1 + i, n) + c * (Math.pow(1 + i, n) - 1) / i; }
let advExtra = null, advInvest = null;
function buildMoves() {
  const cm = curMonth(), months = monthsWithData();
  const full = months.filter(m => m < cm).slice(-3);
  const aggs = (full.length ? full : [cm]).map(monthAgg);
  const avg = k => aggs.reduce((s, a) => s + (typeof k === 'function' ? k(a) : a[k]), 0) / aggs.length;
  const avgInc = avg('income'), avgSave = avg('kept');
  const moves = [];
  const hot = S.debts.filter(d => d.balance > 0).sort((a, b) => b.apr - a.apr)[0];
  if (hot && hot.apr >= 10) moves.push({ ic: ICON.sword, title: `Aim every spare dollar at the ${hot.name} dragon`, body: `At ${hot.apr}% it costs you about ${money(hot.balance * hot.apr / 100)} a year in interest. No savings account or typical investment reliably beats that, so paying it down is a guaranteed ${hot.apr}% return.`, impact: hot.balance * hot.apr / 100, unit: 'interest a year' });
  const cardsU = S.debts.filter(d => d.kind === 'card' && d.limit > 0 && d.balance > d.limit * .3);
  if (cardsU.length) { const need = cardsU.reduce((x, d) => x + d.balance - d.limit * .3, 0);
    moves.push({ ic: ICON.shield, title: 'Bring credit cards under 30% of their limits', body: `${cardsU.map(d => d.name).join(' and ')} ${cardsU.length > 1 ? 'are' : 'is'} above 30% used. Paying ${money(need)} toward ${cardsU.length > 1 ? 'them' : 'it'} gets every card under the line, which usually helps your credit score and cuts interest.`, impact: need, unit: 'to pay down', neutral: true }); }
  const wm = wallMonths(), ess = essentials();
  if (ess > 0 && wm < 3) {
    const gap = Math.max(0, ess * (wm < 1 ? 1 : 3) - acctTotal('emergency'));
    const perMo = Math.max(50, avg(a => a.save) * 0.6 || 100);
    moves.push({ ic: ICON.wall, title: wm < 1 ? 'Raise your castle walls to one month' : 'Build the walls to three months', body: `Your emergency fund covers ${wm.toFixed(1)} months of essentials (${money(ess)} a month including minimum payments). ${money(gap)} more gets you to ${wm < 1 ? 'one month' : 'three months'}. Without this cushion, a surprise bill usually lands on the credit card.`, impact: gap, unit: 'to reach the goal', neutral: true });
  }
  // biggest discretionary leak
  const disc = DISCRETIONARY.map(c => ({ c, v: avg(a => a.cats[c]) })).sort((a, b) => b.v - a.v)[0];
  if (disc && disc.v > 50) {
    const b = S.budgets[disc.c]; const over = b && disc.v > b;
    moves.push({ ic: ICON.plate, title: `Trim ${CATS[disc.c].name.toLowerCase()} by a quarter`, body: `You average ${money(disc.v)} a month here${over ? `, ${money(disc.v - b)} over your ${money(b)} budget` : ''}. Cutting 25% (cooking twice more a week, one fewer order) frees about ${money(disc.v * .25)} a month for your dragons or walls.`, impact: disc.v * .25 * 12, unit: 'a year' });
  }
  const subs = detectSubs().filter(s => s.status === 'unreviewed');
  if (subs.length) { const t = subs.reduce((s, x) => s + x.monthly, 0); moves.push({ ic: ICON.scissors, title: `Audit ${subs.length} subscriptions`, body: `${subs.map(s => s.name).join(', ')} cost ${money(t, 2)} a month together. Cancelling even the ones you rarely use is the fastest money in this list. Do it on the Quests tab.`, impact: t * 12, unit: 'a year if all cut', link: '#quests' }); }
  if (avgInc > 0 && avgSave / avgInc < 0.2) {
    const gap = avgInc * 0.2 - avgSave;
    moves.push({ ic: ICON.seed, title: 'Pay your future self first', body: `You keep about ${pct(avgSave / avgInc)} of income for savings and extra debt payments; 20% is a strong target. Set an automatic transfer of ${money(gap)} more on payday, before you can spend it.`, impact: gap * 12, unit: 'more kept a year' });
  }
  if ((!hot || hot.apr < 8) && wm >= 3) moves.push({ ic: ICON.chart, title: 'Grow the orchard', body: 'Your walls are solid and no high-interest dragons remain. This is the moment to raise investment deposits; see the growth forecast below.', impact: 0, unit: '', neutral: true });
  return moves.sort((a, b) => (b.neutral ? 0 : b.impact) - (a.neutral ? 0 : a.impact));
}
function renderAdvisor() {
  const moves = buildMoves();
  const live = S.debts.filter(d => d.balance > 0);
  if (advExtra === null) advExtra = 150;
  const cm = curMonth();
  const avgInvest = (() => { const ms = monthsWithData().filter(m => m < cm).slice(-3); if (!ms.length) return 100; return Math.round(ms.reduce((s, m) => s + S.txns.filter(t => monthOf(t.date) === m && t.cat === 'save' && /broker|invest/i.test(t.desc)).reduce((x, t) => x - t.amount, 0), 0) / ms.length) || 100; })();
  if (advInvest === null) advInvest = avgInvest;
  $('#view').innerHTML = `<div class="wrap" style="gap:16px">
    <section class="panel"><div class="panel-head"><h2>Your battle plan</h2><span class="muted small">The moves that matter most for your numbers, biggest payoff first.</span></div>
      <div class="moves">${moves.map(m => `<div class="move"><div class="ic">${m.ic}</div><div class="mv-body"><h3>${esc(m.title)}</h3>${(() => { const i = m.body.indexOf('. '); const first = i > 0 ? m.body.slice(0, i + 1) : m.body, rest = i > 0 ? m.body.slice(i + 2) : '';
        return `<p class="small">${esc(first)}</p>${rest ? `<details><summary>Why?</summary><p class="small">${esc(rest)}</p></details>` : ''}`; })()}</div>
        <div class="impact" ${m.neutral ? 'style="color:var(--ink)"' : ''}>${m.impact ? money(m.impact) : ''}<small>${esc(m.unit)}</small></div></div>`).join('') || '<div class="empty">Add some transactions and accounts, and your advisor will have a plan for you.</div>'}</div></section>
    <section class="panel"><div class="panel-head"><h2>Dragon battle simulator</h2><span class="muted small">How fast you go debt-free if you add extra each month on top of minimums.</span></div>
      ${live.length ? `<div class="slider"><label for="extra">Extra per month</label><input id="extra" type="range" min="0" max="1500" step="25" value="${advExtra}"><output id="extraOut">${money(advExtra)}</output></div><div id="simOut"></div>`
        : '<div class="empty">No live debts. Add one in the Ledger to plan its defeat.</div>'}</section>
    <section class="panel"><div class="panel-head"><h2>Orchard growth forecast</h2><span class="muted small">What steady investing could become.</span></div>
      <div class="slider"><label for="inv">Invest per month</label><input id="inv" type="range" min="0" max="2000" step="25" value="${advInvest}"><output id="invOut">${money(advInvest)}</output></div>
      <div id="growOut"></div>
      <p class="note">Assumes 7% a year, roughly the long-run stock market average after inflation. Real returns swing year to year and aren’t guaranteed.</p></section>
  </div>`;
  const ex = $('#extra'); if (ex) { ex.oninput = () => { advExtra = Number(ex.value); $('#extraOut').textContent = money(advExtra); drawSim(); }; drawSim(); }
  const iv = $('#inv'); iv.oninput = () => { advInvest = Number(iv.value); $('#invOut').textContent = money(advInvest); drawGrow(); }; drawGrow();
}
function drawSim() {
  const base = simulate(S.debts, 0, 'avalanche'), av = simulate(S.debts, advExtra, 'avalanche'), sn = simulate(S.debts, advExtra, 'snowball');
  const best = av.interest <= sn.interest ? 'av' : 'sn';
  const card = (key, name, r, desc) => `<div class="${best === key ? 'best' : ''}"><span class="label">${name}</span><span class="big">${r.capped ? 'Never' : yrs(r.months)}</span>
    <span class="small">${money(r.interest)} total interest</span><span class="small muted">${desc}</span>
    ${r.order.length ? `<span class="small">Slays: ${r.order.map(o => `${esc(o.name)} (${yrs(o.month)})`).join(' → ')}</span>` : ''}</div>`;
  const diff = Math.abs(av.interest - sn.interest);
  $('#simOut').innerHTML = `<div class="compare">
    ${card('base', 'Minimums only', base, 'What happens if nothing changes.')}
    ${card('av', 'Avalanche', av, 'Extra goes to the highest interest rate first.')}
    ${card('sn', 'Snowball', sn, 'Extra goes to the smallest balance first.')}</div>
    <p class="small">${base.capped ? 'At minimums only, at least one debt never gets paid off: its minimum doesn’t cover its interest. ' : `Adding ${money(advExtra)} a month saves you <b class="up">${money(base.interest - Math.min(av.interest, sn.interest))}</b> in interest and ${yrs(Math.max(0, base.months - Math.min(av.months, sn.months)))} of payments. `}
    ${diff < 100 ? 'Avalanche and snowball are nearly tied for you, so pick snowball if quick wins keep you motivated.' : `Avalanche saves ${money(diff)} more than snowball. Snowball gets your first kill sooner if motivation matters more.`}</p>`;
}
function drawGrow() {
  const p = acctTotal('invest');
  const rows = [5, 10, 20, 30].map(y => ({ y, total: fv(p, advInvest, y), put: p + advInvest * 12 * y }));
  const max = rows[rows.length - 1].total || 1;
  $('#growOut').innerHTML = `<div style="display:flex;flex-direction:column;gap:10px">${rows.map(r => `<div class="bud" style="grid-template-columns:70px minmax(0,1fr) 150px">
    <span>${r.y} years</span><div class="bar" data-tip="<b>In ${r.y} years</b><br>You put in ${money(r.put)}<br>Growth adds ${money(r.total - r.put)}"><i style="width:${r.put / max * 100}%;background:var(--s1)"></i><i style="left:${r.put / max * 100}%;width:${(r.total - r.put) / max * 100}%;background:var(--s3);border-radius:0 4px 4px 0"></i></div>
    <b style="justify-self:end">${money(r.total)}</b></div>`).join('')}</div>
    <div class="legend"><span><i style="background:var(--s1)"></i>What you put in (including today’s ${money(p)})</span><span><i style="background:var(--s3)"></i>Growth</span></div>`;
}

/* ---------- ledger ---------- */
const AUTO = [
  [/rent|mortgage|electric|water|internet|phone|utility|gas bill|insurance home/i, 'home'], [/grocer|market|mart|aldi|kroger|safeway|whole foods|trader|costco|basket/i, 'groceries'],
  [/restaurant|cafe|coffee|starbucks|pizz|burger|taco|sushi|doordash|uber eats|grubhub|bar\b|pho\b|diner|bistro|grill|kitchen|bakery|mcdonald|chipotle|wendy|subway\b|kfc|domino/i, 'dining'],
  [/gas station|shell|chevron|exxon|bp\b|uber|lyft|parking|transit|car insurance|toll/i, 'transport'],
  [/netflix|spotify|hulu|disney|prime|stream|gym|membership|cloud|icloud|youtube|subscription|patreon/i, 'subs'],
  [/amazon|target|walmart|store|shop|online order|best buy|ikea/i, 'shopping'], [/movie|concert|ticket|steam|game|bowling|bar /i, 'fun'],
  [/pharmacy|doctor|dental|clinic|cvs|walgreens|haircut/i, 'health'], [/loan|credit card payment|card payment|student/i, 'debt'],
  [/transfer to sav|savings|brokerage|invest|401k|ira\b|vanguard|fidelity/i, 'save'], [/payroll|paycheck|salary|direct dep|wages/i, 'job'], [/etsy|shopify|stripe|square|invoice|client|sales|customer/i, 'business'],
  [/freelance|upwork|fiverr|gig|doordash pay|uber pay|tutoring/i, 'side'], [/dividend|interest paid|rent received|rental income|tenant/i, 'passive']
];
function guessCat(desc, amount) {
  for (const [re, c] of AUTO) if (re.test(desc)) { if (INCOME.includes(c) !== amount > 0) continue; return c; }
  return amount > 0 ? 'otherinc' : 'health';
}
function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim()));
}
function normDate(s) {
  s = s.trim(); let m;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
  if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/))) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return `${y}-${pad(m[1])}-${pad(m[2])}`; }
  const d = new Date(s); return isNaN(d) ? null : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function importCSV(text) {
  if (text.length > 2e6) return { ok: 0, bad: 0, tooBig: true };
  const rows = parseCSV(text).slice(0, 5001); if (!rows.length) return { ok: 0, bad: 0 };
  const head = rows[0].map(h => h.trim().toLowerCase());
  const hasHead = head.some(h => /date|desc|amount|debit|credit|memo|name|payee/.test(h));
  const idx = (re, dflt) => { const i = head.findIndex(h => re.test(h)); return hasHead && i >= 0 ? i : dflt; };
  const iD = idx(/date/, 0), iS = idx(/desc|memo|name|payee|merchant/, 1), iA = idx(/^amount|amount/, 2), iDeb = hasHead ? head.findIndex(h => /debit|withdraw/.test(h)) : -1, iCred = hasHead ? head.findIndex(h => /credit|deposit/.test(h)) : -1;
  let ok = 0, bad = 0;
  for (const r of rows.slice(hasHead ? 1 : 0)) {
    const date = normDate(r[iD] || ''); const desc = (r[iS] || '').trim() || 'Imported';
    let amt;
    if (iDeb >= 0 || iCred >= 0) { const deb = parseFloat((r[iDeb] || '').replace(/[$,\s]/g, '')) || 0, cr = parseFloat((r[iCred] || '').replace(/[$,\s]/g, '')) || 0; amt = cr - Math.abs(deb); }
    else { const raw = (r[iA] || '').replace(/[$,\s]/g, '').replace(/^\((.*)\)$/, '-$1'); amt = parseFloat(raw); }
    if (!date || !isFinite(amt) || amt === 0) { bad++; continue; }
    addTxn({ date, desc, amount: amt, cat: guessCat(desc, amt) }, true); ok++;
  }
  return { ok, bad };
}
let ledgerMonth = null;
function renderLedger() {
  const months = monthsWithData();
  if (!ledgerMonth || !months.includes(ledgerMonth)) ledgerMonth = curMonth();
  const list = S.txns.filter(t => monthOf(t.date) === ledgerMonth).sort((a, b) => b.date.localeCompare(a.date));
  const catOpts = sel => Object.keys(CATS).map(c => `<option value="${c}" ${c === sel ? 'selected' : ''}>${CATS[c].name}</option>`).join('');
  $('#view').innerHTML = `<div class="grid">
    <section class="panel"><div class="panel-head"><h2>Log a transaction</h2><span class="muted small">+2 XP each</span></div>
      <form id="txform" class="form">
        <label class="field"><span>Date</span><input id="tx-date" type="date" value="${todayStr()}" required></label>
        <label class="field"><span>Description</span><input id="tx-desc" type="text" maxlength="80" placeholder="e.g. FreshMart" required></label>
        <label class="field"><span>Amount</span><input id="tx-amt" type="number" step="any" min="0.01" placeholder="0.00" required></label>
        <label class="field"><span>Type</span><select id="tx-type"><option value="out">Money out</option><option value="in">Money in</option></select></label>
        <label class="field"><span>Category</span><select id="tx-cat"><option value="auto">Guess for me</option>${catOpts('')}</select></label>
        <button class="btn primary">Add</button>
      </form></section>
    <section class="panel"><div class="panel-head"><h2>Import from your bank</h2><span class="muted small">CSV with date, description, amount</span></div>
      <label class="field"><span>Choose a CSV file</span><input id="csvfile" type="file" accept=".csv,text/csv"></label>
      <label class="field"><span>Or paste CSV text</span><textarea id="csvtext" placeholder="Date,Description,Amount&#10;2026-11-02,FreshMart,-84.20&#10;2026-11-03,Paycheck,2100"></textarea></label>
      <div class="row" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn primary" id="csvgo">Import</button><span class="small muted" id="csvmsg">Categories are guessed from the description; fix any below.</span></div></section>
    <section class="panel span2"><div class="panel-head"><h2>Transactions</h2><span class="right"><label class="small muted" for="lm">Month</label><select id="lm">${months.map(m => `<option value="${m}" ${m === ledgerMonth ? 'selected' : ''}>${monthName(m, true)}</option>`).join('')}</select></span></div>
      ${list.length ? `<div class="scroll"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>
      ${list.map(t => `<tr><td>${t.date.slice(5)}</td><td>${esc(t.desc)}</td><td><select data-cat="${t.id}" aria-label="Category for ${esc(t.desc)}">${catOpts(t.cat)}</select></td><td class="num ${t.amount > 0 ? 'up' : ''}">${money(t.amount, 2)}</td><td><button class="linkbtn small" data-del="${t.id}" aria-label="Delete ${esc(t.desc)}">Delete</button></td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty">No transactions this month. Log one above or import a CSV.</div>'}</section>
    <section class="panel"><div class="panel-head"><h2>Monthly budgets</h2><span class="muted small">Your upkeep limits</span></div>
      <form id="budform" class="form" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${SPEND.map(c => `<label class="field"><span>${CATS[c].name}</span><input id="bud-${c}" type="number" min="0" step="any" value="${S.budgets[c] || ''}" placeholder="0"></label>`).join('')}
      <button class="btn primary">Save budgets</button></form></section>
    <section class="panel"><div class="panel-head"><h2>Accounts and debts</h2><span class="muted small">Update balances whenever you like</span></div>
      <div class="scroll"><table><thead><tr><th>Savings & investments</th><th>Type</th><th class="num">Balance</th><th></th></tr></thead><tbody>
      ${S.accounts.map(a => `<tr><td><input type="text" maxlength="80" id="an-${a.id}" value="${esc(a.name)}" aria-label="Account name"></td><td><select id="ak-${a.id}" aria-label="Account type"><option value="emergency" ${a.kind === 'emergency' ? 'selected' : ''}>Emergency fund</option><option value="invest" ${a.kind === 'invest' ? 'selected' : ''}>Investment</option></select></td><td class="num"><input type="number" id="ab-${a.id}" value="${a.balance}" step="any" style="width:110px" aria-label="Balance"></td><td><button class="linkbtn small" data-delacct="${a.id}">Remove</button></td></tr>`).join('')}
      </tbody></table></div><button class="btn sm" id="addacct" style="align-self:flex-start">Add account</button>
      <div class="scroll"><table><thead><tr><th>Debt</th><th>Type</th><th class="num">Balance</th><th class="num">APR %</th><th class="num">Min / mo</th><th class="num">Card limit</th><th></th></tr></thead><tbody>
      ${S.debts.map(d => `<tr><td><input type="text" maxlength="80" id="dn-${d.id}" value="${esc(d.name)}" aria-label="Debt name"></td><td><select id="dk-${d.id}" aria-label="Debt type">${Object.entries(DEBT_KINDS).map(([k, n]) => `<option value="${k}" ${d.kind === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td><td class="num"><input type="number" id="db-${d.id}" value="${d.balance}" step="any" style="width:100px" aria-label="Balance"></td><td class="num"><input type="number" id="da-${d.id}" value="${d.apr}" step="any" style="width:70px" aria-label="APR"></td><td class="num"><input type="number" id="dm-${d.id}" value="${d.min}" step="any" style="width:80px" aria-label="Minimum payment"></td><td class="num"><input type="number" id="dl-${d.id}" value="${d.limit || ''}" placeholder="—" step="any" style="width:90px" aria-label="Credit limit"></td><td><button class="linkbtn small" data-deldebt="${d.id}">Remove</button></td></tr>`).join('') || '<tr><td colspan="7" class="muted">No debts. Lucky you.</td></tr>'}
      </tbody></table></div>
      <div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="adddebt">Add debt</button><button class="btn primary sm" id="saveaccts">Save accounts and debts</button></div></section>
    ${bankPanel()}
    ${installPanel()}
    ${securityPanel()}
    <section class="panel span2"><div class="panel-head"><h2>Backup and reset</h2><span class="muted small">Your kingdom lives only in this browser</span></div>
      <div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="backup">Copy backup code</button><button class="btn" id="restore">Restore from backup</button><button class="btn" id="loadsample">Load example kingdom</button><button class="btn danger" id="wipe">Erase and start fresh</button></div></section>
  </div>`;
  $('#lm').onchange = e => { ledgerMonth = e.target.value; renderLedger(); };
}
function saveAccounts() {
  const val = id => { const el = document.getElementById(id); return el ? el.value : null; };
  S.accounts.forEach(a => { if (val('an-' + a.id) === null) return; a.name = cleanText(val('an-' + a.id), a.name); a.kind = val('ak-' + a.id) === 'invest' ? 'invest' : 'emergency'; a.balance = round2(clampNum(val('ab-' + a.id), -MAX_AMT, MAX_AMT)); });
  S.debts.forEach(d => {
    if (val('dn-' + d.id) === null) return;
    d.name = cleanText(val('dn-' + d.id), d.name); const nb = round2(clampNum(val('db-' + d.id), 0, MAX_AMT));
    d.balance = nb; d.start = Math.max(d.start || 0, nb); d.apr = clampNum(val('da-' + d.id), 0, 100); d.min = clampNum(val('dm-' + d.id), 0, MAX_AMT);
    d.kind = Object.hasOwn(DEBT_KINDS, val('dk-' + d.id)) ? val('dk-' + d.id) : 'loan'; d.limit = round2(clampNum(val('dl-' + d.id), 0, MAX_AMT));
  });
  aggCache.clear();
}

/* ---------- bank connection (Plaid, through this site's /api/bank) ---------- */
const PLAID_SDK = 'https://cdn.plaid.com/link/v2/stable/link-initialize.js';
let bankBusy = false;
async function bankApi(path, body) {
  const r = await fetch('api/bank/' + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-coinhold': '1' }, body: JSON.stringify(body || {}) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'The bank service didn’t answer. Try again soon.');
  return data;
}
function loadPlaid() {
  if (window.Plaid) return Promise.resolve(window.Plaid);
  return new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = PLAID_SDK; sc.onload = () => window.Plaid ? res(window.Plaid) : rej(new Error('Plaid didn’t load.')); sc.onerror = () => rej(new Error('Couldn’t reach Plaid. Check your connection.')); document.head.appendChild(sc); });
}
// Plaid's categories -> Coinhold's. Plaid amounts are positive for money out.
function mapPlaidCat(t) {
  const out = t.amount > 0, d = t.detail || '', c = t.cat || '';
  if (!out) {
    if (c === 'TRANSFER_IN' || c === 'LOAN_PAYMENTS') return null; // moving your own money, not income
    if (/WAGES|SALARY/.test(d)) return 'job';
    if (/DIVIDENDS|INTEREST_EARNED|RETIREMENT/.test(d)) return 'passive';
    const g = guessCat(t.name, 1); return INCOME.includes(g) ? g : 'otherinc';
  }
  if (guessCat(t.name, -1) === 'subs') return 'subs';
  if (c === 'TRANSFER_OUT') return /SAVINGS|INVESTMENT/.test(d) || /sav|invest|brokerage|vanguard|fidelity|schwab|robinhood/i.test(t.name) ? 'save' : null;
  const MAP = { LOAN_PAYMENTS: 'debt', RENT_AND_UTILITIES: 'home', HOME_IMPROVEMENT: 'home', ENTERTAINMENT: 'fun', TRAVEL: 'fun', GENERAL_MERCHANDISE: 'shopping',
    TRANSPORTATION: 'transport', MEDICAL: 'health', PERSONAL_CARE: 'health', BANK_FEES: 'health', GOVERNMENT_AND_NON_PROFIT: 'health' };
  if (c === 'FOOD_AND_DRINK') return /GROCER/.test(d) ? 'groceries' : 'dining';
  if (c === 'GENERAL_SERVICES') return /INSURANCE/.test(d) ? 'transport' : guessCat(t.name, -1);
  return MAP[c] || guessCat(t.name, -1);
}
function applyAccounts(link, accounts) {
  for (const a of accounts) {
    let local = link.map[a.id];
    const bal = round2(clampNum(a.current, -MAX_AMT, MAX_AMT));
    if (a.type === 'credit' || a.type === 'loan') {
      let d = S.debts.find(x => x.id === local);
      if (!d) { d = { id: uid(), name: cleanText(`${a.name}${a.mask ? ' ··' + a.mask : ''}`, 'Debt'), kind: a.type === 'credit' ? 'card' : 'loan', limit: 0, balance: 0, start: 0, apr: a.type === 'credit' ? 22 : 7, min: 25 }; S.debts.push(d); link.map[a.id] = d.id; }
      d.balance = Math.max(0, bal); d.start = Math.max(d.start || 0, d.balance);
      if (a.limit) d.limit = round2(clampNum(a.limit, 0, MAX_AMT));
      if (d.kind === 'card') d.min = Math.max(25, Math.round(d.balance * .02));
    } else if (a.type === 'investment' || (a.type === 'depository' && /savings|money market|cd/.test(a.subtype || ''))) {
      let ac = S.accounts.find(x => x.id === local);
      if (!ac) { ac = { id: uid(), name: cleanText(`${a.name}${a.mask ? ' ··' + a.mask : ''}`, 'Account'), kind: a.type === 'investment' ? 'invest' : 'emergency', balance: 0 }; S.accounts.push(ac); link.map[a.id] = ac.id; }
      ac.balance = bal;
    }
  }
}
async function syncLink(link, quiet) {
  const r = await bankApi('sync', { item: link.item, cursor: link.cursor || undefined });
  let added = 0;
  const byPid = new Map(S.txns.filter(t => t.pid).map(t => [t.pid, t]));
  for (const t of [...r.added, ...r.modified]) {
    if (t.pending || !DATE_RE.test(t.date)) continue;
    const cat = mapPlaidCat(t); const old = byPid.get(t.id);
    if (!cat) { if (old) S.txns = S.txns.filter(x => x !== old); continue; }
    if (old) { old.amount = round2(-t.amount); old.desc = cleanText(t.name, 'Transaction'); old.date = t.date; continue; }
    if (S.txns.length >= MAX_TXNS) break;
    const nt = { id: uid(), pid: t.id.slice(0, 80), date: t.date, desc: cleanText(t.name, 'Transaction'), amount: round2(clampNum(-t.amount, -MAX_AMT, MAX_AMT)), cat };
    S.txns.push(nt); byPid.set(t.id, nt); added++;
  }
  if (r.removed.length) { const gone = new Set(r.removed); S.txns = S.txns.filter(t => !t.pid || !gone.has(t.pid)); }
  applyAccounts(link, r.accounts || []);
  link.cursor = r.cursor; link.last = Date.now();
  aggCache.clear();
  return added;
}
async function syncAll(quiet) {
  if (bankBusy || !S || !S.links.length) return;
  bankBusy = true; if (current() === 'ledger') render();
  let total = 0, errors = [];
  for (const link of S.links) { try { total += await syncLink(link, quiet); link.error = ''; } catch (e) { link.error = e.message; errors.push(`${link.inst}: ${e.message}`); } }
  bankBusy = false; commit();
  if (errors.length) toast(esc(errors[0]));
  else if (total || !quiet) toast(total ? `<b>${total}</b> new transactions synced from your bank.` : 'Your kingdom is up to date with your bank.');
}
async function connectBank(btn) {
  if (S.sample) return confirmBox('Start your own kingdom first?', 'Connecting a bank replaces the example numbers with your real ones.', 'Start fresh and connect', () => { S = emptyState(); S.claimed.logger_first = todayStr(); save(); render(); connectBank(); });
  try {
    bankBusy = true; render();
    const [{ link_token }, Plaid] = await Promise.all([bankApi('link-token', { device: S.device }), loadPlaid()]);
    bankBusy = false; render();
    const handler = Plaid.create({ token: link_token,
      onSuccess: async (public_token, meta) => {
        try {
          bankBusy = true; render();
          const { item } = await bankApi('exchange', { public_token });
          const link = { id: uid(), item, inst: cleanText(meta && meta.institution && meta.institution.name, 'Your bank'), cursor: '', last: 0, map: {}, error: '' };
          S.links.push(link); bankBusy = false;
          const first = S.links.length === 1;
          await syncAll(true);
          gainXP(first ? 100 : 40, `for connecting ${link.inst}`, null); commit();
        } catch (e) { bankBusy = false; render(); toast(esc(e.message)); }
      },
      onExit: () => { bankBusy = false; render(); } });
    handler.open();
  } catch (e) { bankBusy = false; render(); toast(esc(e.message)); }
}
function bankPanel() {
  const links = S.links || [];
  const when = ts => !ts ? 'not yet' : (Date.now() - ts < 60000 ? 'just now' : new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }));
  return `<section class="panel span2 bankp" id="bank-panel"><div class="panel-head"><h2>Bank sync</h2><span class="muted small">Connect your bank and Coinhold fills in itself: transactions, balances, cards and loans.</span></div>
    ${links.length ? `<div class="links">${links.map(l => `<div class="link-row"><span class="li">${ICON.bank}</span><div class="lt"><b>${esc(l.inst)}</b><span class="small ${l.error ? 'down' : 'muted'}">${l.error ? esc(l.error) : 'Last synced ' + when(l.last)}</span></div>
      <button class="btn sm danger" data-unlink="${l.id}">Disconnect</button></div>`).join('')}</div>` : ''}
    <div class="bank-actions">
      <button class="btn ${links.length ? '' : 'primary big'}" id="bankconnect" ${bankBusy ? 'disabled' : ''}>${ICON.bank}<span>${links.length ? 'Add another bank' : 'Connect your bank'}</span></button>
      ${links.length ? `<button class="btn primary" id="banksync" ${bankBusy ? 'disabled' : ''}>${ICON.sync}<span>${bankBusy ? 'Syncing…' : 'Sync now'}</span></button>` : ''}
    </div>
    <p class="note">Secured by Plaid, used by Venmo and thousands of apps. Coinhold never sees your bank password. Your bank link is encrypted twice: once on our server and once on your phone, and only works with both.</p></section>`;
}
function disconnectBank(id) {
  const link = S.links.find(l => l.id === id); if (!link) return;
  confirmBox(`Disconnect ${link.inst}?`, 'Coinhold stops syncing it. Transactions already imported stay in your ledger.', 'Disconnect', async () => {
    try { await bankApi('remove', { item: link.item }); } catch {}
    S.links = S.links.filter(l => l.id !== id); commit(); toast(`${esc(link.inst)} disconnected.`);
  });
}

/* ---------- install ---------- */
let installPrompt = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installPanel() {
  if (isStandalone()) return `<section class="panel span2 install"><div class="panel-head"><h2>Installed</h2><span class="muted small">Coinhold is running as an app on this device and works offline.</span></div></section>`;
  return `<section class="panel span2 install"><div class="panel-head"><h2>Install Coinhold on your phone</h2><span class="muted small">It opens like any app, works offline, and your data stays on the device.</span></div>
    ${installPrompt ? '<button class="btn gold big" id="installbtn" style="align-self:flex-start">Install the app</button>' : ''}
    <div class="os"><div><b>iPhone or iPad (Safari)</b><ol><li>Tap the Share button.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>.</li></ol></div>
    <div><b>Android (Chrome)</b><ol><li>Tap the menu (three dots).</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Tap <b>Install</b>.</li></ol></div></div></section>`;
}

/* ---------- lock screen ---------- */
function renderLock() {
  $('#rank').innerHTML = ''; $('#banner').innerHTML = ''; $('#world').innerHTML = ''; $('#world').hidden = true; $('#rank').hidden = true; document.body.dataset.view = 'lock';
  document.querySelector('nav.tabs').hidden = true;
  $('#view').innerHTML = `<section class="panel lock"><svg class="crest" viewBox="0 0 40 40" aria-hidden="true" style="width:64px;height:64px"><path d="M20 2 L36 8 V20 C36 30 28 36 20 38 C12 36 4 30 4 20 V8 Z" fill="var(--royal)"/><rect x="13" y="18" width="14" height="11" rx="2" fill="var(--gold-fill)"/><path d="M15.5 18v-3a4.5 4.5 0 0 1 9 0v3" stroke="var(--gold-fill)" stroke-width="2.4" fill="none"/></svg>
    <h2>Your kingdom is locked</h2><p class="muted">Enter your PIN to open the gates.</p>
    <form id="unlockform" class="lockform"><label for="pin-in" class="label">PIN</label><input id="pin-in" type="password" inputmode="numeric" autocomplete="current-password" maxlength="12" required>
    <button class="btn primary big">Unlock</button></form><p class="small" id="unlockmsg" role="alert"></p>
    <p class="small muted">Forgot it? Your data is encrypted, so it can’t be recovered without the PIN. <button class="linkbtn" id="forgot">Erase and start over</button></p></section>`;
  setTimeout(() => { const i = $('#pin-in'); if (i) i.focus(); }, 0);
}
function securityPanel() {
  if (!hasCrypto) return `<section class="panel span2"><div class="panel-head"><h2>PIN lock</h2></div><p class="muted">This browser can’t encrypt data, so the PIN lock is unavailable here.</p></section>`;
  return `<section class="panel span2"><div class="panel-head"><h2>PIN lock</h2><span class="muted small">${cryptoKey ? 'On: your data is encrypted on this device' : 'Off: anyone using this browser can open Coinhold'}</span></div>
    ${cryptoKey ? `<div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="locknow">Lock now</button><button class="btn" id="pinoff">Turn off PIN</button></div><p class="small muted">Coinhold locks itself after 5 minutes without use.</p>`
      : `<form id="pinform" class="form"><label class="field"><span>New PIN (6 to 12 digits)</span><input id="pin-new" type="password" inputmode="numeric" autocomplete="new-password" pattern="[0-9]{6,12}" maxlength="12" required></label>
      <label class="field"><span>Type it again</span><input id="pin-new2" type="password" inputmode="numeric" autocomplete="new-password" pattern="[0-9]{6,12}" maxlength="12" required></label><button class="btn primary">Turn on PIN lock</button></form>
      <p class="small muted" id="pinmsg">Your numbers get encrypted with AES-256 using a key made from your PIN. Without the PIN, nobody (including us) can read them.</p>`}</section>`;
}

/* ---------- router ---------- */
const VIEWS = { kingdom: renderKingdom, realm: renderRealm, 'money-map': renderMap, quests: renderQuests, advisor: renderAdvisor, ledger: renderLedger };
function current() { const h = location.hash.slice(1); return VIEWS[h] ? h : 'kingdom'; }
function render() {
  document.querySelectorAll('[data-icon]:empty').forEach(el => { el.innerHTML = ICON[el.dataset.icon] || ''; });
  if (!S) return renderLock();
  document.querySelector('nav.tabs').hidden = false;
  $('#world').hidden = false; $('#rank').hidden = false;
  document.body.dataset.view = current();
  aggCache.clear();
  renderHeader();
  renderWorld();
  const v = current();
  document.querySelectorAll('nav.tabs a').forEach(a => { if (a.getAttribute('href') === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const rc = readyCount(); $('#questtab').innerHTML = 'Quests' + (rc ? `<b class="count" aria-label="${rc} ready">${rc}</b>` : '');
  VIEWS[v]();
}
addEventListener('hashchange', () => { render(); scrollTo({ top: 0 }); });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (current() === 'money-map') drawMapCharts(); else if (current() === 'realm') drawRealmCharts(); }, 150); });

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button, [data-goto]'); if (!t) return;
  if (t.hasAttribute('data-close')) { closeModal(); return; }
  if (!S && t.id !== 'forgot' && t.id !== 'okbtn') return;
  if (t.id === 'checkin') return checkIn(t);
  if (t.id === 'locknow') return lockNow();
  if (t.id === 'bankconnect') return connectBank(t);
  if (t.id === 'banksync') return syncAll(false);
  if (t.dataset.unlink) return disconnectBank(t.dataset.unlink);
  if ((t.id === 'installbtn' || t.id === 'installbtn2') && installPrompt) { const ev = installPrompt; installPrompt = null; ev.prompt(); ev.userChoice.finally(() => render()); return; }
  if (t.id === 'pinoff') return confirmBox('Turn off the PIN lock?', 'Your data will be stored unencrypted in this browser.', 'Turn off', () => removePin().then(() => { render(); toast('PIN lock is off.'); }));
  if (t.id === 'forgot') return confirmBox('Erase everything?', 'Without the PIN the data can\u2019t be opened. This deletes it and starts a new, empty kingdom.', 'Erase', () => { try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.fails'); } catch {} lockedBlob = null; S = emptyState(); save(); location.hash = '#kingdom'; render(); });
  if (t.id === 'fresh' || t.id === 'wipe') return confirmBox('Start your own kingdom?', 'This erases everything in Coinhold on this browser, including the example data, and gives you an empty kingdom.', 'Erase and start', () => { S = emptyState(); S.claimed.logger_first = todayStr(); save(); location.hash = '#kingdom'; render(); toast('Your kingdom is founded. Head to the Ledger to add your money.'); });
  if (t.id === 'loadsample') return confirmBox('Load the example kingdom?', 'This replaces your current data with sample numbers.', 'Load example', () => { S = sampleState(); save(); render(); });
  if (t.dataset.scrollto) { if (current() !== 'kingdom') location.hash = '#kingdom'; setTimeout(() => { const el = document.getElementById(t.dataset.scrollto); if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, 30); return; }
  if (t.dataset.goto) { location.hash = '#kingdom'; const el = document.getElementById(t.dataset.goto); if (el) { el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); el.animate && el.animate([{ boxShadow: '0 0 0 3px var(--gold-fill)' }, { boxShadow: '0 0 0 0 transparent' }], { duration: 1400 }); } return; }
  if (t.dataset.min) { const d = S.debts.find(x => x.id === t.dataset.min); if (d) attack(d.id, Math.min(d.min, d.balance + d.balance * d.apr / 1200), 'min', t); return; }
  if (t.dataset.attack) { const f = document.querySelector(`[data-attackform="${t.dataset.attack}"]`); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').focus(); return; }
  if (t.dataset.dep) { const f = document.querySelector(`[data-depform="${t.dataset.dep}"]`); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').focus(); return; }
  if (t.dataset.claim) return claim(t.dataset.claim, t);
  if (t.dataset.sub !== undefined) {
    const v = t.dataset.v, name = t.dataset.sub, was = S.subs[name];
    if (v) S.subs[name] = v; else delete S.subs[name];
    if (v === 'cancelled' && was !== 'cancelled') { const s = detectSubs().find(x => x.name === name); gainXP(40, `for cutting ${name}${s ? ` (${money(s.monthly * 12)} a year)` : ''}`, t); }
    else if (v === 'keep') gainXP(5, 'for reviewing ' + name, t);
    commit(); return;
  }
  if (t.dataset.del) { S.txns = S.txns.filter(x => x.id !== t.dataset.del); commit(); return; }
  if (t.dataset.delacct) { saveAccounts(); S.accounts = S.accounts.filter(x => x.id !== t.dataset.delacct); commit(); return; }
  if (t.dataset.deldebt) { saveAccounts(); S.debts = S.debts.filter(x => x.id !== t.dataset.deldebt); commit(); return; }
  if (t.id === 'addacct') { saveAccounts(); S.accounts.push({ id: uid(), name: 'New account', kind: 'emergency', balance: 0 }); commit(); return; }
  if (t.id === 'adddebt') { saveAccounts(); S.debts.push({ id: uid(), name: 'New debt', kind: 'card', limit: 0, balance: 1000, start: 1000, apr: 20, min: 35 }); commit(); toast('Debt added. Set its real balance, rate and minimum, then save.'); return; }
  if (t.id === 'saveaccts') { saveAccounts(); commit(); toast('Accounts and debts saved.'); return; }
  if (t.id === 'csvgo') {
    const txt = $('#csvtext').value.trim(); if (!txt) { $('#csvmsg').textContent = 'Choose a file or paste CSV text first.'; return; }
    const r = importCSV(txt);
    if (r.ok) { gainXP(Math.min(100, r.ok * 2), `for importing ${r.ok} transactions`, t); commit(); toast(`Imported ${r.ok} transactions${r.bad ? `, skipped ${r.bad} rows we couldn’t read` : ''}.`); }
    else if (r.tooBig) $('#csvmsg').textContent = 'That CSV is over 2 MB. Export a shorter date range.';
    else $('#csvmsg').textContent = `No rows imported. Check that the CSV has a date, description and amount column.`;
    return;
  }
  if (t.id === 'backup') {
    const code = JSON.stringify(S);
    const done = () => toast('Backup code copied. Paste it somewhere safe, like a note.');
    try { navigator.clipboard.writeText(code).then(done, () => showBackup(code)); } catch { showBackup(code); }
    return;
  }
  if (t.id === 'restore') {
    modal(`<h2>Restore from backup</h2><label class="field"><span>Paste your backup code</span><textarea id="restoretext"></textarea></label><p class="small muted" id="restoremsg"></p><div class="btns"><button class="btn" data-close>Cancel</button><button class="btn primary" id="restorego">Restore</button></div>`);
    return;
  }
  if (t.id === 'restorego') {
    try { const o = JSON.parse($('#restoretext').value); if (!o || !Array.isArray(o.txns)) throw 0; S = sanitizeState(o); save(); closeModal(); render(); toast('Kingdom restored.'); }
    catch { $('#restoremsg').textContent = 'That code isn’t a Coinhold backup. Copy the whole thing and try again.'; }
  }
});
function showBackup(code) { modal(`<h2>Your backup code</h2><p class="small">Copy all of this text and keep it somewhere safe.</p><textarea id="backuptext" readonly>${esc(code)}</textarea><div class="btns"><button class="btn primary" data-close>Done</button></div>`); const ta = $('#backuptext'); ta.focus(); ta.select(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal').innerHTML) closeModal(); });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'unlockform') {
    const btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Checking\u2026';
    const err = await tryUnlock($('#pin-in').value);
    if (err) { btn.disabled = false; btn.textContent = 'Unlock'; $('#unlockmsg').textContent = err; $('#pin-in').value = ''; $('#pin-in').focus(); return; }
    bumpIdle(); render(); toast('Welcome back to your kingdom.');
    if (S.links.some(l => Date.now() - (l.last || 0) > 4 * 3600e3)) setTimeout(() => syncAll(true), 600);
    return;
  }
  if (f.id === 'pinform') {
    const a = $('#pin-new').value, b = $('#pin-new2').value;
    if (!/^[0-9]{6,12}$/.test(a)) { $('#pinmsg').textContent = 'Use 6 to 12 digits.'; return; }
    if (a !== b) { $('#pinmsg').textContent = 'The two PINs don\u2019t match.'; return; }
    f.querySelector('button').disabled = true; await setPin(a); bumpIdle(); render(); toast('PIN lock is on. Your data is encrypted.'); return;
  }
  if (f.id === 'txform') {
    const amt = clampNum(Math.abs(Number($('#tx-amt').value)), 0, MAX_AMT); const desc = $('#tx-desc').value.trim(); if (!amt || !desc) return;
    const sign = $('#tx-type').value === 'in' ? 1 : -1; let cat = $('#tx-cat').value; if (cat === 'auto') cat = guessCat(desc, sign * amt);
    if (sign > 0 && !INCOME.includes(cat)) cat = guessCat(desc, 1);
    if (sign < 0 && INCOME.includes(cat)) cat = guessCat(desc, -1);
    const date = $('#tx-date').value || todayStr();
    addTxn({ date, desc, amount: sign * amt, cat }, true); ledgerMonth = monthOf(date);
    gainXP(2, 'for logging ' + desc, f.querySelector('button')); commit(); toast(`Logged ${money(sign * amt, 2)} as ${CATS[cat].name}.`);
    setTimeout(() => { const d = $('#tx-desc'); if (d) d.focus(); }, 0);
    return;
  }
  if (f.id === 'budform') { SPEND.forEach(c => S.budgets[c] = clampNum($('#bud-' + c).value, 0, MAX_AMT)); commit(); toast('Budgets saved. Your upkeep bars now track them.'); return; }
  if (f.dataset.attackform) { const v = clampNum(f.querySelector('input').value, 0, MAX_AMT); if (v > 0) attack(f.dataset.attackform, v, 'extra', f.querySelector('button')); return; }
  if (f.dataset.depform) { const v = clampNum(f.querySelector('input').value, 0, MAX_AMT); if (v > 0) deposit(f.dataset.depform, v, f.querySelector('button')); return; }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.cat) { const x = S.txns.find(y => y.id === t.dataset.cat); if (x && Object.hasOwn(CATS, t.value)) { x.cat = t.value; commit(); } return; }
  if (t.id === 'csvfile' && t.files[0]) { if (t.files[0].size > 2e6) { $('#csvmsg').textContent = 'That file is over 2 MB. Export a shorter date range.'; t.value = ''; return; } const rd = new FileReader(); rd.onload = () => { $('#csvtext').value = rd.result; $('#csvmsg').textContent = `${t.files[0].name} loaded. Press Import.`; }; rd.readAsText(t.files[0]); }
});
document.addEventListener('click', e => { if (e.target.classList && e.target.classList.contains('modal-back')) closeModal(); });

if (S) { recordHistory(); save(); }
render();
if (S && S.links && S.links.some(l => Date.now() - (l.last || 0) > 4 * 3600e3) && navigator.onLine !== false) setTimeout(() => syncAll(true), 800);

/* ---------- installable app ---------- */
// Offline support. Only on a real origin (not file:// or inside a sandboxed preview).
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.isSecureContext) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  let hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) toast('Coinhold was updated. Reopen it to get the newest version.'); hadController = true; });
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; if (S) render(); });
addEventListener('appinstalled', () => { installPrompt = null; toast('Coinhold is on your home screen.'); if (S) render(); });
})();
