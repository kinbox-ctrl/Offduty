// Cloudflare Worker: serves /public as static assets and handles the sign-up API.
// Sign-ups are stored in the SIGNUPS KV namespace (key: signup:<time>:<id>);
// partner enquiries go in the same namespace (key: partnership:<time>:<id>).
const COMMUNITIES = ['Founders & Entrepreneurs', 'Corporate Professionals', 'Content Creators & Influencers', 'Artists & Creatives', 'Doctors & Healthcare Professionals', 'Women Travellers', 'Students', 'Freelancers & Digital Nomads', 'Tech Professionals', 'Fitness & Wellness Enthusiasts', 'Photographers & Filmmakers', 'Others'];
const TRAVELLING = ['Solo Traveller', 'Group Travellers', 'Couples'];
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
  // one community or several; stored as a single comma-separated line
  const communities = [...new Set([].concat(b.community ?? []))];
  if (!communities.length || !communities.every(c => COMMUNITIES.includes(c))) return { error: 'Please choose a community.' };
  if (!TRAVELLING.includes(b.travelling)) return { error: 'Please tell us how you are travelling.' };
  // one destination or several; stored as a single comma-separated line
  const picked = [...new Set([].concat(b.destination ?? []))];
  if (!picked.length || !picked.every(d => DESTINATIONS.includes(d))) return { error: 'Please choose a destination.' };
  if (picked.includes('Other') && !other) return { error: 'Tell us where you would like to go.' };
  return { entry: { name, phone, community: communities.join(', '), travelling: b.travelling, destination: picked.join(', '),
    otherDestination: picked.includes('Other') ? other : undefined, createdAt: new Date().toISOString() } };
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

async function community(request, env) {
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
  return json({ ok: true });
}

async function partnership(request, env) {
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
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/community') {
      if (request.method !== 'POST') return json({ ok: false }, 405);
      return community(request, env);
    }
    if (url.pathname === '/api/partnership') {
      if (request.method !== 'POST') return json({ ok: false }, 405);
      return partnership(request, env);
    }
    if (url.pathname === '/api/health') return json({ ok: true });
    return env.ASSETS.fetch(request);
  },
};
