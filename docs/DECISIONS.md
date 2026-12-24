# Decisions

Append-only, newest first. Record the *why*, not the *what*.

## 2026-12-24 — Pilot requests go to a Google Sheet, not Resend
`SHEET_WEBHOOK_URL` is the one configured destination. The Resend path in `functions/api/demo.js` still works but has no keys.

**Why:** the Sheet costs nothing, keeps a list the founders can read without a tool, and the same script sends the notification email. Resend would send the email but keep no list.

**Accepted cost:** the web app has to be open to "Anyone" for the form to reach it, so whoever has the URL can add rows. That is why it is a Cloudflare secret and never goes in this public repo.

**Reversible:** yes. Set `RESEND_API_KEY` and `NOTIFY_EMAIL`, remove `SHEET_WEBHOOK_URL`, redeploy. If the URL leaks: archive the deployment in Apps Script, make a new one, replace the secret, redeploy.

## 2026-12-24 — Retire the `/hire` page and its film
`hire.html`, `assets/ain-hire-promo.mp4` and its poster are out of the site. `/hire` and `/hire.html` redirect to the homepage.

**Why:** the page was one product among several. The site now covers one product, AIN, so a separate "AIN Hire" page gave visitors two names for the same thing.

**Reversible:** yes. The last version is in commit `703f590`. The redirects are temporary (302), so browsers will not remember them if the page comes back.

## 2026-12-24 — Ship the AI-recruiter homepage, but hold the privacy notice back
`feature/ai-recruiter-home` landed in full except `privacy.html`, which is dropped from `entries` in `scripts/build-static.mjs` and unlinked from `index.html`, `hire.html` and `demo.html`.

**Why:** the page carries its own banner saying a lawyer must review it before the site is published, and five unfilled placeholders (contact email, legal basis, processors, retention, data-subject rights). Publishing it would put "add email address" on a public privacy notice — worse than having none, because it reads as negligence rather than as absence. The rest of the branch was verified good and there was no reason to hold it hostage to that one file.

**Rejected:** shipping it with the draft banner visible (the banner is an internal note, not a disclosure); deleting the file (the draft is a decent skeleton and the work would be redone).

**Reversible:** yes, in one commit — fill the placeholders, re-add `'privacy.html'` to `entries`, restore the three links. Until then the pilot form collects names, emails and IPs with no published notice, which is a real gap, not a tidy state.

## 2026-12-24 — three.js comes from unpkg, and that contradicts an earlier decision
`main.js` lazy-loads `https://unpkg.com/three@0.160.0/build/three.min.js` for the globe and hero scenes.

**Why it stands for now:** the load is deferred until the section is near the viewport, and failure is handled — `quiet()` logs and the still images stay. So it costs nothing on first paint and cannot break the page.

**Why it is still wrong:** the August decision below self-hosted the film specifically so the page makes zero third-party requests while it argues for data governance. This reintroduces one, on every visit that scrolls, with no SRI hash — so unpkg can serve arbitrary code into the page. Self-host `three.min.js` in `assets/` and pin it.

**Reversible:** yes, trivially — vendor the file and change one URL.

## 2026-08-23 — Self-host the film instead of embedding YouTube
The AIN Hire page carries a 1:41 product film. We ship it as `assets/ain-hire-promo.mp4` served from our own origin, not as a YouTube embed.

**Why:** the page makes a governance argument (consent records, deletion, "humans decide"). Handing every visitor to a third-party tracker on the same page undercuts it. Self-hosting means the page makes **zero** third-party requests. `preload="none"` behind a poster facade keeps the 22 MB off the initial load, so the cost is paid only by visitors who actually press play.

**Rejected:** a click-to-play YouTube facade (still hands off to Google on click, and chapter deep-links depend on their player); a video CDN (another vendor and bill for one file).

**Reversible:** yes, cheaply — swap the `<video>` for an iframe. Note that 22 MB sits under Cloudflare Pages' 25 MB per-file limit but leaves little headroom; a longer or higher-bitrate cut will need a different home.

## 2026-08-23 — Abandon the YouTube-embed variant on `agent/add-ain-hire-page`
An earlier build of this page (branch `agent/add-ain-hire-page`, commits `0511459` and `71f7b3e`) used a YouTube embed and a different section order. `redesign/hire-page` was rebuilt from `main` rather than layered on top of it, and that rebuild is what shipped.

**Why:** the two diverged too far to reconcile line by line, and the rebuild is the version we want. The branch is kept, unmerged, so the work is recoverable rather than deleted.

**Reversible:** the branch still exists; nothing was force-pushed.

## 2026-08-23 — Make the AIN People card a link, not a card with a link inside
`index.html`'s platform grid card for AIN People became an `<a>` wrapping the whole card, which required `.prod{display:block}` in `style.css`.

**Why:** the whole card is the target users aim at. A small link inside a large clickable-looking card is the worse affordance. `display:block` is needed because an anchor is inline by default and the grid item collapsed without it — don't remove it.

**Reversible:** yes, trivially.

## 2026-08-15 — Ship the page at `/hire`, not `/ain-hire`
See `docs/STATE.md` → "Don't be fooled by". A Cloudflare Worker route `anvaya.co.id/ain-hire*` → script `ain-hire-proxy` already claims that whole prefix for a different repo's Next.js app.

**Why:** the route match is prefix-wide, so `/ain-hire-anything` never reaches Pages. `/hire` is the shortest path that is actually free.

**Reversible:** only by changing the zone's Worker routes, which would break the other app. Treat as fixed.
