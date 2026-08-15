const fs = require('fs');
let content = fs.readFileSync('src/components/Cart.tsx', 'utf8');

content = content.replace(
  /const hasDiscount = itemRawTotal > itemActualTotal;/,
  `const hasDiscount = itemRawTotal > itemActualTotal;
                  const displaySize = selectedSize || size || item.selectedSize || item.size;`
);
content = content.replace(
  /const displaySize = selectedSize \|\| size \|\| item\.selectedSize \|\| item\.size;\n/g,
  ""
);

fs.writeFileSync('src/components/Cart.tsx', content);
