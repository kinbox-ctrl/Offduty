import express from 'express';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const SIGNUPS = path.join(DATA_DIR, 'signups.json');

const COMMUNITIES = ['Group Getaways', 'Solo Travellers', 'Couples Getaways', 'Creators & Influencers'];
const DESTINATIONS = ['Hills', 'Sea', 'Forests & Wildlife', 'Desert', 'Lakes & Rivers', 'Somewhere Else'];

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'], maxAge: '1h' }));

async function loadSignups() {
  try { return JSON.parse(await readFile(SIGNUPS, 'utf8')); } catch { return []; }
}

// Simple write queue so concurrent signups don't clobber each other.
let writing = Promise.resolve();
function saveSignup(entry) {
  writing = writing.then(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    const all = await loadSignups();
    all.push(entry);
    await writeFile(SIGNUPS, JSON.stringify(all, null, 2));
  });
  return writing;
}

app.post('/api/community', async (req, res) => {
  const { name, mobile, community, destination, otherDestination } = req.body || {};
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
  if (Object.keys(errors).length) return res.status(400).json({ ok: false, errors });

  try {
    await saveSignup({
      name: cleanName,
      mobile: cleanMobile,
      community,
      destination,
      otherDestination: destination === 'Somewhere Else' ? String(otherDestination).trim().slice(0, 80) : undefined,
      createdAt: new Date().toISOString(),
    });
    res.json({ ok: true, message: `Welcome to OFF DUTY, ${cleanName.split(' ')[0]}.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, errors: { form: 'Something went wrong. Please try again.' } });
  }
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use((_req, res) => res.status(404).sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`OFF DUTY running → http://localhost:${PORT}`));
