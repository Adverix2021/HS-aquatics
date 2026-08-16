const fs = require('fs');
let code = fs.readFileSync('src/components/ProductFormModal.tsx', 'utf8');
console.log(code.match(/<\/div>\s*\{\/\* Form Actions Footer \*\/\}/) !== null);
