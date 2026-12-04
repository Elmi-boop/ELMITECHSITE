export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname.toLowerCase() === 'elmitech.net') {
    url.hostname = 'www.elmitech.net';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
