import { json, openSlots, clean, isDate, isTime } from './_lib.js';

export const onRequestPost = async ({ request, env, waitUntil }) => {
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  if (b.website) return json({ ok: true, ref: 'PX-OK' }); // honeypot
  const name = clean(b.name, 80), email = clean(b.email, 120), whatsapp = clean(b.whatsapp, 30);
  const business = clean(b.business, 120), topic = clean(b.topic, 80), notes = clean(b.notes, 1000), tz = clean(b.tz, 60);
  const date = clean(b.date, 10), time = clean(b.time, 5);
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !/^[+\d][\d\s()-]{6,}$/.test(whatsapp)) return json({ error: 'Please enter your name, a valid email and WhatsApp number.' }, 400);
  if (!isDate(date) || !isTime(time)) return json({ error: 'Please pick a time slot.' }, 400);

  const { slots } = await openSlots(env);
  if (!(slots[date] || []).includes(time)) return json({ error: 'Sorry, that slot was just taken. Please pick another.' }, 409);

  const ref = 'PX-' + Array.from(crypto.getRandomValues(new Uint8Array(4)), x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  try {
    await env.DB.prepare('INSERT INTO bookings (ref,name,email,whatsapp,business,topic,notes,slot_date,slot_time,tz) VALUES (?,?,?,?,?,?,?,?,?,?)')
      .bind(ref, name, email, whatsapp, business, topic, notes, date, time, tz).run();
  } catch (e) {
    return json({ error: 'Sorry, that slot was just taken. Please pick another.' }, 409);
  }
  // Optional email notification (only if RESEND_API_KEY + NOTIFY_TO + NOTIFY_FROM are configured)
  if (env.RESEND_API_KEY && env.NOTIFY_TO && env.NOTIFY_FROM) {
    const p = fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ from: env.NOTIFY_FROM, to: [env.NOTIFY_TO], subject: `New booking ${ref}: ${name} on ${date} ${time} PKT`,
        text: `Ref: ${ref}\nName: ${name}\nWhatsApp: ${whatsapp}\nEmail: ${email}\nBusiness: ${business}\nTopic: ${topic}\nWhen: ${date} ${time} (Pakistan time)\nNotes: ${notes}` }),
    }).catch(() => {});
    if (waitUntil) waitUntil(p);
  }
  return json({ ok: true, ref, date, time });
};
