const fs = require('fs');
let code = fs.readFileSync('src/components/ProductTable.tsx', 'utf8');

code = code.replace(
  /await deleteProduct\(confirmDeleteId\);\n\s*setProducts\(\(prev\) => prev\.filter\(\(p\) => p\._id !== confirmDeleteId && \(p as any\)\.id !== confirmDeleteId\)\);\n\s*setConfirmDeleteId\(null\);\n\s*loadProducts\(\);/,
  `await deleteProduct(confirmDeleteId);
      setProducts((prev) => prev.filter((p) => p._id !== confirmDeleteId && (p as any).id !== confirmDeleteId));
      setConfirmDeleteId(null);
      // Wait a moment for backend consistency before reloading
      setTimeout(() => loadProducts(), 500);`
);

fs.writeFileSync('src/components/ProductTable.tsx', code);
