const fs = require('fs');
const path = require('path');

const targets = [
  { dest: 'public/images/flowers/mixed-flowers/sunflower-wildflower-mix-1.jpg', query: 'sunflower Helianthus vase flowers -painting -van_gogh -museum' },
  { dest: 'public/images/flowers/flower-baskets/crimson-rose-basket-1.jpg', query: 'basket roses flowers -painting -still_life -1896 -illustration' },
  { dest: 'public/images/flowers/flower-baskets/pink-blossom-basket-1.jpg', query: 'wicker basket pink flowers -painting -still_life -illustration -museum' },
  { dest: 'public/images/flowers/wedding-flowers/white-orchid-bridal-1.jpg', query: 'wedding bouquet white flowers -newspaper -1933 -portrait' },
  { dest: 'public/images/flowers/wedding-flowers/classic-white-rose-wedding-1.jpg', query: 'bridal bouquet white roses -girl -child -dress -newspaper' },
  { dest: 'public/images/flowers/artificial-flowers/silk-crimson-roses-1.jpg', query: 'red roses vase table centerpiece -painting' },
  { dest: 'public/images/flowers/artificial-flowers/dried-lavender-keepsake-1.jpg', query: 'dried lavender bunch flowers' },
  { dest: 'public/images/flowers/customized-bouquets/kraft-wrapped-roses-1.jpg', query: 'rose bouquet ribbon paper florist -microform -book' },
  { dest: 'public/images/flowers/customized-bouquets/velvet-rose-flower-box-1.jpg', query: 'roses flower box hatbox gift -book -1896 -garden' }
];

async function searchAndDownload(item) {
  const url =
    'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=' +
    encodeURIComponent(item.query + ' filetype:bitmap') +
    '&gsrlimit=8&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=800&format=json';

  const res = await fetch(url, { headers: { 'User-Agent': 'SwarajFlowerBot/1.0 (contact@swarajflower.local)' } });
  const json = await res.json();
  const pages = Object.values(json.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));

  for (const p of pages) {
    if (/painting|microform|book|times|1933|1896|girl|still_life|museum|illustration/i.test(p.title)) continue;
    const info = p.imageinfo?.[0];
    if (!info || !/image\/(jpeg|jpg|png)/.test(info.mime || '')) continue;
    const imgUrl = info.thumburl || info.url;
    if (!imgUrl) continue;
    try {
      const imgRes = await fetch(imgUrl, { headers: { 'User-Agent': 'SwarajFlowerBot/1.0' } });
      if (!imgRes.ok) continue;
      const buf = Buffer.from(await imgRes.arrayBuffer());
      if (buf.length < 20000) continue;
      fs.mkdirSync(path.dirname(item.dest), { recursive: true });
      fs.writeFileSync(item.dest, buf);
      console.log('OK:', item.dest, '<-', p.title);
      return;
    } catch { continue; }
  }
  console.error('FAILED:', item.dest);
}

(async () => {
  for (const item of targets) {
    await searchAndDownload(item);
  }
})();
