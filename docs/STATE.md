# State — 24 December 2026

## Works
- **Homepage (`index.html` → `/`)** — rebuilt around one message: "AI recruiter for Indonesia / Find the people worth calling". Sections by id: `top`, `problem`, `know`, `how`, `trust`, `fit`, `pilot`. Styling split: shared shell in `style.css`, homepage-specific in `home.css`.
- **Motion** — `backdrop.js` (contour field), `hero3d.js` + `globe.js` (three.js scenes), and real footage in `assets/film/*.mp4` (a `-s` variant is served under 900px wide). Everything is lazy, pauses off-screen, is skipped when the visitor has Save-Data on, and there is one `#motion` button that stops all of it. If three.js fails to load the still images stay in place — the page does not break.
- **/hire is retired** (24 December 2026). `/hire` and `/hire.html` redirect to the homepage; the rules are in `scripts/build-static.mjs`. The page and its film are out of the repo tree; last versions are in `703f590` and `540f0bf`. See `DECISIONS.md`.
- `demo.html` → **/demo** — the pilot form. Now also requires `workplace` and `role`; posts to `functions/api/demo.js`.
- **Pilot requests are saved** (since 24 December 2026, 18:43 WIB). `SHEET_WEBHOOK_URL` is set as a production secret on the Pages project and points at `storage/google-apps-script.gs`, deployed as a web app on the Google Sheet "Anvaya pilot requests". Tested end to end: a request sent through the live `/demo` form arrived as a row. The Sheet, the script and the notification emails belong to one Google account; ask Fikri which one (this repo is public, so it is not written here, and neither is the webhook URL).
- `.claude/launch.json` — `landing-static` serves `dist/` on :4173. Run `npm run build` first; it serves the build output, not the source tree.
- Deployed to Cloudflare Pages (project `anvaya-landing-page`, branch `main`) via `npm run deploy:cloudflare`.

## In flight
- **`privacy.html` is an unfinished draft and is deliberately NOT shipped.** The file is in the repo, it is not in `entries` in `scripts/build-static.mjs`, and the footer links to it were removed from `index.html` (and the consent line in `demo.html`). It still carries its own "a lawyer needs to review this" banner and five `<mark>` placeholders: privacy contact email, legal basis + why the IP is kept, which services store/email the form (now known: Cloudflare, Google Sheets, Apps Script and Gmail), how long website logs are kept (form details: 12 months, already written in), and how to ask for access/correction/deletion. **Fill those in, get it reviewed, then re-add it to `entries` and restore the links.**

## Next steps
- Delete the `TEST - please ignore` row from the Sheet once real requests come in.
- Finish and re-link the privacy notice — a public pilot form collecting names, emails and IPs without one is the wrong way round.
- Self-host three.js instead of pulling it from `unpkg.com` (see `DECISIONS.md`).
- Delete `earth-data.js` (295 KB) — nothing references it any more and it is no longer shipped.
- Consider an Indonesian version of the site.
- Still open: what happens to the older Indonesian AIN Hire page at `https://anvaya.co.id/ain-hire` (a different system — see below).

## Don't be fooled by
- **`{"ok":true}` from `/api/demo` does not mean the lead was saved.** If `SHEET_WEBHOOK_URL` ever goes missing the function still returns `ok` and only logs `NOT_SAVED`. Only a row in the sheet or a mail in the inbox proves it. Requests sent before 18:43 WIB on 24 December 2026 were not saved. If a destination *is* connected and fails, the form answers 502 on purpose.
- **The Apps Script must return `{ok:true}`.** `functions/api/demo.js` treats any other reply as a failure, because the script answers HTTP 200 even when it could not save. If you change `storage/google-apps-script.gs`, redeploy it as a **new version** (Deploy > Manage deployments > edit > New version) or the live webhook keeps running the old code.
- **Do not claim time saved, cost saved, accuracy, bias reduction, or market primacy anywhere.** None of it is measured.
- **`/ain-hire` on the apex domain is NOT this repo.** A Cloudflare Worker route `anvaya.co.id/ain-hire*` → script `ain-hire-proxy` claims the whole prefix for a different repo's Next.js app. Other routes on the zone: `/ain-hire-mvp*`, `/ain-hire-v2*`, `/ain-hire-demo*`, `/job-portal*`.
- Any new top-level page or asset **directory** must be in the `entries` array in `scripts/build-static.mjs` or it silently won't ship. New files inside `assets/` are fine — the whole directory is copied.
- Section content is gated behind `.reveal` (`opacity:0` until IntersectionObserver adds `.in`). A headless or hidden-tab screenshot shows a black page. Force it: `document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in'))`.
- Branch `agent/add-ain-hire-page` holds an **abandoned** YouTube-embed variant of `/hire`. Kept so the work isn't lost; do not merge it.
