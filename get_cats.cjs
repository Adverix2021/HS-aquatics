const fs = require('fs');
const content = fs.readFileSync('src/components/ProductFormModal.tsx', 'utf8');
console.log(content.match(/const isMerchandise = [^;]+;/)[0]);
