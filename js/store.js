// Range Book storage: local-first (IndexedDB) with optional Supabase sync.
// Every record lives on the device first. When a Supabase project is configured
// and the user is signed in, changed records are pushed and newer ones pulled.
(function () {
  'use strict';
  const DB_NAME = 'rangebook', DB_VER = 2, BUCKET = 'targets';
  const KINDS = ['entry', 'photo', 'done', 'cfg', 'gun'];
  const cfg = window.RB_CONFIG || {};
  let idb = null, sb = null, user = null, syncing = false, again = false, timer = null;
  const R = new Map();            // id -> record {id, kind, data, updated_at, deleted, dirty}
  const urls = new Map();         // photo id -> object URL
  const listeners = [];
  const status = { state: 'local', msg: '', last: null };
  let readyRes; const ready = new Promise(r => { readyRes = r; });

  /* ---------- IndexedDB ---------- */
  function openDB() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, DB_VER);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('rec')) d.createObjectStore('rec', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('blob')) d.createObjectStore('blob', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', { keyPath: 'k' });
        if (!d.objectStoreNames.contains('clips')) d.createObjectStore('clips', { keyPath: 'id' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  function tx(store, mode, fn) {
    return new Promise((res, rej) => {
      const t = idb.transaction(store, mode), s = t.objectStore(store);
      let out; const req = fn(s);
      if (req) req.onsuccess = () => { out = req.result; };
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error);
    });
  }
  const get = (st, k) => tx(st, 'readonly', s => s.get(k));
  const all = st => tx(st, 'readonly', s => s.getAll());
  const put = (st, v) => tx(st, 'readwrite', s => s.put(v));
  const del = (st, k) => tx(st, 'readwrite', s => s.delete(k));
  const meta = async k => { const m = await get('meta', k); return m ? m.v : null; };
  const setMeta = (k, v) => put('meta', { k, v });

  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
  const clean = o => { const x = {}; for (const [k, v] of Object.entries(o || {})) { if (v === undefined) continue; x[k] = typeof v === 'string' ? v.slice(0, 2000) : v; } return x; };

  function emit() { for (const f of listeners) { try { f(); } catch (e) { console.error(e); } } }
  function setStatus(s) { Object.assign(status, s); emit(); }
  const live = kind => [...R.values()].filter(r => r.kind === kind && !r.deleted);

  async function write(rec) {
    await ready;
    rec.updated_at = Math.max(Date.now(), (R.get(rec.id)?.updated_at || 0) + 1);
    rec.dirty = 1;
    R.set(rec.id, rec);
    await put('rec', rec);
    emit();
    schedule();
  }
  function schedule(ms = 1500) { clearTimeout(timer); timer = setTimeout(sync, ms); }

  /* ---------- init ---------- */
  async function init() {
    idb = await openDB();
    (await all('rec')).forEach(r => R.set(r.id, r));
    readyRes();
    status.last = await meta('lastSync');
    if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase) {
      sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      try { const { data } = await sb.auth.getSession(); user = data.session ? data.session.user : null; } catch (e) { user = null; }
      status.state = user ? 'idle' : 'signedout';
      sb.auth.onAuthStateChange((_ev, session) => {
        const u = session ? session.user : null;
        const changed = (u && u.id) !== (user && user.id);
        user = u;
        setStatus({ state: user ? 'idle' : 'signedout', msg: '' });
        if (changed && user) sync();
      });
    }
    addEventListener('online', () => sync());
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
    emit();
    if (user) sync();
  }

  /* ---------- sync ---------- */
  async function sync() {
    if (!sb || !user) return;
    if (!navigator.onLine) { setStatus({ state: 'offline' }); return; }
    if (syncing) { again = true; return; }
    syncing = true; setStatus({ state: 'syncing', msg: '' });
    try {
      // A different account on this device starts its pull from the beginning.
      if ((await meta('uid')) !== user.id) { await setMeta('uid', user.id); await setMeta('cursor', null); }

      // 1. Push changed records (upload photo files first).
      const dirty = [...R.values()].filter(r => r.dirty);
      for (const r of dirty.filter(r => r.kind === 'photo')) {
        if (r.deleted) {
          if (r.data.path) await sb.storage.from(BUCKET).remove([r.data.path]);
        } else if (!r.data.path) {
          const b = await get('blob', r.id);
          if (b && b.blob) {
            const path = `${user.id}/${r.id}.jpg`;
            const { error } = await sb.storage.from(BUCKET).upload(path, b.blob, { contentType: 'image/jpeg', upsert: true });
            if (error) throw error;
            r.data = { ...r.data, path };
            await put('rec', r);
          }
        }
      }
      if (dirty.length) {
        const rows = dirty.map(r => ({ id: r.id, user_id: user.id, kind: r.kind, data: r.data, updated_at: r.updated_at, deleted: !!r.deleted }));
        for (let i = 0; i < rows.length; i += 200) {
          const { error } = await sb.from('records').upsert(rows.slice(i, i + 200), { onConflict: 'user_id,id' });
          if (error) throw error;
        }
        for (const r of dirty) {
          const cur = R.get(r.id);
          if (cur && cur.updated_at === r.updated_at) { cur.dirty = 0; await put('rec', cur); }
        }
      }

      // 2. Pull anything newer from the server.
      let cursor = (await meta('cursor')) || '1970-01-01T00:00:00Z';
      for (;;) {
        const { data, error } = await sb.from('records')
          .select('id,kind,data,updated_at,deleted,server_at')
          .gt('server_at', cursor).order('server_at', { ascending: true }).limit(500);
        if (error) throw error;
        for (const row of data) {
          cursor = row.server_at;
          if (!KINDS.includes(row.kind)) continue;
          const loc = R.get(row.id), ua = Number(row.updated_at) || 0;
          if (!loc || ua > loc.updated_at || (ua === loc.updated_at && !loc.dirty)) {
            const rec = { id: String(row.id), kind: row.kind, data: row.data || {}, updated_at: ua, deleted: !!row.deleted, dirty: 0 };
            R.set(rec.id, rec);
            await put('rec', rec);
            if (rec.deleted && rec.kind === 'photo') { await del('blob', rec.id); dropURL(rec.id); }
          }
        }
        if (data.length < 500) break;
      }
      await setMeta('cursor', cursor);
      const now = new Date().toISOString();
      await setMeta('lastSync', now);
      setStatus({ state: 'idle', last: now, msg: '' });
    } catch (e) {
      console.error('sync failed', e);
      setStatus({ state: navigator.onLine ? 'error' : 'offline', msg: (e && e.message) || String(e) });
    } finally {
      syncing = false;
      if (again) { again = false; schedule(300); }
    }
  }

  /* ---------- photos ---------- */
  function dropURL(id) { const u = urls.get(id); if (u) { URL.revokeObjectURL(u); urls.delete(id); } }
  async function photoURL(id) {
    await ready;
    if (urls.has(id)) return urls.get(id);
    const b = await get('blob', id);
    if (b && b.blob) { const u = URL.createObjectURL(b.blob); urls.set(id, u); return u; }
    const r = R.get(id);
    if (sb && user && r && r.data && r.data.path && navigator.onLine) {
      const { data, error } = await sb.storage.from(BUCKET).download(r.data.path);
      if (!error && data) { await put('blob', { id, blob: data }); const u = URL.createObjectURL(data); urls.set(id, u); return u; }
    }
    return null;
  }

  /* ---------- backup ---------- */
  function exportJSON() {
    const records = [...R.values()].filter(r => !r.deleted).map(({ id, kind, data, updated_at }) => ({ id, kind, data, updated_at }));
    return JSON.stringify({ app: 'range-book', version: 1, exported: new Date().toISOString(), records }, null, 1);
  }
  async function importJSON(text) {
    const j = JSON.parse(text);
    if (!j || !Array.isArray(j.records)) throw new Error('Not a Range Book backup file');
    let n = 0;
    for (const r of j.records) {
      if (!r || !r.id || !KINDS.includes(r.kind)) continue;
      const id = String(r.id), data = { ...(r.data || {}) };
      const ua = Number(r.updated_at) || Date.now();
      const loc = R.get(id);
      if (loc && loc.updated_at >= ua) continue;
      if (r.kind === 'photo' && typeof data.image === 'string' && data.image.startsWith('data:image/')) {
        const blob = await (await fetch(data.image)).blob();
        await put('blob', { id, blob });
        delete data.image; delete data.path;
      }
      const rec = { id, kind: r.kind, data, updated_at: ua, deleted: false, dirty: 1 };
      R.set(id, rec); await put('rec', rec); n++;
    }
    emit(); schedule(300);
    return n;
  }

  /* ---------- video clips (this device only, never synced) ---------- */
  const curls = new Map();
  async function clipList() { await ready; const a = await all('clips'); return a.map(c => ({ ...c.meta, id: c.id, size: c.blob ? c.blob.size : 0, type: c.blob ? c.blob.type : '' })).sort((x, y) => (y.ts || 0) - (x.ts || 0)); }
  async function addClip(blob, m, keep = 24) {
    await ready; const id = uuid(); await put('clips', { id, blob, meta: { ...m, ts: Date.now() } });
    const list = await clipList(); for (const c of list.slice(keep)) await delClip(c.id);
    return id;
  }
  async function clipURL(id) { await ready; if (curls.has(id)) return curls.get(id); const c = await get('clips', id); if (!c || !c.blob) return null; const u = URL.createObjectURL(c.blob); curls.set(id, u); return u; }
  async function delClip(id) { await ready; const u = curls.get(id); if (u) { URL.revokeObjectURL(u); curls.delete(id); } await del('clips', id); }
  async function clipBlob(id) { await ready; const c = await get('clips', id); return c ? c.blob : null; }

  /* ---------- public API ---------- */
  window.Store = {
    init,
    onChange(f) { listeners.push(f); },
    status() {
      return { ...status, enabled: !!sb, email: user ? user.email : null, pending: [...R.values()].filter(r => r.dirty).length };
    },
    entries: () => live('entry').map(r => ({ ...r.data, id: r.id })),
    photos: () => live('photo').map(r => ({ ...r.data, id: r.id })),
    done() { const o = {}; for (const r of live('done')) if (r.data && r.data.date) o[r.data.date] = Array.isArray(r.data.keys) ? r.data.keys : []; return o; },
    start() { const r = R.get('cfg'); return r && !r.deleted && r.data ? r.data.start || null : null; },
    cfg() { const r = R.get('cfg'); return r && !r.deleted && r.data ? JSON.parse(JSON.stringify(r.data)) : {}; },
    setCfg: data => write({ id: 'cfg', kind: 'cfg', data: JSON.parse(JSON.stringify(data)), deleted: false }),
    guns: () => live('gun').map(r => ({ ...r.data, id: r.id })),
    saveGun(g) { const id = g.id || uuid(); const data = clean({ ...g }); delete data.id; return write({ id, kind: 'gun', data, deleted: false }); },
    delGun(id) { const r = R.get(id); return r ? write({ ...r, deleted: true }) : Promise.resolve(); },
    addEntry: x => write({ id: uuid(), kind: 'entry', data: clean(x), deleted: false }),
    updEntry(id, x) { const r = R.get(id); if (!r || r.kind !== 'entry') return Promise.reject(new Error('Entry not found')); const d = { ...r.data, ...clean(x) }; delete d.id; return write({ ...r, data: d }); },
    delEntry(id) { const r = R.get(id); return r ? write({ ...r, deleted: true }) : Promise.resolve(); },
    setDone: (date, keys) => write({ id: 'done-' + date, kind: 'done', data: { date, keys: [...keys] }, deleted: false }),
    setStart: v => write({ id: 'cfg', kind: 'cfg', data: { start: v }, deleted: false }),
    updPhoto(id, x) { const r = R.get(id); if (!r || r.kind !== 'photo') return Promise.resolve(); return write({ ...r, data: { ...r.data, ...clean(x) } }); },
    async addPhoto(blob, m) { await ready; const id = uuid(); await put('blob', { id, blob }); await write({ id, kind: 'photo', data: clean(m), deleted: false }); return id; },
    async delPhoto(id) { await ready; const r = R.get(id); if (!r) return; dropURL(id); await del('blob', id); await write({ ...r, data: { ...r.data }, deleted: true }); },
    photoURL,
    clips: clipList, addClip, clipURL, delClip, clipBlob,
    sync,
    async signIn(email, password) { const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw error; },
    async signUp(email, password) { const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.href.split('#')[0] } }); if (error) throw error; return data; },
    async signOut() { await sb.auth.signOut(); },
    exportJSON,
    importJSON
  };
})();
