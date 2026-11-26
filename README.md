# OFF DUTY — The Mountain Escape

Premium black / orange / white rebuild of the OFF DUTY site on Node + Express.

```
npm install
npm start        # http://localhost:3000
npm run dev      # auto-restart on changes
```

- `server.js` — Express server, static files, `POST /api/community` (validates and saves sign-ups to `data/signups.json`).
- `public/` — `index.html`, `styles.css`, `app.js`.
- Photos are loaded from the original OFF DUTY site URLs; copy them into `public/img/` and update the paths to self-host.

## Cloudflare

The live site runs as a Cloudflare Worker (`src/worker.js` + `wrangler.jsonc`): `public/` is served as static assets and sign-ups go to the `SIGNUPS` KV namespace.

```
npm run cf:dev      # local Worker preview
npm run cf:deploy   # deploy
npx wrangler kv key list --binding SIGNUPS --remote   # see sign-ups
```
