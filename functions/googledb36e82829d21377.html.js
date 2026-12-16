export function onRequest() {
  return new Response("google-site-verification: googledb36e82829d21377.html", {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600"
    }
  });
}
