export async function onRequest(context) {
  const url = new URL(context.request.url);
  let decodedPath = url.pathname;
  try {
    decodedPath = decodeURIComponent(url.pathname);
  } catch {
    // Keep the original path if it contains malformed percent-encoding.
  }

  const legacyPaths = {
    '/home': '/',
    '/home/': '/',
    '/products': '/laptops',
    '/products/': '/laptops',
    '/services': '/contact',
    '/services/': '/contact',
    '/ℹ-about-us': '/about',
    '/ℹ-about-us/': '/about',
    '/%E2%84%B9-about-us': '/about',
    '/%E2%84%B9-about-us/': '/about'
  };
  const destination = legacyPaths[decodedPath] || legacyPaths[url.pathname];
  if (destination) url.pathname = destination;

  if (url.hostname.toLowerCase() === 'elmitech.net') {
    url.hostname = 'www.elmitech.net';
    return Response.redirect(url.toString(), 301);
  }
  if (destination) return Response.redirect(url.toString(), 301);
  return context.next();
}
