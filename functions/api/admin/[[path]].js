import { json, requireAdmin, getAvail, DEFAULT_AVAIL, clean, isDate, isTime } from '../_lib.js';

const STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'];
const PLANS = ['starter', 'seo', 'dashboard', 'automation', 'report', 'seo-monthly', 'bot-care'];
const csvCell = v => '"' + String(v ?? '').replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"';

export async function onRequest({ request, env, params }) {
  const auth = await requireAdmin(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status);
  const path = (params.path || []).join('/');
  const m = request.method;
  const body = async () => { try { return await request.json(); } catch { return {}; } };

  if (path === 'me' && m === 'GET') return json({ email: auth.email });

  if (path === 'bookings' && m === 'GET') {
    const r = await env.DB.prepare('SELECT * FROM bookings ORDER BY slot_date DESC, slot_time DESC LIMIT 1000').all();
    return json({ bookings: r.results });
  }
  if (path === 'bookings/export.csv' && m === 'GET') {
    const r = await env.DB.prepare('SELECT * FROM bookings ORDER BY slot_date, slot_time').all();
    const cols = ['ref', 'name', 'email', 'whatsapp', 'business', 'topic', 'notes', 'slot_date', 'slot_time', 'status', 'admin_notes', 'created_at'];
    const csv = [cols.join(',')].concat(r.results.map(x => cols.map(c => csvCell(x[c])).join(','))).join('\n');
    return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="pixelytics-bookings.csv"' } });
  }
  let mm;
  if ((mm = path.match(/^bookings\/(\d+)$/)) && m === 'PATCH') {
    const id = +mm[1], b = await body();
    const cur = await env.DB.prepare('SELECT * FROM bookings WHERE id=?').bind(id).first();
    if (!cur) return json({ error: 'Not found' }, 404);
    const status = b.status ?? cur.status;
    const date = b.slot_date ?? cur.slot_date, time = b.slot_time ?? cur.slot_time;
    if (!STATUSES.includes(status) || !isDate(date) || !isTime(time)) return json({ error: 'Invalid value' }, 400);
    try {
      await env.DB.prepare('UPDATE bookings SET status=?, slot_date=?, slot_time=?, admin_notes=? WHERE id=?')
        .bind(status, date, time, b.admin_notes !== undefined ? clean(b.admin_notes, 1000) : cur.admin_notes, id).run();
    } catch { return json({ error: 'That slot is already booked.' }, 409); }
    return json({ ok: true });
  }
  if (path === 'availability' && m === 'GET') {
    const days = await env.DB.prepare('SELECT date, reason FROM days_off ORDER BY date').all();
    return json({ availability: await getAvail(env), daysOff: days.results });
  }
  if (path === 'availability' && m === 'PUT') {
    const b = await body(), a = b.availability || {};
    const av = {
      days: (Array.isArray(a.days) ? a.days : DEFAULT_AVAIL.days).map(Number).filter(n => n >= 0 && n <= 6),
      start: isTime(a.start) ? a.start : DEFAULT_AVAIL.start, end: isTime(a.end) ? a.end : DEFAULT_AVAIL.end,
      slotMinutes: [15, 20, 30, 45, 60].includes(+a.slotMinutes) ? +a.slotMinutes : 30,
      advanceDays: Math.min(90, Math.max(1, +a.advanceDays || 30)), minNoticeHours: Math.min(168, Math.max(0, +a.minNoticeHours || 0)),
      timezone: 'Asia/Karachi',
    };
    await env.DB.prepare("INSERT INTO settings(key,value) VALUES('availability',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(av)).run();
    return json({ ok: true, availability: av });
  }
  if (path === 'days-off' && m === 'POST') {
    const b = await body();
    if (!isDate(b.date)) return json({ error: 'Invalid date' }, 400);
    await env.DB.prepare('INSERT OR REPLACE INTO days_off(date,reason) VALUES(?,?)').bind(b.date, clean(b.reason, 80)).run();
    return json({ ok: true });
  }
  if ((mm = path.match(/^days-off\/(\d{4}-\d{2}-\d{2})$/)) && m === 'DELETE') {
    await env.DB.prepare('DELETE FROM days_off WHERE date=?').bind(mm[1]).run();
    return json({ ok: true });
  }
  if (path === 'prices' && m === 'GET') {
    const r = await env.DB.prepare('SELECT plan, usd, pkr FROM prices').all();
    return json({ prices: r.results, plans: PLANS });
  }
  if (path === 'prices' && m === 'PUT') {
    const b = await body();
    const stmts = [];
    for (const p of b.prices || []) {
      if (!PLANS.includes(p.plan)) continue;
      const usd = Number(p.usd), pkr = Number(p.pkr);
      if (!(usd >= 0 && pkr >= 0)) continue;
      stmts.push(env.DB.prepare('INSERT INTO prices(plan,usd,pkr) VALUES(?,?,?) ON CONFLICT(plan) DO UPDATE SET usd=excluded.usd, pkr=excluded.pkr').bind(p.plan, usd, pkr));
    }
    if (stmts.length) await env.DB.batch(stmts);
    return json({ ok: true });
  }
  return json({ error: 'Not found' }, 404);
}
