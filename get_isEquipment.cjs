const fs = require('fs');
const content = fs.readFileSync('src/components/ProductFormModal.tsx', 'utf8');
const isMerchLines = content.match(/const isMerchandise = [^;]+;/)[0];
console.log(isMerchLines);
