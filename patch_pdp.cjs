const fs = require('fs');
let code = fs.readFileSync('src/app/product/page.tsx', 'utf8');

const isMerchRegex = /const isMerchandise = [^;]+;/;
code = code.replace(isMerchRegex, (match) => {
  return match + `\n  const isEquipment = (productData?.category || '').toLowerCase().includes('equipment') || (Array.isArray(productData?.categories) && productData.categories.some((c: string) => (c || '').toLowerCase().includes('equipment')));`;
});

// Update Tabs definition
code = code.replace(/(\(\n\s*isMerchandise\n\s*\?\s*\[)([\s\S]*?)(\]\n\s*:\s*\[)([\s\S]*?)(\]\n\s*\))/g, `(
            isMerchandise 
            ? [
                { id: 'description' as const, label: 'Product Details' },
                { id: 'shipping' as const, label: 'Shipping & Delivery' }
              ]
            : isEquipment
            ? [
                { id: 'description' as const, label: 'Product Details' },
                { id: 'shipping' as const, label: 'Shipping & Delivery' }
              ]
            : [
                { id: 'description' as const, label: 'Description' },
                { id: 'care' as const, label: 'Care Guide' },
                { id: 'shipping' as const, label: 'Shipping Policy' }
              ]
          )`);

fs.writeFileSync('src/app/product/page.tsx', code);
