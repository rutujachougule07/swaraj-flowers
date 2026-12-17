const fs = require('fs');
const path = require('path');

const targets = [
  // pink-flower-bouquets (#5)
  { dest: 'public/images/flowers/pink-flower-bouquets/pink-stargazer-lilies-1.jpg', query: 'pink oriental lily flower bloom' },
  // white-flower-bouquets (#3, #4, #5)
  { dest: 'public/images/flowers/white-flower-bouquets/white-casablanca-lilies-1.jpg', query: 'white lily Lilium bouquet flower' },
  { dest: 'public/images/flowers/white-flower-bouquets/white-calla-lilies-1.jpg', query: 'white calla lily Zantedeschia flower' },
  { dest: 'public/images/flowers/white-flower-bouquets/white-hydrangea-cloud-1.jpg', query: 'white hydrangea flower bloom' },
  // mixed-flowers (#4, #5)
  { dest: 'public/images/flowers/mixed-flowers/sunflower-wildflower-mix-1.jpg', query: 'sunflower bouquet flowers vase' },
  { dest: 'public/images/flowers/mixed-flowers/lavender-rose-meadow-1.jpg', query: 'lavender flower bouquet bunch' },
  // flower-baskets (#3, #4, #5)
  { dest: 'public/images/flowers/flower-baskets/crimson-rose-basket-1.jpg', query: 'basket red roses flowers' },
  { dest: 'public/images/flowers/flower-baskets/spring-meadow-basket-1.jpg', query: 'flower basket arrangement colorful' },
  { dest: 'public/images/flowers/flower-baskets/pink-blossom-basket-1.jpg', query: 'flower basket pink blooms' },
  // wedding-flowers (#4, #5)
  { dest: 'public/images/flowers/wedding-flowers/white-orchid-bridal-1.jpg', query: 'white orchid bridal wedding bouquet' },
  { dest: 'public/images/flowers/wedding-flowers/classic-white-rose-wedding-1.jpg', query: 'white roses wedding bouquet bride' },
  // artificial-flowers (#2, #3, #4, #5)
  { dest: 'public/images/flowers/artificial-flowers/silk-crimson-roses-1.jpg', query: 'red roses floral centerpiece vase' },
  { dest: 'public/images/flowers/artificial-flowers/silk-white-orchid-pot-1.jpg', query: 'white phalaenopsis orchid potted' },
  { dest: 'public/images/flowers/artificial-flowers/dried-lavender-keepsake-1.jpg', query: 'dried lavender flowers bundle' },
  { dest: 'public/images/flowers/artificial-flowers/silk-pink-peonies-vase-1.jpg', query: 'pink peonies bouquet vase' },
  // customized-bouquets (#2, #3, #4, #5)
  { dest: 'public/images/flowers/customized-bouquets/kraft-wrapped-roses-1.jpg', query: 'wrapped rose bouquet paper ribbon' },
  { dest: 'public/images/flowers/customized-bouquets/velvet-rose-flower-box-1.jpg', query: 'flower box roses arrangement' },
  { dest: 'public/images/flowers/customized-bouquets/gerbera-daisy-bouquet-1.jpg', query: 'gerbera daisy bouquet flowers' },
  { dest: 'public/images/flowers/customized-bouquets/pastel-ranunculus-wrap-1.jpg', query: 'ranunculus flowers bouquet' }
];

async function searchAndDownload(item) {
  const url =
    'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=' +
    encodeURIComponent(item.query + ' filetype:bitmap') +
    '&gsrlimit=6&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=800&format=json';

  const res = await fetch(url, { headers: { 'User-Agent': 'SwarajFlowerBot/1.0 (contact@swarajflower.local)' } });
  if (!res.ok) throw new Error('API HTTP ' + res.status);
  const json = await res.json();
  const pages = Object.values(json.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));

  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info) continue;
    if (!/image\/(jpeg|jpg|png)/.test(info.mime || '')) continue;
    const imgUrl = info.thumburl || info.url;
    if (!imgUrl) continue;

    try {
      const imgRes = await fetch(imgUrl, { headers: { 'User-Agent': 'SwarajFlowerBot/1.0' } });
      if (!imgRes.ok) continue;
      const buf = Buffer.from(await imgRes.arrayBuffer());
      if (buf.length < 15000) continue; // skip tiny icons
      fs.mkdirSync(path.dirname(item.dest), { recursive: true });
      fs.writeFileSync(item.dest, buf);
      console.log('OK:', item.dest, '<-', p.title, `(${buf.length} bytes)`);
      return;
    } catch (e) {
      continue;
    }
  }
  console.error('FAILED:', item.dest);
}

(async () => {
  for (const item of targets) {
    await searchAndDownload(item);
  }
  console.log('Done fetching all 19 category flower images!');
})();
