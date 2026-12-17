import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const baseDir = path.join(__dirname, '..', 'public', 'images', 'flowers');

const itemsToDownload = [
  // 1. Roses
  {
    folder: 'rose-bouquets',
    name: 'red-velvet-roses-1.jpg',
    url: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'rose-bouquets',
    name: 'red-velvet-roses-2.jpg',
    url: 'https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'rose-bouquets',
    name: 'scarlet-passion-roses-1.jpg',
    url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'rose-bouquets',
    name: 'scarlet-passion-roses-2.jpg',
    url: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'rose-bouquets',
    name: 'blush-juliet-roses-1.jpg',
    url: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'rose-bouquets',
    name: 'blush-juliet-roses-2.jpg',
    url: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'rose-bouquets',
    name: 'white-avalanche-roses-1.jpg',
    url: 'https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'rose-bouquets',
    name: 'white-avalanche-roses-2.jpg',
    url: 'https://images.unsplash.com/photo-1494955870715-979ca4f13bf0?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'rose-bouquets',
    name: 'sunshine-yellow-roses-1.jpg',
    url: 'https://images.unsplash.com/photo-1576085898323-218337e3e43c?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'rose-bouquets',
    name: 'sunshine-yellow-roses-2.jpg',
    url: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=85'
  },

  // 2. Lilies
  {
    folder: 'lily-bouquets',
    name: 'casablanca-white-lilies-1.jpg',
    url: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'lily-bouquets',
    name: 'casablanca-white-lilies-2.jpg',
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'lily-bouquets',
    name: 'stargazer-pink-lilies-1.jpg',
    url: 'https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'lily-bouquets',
    name: 'stargazer-pink-lilies-2.jpg',
    url: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'lily-bouquets',
    name: 'golden-asiatic-lilies-1.jpg',
    url: 'https://images.unsplash.com/photo-1589244159943-460088ed5c92?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'lily-bouquets',
    name: 'golden-asiatic-lilies-2.jpg',
    url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'lily-bouquets',
    name: 'royal-sorbonne-lilies-1.jpg',
    url: 'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'lily-bouquets',
    name: 'royal-sorbonne-lilies-2.jpg',
    url: 'https://images.unsplash.com/photo-1533616688419-b7a585564566?auto=format&fit=crop&w=800&q=85'
  },

  // 3. Tulips
  {
    folder: 'tulip-collections',
    name: 'dutch-scarlet-tulips-1.jpg',
    url: 'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'tulip-collections',
    name: 'dutch-scarlet-tulips-2.jpg',
    url: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'tulip-collections',
    name: 'amsterdam-pink-tulips-1.jpg',
    url: 'https://images.unsplash.com/photo-1524355880786-2278e2429b1b?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'tulip-collections',
    name: 'amsterdam-pink-tulips-2.jpg',
    url: 'https://images.unsplash.com/photo-1516205651411-aef33a44f7c2?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'tulip-collections',
    name: 'keukenhof-yellow-tulips-1.jpg',
    url: 'https://images.unsplash.com/photo-1521737852567-6949f3f9f2b5?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'tulip-collections',
    name: 'keukenhof-yellow-tulips-2.jpg',
    url: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'tulip-collections',
    name: 'royal-white-tulips-1.jpg',
    url: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'tulip-collections',
    name: 'royal-white-tulips-2.jpg',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=85'
  },

  // 4. Orchids
  {
    folder: 'orchid-arrangements',
    name: 'phalaenopsis-royal-orchids-1.jpg',
    url: 'https://images.unsplash.com/photo-1566999573497-3f365313962d?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'orchid-arrangements',
    name: 'phalaenopsis-royal-orchids-2.jpg',
    url: 'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'orchid-arrangements',
    name: 'dendrobium-grace-orchids-1.jpg',
    url: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'orchid-arrangements',
    name: 'dendrobium-grace-orchids-2.jpg',
    url: 'https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'orchid-arrangements',
    name: 'golden-mokara-orchids-1.jpg',
    url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'orchid-arrangements',
    name: 'golden-mokara-orchids-2.jpg',
    url: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'orchid-arrangements',
    name: 'blue-vanda-orchids-1.jpg',
    url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'orchid-arrangements',
    name: 'blue-vanda-orchids-2.jpg',
    url: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=85'
  },

  // 5. Carnations & Gerberas
  {
    folder: 'carnations-gerberas',
    name: 'gerbera-delight-1.jpg',
    url: 'https://images.unsplash.com/photo-1533616688419-b7a585564566?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'carnations-gerberas',
    name: 'gerbera-delight-2.jpg',
    url: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'carnations-gerberas',
    name: 'pastel-carnation-clouds-1.jpg',
    url: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'carnations-gerberas',
    name: 'pastel-carnation-clouds-2.jpg',
    url: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'carnations-gerberas',
    name: 'scarlet-carnation-cascade-1.jpg',
    url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'carnations-gerberas',
    name: 'scarlet-carnation-cascade-2.jpg',
    url: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'carnations-gerberas',
    name: 'coral-gerbera-breeze-1.jpg',
    url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'carnations-gerberas',
    name: 'coral-gerbera-breeze-2.jpg',
    url: 'https://images.unsplash.com/photo-1533616688419-b7a585564566?auto=format&fit=crop&w=800&q=85'
  },

  // 6. Peonies & Hydrangeas
  {
    folder: 'peonies-hydrangeas',
    name: 'sarah-peonies-blush-1.jpg',
    url: 'https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'peonies-hydrangeas',
    name: 'sarah-peonies-blush-2.jpg',
    url: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'peonies-hydrangeas',
    name: 'azure-hydrangea-cloud-1.jpg',
    url: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'peonies-hydrangeas',
    name: 'azure-hydrangea-cloud-2.jpg',
    url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'peonies-hydrangeas',
    name: 'french-sarah-peonies-1.jpg',
    url: 'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'peonies-hydrangeas',
    name: 'french-sarah-peonies-2.jpg',
    url: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'peonies-hydrangeas',
    name: 'white-hydrangea-arch-1.jpg',
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'peonies-hydrangeas',
    name: 'white-hydrangea-arch-2.jpg',
    url: 'https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&w=800&q=85'
  },

  // 7. Luxury Flower Boxes
  {
    folder: 'luxury-flower-boxes',
    name: 'royal-velvet-hatbox-1.jpg',
    url: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'luxury-flower-boxes',
    name: 'royal-velvet-hatbox-2.jpg',
    url: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'luxury-flower-boxes',
    name: 'pastel-peony-box-1.jpg',
    url: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'luxury-flower-boxes',
    name: 'pastel-peony-box-2.jpg',
    url: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'luxury-flower-boxes',
    name: 'orchid-noir-box-1.jpg',
    url: 'https://images.unsplash.com/photo-1566999573497-3f365313962d?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'luxury-flower-boxes',
    name: 'orchid-noir-box-2.jpg',
    url: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'luxury-flower-boxes',
    name: 'keukenhof-spring-box-1.jpg',
    url: 'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'luxury-flower-boxes',
    name: 'keukenhof-spring-box-2.jpg',
    url: 'https://images.unsplash.com/photo-1524355880786-2278e2429b1b?auto=format&fit=crop&w=800&q=85'
  },

  // 8. Fresh Flower Baskets
  {
    folder: 'fresh-flower-baskets',
    name: 'provence-garden-basket-1.jpg',
    url: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'fresh-flower-baskets',
    name: 'provence-garden-basket-2.jpg',
    url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'fresh-flower-baskets',
    name: 'countryside-lily-basket-1.jpg',
    url: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'fresh-flower-baskets',
    name: 'countryside-lily-basket-2.jpg',
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'fresh-flower-baskets',
    name: 'golden-meadow-basket-1.jpg',
    url: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'fresh-flower-baskets',
    name: 'golden-meadow-basket-2.jpg',
    url: 'https://images.unsplash.com/photo-1576085898323-218337e3e43c?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'fresh-flower-baskets',
    name: 'blush-whisper-basket-1.jpg',
    url: 'https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'fresh-flower-baskets',
    name: 'blush-whisper-basket-2.jpg',
    url: 'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=800&q=85'
  },

  // 9. Customized Bouquets
  {
    folder: 'customized-bouquets',
    name: 'bespoke-stems-atelier-1.jpg',
    url: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'customized-bouquets',
    name: 'bespoke-stems-atelier-2.jpg',
    url: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'customized-bouquets',
    name: 'grand-symphony-1.jpg',
    url: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'customized-bouquets',
    name: 'grand-symphony-2.jpg',
    url: 'https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'customized-bouquets',
    name: 'monochrome-elegance-1.jpg',
    url: 'https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&w=800&q=85'
  },
  {
    folder: 'customized-bouquets',
    name: 'monochrome-elegance-2.jpg',
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=85'
  }
];

async function main() {
  console.log(`Starting download of ${itemsToDownload.length} authentic floral photographs...`);
  let count = 0;
  for (const item of itemsToDownload) {
    const dir = path.join(baseDir, item.folder);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const dest = path.join(dir, item.name);
    try {
      const res = await fetch(item.url);
      if (!res.ok) {
        console.error(`Failed ${item.url}: HTTP ${res.status}`);
        continue;
      }
      const buf = await res.arrayBuffer();
      fs.writeFileSync(dest, Buffer.from(buf));
      count++;
      process.stdout.write(`\rDownloaded [${count}/${itemsToDownload.length}] ${item.folder}/${item.name}`);
    } catch (err) {
      console.error(`\nError downloading ${item.name}:`, err.message);
    }
  }
  console.log(`\nSuccessfully downloaded ${count} professional floral photos!`);
}

main();
