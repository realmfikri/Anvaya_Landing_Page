# State — 24 December 2026

## Works
- **Homepage (`index.html` → `/`)** — rebuilt around one message: "AI recruiter for Indonesia / Find the people worth calling". Sections by id: `top`, `problem`, `know`, `how`, `trust`, `fit`, `pilot`. Styling split: shared shell in `style.css`, homepage-specific in `home.css`.
- **Motion** — `backdrop.js` (contour field), `hero3d.js` + `globe.js` (three.js scenes), and real footage in `assets/film/*.mp4` (a `-s` variant is served under 900px wide). Everything is lazy, pauses off-screen, is skipped when the visitor has Save-Data on, and there is one `#motion` button that stops all of it. If three.js fails to load the still images stay in place — the page does not break.
- `hire.html` → **/hire** — unchanged in structure, but every claim about the **AI interview now carries an "In development" badge** (hero, chapter pills, assistant two, the worked example's step 2, both journey lists). Keep those badges until the interview actually ships.
- `demo.html` → **/demo** — the pilot form. Now also requires `workplace` and `role`; posts to `functions/api/demo.js`.
- `.claude/launch.json` — `landing-static` serves `dist/` on :4173. Run `npm run build` first; it serves the build output, not the source tree.
- Deployed to Cloudflare Pages (project `anvaya-landing-page`, branch `main`) via `npm run deploy:cloudflare`.

## In flight
- **`privacy.html` is an unfinished draft and is deliberately NOT shipped.** The file is in the repo, it is not in `entries` in `scripts/build-static.mjs`, and the footer links to it were removed from `index.html` and `hire.html` (and the consent line in `demo.html`). It still carries its own "a lawyer needs to review this" banner and five `<mark>` placeholders: privacy contact email, legal basis + why the IP is kept, which services store/email the form, retention period, and how to ask for access/correction/deletion. **Fill those in, get it reviewed, then re-add it to `entries` and restore the three links.**
- **The pilot form has no destination.** `wrangler pages secret list` on `anvaya-landing-page` returns an empty list: neither `SHEET_WEBHOOK_URL` nor the Resend variables are set. Visitors get a thank-you and the request only reaches the live function log, tagged `NOT_SAVED`. **Leads submitted right now are lost.** `storage/google-apps-script.gs` is the ready-made fix — its header comment is the five-minute setup.

## Next steps
- Set `SHEET_WEBHOOK_URL` (or the Resend pair) in Cloudflare, redeploy, and send one test submission end to end. This is the highest-value loose end.
- Finish and re-link the privacy notice — a public pilot form collecting names, emails and IPs without one is the wrong way round.
- Self-host three.js instead of pulling it from `unpkg.com` (see `DECISIONS.md`).
- Delete `earth-data.js` (295 KB) — nothing references it any more and it is no longer shipped.
- Consider an Indonesian version; the film is English-only and the product UI is Indonesian.
- Still open: what happens to the older Indonesian AIN Hire page at `https://anvaya.co.id/ain-hire` (a different system — see below).

## Don't be fooled by
- **`{"ok":true}` from `/api/demo` does not mean the lead was saved.** With nothing connected the function returns `ok` and logs `NOT_SAVED`. Only a row in the sheet or a mail in the inbox proves it. If a destination *is* connected and fails, the form answers 502 on purpose.
- **The Apps Script must return `{ok:true}`.** `functions/api/demo.js` treats any other reply as a failure, because the script answers HTTP 200 even when it could not save. If you change `storage/google-apps-script.gs`, redeploy it as a **new version** (Deploy > Manage deployments > edit > New version) or the live webhook keeps running the old code.
- **The 97 → 69 example on `/hire` is part real, part reconstruction, and the page says so in the `.disc` note — don't quietly delete that note.** Real: Lukman's CV score of 97, his rank, the quoted evidence line, the "not recommended to advance" outcome. Reconstructed: the interview competency split, the anchored levels behind the 55, and the 33%/67% stage weights.
- **Do not claim time saved, cost saved, accuracy, bias reduction, or market primacy anywhere.** None of it is measured. Lukman is also **not** rank 1.
- **`/ain-hire` on the apex domain is NOT this repo.** A Cloudflare Worker route `anvaya.co.id/ain-hire*` → script `ain-hire-proxy` claims the whole prefix for a different repo's Next.js app. That is why this page ships as `hire.html` → `/hire`. Other routes on the zone: `/ain-hire-mvp*`, `/ain-hire-v2*`, `/ain-hire-demo*`, `/job-portal*`.
- Any new top-level page or asset **directory** must be in the `entries` array in `scripts/build-static.mjs` or it silently won't ship. New files inside `assets/` are fine — the whole directory is copied.
- Section content is gated behind `.reveal` (`opacity:0` until IntersectionObserver adds `.in`). A headless or hidden-tab screenshot shows a black page. Force it: `document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in'))`.
- `.ev li` on `/hire` is **not** flex — bullets are absolutely positioned. It was flex once, and every `<b>` inside became its own flex item, shredding the line into columns. Don't "restore" flex there.
- Branch `agent/add-ain-hire-page` holds an **abandoned** YouTube-embed variant of `/hire`. Kept so the work isn't lost; do not merge it.
