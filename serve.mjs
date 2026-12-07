import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const files = {
  '/': ['index.html', 'text/html'],
  '/style.css': ['style.css', 'text/css'],
  '/shop.mjs': ['shop.mjs', 'text/javascript'],
  '/app.mjs': ['app.mjs', 'text/javascript'],
  '/rules.json': ['rules.json', 'application/json'],
  '/task.json': ['task.json', 'application/json'],
};
const port = Number(process.env.PORT || 5173);
const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  if (!Object.hasOwn(files, path)) {
    res.writeHead(404).end('404');
    return;
  }
  const [file, type] = files[path];
  try {
    const body = await readFile(new URL(file, import.meta.url));
    res.writeHead(200, {'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store'}).end(body);
  } catch {
    res.writeHead(500).end('Faylni o‘qib bo‘lmadi.');
  }
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? '5173 port band. Avvalgi Campus Food terminalida Ctrl+C bosing va qayta urining.' : error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log(`Campus Food · http://localhost:${port}`));
