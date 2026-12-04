export async function onRequest(context) {
  const url = new URL(context.request.url);
  const legacyPaths = {
    '/home': '/',
    '/home/': '/',
    '/products': '/laptops',
    '/products/': '/laptops',
    '/services': '/contact',
    '/services/': '/contact',
    '/%E2%84%B9-about-us': '/about',
    '/%E2%84%B9-about-us/': '/about'
  };
  const destination = legacyPaths[url.pathname];
  if (destination) url.pathname = destination;

  if (url.hostname.toLowerCase() === 'elmitech.net') {
    url.hostname = 'www.elmitech.net';
    return Response.redirect(url.toString(), 301);
  }
  if (destination) return Response.redirect(url.toString(), 301);
  return context.next();
}
