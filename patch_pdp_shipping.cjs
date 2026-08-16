const fs = require('fs');
let code = fs.readFileSync('src/app/product/page.tsx', 'utf8');

code = code.replace(/\{isMerchandise \? 'Delivery & Return Guidelines' : 'Safe Packing & Doorstep Delivery Policy'\}/g, 
  `{isEquipment ? 'Shipping & Delivery' : isMerchandise ? 'Delivery & Return Guidelines' : 'Safe Packing & Doorstep Delivery Policy'}`);

fs.writeFileSync('src/app/product/page.tsx', code);
