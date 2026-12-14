// Add one line to use it: <script src="https://call.juyue.tw/widget.js" data-site-key="pk_xxx" async></script>
(() => {
  const script = document.currentScript;
  const key = script && script.dataset.siteKey;
  if (!key || !/^pk_[A-Za-z0-9_-]{8,64}$/.test(key)) return;
  const origin = new URL(script.src).origin;
  const asked = (navigator.language || '').toLowerCase();
  const t = (zh, en, ja) => (asked.startsWith('zh') ? zh : asked.startsWith('ja') ? ja : en);
  const label = script.dataset.label || t('線上通話', 'Call us', 'オンライン通話');

  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .shell { --ease: cubic-bezier(.2,.8,.2,1); position: fixed; z-index: 2147483000; right: 24px; bottom: 24px; overflow: hidden; width: var(--bw); height: var(--bh); border-radius: calc(var(--bh) / 2); background: var(--color); font-family: system-ui, "PingFang TC", "Noto Sans TC", sans-serif; transition: width .46s var(--ease), height .46s var(--ease), right .46s var(--ease), left .46s var(--ease), bottom .46s var(--ease), border-radius .46s var(--ease), background-color .3s; }
    .left { right: auto; left: 24px; }
    .sharp { border-radius: 0; }
    .open { width: min(var(--pw), calc(100% - 48px)); height: min(var(--ph), calc(100% - 48px)); border-radius: 20px; background: #f1f1ee; }
    .open.sharp { border-radius: 0; }
    .open.plain { border-radius: 28px; }
    .open.dark { background: #141414; }
    button { appearance: none; border: 0; margin: 0; background: none; cursor: pointer; font-family: inherit; }
    button:focus-visible { outline: 2px solid currentColor; outline-offset: -5px; }
    .launch { position: absolute; left: 0; bottom: 0; width: var(--bw); height: var(--bh); padding: 0; display: flex; align-items: center; justify-content: center; white-space: nowrap; color: var(--on); font-size: calc(15px * var(--k)); font-weight: 600; line-height: 1; transition: opacity .15s .1s, transform .15s; }
    .launch:active { transform: scale(.96); }
    .open .launch { opacity: 0; pointer-events: none; visibility: hidden; transition-delay: 0s; }
    svg { fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
    .launch svg { width: calc(24px * var(--k)); height: calc(24px * var(--k)); }
    .view { position: absolute; left: 0; bottom: 0; width: 100%; height: 100%; padding-top: 52px; opacity: 0; transition: opacity .12s; }
    .ready .view { opacity: 1; transition: opacity .24s; }
    iframe { display: block; width: 100%; height: 100%; border: 0; }
    .close { position: absolute; top: 8px; right: 10px; width: 44px; height: 44px; display: grid; place-items: center; color: #676762; }
    .dark .close { color: #a0a0a0; }
    .close svg { width: 20px; height: 20px; }
    /* On a phone the call takes the whole screen. Percentages, because vh on iPhone counts the area behind the address bar. */
    @media (max-width: 600px), (max-height: 480px) {
      .shell { right: 16px; bottom: 16px; }
      .left { right: auto; left: 16px; }
      .open, .open.sharp, .open.plain { right: 0; bottom: 0; width: 100%; height: 100%; border-radius: 0; }
      .open.left { left: 0; }
      .view { padding-top: calc(52px + env(safe-area-inset-top, 0px)); }
      .close { top: calc(4px + env(safe-area-inset-top, 0px)); }
    }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }`;

  const ICONS = {
    phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
    x: 'M18 6 6 18M6 6l12 12',
  };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', ICONS[name]);
    svg.append(path);
    return svg;
  }

  // Colours are chosen by the site owner, so pick whichever of black or white can be read on them.
  function textOn(color) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? '#1a1a1a' : '#ffffff';
  }

  // The page must not scroll behind the call window. Safari on iPhone ignores overflow alone, so pin the body.
  function lockScroll() {
    const body = document.body;
    const y = window.scrollY;
    const gutter = window.innerWidth - document.documentElement.clientWidth;
    const saved = body.getAttribute('style');
    Object.assign(body.style, { position: 'fixed', top: `-${y}px`, left: '0', right: '0', overflow: 'hidden', paddingRight: `${gutter}px` });
    return () => {
      if (saved === null) body.removeAttribute('style');
      else body.setAttribute('style', saved);
      window.scrollTo({ top: y, behavior: 'instant' });
    };
  }

  function mount(style) {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    // A shared sheet is not blocked by the page's style rules; older browsers get a style tag.
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      root.adoptedStyleSheets = [sheet];
    } catch {
      const tag = document.createElement('style');
      tag.textContent = CSS;
      root.append(tag);
    }

    const scale = { small: 0.9, large: 1.15 }[style.size] || 1;
    const shell = document.createElement('div');
    shell.classList.add('shell', style.shape, style.side);
    const set = (name, value) => shell.style.setProperty(name, value);
    set('--k', scale);
    set('--color', style.color);
    set('--on', textOn(style.color));
    set('--pw', `${380 * scale}px`);
    set('--ph', `${660 * scale}px`);

    const launch = document.createElement('button');
    launch.type = 'button';
    launch.className = 'launch';
    if (style.shape === 'plain') { launch.append(icon('phone')); launch.setAttribute('aria-label', label); } else launch.textContent = label;
    shell.append(launch);
    root.append(shell);

    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    const paint = () => shell.classList.toggle('dark', style.tone === 'dark' || (style.tone === 'auto' && dark.matches));
    dark.addEventListener('change', paint);
    paint();

    let view, unlock;
    function open() {
      if (view) return;
      const frame = document.createElement('iframe');
      frame.src = `${origin}/embed/${encodeURIComponent(key)}`;
      frame.allow = 'microphone';
      frame.title = label;
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'close';
      close.setAttribute('aria-label', t('關閉', 'Close', '閉じる'));
      close.append(icon('x'));
      close.addEventListener('click', shut);
      view = document.createElement('div');
      view.className = 'view';
      view.append(frame, close);
      shell.append(view);
      unlock = lockScroll();
      shell.getBoundingClientRect();
      shell.classList.add('open');
      setTimeout(() => shell.classList.add('ready'), 180);
      close.focus({ preventScroll: true });
    }
    function shut() {
      if (!view) return;
      const old = view;
      view = undefined;
      shell.classList.remove('open', 'ready');
      unlock();
      // Removing the frame also hangs up, so only wait for the fade.
      setTimeout(() => old.remove(), 130);
      launch.focus({ preventScroll: true });
    }
    launch.addEventListener('click', open);
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') shut(); });

    // The button grows into the window, so it needs real numbers instead of "auto".
    const height = Math.max(44, Math.round((style.shape === 'plain' ? 56 : 46) * scale));
    set('--bh', `${height}px`);
    set('--bw', 'auto');
    document.body.append(host);
    if (style.shape === 'plain') set('--bw', `${height}px`);
    else {
      const range = document.createRange();
      range.selectNodeContents(launch);
      set('--bw', `${Math.ceil(range.getBoundingClientRect().width + 48 * scale)}px`);
    }
  }

  const fallback = { shape: 'soft', tone: 'auto', side: 'right', size: 'normal', color: '#f26821' };
  const giveUp = new AbortController();
  setTimeout(() => giveUp.abort(), 2500);
  fetch(`${origin}/v1/sites/${encodeURIComponent(key)}/style`, { signal: giveUp.signal, credentials: 'omit' })
    .then((res) => (res.ok ? res.json() : fallback))
    .catch(() => fallback)
    .then((style) => mount({ ...fallback, ...style }));
})();
