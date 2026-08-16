const fs = require('fs');
let code = fs.readFileSync('src/components/ProductFormModal.tsx', 'utf8');

// 1. Hide Shipping Policy
code = code.replace(/\{\/\* Shipping Policy Textarea \*\/\}[\s\S]*?<div className="sm:col-span-2">[\s\S]*?<label htmlFor="product-shipping-policy"[\s\S]*?<\/textarea>\s*<\/div>/, (match) => {
  return `\n            {!(isMerchandise || isEquipment) && (\n` + match + `\n            )}`;
});

// 2. Hide Live Arrival Guarantee if Equipment
code = code.replace(/\{\!isMerchandise && \(\s*<div className="sm:col-span-2 bg-teal-50\/50 p-4 rounded-xl border border-teal-100 flex items-center justify-between">/g, 
  `{!(isMerchandise || isEquipment) && (\n              <div className="sm:col-span-2 bg-teal-50/50 p-4 rounded-xl border border-teal-100 flex items-center justify-between">`);

// 3. Rename Specimen Description to Product Description
code = code.replace(/\{isMerchandise \? 'Product Description' : 'Specimen Description'\}/g, 
  `{isMerchandise || isEquipment ? 'Product Description' : 'Specimen Description'}`);

// 4. Hide SEO
code = code.replace(/\{\/\* Collapsible Search Engine Optimization \(SEO\) Section \*\/\}[\s\S]*?<div className="sm:col-span-2 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50\/50 mt-2">/, (match) => {
  return `{/* Collapsible Search Engine Optimization (SEO) Section */}\n            {!(isMerchandise || isEquipment) && (\n              <div className="sm:col-span-2 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50 mt-2">`;
});

// find the closing div of this section
code = code.replace(/<\/div>\s*\{\/\* Form Actions Footer \*\/\}/, `</div>\n            )}\n\n            {/* Form Actions Footer */}`);

fs.writeFileSync('src/components/ProductFormModal.tsx', code);
