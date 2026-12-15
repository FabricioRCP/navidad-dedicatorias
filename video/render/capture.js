// Graba video.html fotograma a fotograma y arma el MP4 con la voz + música de fondo.
// Uso, desde esta carpeta: npm i  ->  node server.js ../.. 5520  (otra terminal)  ->  node capture.js
// Sale en out/navidedica-30s.mp4
const puppeteer = require('puppeteer-core'), ffmpeg = require('ffmpeg-static');
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const FPS = 30, DUR = 30, OUT = path.join(__dirname, 'out'), FR = path.join(OUT, 'frames');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  if (process.argv[2] !== 'mux') {   // 'node capture.js mux' = solo unir fotogramas ya grabados
  fs.rmSync(FR, {recursive: true, force: true}); fs.mkdirSync(FR, {recursive: true});
  const b = await puppeteer.launch({executablePath: CHROME, headless: 'new', args: ['--mute-audio', '--hide-scrollbars']});
  const p = await b.newPage();
  await p.setViewport({width: 1080, height: 1920});
  await p.goto('http://localhost:5520/video/?capture&vclock=1', {waitUntil: 'networkidle0'});
  await p.waitForFunction('window.__ready && window.__ready()', {timeout: 60000});
  for (let i = 0; i <= FPS * DUR; i++) {
    await p.evaluate(t => window.__frame(t), i / FPS);
    await p.screenshot({path: path.join(FR, String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92});
    if (i % 30 === 0) console.log('segundo', i / 30);
  }
  await b.close();
  }
  if (!fs.existsSync(ffmpeg || '')) return console.log('Fotogramas listos; falta ffmpeg para armar el MP4.');
  execFileSync(ffmpeg, ['-y', '-framerate', String(FPS), '-i', path.join(FR, '%05d.jpg'),
    '-i', path.join(__dirname, '../voz.mp3'), '-i', path.join(__dirname, '../../music/t-esfera.mp3'),
    '-filter_complex', `[2:a]volume=0.18,afade=t=out:st=28.5:d=1.5[m];[1:a][m]amix=inputs=2:duration=longest:normalize=0[a]`,
    '-map', '0:v', '-map', '[a]', '-t', String(DUR), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', path.join(OUT, 'navidedica-30s.mp4')], {stdio: 'inherit'});
  console.log('Listo:', path.join(OUT, 'navidedica-30s.mp4'));
})();
