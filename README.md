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
