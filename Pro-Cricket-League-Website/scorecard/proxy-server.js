// ============================================================
// OPTIONAL CORS PROXY
// Only use this if opening index.html directly gives you a CORS
// error in the browser console when it tries to fetch PCL data.
//
// Run:   node proxy-server.js
// Then open: http://localhost:8787/index.html
// It serves your project AND proxies /pcl-api/* to the real PCL API,
// so the browser sees everything as same-origin.
// ============================================================

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = 8787;
const PCL_HOST = 'procorporateleague.com';

const MIME = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/pcl-api/')) {
    const remotePath = req.url.replace('/pcl-api', '/pcl_rest/api/v1/pcl');
    https.get({ host: PCL_HOST, path: remotePath }, (pclRes) => {
      res.writeHead(pclRes.statusCode, { 'Content-Type': 'application/json' });
      pclRes.pipe(res);
    }).on('error', (err) => {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'error', message: err.message }));
    });
    return;
  }

  // Serve static project files
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.join(__dirname, filePath);
  const ext = path.extname(filePath);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`PCL scorecard running at http://localhost:${PORT}/index.html`);
  console.log(`(proxying PCL API through http://localhost:${PORT}/pcl-api/cat/{id})`);
});
