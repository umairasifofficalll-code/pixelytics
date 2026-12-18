import { json } from './_lib.js';
export const onRequestGet = async ({ env }) => {
  const r = await env.DB.prepare('SELECT plan, usd, pkr FROM prices').all();
  return json({ prices: r.results });
};
