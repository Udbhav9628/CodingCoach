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

  // Capture phase, so the coach hears the tap even if the app's own handler
  // stops propagation.
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var withId = t.closest('[id]');
    send({ type: 'click', id: withId ? withId.id : null });
  }, true);

  var style = document.createElement('style');
  style.textContent =
    // The coach's pointer: a thin coach-gold outline with a faint halo, small enough to read as one mark.
    '.__coach-ring{outline:2px solid #d6ad45!important;outline-offset:4px;border-radius:8px;' +
    'box-shadow:0 0 0 7px rgba(214,173,69,.16)!important;animation:__coachPulse 1.8s ease-in-out infinite}' +
    '@keyframes __coachPulse{0%,100%{box-shadow:0 0 0 7px rgba(214,173,69,.2)}50%{box-shadow:0 0 0 7px rgba(214,173,69,.06)}}' +
    '#__coach-finger{position:fixed;z-index:2147483647;font-size:20px;pointer-events:none;' +
    'animation:__coachNudge 1.1s ease-in-out infinite}' +
    '@keyframes __coachNudge{0%,100%{transform:translateX(0)}50%{transform:translateX(-6px)}}' +
    // Hover: quieter than the coach's ring, so the two never read as the same signal.
    '.__hover-ring{outline:2px solid rgba(250,204,21,.85)!important;outline-offset:3px;border-radius:8px}' +
    // Trace: one pulse as the line that painted this element runs, then gone.
    '.__trace-flash{animation:__traceFlash .9s ease-out}' +
    '@keyframes __traceFlash{0%{outline:2px solid rgba(250,204,21,0);outline-offset:6px;border-radius:8px}' +
    '25%{outline:2px solid rgba(250,204,21,.9);outline-offset:3px;border-radius:8px}' +
    '100%{outline:2px solid rgba(250,204,21,0);outline-offset:3px;border-radius:8px}}';
  document.head.appendChild(style);

  var finger = null;
  var pointedAt = null;

  var placeFinger = function () {
    if (!finger || !pointedAt) return;
    var r = pointedAt.getBoundingClientRect();
    finger.style.left = r.right + 10 + 'px';
    finger.style.top = r.top + r.height / 2 - 13 + 'px';
  };

  var clearPoint = function () {
    document.querySelectorAll('.__coach-ring').forEach(function (el) {
      el.classList.remove('__coach-ring');
    });
    if (finger) { finger.remove(); finger = null; }
    pointedAt = null;
  };

  var point = function (selector, withFinger) {
    clearPoint();
    if (!selector) return;
    var el = document.querySelector(selector);
    if (!el) return;
    el.classList.add('__coach-ring');
    pointedAt = el;
    if (withFinger) {
      finger = document.createElement('div');
      finger.id = '__coach-finger';
      finger.textContent = '👈';
      document.body.appendChild(finger);
      placeFinger();
    }
  };

  window.addEventListener('resize', placeFinger);
  window.addEventListener('scroll', placeFinger, true);
  // The app repaints itself constantly (every render swaps text nodes), which
  // moves the element the finger is tracking — so re-place it on any mutation.
  try {
    new MutationObserver(placeFinger).observe(document.body, {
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

  var flash = function (selectors) {
    (selectors || []).forEach(function (sel) {
      try {
        document.querySelectorAll(sel).forEach(function (el) {
          el.classList.remove('__trace-flash');
          void el.offsetWidth; // restart the animation if it's already running
          el.classList.add('__trace-flash');
        });
      } catch (e) {}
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
      point(data.selector, !!data.finger);
    }

    if (data.type === 'highlight') {
      highlight(data.selectors);
    }

    if (data.type === 'flash') {
      flash(data.selectors);
    }

    // The tour pointer lives outside this sandbox, so it asks where an
    // element is. Scrolled into view first, so the answer is on screen.
    if (data.type === 'rect') {
      var target = null;
      try { target = document.querySelector(data.selector); } catch (e) {}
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
      send({ type: 'page', id: data.id, items: items });
    }

    // Theory's mirror of the app: set what an element shows, scripted by the
    // beat rather than by the app's own logic (the mirror isn't interactive).
    if (data.type === 'set') {
      (data.changes || []).forEach(function (c) {
        var el = null;
        try { el = document.querySelector(c.selector); } catch (e) {}
        if (!el) return;
        if (typeof c.text === 'string') el.textContent = c.text;
        if (typeof c.hidden === 'boolean') el.hidden = c.hidden;
      });
      reportSize();
    }

    if (data.type === 'check') {
      var results;
      try {
        results = new Function('__order', data.script)(data.order);
      } catch (err) {
        results = [{ label: String((err && err.message) || err), pass: false }];
      }
      send({ type: 'check-result', id: data.id, results: results || [] });
    }
  });

  var announce = function () {
    reportSize();
    try { new ResizeObserver(reportSize).observe(document.body); } catch (e) {}
    send({
      type: 'ready',
      // "Did anything actually render?" — a blank body means the learner has
      // broken the app badly enough that they need a way back.
      hasContent: !!(document.body && document.body.innerHTML.trim().length > 40),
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

/** The document shell. Kept in one place so the parsed and unparsed paths can't
 *  drift apart. */
const shell = (head: string, body: string) => `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<script>${PREVIEW_RUNTIME}<\/script>
${head}
</head>
<body>
${body}
</body>
</html>`;

export function buildSrcDoc(files: PreviewFile[]): string {
  const css = files.filter((f) => f.language === 'css');
  const js = files.filter((f) => f.language === 'javascript');
  const html = files.filter((f) => f.language === 'html');
  const page = html.find((f) => /^index\.html?$/i.test(f.name)) ?? html[0];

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
