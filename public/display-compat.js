// This file is intentionally a classic script. Older TV browsers must be able
// to read the public page even when they cannot parse the application bundle.
(function (win, doc) {
  'use strict';
  var root = doc.documentElement;
  var tv =
    /Web[0O]S|Smart[ -]?TV|NetCast|HbbTV|Tizen|GoogleTV|Android TV|BRAVIA|AFT[A-Z0-9]|Viera|TV Safari|TV Bro/i.test(
      navigator.userAgent
    );
  if (tv) root.setAttribute('data-tv', 'true');

  // Restore only missing built-ins used by the public app on older engines.
  function install(obj, name, method) {
    if (!obj[name]) Object.defineProperty(obj, name, { configurable: true, writable: true, value: method });
  }
  if (!win.globalThis) install(win, 'globalThis', win);
  install(Object, 'hasOwn', function (obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  });
  install(Array.prototype, 'at', function (idx) {
    var index = Number(idx) || 0;
    index = index < 0 ? Math.ceil(index) : Math.floor(index);
    if (index < 0) index += this.length;
    return index < 0 || index >= this.length ? undefined : this[index];
  });
  install(Object, 'fromEntries', function (entries) {
    var obj = {};
    Array.from(entries).forEach(function (pair) {
      Object.defineProperty(obj, pair[0], {
        value: pair[1],
        configurable: true,
        writable: true,
        enumerable: true,
      });
    });
    return obj;
  });
  install(String.prototype, 'replaceAll', function (pattern, replacement) {
    if (pattern instanceof RegExp) {
      if (!pattern.global) throw new TypeError('replaceAll requires a global expression');
      return String(this).replace(pattern, replacement);
    }
    var literal = String(pattern).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return String(this).replace(new RegExp(literal, 'g'), replacement);
  });
  if (win.matchMedia) {
    var mql = Object.getPrototypeOf(win.matchMedia('all'));
    if (mql && mql.addListener && !mql.addEventListener) {
      install(mql, 'addEventListener', function (name, fn) {
        if (name === 'change') this.addListener(fn);
      });
      install(mql, 'removeEventListener', function (name, fn) {
        if (name === 'change') this.removeListener(fn);
      });
    }
  }
  if (win.Promise)
    install(win, 'queueMicrotask', function (fn) {
      Promise.resolve()
        .then(fn)
        .catch(function (error) {
          setTimeout(function () {
            throw error;
          }, 0);
        });
    });
  // Older engines only have reduce and concat. These routes use ordinary arrays.
  install(Array.prototype, 'flat', function (depth) {
    var limit = depth === undefined ? 1 : Math.floor(Number(depth));
    return this.reduce(function (all, value) {
      if (limit > 0 && Array.isArray(value)) {
        Array.prototype.push.apply(all, value.flat(limit - 1));
      } else all.push(value);
      return all;
    }, []);
  });
  install(Array.prototype, 'flatMap', function (fn, ctx) {
    return this.map(fn, ctx).flat();
  });
  install(Element.prototype, 'toggleAttribute', function (name, force) {
    var on = arguments.length > 1 ? Boolean(force) : !this.hasAttribute(name);
    if (on) this.setAttribute(name, '');
    else this.removeAttribute(name);
    return on;
  });
  // Limit directional navigation to TV browsers. Do not capture typing, native
  // form controls, menus with their own key handlers or the celebration dialog.
  function remote(event) {
    var key = event.keyCode;
    if (
      !tv ||
      key < 37 ||
      key > 40 ||
      event.defaultPrevented ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey
    )
      return;
    var active = doc.activeElement;
    var host = doc.querySelector('midnight-show-2027');
    var shadow = host && host.shadowRoot;
    if (shadow && shadow.querySelector('dialog[open]')) return;
    if (
      doc.getElementById('simple-show') ||
      (active && (active.isContentEditable || /^(TEXTAREA|INPUT|SELECT|VIDEO|AUDIO)$/.test(active.tagName)))
    )
      return;
    var focus = (shadow && shadow.activeElement) || active;
    var area = doc.querySelector('dialog[open], [aria-modal="true"]') || doc;
    var links = Array.prototype.slice.call(
      area.querySelectorAll('a[href], button:enabled, summary, [tabindex="0"]')
    );
    if (shadow && area === doc)
      links = links.concat(Array.prototype.slice.call(shadow.querySelectorAll('#dock button')));
    var vertical = key === 38 || key === 40;
    var sign = key <= 38 ? -1 : 1;
    var from = focus && focus !== doc.body ? focus.getBoundingClientRect() : null;
    var best = Infinity,
      winner;
    links.forEach(function (node) {
      if (node === focus || node.tabIndex < 0 || node.disabled) return;
      var box = node.getBoundingClientRect();
      if (
        box.width < 4 ||
        box.height < 4 ||
        box.right < 0 ||
        box.left > win.innerWidth ||
        box.bottom < 0 ||
        box.top > win.innerHeight ||
        win.getComputedStyle(node).visibility !== 'visible'
      )
        return;
      var x = box.left + box.width / 2,
        y = box.top + box.height / 2;
      var visible = doc.elementFromPoint(Math.min(win.innerWidth - 1, x), Math.min(win.innerHeight - 1, y));
      if (!visible || (visible !== host && !node.contains(visible))) return;
      var dx = from ? x - from.left - from.width / 2 : x,
        dy = from ? y - from.top - from.height / 2 : y;
      var ahead = sign * (vertical ? dy : dx);
      if (from && ahead < 3) return;
      var score = from ? ahead + Math.abs(vertical ? dx : dy) * 2 : y * 4 + x;
      if (score < best) {
        best = score;
        winner = node;
      }
    });
    event.preventDefault();
    if (winner) winner.focus();
    else if (vertical && area === doc) {
      if (focus && focus.blur) focus.blur();
      win.scrollBy(0, sign * Math.round(win.innerHeight * 0.65));
    }
  }
  if (tv) doc.addEventListener('keydown', remote);
  if (location.pathname !== '/') {
    var noscript = doc.querySelector('#root > noscript');
    if (noscript) {
      var text = noscript.textContent;
      setTimeout(function () {
        if (doc.body.contains(noscript)) {
          var page = doc.createElement('div');
          page.innerHTML = text;
          noscript.parentNode.replaceChild(page, noscript);
        }
      }, 2500);
    }
  }
  var home = location.pathname === '/';
  if (home) {
    // Recover from a parse failure or a blocked bundle without replacing a
    // working app. Leave any later successful mount in charge of its own DOM.
    function recover() {
      if (location.pathname !== '/') return;
      var heading = doc.querySelector('#cinematic-title');
      if (heading && heading.getBoundingClientRect().height > 1) {
        return;
      }
      if (doc.querySelector('[data-search-prerender] .landing-hero')) return;
      if (doc.querySelector('#reading-page')) return;
      var original = doc.getElementById('root');
      var simple = doc.createElement('div');
      simple.id = 'reading-page';
      simple.innerHTML =
        '<header><a href="/"><img alt="Vamsi Marripudi" src="/vm-mark.svg"></a><nav><a href="/about">About</a><a href="/work">Work</a><a href="/kravia">KRAVIA</a><a href="/contact">Contact</a></nav></header><main><small>Hi, I’m Vamsi Marripudi</small><h1>Building useful things,<br>sharing <em>real stories.</em></h1><p>CTO at KRAVIA, developer, writer and lifelong learner. I build products, write about technology and life, and share what I learn along the way.</p><div><a href="/work">View my work</a><a href="/contact">Contact</a></div></main>';
      var hook = original || doc.querySelector('main');
      if (hook) {
        hook.classList.add('unavailable-content');
        if (win.MutationObserver) {
          var observer = new MutationObserver(function () {
            var title = doc.querySelector('#cinematic-title');
            if (!title || simple.contains(title)) return;
            hook.classList.remove('unavailable-content');
            root.removeAttribute('data-reading');
            simple.parentNode.removeChild(simple);
            observer.disconnect();
          });
          observer.observe(doc.body, { childList: true, subtree: true });
        }
      }
      root.setAttribute('data-reading', 'true');
      doc.body.appendChild(simple);
    }
    var modules = 'noModule' in doc.createElement('script');
    setTimeout(recover, !modules ? 20 : tv ? 3200 : 8000);
  }

  // Independent boot path for a failed module load or an unhydrated page.
  // Normal visits do not load any celebration assets outside the event.
  if (location.pathname !== '/') return;
  var slot = 'midnight-show-2027';
  var start = Date.UTC(2026, 11, 31, 12, 30);
  var midnight = Date.UTC(2026, 11, 31, 18, 30);
  var quiet = Date.UTC(2027, 0, 5, 18, 30);
  var end = Date.UTC(2027, 0, 7, 18, 30);
  var review = /(?:^|[?&])celebrate=2027(?:&|$)/.test(location.search);
  var nextTimer, checkTimer;
  function check() {
    clearTimeout(nextTimer);
    clearTimeout(checkTimer);
    var now = Date.now();
    var phase =
      location.pathname !== '/' || location.hash
        ? ''
        : review
          ? 'review'
          : now < start || now >= end
            ? ''
            : now < midnight
              ? 'countdown'
              : now < quiet
                ? 'live'
                : 'quiet';
    var next = now < start ? start : now < midnight ? midnight : now < quiet ? quiet : end;
    if (!review && now < end) nextTimer = setTimeout(check, Math.min(2147483000, next - now + 15));
    var previous = doc.querySelector('[data-show-fallback]');
    if (previous && previous.getAttribute('data-mode') !== phase) {
      if (previous.stopShow) previous.stopShow();
      previous.parentNode.removeChild(previous);
    }
    if (!phase || (previous && previous.parentNode && previous.getAttribute('data-mode') === phase)) return;
    checkTimer = setTimeout(
      function () {
        if (location.pathname !== '/' || location.hash) return;
        var host = doc.querySelector(slot);
        if (host && host.shadowRoot && host.shadowRoot.querySelector('dialog')) return;
        if (doc.getElementById('simple-show') || doc.getElementById('simple-dock')) return;
        if (!host) {
          host = doc.createElement(slot);
          host.setAttribute('data-mode', phase);
          host.setAttribute('data-show-fallback', 'true');
          doc.body.appendChild(host);
        }
        function simple() {
          if (doc.querySelector('script[data-simple-show]')) {
            if (win.openSimpleShow) win.openSimpleShow(host);
            return;
          }
          var script = doc.createElement('script');
          script.src = '/new-year-2027/simple.js';
          script.setAttribute('data-simple-show', '');
          script.onload = function () {
            var current = doc.querySelector(slot);
            if (current) win.openSimpleShow(current);
          };
          script.onerror = function () {
            script.parentNode.removeChild(script);
          };
          doc.head.appendChild(script);
        }
        if (
          !win.customElements ||
          !win.HTMLDialogElement ||
          !win.FontFace ||
          !win.Element.prototype.attachShadow ||
          !('noModule' in doc.createElement('script'))
        ) {
          simple();
          return;
        }
        if (!doc.querySelector('script[data-midnight2027]') && !win.customElements.get(slot)) {
          var script = doc.createElement('script');
          script.type = 'module';
          script.setAttribute('data-midnight2027', '');
          script.src = '/new-year-2027/main.mjs?v=2';
          script.onerror = simple;
          doc.head.appendChild(script);
        }
        setTimeout(function () {
          if (doc.body.contains(host) && !host.shadowRoot) simple();
        }, 5500);
      },
      tv ? 500 : 3500
    );
  }
  check();
  doc.addEventListener('visibilitychange', check);
  win.addEventListener('pageshow', check);
  win.addEventListener('hashchange', check);
  win.addEventListener('popstate', check);
})(window, document);
