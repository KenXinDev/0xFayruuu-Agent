(function () {
  const vscode = acquireVsCodeApi();
  const $ = (s) => document.querySelector(s);
  const log = $('#log'), empty = $('#empty'), input = $('#input'), send = $('#send'), stop = $('#stop');
  const model = $('#model'), list = $('#modelList'), attachBtn = $('#attachBtn'), rollbackBtn = $('#rollback');
  const statusDot = $('#statusDot'), statusText = $('#statusText'), thinking = $('#thinking'), autopilot = $('#autopilot');
  const activeFileLabel = $('#activeFileLabel');
  const imgBtn = $('#imgBtn'), imgFile = $('#imgFile'), imgPreview = $('#imgPreview');
  const toolNodes = new Map();
  const streamNodes = new Map();
  const thoughtNodes = new Map();
  const themeBtn = $('#theme');
  const themeKey = 'routerAgent.theme';
  let pendingImages = [];
  let attachEnabled = true;

  function scroll() { log.scrollTop = log.scrollHeight; }
  function hideEmpty() { if (empty) empty.hidden = true; }
  function showEmpty() { if (empty) empty.hidden = false; }

  function autoResize() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 160) + 'px';
  }

  function renderImages() {
    imgPreview.innerHTML = '';
    imgPreview.hidden = pendingImages.length === 0;
    pendingImages.forEach((url, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'img-thumb';
      const img = document.createElement('img');
      img.src = url;
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.textContent = '×';
      rm.onclick = () => { pendingImages.splice(idx, 1); renderImages(); };
      wrap.append(img, rm);
      imgPreview.appendChild(wrap);
    });
  }

  function addImageFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        pendingImages.push(reader.result);
        renderImages();
      }
    };
    reader.readAsDataURL(file);
  }

  function formatInline(s) {
    const frag = document.createDocumentFragment();
    const parts = s.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    for (const p of parts) {
      if (p.startsWith('`') && p.endsWith('`') && p.length > 2) {
        const c = document.createElement('code');
        c.textContent = p.slice(1, -1);
        frag.appendChild(c);
      } else if (p.startsWith('**') && p.endsWith('**') && p.length > 4) {
        const b = document.createElement('strong');
        b.textContent = p.slice(2, -2);
        frag.appendChild(b);
      } else if (p) {
        frag.appendChild(document.createTextNode(p));
      }
    }
    return frag;
  }

  function buildCodeBlock(lang, raw) {
    const pre = document.createElement('pre');
    pre.className = 'code-block';
    const head = document.createElement('div');
    head.className = 'code-head';
    const lbl = document.createElement('span');
    lbl.textContent = lang || 'code';
    const copy = document.createElement('button');
    copy.className = 'copy-btn';
    copy.type = 'button';
    copy.textContent = 'Copy';
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(raw);
        copy.textContent = 'Copied';
        setTimeout(() => { copy.textContent = 'Copy'; }, 1200);
      } catch {}
    };
    head.append(lbl, copy);
    const code = document.createElement('code');
    code.textContent = raw;
    pre.append(head, code);
    return pre;
  }

  function renderRichText(container, text) {
    container.innerHTML = '';
    const re = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
    let last = 0, m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) {
        const span = document.createElement('span');
        span.appendChild(formatInline(text.slice(last, m.index)));
        container.appendChild(span);
      }
      container.appendChild(buildCodeBlock(m[1], m[2]));
      last = re.lastIndex;
    }
    if (last < text.length) {
      const span = document.createElement('span');
      span.appendChild(formatInline(text.slice(last)));
      container.appendChild(span);
    }
  }

  function addAlert(kind, text) {
    hideEmpty();
    const d = document.createElement('div');
    d.className = 'alert ' + (kind === 'info' ? 'info' : 'error');
    const icon = document.createElement('span');
    icon.className = 'alert-icon';
    icon.textContent = kind === 'info' ? 'ⓘ' : '⚠';
    const body = document.createElement('div');
    body.className = 'alert-body';
    body.textContent = text;
    const close = document.createElement('button');
    close.className = 'alert-close';
    close.type = 'button';
    close.title = 'Tutup';
    close.textContent = '×';
    close.onclick = () => d.remove();
    d.append(icon, body, close);
    log.appendChild(d);
    scroll();
  }

  function addCommandApproval(id, command, background) {
    hideEmpty();
    const card = document.createElement('div');
    card.className = 'cmd-confirm';

    const head = document.createElement('div');
    head.className = 'cmd-confirm-head';
    const title = document.createElement('span');
    title.className = 'cmd-confirm-title';
    title.textContent = background ? 'Run background command?' : 'Run command?';
    const badge = document.createElement('span');
    badge.className = 'cmd-confirm-badge';
    badge.textContent = 'Approval required';
    head.append(title, badge);

    const code = document.createElement('pre');
    code.className = 'cmd-confirm-code';
    code.textContent = command;

    const actions = document.createElement('div');
    actions.className = 'cmd-confirm-actions';
    const reject = document.createElement('button');
    reject.type = 'button';
    reject.className = 'cmd-btn secondary';
    reject.textContent = 'Reject';
    const allow = document.createElement('button');
    allow.type = 'button';
    allow.className = 'cmd-btn primary';
    allow.textContent = 'Run';

    const resolve = (approved) => {
      reject.disabled = true;
      allow.disabled = true;
      actions.remove();
      badge.textContent = approved ? 'Approved' : 'Rejected';
      badge.className = 'cmd-confirm-badge ' + (approved ? 'ok' : 'err');
      vscode.postMessage({ type: 'approveCommand', id, approved });
    };
    reject.onclick = () => resolve(false);
    allow.onclick = () => resolve(true);

    actions.append(reject, allow);
    card.append(head, code, actions);
    log.appendChild(card);
    allow.focus();
    scroll();
  }

  function add(role, text, ctxFile, images) {
    if (role === 'error' || role === 'info') return addAlert(role, text);
    hideEmpty();
    const d = document.createElement('div');
    d.className = 'msg ' + role;
    if (role === 'assistant') renderRichText(d, text);
    else d.textContent = text;
    if (images && images.length) {
      const row = document.createElement('div');
      row.className = 'msg-imgs';
      images.forEach((u) => { const im = document.createElement('img'); im.src = u; row.appendChild(im); });
      d.appendChild(row);
    }
    log.appendChild(d);
    if (role === 'user' && ctxFile) {
      const c = document.createElement('div');
      c.className = 'msg user-ctx';
      c.textContent = '@ ' + ctxFile;
      log.appendChild(c);
    }
    scroll();
  }

  function toolBrief(args) {
    if (args.action) return args.action + (args.url ? ` → ${args.url}` : args.code ? ' (eval JS)' : args.selector ? ` (${args.selector})` : '');
    return args.path || args.command || args.pattern || args.url || args.command_id || args.glob || '';
  }

  function toolStart(id, name, args) {
    hideEmpty();
    const d = document.createElement('details');
    d.className = name === 'debug_browser' ? 'tool debug-tool' : 'tool';
    const s = document.createElement('summary');
    const icon = document.createElement('span');
    icon.className = 'tool-icon';
    icon.textContent = name === 'run_command' || name === 'command_status' ? '▸_'
      : (name === 'write_file' || name === 'replace_file_content') ? '✎'
      : name === 'browser_action' ? '🌐'
      : name === 'debug_browser' ? '🔍'
      : '⌕';
    const n = document.createElement('span');
    n.className = 'tool-name';
    n.textContent = name;
    const arg = document.createElement('span');
    arg.className = 'tool-arg';
    arg.textContent = toolBrief(args);
    const st = document.createElement('span');
    st.className = 'tool-status run';
    st.textContent = 'running';
    s.append(icon, n, arg, st);
    const pre = document.createElement('pre');
    pre.textContent = 'Menjalankan...';
    d.append(s, pre);
    log.appendChild(d);
    toolNodes.set(id, { pre, st });
    scroll();
  }

  function toolEnd(id, name, args, result, ok) {
    let node = toolNodes.get(id);
    if (!node) {
      const fid = id || (name + Date.now());
      toolStart(fid, name, args);
      node = toolNodes.get(fid);
    }
    if (node) {
      node.pre.textContent = result;
      node.st.className = 'tool-status ' + (ok ? 'ok' : 'err');
      node.st.textContent = ok ? 'done' : 'error';
      toolNodes.delete(id);
    }
    scroll();
  }

  function scheduleRender(node) {
    if (node.raf) return;
    node.raf = requestAnimationFrame(() => {
      node.raf = 0;
      renderRichText(node.el, node.text);
      scroll();
    });
  }

  function doSend() {
    const text = input.value.trim();
    if (!text && !pendingImages.length) return;
    input.value = '';
    const imgs = pendingImages.slice();
    pendingImages = [];
    renderImages();
    autoResize();
    vscode.postMessage({ type: 'send', text: text || '(lihat gambar)', attach: attachEnabled, images: imgs });
  }

  function setTheme(theme) {
    document.body.dataset.theme = theme;
    themeBtn.setAttribute('aria-pressed', String(theme === 'aurora'));
    themeBtn.title = theme === 'aurora' ? 'Tema: Aurora' : 'Tema: VS Code';
    vscode.setState({ ...vscode.getState(), [themeKey]: theme });
  }

  setTheme((vscode.getState() || {})[themeKey] || 'vscode');
  themeBtn.onclick = () => setTheme(document.body.dataset.theme === 'aurora' ? 'vscode' : 'aurora');
  send.onclick = doSend;
  stop.onclick = () => vscode.postMessage({ type: 'stop' });
  rollbackBtn.onclick = () => vscode.postMessage({ type: 'rollback' });
  attachBtn.onclick = () => {
    attachEnabled = !attachEnabled;
    attachBtn.classList.toggle('active', attachEnabled);
    attachBtn.setAttribute('aria-pressed', String(attachEnabled));
  };
  $('#refresh').onclick = () => vscode.postMessage({ type: 'models' });
  autopilot.onclick = () => vscode.postMessage({ type: 'setAutopilot', value: autopilot.getAttribute('aria-pressed') !== 'true' });
  $('#key').onclick = () => vscode.postMessage({ type: 'setKey' });
  $('#clear').onclick = () => vscode.postMessage({ type: 'clear' });
  imgBtn.onclick = () => imgFile.click();
  imgFile.onchange = () => { [...imgFile.files].forEach(addImageFile); imgFile.value = ''; };
  input.addEventListener('paste', (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const it of items) {
      if (it.type.startsWith('image/')) addImageFile(it.getAsFile());
    }
  });
  model.onchange = () => vscode.postMessage({ type: 'setModel', model: model.value.trim() });
  input.addEventListener('input', autoResize);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      doSend();
    }
  });
  document.querySelectorAll('.chip').forEach((btn) => {
    btn.onclick = () => {
      input.value = btn.dataset.prompt || '';
      autoResize();
      doSend();
    };
  });
  window.onerror = (msg) => add('error', 'JS error: ' + msg);

  window.addEventListener('message', (e) => {
    const m = e.data;
    if (m.type === 'append') add(m.role, m.text, m.ctxFile, m.images);
    else if (m.type === 'askCommand') addCommandApproval(m.id, m.command, m.background);
    else if (m.type === 'thoughtStart') {
      hideEmpty();
      const d = document.createElement('details');
      d.className = 'thought';
      d.open = true;
      const s = document.createElement('summary');
      s.textContent = 'Thinking...';
      const pre = document.createElement('pre');
      d.append(s, pre);
      log.appendChild(d);
      thoughtNodes.set(m.id, { details: d, summary: s, pre, start: Date.now() });
      scroll();
    } else if (m.type === 'thoughtChunk') {
      const node = thoughtNodes.get(m.id);
      if (node) { node.pre.textContent += m.text; scroll(); }
    } else if (m.type === 'thoughtEnd') {
      const node = thoughtNodes.get(m.id);
      if (node) {
        const sec = Math.max(1, Math.round((Date.now() - node.start) / 1000));
        node.summary.textContent = `Thought for ${sec}s`;
        node.details.open = false;
        thoughtNodes.delete(m.id);
      }
    } else if (m.type === 'streamStart') {
      hideEmpty();
      const d = document.createElement('div');
      d.className = 'msg assistant streaming';
      log.appendChild(d);
      streamNodes.set(m.id, { el: d, text: '', raf: 0 });
      scroll();
    } else if (m.type === 'streamChunk') {
      const node = streamNodes.get(m.id);
      if (node) {
        node.text += m.text;
        scheduleRender(node);
      }
    } else if (m.type === 'streamEnd') {
      const node = streamNodes.get(m.id);
      if (node) {
        if (node.raf) cancelAnimationFrame(node.raf);
        node.el.classList.remove('streaming');
        renderRichText(node.el, node.text);
        streamNodes.delete(m.id);
        scroll();
      }
    } else if (m.type === 'toolStart') toolStart(m.id, m.name, m.args || {});
    else if (m.type === 'toolEnd') toolEnd(m.id, m.name, m.args || {}, m.result, m.ok);
    else if (m.type === 'rollbackState') {
      rollbackBtn.hidden = !m.count;
      rollbackBtn.title = `Rollback edit terakhir (${m.count} checkpoint)`;
    } else if (m.type === 'reset') {
      log.querySelectorAll('.msg, .tool, .alert, .cmd-confirm, .thought').forEach((n) => n.remove());
      toolNodes.clear();
      streamNodes.clear();
      thoughtNodes.clear();
      showEmpty();
    } else if (m.type === 'busy') {
      send.hidden = m.value;
      stop.hidden = !m.value;
      input.disabled = m.value;
      thinking.hidden = !m.value;
      if (!m.value) input.focus();
      scroll();
    } else if (m.type === 'autopilot') {
      autopilot.classList.toggle('active', m.enabled);
      autopilot.setAttribute('aria-pressed', String(m.enabled));
      autopilot.title = m.enabled ? 'Auto Pilot: aktif — edit dan command tanpa konfirmasi' : 'Auto Pilot: nonaktif';
    } else if (m.type === 'status') {
      statusDot.className = 'dot ' + (m.ok ? 'ok' : 'err');
      statusDot.title = m.title || '';
      statusText.textContent = m.text;
      statusText.title = m.title || '';
    } else if (m.type === 'activeFile') {
      activeFileLabel.textContent = m.file || 'Tidak ada file';
      attachBtn.title = m.file ? 'Sertakan ' + m.file + ' & seleksi' : 'Tidak ada file aktif';
    } else if (m.type === 'models') {
      list.innerHTML = '';
      m.list.forEach((id) => { const o = document.createElement('option'); o.value = id; list.appendChild(o); });
      if (m.current) model.value = m.current;
      else if (m.list[0]) { model.value = m.list[0]; vscode.postMessage({ type: 'setModel', model: m.list[0] }); }
    }
  });

  vscode.postMessage({ type: 'ready' });
})();
