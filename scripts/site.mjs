import { copyFileSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname } from 'node:path';

// Keep the file:// version and the static deployment on the installed Anime.js release.
copyFileSync('node_modules/animejs/dist/bundles/anime.umd.min.js', 'assets/vendor/anime.umd.min.js');
copyFileSync('node_modules/animejs/LICENSE.md', 'assets/vendor/anime-LICENSE.md');

// Only publish the approved workflow images and public résumé.
const files = new Set([
  'jbmacs.html', 'styles.css', 'script.js', 'pic1.jpg', 'pic2.jpg', 'res.pdf',
  ...['index.html', 'style.css', 'script.js', 'images/proj 1.3.png', 'images/proj 2.2.png',
    'images/Proj 3.1.png', 'images/Proj 3.1.1.png'].map(name => 'zapier_portfolio_html/' + name),
  ...readdirSync('assets', { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => entry.parentPath.replaceAll('\\', '/') + '/' + entry.name),
]);

export function server(root = '') {
  const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg',
    svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', pdf: 'application/pdf' };
  return createServer((req, res) => {
    let file;
    try {
      file = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice(1)) || 'jbmacs.html';
      if (file.endsWith('/')) file += 'index.html';
    } catch {
      return res.writeHead(400).end();
    }
    if (file === 'resume.pdf') file = 'res.pdf';
    if (!files.has(file)) return res.writeHead(404).end();
    const type = types[extname(file).slice(1)] || 'text/plain';
    res.writeHead(200, { 'Content-Type': type }).end(readFileSync(root + file));
  });
}

if (process.argv.includes('--serve')) {
  const port = Number(process.env.PORT || 3000);
  server().listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
} else {
  for (const file of files) {
    mkdirSync('dist/' + dirname(file), { recursive: true });
    copyFileSync(file, 'dist/' + file);
  }
  copyFileSync('jbmacs.html', 'dist/index.html');
  console.log('Built ' + (files.size + 1) + ' public files in dist/');
}
