const fs = require('fs');
const path = require('path');

// Verify all /images/... paths across src/
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir)) {
    const p = path.join(dir, e);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (/\.(js|jsx|json)$/.test(e)) out.push(p);
  }
  return out;
}

const missing = [];
let checked = 0;
for (const f of walk('src')) {
  const txt = fs.readFileSync(f, 'utf8');
  const matches = txt.match(/\/images\/[a-zA-Z0-9_\-\/.]+\.(jpg|jpeg|png|webp|svg)/g) || [];
  for (const m of matches) {
    checked++;
    const rel = m.replace(/^\//, '');
    const full = path.join('public', rel);
    if (!fs.existsSync(full)) {
      missing.push({ file: f, img: m });
    }
  }
}
console.log('Checked', checked, 'image refs. Missing count:', missing.length);
if (missing.length > 0) console.log(missing);
