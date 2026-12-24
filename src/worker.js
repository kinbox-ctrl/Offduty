// Cloudflare Worker: serves /public as static assets and handles the sign-up API.
// Sign-ups and partner enquiries are stored in the DB database (tables signups and partnerships, see schema.sql).
// The SIGNUPS KV namespace is the old store: its entries were copied across and it is no longer written to.
const COMMUNITIES = ['Founders & Entrepreneurs', 'Corporate Professionals', 'Content Creators & Influencers', 'Artists & Creatives', 'Doctors & Healthcare Professionals', 'Women Travellers', 'Students', 'Freelancers & Digital Nomads', 'Tech Professionals', 'Fitness & Wellness Enthusiasts', 'Photographers & Filmmakers', 'Others'];
const TRAVELLING = ['Solo Traveller', 'Group Traveller', 'Couple'];
const GENDERS = ['Female', 'Male', 'Non-binary', 'Prefer not to say'];
const OCCUPATIONS = ['Student', 'Working Professional', 'Business Owner', 'Freelancer', 'Creator or Artist', 'Other'];
const BUDGETS = ['Under ₹10,000', '₹10,000 – ₹14,999', '₹15,000 – ₹19,999', '₹20,000 – ₹29,999', '₹30,000 or more', "I'm flexible"];
// accepts "@name", "name" or a pasted profile link
const handle = (value, site) => String(value || '').trim().replace(site, '').replace(/^@/, '').replace(/[/?#].*$/, '');
const INSTAGRAM = /^(https?:\/\/)?(www\.)?instagram\.com\//i;
const LINKEDIN = /^(https?:\/\/)?([a-z]+\.)?linkedin\.com\/(in\/)?/i;
const FACEBOOK = /^(https?:\/\/)?([a-z-]+\.)?(facebook|fb)\.com\//i;
const DESTINATIONS = ['Hills', 'Sea', 'Forests & Wildlife', 'Desert', 'Lakes & Rivers', 'Other'];

// Returns { entry } when valid, or { error } with a message the form can show.
function readSignup(body) {
  const b = body || {};
  const name = String(b.name || '').trim();
  const phone = String(b.phone || b.mobile || '').trim();
  const digits = phone.replace(/\D/g, '');
  const other = String(b.otherDestination || '').trim().slice(0, 100);
  if (name.length < 2 || name.length > 100) return { error: 'Please enter your name.' };
  if (!/^\+?[\d ().-]+$/.test(phone) || digits.length < 10 || digits.length > 15) return { error: 'Enter a valid phone number, including the country code if needed.' };
  const age = Number(b.age);
  if (!Number.isInteger(age) || age < 10 || age > 100) return { error: 'Please enter your age in years.' };
  if (!GENDERS.includes(b.gender)) return { error: 'Please select your gender.' };
  if (!OCCUPATIONS.includes(b.occupation)) return { error: 'Please tell us what you do.' };
  const company = String(b.company || '').trim().slice(0, 120);
  const instagram = handle(b.instagram, INSTAGRAM);
  if (instagram && !/^[\w.]{1,30}$/.test(instagram)) return { error: 'Please enter a valid Instagram username.' };
  const linkedin = handle(b.linkedin, LINKEDIN);
  if (linkedin && !/^[^\s<>"]{3,100}$/.test(linkedin)) return { error: 'Please enter a valid LinkedIn username.' };
  // facebook.com/profile.php?id=123 keeps its number; any other link keeps the name after the slash
  const facebook = handle(String(b.facebook || '').replace(/profile\.php\?id=(\d+).*$/i, '$1'), FACEBOOK);
  if (facebook && !/^[^\s<>"]{3,100}$/.test(facebook)) return { error: 'Please enter a valid Facebook username or profile link.' };
  if (!instagram && !linkedin && !facebook) return { error: 'Please add at least one: Instagram, LinkedIn or Facebook.' };
  // one community or several; stored as a single comma-separated line
  const communities = [...new Set([].concat(b.community ?? []))];
  if (!communities.length || !communities.every(c => COMMUNITIES.includes(c))) return { error: 'Please choose a community.' };
  if (!TRAVELLING.includes(b.travelling)) return { error: 'Please tell us how you are travelling.' };
  // one destination or several; stored as a single comma-separated line
  const picked = [...new Set([].concat(b.destination ?? []))];
  if (!picked.length || !picked.every(d => DESTINATIONS.includes(d))) return { error: 'Please choose a destination.' };
  if (picked.includes('Other') && !other) return { error: 'Tell us where you would like to go.' };
  if (!BUDGETS.includes(b.budget)) return { error: 'Please choose a budget.' };
  return { entry: { name, phone, age, gender: b.gender, occupation: b.occupation, company: company || undefined, instagram: instagram || undefined, linkedin: linkedin || undefined, facebook: facebook || undefined,
    community: communities.join(', '), travelling: b.travelling, destination: picked.join(', '),
    otherDestination: picked.includes('Other') ? other : undefined, budget: b.budget, createdAt: new Date().toISOString() } };
}
const PARTNER_CATEGORIES = ['Hotels & Resorts', 'Property Owners', 'Creators & Influencers', 'Business & Experience Partners', 'Strategic Partnerships'];

// Partner enquiry form (/partner). Returns { entry } or { error }.
function readPartnership(body) {
  const b = body || {};
  const field = (k, max) => String(b[k] || '').trim().slice(0, max);
  const name = field('name', 100), organisation = field('organisation', 150), email = field('email', 254);
  const phone = field('phone', 25), message = field('message', 1000);
  const digits = phone.replace(/\D/g, '');
  if (!PARTNER_CATEGORIES.includes(b.category)) return { error: 'Please choose a partnership category.' };
  if (name.length < 2) return { error: 'Please enter your name.' };
  if (organisation.length < 2) return { error: 'Please enter your organisation.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Please enter a valid email address.' };
  if (!/^\+?[\d ().-]+$/.test(phone) || digits.length < 10 || digits.length > 15) return { error: 'Enter a valid phone number, including the country code if needed.' };
  if (message.length < 2) return { error: 'Please add a short message.' };
  return { entry: { category: b.category, name, organisation, email, phone, message, createdAt: new Date().toISOString() } };
}
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

// Emails a copy of a saved form to the team (MAIL_TO). The entry is already in KV,
// so a mail problem is logged and never shown to the visitor.
const LABELS = { name: 'Name', phone: 'Mobile', age: 'Age', gender: 'Gender', occupation: 'What they do', company: 'University / company',
  instagram: 'Instagram', linkedin: 'LinkedIn', facebook: 'Facebook', community: 'Community', travelling: 'Travelling as', destination: 'Destinations',
  otherDestination: 'Somewhere else', budget: 'Budget per person', category: 'Category', organisation: 'Organisation', email: 'Email', message: 'Message' };
async function notify(env, title, entry) {
  if (!env.EMAIL || !env.MAIL_FROM || !env.MAIL_TO) return;
  const lines = Object.entries(LABELS).filter(([key]) => entry[key]).map(([key, label]) => `${label}: ${entry[key]}`);
  const sent = new Date(entry.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
  try {
    await env.EMAIL.send({
      to: env.MAIL_TO,
      from: { email: env.MAIL_FROM, name: 'OFF DUTY website' },
      ...(entry.email && { replyTo: entry.email }),
      subject: `${title}: ${entry.name.replace(/\s+/g, ' ')}`,
      text: `${title}\n\n${lines.join('\n')}\n\nSent from the OFF DUTY website on ${sent} (India time).`,
    });
  } catch (err) {
    console.error('Form email failed', err);
  }
}

async function community(request, env, ctx) {
  let body;
  try { body = await request.json(); } catch { body = {}; }
  const { entry, error } = readSignup(body);
  if (error) return json({ ok: false, error }, 400);
  try {
    await save(env, 'signup', entry);
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: 'Unable to save your signup. Please try again.' }, 500);
  }
  ctx.waitUntil(notify(env, 'New community sign-up', entry));
  return json({ ok: true });
}

async function partnership(request, env, ctx) {
  let body;
  try { body = await request.json(); } catch { body = {}; }
  const { entry, error } = readPartnership(body);
  if (error) return json({ ok: false, error }, 400);
  try {
    await save(env, 'partnership', entry);
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: 'Unable to send your enquiry. Please try again.' }, 500);
  }
  ctx.waitUntil(notify(env, 'New partner enquiry', entry));
  return json({ ok: true });
}

// Where each form is kept (database tables are in schema.sql) and the columns saved for it.
const TABLES = { signup: 'signups', partnership: 'partnerships' };
const FIELDS = {
  signup: ['createdAt', 'name', 'phone', 'age', 'gender', 'occupation', 'company', 'instagram', 'linkedin', 'facebook', 'community', 'travelling', 'destination', 'otherDestination', 'budget'],
  partnership: ['createdAt', 'category', 'name', 'organisation', 'email', 'phone', 'message'],
};
function save(env, type, entry) {
  const fields = FIELDS[type];
  return env.DB.prepare(`INSERT INTO ${TABLES[type]} (${fields.join(',')}) VALUES (${fields.map(() => '?').join(',')})`).bind(...fields.map(f => entry[f] ?? null)).run();
}

// Admin panel (/admin). The password is the ADMIN_KEY secret until it is changed in the panel;
// after that it is the one kept (salted and hashed) in the settings table, and ADMIN_KEY stops working.
// Forgotten password: delete that row and ADMIN_KEY works again:
//   npx wrangler d1 execute offduty-responses --remote --command "DELETE FROM settings WHERE name='password'"
const sha = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');
function same(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length && i < b.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
// Returns nothing when the request carries the right password, or the refusal to send back.
async function refuse(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const since = Date.now() - 15 * 60 * 1000;
  const [tries, stored] = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) AS n FROM attempts WHERE ip = ? AND at > ?').bind(ip, since),
    env.DB.prepare("SELECT value FROM settings WHERE name = 'password'"),
  ]);
  if (tries.results[0].n >= 10) return json({ ok: false, error: 'Too many wrong tries. Please wait 15 minutes.' }, 429);
  const given = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
  const saved = stored.results[0]?.value;
  if (!saved && !env.ADMIN_KEY) return json({ ok: false, error: 'The admin password has not been set up yet.' }, 503);
  if (given) {
    const [salt, hash] = saved ? saved.split(':') : ['', await sha(env.ADMIN_KEY)];
    if (same(await sha(salt + given), hash)) return;
  }
  await env.DB.batch([
    env.DB.prepare('INSERT INTO attempts (ip, at) VALUES (?, ?)').bind(ip, Date.now()),
    env.DB.prepare('DELETE FROM attempts WHERE at <= ?').bind(since),
  ]);
  return json({ ok: false, error: 'That password is not right.' }, 401);
}

// One page of saved forms, newest first. ?q= searches every column, ?cursor= continues after the last row seen,
// ?limit= is 100 for the panel and up to 1000 for the spreadsheet download.
async function responses(request, env, url) {
  const refused = await refuse(request, env);
  if (refused) return refused;
  const type = url.searchParams.get('type') === 'partnership' ? 'partnership' : 'signup';
  const table = TABLES[type];
  const q = (url.searchParams.get('q') || '').trim().slice(0, 80);
  const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit'), 10) || 100, 1), 1000);
  const cursor = parseInt(url.searchParams.get('cursor'), 10) || 0;
  const pattern = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
  const match = `(${FIELDS[type].map(f => `${f} LIKE ?1 ESCAPE '\\'`).join(' OR ')})`;
  const where = [q && match, cursor && `id < ?${q ? 2 : 1}`].filter(Boolean);
  const args = [q && pattern, cursor].filter(Boolean);
  const rows = env.DB.prepare(`SELECT id, ${FIELDS[type].join(', ')} FROM ${table}${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY id DESC LIMIT ${limit}`).bind(...args);
  const total = env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table}`);
  const matching = q ? env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ${match}`).bind(pattern) : total;
  // counts are only needed with the first page
  const [found, all, some] = await env.DB.batch(cursor ? [rows] : [rows, total, matching]);
  const entries = found.results;
  return json({ ok: true, entries, cursor: entries.length === limit ? entries[entries.length - 1].id : null,
    ...(all && { total: all.results[0].n, matching: some.results[0].n }) });
}

async function changePassword(request, env) {
  const refused = await refuse(request, env);
  if (refused) return refused;
  let body;
  try { body = await request.json(); } catch { body = {}; }
  const password = String(body.password || '');
  if (!/^[\x21-\x7e]{10,100}$/.test(password)) return json({ ok: false, error: 'Use 10 to 100 letters, numbers or symbols, with no spaces.' }, 400);
  const salt = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO settings (name, value) VALUES ('password', ?) ON CONFLICT(name) DO UPDATE SET value = excluded.value").bind(`${salt}:${await sha(salt + password)}`).run();
  return json({ ok: true });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/community') {
      if (request.method !== 'POST') return json({ ok: false }, 405);
      return community(request, env, ctx);
    }
    if (url.pathname === '/api/partnership') {
      if (request.method !== 'POST') return json({ ok: false }, 405);
      return partnership(request, env, ctx);
    }
    if (url.pathname === '/api/admin/responses') {
      if (request.method !== 'GET') return json({ ok: false }, 405);
      return responses(request, env, url).catch(err => (console.error(err), json({ ok: false, error: 'Could not read the responses. Please try again.' }, 500)));
    }
    if (url.pathname === '/api/admin/password') {
      if (request.method !== 'POST') return json({ ok: false }, 405);
      return changePassword(request, env).catch(err => (console.error(err), json({ ok: false, error: 'Could not change the password. Please try again.' }, 500)));
    }
    if (url.pathname === '/api/health') return json({ ok: true });
    return env.ASSETS.fetch(request);
  },
};
