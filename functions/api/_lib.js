// Shared helpers for the booking API (Cloudflare Pages Functions + D1)
export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export const DEFAULT_AVAIL = { days: [1,2,3,4,5,6], start: '10:00', end: '18:00', slotMinutes: 30, advanceDays: 30, minNoticeHours: 6, timezone: 'Asia/Karachi' };
const PKT_OFFSET_H = 5; // Asia/Karachi is UTC+5 with no DST

export async function getAvail(env) {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key='availability'").first();
  try { return { ...DEFAULT_AVAIL, ...(r ? JSON.parse(r.value) : {}) }; } catch { return DEFAULT_AVAIL; }
}

const pad = n => String(n).padStart(2, '0');
export const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z'));
export const isTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3);
const fromMin = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const slotUtcMs = (d, t) => Date.parse(`${d}T${t}:00Z`) - PKT_OFFSET_H * 3600000;
const pktNowDate = () => new Date(Date.now() + PKT_OFFSET_H * 3600000).toISOString().slice(0, 10);
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);

export function allSlotsForDay(av) {
  const out = [];
  for (let m = toMin(av.start); m + av.slotMinutes <= toMin(av.end); m += av.slotMinutes) out.push(fromMin(m));
  return out;
}

// Returns { 'YYYY-MM-DD': ['10:00', ...] } of bookable slots
export async function openSlots(env) {
  const av = await getAvail(env);
  const today = pktNowDate();
  const last = addDays(today, av.advanceDays);
  const [off, taken] = await Promise.all([
    env.DB.prepare('SELECT date FROM days_off WHERE date BETWEEN ? AND ?').bind(today, last).all(),
    env.DB.prepare("SELECT slot_date, slot_time FROM bookings WHERE slot_date BETWEEN ? AND ? AND status IN ('pending','confirmed')").bind(today, last).all(),
  ]);
  const offSet = new Set(off.results.map(r => r.date));
  const takenSet = new Set(taken.results.map(r => r.slot_date + ' ' + r.slot_time));
  const base = allSlotsForDay(av);
  const earliest = Date.now() + av.minNoticeHours * 3600000;
  const res = {};
  for (let i = 0; i <= av.advanceDays; i++) {
    const d = addDays(today, i);
    const dow = new Date(d + 'T00:00:00Z').getUTCDay();
    if (!av.days.includes(dow) || offSet.has(d)) continue;
    const free = base.filter(t => !takenSet.has(d + ' ' + t) && slotUtcMs(d, t) >= earliest);
    if (free.length) res[d] = free;
  }
  return { slots: res, slotMinutes: av.slotMinutes, timezone: av.timezone };
}

export const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

// ---- Cloudflare Access JWT verification (fail closed) ----
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0));
let jwksCache = { at: 0, keys: null };

export async function requireAdmin(request, env) {
  const team = env.ACCESS_TEAM_DOMAIN, aud = env.ACCESS_AUD;
  if (!team || !aud) return { ok: false, status: 503, error: 'Admin is not configured yet (Cloudflare Access).' };
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return { ok: false, status: 401, error: 'Not signed in.' };
  try {
    const [h, p, s] = token.split('.');
    const header = JSON.parse(new TextDecoder().decode(b64u(h)));
    const payload = JSON.parse(new TextDecoder().decode(b64u(p)));
    if (header.alg !== 'RS256') throw new Error('alg');
    if (Date.now() - jwksCache.at > 3600000 || !jwksCache.keys) {
      const r = await fetch(`https://${team}/cdn-cgi/access/certs`);
      jwksCache = { at: Date.now(), keys: (await r.json()).keys };
    }
    const jwk = jwksCache.keys.find(k => k.kid === header.kid);
    if (!jwk) throw new Error('kid');
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(s), new TextEncoder().encode(h + '.' + p));
    const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!ok || !auds.includes(aud) || payload.iss !== `https://${team}` || payload.exp * 1000 < Date.now()) throw new Error('invalid');
    return { ok: true, email: payload.email };
  } catch (e) {
    return { ok: false, status: 403, error: 'Forbidden.' };
  }
}
