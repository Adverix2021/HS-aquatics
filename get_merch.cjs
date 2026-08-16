const fs = require('fs');
const content = fs.readFileSync('src/app/product/page.tsx', 'utf8');
const isMerchLines = content.match(/const isMerchandise = [^;]+;/)[0];
console.log(isMerchLines);
