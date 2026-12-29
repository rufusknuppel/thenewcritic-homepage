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
//   www.thenewcritic.com/?*  — the homepage with a query (utm tags)
//   www.thenewcritic.com/about, www.thenewcritic.com/archive — exact,
//   ...and /about?*, /archive?* for the same pages with a query,
//                              301 to this build's pages (handleWwwMoved)
//   www.thenewcritic.com/p/* — posts, for the logo click (see
//                              handleWwwPage); fail-open, so if the
//                              Worker can't run, Substack answers as usual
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
  const isRead = request.method === 'GET' || request.method === 'HEAD';
  if (url.pathname === '/' && isRead && onlyUtm(url)) {
    // A 301, so search engines list thenewcritic.com instead of Substack's
    // homepage ("Yes let's do that", 2026-12-22), but one browsers keep for
    // an hour only, so undoing it in Cloudflare takes effect quickly.
    // The from=www tag matters: until 2026-12-21 the bare domain 301'd to
    // www, and browsers keep that 301 for thenewcritic.com/ itself. Sending
    // them back to that exact address would loop (apex -> www -> apex);
    // a different address isn't in their cache, so it reaches this build.
    const qs = new URLSearchParams(url.search);
    qs.set('from', 'www');
    return movedHere(APEX_HOME + '?' + qs.toString());
  }
  return fetch(request);
}

// Moved for good (301), remembered by browsers for an hour (see above).
function movedHere(location) {
  return new Response(null, { status: 301, headers: { location, 'cache-control': 'public, max-age=3600' } });
}

// www.thenewcritic.com/about and /archive — Substack's own About and
// Archive, replaced by this build's. Exact routes (no '*'), so /about?x or
// /archive?sort=new stay on Substack. Same from=www tag as the homepage:
// browsers may still hold the old apex 301s for /about and /archive.
const WWW_MOVED = { '/about': 'about', '/archive': 'archive' };
function handleWwwMoved(request, url) {
  const isRead = request.method === 'GET' || request.method === 'HEAD';
  if (!isRead || !onlyUtm(url)) return fetch(request);
  const qs = new URLSearchParams(url.search);
  qs.set('from', 'www');
  return movedHere(APEX_HOME + WWW_MOVED[url.pathname] + '?' + qs.toString());
}

// A link Substack or a newsletter tags for tracking (?utm_campaign=…) is
// still a link to the page; anything else in the query (?r= referrals,
// ?sort=new, the post-subscribe welcome) is Substack's own and stays there.
// Routes without '*' don't match a query at all, so the `…/?*`,
// `…/about?*` and `…/archive?*` routes bring tagged links here.
function onlyUtm(url) {
  return [...url.searchParams.keys()].every((k) => k.startsWith('utm_'));
}

// www.thenewcritic.com/p/* — Substack's post pages, routed here only so
// the masthead logo leads home. Substack's page is a single-page app: a
// click on its logo changes the address in the page without loading
// www.thenewcritic.com/ from the network, so the route above never sees
// it. This adds one small script to the post's HTML that catches a plain
// left-click on any link to this site's "/", "/about" or "/archive" (no
// query) and loads this build's page instead. Nothing else in the page or the request is
// touched; anything that isn't an HTML page passes through untouched.
const HOME_CLICK_SCRIPT = `<script>(function(){addEventListener('click',function(e){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a||(a.target&&a.target!=='_self'))return;var u=new URL(a.href,location.href);var p={'/':'','/about':'about','/archive':'archive'}[u.pathname];if(u.host!==location.host||p===undefined||u.search)return;e.preventDefault();e.stopImmediatePropagation();location.href='${APEX_HOME}'+p+'?from=www';},true);})();</script>`;
async function handleWwwPage(request) {
  const res = await fetch(request);
  const type = res.headers.get('content-type') || '';
  if (request.method !== 'GET' || !type.includes('text/html')) return res;
  return new HTMLRewriter()
    .on('head', { element(el) { el.append(HOME_CLICK_SCRIPT, { html: true }); } })
    .transform(res);
}

// The pages' old .html addresses, sent to the clean ones so the address bar
// reads thenewcritic.com/about. (The fragment, #section=… etc., is kept by
// the browser across the redirect.)
const CLEAN_REDIRECTS = { '/index.html': '/', '/about.html': '/about', '/archive.html': '/archive' };

async function handleApex(request, url) {
  const pathname = url.pathname === '' ? '/' : url.pathname;
  if (CLEAN_REDIRECTS[pathname]) {
    return Response.redirect('https://thenewcritic.com' + CLEAN_REDIRECTS[pathname] + url.search, 301);
  }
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
    if (url.hostname === 'www.thenewcritic.com') {
      if (url.pathname === '/') return handleWwwHome(request, url);
      if (WWW_MOVED[url.pathname]) return handleWwwMoved(request, url);
      return handleWwwPage(request);
    }
    return handleApex(request, url);
  },
};
