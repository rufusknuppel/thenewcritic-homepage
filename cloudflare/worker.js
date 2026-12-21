// thenewcritic.com edge router.
//
// This apex domain has two backends:
//   - GITHUB_ORIGIN: the built static homepage (this repo's dist/,
//     published to the gh-pages branch, served by GitHub Pages as a
//     project page under a /thenewcritic-homepage/ subpath).
//   - SUBSTACK_ORIGIN: www.thenewcritic.com, the real Substack-hosted
//     magazine — every post, comment, like, paywall, and Substack's own
//     discovery network lives there permanently and is not moving.
//
// On the bare domain, the build's pages (/, /about, /archive) and files
// are served from GitHub Pages. Everything else — /p/*, /subscribe,
// /feed, sign-in, comments — is 301-redirected to the same address on
// www, so readers always use Substack on its own domain.
//
// On www, only the homepage reaches this Worker (see handleWwwHome): the
// logo/Home link on a Substack post comes back to the custom homepage.
//
// Routes (zone thenewcritic.com, both to this Worker):
//   thenewcritic.com/*       — exactly that; never a leading '*', which
//                              would also catch www and all of Substack
//   www.thenewcritic.com/    — no trailing '*': the homepage only
// The Redirect Rule `apex to www` must be off, or the first route never
// sees traffic. thenewcritic.com/give* stays on the give-redirect Worker
// (the more specific route wins).
//
// Deploy: Workers & Pages -> thenewcritic -> Edit code -> paste -> Deploy.

const GITHUB_ORIGIN = 'https://rufusknuppel.github.io/thenewcritic-homepage';
const SUBSTACK_ORIGIN = 'https://www.thenewcritic.com';

// Clean addresses for the build's pages. The .html names keep working too.
const CLEAN_PAGES = {
  '/': '/index.html',
  '/about': '/about.html',
  '/about/': '/about.html',
  '/archive': '/archive.html',
  '/archive/': '/archive.html',
  '/store': '/store.html',
};

// Directories build.js copies wholesale into dist/.
const STATIC_PREFIXES = ['/fonts/', '/people/'];

// Paths worth asking GitHub Pages for: the clean pages, the copied
// directories, and any top-level file with an extension (index.html,
// style.css, favicon.svg, archive-peek.json, party-flyer.jpg, ...). That
// way a new file in dist/ is served without editing this list. A path
// GitHub doesn't have (404) falls through to Substack like any other.
function githubPathFor(pathname) {
  if (CLEAN_PAGES[pathname]) return CLEAN_PAGES[pathname];
  if (STATIC_PREFIXES.some((p) => pathname.startsWith(p))) return pathname;
  if (/^\/[^/]+\.[A-Za-z0-9]+$/.test(pathname)) return pathname;
  return null;
}

async function proxy(request, origin, pathname, search) {
  const upstream = new URL(pathname + search, origin);
  // Build the upstream request by hand rather than `new Request(upstream,
  // request)`: that form copies the incoming Host header, and Cloudflare
  // honours a Host override on subrequests to hostnames it serves — so the
  // subrequest was routed back to this same Worker and died with error
  // 1042 instead of ever reaching GitHub.
  const headers = new Headers(request.headers);
  for (const h of ['host', 'cf-connecting-ip', 'cf-ray', 'cf-visitor', 'cf-ipcountry', 'x-forwarded-proto', 'x-real-ip', 'cookie']) {
    headers.delete(h);
  }
  const method = request.method.toUpperCase();
  const res = await fetch(upstream, { method: method === 'HEAD' ? 'HEAD' : 'GET', headers, redirect: 'manual' });
  const out = new Headers(res.headers);
  out.delete('server');
  return new Response(res.body, { status: res.status, headers: out });
}

// Everything on the bare domain the build doesn't serve goes to the same
// address on www, where Substack lives. A redirect, not a proxy: Substack's
// sign-in, paid checkout and cookies only work on www, and posts shouldn't
// exist at two addresses.
function toSubstack(url) {
  return Response.redirect(SUBSTACK_ORIGIN + url.pathname + url.search, 301);
}

// www.thenewcritic.com/ — Substack's own homepage, which the masthead logo
// and Home tab on every post link to. Routed here by the exact (no '*')
// route `www.thenewcritic.com/`, so nothing else on www ever reaches this
// Worker. A bare visit, or one carrying only utm_ tags, goes to the custom
// homepage; anything with Substack's own parameters (?r= referrals, the
// post-subscribe welcome, ...) passes straight through to Substack.
const APEX_HOME = 'https://thenewcritic.com/';
function handleWwwHome(request, url) {
  const keys = [...url.searchParams.keys()];
  const onlyUtm = keys.every((k) => k.startsWith('utm_'));
  const isRead = request.method === 'GET' || request.method === 'HEAD';
  if (url.pathname === '/' && isRead && onlyUtm) {
    // 302 while it's new, so no browser remembers it if it's undone.
    // The from=www tag matters: until 2026-12-21 the bare domain 301'd to
    // www, and browsers keep that 301 for thenewcritic.com/ itself. Sending
    // them back to that exact address would loop (apex -> www -> apex);
    // a different address isn't in their cache, so it reaches this build.
    const qs = new URLSearchParams(url.search);
    qs.set('from', 'www');
    return Response.redirect(APEX_HOME + '?' + qs.toString(), 302);
  }
  return fetch(request);
}

async function handleApex(request, url) {
  const pathname = url.pathname === '' ? '/' : url.pathname;
  const isRead = request.method === 'GET' || request.method === 'HEAD';
  const ghPath = isRead ? githubPathFor(pathname) : null;
  if (ghPath) {
    // GitHub Pages serves this repo as a project page, so every file
    // actually lives one path segment down.
    const res = await proxy(request, GITHUB_ORIGIN, '/thenewcritic-homepage' + ghPath, url.search);
    if (res.status !== 404) return res;
  }
  return toSubstack(url);
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.hostname === 'www.thenewcritic.com') return handleWwwHome(request, url);
    return handleApex(request, url);
  },
};
