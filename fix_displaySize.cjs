const fs = require('fs');
let content = fs.readFileSync('src/app/cart/page.tsx', 'utf8');

content = content.replace(
  /const hasDiscount = lineRawTotal > lineActualTotal;/,
  `const hasDiscount = lineRawTotal > lineActualTotal;
                    const displaySize = selectedSize || size || item.selectedSize || item.size;`
);
content = content.replace(
  /const displaySize = selectedSize \|\| size \|\| item\.selectedSize \|\| item\.size;\n/g,
  ""
);

fs.writeFileSync('src/app/cart/page.tsx', content);
