import fs from 'fs';
import path from 'path';
import https from 'https';

const categories = [
  'rose-bouquets',
  'lily-bouquets',
  'tulip-collections',
  'orchid-arrangements',
  'carnations-gerberas',
  'peonies-hydrangeas',
  'luxury-flower-boxes',
  'fresh-flower-baskets',
  'customized-bouquets'
];

const baseDir = path.resolve('public', 'images', 'flowers');

for (const cat of categories) {
  const catDir = path.join(baseDir, cat);
  if (!fs.existsSync(catDir)) {
    fs.mkdirSync(catDir, { recursive: true });
  }
}

console.log('Categories directories created successfully in public/images/flowers');
