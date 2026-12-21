// THE ARCHIVE'S INDEX (2026-10-23 — "I want the archive to look like this, with three columns though"; build.js
// renderArchivePage, style.css THE ARCHIVE AN INDEX): the field narrows the index — a title, a writer, a tag — the
// letters and the sections left empty going with their titles; the cards' deep links narrow it too (#author=, #topic=
// fill the field with the name; #section= keeps that section alone) or land on their title (#post=). (The head over it
// — the name, the band — is src/front-head.js.)
(function () {
  var de = document.documentElement;
  var band = document.querySelector('main.has-mega .op-band');
  var arc = document.querySelector('.arc');
  var items = arc ? [].slice.call(arc.querySelectorAll('.arc-ix-item')) : [];
  if (!items.length) return;
  // (each entry's title again at the head of its opened stack, larger and broken over lines — "Split title up over multiple
  // lines make another 25% bigger ... after sufficient hover, the title should disappear, a space should open and then whole
  // title/meta/dek stack should fade in", 2026-12-18: style.css THE OPENED STACK FADES IN WHOLE)
  items.forEach(function (r) {
    var t = r.querySelector('.arc-ix-title'), sl = r.querySelector('.arc-ix-more__slide');
    if (!t || !sl || sl.querySelector('.arc-ix-big')) return;
    var big = document.createElement('span'); big.className = 'arc-ix-big'; big.textContent = (function vis(n) { // (only what shows: a contra's title holds its post's own title hidden beside its subject)
      if (n.nodeType === 3) return n.nodeValue;
      if (n.nodeType !== 1 || (n !== t && getComputedStyle(n).display === 'none')) return '';
      return [].map.call(n.childNodes, vis).join('');
    })(t).replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim(); // (no soft hyphens: the stack's own breaks are its lines')
    sl.insertBefore(big, sl.firstChild);
  });
  var grps = [].slice.call(arc.querySelectorAll('.arc-ix-grp'));
  var secs = [].slice.call(arc.querySelectorAll('.arc-ix-sec'));
  var none = arc.querySelector('.arc-none');
  var search = arc.querySelector('.arc-search'), clear = arc.querySelector('.arc-clear');
  var count = arc.querySelector('.arc-count');
  var tagAs = [].slice.call(arc.querySelectorAll('.arc-ix-tag, .arc-cat'));
  var readHash = function () {
    var hp = {};
    location.hash.slice(1).split('&').forEach(function (kv) {
      var eq = kv.indexOf('=');
      if (eq > 0) hp[kv.slice(0, eq)] = decodeURIComponent(kv.slice(eq + 1));
    });
    return hp;
  };
  var textOf = function (r) {
    // (the meta and dek opened under the hand not searched: build.js .arc-ix-more)
    if (r.__t == null) r.__t = [r.getAttribute('data-title'), [].map.call(r.querySelectorAll(':scope > :not(.arc-ix-more)'), function (c) { return c.textContent; }).join(' '), r.getAttribute('data-author'),
      r.getAttribute('data-kicker'), r.getAttribute('data-section')].join(' ').replace(/­/g, '').replace(/[‘’]/g, "'").toLowerCase();
    return r.__t;
  };
  // (what is left, in words, for a reader that hears it — "Ninety-six pieces", "Nothing matches “zzz”")
  var ONES = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
    'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var inWords = function (n) { return n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '') : String(n); };
  var say = function (n, words) {
    if (!count) return;
    var t = !n ? 'nothing' + (words ? ' matches “' + words + '”' : '')
      : inWords(n) + (n === 1 ? ' piece' : ' pieces') + (words ? ' matching “' + words + '”' : '');
    count.textContent = t.charAt(0).toUpperCase() + t.slice(1);
  };
  var writerNames = {};
  [].forEach.call(arc.querySelectorAll('.arc-who__w'), function (b) { writerNames[b.getAttribute('data-name').toLowerCase()] = 1; });
  var afterFilter = [];
  var applyFilter = function () {
    var hp = readHash();
    var sec = (hp.section || '').toLowerCase(), topic = (hp.topic || '').toLowerCase();
    var typed = search ? search.value.trim() : '';
    var words = typed.replace(/[‘’]/g, "'").toLowerCase().split(/\s+/).filter(Boolean);
    // (a writer's whole name in the field — pressed in the writers' column, on their tag, or typed — keeps their essays
    // and contras alone, the postscripts they sat down for out: "Postscripts shouldn't be listed under writers for Elan,
    // Tessa, and Rufus", 2026-10-24)
    var who = writerNames[typed.toLowerCase()] ? typed.toLowerCase() : '';
    var shown = 0;
    items.forEach(function (r) {
      // (a category keeps the posts whose kicker names it, alone or joined by & — "Arts & Letters" under Arts and under
      // Letters; a card's whole kicker still keeps its own: build.js THE CATEGORIES UNDER THE SEARCH)
      var k = r.getAttribute('data-kicker') || '';
      // (every contra filed under Arts and under Culture as well, its own kicker — Music, Books… — kept: "File all the
      // contras under arts & culture", 2026-12-18)
      // (the kicker's topics as build.js reads them from its phrase — "The Culture of Sex" under Culture and under Sex)
      var cats = (r.getAttribute('data-cats') || '').split('|');
      if (r.getAttribute('data-section') === 'contra') cats.push('arts', 'culture');
      var on = (!sec || r.getAttribute('data-section') === sec) && (!topic || k === topic || cats.indexOf(topic) > -1);
      if (on && who) on = /^(essays|contra)$/.test(r.getAttribute('data-section'))
        && (r.getAttribute('data-author') || '').split(/\s*(?:&|,|\band\b)\s*/).some(function (n) { return n.trim() === who; });
      else if (on) for (var w = 0; w < words.length; w++) if (textOf(r).indexOf(words[w]) < 0) { on = false; break; }
      r.hidden = !on;
      if (on) shown++;
    });
    grps.forEach(function (g) { g.hidden = !g.querySelector('.arc-ix-item:not([hidden])'); });
    secs.forEach(function (s) { s.hidden = !s.querySelector('.arc-ix-item:not([hidden])'); });
    // (the first entry shown under a section's name stands as far below it as it does when opened, whether it is or not —
    // "I like the spacing in the above photo being standard between setion titles and first entries", 2026-12-18; style.css
    // THE FIRST ENTRY'S ROOM UNDER ITS SECTION. Not under a contra's tag, which keeps its own spacing)
    items.forEach(function (r) { r.classList.remove('is-lead'); });
    secs.forEach(function (s) {
      var f = s.querySelector('.arc-ix-item:not([hidden])');
      if (f && !f.parentNode.querySelector('.arc-ix-grp__tag')) f.classList.add('is-lead');
    });
    say(shown, typed);
    if (clear) clear.hidden = !(sec || topic || words.length);
    tagAs.forEach(function (t) { var v = t.getAttribute('data-v'), k = t.getAttribute('data-kind'); var on = (k === 'section' ? sec : topic) === v; t.classList.toggle('is-on', on); if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    if (none) none.hidden = shown > 0;
    // (nothing left: the index's columns go and the line stands where Essays stood — style.css NOTHING WHERE ESSAYS STANDS)
    arc.classList.toggle('is-empty', !shown);
    afterFilter.forEach(function (f) { f(); });
  };
  // (a writer's or a tag's link fills the field with the name, as the reader would have typed it)
  var fromHash = function () {
    var hp = readHash();
    // (a tag's link is a tag of its own here since — the tags under the field — and keeps its kind alone)
    var name = hp.author || '';
    // (a link's name set as the writer's own, capitals and all — a lowercased one from an older link put back as the
    // index writes it: a writer in the writers' column, else the byline it matches)
    if (name) {
      var low = name.toLowerCase(), as = null;
      [].forEach.call(arc.querySelectorAll('.arc-who__w, .arc-ix-by'), function (e) { var t = e.textContent.trim(); if (!as && t.toLowerCase() === low) as = t; });
      if (as) name = as;
    }
    if (search && name) search.value = name;
  };


  // THE LANDING: a named title in the middle of the room under the band
  var findRow = arc.querySelector('.arc-find-row');
  var bandH = function () { return band ? band.getBoundingClientRect().height : 0; };
  var target = null;
  var land = function () {
    if (!target) return;
    // (under the band and the search's row pinned under it)
    // (only where it stands over the list: from 1024 it is the side column, the window's height, and the landing stood just under the window — "take the user to the entry's position", 2026-11-04)
    var r = target.getBoundingClientRect(), fq = findRow && findRow.getBoundingClientRect();
    var top = bandH() + (fq && fq.right > r.left && fq.left < r.right ? findRow.offsetHeight : 0), room = de.clientHeight - top;
    window.scrollTo({ top: Math.max(0, window.pageYOffset + r.top - top - Math.max(0, (room - r.height) / 2)), behavior: 'instant' });
  };
  var arcMain = arc.querySelector('.arc-main') || arc;
  var toHead = function () {
    var y = window.pageYOffset + arcMain.getBoundingClientRect().top - bandH() + 4;
    if (window.pageYOffset > y + 0.5) window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
  };
  var hp0 = readHash();
  if (hp0.post) items.forEach(function (r) { if (r.getAttribute('data-slug') === hp0.post) target = r; });
  if (target) target.classList.add('is-target');
  fromHash();
  applyFilter();
  if (target) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    var tries = 0, settle = setInterval(function () { dispatchEvent(new Event('newcritic:lay')); land(); if (++tries >= 8) clearInterval(settle); }, 250);
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { clearInterval(settle); }, { once: true, passive: true }); });
    land();
  }
  addEventListener('hashchange', function () {
    if (target) target.classList.remove('is-target');
    target = null; fromHash(); applyFilter(); toHead();
  });
  if (search) {
    search.addEventListener('input', function () { applyFilter(); toHead(); });
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { search.value = ''; applyFilter(); search.blur(); }
      if (e.key === 'Enter') e.preventDefault();
    });
  }
  if (clear) clear.addEventListener('click', function () {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    if (search) search.value = '';
    applyFilter(); toHead();
  });

  // (a tag pressed keeps its kind alone — a section, a tag, or one of each — and pressed again lets it go; the field's
  // words kept)
  tagAs.forEach(function (t) {
    t.addEventListener('click', function (e) {
      e.preventDefault();
      // (Writers in the sections' line goes to the writers' list — "Add a line above the topics in search", 2026-12-17)
      if (t.getAttribute('data-kind') === 'who') { var wl = arc.querySelector('.arc-who'); if (wl) wl.scrollIntoView({ block: 'start' }); return; }
      var hp = readHash(), k = t.getAttribute('data-kind'), v = t.getAttribute('data-v');
      if (hp[k] === v) delete hp[k]; else hp[k] = v;
      delete hp.post; delete hp.sort;
      var h = Object.keys(hp).map(function (q) { return q + '=' + encodeURIComponent(hp[q]); }).join('&');
      try { history.replaceState(null, '', location.pathname + location.search + (h ? '#' + h : '')); } catch (er) { location.hash = h; }
      if (target) { target.classList.remove('is-target'); target = null; }
      applyFilter(); toHead();
    });
  });

  // THE SIDE COLUMNS ON THE WINDOW'S MIDDLE FROM THE FIRST LOOK (2026-10-23 — "search should look vertically centered
  // on inital load"): the two side columns are the window's height less the band, centred in themselves, so while the
  // head still stands over them (before they pin) their middles hang below the window's room; lifted half the head's
  // height still showing, the search stands on the middle of what is seen, and settle home as they pin
  // (style.css THE SIDE COLUMNS LIFTED)
  // (no longer lifted since: the page opens at the band, and lifted as the big name came back in over them the columns'
  // tops slid under it — "I just want the content of the columns to stay in place and not scroll under the top when the
  // top wordmark is revealed", 2026-12-16: the columns now come down with the page, as the list does)
  arcMain.style.setProperty('--arc-lift', '0px');

  // THE ESSAYS' WRITERS (2026-10-24 — "When someone clicks the name of the author should be a filter on the search
  // function"): a writer pressed puts the name in the search, as typed, and the index narrows to them; pressed again,
  // or another typed over it, lets it go (build.js renderArchivePage)
  var whos = [].slice.call(arc.querySelectorAll('.arc-who__w'));
  var markWho = function () {
    var v = search ? search.value.trim().toLowerCase() : '';
    whos.forEach(function (b) { var on = b.getAttribute('data-name').toLowerCase() === v; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  };
  whos.forEach(function (b) {
    b.addEventListener('click', function () {
      if (!search) return;
      var n = b.getAttribute('data-name');
      search.value = search.value.trim().toLowerCase() === n.toLowerCase() ? '' : n;
      if (target) { target.classList.remove('is-target'); target = null; }
      applyFilter(); markWho(); toHead();
    });
  });
  if (search) { search.addEventListener('input', markWho); search.addEventListener('keyup', markWho); }
  // (the writers narrowed with the index to those whose essays and contras still stand in it, the column gone when none do —
  // "Writers list should also shrink on search", 2026-10-24)
  var whoCol = arc.querySelector('.arc-who');
  var shrinkWho = function () {
    var left = {};
    items.forEach(function (r) {
      if (r.hidden || (r.getAttribute('data-section') !== 'essays' && r.getAttribute('data-section') !== 'contra')) return;
      (r.getAttribute('data-author') || '').split(/\s*(?:&|,|\band\b)\s*/).forEach(function (n) { if (n.trim()) left[n.trim()] = 1; });
    });
    // (a writer pressed — or typed whole — stands alone, a co-writer of theirs out of it: "When a writer is clicked for a
    // filter, their name should be the only one displayed in the writer list", 2026-10-24)
    var v = search ? search.value.trim().toLowerCase() : '';
    var one = whos.some(function (b) { return b.getAttribute('data-name').toLowerCase() === v; });
    var any = false;
    whos.forEach(function (b) { var nm = b.getAttribute('data-name').toLowerCase(); var on = one ? nm === v : !!left[nm]; b.parentNode.hidden = !on; any = any || on; });
    if (whoCol) whoCol.hidden = !any;
  };
  afterFilter.push(shrinkWho);
  shrinkWho();
  if (clear) clear.addEventListener('click', markWho);

  // THE SEARCH'S RULE 27 PAST ITS WORDS (2026-11-07 — "Make search rule 27px longer than search on either side only"):
  // the words typed (or Search, before) measured in a hidden twin of their face, and the rule drawn that wide and 27 more
  // either side (style.css, --arc-find-tw), never past the column's 27
  var findBox = search && search.closest('.arc-find');
  if (findBox) {
    var twin = document.createElement('span');
    twin.setAttribute('aria-hidden', 'true');
    twin.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;pointer-events:none';
    document.body.appendChild(twin);
    var fitFindRule = function () {
      var c = getComputedStyle(search, search.value ? null : '::placeholder');
      ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontStretch', 'letterSpacing', 'textTransform', 'fontFeatureSettings', 'fontVariant'].forEach(function (p) { twin.style[p] = c[p]; });
      twin.textContent = search.value || search.placeholder || '';
      var ls = parseFloat(c.letterSpacing) || 0;
      var w = Math.min(Math.max(0, twin.getBoundingClientRect().width - ls), search.clientWidth);
      findBox.style.setProperty('--arc-find-tw', w.toFixed(2) + 'px');
    };
    afterFilter.push(fitFindRule);
    search.addEventListener('input', fitFindRule);
    addEventListener('resize', fitFindRule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitFindRule);
    fitFindRule();
  }
  markWho();

  // (the writer's tag beside a title pressed puts the writer in the search, as their name in the writers' column does,
  // and the link to the post is not followed — "I want to be able to move my mouse, hover the tag with the author name,
  // click on that name and have the filter applied", 2026-10-24)
  items.forEach(function (r) {
    var by = r.querySelector('.arc-ix-by');
    if (!by) return;
    by.addEventListener('click', function (e) {
      if (!search || !by.textContent.trim() || !matchMedia('(min-width: 1024px) and (hover: hover)').matches) return;
      e.preventDefault(); e.stopPropagation();
      var n = by.textContent.trim();
      search.value = search.value.trim().toLowerCase() === n.toLowerCase() ? '' : n;
      if (target) { target.classList.remove('is-target'); target = null; }
      applyFilter(); markWho(); toHead();
    });
  });

  // THE POST'S OPENING IN THE RIGHT COLUMN (2026-10-24 — "On hover, I want the right column to fill with a body text
  // preview of the post, set 54px from top bottom and sides"; no date in it since — "Remove the date from the preview
  // column"): a hand on an entry, or the keys on it, fills the right column with its opening paragraphs (build.js
  // renderArchivePage); the paragraphs that would run past the column's foot dropped and the one crossing it cut at its
  // last whole line with an ellipsis, as the front page's previews are; it stays till another entry takes its place
  // (style.css THE POST'S OPENING IN THE RIGHT COLUMN)
  var peek = arc.querySelector('.arc-peek'), peekData = null, peekWant = null, peekPart = false;
  // THE TITLE OPENED AFTER A MOMENT (2026-12-17 — "Make the hover movement gentler on archive only, waiting for a second
  // before expanding list to show meta/dek"): a title held under the hand a second opens its meta and dek (is-open, style.css
  // THE POST OPENED UNDER THE HAND), a hand passing over opens nothing, and leaving closes it gently (is-closing)
  // (the right column's opening changed in the same moment, in the same motion — "have body and expansion appear together
  // all in one motion", 2026-12-17: onOpen, below)
  // (open while its opening stands in the right column, shut only as another takes its place — "Should stay unfurled while
  // body text is there", 2026-12-17: openNow, which the right column's own changes call too, showTop below)
  var onOpen = [], openItem = null;
  var shutItem = function (r) {
    if (!r.classList.contains('is-open')) return;
    r.classList.remove('is-open', 'is-given'); r.classList.add('is-closing');
    clearTimeout(r.__shutT);
    // (the room let go when its own closing has ended, not on a clock — "Sometimes on close there's a small stutter in the
    // post rows", 2026-12-18: a busy frame started the closing late and the clock cut it off short of shut; the clock kept
    // only as a backstop)
    var m = r.querySelector('.arc-ix-more');
    var done = function () {
      clearTimeout(r.__shutT);
      if (m) { m.removeEventListener('animationend', end); m.removeEventListener('transitionend', end); }
      if (!r.classList.contains('is-closing')) return; // (opened again meanwhile: its room is the opening's now)
      r.classList.remove('is-closing', 'is-swap-out');
      if (m) { m.style.transition = m.style.height = m.style.overflow = m.style.marginTop = ''; }
    };
    var end = function (e) { if (e.target === m && (/^arc-ix-shut/.test(e.animationName || '') || e.propertyName === 'height')) done(); };
    if (m) { m.addEventListener('animationend', end); m.addEventListener('transitionend', end); }
    r.__shutT = setTimeout(done, 900);
  };
  // (no cascade as a title over the hand shuts — "Cascade effects happens when selecting the next post below, because then
  // mouse hovers over the following post", 2026-12-17: the page scrolled up as the room above closes, so the title opened
  // stays under the hand; where the page can't scroll up that far, the next title waits till the hand has moved 10px
  // from where it stood when this one opened)
  var px = -1, py = -1, lockX = -1, lockY = -1;
  document.addEventListener('mousemove', function (e) { px = e.clientX; py = e.clientY; }, { passive: true });
  // (the page scrolled by just what the room closing above moves the opened title in the page — its place in the document,
  // not on the screen — so the reader's own scrolling adds to it rather than being pulled back, and the list doesn't slide
  // up under a reader scrolling down as the room above closes: "Page is skipping around", then "Scrolling down while a title
  // above you closes still slides the list up", 2026-12-19; a new hold ends the last)
  var holdGen = 0;
  var hold = function (r) {
    var docOf = function () { return r.getBoundingClientRect().top + (window.pageYOffset || 0); };
    var doc0 = docOf(), comp = 0, t0 = performance.now(), moved = 0, gen = ++holdGen;
    var step = function () {
      if (gen !== holdGen) return;
      var dd = docOf() - doc0, now = performance.now();
      if (Math.abs(dd - comp) >= 0.5) {
        window.scrollBy({ top: dd - comp, behavior: 'instant' });
        comp = dd; moved = now;
      }
      // (held while the rows move, not for a set time from the opening: the new opening's fitting can hold the page a
      // moment — "sometimes on archive things move slightly on hover", 2026-12-18: up to 1.2s for the move to start, 250ms
      // of stillness to end)
      if (now - t0 < 2000 && (moved ? now - moved < 250 : now - t0 < 1200)) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  // (a title opened by the page itself — the top one as a search, a topic or a writer narrows the list, or the page opens —
  // stands open at once, its meta and dek already there, and the one it replaces shut at once: "When I set a filter or
  // click a writer I'd like the unfurl of meta and dek to be already applied to the top post", 2026-12-18; is-given, kept
  // till it shuts: style.css THE TOP TITLE OPEN AT ONCE)
  // (the opened title's growth, as much as 20% (15% at first; "Have titles grow even more, like 20%") but no more than its column's width allows, so a long title grows less or
  // not at all rather than run past the column — "Have titles grow more, except for ones that would overflow",
  // 2026-12-18: style.css THE OPENED TITLE GROWN, --grow)
  // (50% since — "Make expanded titles 50% bigger", 2026-12-18 — and the room the grown title takes over and under it given
  // to it, --grow-pad on the entry, so it doesn't crowd the title over it or its meta: style.css THE OPENED TITLE'S ROOM)
  var GROW = 1.5;
  var growOf = function (r) {
    var t = r.querySelector('.arc-ix-title'), box = r.closest('.arc-ix');
    if (!t || !box) return;
    var cs = getComputedStyle(box);
    var room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    // (no scaling since — the stack's own larger title takes the title's place: style.css THE OPENED STACK FADES IN WHOLE;
    // the shut title's height given to the entry, --lh, for the stack to lie over it)
    void room; void GROW;
    t.style.setProperty('--grow', '1');
    r.style.setProperty('--grow-pad', '0px');
    if (!r.classList.contains('is-open') && !r.classList.contains('is-closing')) r.style.setProperty('--lh', t.getBoundingClientRect().height + 'px');
  };
  var openNow = function (r, byHand) {
    var prev = openItem;
    growOf(r);
    if (!byHand) {
      if (prev && prev !== r) {
        clearTimeout(prev.__shutT);
        prev.classList.remove('is-open', 'is-closing', 'is-swap', 'is-swap-out', 'is-given');
        var pm = prev.querySelector('.arc-ix-more');
        if (pm) pm.style.transition = pm.style.height = pm.style.overflow = pm.style.marginTop = '';
      }
      openItem = r;
      if (r.classList.contains('is-open') && !r.classList.contains('is-closing')) return;
      clearTimeout(r.__shutT);
      r.classList.remove('is-closing', 'is-swap', 'is-swap-out');
      r.classList.add('is-given');
      var rm = r.querySelector('.arc-ix-more');
      if (rm) rm.style.transition = rm.style.height = rm.style.overflow = rm.style.marginTop = '';
      r.classList.add('is-open');
      return;
    }
    if (prev && prev !== r) {
      shutItem(prev);
      if (byHand && (prev.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_FOLLOWING)) hold(r);
    }
    if (byHand) { lockX = px; lockY = py; }
    openItem = r;
    if (r.classList.contains('is-open')) return;
    clearTimeout(r.__shutT);
    // (opening as another shuts, it waits for that one's words to fade so the two rooms move together — "why do elements
    // below move down before moving back up?", 2026-12-18: style.css THE HAND-OVER IN STEP)
    var swap = !!(prev && prev !== r && prev.classList.contains('is-closing'));
    r.classList.toggle('is-swap', swap);
    r.classList.remove('is-closing'); r.classList.add('is-open');
    // (the two rooms' heights set and moved by the one transition, the shutting one's down as the opening one's up, so the
    // list under them only ever moves one way: a grid row's 0fr–1fr doesn't grow as it shrinks, and two of them in step
    // still left a dip)
    if (swap) {
      var a = prev.querySelector('.arc-ix-more'), b = r.querySelector('.arc-ix-more');
      if (a && b) {
        // (the opening room's height measured to the fraction, not scrollHeight's whole pixel, so the list under the two
        // rooms doesn't wobble the odd part-pixel as it settles — "Still seeing a tiny wobble sometimes on lower posts on
        // archive hovers", 2026-12-18)
        var ha = a.getBoundingClientRect().height, hb = b.getBoundingClientRect().height;
        var la = getComputedStyle(prev).getPropertyValue('--lh') || '0px', lb = getComputedStyle(r).getPropertyValue('--lh') || '0px';
        [a, b].forEach(function (m) { m.style.transition = 'none'; m.style.overflow = 'hidden'; });
        a.style.height = ha + 'px'; b.style.height = '0px';
        a.style.marginTop = 'calc(-1 * ' + la + ')'; b.style.marginTop = '0px';
        prev.classList.add('is-swap-out');
        void a.offsetHeight;
        [a, b].forEach(function (m) { m.style.transition = 'height 260ms cubic-bezier(0.4, 0, 0.2, 1) 160ms, margin-top 260ms cubic-bezier(0.4, 0, 0.2, 1) 160ms'; });
        a.style.height = '0px'; b.style.height = hb + 'px';
        a.style.marginTop = '0px'; b.style.marginTop = 'calc(-1 * ' + lb + ')';
        // (the opening room let go to its own height when its move has ended — the shutting one lets itself go, shutItem)
        var fin = function () {
          clearTimeout(b.__swapT); b.removeEventListener('transitionend', onEnd);
          if (r.classList.contains('is-open')) { b.style.transition = b.style.height = b.style.overflow = b.style.marginTop = ''; }
        };
        var onEnd = function (e) { if (e.target === b && e.propertyName === 'height') fin(); };
        clearTimeout(b.__swapT);
        b.addEventListener('transitionend', onEnd);
        b.__swapT = setTimeout(fin, 900);
      }
    }
  };
  items.forEach(function (r) {
    var openT = 0;
    var open = function (wait) {
      clearTimeout(openT);
      openT = setTimeout(function () {
        openNow(r, true);
        onOpen.forEach(function (f) { f(r); });
      }, wait);
    };
    // (the second counted from the hand's own moving on the title, not from its coming under a still hand: a title closing
    // above draws the list up under the hand, and each title it then lands on had opened in turn, a cascade down the list
    // — so a title the list slides under the hand waits for the hand to move, 2026-12-17)
    // (300ms since — "The meta/dek reveal happens too slowly", then "I'd like it to hapeen after .3 seconds", 2026-12-17)
    var waiting = false;
    r.addEventListener('mousemove', function (e) {
      if (lockX >= 0) { if (Math.abs(e.clientX - lockX) + Math.abs(e.clientY - lockY) < 10) return; lockX = lockY = -1; }
      if (!waiting && openItem !== r) { waiting = true; open(300); }
    });
    r.addEventListener('mouseleave', function () { waiting = false; clearTimeout(openT); });
    r.addEventListener('focus', function () { open(0); });
  });
  // (the opened title's date and dek no way into the post — only its title, and its writer into the search: "Want no
  // pointer on date or dek", 2026-12-18)
  arc.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('.arc-ix-more');
    if (m && !e.target.closest('.arc-ix-meta__by, .arc-ix-meta__topic, .arc-ix-big')) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // (a topic in a title's opened meta pressed narrows the list to it, as the search's topics do, and pressed again lets it
  // go — "have topics hover too", 2026-12-18)
  arc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.arc-ix-meta__topic');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var hp = readHash(), v = b.getAttribute('data-v');
    if (hp.topic === v) delete hp.topic; else hp.topic = v;
    delete hp.post; delete hp.sort;
    var h = Object.keys(hp).map(function (q) { return q + '=' + encodeURIComponent(hp[q]); }).join('&');
    try { history.replaceState(null, '', location.pathname + location.search + (h ? '#' + h : '')); } catch (er) { location.hash = h; }
    if (target) { target.classList.remove('is-target'); target = null; }
    applyFilter(); toHead();
  }, true);
  // (a writer in a title's opened meta pressed fills the search with them, as the preview's and the writers' column's names
  // do, instead of following the title's link — "Author should hover so that writer can be selected", 2026-12-17)
  arc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.arc-ix-meta__by');
    if (!b || !search) return;
    e.preventDefault(); e.stopPropagation();
    var n = b.getAttribute('data-name');
    search.value = search.value.trim().toLowerCase() === n.toLowerCase() ? '' : n;
    if (target) { target.classList.remove('is-target'); target = null; }
    applyFilter(); markWho(); toHead();
  }, true);
  if (peek && peek.getAttribute('data-src') && window.fetch) {
    var peekBody = peek.querySelector('.arc-peek__body'), peekAt = null;
    // (the entry's author and date over its opening, a rule between — "On archive have Author/Date in a section above the
    // body preview", "Separated by rule", 2026-11-06: read from the entry's own by and on; style.css THE AUTHOR AND DATE
    // OVER THE OPENING)
    var peekHead = document.createElement('div');
    peekHead.className = 'arc-peek__head';
    peek.insertBefore(peekHead, peekBody);
    // THE COVER IN DUOTONE BEHIND THE OPENING (2026-12-18 — "Make the background of the body text preview on the archive a
    // duotone version of the cover image"): the post's cover filling the column under its opening, its tones mapped from a
    // deep ink in the shadows to a light ink blue in the lights (an SVG filter, #arc-duo; ink, not teal — "Or an ink blue
    // duotone rather than teal"; dark, its words cream on it — "Darken the image so that the text pops", 2026-12-18:
    // .has-duo on the boxes while a cover shows); two layers, the new cover faded in over the old once it has loaded. style.css THE COVER IN DUOTONE
    var duoSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    duoSvg.setAttribute('aria-hidden', 'true'); duoSvg.setAttribute('width', '0'); duoSvg.setAttribute('height', '0');
    duoSvg.style.position = 'absolute';
    duoSvg.innerHTML = '<filter id="arc-duo" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/>'
      + '<feComponentTransfer><feFuncR type="table" tableValues="0.0471 0.2431"/><feFuncG type="table" tableValues="0.0902 0.3529"/><feFuncB type="table" tableValues="0.1176 0.4235"/></feComponentTransfer></filter>';
    document.body.appendChild(duoSvg);
    // (the cover across both side boxes, the search's and the opening's — "Split it across search and body preview",
    // 2026-12-18; as one picture at first, each its own sliver since: duoPlace)
    var findRow = arc.querySelector('.arc-find-row');
    var sides = [peek].concat(findRow ? [findRow] : []);
    // (the middle column kept to its own cream and charcoal — it had the cover in teal for a while: "Have the center column be
    // teal duotone", then "Set middle column back to normal coloring without teal and charcoal text", 2026-12-18)
    var boxes = sides;
    var mk = function (box) { var e = document.createElement('span'); e.className = 'arc-peek__duo'; e.setAttribute('aria-hidden', 'true'); box.insertBefore(e, box.firstChild); return e; };
    var duoSets = [boxes.map(mk), boxes.map(mk), boxes.map(mk)], duoOn = -1, duoSrc = '', duoDim = null;
    // (each layer over its box's cream only, not the gutters the cream leaves at its sides: the box's ground is a gradient
    // drawn calc(100% - n) wide from an x offset, so the layer takes that offset on its left and the rest of n on its right)
    var duoFit = function (e) {
      var c = getComputedStyle(e.parentNode), l = parseFloat(c.backgroundPositionX) || 0;
      var m = /calc\(100% - ([\d.]+)px\)/.exec(c.backgroundSize || '');
      e.style.left = l + 'px'; e.style.right = (m ? Math.max(0, parseFloat(m[1]) - l) : 0) + 'px';
    };
    // (each side box its own sliver of the cover, the liveliest two the picture has, rather than one picture split across
    // both with its middle under the list — "Choose interesting parts of the image for the two columns", "Slivers",
    // 2026-12-18: the cover read small on a canvas, its busiest windows of the box's shape found by their edges, anywhere
    // across and down, the two best that don't overlap much, the left one to the left box; a cover the canvas can't read
    // (no CORS) cut at a third in from either side)
    var duoCut = null;
    var duoPick = function (src, done) {
      var im = new Image(), out = null;
      im.crossOrigin = 'anonymous';
      im.onload = function () {
        try {
          var W = 96, H = Math.max(1, Math.round(W * im.naturalHeight / im.naturalWidth));
          var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
          var cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, W, H);
          var px = cx.getImageData(0, 0, W, H).data, lum = new Float32Array(W * H), sat = new Float64Array((W + 1) * (H + 1));
          for (var i = 0; i < W * H; i++) lum[i] = 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2];
          // (a blank border round the cover — white, black or a flat colour, a strip on one side or a frame on all four —
          // found and left out: a line of the grid is border while every cell in it is within a little of the colour of the
          // cover's outermost line, and the line just inside it goes too, the seam the shrinking blurred; never more than a
          // fifth off any side — "Don't include borders", 2026-12-18)
          var flat = function (a0, step, n, ref) {
            for (var j = 0; j < n; j++) { var q = (a0 + j * step) * 4; if (Math.abs(px[q] - ref[0]) > 22 || Math.abs(px[q + 1] - ref[1]) > 22 || Math.abs(px[q + 2] - ref[2]) > 22) return false; }
            return true;
          };
          var mean = function (a0, step, n) {
            var m = [0, 0, 0];
            for (var j = 0; j < n; j++) { var q = (a0 + j * step) * 4; m[0] += px[q]; m[1] += px[q + 1]; m[2] += px[q + 2]; }
            return [m[0] / n, m[1] / n, m[2] / n];
          };
          var trim = function (line, n, lim) { // line(t) -> [start, step, count] of the t-th line in from that side
            var L = line(0), ref = mean(L[0], L[1], L[2]), t = 0;
            while (t < lim) { L = line(t); if (!flat(L[0], L[1], L[2], ref)) break; t++; }
            return t ? Math.min(lim, t + 1) : 0;
          };
          var mx = Math.floor(W / 5), my = Math.floor(H / 5);
          var gy0 = trim(function (t) { return [t * W, 1, W]; }, W, my);
          var gy1 = H - trim(function (t) { return [(H - 1 - t) * W, 1, W]; }, W, my);
          var gx0 = trim(function (t) { return [t, W, H]; }, H, mx);
          var gx1 = W - trim(function (t) { return [W - 1 - t, W, H]; }, H, mx);
          // (each cell's edge strength, inside the picture only, summed into a table so any window's total is four reads)
          for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
            var g = (x > gx0 && x < gx1 - 1 && y > gy0 && y < gy1 - 1) ? Math.abs(lum[y * W + x + 1] - lum[y * W + x - 1]) + Math.abs(lum[(y + 1) * W + x] - lum[(y - 1) * W + x]) : 0;
            sat[(y + 1) * (W + 1) + x + 1] = g + sat[y * (W + 1) + x + 1] + sat[(y + 1) * (W + 1) + x] - sat[y * (W + 1) + x];
          }
          out = { W: W, H: H, sat: sat, box: [gx0, gy0, gx1, gy1] };
        } catch (er) { out = null; }
        done(out);
      };
      im.onerror = function () { done(null); };
      im.src = src;
    };
    // (the best window nw × nh on the grid inside the picture's own box, given as its middle, a fraction of the cover across
    // and down; a second one kept off the first: its score cut by how much of it the first covers)
    var duoBest = function (c, nw, nh, avoid) {
      var W = c.W, H = c.H, t = c.sat, b = c.box, best = -1, bx = b[0], by = b[1];
      nw = Math.max(1, Math.min(b[2] - b[0], Math.round(nw))); nh = Math.max(1, Math.min(b[3] - b[1], Math.round(nh)));
      for (var y = b[1]; y + nh <= b[3]; y++) for (var x = b[0]; x + nw <= b[2]; x++) {
        var v = t[(y + nh) * (W + 1) + x + nw] - t[y * (W + 1) + x + nw] - t[(y + nh) * (W + 1) + x] + t[y * (W + 1) + x];
        if (avoid) {
          var ox = Math.max(0, Math.min(x + nw, avoid.x + nw) - Math.max(x, avoid.x)), oy = Math.max(0, Math.min(y + nh, avoid.y + nh) - Math.max(y, avoid.y));
          v *= 1 - 0.95 * (ox * oy) / (nw * nh);
        }
        if (v > best) { best = v; bx = x; by = y; }
      }
      return { x: bx, y: by, cx: (bx + nw / 2) / W, cy: (by + nh / 2) / H };
    };
    var duoHand = null;
    // (the two slivers one picture again — "Have there be continuity between the slivers", 2026-12-18: drawn at one scale
    // and one height, the search's box the left part of a window and the opening's the part straight after it, as if the
    // list between them were laid over the picture's seam; the window the liveliest of its shape inside the picture's
    // border, or the one round the middle of the two hand picks)
    var duoPlace = function (set) {
      if (!duoDim) return;
      set.forEach(duoFit);
      var rs = set.map(function (e) { return e.getBoundingClientRect(); });
      var iw = duoDim[0], ih = duoDim[1];
      if (rs.some(function (r) { return !r.width || !r.height; })) return;
      var b = duoCut ? [duoCut.box[0] / duoCut.W, duoCut.box[1] / duoCut.H, duoCut.box[2] / duoCut.W, duoCut.box[3] / duoCut.H] : [0.02, 0.02, 0.98, 0.98];
      if (duoHand && duoHand[2]) b = [0.005, 0.005, 0.995, 0.995]; // (the hand pick's whole cover, its dark ground no border: build.js COVER_SLIVERS)
      var cw = iw * (b[2] - b[0]), ch = ih * (b[3] - b[1]);
      var ord = rs.map(function (r, i) { return i; }).sort(function (i, j) { return rs[i].left - rs[j].left; });
      var top = Math.min.apply(null, rs.map(function (r) { return r.top; }));
      var span = 0, tall = 0;
      rs.forEach(function (r) { span += r.width; tall = Math.max(tall, r.top - top + r.height); });
      // (as large as fills the tallest box and both widths together, a hair over — never zoomed past that but for the
      // hair: "don't zoom too aggressively")
      var k = Math.max(span / cw, tall / ch) * 1.02;
      var vw = span / k, vh = tall / k, cx, cy;
      if (duoHand) { cx = duoHand[0]; cy = duoHand[1]; }
      else if (duoCut) { var pk = duoBest(duoCut, duoCut.W * vw / iw, duoCut.H * vh / ih, null); cx = pk.cx; cy = pk.cy; }
      else { cx = 0.5; cy = 0.5; }
      // (a cover too narrow for the two parts to stand apart zoomed in, up to a quarter, till a gap of 4% of its width opens
      // between them — "On covers too narrow to separate", answered "Zoom in a little", 2026-12-18)
      if (ord.length === 2) {
        // (as much as the subject's box, centred on it, and the other box at the cover's far edge need, with 2% between)
        var uw = iw * (b[2] - b[0]), sx0 = cx * iw, far = Math.max(sx0 - b[0] * iw, b[2] * iw - sx0) - uw * 0.02;
        var bS = rs[ord[sx0 >= (b[0] + b[2]) / 2 * iw ? 1 : 0]].width, bO = span - bS;
        var need = far > 0 ? (bS / 2 + bO) / far : Infinity;
        if (need > k) { k = Math.min(k * 1.25, need); vw = span / k; vh = tall / k; }
      }
      var x0 = Math.min(Math.max(cx * iw - vw / 2, b[0] * iw), b[2] * iw - vw), y0 = Math.min(Math.max(cy * ih - vh / 2, b[1] * ih), b[3] * ih - vh);
      var w = iw * k, h = ih * k, run = 0;
      // (each box its own part of the cover since, not one window cut down the middle — "Don't have the slivers overlap at
      // all on archive", then "One face split across both boxes", 2026-12-18: the subject, the hand pick's or the found
      // one's centre, whole in the box on its side, and the other box as far from it as the cover goes, so no face or thing
      // is cut between the two; the one scale still, so they read as one picture's parts)
      var xs = null;
      if (ord.length === 2) {
        var lo = b[0] * iw, hi = b[2] * iw, wl = rs[ord[0]].width / k, wr = rs[ord[1]].width / k, sx = cx * iw;
        var gp = (hi - lo) * 0.02; // (the subject's box moved off the other, not the other slid over it, where they'd meet)
        var clampX = function (x, ww) { return Math.min(Math.max(x, lo), hi - ww); };
        if (sx >= (lo + hi) / 2) {
          var xr = clampX(sx - wr / 2, wr), xl = lo;
          if (xl + wl + gp > xr) { xr = Math.min(hi - wr, xl + wl + gp); }
          xs = [xl, xr];
        } else {
          var xl2 = clampX(sx - wl / 2, wl), xr2 = hi - wr;
          if (xl2 + wl + gp > xr2) { xl2 = Math.max(lo, xr2 - gp - wl); }
          xs = [xl2, xr2];
        }
      }
      ord.forEach(function (i, n) {
        var r = rs[i], e = set[i];
        var xp = xs ? xs[n] * k : x0 * k + run;
        e.style.backgroundSize = w.toFixed(1) + 'px ' + h.toFixed(1) + 'px';
        e.style.backgroundPosition = (-xp).toFixed(1) + 'px ' + (-(y0 * k + (r.top - top))).toFixed(1) + 'px';
        run += r.width;
      });
    };
    // (placed again as the window changes size — the boxes do too)
    var duoRT = 0;
    addEventListener('resize', function () { clearTimeout(duoRT); duoRT = setTimeout(function () { if (duoOn >= 0) duoPlace(duoSets[duoOn]); }, 60); });
    var duoPeek = function (src, hand) {
      if ((src || '') === duoSrc) return;
      duoSrc = src || '';
      if (!src) { duoSets.forEach(function (set) { set.forEach(function (e) { e.classList.remove('is-on'); }); }); duoOn = -1; boxes.forEach(function (bx) { bx.classList.remove('has-duo'); }); if (peekBody) { clearTimeout(peekFadeT); peekBody.classList.remove('is-fading'); } return; }
      var im = new Image();
      im.crossOrigin = 'anonymous'; // (the same fetch as duoPick's, so the picture is loaded once)
      var go = function () {
        if (duoSrc !== src) return;
        duoPick(src, function (cut) {
          if (duoSrc !== src) return;
          // (three layers taken in turn: the new cover faded in on top, over the last one, which stays whole under it, so the
          // boxes never thin to their cream midway — "Want transition between image backgrounds to be slightly smoother, less
          // flashy", 2026-12-18; the one reused, the oldest, under both, put out at once before it takes the new picture, so
          // even a quick run down the list fades each cover in rather than cutting to it)
          var nb = (duoOn + 1) % 3, back = duoSets[nb], prev = duoOn >= 0 ? duoSets[duoOn] : null, old = duoSets[(nb + 1) % 3];
          back.forEach(function (e) { e.style.transition = 'none'; e.classList.remove('is-on'); void e.offsetWidth; e.style.transition = ''; });
          duoCut = cut; duoHand = hand && hand.length >= 2 && typeof hand[0] === 'number' ? hand : null;
          duoDim = [im.naturalWidth || 1, im.naturalHeight || 1];
          back.forEach(function (e) { e.style.backgroundImage = 'url("' + src.replace(/"/g, '%22') + '")'; });
          duoPlace(back);
          old.forEach(function (e) { e.style.zIndex = '-3'; });
          if (prev) prev.forEach(function (e) { e.style.zIndex = '-2'; });
          // (the page's first cover there at once, not faded in: it comes with the page)
          var firstOne = duoOn < 0;
          back.forEach(function (e) { e.style.zIndex = '-1'; if (firstOne) e.style.transition = 'none'; void e.offsetWidth; e.classList.add('is-on'); });
          if (firstOne) requestAnimationFrame(function () { requestAnimationFrame(function () { back.forEach(function (e) { e.style.transition = ''; }); }); });
          duoOn = nb;
          boxes.forEach(function (bx) { bx.classList.add('has-duo'); });
          if (peekBody && peekBody.classList.contains('is-fading')) { clearTimeout(peekFadeT); peekBody.classList.remove('is-fading'); }
        });
      };
      // (the picture decoded before either box takes it, so both boxes' layers are painted from the first frame of the fade
      // and come in together — "The two images seem to move at different time", 2026-12-18)
      im.onload = function () { if (im.decode) im.decode().then(go, go); else go(); };
      im.src = src;
    };
    peekHead.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.arc-peek__by');
      if (!b || !search) return;
      var n = b.getAttribute('data-name');
      search.value = search.value.trim().toLowerCase() === n.toLowerCase() ? '' : n;
      if (target) { target.classList.remove('is-target'); target = null; }
      applyFilter(); markWho(); toHead();
    });
    // THE CUT AS THE FRONT PAGE'S (2026-10-24 — "have ellipsis for body preview work exactly as it does on homepage body
    // previews": duo-panel-fit.js cutPlates): the paragraph crossing the column's foot cut to the last whole word the
    // room holds, its trailing point or comma given up to the … joined on ("below." reads "below…"), the … in a mark of
    // no width so it costs the line nothing — set in the line where the line has room for it; an opening that ends on a
    // whole paragraph closes on a … too, its full stop traded for it
    var cutTo = function (p, html, n) {
      p.innerHTML = html;
      var tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), t, seen = 0, last = null;
      while ((t = tw.nextNode())) {
        var re = /\S+/g, m, end = -1;
        while ((m = re.exec(t.nodeValue))) { if (++seen === n) { end = m.index + m[0].length; break; } }
        if (end > -1) { t.nodeValue = t.nodeValue.slice(0, end); last = t; break; }
      }
      if (!last) return;
      for (var nd = last; nd && nd !== p; nd = nd.parentNode) while (nd.nextSibling) nd.parentNode.removeChild(nd.nextSibling);
      last.nodeValue = last.nodeValue.replace(/[.,;:\s]+$/, '');
      var mark = document.createElement('span');
      mark.className = 'cut-mark';
      mark.textContent = '…';
      p.appendChild(mark);
    };
    var cutPara = function (p, foot) {
      // (the words that fit found by measuring the whole paragraph as set, once — each word's last line box from a Range —
      // not by cutting and setting it again for each guess: every guess relaid the page, and the opening froze the page
      // for about 0.4s — "some titles freeze the page for about half a second when they open", 2026-12-19; the … costs the
      // line nothing and the lines before the cut break as they did, so the count is the same)
      var html = p.innerHTML, ws = [], tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), t, rng = document.createRange();
      while ((t = tw.nextNode())) { var re = /\S+/g, m; while ((m = re.exec(t.nodeValue))) ws.push([t, m.index, m.index + m[0].length]); }
      var fits = function (i) {
        rng.setStart(ws[i][0], ws[i][1]); rng.setEnd(ws[i][0], ws[i][2]);
        var rs = rng.getClientRects(), r = rs.length ? rs[rs.length - 1] : rng.getBoundingClientRect();
        return r.bottom <= foot + 0.5;
      };
      var lo = 0, hi = ws.length;
      while (lo < hi) {
        var mid = (lo + hi + 1) >> 1;
        if (fits(mid - 1)) lo = mid; else hi = mid - 1;
      }
      if (!lo) return false;
      // (then set, and a word or two more tried as set: a line can take one more once the words after it are gone)
      cutTo(p, html, lo);
      for (var more = 0; more < 2 && lo < ws.length; more++) {
        cutTo(p, html, lo + 1);
        if (p.getBoundingClientRect().bottom > foot + 0.5) { cutTo(p, html, lo); break; }
        lo++;
      }
      var mk = p.querySelector('.cut-mark'), h0 = p.getBoundingClientRect().height;
      mk.classList.add('is-set');
      if (p.getBoundingClientRect().height > h0 + 1) mk.classList.remove('is-set');
      return true;
    };
    var fitPeek = function () {
      var paras = [].slice.call(peekBody.children);
      var foot = peekBody.getBoundingClientRect().bottom;
      for (var i = 0; i < paras.length; i++) {
        if (paras[i].getBoundingClientRect().bottom <= foot + 0.5) continue;
        for (var j = paras.length - 1; j > i; j--) peekBody.removeChild(paras[j]);
        if (!cutPara(paras[i], foot)) peekBody.removeChild(paras[i]);
        break;
      }
      // (no paragraph of one or two lines to end on, cut or whole: it goes, and the one over it ends the opening —
      // "Don't allow for orphans or two line paragraphs at the end of body text preview on archive", 2026-12-18)
      var lines = function (p) { var lh = parseFloat(getComputedStyle(p).lineHeight) || 19; return Math.round(p.getBoundingClientRect().height / lh); };
      while (peekBody.children.length > 1 && lines(peekBody.lastElementChild) < 3) peekBody.removeChild(peekBody.lastElementChild);
      var last = peekBody.lastElementChild;
      if (last && !last.querySelector('.cut-mark') && !/…\s*$/.test(last.textContent)) {
        var tw = document.createTreeWalker(last, NodeFilter.SHOW_TEXT), tn = null, n;
        while ((n = tw.nextNode())) if (n.nodeValue.trim()) tn = n;
        if (tn) tn.nodeValue = tn.nodeValue.replace(/[.\s]*$/, '') + '…';
        // (the … run onto a line past the foot: the paragraph cut as a crossing one is)
        if (last.getBoundingClientRect().bottom > foot + 0.5 && !cutPara(last, foot)) peekBody.removeChild(last);
      }
    };
    // (the ink centred, not the lines: the title's letters' tops and the opening's last letters' feet as far from the
    // column's middle as each other — the title's line has more room over its capitals than the last line has under its
    // letters, so the block, centred by its lines, stood low; nudged by the difference, --peek-nudge — "make sure ink is vertically
    // centered in body text column", 2026-10-24)
    var inkCtx = document.createElement('canvas').getContext('2d');
    var peekFill = 0, peekNudge = null;
    // (read from a Range over the first or last letter — its box's top plus its font's ascent — not from a mark put in and
      // taken out, which relaid the page each time: "some titles freeze the page", 2026-12-19; the mark as before where
      // there's no letter to read)
    var baseRng = document.createRange();
    var baseOf = function (el, atEnd) {
      var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), t, hit = null;
      while ((t = tw.nextNode())) {
        if (t.parentNode.closest && t.parentNode.closest('.cut-mark')) continue;
        if (/\S/.test(t.nodeValue)) { hit = t; if (!atEnd) break; }
      }
      if (hit) {
        var v = hit.nodeValue, i = atEnd ? v.search(/\S\s*$/) : v.search(/\S/);
        baseRng.setStart(hit, i); baseRng.setEnd(hit, i + 1);
        var rr = baseRng.getClientRects(), r0 = rr.length ? rr[0] : null;
        if (r0 && r0.height) {
          var cs = getComputedStyle(hit.parentNode);
          inkCtx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
          var fm = inkCtx.measureText(v.charAt(i));
          if (fm.fontBoundingBoxAscent != null) return r0.top + fm.fontBoundingBoxAscent * (r0.height / (fm.fontBoundingBoxAscent + fm.fontBoundingBoxDescent));
        }
      }
      var m = document.createElement('span');
      m.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      if (atEnd) el.appendChild(m); else el.insertBefore(m, el.firstChild);
      var y = m.getBoundingClientRect().top; m.remove(); return y;
    };
    var inkOf = function (el, text) {
      var cs = getComputedStyle(el);
      inkCtx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      return inkCtx.measureText(text);
    };
    // (a paragraph's first or last line, as set: its letters from the end it starts at, while they stand on one line)
    var lineOf = function (el, fromEnd) {
      var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), t, nodes = [];
      while ((t = tw.nextNode())) nodes.push(t);
      if (fromEnd) nodes.reverse();
      var out = '', lineTop = null, rng = document.createRange();
      for (var i = 0; i < nodes.length; i++) {
        var v = nodes[i].nodeValue;
        for (var j = 0; j < v.length; j++) {
          var c = fromEnd ? v.length - 1 - j : j;
          rng.setStart(nodes[i], c); rng.setEnd(nodes[i], c + 1);
          var r = rng.getBoundingClientRect();
          if (!r.height) continue;
          if (lineTop == null) lineTop = r.top;
          else if (Math.abs(r.top - lineTop) > 2) return out;
          out = fromEnd ? v.charAt(c) + out : out + v.charAt(c);
        }
      }
      return out;
    };
    var inkPeek = function () {
      peek.style.setProperty('--peek-nudge', '0px');
      var firstP = peekBody.firstElementChild, lastP = peekBody.lastElementChild;
      if (!firstP) return;
      // (the head's writer only where the head is shown — it is not since "Want the body text to be the only thing in that
      // side column", 2026-12-15, and a hidden one measured at the window's top had sent the opening down the column)
      // (its first shown part — the dek alone since "Add left aligned deks to the top of the body column on archive", 2026-12-17)
      var by = peekHead.getClientRects().length ? ([].filter.call(peekHead.children, function (c) { return c.getClientRects().length; })[0] || null) : null;
      // (from the opening's first line's tallest letters to its last line's deepest — the title, that stood over it,
      // gone: "remove title from the body preview", 2026-10-24; Read on, under it, before)
      var top = by ? baseOf(by, false) - inkOf(by, by.textContent.toUpperCase()).actualBoundingBoxAscent
        : baseOf(firstP, false) - inkOf(firstP, lineOf(firstP, false)).actualBoundingBoxAscent;
      var foot = baseOf(lastP, true) + Math.max(0, inkOf(lastP, lineOf(lastP, true)).actualBoundingBoxDescent) + peekFill;
      var k = peek.getBoundingClientRect();
      // (the same nudge kept from post to post where the new one is within 2px of it: the letters' heights told a pixel
      // either way each time, the opening stepping by it, 2026-12-18)
      var nudge = Math.round((k.top + k.bottom) / 2 - (top + foot) / 2);
      if (peekNudge != null && Math.abs(nudge - peekNudge) <= 2) nudge = peekNudge;
      peekNudge = nudge;
      peek.style.setProperty('--peek-nudge', nudge + 'px'); // (whole pixels, the rule under the author and date on one row)
    };
    var showPeek = function (r) {
      if (!peekData) { peekWant = r; return; }
      var d = peekData[r.getAttribute('data-slug')];
      if (!d && peekPart) { peekWant = r; return; } // (only the page's own first opening in yet: this one when the rest comes)
      // (a post with no opening to show — one kept off Substack, as the asteriskmag piece — leaves the last one standing
      // rather than an empty column, 2026-12-17)
      if (!d || !(d.p || d).length) return;
      duoPeek(d.i, d.c);
      peekAt = r;
      var txt = function (sel) { var e = r.querySelector(sel); return e ? e.textContent.trim() : ''; };
      var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
      // (the writer from the entry's data, a postscript's first by being its subject; the dek after the date)
      // (a shared byline a name to a line, each on the middle — "Center and separate names", 2026-11-06)
      // (each name pressed filters the index to that writer, as the writers' column does — "Want to be able to click author
      // and apply filer in the preview column", 2026-11-06: the names as the byline writes them, capitals and all)
      var byEl = r.querySelector('.arc-ix-by:not(.arc-ix-by--subj)');
      var names = ((byEl && byEl.textContent.trim()) || r.getAttribute('data-author') || '').split(/\s*(?:,|&|\band\b)\s*/).filter(Boolean);
      // (no dek over the opening since — it opens under the title in the middle column: "No dek in body text column", 2026-12-17)
      peekHead.innerHTML = names.map(function (n) { return '<button type="button" class="arc-peek__by" data-name="' + esc(n).replace(/"/g, '&quot;') + '">' + esc(n) + '</button>'; }).join('') + '<span class="arc-peek__on">' + esc(txt('.arc-ix-on')) + '</span>';
      peekBody.innerHTML = (d.p || d).map(function (h) { return '<p class="arc-peek__p">' + h + '</p>'; }).join('');
      peek.classList.add('is-on');
      // (fitted once, to the room the window shows under the head as it is shown — the column less 54 over and under,
      // less the head still showing — then let go to its own height, so the lines are kept as the head scrolls away
      // and the block is centred in the column, as the search is — "for preview text, when the column grows in height
      // on scroll, don't add more lines, recenter existing lines the way search does", 2026-10-24)
      // (the room always the opening view's — the window under the whole head, at the page's top — however far down the
      // page the hand is: "have the body text preview only be as tall as the opening viewport allows", 2026-10-24)
      var band0 = parseFloat(getComputedStyle(de).getPropertyValue('--arc-band')) || bandH();
      // (less the big name's height, --op-s, since the page opens scrolled past it to the band — "On archive and about,
      // start with just the top band", then "have body text fill the side column in the same way it does on the homepage",
      // 2026-12-16: the room the name had taken left the column's top and foot empty)
      var opS = parseFloat(getComputedStyle(de).getPropertyValue('--op-s')) || 0;
      var head0 = Math.max(0, arcMain.getBoundingClientRect().top + window.pageYOffset - band0 - opS);
      var pcs = getComputedStyle(peek), pad = (parseFloat(pcs.paddingTop) || 0) + (parseFloat(pcs.paddingBottom) || 0);
      var hcs = getComputedStyle(peekHead), hH = !peekHead.getClientRects().length ? 0 : peekHead.getBoundingClientRect().height + (parseFloat(hcs.marginTop) || 0) + (parseFloat(hcs.marginBottom) || 0); // (none for a hidden head, whose margins still read)
      peekBody.style.maxHeight = Math.max(0, peek.clientHeight - pad - head0 - hH) + 'px';
      var room = parseFloat(peekBody.style.maxHeight) || 0;
      fitPeek();
      peekBody.style.maxHeight = '';
      // (centred in the column again, the room's foot not kept empty for a short one — "Want body text vertically centered in
      // colum", 2026-12-19, over the fixed top of the day before)
      peekFill = 0;
      inkPeek();
    };
    // (the entry the hand last came onto stays lit — its title in the red, its date, its tag — when the hand leaves it,
    // till another entry takes its place: "leave hover until something else deactivates it", 2026-10-24; lit as a
    // landing is, is-target, whose look is the hand's)
    var lit = null;
    var light = function (r) {
      if (lit && lit !== r && lit !== target) lit.classList.remove('is-target');
      r.classList.add('is-target');
      lit = r;
    };
    // (the next opening faded in as its title opens, over the same 450ms — "fading in/out the body text", then "have body
    // and expansion appear together all in one motion", 2026-12-17: a title the hand only passes over changes nothing)
    var peekFadeT = 0;
    var peekTo = function (r) {
      if (!peekData || peekAt === r || !peekBody) { showPeek(r); return; }
      var d = peekData[r.getAttribute('data-slug')];
      if (!d || !(d.p || d).length) return;
      // (the words faded in as the covers are — when their fade begins, the picture loaded and decoded, duoPeek — not ahead
      // of them: "The two images seem to move at different time", 2026-12-18; at once where the cover doesn't change)
      var src0 = duoSrc;
      peekBody.classList.add('is-fading');
      clearTimeout(peekFadeT);
      showPeek(r);
      void peekBody.offsetWidth;
      if (duoSrc === src0) peekBody.classList.remove('is-fading');
      else peekFadeT = setTimeout(function () { peekBody.classList.remove('is-fading'); }, 1500);
    };
    onOpen.push(function (r) { light(r); peekTo(r); });
    // (the openings fetched once the page is in — archive-peek.json, beside the page — and the entry under the hand
    // meanwhile shown when they come)
    var loadPeek = function () {
      fetch(peek.getAttribute('data-src')).then(function (res) { return res.json(); }).then(function (d) {
        peekData = d; peekPart = false;
        if (peekWant) showPeek(peekWant);
      }).catch(function () {});
    };
    // (at once since, not once the page is in, and the top entry's own opening and cover read from the page first, so they
    // stand there as it appears — "On archive, page loads and then image backgrounds come in", 2026-12-18: build.js
    // .arc-peek__first)
    var first = peek.querySelector('script.arc-peek__first');
    if (first) { try { peekData = {}; peekData[first.getAttribute('data-slug')] = JSON.parse(first.textContent); peekPart = true; } catch (er) { peekData = null; } }
    loadPeek();
    // (the top entry's opening there from the first look — the newest essay — and the search's top result as the
    // index narrows, till a hand comes onto an entry — "Auto display on open the most recent essay" / "Or whatever the
    // top result is of the search", 2026-10-24)
    // (and lit, as the hand lights one, since its opening is the one showing — "When archive page opens, I want top post
    // to be hovered because preview text is showing", 2026-10-24)
    // (the landed entry's opening instead where there is one, and it lit alone — the date's link, 2026-11-04)
    // (and opened, its opening being the one in the right column — "Should stay unfurled while body text is there", 2026-12-17)
    var showTop = function () {
      if (target && !target.hidden) { light(target); showPeek(target); openNow(target); return; }
      for (var i = 0; i < items.length; i++) if (!items[i].hidden) { light(items[i]); showPeek(items[i]); openNow(items[i]); return; }
    };
    afterFilter.push(showTop);
    showTop();
    addEventListener('resize', function () { if (peekAt) showPeek(peekAt); });
    // (the whole opening's column a way into the post it shows, as its title is — "Have the whole body text column be
    // clickable", 2026-12-18; a modified click or the middle button to a new tab, as a link would)
    var peekGo = function (ev) {
      var u = peekAt && peekAt.getAttribute('href');
      if (!u || (ev.type === 'click' && ev.button !== 0)) return;
      // (on the words only, not the column's margins round them — "Only have it work on the text, not in the margins", 2026-12-18)
      if (!(ev.target.closest && ev.target.closest('.arc-peek__body p'))) return;
      // (not when the hand was choosing words to copy)
      var sel = window.getSelection && window.getSelection();
      if (sel && !sel.isCollapsed && String(sel).trim() && peek.contains(sel.anchorNode)) return;
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.type === 'auxclick') { window.open(u, '_blank', 'noopener'); return; }
      location.href = u;
    };
    peek.addEventListener('click', peekGo);
    peek.addEventListener('auxclick', function (ev) { if (ev.button === 1) peekGo(ev); });
    // (and again once the faces are in: the dek's Garamond, come late, can take a line more than the fallback it was fitted
    // in, and the opening under it then ran under the bottom band — "Add left aligned deks to the top of the body column",
    // 2026-12-17)
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { if (peekAt) showPeek(peekAt); });
  }

  // (the marks lit under the hand, as on the front page — "Highlight should work on wordmark on archive", 2026-10-23:
  // latest-rail.js wires them there and is not on this page; the same main.nc-hot-* classes, so style.css THE MARKS LIT
  // TOGETHER paints them, in the white here; on body too, the name standing outside main — style.css THE ARCHIVE'S NAME LIT)
  var mn = document.querySelector('main');
  if (mn) [].forEach.call(document.querySelectorAll('a.content-name .content-name__block > .tnc-words, main .op-band > a.rail-tlm, main .op-band > a.op-tnc'), function (el) {
    var band2 = el.matches('main .op-band > a');
    el.addEventListener('mouseenter', function () {
      // (the band's two names stand one over the other, the one faded out still under the hand: the one showing is lit)
      var tlm = el.classList.contains('rail-tlm');
      if (band2 && parseFloat(getComputedStyle(el).opacity) < 0.5) tlm = !tlm;
      mn.classList.add(tlm ? 'nc-hot-tlm' : 'nc-hot-tnc');
      document.body.classList.add(tlm ? 'nc-hot-tlm' : 'nc-hot-tnc');
    });
    el.addEventListener('mouseleave', function () { mn.classList.remove('nc-hot-tlm', 'nc-hot-tnc'); document.body.classList.remove('nc-hot-tlm', 'nc-hot-tnc'); });
  });
})();

// (the archive's foot on a whole pixel, whatever the search leaves standing: style.css THE ARCHIVE UNDER THE FRONT PAGE'S HEAD AND RULES)
(function () {
  var mn = document.querySelector('body.archive-page > main');
  if (!mn || !window.ResizeObserver) return;
  var seat = function () {
    mn.style.marginBottom = '0px';
    var b = mn.getBoundingClientRect().bottom + (window.pageYOffset || 0);
    mn.style.marginBottom = (Math.ceil(b) - b).toFixed(3) + 'px';
  };
  new ResizeObserver(seat).observe(mn);
})();

// THE SEARCH BAND OPENED ON A PHONE (2026-12-20 — "When someone presses search, should expand bottom band, and show
// sections like the column on the archive, give an option of a down caret in the top right corner in line with search
// to close"): under 1024 the search is the bottom band; pressing it opens the band upward over the list with the
// topics under the field, as the desktop's search column has them, and the caret at its top right closes it again.
(function () {
  var row = document.querySelector('.arc-find-row');
  if (!row) return;
  var search = row.querySelector('.arc-search'), close = row.querySelector('.arc-find-close');
  var phone = matchMedia('(max-width: 1023.98px)');
  var setOpen = function (on) {
    row.classList.toggle('is-find-open', !!on);
    document.documentElement.classList.toggle('arc-find-open', !!on);
    if (close) close.setAttribute('aria-expanded', on ? 'true' : 'false');
  };
  var open = function () { if (phone.matches) setOpen(true); };
  if (search) {
    search.addEventListener('focus', open);
    search.addEventListener('click', open);
    search.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }
  if (close) close.addEventListener('click', function (e) {
    e.preventDefault();
    setOpen(false);
    if (search) search.blur();
  });
  // (a post or writer pressed in the list closes it; a topic pressed in it keeps it open to pick another)
  document.addEventListener('click', function (e) {
    if (!row.classList.contains('is-find-open') || row.contains(e.target)) return;
    setOpen(false);
  });
  var off = function () { if (!phone.matches) setOpen(false); };
  if (phone.addEventListener) phone.addEventListener('change', off); else phone.addListener(off);
})();

// (iPhones zoom into a field whose type is under 16px when it's pressed; the search's words are the band's small
// capitals ("text typed in search should be white and the same size as search", 2026-12-20), so on an iPhone the
// page is held at its own scale — pinching still zooms there, Safari ignores the cap for the hand)
(function () {
  if (!/iP(hone|ad|od)/.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return;
  var m = document.querySelector('meta[name="viewport"]');
  if (m && !/maximum-scale/.test(m.content)) m.content += ', maximum-scale=1';
})();
