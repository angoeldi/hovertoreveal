/*!
 * HoverLog 0.1.0
 * Drop-in hover reveal + event logging with local storage and batch flush.
 * Public API: HoverLog.attach, configure, getEvents, clearEvents, flush, help, version.
 */
(function (root, factory) {
  if (typeof module === "object" && typeof module.exports === "object") {
    module.exports = factory();
  } else {
    root.HoverLog = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  const VERSION = "0.1.0";
  const LS_KEY_EVENTS = "hoverlog_events";
  const LS_KEY_SESSION = "hoverlog_session_id";
  const STYLE_ID = "hoverlog-styles";
  const STATE = new WeakMap(); // per-element: {hoverStart, handlers, opts}
  const inMemory = [];

  const DEFAULTS = {
    category: "generic",
    truncate: { type: "words", words: 1, chars: 24 },
    addEyeIcon: true,
    logHover: true,
    logClick: true,
    hoverScale: true,
    disabled: false,
    maxEvents: 1000,
  };

  const CONFIG = {
    autoFlushUrl: null,
    observe: true,
  };

  const IS_TOUCH_DEVICE =
    typeof window !== "undefined" &&
    ("ontouchstart" in window ||
      (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0));

  function isTouchPointer(e) {
    return e && (e.pointerType === "touch" || (e.type || "").indexOf("touch") === 0);
  }

  function uuid() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
    return "hl_" + Math.random().toString(36).slice(2);
  }

  function sessionId() {
    try {
      let id = localStorage.getItem(LS_KEY_SESSION);
      if (!id) {
        id = uuid();
        localStorage.setItem(LS_KEY_SESSION, id);
      }
      return id;
    } catch {
      return "mem_" + uuid();
    }
  }

  // use localStorage for persistence; fall back to an in-memory array when unavailable
  function readStore() {
    try {
      const raw = localStorage.getItem(LS_KEY_EVENTS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return inMemory.slice();
    }
  }

  function writeStore(arr) {
    try {
      localStorage.setItem(LS_KEY_EVENTS, JSON.stringify(arr));
    } catch {
      inMemory.length = 0;
      Array.prototype.push.apply(inMemory, arr);
    }
  }

  // buffer events locally with a cap to avoid unbounded growth
  function pushEvent(ev, maxEvents) {
    const arr = readStore();
    arr.push(ev);
    if (arr.length > (maxEvents || DEFAULTS.maxEvents)) {
      arr.splice(0, arr.length - (maxEvents || DEFAULTS.maxEvents));
    }
    writeStore(arr);
    if (
      typeof window !== "undefined" &&
      typeof window.dispatchEvent === "function" &&
      typeof window.CustomEvent === "function"
    ) {
      try {
        window.dispatchEvent(new window.CustomEvent("hoverlog", { detail: ev }));
      } catch (e) {
        // ignore dispatch errors
        void e;
      }
    }
  }

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const css = [
      ".hl-btn{transition:transform .15s, box-shadow .15s;}",
      ".hl-hovered{transform:scale(1.03); box-shadow:0 4px 14px rgba(0,0,0,.12);}",
      ".hl-truncated .hl-eye{display:inline-flex;}",
      ".hl-hovered .hl-eye{display:none;}",
      ".hl-eye{width:1em;height:1em;margin-left:.5em;opacity:.6;vertical-align:text-bottom;}",
      ".hl-touch-hint{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6);color:#fff;font-size:.8em;border-radius:inherit;pointer-events:none;}",
      ".hl-visually-hidden{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}",
      ".hl-muted{opacity:.5;pointer-events:none;}"
    ].join("");
    const el = document.createElement("style");
    el.id = STYLE_ID;
    el.textContent = css;
    document.head.appendChild(el);
  }

  function wordsTruncate(s, n) {
    const t = String(s || "").trim();
    const parts = t.split(/\s+/);
    if (parts.length <= n) return parts.slice(0, n).join(" ");
    return parts.slice(0, n).join(" ") + " (...)";
  }

  function charsTruncate(s, n) {
    const t = String(s || "");
    return t.length > n ? t.slice(0, n) + " (...)" : t;
  }

  function computeTruncated(full, strat) {
    if (strat && strat.type === "chars") return charsTruncate(full, strat.chars || DEFAULTS.truncate.chars);
    return wordsTruncate(full, (strat && strat.words) || DEFAULTS.truncate.words);
  }

  function textOf(el) {
    const tag = el.tagName.toLowerCase();
    if (tag === "input") return el.value;
    return el.textContent;
  }

  function setText(el, s) {
    if (!el) return;
    if (el.nodeType === 3) {
      // text node
      el.nodeValue = s;
      return;
    }
    const tag = el.tagName.toLowerCase();
    if (tag === "input") {
      el.value = s;
    } else {
      el.textContent = s;
    }
  }

  function createEye() {
    const span = document.createElement("span");
    span.className = "hl-eye";
    span.setAttribute("aria-hidden", "true");

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "1em");
    svg.setAttribute("height", "1em");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z");
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "3");

    svg.appendChild(path);
    svg.appendChild(circle);
    span.appendChild(svg);
    return span;
  }

  function now() { return Date.now(); }

  function datasetOpts(el) {
    const d = el.dataset || {};
    const out = {};
    if (d.hoverlogCategory) out.category = d.hoverlogCategory;
    if (d.hoverlogDisabled === "true") out.disabled = true;
    if (d.hoverlogTruncate === "chars") {
      out.truncate = { type: "chars", chars: Number(d.hoverlogChars || DEFAULTS.truncate.chars) };
    } else if (d.hoverlogTruncate === "words" || d.hoverlogTruncate === "first-word") {
      out.truncate = { type: "words", words: Number(d.hoverlogWords || DEFAULTS.truncate.words) };
    } else if (d.hoverlogWords) {
      out.truncate = { type: "words", words: Number(d.hoverlogWords) };
    }
    if (d.hoverlogAddEye === "false") out.addEyeIcon = false;
    if (d.hoverlogText) out.fullText = d.hoverlogText;
    return out;
  }

  function baseEvent(el, opts) {
    return {
      ts: new Date().toISOString(),
      path: location.pathname + location.search,
      pageTitle: document.title,
      sessionId: sessionId(),
      elementId: el.dataset.hoverlogId || el.id || (el.dataset.hoverlogId = uuid()),
      category: opts.category || DEFAULTS.category,
      text: el.dataset.hlFullText || textOf(el),
    };
  }

  function logHoverStart(el, opts) {
    if (!opts.logHover) return;
    const ev = Object.assign(baseEvent(el, opts), { type: "hover_start" });
    pushEvent(ev, opts.maxEvents);
  }

  function logHoverEnd(el, opts, duration) {
    if (!opts.logHover) return;
    const ev = Object.assign(baseEvent(el, opts), { type: "hover_end", hoverDurationMs: duration });
    pushEvent(ev, opts.maxEvents);
  }

  function logClick(el, opts, duration) {
    if (!opts.logClick) return;
    const ev = Object.assign(baseEvent(el, opts), { type: "click", hoverDurationMs: duration });
    pushEvent(ev, opts.maxEvents);
  }

  function logTap(el, opts) {
    const ev = Object.assign(baseEvent(el, opts), { type: "tap" });
    pushEvent(ev, opts.maxEvents);
  }

  function applyPresentation(el, opts, state, hovered) {
    if (!el.dataset.hlFullText) return;
    const full = el.dataset.hlFullText;
    const truncated = el.dataset.hlTruncatedText;

    if (state.touchHint) state.touchHint.style.display = hovered ? "none" : "";

    if (hovered) {
      if (state.textNodes && state.textNodes.length > 1) {
        state.textNodes.forEach((n, i) => setText(n, state.origTexts[i]));
      } else {
        setText(state.textNode || el, full);
      }
      if (opts.addEyeIcon && state.eye && el.tagName.toLowerCase() !== "input") {
        // no eye in hovered state
        if (state.eye.parentNode === el) el.removeChild(state.eye);
      }
      el.classList.add("hl-hovered");
      el.classList.remove("hl-truncated");
    } else {
      if (state.textNodes && state.textNodes.length > 1) {
        setText(state.textNodes[0], truncated);
        for (let i = 1; i < state.textNodes.length; i++) setText(state.textNodes[i], "");
      } else {
        setText(state.textNode || el, truncated);
      }
      if (opts.addEyeIcon && state.eye && el.tagName.toLowerCase() !== "input") {
        if (state.eye.parentNode !== el) el.appendChild(state.eye);
      }
      el.classList.add("hl-truncated");
      el.classList.remove("hl-hovered");
    }
    el.setAttribute("aria-expanded", hovered ? "true" : "false");
    el.setAttribute("data-hoverlog-expanded", hovered ? "true" : "false");
  }

  function instrument(el, opts) {
    ensureStyles();
    const tag = el.tagName.toLowerCase();
    const isInputButton = tag === "input" && /^(button|submit)$/.test(el.type || "");
    const supportsPresentation = tag !== "tr";

    const derived = Object.assign({}, DEFAULTS, opts || {}, datasetOpts(el));
    if (!supportsPresentation) {
      derived.addEyeIcon = false;
      derived.hoverScale = false;
    }

    let full = null;
    let textNode = null;
    let textNodes = [];
    let origTexts = [];
    if (supportsPresentation) {
      try {
        const doc = el.ownerDocument || document;
        const win = doc.defaultView || window;
        const NF = win && win.NodeFilter;
        if (doc.createTreeWalker && NF) {
          const walker = doc.createTreeWalker(
            el,
            NF.SHOW_TEXT,
            {
              acceptNode: function (n) {
                return n.nodeValue.trim() ? NF.FILTER_ACCEPT : NF.FILTER_SKIP;
              },
            }
          );
          let n = walker.nextNode();
          while (n) {
            textNodes.push(n);
            origTexts.push(n.nodeValue);
            n = walker.nextNode();
          }
          textNode = textNodes[0] || null;
        }
      } catch (e) {
        void e;
      }
      const agg = textNodes.map((n) => n.nodeValue).join("");
      full = derived.fullText || agg || textOf(el) || "";
      el.dataset.hlFullText = full;
      el.dataset.hlTruncatedText = computeTruncated(full, derived.truncate);
    }

    if (supportsPresentation) {
      if (!el.classList.contains("hl-btn")) el.classList.add("hl-btn");
      if (derived.disabled || el.hasAttribute("disabled")) el.classList.add("hl-muted");
      if (!el.hasAttribute("tabindex") && !el.matches("a,button,input,textarea,select")) {
        el.tabIndex = 0;
      }
      if (!el.hasAttribute("role") && !el.matches("a,button,input,textarea,select")) {
        el.setAttribute("role", "button");
      }
      if (!el.hasAttribute("aria-expanded")) {
        el.setAttribute("aria-expanded", "false");
      }
    }

    let srHint = null;
    if (supportsPresentation) {
      srHint = document.createElement("span");
      srHint.className = "hl-visually-hidden";
      const hintId = "hl-sr-" + uuid();
      srHint.id = hintId;
      srHint.textContent = "Press Enter or Space to toggle full text";
      el.appendChild(srHint);
      el.setAttribute(
        "aria-describedby",
        (el.getAttribute("aria-describedby")
          ? el.getAttribute("aria-describedby") + " "
          : "") + hintId
      );
    }

    let eye = null;
    if (supportsPresentation && derived.addEyeIcon && !isInputButton) {
      eye = createEye();
    }

    let touchHint = null;
    if (supportsPresentation && IS_TOUCH_DEVICE) {
      touchHint = document.createElement("span");
      touchHint.className = "hl-touch-hint";
      touchHint.setAttribute("aria-hidden", "true");
      touchHint.textContent = "Tap to reveal";
      el.appendChild(touchHint);
    }

    const state = {
      hoverStart: null,
      eye: eye,
      touchHint: touchHint,
      opts: derived,
      leaveTimer: null,
      textNode: textNode,
      textNodes: textNodes,
      origTexts: origTexts,
    };
    STATE.set(el, state);

    if (supportsPresentation) {
      // initial presentation
      applyPresentation(el, derived, state, false);
      if (eye && eye.parentNode !== el && el.tagName.toLowerCase() !== "input") el.appendChild(eye);
    }

    function onEnter() {
      if (derived.disabled || el.hasAttribute("disabled")) return;
      if (state.leaveTimer) {
        clearTimeout(state.leaveTimer);
        state.leaveTimer = null;
        return;
      }
      if (state.hoverStart !== null) return; // already hovered
      state.hoverStart = now();
      if (derived.hoverScale) el.classList.add("hl-hovered");
      applyPresentation(el, derived, state, true);
      logHoverStart(el, derived);
    }

    function onLeave() {
      if (derived.disabled || el.hasAttribute("disabled")) return;
      if (state.hoverStart === null) {
        applyPresentation(el, derived, state, false);
        return;
      }
      const duration = now() - state.hoverStart;
      state.leaveTimer = setTimeout(function () {
        state.hoverStart = null;
        applyPresentation(el, derived, state, false);
        logHoverEnd(el, derived, duration);
        state.leaveTimer = null;
      }, 30);
    }

    function onClick() {
      if (derived.disabled || el.hasAttribute("disabled")) return;
      if (state.leaveTimer) {
        clearTimeout(state.leaveTimer);
        state.leaveTimer = null;
      }
      let duration = 0;
      if (state.hoverStart !== null) duration = now() - state.hoverStart;
      state.hoverStart = null;
      applyPresentation(el, derived, state, false);
      logClick(el, derived, duration);
    }

    const handlers = {
      pointerenter: onEnter,
      focusin: onEnter,
      pointerleave: onLeave,
      blur: onLeave,
      click: onClick,
      pointerdown: function (e) {
        if (!isTouchPointer(e)) return;
        e.preventDefault();
        const expanded = el.getAttribute("data-hoverlog-expanded") === "true";
        if (!expanded) onEnter(e);
        else onLeave(e);
        logTap(el, derived);
      },
      keydown: function (e) {
        if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;
        e.preventDefault();
        const expanded = el.getAttribute("data-hoverlog-expanded") === "true";
        if (!expanded) onEnter(e);
        else onLeave(e);
        logClick(el, derived, 0);
      },
    };
    Object.keys(handlers).forEach(function (k) { el.addEventListener(k, handlers[k]); });
    state.handlers = handlers;

    return el;
  }

  function detach(el) {
    const st = STATE.get(el);
    if (!st) return;
    Object.keys(st.handlers || {}).forEach(function (k) {
      el.removeEventListener(k, st.handlers[k]);
    });
    STATE.delete(el);
  }

  /**
   * Attach hover/tap reveal handlers to elements matching a selector or nodes.
   * @param {string|Element|NodeList|Array<Element>} selectorOrElements Elements or selector.
   * @param {Object} [opts] Per-element options.
   * @returns {Array<Element>} Instrumented elements.
   */
  function attach(selectorOrElements, opts) {
    const els = typeof selectorOrElements === "string"
      ? document.querySelectorAll(selectorOrElements)
      : selectorOrElements;
    return Array.prototype.map.call(els, function (el) { return instrument(el, opts); });
  }

  // observe DOM for [data-hoverlog]
  let observer = null;
  function startObserver() {
    if (observer || !CONFIG.observe) return;
    observer = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === "childList") {
          m.addedNodes.forEach(function (n) {
            if (n.nodeType === 1) {
              if (n.hasAttribute && n.hasAttribute("data-hoverlog")) instrument(n, {});
              const q = n.querySelectorAll ? n.querySelectorAll("[data-hoverlog]") : [];
              if (q.length) attach(q, {});
            }
          });
        }
        if (m.type === "attributes" && m.target && m.attributeName === "data-hoverlog") {
          if (m.target.hasAttribute("data-hoverlog")) instrument(m.target, {});
          else detach(m.target);
        }
      });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-hoverlog"] });
  }

  const HAS_DOM = typeof document !== "undefined" && typeof addEventListener !== "undefined";
  if (HAS_DOM) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        attach("[data-hoverlog]");
        startObserver();
      });
    } else {
      attach("[data-hoverlog]");
      startObserver();
    }
  }

  // sending
  function send(url, method, headers, payload) {
    if (!url) return Promise.resolve(false);
    if (navigator.sendBeacon && method === "POST") {
      const ok = navigator.sendBeacon(url, new Blob([JSON.stringify(payload)], { type: "application/json" }));
      return Promise.resolve(!!ok);
    }
    return fetch(url, {
      method: method || "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, headers || {}),
      body: JSON.stringify(payload),
      keepalive: true,
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }

  /**
   * Flush buffered events to the server.
   * @param {Object} [opts]
   * @param {string} [opts.url] Endpoint to send events to.
   * @param {string} [opts.method] HTTP method (default POST).
   * @param {number} [opts.batchSize] Number of events per request.
   * @param {Object} [opts.headers] Extra request headers.
   * @param {Function} [opts.transform] Transform payload before sending.
   * @returns {Promise<{sent:number, remaining:number, error?:string}>}
   */
  async function flush(opts) {
    opts = opts || {};
    const url = opts.url || CONFIG.autoFlushUrl;
    const method = opts.method || "POST";
    const batchSize = opts.batchSize || 200;
    const headers = opts.headers || {};
    const transform = opts.transform;

    if (!url) return { sent: 0, remaining: readStore().length, error: "no url" };

    const arr = readStore();
    let sent = 0;
    while (arr.length) {
      const batch = arr.splice(0, batchSize);
      const payload = transform ? transform(batch) : { events: batch, sessionId: sessionId(), sentAt: new Date().toISOString() };
      const ok = await send(url, method, headers, payload);
      if (!ok) {
        // put back and stop
        Array.prototype.unshift.apply(arr, batch);
        writeStore(arr);
        return { sent: sent, remaining: arr.length, error: "send failed" };
      }
      sent += batch.length;
      writeStore(arr);
    }
    return { sent: sent, remaining: 0 };
  }

  /**
   * Configure global options affecting all attached elements.
   * @param {{autoFlushUrl?: string, observe?: boolean}} cfg
   * @returns {void}
   */
  function configure(cfg) {
    Object.assign(CONFIG, cfg || {});
  }

  /**
   * Retrieve buffered events.
   * @returns {Array<Object>} queued events
   */
  function getEvents() { return readStore(); }

  /**
   * Clear buffered events.
   * @returns {void}
   */
  function clearEvents() { writeStore([]); }

  /**
   * Get the current session identifier.
   * @returns {string}
   */
  function getSessionId() { return sessionId(); }

  // auto flush on pagehide if configured
  if (HAS_DOM) addEventListener("pagehide", function () { if (CONFIG.autoFlushUrl) flush({ url: CONFIG.autoFlushUrl }); });

  function help() {
    const msg = [
      "HoverLog " + VERSION,
      "",
      "Quick start:",
      '1) Add data-hoverlog to any element:',
      '   <button data-hoverlog data-hoverlog-id="opt1" data-hoverlog-category="competence">A long option text here</button>',
      "2) Optionally configure auto flush:",
      "   HoverLog.configure({ autoFlushUrl: '/api/hoverlog' });",
      "3) Manual attach also works: HoverLog.attach('.btn');",
      "",
      "Attrs:",
      "  data-hoverlog            enable on this element",
      "  data-hoverlog-id         stable id (fallbacks to element.id or random)",
      "  data-hoverlog-category   e.g. competence | persistence | control | navigation",
      "  data-hoverlog-text       override full text if inner text is not desired",
      "  data-hoverlog-truncate   'words' (default) or 'chars'",
      "  data-hoverlog-words      number of words when truncate='words' (default 1)",
      "  data-hoverlog-chars      number of chars when truncate='chars'",
      "  data-hoverlog-add-eye    'false' to hide the eye icon",
      "  data-hoverlog-disabled   'true' to disable",
      "",
      "API:",
      "  HoverLog.attach(selectorOrElements, opts)",
      "  HoverLog.configure({ autoFlushUrl, observe })",
      "  HoverLog.getSessionId()",
      "  HoverLog.getEvents(), HoverLog.clearEvents()",
      "  await HoverLog.flush({ url, batchSize, headers, transform })",
    ].join("\n");
    console.log(msg);
    return msg;
  }

  return {
    attach: attach,
    detach: detach,
    configure: configure,
    getEvents: getEvents,
    clearEvents: clearEvents,
    getSessionId: getSessionId,
    flush: flush,
    help: help,
    version: VERSION,
  };
});
