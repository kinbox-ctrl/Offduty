import express from 'express';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const SIGNUPS = path.join(DATA_DIR, 'signups.json');
const PARTNERSHIPS = path.join(DATA_DIR, 'partnerships.json');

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

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'], maxAge: 0 }));

async function loadList(file) {
  try { return JSON.parse(await readFile(file, 'utf8')); } catch { return []; }
}

// Simple write queue so concurrent signups don't clobber each other.
let writing = Promise.resolve();
function append(file, entry) {
  const job = writing.then(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    const all = await loadList(file);
    all.push(entry);
    await writeFile(file, JSON.stringify(all, null, 2));
  });
  writing = job.catch(() => {});
  return job;
}

app.post('/api/community', async (req, res) => {
  const { entry, error } = readSignup(req.body);
  if (error) return res.status(400).json({ ok: false, error });
  try {
    await append(SIGNUPS, entry);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Unable to save your signup. Please try again.' });
  }
});

app.post('/api/partnership', async (req, res) => {
  const { entry, error } = readPartnership(req.body);
  if (error) return res.status(400).json({ ok: false, error });
  try {
    await append(PARTNERSHIPS, entry);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Unable to send your enquiry. Please try again.' });
  }
});

// Admin panel (/admin). The live site keeps forms in a Cloudflare database and checks a real password;
// this is a stand-in for the local preview only, answering in the same shape from the JSON files.
let adminKey = process.env.ADMIN_KEY || 'local-preview';
const allowed = (req, res) => {
  res.set('Cache-Control', 'no-store');
  if ((req.get('Authorization') || '').replace(/^Bearer /, '') === adminKey) return true;
  res.status(401).json({ ok: false, error: 'That password is not right.' });
};
app.get('/api/admin/responses', async (req, res) => {
  if (!allowed(req, res)) return;
  const all = (await loadList(req.query.type === 'partnership' ? PARTNERSHIPS : SIGNUPS)).map((entry, i) => ({ id: i + 1, ...entry })).reverse();
  const q = String(req.query.q || '').trim().toLowerCase();
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 1000);
  const cursor = parseInt(req.query.cursor, 10) || 0;
  const matching = q ? all.filter(entry => Object.values(entry).some(v => String(v).toLowerCase().includes(q))) : all;
  const entries = matching.filter(entry => !cursor || entry.id < cursor).slice(0, limit);
  res.json({ ok: true, entries, cursor: entries.length === limit ? entries[entries.length - 1].id : null, ...(!cursor && { total: all.length, matching: matching.length }) });
});
app.post('/api/admin/password', (req, res) => {
  if (!allowed(req, res)) return;
  const password = String(req.body?.password || '');
  if (!/^[\x21-\x7e]{10,100}$/.test(password)) return res.status(400).json({ ok: false, error: 'Use 10 to 100 letters, numbers or symbols, with no spaces.' });
  adminKey = password; // forgotten again when the preview server restarts
  res.json({ ok: true });
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use((_req, res) => res.status(404).sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`OFF DUTY running → http://localhost:${PORT}`));
