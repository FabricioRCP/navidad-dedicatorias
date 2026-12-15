// Servidor estático mínimo (sin dependencias) para la web y el video.
// Uso: node server.js <carpeta raíz> <puerto>
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || '..'), PORT = +(process.argv[3] || 5520);
const TYPES = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png',
  '.jpg':'image/jpeg','.mp3':'audio/mpeg','.mp4':'video/mp4','.json':'application/json','.webm':'video/webm'};
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }          // no salir de la carpeta raíz
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end('404'); }
    // ?vclock: mete el reloj virtual (shim.js) antes que cualquier script, para grabar fotograma a fotograma
    if (/[?&]vclock/.test(req.url) && f.endsWith('.html'))
      data = Buffer.from(data.toString('utf8').replace(/<head>/i, '<head><script>' + fs.readFileSync(path.join(__dirname, 'shim.js'), 'utf8') + '</script>'));
    res.writeHead(200, {'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Content-Length': data.length, 'Cache-Control': 'no-store'});
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => console.log('http://localhost:' + PORT + '  ->  ' + ROOT));
