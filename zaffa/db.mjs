// One store, two engines: a SQLite file by default, Postgres when DATABASE_URL is set. Both take the same SQL with ? placeholders.
const TABLES = `
CREATE TABLE IF NOT EXISTS invites(id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, key TEXT NOT NULL, data TEXT NOT NULL, paid INTEGER NOT NULL DEFAULT 0, views INTEGER NOT NULL DEFAULT 0, gone INTEGER NOT NULL DEFAULT 0, ref TEXT, created BIGINT NOT NULL, updated BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS rsvps(id SERIAL_ID, invite TEXT NOT NULL REFERENCES invites(id) ON DELETE CASCADE, name TEXT NOT NULL, status TEXT NOT NULL, count INTEGER NOT NULL, note TEXT, created BIGINT NOT NULL);
CREATE INDEX IF NOT EXISTS ri ON rsvps(invite);
CREATE TABLE IF NOT EXISTS payments(txn TEXT PRIMARY KEY, invite TEXT, status TEXT, gross DOUBLE PRECISION, fee DOUBLE PRECISION, currency TEXT, created BIGINT);
CREATE INDEX IF NOT EXISTS pi ON payments(invite);
CREATE TABLE IF NOT EXISTS messages(id SERIAL_ID, contact TEXT, body TEXT, created BIGINT);
CREATE TABLE IF NOT EXISTS stats(day TEXT, ev TEXT, n INTEGER, PRIMARY KEY(day, ev));
CREATE TABLE IF NOT EXISTS limits(k TEXT, hour INTEGER, n INTEGER, PRIMARY KEY(k, hour));
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS aliases(slug TEXT PRIMARY KEY, invite TEXT NOT NULL);`;
const tidy = v => v.map(x => (typeof x === 'string' ? x.replaceAll('\0', '') : x ?? null));

async function sqlite(dir) {
  const { DatabaseSync } = await import('node:sqlite'), fs = await import('node:fs'), path = await import('node:path');
  fs.mkdirSync(dir, { recursive: true }); const db = new DatabaseSync(path.join(dir, 'zaffa.db')), made = new Map();
  db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;' + TABLES.replaceAll('SERIAL_ID', 'INTEGER PRIMARY KEY'));
  const st = s => made.get(s) || made.set(s, db.prepare(s)).get(s);
  return { all: async (s, ...v) => st(s).all(...tidy(v)), get: async (s, ...v) => st(s).get(...tidy(v)), run: async (s, ...v) => Number(st(s).run(...tidy(v)).changes), close: async () => db.close() };
}

async function postgres(url) {
  const { default: pg } = await import('pg'); pg.types.setTypeParser(20, Number); // bigint: times and counts, far below 2^53
  const pool = new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 5000, connectionTimeoutMillis: 10000 }); pool.on('error', e => console.error('db idle', e.message));
  if (process.env.VERCEL) (await import('@vercel/functions')).attachDatabasePool(pool); // lets idle connections close before the function is frozen
  let ready; const start = () => (ready ||= pool.query('SELECT pg_advisory_xact_lock(910100);' + TABLES.replaceAll('SERIAL_ID', 'BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY')).catch(e => { ready = null; throw e; }));
  const ask = async (s, v) => { await start(); let i = 0; return pool.query(s.replace(/\?/g, () => '$' + ++i), tidy(v)); };
  return { all: async (s, ...v) => (await ask(s, v)).rows, get: async (s, ...v) => (await ask(s, v)).rows[0], run: async (s, ...v) => (await ask(s, v)).rowCount, close: () => pool.end() };
}

export const open = (url, dir) => (url ? postgres(url) : sqlite(dir));
export const taken = e => e?.code === '23505' || /UNIQUE constraint/.test(e?.message || ''); // someone else already has that value
