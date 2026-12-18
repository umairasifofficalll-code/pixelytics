import { requireAdmin } from './api/_lib.js';

// Admin page and its assets are only served to a verified Cloudflare Access session.
const ADMIN = /^\/(admin(\.html|\.js|\.css)?|admin\/.*)$/;

export async function onRequest(ctx) {
  const { pathname } = new URL(ctx.request.url);
  if (ADMIN.test(pathname)) {
    const auth = await requireAdmin(ctx.request, ctx.env);
    if (!auth.ok) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } });
  }
  return ctx.next();
}
