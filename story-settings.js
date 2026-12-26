'use strict';

// Keep credentials separate from ForestProgress and the service worker cache.
const StorySettings = (() => {
  const $ = id => document.getElementById(id);
  const store = 'forest-expression-deepseek-v1';
  const input = $('story-key'), phrase = $('key-phrase'), remember = $('remember-key');
  const enable = $('key-enable'), dialog = $('parent-dialog'), settings = $('story-settings');
  const canSave = Boolean(window.isSecureContext && window.crypto?.subtle);
  let key = '', generation = 0;

  function stored() {
    try { return localStorage.getItem(store); } catch { return null; }
  }

  async function derive(pass, salt) {
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      {name:'PBKDF2', salt, iterations:600000, hash:'SHA-256'}, material,
      {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']
    );
  }

  async function seal(token, pass) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({name:'AES-GCM', iv}, await derive(pass, salt), new TextEncoder().encode(token));
    return JSON.stringify({salt:[...salt], iv:[...iv], data:[...new Uint8Array(data)]});
  }

  async function unseal(raw, pass) {
    const {salt, iv, data} = JSON.parse(raw);
    const aes = await derive(pass, new Uint8Array(salt));
    const plain = await crypto.subtle.decrypt({name:'AES-GCM', iv:new Uint8Array(iv)}, aes, new Uint8Array(data));
    return new TextDecoder().decode(plain);
  }

  const status = message => { $('key-status').textContent = message; };
  function refresh() {
    generation++;
    input.value = phrase.value = '';
    remember.checked = false;
    const saved = Boolean(stored());
    $('key-setup').hidden = saved || Boolean(key);
    $('remember-option').hidden = !canSave;
    $('key-phrase-box').hidden = Boolean(key) || !saved;
    enable.hidden = !window.isSecureContext || Boolean(key);
    enable.disabled = false;
    enable.textContent = saved ? '解锁点评' : '本次启用点评';
    $('key-lock').hidden = !key;
    $('key-forget').hidden = !saved;
    status(!window.isSecureContext ? '请用 HTTPS 打开游戏。' :
      key ? '本次点评已开启。锁定或刷新页面后需重新启用。' :
      saved ? '密钥已加密保存在这台设备上，请输入口令解锁。' :
      '默认只在本页临时使用，刷新后清除。语音转写无需密钥。');
  }

  remember.onchange = () => {
    $('key-phrase-box').hidden = !remember.checked;
    if (!remember.checked) phrase.value = '';
    enable.textContent = remember.checked ? '加密保存并启用' : '本次启用点评';
  };
  enable.onclick = async () => {
    if (!window.isSecureContext || key || enable.disabled) return;
    const saved = stored(), persist = remember.checked, pass = phrase.value;
    const token = input.value.trim();
    if (!saved && !/^sk-[A-Za-z0-9_-]{12,253}$/.test(token)) return status('请检查 DeepSeek 密钥是否粘贴完整。');
    if ((saved || persist) && pass.trim().length < 10) return status('请填写至少 10 个字符的独立口令。');
    if (persist && pass === token) return status('请用不同于密钥的口令。');
    const attempt = ++generation;
    enable.disabled = true;
    try {
      const secret = saved ? await unseal(saved, pass) : token;
      const encrypted = persist && !saved ? await seal(token, pass) : null;
      if (attempt !== generation) return;
      if (encrypted) localStorage.setItem(store, encrypted);
      key = secret;
      refresh();
    } catch {
      if (attempt !== generation) return;
      phrase.value = '';
      enable.disabled = false;
      status(saved ? '解锁失败，请检查口令。' : '本机无法保存。可以取消勾选，仅本次启用。');
    }
  };

  function lock() {
    key = '';
    StoryCoach.pause();
    refresh();
  }
  $('key-lock').onclick = lock;
  $('key-forget').onclick = () => {
    if (!confirm('删除这台设备上保存的密钥并关闭点评？学习进度会保留。')) return;
    lock();
    try { localStorage.removeItem(store); refresh(); }
    catch { status('已锁定，删除失败。请检查浏览器存储设置。'); }
  };
  settings.addEventListener('toggle', () => { if (!settings.open) refresh(); });
  window.addEventListener('storage', event => {
    if (event.key === store || event.key === null) lock();
  });
  window.addEventListener('pagehide', () => {
    $('allow-speech').checked = false;
    lock();
  });
  dialog.addEventListener('close', refresh);
  $('allow-speech').checked = false;
  refresh();

  return {
    allowSpeech: () => $('allow-speech').checked,
    enabled: () => Boolean(key),
    open() {
      parent();
      settings.open = true;
      settings.scrollIntoView({block:'start'});
    },
    async request(payload, signal) {
      if (!key || !window.isSecureContext) throw Error('locked');
      // Only the provider receives the bearer token. Never accept a configurable URL or follow redirects.
      return fetch('https://api.deepseek.com/chat/completions', {
        method:'POST', credentials:'omit', cache:'no-store', redirect:'error', referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json', Authorization:'Bearer ' + key},
        body:JSON.stringify(payload), signal
      });
    }
  };
})();
