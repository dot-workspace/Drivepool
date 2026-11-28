// Bundled Dot Workspace Web Components & Dot ID Phase A SDK for Drivepool
// Synced from dot-platform: @dot-workspace/app-switcher@0.3.2, @dot-workspace/ask-dobal@0.1.2, @dot-workspace/dot-id@0.1.1

const ICONS = 'https://dotworkspace.vercel.app/assets/';
const DOT_AUTH_ORIGIN = 'https://dobal.vercel.app';
const DEFAULT_ASK_ENDPOINT = 'https://dobal.vercel.app/api/ask';
const DOBAL_ICON = ICONS + 'dobal-catalogue.svg';
const STORAGE_KEY = 'dot_id:session:v1';

export const dotApps = [
  { id: 'dobal', name: 'Dobal', url: 'https://dobal.vercel.app', icon: ICONS + 'dobal-catalogue.svg' },
  { id: 'drivepool', name: 'Drivepool', url: 'https://drivepool-3s9r.onrender.com', icon: ICONS + 'drivepool-website-icon.png' },
  { id: 'gather', name: 'Gather', url: 'https://golangi.web.app', icon: ICONS + 'gather.svg' },
  { id: 'label-sorter', name: 'Label Sorter', url: 'https://labelshorting.netlify.app', icon: ICONS + 'label-sorter.svg' },
  { id: 'dot-seller', name: 'Dot Seller', url: 'https://dot-seller.vercel.app', icon: ICONS + 'dot-workspace-icon.svg' },
  { id: 'listing-studio', name: 'Listing Studio', url: 'https://listing-studio.gonesharma033.workers.dev', icon: ICONS + 'listing-studio.svg' }
];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function defineAppSwitcher(tag = 'dot-app-switcher') {
  if (typeof window === 'undefined' || customElements.get(tag)) return;

  class DotAppSwitcher extends HTMLElement {
    static get observedAttributes() { return ['apps']; }

    get apps() { return this._apps ?? null; }
    set apps(val) {
      if (Array.isArray(val)) {
        this._apps = val.map((x) => String(x).trim()).filter(Boolean);
      } else if (typeof val === 'string') {
        this._apps = val.split(',').map((x) => x.trim()).filter(Boolean);
      } else {
        this._apps = null;
      }
      if (this.isConnected) this._renderList();
    }

    attributeChangedCallback() {
      if (this.isConnected) this._renderList();
    }

    _visibleApps() {
      if (Array.isArray(this._apps)) {
        const allow = new Set(this._apps);
        return dotApps.filter((a) => allow.has(a.id));
      }
      if (this.hasAttribute('apps')) {
        const raw = (this.getAttribute('apps') || '').trim();
        if (!raw) return [];
        const allow = new Set(raw.split(',').map((s) => s.trim()).filter(Boolean));
        return dotApps.filter((a) => allow.has(a.id));
      }
      return dotApps;
    }

    _renderList() {
      const panel = this.shadowRoot?.querySelector('nav');
      if (!panel) return;
      const visible = this._visibleApps();
      if (!visible.length) {
        panel.innerHTML = '<p class="empty">Sign in with Dot ID to see your connected apps.</p>';
        return;
      }
      panel.innerHTML = visible
        .map((a) => `<a part="app" href="${esc(a.url)}">
          <img class="i" src="${esc(a.icon)}" alt="" width="40" height="40" loading="lazy">${esc(a.name)}</a>`)
        .join('');
    }

    connectedCallback() {
      if (Object.prototype.hasOwnProperty.call(this, 'apps')) {
        const pre = this.apps;
        delete this.apps;
        this.apps = pre;
      }
      const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>
        :host{position:relative;display:inline-block;font:14px system-ui,-apple-system,sans-serif}
        button{width:40px;height:40px;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer;display:grid;place-items:center;transition:background .15s}
        button:hover,button[aria-expanded=true]{background:rgba(127,127,127,.16)}
        .g{display:grid;grid-template-columns:repeat(3,4px);gap:4px}.g i{width:4px;height:4px;border-radius:50%;background:currentColor}
        .p{position:absolute;right:0;top:48px;z-index:9999;width:288px;padding:14px;border-radius:20px;
           background:rgba(255,255,255,.78);color:#1f2937;
           backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);
           border:1px solid rgba(255,255,255,.55);
           box-shadow:0 16px 40px rgba(0,0,0,.16),inset 0 1px 0 rgba(255,255,255,.7);
           display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
        .p[hidden]{display:none}
        a{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 4px;border-radius:14px;color:inherit;text-decoration:none;font-size:12px;font-weight:500;text-align:center;transition:background .15s}
        a:hover,a:focus-visible{background:rgba(255,255,255,.65);outline:none}
        .i{width:40px;height:40px;object-fit:contain}
        .empty{grid-column:1 / -1;margin:8px 4px;text-align:center;font-size:12.5px;color:#4b5563;line-height:1.4}
      </style>
      <button aria-label="Dot Workspace apps" aria-haspopup="true" aria-expanded="false"><span class="g">${'<i></i>'.repeat(9)}</span></button>
      <nav class="p" hidden></nav>`;

      this._renderList();

      const btn = root.querySelector('button');
      const panel = root.querySelector('nav');
      const set = (open) => { panel.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
      btn.onclick = (e) => { e.stopPropagation(); set(panel.hidden); };
      this._close = (e) => { if (e.type === 'click' || e.key === 'Escape') set(false); };
      document.addEventListener('click', this._close);
      document.addEventListener('keydown', this._close);
    }

    disconnectedCallback() {
      document.removeEventListener('click', this._close);
      document.removeEventListener('keydown', this._close);
    }
  }

  customElements.define(tag, DotAppSwitcher);
}

function renderMarkdown(raw) {
  const inline = (t) =>
    esc(t)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^\w])\*([^\s*][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');

  const parts = String(raw || '').split(/```([\s\S]*?)```/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) {
        const code = part.replace(/^[a-z0-9_-]*\n/i, '');
        return `<pre><code>${esc(code.trimEnd())}</code></pre>`;
      }
      const lines = part.split(/\r?\n/);
      let out = '';
      let list = null;
      const closeList = () => { if (list) { out += `</${list}>`; list = null; } };
      for (const line of lines) {
        const ul = line.match(/^\s*[-*]\s+(.+)/);
        const ol = line.match(/^\s*\d+\.\s+(.+)/);
        const hd = line.match(/^\s*#{1,3}\s+(.+)/);
        if (ul) {
          if (list !== 'ul') { closeList(); out += '<ul>'; list = 'ul'; }
          out += `<li>${inline(ul[1])}</li>`;
        } else if (ol) {
          if (list !== 'ol') { closeList(); out += '<ol>'; list = 'ol'; }
          out += `<li>${inline(ol[1])}</li>`;
        } else if (hd) {
          closeList();
          out += `<p><strong>${inline(hd[1])}</strong></p>`;
        } else if (!line.trim()) {
          closeList();
        } else {
          closeList();
          out += `<p>${inline(line)}</p>`;
        }
      }
      closeList();
      return out;
    })
    .join('');
}

export function defineAskDobal(tag = 'dot-ask-dobal') {
  if (typeof window === 'undefined' || customElements.get(tag)) return;

  class DotAskDobal extends HTMLElement {
    constructor() {
      super();
      this._history = [];
      this._busy = false;
      this.getContext = null;
    }

    connectedCallback() {
      const title = this.getAttribute('title') || 'Ask Dobal';
      const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>
        :host{position:fixed;right:20px;bottom:20px;z-index:9998;font:14px/1.45 system-ui,-apple-system,sans-serif;color:#1f1f1f}
        .fab{width:52px;height:52px;border-radius:50%;border:0;background:#111;color:#fff;cursor:pointer;
             display:grid;place-items:center;box-shadow:0 6px 20px rgba(0,0,0,.28);transition:transform .15s}
        .fab:hover{transform:scale(1.06)}
        .fab img{width:32px;height:32px;object-fit:contain;filter:brightness(0) invert(1)}
        .drawer{position:fixed;right:20px;bottom:84px;width:min(380px,calc(100vw - 32px));height:min(540px,calc(100vh - 110px));
                background:#fff;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.22);border:1px solid #e5e7eb;
                display:flex;flex-direction:column;overflow:hidden}
        .drawer[hidden]{display:none}
        .head{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #eee;background:#fafafa}
        .head img{width:22px;height:22px}
        .head strong{font-size:14px;flex:1}
        .head button{border:0;background:none;font-size:18px;cursor:pointer;color:#555;padding:4px 8px;border-radius:8px}
        .head button:hover{background:#eee}
        .msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
        .empty{color:#666;font-size:13px;text-align:center;margin:auto 12px}
        .m{max-width:86%;padding:9px 12px;border-radius:14px;word-break:break-word;font-size:13.5px}.m.u{white-space:pre-wrap}.m p{margin:0 0 6px}.m p:last-child{margin-bottom:0}.m ul,.m ol{margin:4px 0 6px;padding-left:18px}.m ul:last-child,.m ol:last-child{margin-bottom:0}.m li{margin:2px 0}.m code{background:rgba(0,0,0,.07);padding:1px 4px;border-radius:4px;font-size:12.5px}.m pre{background:#111;color:#f8fafc;padding:8px 10px;border-radius:8px;overflow-x:auto;margin:6px 0}.m pre code{background:none;padding:0;color:inherit}
        .m.u{align-self:flex-end;background:#111;color:#fff;border-bottom-right-radius:4px}
        .m.a{align-self:flex-start;background:#f3f4f6;color:#111;border-bottom-left-radius:4px}
        .m.err{align-self:flex-start;background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
        form{display:flex;gap:8px;padding:10px;border-top:1px solid #eee;background:#fff}
        input{flex:1;border:1px solid #d1d5db;border-radius:999px;padding:9px 14px;font:inherit;outline:none}
        input:focus{border-color:#111}
        .send{border:0;border-radius:999px;background:#111;color:#fff;padding:0 16px;font:inherit;font-weight:500;cursor:pointer}
        .send:disabled{opacity:.45;cursor:not-allowed}
      </style>
      <section class="drawer" hidden aria-label="${esc(title)}">
        <div class="head">
          <img src="${DOBAL_ICON}" alt="">
          <strong>${esc(title)}</strong>
          <button type="button" class="close" aria-label="Close">×</button>
        </div>
        <div class="msgs"><p class="empty">Ask Dobal anything about your Drivepool workspace or storage.</p></div>
        <form>
          <input type="text" placeholder="Ask Dobal…" maxlength="2000" autocomplete="off">
          <button type="submit" class="send">Send</button>
        </form>
      </section>
      <button type="button" class="fab" aria-label="Open ${esc(title)}" aria-expanded="false">
        <img src="${DOBAL_ICON}" alt="">
      </button>`;

      const fab = root.querySelector('.fab');
      const drawer = root.querySelector('.drawer');
      const closeBtn = root.querySelector('.close');
      const msgs = root.querySelector('.msgs');
      const form = root.querySelector('form');
      const input = root.querySelector('input');
      const sendBtn = root.querySelector('.send');

      const setOpen = (open) => {
        drawer.hidden = !open;
        fab.setAttribute('aria-expanded', String(open));
        if (open) input.focus();
      };

      fab.onclick = () => setOpen(drawer.hidden);
      closeBtn.onclick = () => setOpen(false);
      this._onKey = (e) => { if (e.key === 'Escape' && !drawer.hidden) setOpen(false); };
      document.addEventListener('keydown', this._onKey);

      const append = (cls, text) => {
        const empty = msgs.querySelector('.empty');
        if (empty) empty.remove();
        const el = document.createElement('div');
        el.className = `m ${cls}`;
        el.textContent = text;
        msgs.appendChild(el);
        msgs.scrollTop = msgs.scrollHeight;
        return el;
      };

      form.onsubmit = async (e) => {
        e.preventDefault();
        const question = input.value.trim();
        if (!question || this._busy) return;
        input.value = '';
        this._busy = true;
        sendBtn.disabled = true;
        append('u', question);
        const pending = append('a', 'Thinking…');

        try {
          const context = typeof this.getContext === 'function'
            ? await this.getContext()
            : (this.getAttribute('context') || '');
          const endpoint = this.getAttribute('endpoint') || DEFAULT_ASK_ENDPOINT;
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              app: this.getAttribute('app') || 'drivepool',
              question,
              context: String(context).slice(0, 4000),
              history: this._history.slice(-6),
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
          const answer = data.answer || data.reply || 'No response.';
          pending.innerHTML = renderMarkdown(answer);
          this._history.push({ role: 'user', content: question }, { role: 'assistant', content: answer });
        } catch (err) {
          pending.className = 'm err';
          pending.textContent = err?.message || 'Could not reach Dobal.';
        } finally {
          this._busy = false;
          sendBtn.disabled = false;
          input.focus();
        }
      };
    }

    disconnectedCallback() {
      document.removeEventListener('keydown', this._onKey);
    }
  }

  customElements.define(tag, DotAskDobal);
}

export function createDotIdClient({ authOrigin = DOT_AUTH_ORIGIN, appId = 'drivepool' } = {}) {
  const listeners = new Set();
  const notify = (session) => listeners.forEach((fn) => fn(session));

  function readSession() {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.expiresAt && Date.now() > parsed.expiresAt) {
        window.localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  function writeSession(session) {
    if (typeof window === 'undefined') return;
    if (!session) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    notify(session);
  }

  function signIn({ returnTo } = {}) {
    if (typeof window === 'undefined') return;
    const target = returnTo || window.location.href;
    const url = new URL('/auth', authOrigin);
    url.searchParams.set('app', appId);
    url.searchParams.set('returnTo', target);
    window.location.assign(url.toString());
  }

  async function consumeCallback() {
    if (typeof window === 'undefined') return readSession();
    const hash = window.location.hash || '';
    const match = hash.match(/dot_id=([^&]+)/);
    if (match) {
      try {
        const b64 = match[1].replace(/-/g, '+').replace(/_/g, '/');
        const json = decodeURIComponent(escape(window.atob(b64)));
        const payload = JSON.parse(json);
        if (payload?.accessToken && payload?.user?.id) {
          writeSession(payload);
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } catch {
        // Ignore malformed handoff hash
      }
    }
    const current = readSession();
    if (current?.accessToken) {
      await syncApps(current);
    }
    return readSession();
  }

  async function syncApps(session = readSession()) {
    if (!session?.accessToken || typeof fetch === 'undefined') return session?.apps || [];
    try {
      const res = await fetch(`${authOrigin}/api/dot-id/apps`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ app: appId }),
      });
      if (!res.ok) return session.apps || [];
      const data = await res.json();
      if (Array.isArray(data.apps)) {
        writeSession({ ...session, apps: data.apps });
        return data.apps;
      }
    } catch {
      // Keep cached apps when offline
    }
    return session.apps || [];
  }

  function signOut() {
    writeSession(null);
  }

  function onAuthChange(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  return {
    appId,
    authOrigin,
    getSession: readSession,
    getUser: () => readSession()?.user || null,
    getApps: () => readSession()?.apps || [],
    signIn,
    signOut,
    consumeCallback,
    syncApps,
    onAuthChange,
  };
}
