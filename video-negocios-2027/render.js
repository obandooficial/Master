// Renderiza scene.html fotograma a fotograma y lo une con la voz en un MP4.
// Uso:
//   node render.js                 -> build/video.mp4 (1080x1920, 30 fps)
//   node render.js --stills 1,5,9  -> capturas PNG en esos segundos (para revisar)
const { chromium } = require('playwright');
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const HERE = __dirname;
const BUILD = path.join(HERE, 'build');
const FPS = 30;
const tl = JSON.parse(fs.readFileSync(path.join(BUILD, 'timeline.json'), 'utf8'));
const args = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') console.log('[page]', m.text()); });
  await page.goto('file://' + path.join(HERE, 'scene.html'));
  await page.evaluate(t => window.init(t), tl);
  await page.evaluate(() => document.fonts.ready);

  const si = args.indexOf('--stills');
  if (si >= 0) {
    for (const s of args[si + 1].split(',').map(Number)) {
      await page.evaluate(t => window.render(t), s);
      const f = path.join(BUILD, `still_${String(s).replace('.', '_')}.png`);
      await page.screenshot({ path: f });
      console.log(f);
    }
    await browser.close();
    return;
  }

  // efectos de sonido sincronizados con la animación
  const ev = await page.evaluate(() => window.sfxEvents());
  fs.writeFileSync(path.join(BUILD, 'sfx_events.json'), JSON.stringify(ev));
  execSync('python3 ' + JSON.stringify(path.join(HERE, 'sfx.py')), { stdio: 'inherit' });

  const total = Math.ceil(tl.duration * FPS);
  const out = path.join(BUILD, 'video.mp4');
  const voice = path.join(BUILD, 'voice.mp3');
  const withVoice = tl.has_voice && fs.existsSync(voice);
  const ff = spawn('ffmpeg', [
    '-v', 'error', '-y',
    '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-i', path.join(BUILD, 'sfx.wav'), '-i', path.join(BUILD, 'music.wav'),
    ...(withVoice ? ['-i', voice] : []),
    '-filter_complex', withVoice
      ? '[3:a]aformat=channel_layouts=stereo,volume=1.0,asplit=2[v][sc];[2:a]volume=0.55[m];[m][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[md];[1:a]volume=0.7[f];[v][md][f]amix=inputs=3:normalize=0,alimiter=limit=0.95[a]'
      : '[2:a]volume=0.8[m];[1:a]volume=0.9[f];[m][f]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]',
    '-map', '0:v', '-map', '[a]',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    await page.evaluate(t => window.render(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`fotograma ${f}/${total} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('Listo:', out, withVoice ? '(con voz)' : '(sin voz)');
})();
