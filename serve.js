// 모의투자 앱 서버
//   node serve.js   →  PC: http://127.0.0.1:5178
//                      휴대폰(같은 와이파이): 실행 시 출력되는 http://192.168.x.x:5178 주소
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const PORT = +process.env.PORT || 5178;
const ROOT = __dirname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.json': 'application/json' };
const ALLOWED = new Set(['/index.html', '/sw.js', '/manifest.webmanifest', '/icons/icon-180.png', '/icons/icon-192.png', '/icons/icon-512.png']);

function lanUrls() {
  const urls = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) urls.push(`http://${a.address}:${PORT}/`);
  }
  // 192.168.x.x 를 앞으로
  return urls.sort((a, b) => (b.includes('//192.168.') - a.includes('//192.168.')));
}

http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/api/lan') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ urls: lanUrls() }));
  }
  if (p === '/') p = '/index.html';
  if (!ALLOWED.has(p)) { res.writeHead(404); return res.end('not found'); }
  fs.readFile(path.join(ROOT, p), (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}).listen(PORT, '0.0.0.0', () => {
  console.log(`\n모의투자 서버 실행 중`);
  console.log(`  PC      : http://127.0.0.1:${PORT}/`);
  for (const u of lanUrls()) console.log(`  휴대폰  : ${u}`);
  console.log(`\n(휴대폰은 PC와 같은 와이파이에 연결되어 있어야 해요. 종료: Ctrl+C)\n`);
});
