const fs = require('fs');
let content = fs.readFileSync('src/components/ProductFormModal.tsx', 'utf8');

content = content.replace(
  /const sizeObj = sizes\.find\(s => s\.size === sz\);/,
  `const sizeObj = sizes.find(s => {
                    try {
                      return typeof s === 'object' && s !== null ? s.size === sz : String(s) === sz;
                    } catch(e) { return false; }
                  });`
);

fs.writeFileSync('src/components/ProductFormModal.tsx', content);
