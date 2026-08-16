const fs = require('fs');
let code = fs.readFileSync('src/components/ProductFormModal.tsx', 'utf8');

code = code.replace(/\{\/\* Collapsible Search Engine Optimization \(SEO\) Section \*\/\}[\s\S]*?<div className="sm:col-span-2 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50\/50 mt-2">/, (match) => {
  return `\n            {!(isMerchandise || isEquipment) && (\n` + match;
});

// find the closing div of this section
// The section starts with <div className="sm:col-span-2 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50 mt-2">
// and ends right before {/* Form Actions */}
code = code.replace(/<\/div>\s*\{\/\* Form Actions \*\/\}/, `</div>\n            )}\n\n            {/* Form Actions */}`);

fs.writeFileSync('src/components/ProductFormModal.tsx', code);
