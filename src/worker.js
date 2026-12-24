// Cloudflare Worker: serves /public as static assets and handles the sign-up API.
// Sign-ups are stored in the SIGNUPS KV namespace (key: signup:<time>:<id>);
// partner enquiries go in the same namespace (key: partnership:<time>:<id>).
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
    await env.SIGNUPS.put(`signup:${entry.createdAt}:${crypto.randomUUID()}`, JSON.stringify(entry));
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
    await env.SIGNUPS.put(`partnership:${entry.createdAt}:${crypto.randomUUID()}`, JSON.stringify(entry));
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: 'Unable to send your enquiry. Please try again.' }, 500);
  }
  ctx.waitUntil(notify(env, 'New partner enquiry', entry));
  return json({ ok: true });
}

// Admin panel (/admin): hands out the saved forms, a page at a time, to whoever holds the ADMIN_KEY secret.
// The key is set with "wrangler secret put ADMIN_KEY" and is never in the code or the repository.
async function sameKey(given, real) {
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([given, real].map(v => crypto.subtle.digest('SHA-256', enc.encode(v))));
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
async function responses(request, env, url) {
  if (!env.ADMIN_KEY) return json({ ok: false, error: 'The admin key has not been set up yet.' }, 503);
  const given = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
  if (!given || !(await sameKey(given, env.ADMIN_KEY))) return json({ ok: false, error: 'That key is not right.' }, 401);
  const type = url.searchParams.get('type') === 'partnership' ? 'partnership' : 'signup';
  // 400 a page keeps each request well inside the Worker's per-request storage limit
  const page = await env.SIGNUPS.list({ prefix: `${type}:`, limit: 400, cursor: url.searchParams.get('cursor') || undefined });
  const entries = (await Promise.all(page.keys.map(k => env.SIGNUPS.get(k.name, 'json')))).filter(Boolean);
  return json({ ok: true, entries, cursor: page.list_complete ? null : page.cursor });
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
      return responses(request, env, url);
    }
    if (url.pathname === '/api/health') return json({ ok: true });
    return env.ASSETS.fetch(request);
  },
};
