const fs = require('fs');
let content = fs.readFileSync('server.js', 'utf8');

content = content.replace(
  /app\.use\(express\.static\(distPath\)\);/,
  `app.use(express.static(distPath, {
    setHeaders: (res, path) => {
      if (path.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    }
  }));`
);

fs.writeFileSync('server.js', content);
