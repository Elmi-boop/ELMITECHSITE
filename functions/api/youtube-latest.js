export async function onRequest(context) {
  const cache = caches.default;
  const cacheKey = new Request(new URL(context.request.url).origin + '/api/youtube-latest');
  const cached = await cache.match(cacheKey);
  if (cached) return cached;
  try {
    const channelResponse = await fetch('https://www.youtube.com/@elmitech', {
      headers: {'User-Agent':'Mozilla/5.0 (compatible; ElmiTechSite/1.0)','Accept-Language':'en-US,en;q=0.9'}
    });
    if (!channelResponse.ok) throw new Error('Unable to read YouTube channel');
    const page = await channelResponse.text();
    const idMatch = page.match(/"(?:channelId|externalId|browseId)"\s*:\s*"(UC[A-Za-z0-9_-]{22})"/) || page.match(/itemprop="channelId"\s+content="(UC[A-Za-z0-9_-]{22})"/);
    if (!idMatch) throw new Error('YouTube channel ID not found');
    const feedResponse = await fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + idMatch[1], {
      headers: {'User-Agent':'Mozilla/5.0 (compatible; ElmiTechSite/1.0)','Accept':'application/atom+xml'}
    });
    if (!feedResponse.ok) throw new Error('Unable to read YouTube uploads');
    const xml = await feedResponse.text();
    const response = new Response(xml, {headers:{
      'Content-Type':'application/atom+xml; charset=utf-8',
      'X-Content-Type-Options':'nosniff',
      'X-Frame-Options':'DENY',
      'Referrer-Policy':'strict-origin-when-cross-origin',
      'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
      'Strict-Transport-Security':'max-age=31536000',
      'Cache-Control':'public, max-age=900, s-maxage=900',
      'Access-Control-Allow-Origin': context.request.headers.get('Origin') || '*'
    }});
    context.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch (error) {
    return new Response('Latest YouTube videos are temporarily unavailable.', {
      status:502, headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Strict-Transport-Security':'max-age=31536000'}
    });
  }
}