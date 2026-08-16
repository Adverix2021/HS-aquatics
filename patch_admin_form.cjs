const fs = require('fs');
let code = fs.readFileSync('src/components/ProductFormModal.tsx', 'utf8');

const isMerchRegex = /const isMerchandise = [^;]+;/;
code = code.replace(isMerchRegex, (match) => {
  return match + `\n  const isEquipment = selectedCategories.some((c) => c && c.toLowerCase().includes('equipment')) || (category && category.toLowerCase().includes('equipment'));`;
});

// Remove Specimen Preview
code = code.replace(/\{!\(isMerchandise\) && \(\s*<div className="sm:col-span-2 space-y-3 p-4 bg-slate-50\/50 rounded-xl border border-slate-100">[^]*?<\/div>\s*\)\}/g, (match) => {
  return `{!(isMerchandise || isEquipment) && (\n` + match.substring(match.indexOf('<div')) + `)}`;
});

// Remove Care Guide
code = code.replace(/\{!isMerchandise && \(\s*<div className="sm:col-span-2">\s*<label htmlFor="product-care-guide"[^]*?<\/div>\s*\)\}/g, (match) => {
  // We just need to replace `{!isMerchandise && (` with `(!(isMerchandise || isEquipment)) && (`
  return `\n            {/* Care Guide Textarea (Hidden completely for Merchandise and Equipment) */}\n            {!(isMerchandise || isEquipment) && (` + match.substring(match.indexOf('<div'));
});

// Wait, looking back at grep output for Specimen Preview:
// 1271:                  {/* Google Search Preview Card */}
// Wait, the user said 'Specimen Preview' / 'Specimen Description'.
// "Remove: Completely remove the input fields and rich text editors for 'Care Guide', 'Specimen Preview' / 'Specimen Description', and the detailed 'Shipping Policy'."
// Let's check the code around these fields.
fs.writeFileSync('src/components/ProductFormModal_tmp.tsx', code);
