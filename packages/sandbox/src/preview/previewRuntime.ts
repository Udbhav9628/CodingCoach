// Injected before the learner's script. It never touches their markup or logic; everything they see is still their HTML and CSS. Hover rings, never a finger.

const PREVIEW_RUNTIME = String.raw`
(function () {
  var send = function (msg) {
    try { parent.postMessage(Object.assign({ __coach: true }, msg), '*'); } catch (e) {}
  };

  var fmt = function (a) {
    if (typeof a === 'string') return a;
    if (a instanceof Error) return a.message;
    try { return JSON.stringify(a); } catch (e) { return String(a); }
  };
  ['log', 'warn', 'error', 'info'].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      var parts = Array.prototype.slice.call(arguments).map(fmt);
      send({ type: 'console', level: level, text: parts.join(' ') });
      if (original) original.apply(console, arguments);
    };
  });

  window.addEventListener('error', function (e) {
    send({
      type: 'error',
      message: e.message || 'Something went wrong',
      line: e.lineno || null,
      file: e.filename || null,
    });
  });
  window.addEventListener('unhandledrejection', function (e) {
    send({ type: 'error', message: String((e.reason && e.reason.message) || e.reason) });
  });

  // Typing into a box: the coach can wait for the learner to try the box it just made.
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.tagName) send({ type: 'typed', tag: t.tagName.toLowerCase() });
  }, true);

  // Pressing something on the page: the coach can wait for the learner to press a button themselves.
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[id]') : null;
    if (t) send({ type: 'tapped', id: t.id });
  }, true);

  var style = document.createElement('style');
  style.textContent =
    // The coach's pointer: a gold arrow beside the element, never a mark drawn on it, which read as a broken page.
    '#__coach-arrow{position:fixed;z-index:2147483647;width:28px;height:28px;pointer-events:none;' +
    'filter:drop-shadow(0 2px 4px rgba(0,0,0,.25));animation:__coachBob 1.2s ease-in-out infinite}' +
    '#__coach-arrow.down{transform:rotate(180deg);animation-name:__coachBobDown}' +
    '@keyframes __coachBob{0%,100%{translate:0 0}50%{translate:0 3px}}' +
    '@keyframes __coachBobDown{0%,100%{translate:0 0}50%{translate:0 -3px}}' +
    // Hover: quieter than the coach's ring, so the two never read as the same signal.
    '.__hover-ring{outline:2px solid rgba(250,204,21,.85)!important;outline-offset:3px;border-radius:8px}';
  document.head.appendChild(style);

  var arrow = null;
  var pointedAt = null;

  // The arrow's tip under the middle of the element, pointing up at it; over it, pointing down, when the element
  // sits too low on the page for the arrow to show below it.
  var placeArrow = function () {
    if (!arrow || !pointedAt) return;
    var r = pointedAt.getBoundingClientRect();
    var x = r.left + Math.min(r.width / 2, 60);
    var down = r.bottom + 40 > window.innerHeight;
    arrow.classList.toggle('down', down);
    arrow.style.left = (down ? x - 24.5 : x - 3.5) + 'px';
    arrow.style.top = (down ? r.top - 32 : r.bottom + 4) + 'px';
  };

  var clearPoint = function () {
    if (arrow) { arrow.remove(); arrow = null; }
    pointedAt = null;
  };

  // "text=words" finds the smallest element whose words include them, for pages with no ids (the coach quotes
  // what it means instead of guessing a selector). Anything else is a CSS selector.
  var squash = function (t) { return (t || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
  var find = function (selector) {
    if (!selector) return null;
    if (selector.indexOf('text=') === 0) {
      var want = squash(selector.slice(5));
      if (!want || !document.body) return null;
      var best = null;
      Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (el) {
        if (el.id && el.id.indexOf('__') === 0) return;
        if (squash(el.textContent).indexOf(want) === -1) return;
        if (!best || best.contains(el)) best = el;
      });
      return best;
    }
    try { return document.querySelector(selector); } catch (e) { return null; }
  };

  var point = function (selector) {
    clearPoint();
    if (!selector) return;
    var el = find(selector);
    if (!el) return;
    pointedAt = el;
    arrow = document.createElement('div');
    arrow.id = '__coach-arrow';
    arrow.innerHTML =
      '<svg viewBox="0 0 24 24" width="28" height="28"><path d="M3 2l15.5 9.2-6.6 1.6 3.9 7.4-2.9 1.5-3.9-7.4L4 18.6z" ' +
      'fill="#d6ad45" stroke="#202020" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.body.appendChild(arrow);
    el.scrollIntoView({ block: 'nearest' });
    placeArrow();
  };

  window.addEventListener('resize', placeArrow);
  window.addEventListener('scroll', placeArrow, true);
  // The app repaints itself constantly (every render swaps text nodes), which
  // moves the element the arrow is tracking — so re-place it on any mutation.
  try {
    new MutationObserver(placeArrow).observe(document.body, {
      childList: true, subtree: true, characterData: true,
    });
  } catch (e) {}

  var highlight = function (selectors) {
    document.querySelectorAll('.__hover-ring').forEach(function (el) {
      el.classList.remove('__hover-ring');
    });
    (selectors || []).forEach(function (sel) {
      try {
        document.querySelectorAll(sel).forEach(function (el) { el.classList.add('__hover-ring'); });
      } catch (e) {} // a selector the page can't resolve rings nothing
    });
  };

  var lastHeight = 0;
  var reportSize = function () {
    var body = document.body;
    if (!body) return;
    var cs = getComputedStyle(body);
    var h = Math.ceil(
      body.getBoundingClientRect().height + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom)
    );
    if (h !== lastHeight) {
      lastHeight = h;
      send({ type: 'size', height: h });
    }
  };
  try {
    new ResizeObserver(reportSize).observe(document.documentElement);
  } catch (e) {}

  window.addEventListener('message', function (e) {
    var data = e.data;
    if (!data || !data.__coachCmd) return;

    if (data.type === 'point') {
      point(data.selector);
    }

    if (data.type === 'highlight') {
      highlight(data.selectors);
    }

    // The coach dragging a box's corner: it grows the way it does under the learner's mouse, eased, not at once.
    if (data.type === 'drag') {
      var box = find(data.selector);
      if (box) {
        var from = box.offsetHeight;
        var started = performance.now();
        var grow = function (now) {
          var t = Math.min(1, (now - started) / 900);
          var eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          box.style.height = from + data.by * eased + 'px';
          if (t < 1) requestAnimationFrame(grow);
        };
        requestAnimationFrame(grow);
      }
    }

    // The tour pointer lives outside this sandbox, so it asks where an
    // element is. Scrolled into view first, so the answer is on screen.
    if (data.type === 'rect') {
      var target = find(data.selector);
      if (target) target.scrollIntoView({ block: 'nearest' });
      var r = target ? target.getBoundingClientRect() : null;
      // Text alone (a heading, a paragraph, a page of loose words): ring the words, not the full-width
      // block they sit in, so the ring is around what the coach is naming.
      if (target && !target.children.length && target.textContent.trim()) {
        var range = document.createRange();
        range.selectNodeContents(target);
        var words = range.getBoundingClientRect();
        if (words.width) r = words;
      }
      // An empty spot has no width to ring: ring the row it sits in instead.
      if (r && r.width < 4 && target.parentElement) r = target.parentElement.getBoundingClientRect();
      send({
        type: 'rect',
        selector: data.selector,
        rect: r && (r.width || r.height) ? { x: r.left, y: r.top, w: r.width, h: r.height } : null,
      });
    }

    if (data.type === 'page') {
      var items = [];
      Array.prototype.forEach.call(document.querySelectorAll('[id]'), function (el) {
        if (el.id.indexOf('__') === 0) return;
        items.push({
          id: el.id,
          text: (el.textContent || '').trim().slice(0, 160),
          hidden: !!el.closest('[hidden]'), // hidden itself, or inside something hidden
        });
      });
      // The words the page shows, top to bottom, for a page with no ids (an HTML lesson's).
      var text = document.body ? (document.body.innerText || '').slice(0, 5000) : '';
      send({ type: 'page', id: data.id, items: items, text: text });
    }
  });

  // Any words, or any element with a size (an image, a box). A short page, one heading, still counts.
  var hasContent = function () {
    var body = document.body;
    if (!body) return false;
    if ((body.innerText || '').trim()) return true;
    return Array.prototype.some.call(body.querySelectorAll('*'), function (el) {
      if (el.id && el.id.indexOf('__') === 0) return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
  };

  var announce = function () {
    reportSize();
    try { new ResizeObserver(reportSize).observe(document.body); } catch (e) {}
    send({
      type: 'ready',
      // "Did anything actually render?" — a blank body means the learner has
      // broken the app badly enough that they need a way back.
      hasContent: hasContent(),
    });
  };
  if (document.readyState === 'complete') setTimeout(announce, 0);
  else window.addEventListener('load', announce);
})();
`;

export interface PreviewFile {
  name: string;
  language: 'html' | 'css' | 'javascript';
  content: string;
  readOnly?: boolean;
}

// Parsed, not concatenated: concatenating misplaced <head>, fixed script order, and broke line numbers.
// Each JS file keeps its own <script>, so its own line numbers, while sharing one global scope.
// The runtime stays first in <head> so it catches an error on the learner's first line.

const ESCAPE_CLOSING_SCRIPT = /<\/script/gi;

/** A file's content is inlined into a <script>/<style>, so it must not be able
 *  to close the tag early. Only `</script` can; `</style` cannot appear inside
 *  CSS without already being a syntax error, but it is cheap to be safe. */
const inlineSafe = (code: string) => code.replace(ESCAPE_CLOSING_SCRIPT, '<\\/script');

const scriptTag = (f: PreviewFile) =>
  `<script data-file="${f.name}">${inlineSafe(f.content)}<\/script>`;

const styleTag = (f: PreviewFile) =>
  `<style data-file="${f.name}">${inlineSafe(f.content)}</style>`;

let recorder = '';

/**
 * Records every page built from here on into the session replay. The frames are sandboxed, so the app's own
 * recorder can't see into them: `code` (PostHog's rrweb recorder) runs inside each one and posts what it
 * records up to the app's recorder, which puts the frame in its place in the replay. Set only where replay
 * runs; null stops it. A frame opened on its own (a new tab) has no app around it and records nothing.
 */
export function setPreviewRecorder(code: string | null) {
  recorder = code
    ? `<script>${inlineSafe(code)}<\/script>
<script>${RECORDER_START}<\/script>
`
    : '';
}

// Before the runtime, so nothing of the recorder's reaches the learner's console or stops their page: its errors
// are swallowed, and `emit` is unused because a framed page sends its events to the page around it.
const RECORDER_START = `(function () {
  try {
    var rrweb = window.__PosthogExtensions__ && window.__PosthogExtensions__.rrweb;
    if (!rrweb || window.parent === window) return;
    rrweb.record({
      emit: function () {},
      recordCrossOriginIframes: true,
      maskAllInputs: false,
      maskInputOptions: { password: true },
      errorHandler: function () { return true; },
    });
  } catch (e) {}
})();`;

/** The document shell. Kept in one place so the parsed and unparsed paths can't
 *  drift apart. */
const shell = (head: string, body: string) => `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
${recorder}<script>${PREVIEW_RUNTIME}<\/script>
${head}
</head>
<body>
${body}
</body>
</html>`;

/** The HTML file a project's page is: index.html when there is one, else its first HTML file. */
export function pageFileOf(files: PreviewFile[]): PreviewFile | undefined {
  const html = files.filter((f) => f.language === 'html');
  return html.find((f) => /^index\.html?$/i.test(f.name)) ?? html[0];
}

export function buildSrcDoc(files: PreviewFile[]): string {
  const css = files.filter((f) => f.language === 'css');
  const js = files.filter((f) => f.language === 'javascript');
  const html = files.filter((f) => f.language === 'html');
  const page = pageFileOf(files);

  // A 'use client' component still prerenders on the server, where there is no
  // DOMParser. Concatenate there. That string is not the document the browser
  // builds below — do not render it as an iframe srcDoc on the server, or
  // hydration mismatches and React leaves the server attribute in place. The
  // CSS and JS are inlined below, so a <link href="styles.css"> or
  // <script src="script.js"> left in the markup would make the browser request
  // that file from Next and get a 404.
  if (typeof DOMParser === 'undefined') {
    const names = new Set(files.map((f) => f.name.toLowerCase()));
    const isProjectFile = (url: string) =>
      names.has(
        url
          .replace(/^\.?\//, '')
          .split(/[?#]/)[0]
          .toLowerCase(),
      );
    const dropInlinedRefs = (markup: string) =>
      markup
        .replace(/<link\b[^>]*>/gi, (tag) => {
          const href = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
          return href && isProjectFile(href) ? '' : tag;
        })
        .replace(
          /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>[\s\S]*?<\/script>/gi,
          (tag, src) => (isProjectFile(src) ? '' : tag),
        );
    return shell(
      css.map(styleTag).join('\n'),
      `${html.map((f) => dropInlinedRefs(f.content)).join('\n')}\n${js.map((f) => scriptTag(f)).join('\n')}`,
    );
  }

  const doc = new DOMParser().parseFromString(page?.content ?? '', 'text/html');
  const byName = (name: string | null) =>
    name
      ? files.find((f) => f.name.toLowerCase() === name.replace(/^\.?\//, '').toLowerCase())
      : undefined;

  // Their own <link>/<script src> come first: a tag that names a project file is
  // that file asking to run in that position, so it is replaced in place and
  // struck off the list of leftovers.
  const placed = new Set<string>();

  const inlineInPlace = (el: Element, tag: 'style' | 'script', file: PreviewFile) => {
    const node = doc.createElement(tag);
    node.setAttribute('data-file', file.name);
    // <style> and <script> are raw-text elements, so their content serializes
    // back out verbatim — which is why it has to be escaped going in.
    node.textContent = inlineSafe(file.content);
    el.replaceWith(node);
    placed.add(file.name);
  };

  doc.querySelectorAll('link[rel~="stylesheet"][href]').forEach((link) => {
    const file = byName(link.getAttribute('href'));
    if (file?.language === 'css') inlineInPlace(link, 'style', file);
  });

  doc.querySelectorAll('script[src]').forEach((el) => {
    const file = byName(el.getAttribute('src'));
    if (file?.language === 'javascript') inlineInPlace(el, 'script', file);
  });

  const leftover = (f: PreviewFile) => !placed.has(f.name);

  return shell(
    [doc.head.innerHTML, ...css.filter(leftover).map(styleTag)].filter(Boolean).join('\n'),
    [doc.body.innerHTML, ...js.filter(leftover).map((f) => scriptTag(f))]
      .filter(Boolean)
      .join('\n'),
  );
}
