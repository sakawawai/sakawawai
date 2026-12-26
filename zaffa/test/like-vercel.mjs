// Serves public/ first and sends everything else to the function, as Vercel does. node test/like-vercel.mjs [function file]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { AsyncLocalStorage } from 'node:async_hooks'; import { pathToFileURL } from 'node:url';
const root = path.join(import.meta.dirname, '..'), pub = path.join(root, 'public'), als = new AsyncLocalStorage(), T = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
globalThis[Symbol.for('@vercel/request-context')] = { get: () => als.getStore() };
process.env.VERCEL = '1'; process.env.VERCEL_GIT_COMMIT_SHA ||= 'test'; const fn = (await import(pathToFileURL(path.resolve(process.argv[2] || path.join(root, 'api/index.mjs'))))).default;
http.createServer((q, r) => {
  const f = path.join(pub, new URL(q.url, 'http://x').pathname); q.headers['x-forwarded-for'] = '203.0.113.9';
  if (/^(GET|HEAD)$/.test(q.method) && f.startsWith(pub + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile()) { const b = fs.readFileSync(f), m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || ''), a = m ? +m[1] : 0, z = m && m[2] ? +m[2] : b.length - 1; r.writeHead(m ? 206 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', ...(m && { 'content-range': `bytes ${a}-${z}/${b.length}` }) }); return r.end(b.subarray(a, z + 1)); }
  als.run({ waitUntil: p => p }, () => fn(q, r));
}).listen(process.env.PORT, () => console.log('ready'));
