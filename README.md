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

The live site runs as a Cloudflare Worker (`src/worker.js` + `wrangler.jsonc`): `public/` is served as static assets and sign-ups go to the `SIGNUPS` KV namespace. Each saved form is also emailed to `MAIL_TO` (set in `wrangler.jsonc`).

```
npm run cf:dev      # local Worker preview
npm run cf:deploy   # deploy
npx wrangler kv key list --binding SIGNUPS --remote   # see sign-ups
```

## Step inside (look-around viewer)

`public/explore.js` renders wide photos in `public/pano/` as a drag-to-look view (WebGL). To add a place, put a wide panorama in `public/pano/<id>.jpg` plus a 240x160 thumbnail `t-<id>.jpg`, then add an entry to `PLACES` at the top of `explore.js` (`arc` = degrees the photo spans; use 360 for a full equirectangular panorama).

The current panoramas are from Wikimedia Commons under CC BY / CC BY-SA licences. Each view shows its photographer and licence with a link to the source; keep that credit line if you keep the photos.
