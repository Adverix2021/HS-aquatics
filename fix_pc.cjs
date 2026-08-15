const fs = require('fs');
let content = fs.readFileSync('src/components/ProductCard.tsx', 'utf8');

const logic = `  const currentStock = React.useMemo(() => {
    if (isMerchandise && selectedSize && Array.isArray(item.sizes)) {
      const sizeObj = item.sizes.find((s: any) => typeof s === 'object' && s !== null && s.size === selectedSize);
      if (sizeObj && sizeObj.stockQuantity !== undefined) {
        return Number(sizeObj.stockQuantity);
      }
    }
    return item.stockQuantity !== undefined ? Number(item.stockQuantity) : Infinity;
  }, [item, selectedSize, isMerchandise]);

  const handleJoinWaitingList`;

content = content.replace(/const handleJoinWaitingList/, logic);

// 2. update onQtyChange logic for the Plus button
content = content.replace(
  /onClick=\{\(e\) => \{ e.stopPropagation\(\); onQtyChange\(1\); \}\}/,
  `onClick={(e) => { e.stopPropagation(); if (quantity < currentStock) onQtyChange(1); }}`
);
content = content.replace(
  /<button\s*className="text-slate-400 hover:text-slate-700 transition-colors p-1"/,
  `<button
              disabled={quantity >= currentStock}
              className={\`transition-colors p-1 \${quantity >= currentStock ? 'text-slate-200 cursor-not-allowed' : 'text-slate-400 hover:text-slate-700'}\`}`
);

// Disable add to cart based on currentStock
content = content.replace(
  /disabled=\{\!item\.inStock\}/,
  `disabled={currentStock <= 0 || !item.inStock}`
);

content = content.replace(
  /<span>Add to Cart<\/span>/,
  `<span>{currentStock <= 0 ? 'Out of Stock' : 'Add to Cart'}</span>`
);

fs.writeFileSync('src/components/ProductCard.tsx', content);
