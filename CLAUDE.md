# The New Critic — custom homepage

## What this is
A static homepage for `thenewcritic.com`, generated at build time by
`build.js` from the Substack RSS feed at `https://www.thenewcritic.com/feed`.
No framework, no npm dependencies — one Node script, zero `npm install`.

## Where things stand (read this before touching anything live)
- `www.thenewcritic.com` is the Substack-hosted magazine. It is NOT
  changing. All real posts, comments, likes, paywalls, and Substack's
  discovery network live there permanently. Its DNS record (a proxied
  CNAME to `target.substack-custom-domains.com`) must never be touched.
- **Switched 2026-12-21.** `thenewcritic.com/*` routes to the
  `cloudflare/worker.js` Worker (`thenewcritic`): `/`, `/about`,
  `/archive` and the build's files come from GitHub Pages
  (`https://rufusknuppel.github.io/thenewcritic-homepage/`, the
  `gh-pages` branch); every other apex path 301s to the same path on
  `www`. A second route, `www.thenewcritic.com/` (no `*`, so Substack's
  homepage only), 301s (browser cache 1 hour) to `thenewcritic.com/?from=www` so the logo/Home
  link on a post lands here (the `from=www` dodges browsers' cached
  301 from the old redirect, which would otherwise loop). `/?r=…` and
  any query on www stay on Substack (a no-`*` route doesn't match a
  query). Exact routes `www.thenewcritic.com/about` and `/archive` 301
  the same way to this build's pages (2026-12-22, for Google); the pages
  carry canonical tags, and dist/ has its own robots.txt and sitemap.xml.
  Worker routes can't match a query, so a Redirect Rule `tagged www
  home/about/archive to custom pages` (2026-12-29) 302s www `/`, `/about`
  and `/archive` when every query key starts with `utm_` (e.g.
  `?utm_campaign=profile_chips`) to the same apex path, tags kept, plus
  `&from=www`; `?r=`, `?sort=` and mixed queries stay on Substack.
  `/p/*` on www also runs the Worker (fail-open) only to add a
  tiny script so Substack's in-page logo click loads this build. The
  pages link to `/about` and `/archive` (`cleanPageLinks` in build.js);
  the Worker 301s the old `.html` addresses to them. The Redirect Rule `apex to www` is kept, **disabled**, as the
  undo. `/give*` is still the `give-redirect` Worker. Web Analytics is
  auto-installed on the zone, so `CF_WEB_ANALYTICS_TOKEN` stays empty.
- The dashboard's own API works from a signed-in dash.cloudflare.com tab
  (`fetch('/api/v4/…')`): that's how the Worker was deployed and the
  routes added, since the forms resist automation.
- The apex DNS A record points at a dead EC2 host that answers every path
  with an empty 200. It is harmless because the Redirect Rule (and, after
  the switch, the Worker route) answers before the origin is contacted.
  Do not "fix" it.
- Every post link on the generated homepage points straight to
  `https://www.thenewcritic.com/p/...` — this page is a front door, not a
  replacement reading experience.

## The big trigger (done 2026-12-21; kept as the record and the undo)
It was three
dashboard changes on the `thenewcritic.com` zone, in this order:
1. Workers & Pages → `thenewcritic` → Domains → Add Route:
   `thenewcritic.com/*` (exactly that — no leading `*.`, which would
   also capture `www` and hijack Substack). Zone `thenewcritic.com`.
   The existing `thenewcritic.com/give*` route keeps going to
   `give-redirect` because Cloudflare picks the most specific route.
2. Rules → Redirect Rules → disable (or delete) `apex to www`. Redirect
   Rules run before Workers, so while it is active the Worker never sees
   apex traffic.
3. (After 1–2 check out) Add a second Route to `thenewcritic`:
   `www.thenewcritic.com/` with NO trailing `*` — Substack's homepage
   only, so the logo/Home link on a post lands on this build. The Worker
   passes `/?r=…` and other Substack parameters through to Substack.
Apex paths the build doesn't serve 301 to the same path on `www` (not
proxied: Substack sign-in and checkout only work on `www`). Cloudflare
Web Analytics: set `CF_WEB_ANALYTICS_TOKEN` in `build.js`.
Then verify from a terminal: `/`, `/style.css`, `/essays.html` should
return the build (GitHub headers), `/p/anything` and `/feed` should 301
to `www`, `/give` should still be the custom give page, and
`www.thenewcritic.com/` must still say `x-served-by: Substack`.
Reverting is the same two steps backwards.

If `cloudflare/worker.js` changes, the Worker must be redeployed by hand:
Workers & Pages → `thenewcritic` → Edit code → paste the file → Deploy.
The deployed version is a comment-trimmed copy of the repo file; the code
is identical.

## Design
Matches the existing `thenewcritic.com/give` page exactly — that page was
provided as a real HTML file and its design system was extracted and
reused, not reinvented:
- Color tokens: `--paper:#000000`, `--surface:#060605`, `--white:#F7F6F1`,
  `--muted:#938F86`, `--faint:#5A574F`, `--line:rgba(247,246,241,0.14)`
- Fonts: Fraunces (display), Source Serif 4 (body), EB Garamond (mono/
  label use — uppercase, letter-spaced nav/footer/button text)
- The bird mark used in the nav, hero, and footer is the *exact* base64
  PNG data URI pulled from the real Give page — not a placeholder.
- Nav links (Home / Essays / Postscript / Contra / About / Give) and
  footer links (same minus Give, plus Contact) point to the real live
  paths on `www.thenewcritic.com`, mirroring the Give page's own nav.
- Reveal-on-scroll via IntersectionObserver, respects
  `prefers-reduced-motion`, copied verbatim from the Give page's script.

## Open items
- Auto-rebuild (2026-10-28): `.github/workflows/rebuild.yml` builds and
  publishes `dist/` to `gh-pages` on every push to `main`, on an hourly
  cron, and on `repository_dispatch: substack-publish`, which
  `cloudflare/feed-watch.js` (a cron-triggered Worker, deployed by hand —
  setup steps in its header) fires within a minute of a new post. Since
  then `gh-pages` is written by the workflow only: shipping is pushing
  `main`; never `git subtree push` (the histories no longer line up).
  `build.js` backfills posts Substack's posts API hasn't listed
  (`addPostsTheArchiveLags`, from the feed and the sitemap). Its post list is
  `/api/v1/posts` by cursor since `/api/v1/archive` stopped paging (2026-11-04);
  under `POSTS_FLOOR` posts the build fails and nothing publishes.
- The Cloudflare dashboard's code editor and rule forms do not cooperate
  with browser automation; dashboard changes are done by the user.

## Commands
- `npm run build` — fetches the feed, writes `dist/` (index, section
  pages, style.css, fonts, images)
- No test suite; no lint config. Keep it dependency-free if possible.

## Working in parallel (sessions, worktrees, commits)
Several Claude sessions work on this repo at once. The user routes edits
through ONE **command center** session (the `command-center` skill,
`.claude/skills/command-center/SKILL.md`; ledger at
`.claude/command-center/ledger.md`). It alone merges into and ships
`main`. Any other session is a worker: it works in its own worktree
branch, commits there, and leaves merging to the command center. The rules:
- **`main` is the integration branch, owned by one session at a time.**
  Design passes run in their own worktree on their own branch, cut from a
  *committed* `main` (if `main` is dirty, checkpoint-commit it first).
- **Commits are checkpoints; shipping is the push.** Any session may make
  local commits on its own branch at sensible checkpoints without asking.
  Only the integrator commits on `main` (merges, checkpoints). Nobody
  pushes `main` or `gh-pages`, force-pushes, or rewrites a pushed commit
  unless the user says "ship it".
- **Never touch another session's worktree or write into `main`'s files
  from a worktree.** To pick up another session's unmerged work without
  disturbing it, snapshot it read-only into a new branch (a throwaway
  `GIT_INDEX_FILE` + `write-tree` / `commit-tree`).
- **Scope each branch to files or sections.** `src/*.js` modules split
  cleanly. `style.css` doesn't: every pass appends a dated block at the
  sheet's end, so two branches collide there. Resolve by keeping both
  blocks, main's first, then check the sheet's braces balance.
- **Never hand-merge `dist/`.** `.gitattributes` marks it `merge=ours`
  (needs `git config merge.ours.driver true` once per clone); after any
  merge run `node build.js` and commit the result.
- **Merging back** (integrator, in `main`): `git merge --no-ff <branch>` →
  `node build.js` (exit 0, `FETCH OK`) → check 1280 / 1440 / 1920 and a
  phone width → commit. Then every open branch runs `git rebase main` so
  drift stays small. Remove a worktree and delete its branch once merged.
- Superseded work is kept as `archive/*` branches rather than stashes or
  loose patches.

## Files
- `build.js` — fetch + parse + render, all in one file
- `content-overrides.js` — hand-edited per-post card text (kicker, title,
  dek, author/date meta, paragraph preview), keyed by post URL slug;
  overrides whatever the feed provides
- `assets/wordmark.svg` — the wordmark (THE NEW CRITIC, letters as
  outlines), the one editable source of the name; `wordmark.js` reads it
  and hands `build.js` each word (THE, NEW, CRITIC, CRI, TIC)
- `style.css` — copied into `dist/` on build, comments stripped and its
  selectors rewritten by `css-fast.js`
- `css-fast.js` — makes the built sheet cheap to match without changing
  the cascade: gathers each selector's weight padding (`:not(template)`
  runs, `:is(*, .r…)`) into two pads at the head of its subject, and
  splits a subject that is a multi-argument `:is()` into one selector per
  argument. Write `style.css` as before; a selector it can't prove equal
  (Chrome's and Firefox's specificity caps, see its header) is left as
  written. A full-page restyle went ~123ms → ~69ms at 1440
- `cloudflare/worker.js` — the apex edge router (deployed, unrouted)
- `README.md` — how it is hosted and how to flip the apex
