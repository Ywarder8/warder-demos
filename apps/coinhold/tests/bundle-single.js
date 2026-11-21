// Inlines app.css and app.js into one HTML file (dist/coinhold.html) for hosts that take a single page.
const fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '..');
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(dir, 'fonts', f)).toString('base64');
html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/, '') // inline script can't run under script-src 'self'
  .replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n/g, '') // single-file copies aren't installable
  .replace('<link rel="stylesheet" href="app.css">', () => '<style>\n' + fs.readFileSync(path.join(dir, 'app.css'), 'utf8').replace(/url\(fonts\/([\w-]+\.woff2)\)/g, (_, f) => 'url(' + font(f) + ')') + '</style>')
  .replace('<script src="app.js" defer></script>', '')
  .replace('</body>', () => {
    // Inline the artwork as data URIs (single-file hosts can't fetch art/*.svg).
    const art = {}; for (const f of fs.readdirSync(path.join(dir, 'art'))) if (f.endsWith('.svg')) art[f.slice(0, -4)] = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(dir, 'art', f)).toString('base64');
    return '<script>window.__COINHOLD_ART__ = ' + JSON.stringify(art) + ';</script>\n<script>\n' + fs.readFileSync(path.join(dir, 'app.js'), 'utf8') + '</script>\n</body>';
  });
const out = path.resolve(dir, '../../dist/coinhold.html');
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html);
console.log('wrote ' + path.relative(process.cwd(), out) + ' (' + (html.length / 1024).toFixed(0) + 'KB)');
