// Gera as cópias /<tema>/qr/ de cada página de episódio (o QR do vídeo aponta para elas, para o
// Cloudflare Web Analytics separar quem veio do vídeo de quem veio da descrição) e garante o beacon
// do Cloudflare em todas as páginas (menos /ml, que recebe o código de autorização na URL).
// Uso: node _gerar_paginas_qr.js   (rodar sempre que criar ou mudar uma página de episódio)
const fs = require('fs'), path = require('path');
const RAIZ = __dirname;
const BEACON = `<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "872cfb4d123e432e93d4d578da193945"}'></script><!-- End Cloudflare Web Analytics -->`;
const SEM_BEACON = new Set(['ml']);
const NAO_EPISODIO = new Set(['ml', 'img', 'qr', '.git']);
function comBeacon(html) { return html.includes('cloudflareinsights') ? html : html.replace('</body>', BEACON + '\n</body>'); }
// página inicial
const idx = path.join(RAIZ, 'index.html');
fs.writeFileSync(idx, comBeacon(fs.readFileSync(idx, 'utf8')));
for (const d of fs.readdirSync(RAIZ, { withFileTypes: true })) {
  if (!d.isDirectory() || d.name.startsWith('_') || NAO_EPISODIO.has(d.name)) continue;
  const arq = path.join(RAIZ, d.name, 'index.html');
  if (!fs.existsSync(arq)) continue;
  let html = fs.readFileSync(arq, 'utf8');
  if (!SEM_BEACON.has(d.name)) { html = comBeacon(html); fs.writeFileSync(arq, html); }
  // cópia em /<tema>/qr/: um nível mais fundo, com canonical para a página normal
  let qr = html.replace(/(href|src)="\.\.\//g, '$1="../../')
               .replace('<meta name="robots" content="noindex">', `<meta name="robots" content="noindex">\n<link rel="canonical" href="https://maqverso.github.io/${d.name}/">`)
               .replace('<!-- Cloudflare Web Analytics -->', '<!-- cópia gerada por _gerar_paginas_qr.js: não editar; edite ../index.html --><!-- Cloudflare Web Analytics -->');
  fs.mkdirSync(path.join(RAIZ, d.name, 'qr'), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, d.name, 'qr', 'index.html'), qr);
  console.log('ok', d.name, '+ qr/');
}