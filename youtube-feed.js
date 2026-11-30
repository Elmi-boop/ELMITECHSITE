(() => {
  const root = document.getElementById('elmitech-youtube-feed');
  if (!root) return;
  const channelUrl = 'https://www.youtube.com/@elmitech';
  const escapeText = value => String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const showFallback = () => {
    root.innerHTML = '<div class="youtube-feed-empty">Latest videos could not load right now. <a href="https://www.youtube.com/@elmitech/videos" target="_blank" rel="noreferrer" style="color:#e2c45b">Browse ElmiTech on YouTube ↗</a></div>';
  };
  fetch('/api/youtube-latest', {headers:{Accept:'application/atom+xml'}})
    .then(response => { if (!response.ok) throw new Error('YouTube feed unavailable'); return response.text(); })
    .then(xmlText => {
      const xml = new DOMParser().parseFromString(xmlText, 'application/xml');
      if (xml.querySelector('parsererror')) throw new Error('Invalid YouTube feed');
      const entries = [...xml.querySelectorAll('entry')].slice(0,3);
      if (!entries.length) throw new Error('No uploads found');
      const cards = entries.map(entry => {
        const videoId = entry.getElementsByTagNameNS('*','videoId')[0]?.textContent || '';
        const title = entry.querySelector('title')?.textContent || 'ElmiTech video';
        const published = entry.querySelector('published')?.textContent || '';
        if (!videoId) return '';
        const date = published ? new Date(published).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}) : '';
        const link = 'https://www.youtube.com/watch?v=' + encodeURIComponent(videoId);
        const thumb = 'https://i.ytimg.com/vi/' + encodeURIComponent(videoId) + '/hqdefault.jpg';
        return '<a class="youtube-feed-card" href="' + link + '" target="_blank" rel="noreferrer" aria-label="Watch ' + escapeText(title) + ' on YouTube"><span class="youtube-feed-thumb"><img src="' + thumb + '" alt="" loading="lazy"><span class="youtube-feed-play" aria-hidden="true">▶</span></span><span class="youtube-feed-card-copy"><span class="youtube-feed-card-title">' + escapeText(title) + '</span><span class="youtube-feed-date">' + escapeText(date) + '</span></span></a>';
      }).filter(Boolean).join('');
      if (!cards) throw new Error('No valid video entries');
      root.innerHTML = '<div class="youtube-feed-grid">' + cards + '</div><div class="youtube-feed-footer"><span>Latest uploads from the official ElmiTech channel</span><a href="' + channelUrl + '/videos" target="_blank" rel="noreferrer">View all videos ↗</a><a href="' + channelUrl + '?sub_confirmation=1" target="_blank" rel="noreferrer">Subscribe ↗</a></div>';
    })
    .catch(showFallback);
})();