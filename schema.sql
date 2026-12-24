-- Form responses and admin settings (Cloudflare D1 database "offduty-responses").
-- Apply with: npx wrangler d1 execute offduty-responses --remote --file schema.sql
CREATE TABLE IF NOT EXISTS signups (
  id INTEGER PRIMARY KEY AUTOINCREMENT, createdAt TEXT NOT NULL, name TEXT, phone TEXT, age INTEGER, gender TEXT, occupation TEXT, company TEXT,
  instagram TEXT, linkedin TEXT, facebook TEXT, community TEXT, travelling TEXT, destination TEXT, otherDestination TEXT, budget TEXT,
  ref TEXT UNIQUE -- only for entries copied from the old store, so a copy can never be made twice
);
CREATE TABLE IF NOT EXISTS partnerships (
  id INTEGER PRIMARY KEY AUTOINCREMENT, createdAt TEXT NOT NULL, category TEXT, name TEXT, organisation TEXT, email TEXT, phone TEXT, message TEXT,
  ref TEXT UNIQUE
);
-- 'password' holds the admin password as "salt:hash" once it has been changed in the panel
CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);
-- wrong admin password tries, to slow down guessing
CREATE TABLE IF NOT EXISTS attempts (ip TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS attempts_ip_at ON attempts (ip, at);
