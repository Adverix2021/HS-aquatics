const fs = require('fs');
let content = fs.readFileSync('src/app/cart/page.tsx', 'utf8');

content = content.replace(
  /const hasDiscount = lineRawTotal > lineActualTotal;/,
  `const hasDiscount = lineRawTotal > lineActualTotal;\n                    const displaySize = selectedSize || size || item.selectedSize || item.size;`
);

fs.writeFileSync('src/app/cart/page.tsx', content);

let content2 = fs.readFileSync('src/components/Cart.tsx', 'utf8');

content2 = content2.replace(
  /const hasDiscount = itemRawTotal > itemActualTotal;/,
  `const hasDiscount = itemRawTotal > itemActualTotal;\n                  const displaySize = selectedSize || size || item.selectedSize || item.size;`
);

fs.writeFileSync('src/components/Cart.tsx', content2);
