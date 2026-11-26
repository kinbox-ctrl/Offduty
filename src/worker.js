// Cloudflare Worker: serves /public as static assets and handles the sign-up API.
// Sign-ups are stored in the SIGNUPS KV namespace (key: signup:<time>:<id>).
const COMMUNITIES = ['Group Getaways', 'Solo Travellers', 'Couples Getaways', 'Creators & Influencers'];
const DESTINATIONS = ['Hills', 'Sea', 'Forests & Wildlife', 'Desert', 'Lakes & Rivers', 'Somewhere Else'];
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function community(request, env) {
  let body;
  try { body = await request.json(); } catch { body = {}; }
  const { name, mobile, community, destination, otherDestination } = body || {};
  const errors = {};
  const cleanName = String(name || '').trim();
  const cleanMobile = String(mobile || '').replace(/[\s-]/g, '');

  if (cleanName.length < 2 || cleanName.length > 80) errors.name = 'Please enter your name.';
  if (!/^(\+?91)?[6-9]\d{9}$/.test(cleanMobile)) errors.mobile = 'Enter a valid 10-digit mobile number.';
  if (!COMMUNITIES.includes(community)) errors.community = 'Choose a community.';
  if (!DESTINATIONS.includes(destination)) errors.destination = 'Choose a destination.';
  if (destination === 'Somewhere Else' && !String(otherDestination || '').trim()) {
    errors.otherDestination = 'Tell us where you would go.';
  }
  if (Object.keys(errors).length) return json({ ok: false, errors }, 400);

  const createdAt = new Date().toISOString();
  const entry = {
    name: cleanName, mobile: cleanMobile, community, destination,
    otherDestination: destination === 'Somewhere Else' ? String(otherDestination).trim().slice(0, 80) : undefined,
    createdAt,
  };
  try {
    await env.SIGNUPS.put(`signup:${createdAt}:${crypto.randomUUID()}`, JSON.stringify(entry));
  } catch (err) {
    console.error(err);
    return json({ ok: false, errors: { form: 'Something went wrong. Please try again.' } }, 500);
  }
  return json({ ok: true, message: `Welcome to OFF DUTY, ${cleanName.split(' ')[0]}.` });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/community') {
      if (request.method !== 'POST') return json({ ok: false }, 405);
      return community(request, env);
    }
    if (url.pathname === '/api/health') return json({ ok: true });
    return env.ASSETS.fetch(request);
  },
};
