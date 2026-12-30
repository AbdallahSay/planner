// Two jobs for the planner, and nothing else:
// 1. Pass message notifications on, because push services refuse requests made straight from a web page.
// 2. Send prayer reminders on time while the planner is closed. A device leaves a list of times here, with one ready-locked note for each prayer.
// It cannot read messages or notes: they are locked for the device that receives them.
const OK = /^(fcm\.googleapis\.com|jmt17\.google\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)?push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
const MAX_DEVICES = 10, MAX_TIMES = 1300;

const allowed = to => { try { const u = new URL(to); return u.protocol === 'https:' && !u.port && OK.test(u.hostname); } catch { return false; } };
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const url64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => bytes(s.replace(/-/g, '+').replace(/_/g, '/'));

const push = (to, auth, body, ttl) => fetch(to, {
  method: 'POST', redirect: 'manual', body: bytes(body),
  headers: { Authorization: auth, TTL: String(ttl), Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream' },
});

async function sign(to, k, site) {
  const key = await crypto.subtle.importKey('jwk', k, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const part = o => url64(new TextEncoder().encode(JSON.stringify(o)));
  const text = part({ typ: 'JWT', alg: 'ES256' }) + '.' + part({ aud: new URL(to).origin, exp: Math.floor(Date.now() / 1000) + 36000, sub: site });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(text));
  const pub = new Uint8Array(65); pub[0] = 4; pub.set(un64(k.x), 1); pub.set(un64(k.y), 33);
  return `vapid t=${text}.${url64(sig)}, k=${url64(pub)}`;
}

// one device's reminders: { to, k: signing key, body: { name: locked note }, t: [[minute, name], ...] }
function clean(x) {
  const b64 = s => typeof s === 'string' && s.length < 1500 && /^[A-Za-z0-9+/=]+$/.test(s);
  if (!allowed(x.to) || x.to.length > 1000 || !Array.isArray(x.t) || x.t.length > MAX_TIMES) return null;
  const k = {}; for (const f of ['kty', 'crv', 'x', 'y', 'd']) { if (typeof x.k?.[f] !== 'string' || x.k[f].length > 60) return null; k[f] = x.k[f]; }
  const body = {}; for (const [n, v] of Object.entries(x.body || {}).slice(0, 8)) { if (!/^[a-z]$/.test(n) || !b64(v)) return null; body[n] = v; }
  const t = x.t.filter(r => Array.isArray(r) && Number.isInteger(r[0]) && Object.hasOwn(body, r[1])).map(r => [r[0], r[1]]);
  return t.length === x.t.length ? { to: x.to, k, body, t } : null;
}

export default {
  async fetch(req, env) {
    const site = env.SITE, kv = env.PLANNER;
    const head = { 'Access-Control-Allow-Origin': site, 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
    const say = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: head });
    if (req.method === 'GET') {
      const id = new URL(req.url).searchParams.get('id'), all = id && kv ? await kv.get('all', 'json') || {} : {};
      return say({ planner: 2, store: !!kv, tick: kv ? +await kv.get('tick') || 0 : 0, until: id && Object.hasOwn(all, id) ? all[id].t.at(-1)?.[0] || 0 : 0 });
    }
    if (req.method !== 'POST' || req.headers.get('Origin') !== site) return say({ error: 'no' }, 403);
    try {
      const text = await req.text();
      if (text.length > 60000) return say({ error: 'too big' }, 413);
      const m = JSON.parse(text);
      if (m.timer) {
        if (!kv) return say({ error: 'no store' }, 501);
        const { id } = m.timer;
        if (!/^[0-9a-f]{32}$/.test(id)) return say({ error: 'bad request' }, 400);
        const all = await kv.get('all', 'json') || {};
        if (m.timer.off) delete all[id];
        else {
          const x = clean(m.timer);
          if (!x) return say({ error: 'bad request' }, 400);
          if (!Object.hasOwn(all, id) && Object.keys(all).length >= MAX_DEVICES) return say({ error: 'full' }, 409);
          all[id] = x;
        }
        await kv.put('all', JSON.stringify(all));
        return say({ ok: 1 });
      }
      if (typeof m.to !== 'string' || !allowed(m.to)) return say({ error: 'no' }, 403);
      return say({ status: (await push(m.to, m.auth, m.body, 604800)).status });
    } catch { return say({ error: 'bad request' }, 400); }
  },

  // every minute
  async scheduled(event, env) {
    const kv = env.PLANNER, now = Math.floor(event.scheduledTime / 60000);
    if (now - (+await kv.get('tick') || 0) >= 60) await kv.put('tick', String(now));
    const all = await kv.get('all', 'json') || {}, gone = [];
    await Promise.all(Object.entries(all).map(async ([id, d]) => {
      if (!d.t.length || d.t.at(-1)[0] < now) return gone.push(id);
      for (const [at, name] of d.t) if (at === now) try {
        const r = await push(d.to, await sign(d.to, d.k, env.SITE), d.body[name], 1200); // after 20 minutes it is too late to be useful
        if (r.status === 404 || r.status === 410) gone.push(id);
      } catch {}
    }));
    if (gone.length) { const fresh = await kv.get('all', 'json') || {}; for (const id of gone) if (fresh[id]?.to === all[id].to && fresh[id].t.at(-1)?.[0] === all[id].t.at(-1)?.[0]) delete fresh[id]; await kv.put('all', JSON.stringify(fresh)); }
  },
};
