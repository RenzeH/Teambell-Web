// Teambell call window. All text is written with textContent; no HTML is ever assembled.
(() => {
  const app = document.getElementById('app');
  const remote = document.getElementById('remote');
  const { siteKey, turnstileKey } = app.dataset;

  // Site owners pick any colour. Keep it readable on the window behind it, in light and in dark.
  const look = document.documentElement;
  const darkMode = window.matchMedia('(prefers-color-scheme: dark)');
  const light = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
  function paint() {
    const dark = look.dataset.tone === 'dark' || (look.dataset.tone === 'auto' && darkMode.matches);
    look.classList.toggle('dark', dark);
    const [back, ink] = dark ? ['#141414', '#f4f4f4'] : ['#f1f1ee', '#1a1a1a'];
    const chosen = look.dataset.color;
    const fill = contrast(chosen, back) < 1.25 ? ink : chosen;
    look.style.setProperty('--accent', fill);
    look.style.setProperty('--on', light(fill) > 0.36 ? '#1a1a1a' : '#ffffff');
    look.style.setProperty('--link', contrast(fill, back) < 2.6 ? ink : fill);
  }
  darkMode.addEventListener('change', paint);
  paint();

  // Every new screen rises in line by line. Screens that only update their text stay still.
  let still = false;
  new MutationObserver((records) => {
    if (still) { still = false; return; }
    let order = 0;
    for (const node of records.flatMap((r) => [...r.addedNodes])) {
      const group = node.tagName === 'FORM' || node.className === 'content' ? [...node.children] : [node];
      for (const el of group) {
        el.style.setProperty('--i', Math.min(order, 10));
        el.classList.add('in');
        order += 1;
      }
    }
  }).observe(app, { childList: true });

  function drawing(className, d) {
    const wrap = document.createElement('div');
    wrap.className = className;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    svg.append(path);
    const disc = document.createElement('i');
    disc.append(svg);
    wrap.append(document.createElement('b'), document.createElement('b'), disc);
    return wrap;
  }
  const PHONE = 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z';

  const BARS = 28;
  /** Real loudness from 0 to 1, newest on the right. */
  const levels = new Array(BARS).fill(0);
  function wave() {
    const el = document.createElement('div');
    el.className = 'wave';
    el.id = 'wave';
    el.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < BARS; i += 1) el.append(document.createElement('span'));
    return el;
  }
  function pushLevel(value) {
    levels.shift();
    levels.push(Math.min(1, Math.sqrt(Math.max(0, value)) * 1.6));
    const el = document.getElementById('wave');
    if (el) [...el.children].forEach((bar, i) => { bar.style.transform = `scaleY(${Math.max(0.06, levels[i])})`; });
  }
  const asked = (navigator.language || 'en').toLowerCase();
  const lang = ['zh', 'ja'].find((code) => asked.startsWith(code)) || 'en';
  const t = (zhText, enText, jaText) => ({ zh: zhText, en: enText, ja: jaText })[lang];
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : lang;

  const ENDED_TEXT = {
    completed: [t('通話已結束', 'Call ended', '通話が終了しました'), t('感謝您的來電。', 'Thank you for calling.', 'お電話ありがとうございました。')],
    declined: [t('目前無法接聽', 'Unable to answer', '応答できません'), t('對方暫時無法接聽，請稍後再試。', 'They are unavailable right now. Please try again later.', '現在電話に出られません。しばらくしてからおかけ直しください。')],
    no_answer: [t('目前無人接聽', 'No answer', '応答がありません'), t('對方暫時無法接聽，請稍後再試。', 'They are unavailable right now. Please try again later.', '現在電話に出られません。しばらくしてからおかけ直しください。')],
    unreachable: [t('目前無法接通', 'Unable to connect', '接続できません'), t('請稍後再試。', 'Please try again later.', 'しばらくしてからお試しください。')],
    canceled: [t('已取消', 'Canceled', 'キャンセルしました'), ''],
    dropped: [t('連線中斷', 'Connection lost', '接続が切れました'), t('請檢查網路後再試一次。', 'Please check your connection and try again.', 'ネットワークを確認してもう一度お試しください。')],
    max_duration: [t('通話已結束', 'Call ended', '通話が終了しました'), t('已達單次通話時間上限。', 'The maximum call length was reached.', '1回の通話時間の上限に達しました。')],
  };

  const DIAL_CODES = ['886', '86', '852', '853', '65', '60', '81', '82', '1', '44', '61', '49', '33', '39', '66', '84', '62', '63', '91'];
  const REGION_DIAL = { TW: '886', CN: '86', HK: '852', MO: '853', SG: '65', MY: '60', JP: '81', KR: '82', US: '1', CA: '1', GB: '44', AU: '61', DE: '49', FR: '33', IT: '39', TH: '66', VN: '84', ID: '62', PH: '63', IN: '91' };
  const MISSED = new Set(['no_answer', 'declined', 'unreachable']);
  const VOICE_RATE = 16000;
  const VOICE_MAX_SECONDS = 60;

  let stream, pc, ws, call, timer, muted = false, closedByUs = false;
  let pendingIce = [], reconnects = 0, connected = false, turnstileWidget;
  // What the visitor typed must survive redraws and retries.
  const region = (navigator.language || '').split('-')[1];
  const form = { name: '', dial: REGION_DIAL[(region || '').toUpperCase()] || '886', number: '', topic: '', message: '' };
  let site, caller, received = false, back = load;
  // Only for companies with extensions: the chosen group or extension, and which person is being rung.
  let target = null, turn = 0, transferring = false, leaving = false;
  const targetBody = () => (target ? (target.extension ? { extension: target.extension } : { groupId: target.groupId }) : {});
  const hasMenu = () => Boolean(site && site.groups && site.groups.length > 1);
  // Companies name their own groups. Only the front desk is fixed, so only it can be translated.
  const renamed = (group) => lang === 'zh' && !['代表', 'Front desk'].includes(group.name);
  const groupLabel = (group) => (group.isOperator && !renamed(group) ? t('總機', 'Front desk', '代表') : group.name);

  function render({ title, body = '', big, actions = [], recording = false, hint = '', mark, sound = false, quiet = false }) {
    still = quiet;
    app.replaceChildren();
    const content = document.createElement('div');
    content.className = 'content';
    if (mark) {
      content.append(mark === 'ring' ? drawing('mark ring', PHONE) : drawing('mark done', 'M5 12.5l5 5L19 7'));
      content.classList.add('center');
    }
    if (title) {
      const h = document.createElement('h1');
      h.textContent = title;
      content.append(h);
    }
    if (big !== undefined) {
      const b = document.createElement('div');
      b.className = 'timer';
      b.id = 'big';
      b.textContent = big;
      content.append(b);
    }
    if (body) {
      const p = document.createElement('p');
      p.textContent = body;
      content.append(p);
    }
    if (recording) {
      const r = document.createElement('div');
      r.className = 'recording';
      r.textContent = t('錄音中', 'Recording', '録音中');
      content.append(r);
    }
    if (sound) content.append(wave());
    app.append(content);
    if (hint) {
      const h = document.createElement('p');
      h.className = 'hint';
      h.textContent = hint;
      app.append(h);
    }
    for (const a of actions) app.append(button(a));
  }

  function button({ label, primary, onClick, type = 'button' }) {
    const btn = document.createElement('button');
    btn.type = type;
    btn.textContent = label;
    btn.className = primary ? 'primary' : 'quiet';
    if (onClick) btn.addEventListener('click', onClick);
    return btn;
  }

  function field(label, control) {
    const wrap = document.createElement('label');
    wrap.className = 'field';
    const span = document.createElement('span');
    span.textContent = label;
    wrap.append(span, control);
    return wrap;
  }

  function input(key, attrs) {
    const el = document.createElement(attrs.rows ? 'textarea' : 'input');
    Object.assign(el, attrs, { value: form[key] });
    el.addEventListener('input', () => { form[key] = el.value; });
    return el;
  }

  /** Builds an international number. Except in Italy, the leading 0 of a national number is dropped. */
  function readCaller() {
    const digits = form.number.replace(/\D/g, '');
    const national = form.dial === '39' ? digits : digits.replace(/^0+/, '');
    return { name: form.name.trim(), phone: `+${form.dial}${national}`, topic: form.topic.trim() || null };
  }

  function callerError(value) {
    if (!value.name) return t('請填寫姓名。', 'Please enter your name.', 'お名前を入力してください。');
    if (!/^\+[1-9]\d{6,14}$/.test(value.phone)) return t('請填寫正確的電話，方便我們回電。', 'Please enter a valid phone number so we can call you back.', '折り返しご連絡できるよう、正しい電話番号を入力してください。');
    return '';
  }

  function formatNext(ms) {
    return new Intl.DateTimeFormat(asked.startsWith(lang) ? navigator.language : 'en', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(ms);
  }

  async function load() {
    render({ title: t('載入中', 'Loading', '読み込み中') });
    app.firstChild.classList.add('late');
    let status;
    try {
      const res = await fetch(`/v1/sites/${encodeURIComponent(siteKey)}/status`);
      status = await res.json();
    } catch {
      render({ title: t('目前無法使用', 'Currently unavailable', '現在ご利用いただけません'), body: t('請稍後再試。', 'Please try again later.', 'しばらくしてからお試しください。') });
      return;
    }
    site = status;
    if (status.state === 'closed') return showClosed(status.name, status.nextOpenAt);
    if (status.state !== 'open') {
      render({ title: t('目前無法使用', 'Currently unavailable', '現在ご利用いただけません'), body: t('此網站的通話服務尚未啟用。', 'Calling is not enabled for this site.', 'このサイトの通話サービスはまだ有効になっていません。') });
      return;
    }
    home();
  }

  function home() {
    if (hasMenu()) showMenu(); else showReady(site);
  }

  function showMenu() {
    target = null;
    app.replaceChildren();
    const h = document.createElement('h1');
    h.textContent = t(`與${site.name}通話`, `Call ${site.name}`, `${site.name}に電話する`);
    const sub = document.createElement('p');
    sub.className = 'lead';
    sub.textContent = t('想找哪個部門？', 'Who would you like to reach?', 'どちらにおつなぎしますか？');
    app.append(h, sub);
    for (const group of site.groups) {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'option';
      const name = document.createElement('strong');
      name.textContent = groupLabel(group);
      option.append(name);
      const hint = group.isOperator && !renamed(group) ? t('不確定要找誰', 'Not sure who to ask', 'どこに連絡すればよいか分からない場合') : group.hint;
      if (hint) {
        const small = document.createElement('span');
        small.textContent = hint;
        option.append(small);
      }
      option.addEventListener('click', () => { target = { groupId: group.id, label: groupLabel(group) }; showReady(site); });
      app.append(option);
    }
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'link';
    link.textContent = t('知道分機號碼', 'I know the extension', '内線番号が分かる方');
    link.addEventListener('click', () => showExtension());
    app.append(link);
  }

  function showExtension(problem = '') {
    app.replaceChildren();
    const h = document.createElement('h1');
    h.textContent = t('輸入分機號碼', 'Enter the extension', '内線番号を入力');
    const el = document.createElement('form');
    el.noValidate = true;
    const number = document.createElement('input');
    Object.assign(number, { inputMode: 'numeric', maxLength: 4, autocomplete: 'off', value: target?.extension || '' });
    const error = errorLine();
    error.textContent = problem;
    const gap = document.createElement('div');
    gap.className = 'gap';
    el.append(h, field(t('分機', 'Extension', '内線'), number), error, gap, button({ label: t('下一步', 'Next', '次へ'), primary: true, type: 'submit' }), button({ label: t('返回', 'Back', '戻る'), onClick: showMenu }));
    el.addEventListener('submit', (event) => {
      event.preventDefault();
      const extension = number.value.trim();
      if (!/^\d{3,4}$/.test(extension)) { error.textContent = t('請輸入 3 到 4 位數字。', 'Enter 3 or 4 digits.', '3〜4桁の数字を入力してください。'); return; }
      target = { extension, label: t(`分機 ${extension}`, `extension ${extension}`, `内線 ${extension}`) };
      showReady(site);
    });
    app.append(el);
    number.focus();
  }

  function phoneField() {
    const dial = document.createElement('select');
    dial.setAttribute('aria-label', t('國碼', 'Country code', '国番号'));
    for (const code of DIAL_CODES) dial.append(new Option(`+${code}`, code, false, code === form.dial));
    dial.addEventListener('change', () => { form.dial = dial.value; });
    const phone = document.createElement('div');
    phone.className = 'phone';
    phone.append(dial, input('number', { type: 'tel', autocomplete: 'tel-national', inputMode: 'tel', placeholder: '912 345 678', maxLength: 20, required: true }));
    return field(t('電話', 'Phone', '電話番号'), phone);
  }

  const nameField = () => field(t('姓名', 'Name', 'お名前'), input('name', { type: 'text', autocomplete: 'name', placeholder: t('你的姓名', 'Your name', 'お名前'), maxLength: 60, required: true }));

  function errorLine() {
    const error = document.createElement('p');
    error.className = 'error';
    error.setAttribute('role', 'alert');
    return error;
  }

  function showClosed(name, nextOpenAt) {
    app.replaceChildren();
    const h = document.createElement('h1');
    h.textContent = t('目前不在通話時段', 'Outside calling hours', 'ただいま受付時間外です');
    const lead = document.createElement('p');
    lead.className = 'lead';
    lead.textContent = nextOpenAt ? t(`下次開放：${formatNext(nextOpenAt)}。可以先留言，我們會回電。`, `Next available: ${formatNext(nextOpenAt)}. Leave a message and we will call you back.`, `次の受付：${formatNext(nextOpenAt)}。伝言を残していただければ、折り返しご連絡します。`) : t('可以先留言，我們會回電。', 'Leave a message and we will call you back.', '伝言を残していただければ、折り返しご連絡します。');
    const notice = document.createElement('p');
    notice.className = 'notice';
    notice.textContent = t('資料只用於這次聯絡與回電。送出留言，即表示你同意。', 'Your details are used only to reply to you. By sending a message you agree.', '入力内容はご連絡と折り返しの電話にのみ使用します。伝言を送信すると同意したことになります。');
    const error = errorLine();
    const go = (next) => () => {
      const value = readCaller();
      const problem = callerError(value);
      error.textContent = problem;
      if (problem) return;
      caller = value;
      back = () => showClosed(name, nextOpenAt);
      next();
    };
    const el = document.createElement('form');
    el.noValidate = true;
    el.addEventListener('submit', (event) => event.preventDefault());
    el.append(h, lead, nameField(), phoneField(), notice, error,
      button({ label: t('錄語音留言', 'Leave a voice message', '音声メッセージを残す'), primary: true, onClick: go(recordVoice) }),
      button({ label: t('留下文字', 'Leave a text message', 'テキストで残す'), onClick: go(writeText) }));
    app.append(el);
  }

  function writeText() {
    app.replaceChildren();
    const h = document.createElement('h1');
    h.textContent = t('留下文字', 'Leave a message', 'テキストで残す');
    const box = input('message', { rows: 6, placeholder: t('想告訴我們的事', 'What would you like to tell us?', 'お伝えになりたいこと'), maxLength: 1000 });
    const error = errorLine();
    const el = document.createElement('form');
    el.noValidate = true;
    el.append(h, field(t('內容', 'Message', '内容'), box), error, button({ label: t('送出', 'Send', '送信'), primary: true, type: 'submit' }), button({ label: t('返回', 'Back', '戻る'), onClick: back }));
    el.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = form.message.trim();
      error.textContent = text ? '' : t('請先輸入內容。', 'Please write a message first.', '内容を入力してください。');
      if (text) sendMessage({ text });
    });
    app.append(el);
  }

  async function recordVoice() {
    render({ title: t('請允許使用麥克風', 'Please allow microphone access', 'マイクの使用を許可してください') });
    let mic, ctx, heard = 0;
    const chunks = [];
    try {
      mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      ctx = new AudioContext();
      await ctx.audioWorklet.addModule('/recorder-worklet.js');
      const node = new AudioWorkletNode(ctx, 'juyue-recorder');
      node.port.onmessage = (event) => {
        chunks.push(event.data);
        let sum = 0;
        for (const v of event.data) sum += v * v;
        heard = Math.max(heard, Math.sqrt(sum / event.data.length));
      };
      const silent = ctx.createGain();
      silent.gain.value = 0;
      ctx.createMediaStreamSource(mic).connect(node);
      node.connect(silent).connect(ctx.destination);
    } catch {
      if (mic) mic.getTracks().forEach((track) => track.stop());
      if (ctx) ctx.close();
      render({ title: t('無法使用麥克風', 'Microphone unavailable', 'マイクを使用できません'), body: t('可以改用文字留言。', 'You can leave a text message instead.', 'テキストで伝言を残せます。'), actions: [{ label: t('留下文字', 'Leave a text message', 'テキストで残す'), primary: true, onClick: writeText }] });
      return;
    }
    const began = Date.now();
    let done = false;
    const stop = () => {
      if (done) return;
      done = true;
      clearInterval(ticker);
      clearInterval(meter);
      mic.getTracks().forEach((track) => track.stop());
      const rate = ctx.sampleRate;
      ctx.close();
      const samples = downsample(chunks, rate);
      if (samples.length < VOICE_RATE / 2) {
        render({ title: t('留言太短', 'That was too short', '録音が短すぎます'), body: t('請再錄一次。', 'Please try again.', 'もう一度録音してください。'), actions: [{ label: t('重錄', 'Record again', '録り直す'), primary: true, onClick: recordVoice }, { label: t('返回', 'Back', '戻る'), onClick: back }] });
        return;
      }
      render({
        title: t('要送出這段留言嗎？', 'Send this message?', 'このメッセージを送信しますか？'),
        body: t(`長度 ${Math.ceil(samples.length / VOICE_RATE)} 秒。`, `${Math.ceil(samples.length / VOICE_RATE)} seconds long.`, `長さ ${Math.ceil(samples.length / VOICE_RATE)}秒。`),
        actions: [{ label: t('送出', 'Send', '送信'), primary: true, onClick: () => sendMessage({ audio: encodeWav(samples) }) }, { label: t('重錄', 'Record again', '録り直す'), onClick: recordVoice }],
      });
    };
    render({ big: '0:00', body: t('請開始說話，最長 60 秒。', 'Please speak now, up to 60 seconds.', 'お話しください。最長60秒です。'), recording: true, sound: true, actions: [{ label: t('完成', 'Done', '完了'), primary: true, onClick: stop }] });
    levels.fill(0);
    const meter = setInterval(() => { pushLevel(heard); heard = 0; }, 90);
    const ticker = setInterval(() => {
      const seconds = Math.floor((Date.now() - began) / 1000);
      const el = document.getElementById('big');
      if (el) el.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      if (seconds >= VOICE_MAX_SECONDS) stop();
    }, 250);
  }

  /** Browsers record at different rates. Convert to 16 kHz, which phones can play directly. */
  function downsample(chunks, rate) {
    const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const merged = new Float32Array(total);
    let at = 0;
    for (const chunk of chunks) { merged.set(chunk, at); at += chunk.length; }
    const ratio = rate / VOICE_RATE;
    const length = Math.min(Math.floor(total / ratio), VOICE_RATE * VOICE_MAX_SECONDS);
    const out = new Int16Array(length);
    for (let i = 0; i < length; i++) {
      const from = Math.floor(i * ratio);
      const to = Math.max(from + 1, Math.floor((i + 1) * ratio));
      let sum = 0;
      for (let j = from; j < to; j++) sum += merged[j] || 0;
      out[i] = Math.max(-1, Math.min(1, sum / (to - from))) * 32767;
    }
    return out;
  }

  function encodeWav(samples) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const tag = (at, text) => [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
    tag(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); tag(8, 'WAVE'); tag(12, 'fmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, VOICE_RATE, true); view.setUint32(28, VOICE_RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    tag(36, 'data'); view.setUint32(40, samples.length * 2, true);
    new Int16Array(buffer, 44).set(samples);
    return new Blob([buffer], { type: 'audio/wav' });
  }

  async function sendMessage(content) {
    render({ title: t('送出中', 'Sending', '送信中') });
    let status;
    try {
      const data = new FormData();
      data.append('siteKey', siteKey);
      for (const [key, value] of Object.entries(targetBody())) data.append(key, value);
      data.append('turnstileToken', await turnstileToken());
      data.append('name', caller.name);
      data.append('phone', caller.phone);
      if (content.audio) data.append('audio', content.audio, 'message.wav');
      else data.append('text', content.text);
      const res = await fetch('/v1/messages', { method: 'POST', body: data });
      status = (await res.json()).status;
    } catch {
      status = 'failed';
    }
    if (status === 'sent') {
      render({ mark: 'done', title: t('已收到你的留言', 'Message received', '伝言を受け付けました'), body: t(`我們會盡快回電到 ${caller.phone}。`, `We will call you back at ${caller.phone} as soon as we can.`, `${caller.phone} に折り返しご連絡します。`) });
    } else if (status === 'rate_limited') {
      render({ title: t('請稍後再試', 'Please try again later', 'しばらくしてからお試しください'), body: t('短時間內送出次數過多。', 'Too many attempts in a short time.', '短時間に送信した回数が多すぎます。') });
    } else {
      render({ title: t('沒有送出', 'Not sent', '送信できませんでした'), body: t('請再試一次。', 'Please try again.', 'もう一度お試しください。'), actions: [{ label: t('再試一次', 'Try again', 'もう一度試す'), primary: true, onClick: () => sendMessage(content) }] });
    }
  }

  function showReady(status) {
    site = status;
    app.replaceChildren();
    const h = document.createElement('h1');
    h.textContent = target ? t(`找${target.label}`, `Call ${target.label}`, `${target.label}に電話する`) : t(`與${status.name}通話`, `Call ${status.name}`, `${status.name}に電話する`);
    const sub = document.createElement('p');
    sub.className = 'lead';
    sub.textContent = target ? status.name : t('現在可以接聽', 'Available now', 'ただいま受付中です');

    const notice = document.createElement('p');
    notice.className = 'notice';
    const use = t('資料只用於這次聯絡與回電。按下開始通話，即表示你同意。', 'Your details are used only for this call and any callback. By starting the call you agree.', '入力内容はこの通話と折り返しのご連絡にのみ使用します。通話を開始すると同意したことになります。');
    notice.textContent = status.recording ? `${t('通話將會錄音。', 'This call will be recorded.', 'この通話は録音されます。')} ${use}` : use;
    const error = errorLine();

    const el = document.createElement('form');
    el.noValidate = true;
    el.append(
      h, sub, nameField(), phoneField(),
      field(t('想詢問的事（選填）', 'What is this about? (optional)', 'お問い合わせ内容（任意）'), input('topic', { rows: 3, placeholder: t('例如產品、報價或交期', 'For example products, pricing or lead time', '例：製品、見積もり、納期'), maxLength: 300 })),
      notice, error,
      button({ label: t('開始通話', 'Start call', '通話を開始'), primary: true, type: 'submit' }),
    );
    if (target) el.append(button({ label: t('返回', 'Back', '戻る'), onClick: home }));
    el.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = readCaller();
      const problem = callerError(value);
      error.textContent = problem;
      if (problem) return;
      caller = value;
      start(status);
    });
    app.append(el);
  }

  function turnstileToken() {
    return new Promise((resolve, reject) => {
      const begin = Date.now();
      const wait = () => {
        if (!window.turnstile) {
          if (Date.now() - begin > 10000) return reject(new Error('turnstile'));
          return setTimeout(wait, 100);
        }
        if (turnstileWidget !== undefined) window.turnstile.remove(turnstileWidget);
        turnstileWidget = window.turnstile.render('#turnstile', {
          sitekey: turnstileKey,
          appearance: 'interaction-only',
          callback: resolve,
          'error-callback': () => reject(new Error('turnstile')),
        });
      };
      wait();
    });
  }

  async function start(status) {
    render({ title: t('請允許使用麥克風', 'Please allow microphone access', 'マイクの使用を許可してください') });
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch {
      render({
        title: t('無法使用麥克風', 'Microphone unavailable', 'マイクを使用できません'),
        body: t('請在瀏覽器設定中允許此網站使用麥克風，然後再試一次。', 'Please allow microphone access in your browser settings and try again.', 'ブラウザの設定でこのサイトのマイク使用を許可して、もう一度お試しください。'),
        actions: [{ label: t('再試一次', 'Try again', 'もう一度試す'), primary: true, onClick: () => start(status) }],
      });
      return;
    }
    render({ title: t('連線中', 'Connecting', '接続中') });
    let result;
    try {
      const turnstileResponse = await turnstileToken();
      const res = await fetch('/v1/calls', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ siteKey, turnstileToken: turnstileResponse, consent: true, caller, ...targetBody(), pageUrl: document.referrer || null }),
      });
      result = await res.json();
    } catch {
      return finish('unreachable');
    }
    received = result.status === 'ringing' || result.status === 'unreachable';
    switch (result.status) {
      case 'ringing': call = result; return ring(result.forwarded);
      case 'unknown_extension': stopMic(); return showExtension(t('沒有這個分機，請再確認號碼。', 'No such extension. Please check the number.', 'その内線番号はありません。番号をご確認ください。'));
      case 'closed': stopMic(); return showClosed(status.name, result.nextOpenAt);
      case 'busy':
        stopMic();
        return render({ title: t('通話中', 'Line busy', '話し中です'), body: t('對方正在通話中，請稍後再試。', 'They are on another call. Please try again shortly.', 'ほかの電話に出ています。しばらくしてからおかけ直しください。'), actions: [{ label: t('再試一次', 'Try again', 'もう一度試す'), primary: true, onClick: load }] });
      case 'rate_limited':
        stopMic();
        return render({ title: t('請稍後再試', 'Please try again later', 'しばらくしてからお試しください'), body: t('短時間內撥打次數過多。', 'Too many attempts in a short time.', '短時間に発信した回数が多すぎます。') });
      default: return finish('unreachable');
    }
  }

  function ring(forwarded) {
    if (forwarded) showForwarding();
    else render({
      mark: 'ring',
      title: target ? t(`正在找${target.label}`, `Calling ${target.label}`, `${target.label}を呼び出しています`) : t('正在撥打', 'Calling', '呼び出しています'),
      body: t('請稍候，電話正在響。', 'Please wait while the phone rings.', 'そのままお待ちください。'),
      actions: [{ label: t('取消', 'Cancel', 'キャンセル'), onClick: () => send({ type: 'cancel' }) }],
    });
    connect();
  }

  /** The requested person did not answer, so ring the front desk instead. */
  function showForwarding() {
    render({
      mark: 'ring',
      title: t('正在轉總機', 'Trying the front desk', '代表におつなぎします'),
      body: t(`${target.label}現在沒有接聽，改由總機為你服務。`, `${target.label} is not answering. The front desk will help you.`, `${target.label}は応答がありません。代表がご用件を承ります。`),
      actions: [
        { label: t('改用留言', 'Leave a message instead', '伝言を残す'), primary: true, onClick: () => { leaving = true; send({ type: 'cancel' }); } },
        { label: t('取消', 'Cancel', 'キャンセル'), onClick: () => send({ type: 'cancel' }) },
      ],
    });
  }

  function connect() {
    ws = new WebSocket(`wss://${location.host}/v1/calls/${call.callId}/socket`, ['juyue-call.v1', call.token]);
    ws.onmessage = (e) => onMessage(JSON.parse(e.data));
    ws.onopen = () => { reconnects = 0; };
    ws.onclose = () => { if (!closedByUs) resolveClosed(); };
  }

  /** A closed socket does not mean the call failed: ask the server first, reconnect only if it is still going. */
  async function resolveClosed() {
    try {
      const res = await fetch(`/v1/calls/${call.callId}/state`, { headers: { authorization: `Bearer ${call.token}` }, cache: 'no-store' });
      if (res.ok) {
        const state = await res.json();
        if (closedByUs) return;
        if (state.status === 'ended') return finish(state.outcome);
      }
    } catch {
      // Still offline; keep retrying below.
    }
    if (reconnects < 6) {
      reconnects += 1;
      setTimeout(() => { if (!closedByUs) connect(); }, 1500);
    } else {
      finish('dropped');
    }
  }

  const send = (m) => { if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(m)); };

  async function onMessage(m) {
    if (m.type === 'accepted') { if (turn > 0) return undefined; turn = 1; return startMedia(); }
    if (m.type === 'forwarding' && target) return showForwarding();
    if (m.type === 'transferring' || m.type === 'transfer_failed') { transferring = m.type === 'transferring'; return showInCall.redraw?.(); }
    if (m.type === 'transferred') return switchTo(m.turn);
    if (m.type === 'sync') {
      // The call may have been answered or transferred while we were offline.
      if (m.turn > turn) return switchTo(m.turn);
      transferring = m.transferring;
      return showInCall.redraw?.();
    }
    if (m.type === 'ended') return finish(m.outcome);
    if (m.type === 'signal') {
      const { kind, sdp, candidate } = m.data || {};
      if (kind === 'answer') {
        await pc.setRemoteDescription({ type: 'answer', sdp });
        for (const c of pendingIce) await pc.addIceCandidate(c);
        pendingIce = [];
      } else if (kind === 'ice') {
        if (pc && pc.remoteDescription) await pc.addIceCandidate(candidate);
        else pendingIce.push(candidate);
      }
    }
  }

  /** Someone else is taking over: drop the old audio connection and set up a new one. */
  function switchTo(next) {
    if (next <= turn) return undefined;
    turn = next;
    transferring = false;
    if (pc) pc.close();
    pc = undefined;
    pendingIce = [];
    return startMedia();
  }

  async function startMedia() {
    connected = true;
    const current = turn;
    const res = await fetch(`/v1/calls/${call.callId}/ice`, { method: 'POST', headers: { authorization: `Bearer ${call.token}` } });
    if (!res.ok) { send({ type: 'hangup' }); return; }
    const { iceServers } = await res.json();
    // It changed hands again while waiting; the newer attempt takes care of it.
    if (current !== turn || closedByUs) return;
    // Relay only, so neither side can see the other's IP address.
    const peer = new RTCPeerConnection({ iceServers, iceTransportPolicy: 'relay' });
    pc = peer;
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    pc.ontrack = (e) => { remote.srcObject = e.streams[0] ?? new MediaStream([e.track]); remote.play().catch(() => {}); };
    pc.onicecandidate = (e) => { if (e.candidate && pc === peer) send({ type: 'signal', data: { kind: 'ice', candidate: e.candidate } }); };
    showInCall();
    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    if (pc !== peer) return;
    send({ type: 'signal', data: { kind: 'offer', sdp: offer.sdp } });
  }

  let began, meter;
  function clock() {
    const s = Math.floor((Date.now() - began) / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function showInCall() {
    if (began) return showInCall.redraw();
    began = Date.now();
    const draw = (quiet = true) => render({
      quiet,
      sound: true,
      big: clock(),
      body: transferring ? t('轉接中，請稍候。', 'Transferring, please hold.', '転送しています。そのままお待ちください。') : t(`與${site.name}通話中`, `On a call with ${site.name}`, `${site.name}と通話中`),
      recording: site.recording,
      actions: [
        { label: muted ? t('取消靜音', 'Unmute', 'ミュート解除') : t('靜音', 'Mute', 'ミュート'), onClick: toggleMute },
        { label: t('掛斷', 'Hang up', '終了'), primary: true, onClick: () => send({ type: 'hangup' }) },
      ],
    });
    showInCall.redraw = () => draw();
    levels.fill(0);
    draw(false);
    // How loud the other side is, read from the received packets. No audio processing, so it cannot disturb the sound.
    meter = setInterval(() => {
      const receiver = pc && pc.getReceivers && pc.getReceivers()[0];
      const source = receiver && receiver.getSynchronizationSources ? receiver.getSynchronizationSources()[0] : undefined;
      pushLevel((source && source.audioLevel) || 0);
    }, 90);
    timer = setInterval(() => {
      const el = document.getElementById('big');
      if (el) el.textContent = clock();
    }, 1000);
  }

  function toggleMute() {
    muted = !muted;
    stream.getAudioTracks().forEach((track) => { track.enabled = !muted; });
    showInCall.redraw();
  }

  function stopMic() {
    if (stream) stream.getTracks().forEach((track) => track.stop());
    stream = undefined;
  }

  function finish(outcome) {
    closedByUs = true;
    clearInterval(timer);
    clearInterval(meter);
    if (ws) ws.close();
    if (pc) pc.close();
    stopMic();
    connected = false;
    if ((MISSED.has(outcome) || (leaving && outcome === 'canceled')) && received) {
      render({
        title: leaving ? t('留下訊息', 'Leave a message', '伝言を残す') : outcome === 'declined' ? t('通話已結束', 'Call ended', '通話が終了しました') : t('現在沒有接到', 'We missed your call', '電話に出られませんでした'),
        body: t(`我們已經收到你的資料，會盡快回電到 ${caller.phone}。`, `We have your details and will call you back at ${caller.phone} as soon as we can.`, `内容を受け付けました。${caller.phone} に折り返しご連絡します。`),
        hint: t('想多說一些？', 'Anything to add?', 'ほかにお伝えになりたいことはありますか？'),
        actions: [
          { label: t('錄語音留言', 'Leave a voice message', '音声メッセージを残す'), primary: true, onClick: recordVoice },
          { label: t('留下文字', 'Leave a text message', 'テキストで残す'), onClick: writeText },
        ],
      });
      back = () => finish(outcome);
      return;
    }
    const [title, body] = ENDED_TEXT[outcome] || ENDED_TEXT.unreachable;
    render({ title, body, mark: outcome === 'completed' ? 'done' : undefined });
  }

  window.addEventListener('pagehide', () => send({ type: 'hangup' }));
  load();
})();
