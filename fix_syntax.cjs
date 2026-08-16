const fs = require('fs');
let code = fs.readFileSync('src/components/ProductFormModal.tsx', 'utf8');

code = code.replace(/\{\!\(isMerchandise \|\| isEquipment\) && \(\n\{\/\* Collapsible Search Engine Optimization \(SEO\) Section \*\/\}/, 
  `{!(isMerchandise || isEquipment) && (\n{/* Collapsible Search Engine Optimization (SEO) Section */}`);

// Wait, the error is 
// 1246|              {!(isMerchandise || isEquipment) && (
// 1247|  {/* Collapsible Search Engine Optimization (SEO) Section */}
// 1248|              <div className="sm:col-span-2 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50 mt-2">

// Ah, the problem is `{/* ... */}` inside `{!(...) && (` !
// Wait, `{!(...) && ( <div... )}`
// But I have `{!(isMerchandise || isEquipment) && (` then `{/* comment */}` then `<div...`
// That evaluates as `{!(...) && ( {/* comment */} <div ... )}` which is invalid JSX! You can't have multiple expressions or `{/*comment*/}` without a fragment.
// Let's use `<>` fragment! 
// Or just move the comment outside!
// `{/* Collapsible ... */}\n{!(isMerchandise || isEquipment) && (`

code = code.replace(/\{\!\(isMerchandise \|\| isEquipment\) && \(\n\s*\{\/\* Collapsible Search Engine Optimization \(SEO\) Section \*\/\}\n\s*<div className="sm:col-span-2 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50\/50 mt-2">/, 
`{/* Collapsible Search Engine Optimization (SEO) Section */}
            {!(isMerchandise || isEquipment) && (
              <div className="sm:col-span-2 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50 mt-2">`);

fs.writeFileSync('src/components/ProductFormModal.tsx', code);
