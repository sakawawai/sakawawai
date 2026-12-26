// Runs the app on any machine with Node. On Vercel, api/index.mjs is the entry instead.
import http from 'node:http';
import { handle, db, PORT, BASE, VER } from './app.mjs';

const server = http.createServer(handle);
server.headersTimeout = 15000; server.requestTimeout = 20000; server.listen(PORT, () => console.log(`zaffa ${VER} on ${PORT} as ${BASE}`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { server.close(async () => { await db.close(); process.exit(0); }); setTimeout(() => process.exit(0), 3000).unref(); });
