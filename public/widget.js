// Add one line to use it: <script src="https://call.juyue.tw/widget.js" data-site-key="pk_xxx" async></script>
(() => {
  const script = document.currentScript;
  const key = script && script.dataset.siteKey;
  if (!key || !/^pk_[A-Za-z0-9_-]{8,64}$/.test(key)) return;
  const origin = new URL(script.src).origin;
  const zh = (navigator.language || '').toLowerCase().startsWith('zh');

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = script.dataset.label || (zh ? '線上通話' : 'Call us');
  button.style.cssText = 'position:fixed;right:24px;bottom:24px;z-index:2147483000;border:0;border-radius:999px;padding:14px 24px;background:#f26821;color:#fff;font:600 15px/1 system-ui,sans-serif;cursor:pointer';

  let frame, restoreScroll;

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

  button.addEventListener('click', () => {
    if (frame) { frame.remove(); frame = undefined; restoreScroll(); button.textContent = script.dataset.label || (zh ? '線上通話' : 'Call us'); return; }
    frame = document.createElement('iframe');
    frame.src = `${origin}/embed/${encodeURIComponent(key)}`;
    frame.allow = 'microphone';
    frame.title = zh ? '線上通話' : 'Call';
    frame.style.cssText = 'position:fixed;right:24px;bottom:84px;width:min(380px,calc(100vw - 48px));height:min(640px,calc(100vh - 120px));border:0;border-radius:20px;background:#fff;z-index:2147483000';
    document.body.append(frame);
    restoreScroll = lockScroll();
    button.textContent = zh ? '關閉' : 'Close';
  });
  document.body.append(button);
})();
