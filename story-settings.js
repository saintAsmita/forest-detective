'use strict';

// Keep credentials separate from ForestProgress and the service worker cache.
const StorySettings = (() => {
  const $ = id => document.getElementById(id);
  const store = 'forest-expression-deepseek-device-v2';
  const legacy = 'forest-expression-deepseek-v1';
  const input = $('story-key'), oldPass = $('old-pass');
  const dialog = $('parent-dialog'), settings = $('story-settings');
  const confirmSpeech = $('speech-confirm');
  let key = '', generation = 0;
  const valid = token => typeof token === 'string' && /^sk-[A-Za-z0-9_-]{1,253}$/.test(token);

  // New saves are explicit and browser-local. Never put the token back into the DOM.
  function readDevice() {
    if (!window.isSecureContext) return null;
    try {
      const saved = JSON.parse(localStorage.getItem(store));
      return valid(saved?.token) ? saved : null;
    } catch { return null; }
  }
  function oldRecord() {
    try { return localStorage.getItem(legacy); } catch { return null; }
  }

  // Only used when the owner explicitly imports an older, encrypted record.
  async function derive(pass, salt) {
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      {name:'PBKDF2', salt, iterations:600000, hash:'SHA-256'}, material,
      {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']
    );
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
    input.value = oldPass.value = '';
    const saved = readDevice(), old = Boolean(oldRecord());
    const temporary = Boolean(key) && key !== saved?.token;
    $('key-setup').hidden = Boolean(saved) || !window.isSecureContext;
    $('old-key').hidden = !old || Boolean(saved) || !window.isSecureContext;
    $('old-key').open = false;
    $('key-convert').disabled = false;
    $('key-pause').hidden = !key && !saved;
    $('key-pause').textContent = temporary ? '关闭本次点评' : key ? '暂停点评' : '重新启用点评';
    $('key-forget').hidden = !saved && !old;
    status(!window.isSecureContext ? '请用 HTTPS 打开游戏。' :
      temporary ? '仅本次启用，刷新后清除。' :
      key ? '密钥已记在本机，重开自动启用。点“请 AI 点评”才会调用。' :
      saved ? '点评已暂停，密钥仍在本机。' :
      old ? '有一份旧版密钥。可直接输入 API Key 保存，或使用原口令转存。' :
      '尚未启用 AI 点评。语音转文字无需密钥。');
  }
  function restore() {
    const saved = readDevice();
    key = saved && !saved.paused ? saved.token : '';
    refresh();
  }
  function use(token, persist) {
    if (!window.isSecureContext || !valid(token)) return status('请检查 DeepSeek API Key 是否粘贴完整。');
    if (persist) {
      try {
        localStorage.setItem(store, JSON.stringify({token, paused:false}));
      } catch {
        return status('此浏览器无法保存，请改用“仅本次使用”。');
      }
      // Only retire the legacy copy after the new one has been written.
      try { localStorage.removeItem(legacy); } catch {}
    }
    key = token;
    refresh();
  }
  $('key-enable').onclick = () => use(input.value.trim(), true);
  $('key-once').onclick = () => use(input.value.trim(), false);
  $('key-convert').onclick = async () => {
    const raw = oldRecord();
    if (!raw || !oldPass.value) return status('请填写旧版口令，或直接重新输入 API Key。');
    const attempt = ++generation;
    $('key-convert').disabled = true;
    try {
      const secret = await unseal(raw, oldPass.value);
      if (attempt === generation && raw === oldRecord()) use(secret, true);
    } catch {
      if (attempt === generation) status('未能解锁旧记录。也可以在上方直接输入 API Key。');
    } finally {
      if (attempt === generation) {
        oldPass.value = '';
        $('key-convert').disabled = false;
      }
    }
  };
  $('key-pause').onclick = () => {
    StoryCoach.pause();
    const saved = readDevice();
    if (saved) {
      try { localStorage.setItem(store, JSON.stringify({token:saved.token, paused:Boolean(key)})); }
      catch { return status('未能更改本机设置。请检查浏览器存储权限。'); }
    }
    restore();
  };
  $('key-forget').onclick = () => {
    if (!confirm('删除这台设备上保存的密钥并关闭点评？学习进度会保留。')) return;
    StoryCoach.pause();
    key = '';
    try { localStorage.removeItem(store); localStorage.removeItem(legacy); refresh(); }
    catch { refresh(); status('本页已关闭点评，删除失败。请检查浏览器存储设置。'); }
  };
  settings.addEventListener('toggle', () => { if (!settings.open) refresh(); });
  window.addEventListener('storage', event => {
    if (event.key === store || event.key === legacy || event.key === null) {
      StoryCoach.pause();
      restore();
    }
  });
  window.addEventListener('pagehide', () => {
    $('allow-speech').checked = false;
    key = '';
    refresh();
  });
  window.addEventListener('pageshow', e => { if (e.persisted) restore(); });
  dialog.addEventListener('close', () => {
    confirmSpeech.onclick = null;
    confirmSpeech.hidden = true;
    refresh();
  });
  $('allow-speech').checked = false;
  restore();

  return {
    allowSpeech: () => $('allow-speech').checked,
    enabled: () => Boolean(key),
    open(startSpeech) {
      parent();
      settings.open = true;
      confirmSpeech.hidden = typeof startSpeech !== 'function';
      if (!confirmSpeech.hidden) {
        confirmSpeech.onclick = () => {
          $('allow-speech').checked = true;
          dialog.close();
          startSpeech();
        };
      }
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
