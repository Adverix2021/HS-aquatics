const fs = require('fs');
let content = fs.readFileSync('server.js', 'utf8');

content = content.replace(
  /res\.sendFile\(distIndex\);/,
  `res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');\n    res.setHeader('Pragma', 'no-cache');\n    res.setHeader('Expires', '0');\n    res.sendFile(distIndex);`
);

fs.writeFileSync('server.js', content);
