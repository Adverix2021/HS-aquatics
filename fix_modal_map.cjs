const fs = require('fs');
let content = fs.readFileSync('src/components/ProductFormModal.tsx', 'utf8');

content = content.replace(
  /\{sizes\.map\(s => s\.size\)\.join\(\', \'\)\}/,
  `{sizes.map(s => typeof s === 'object' && s !== null ? s.size : String(s)).filter(Boolean).join(', ')}`
);

fs.writeFileSync('src/components/ProductFormModal.tsx', content);
