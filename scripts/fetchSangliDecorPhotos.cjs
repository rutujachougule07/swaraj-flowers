const fs = require('fs');
const path = require('path');

const groups = [
  { folder: 'weddings-decor', queries: ['indian wedding stage floral decoration', 'wedding floral arch ceremony'] },
  { folder: 'engagements-decor', queries: ['wedding stage floral backdrop', 'floral arch engagement ceremony'] },
  { folder: 'birthdays-decor', queries: ['birthday party balloon decoration', 'balloon arch party decoration'] },
  { folder: 'anniversaries-decor', queries: ['romantic candle rose petals dinner', 'candlelight floral table centerpiece'] },
  { folder: 'festivals-decor', queries: ['marigold flower garland india', 'indian festival flower decoration'] },
  { folder: 'cars-decor', queries: ['wedding car flower decoration', 'decorated wedding car flowers'] },
  { folder: 'banquet-halls-decor', queries: ['banquet hall wedding reception', 'wedding reception hall tables flowers'] },
  { folder: 'mandaps-decor', queries: ['indian wedding mandap', 'mandap flower decoration'] }
];

async function fetch5ForGroup(group) {
  const outDir = path.join('public/images/decor', group.folder);
  fs.mkdirSync(outDir, { recursive: true });
  const saved = [];
  const seenTitles = new Set();

  for (const q of group.queries) {
    if (saved.length >= 5) break;
    const url =
      'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=' +
      encodeURIComponent(q + ' filetype:bitmap') +
      '&gsrlimit=15&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=800&format=json';
    const res = await fetch(url, { headers: { 'User-Agent': 'SwarajFlowerBot/1.0' } });
    if (!res.ok) continue;
    const json = await res.json();
    const pages = Object.values(json.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));

    for (const p of pages) {
      if (saved.length >= 5) break;
      if (seenTitles.has(p.title)) continue;
      if (/painting|diagram|logo|map|stamp|coin|book|190|189|illustration|portrait|poster/i.test(p.title)) continue;
      const info = p.imageinfo?.[0];
      if (!info || !/image\/(jpeg|jpg|png)/.test(info.mime || '')) continue;
      const imgUrl = info.thumburl || info.url;
      if (!imgUrl) continue;
      try {
        const r = await fetch(imgUrl, { headers: { 'User-Agent': 'SwarajFlowerBot/1.0' } });
        if (!r.ok) continue;
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length < 25000) continue;
        seenTitles.add(p.title);
        const idx = saved.length + 1;
        const dest = path.join(outDir, `${group.folder}-${idx}.jpg`);
        fs.writeFileSync(dest, buf);
        saved.push(`/images/decor/${group.folder}/${group.folder}-${idx}.jpg`);
        console.log('OK:', dest, '<-', p.title);
      } catch {
        continue;
      }
    }
  }
  console.log(`Group ${group.folder}: ${saved.length}/5 saved`);
  return saved;
}

(async () => {
  for (const g of groups) {
    await fetch5ForGroup(g);
  }
  console.log('Finished fetching all Sangli decor photos!');
})();
