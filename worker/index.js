export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const cors = { "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN, "Access-Control-Allow-Headers": "content-type,authorization", "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS", Vary: "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });

    // إدارة حسابات الموظفين (للأدمن فقط، بمفتاح Supabase السري)
    if (url.pathname.startsWith("/admin/users")) {
      const J = (o, st) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "content-type": "application/json" } });
      const ur = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: env.SUPABASE_ANON_KEY, authorization: req.headers.get("authorization") || "" } });
      const me = ur.ok ? await ur.json() : null;
      if (!me || me.app_metadata?.role !== "admin") return J({ error: "غير مصرح" }, 403);
      if (!env.SUPABASE_SERVICE_KEY) return J({ error: "SUPABASE_SERVICE_KEY غير مضبوط في الـ Worker" }, 500);
      const H = { apikey: env.SUPABASE_SERVICE_KEY, "content-type": "application/json" }, base = `${env.SUPABASE_URL}/auth/v1/admin/users`, id = url.pathname.split("/")[3];
      if (req.method === "GET") {
        const d = await (await fetch(base + "?per_page=200", { headers: H })).json();
        return J((d.users || []).filter(x => x.app_metadata?.role === "admin").map(x => ({ id: x.id, email: x.email, last: x.last_sign_in_at, me: x.id === me.id })), 200);
      }
      const b = await req.json().catch(() => ({}));
      if (req.method === "POST") {
        if (!b.email || !b.password || b.password.length < 8) return J({ error: "البريد وكلمة مرور 8 أحرف على الأقل" }, 400);
        const r = await fetch(base, { method: "POST", headers: H, body: JSON.stringify({ email: b.email, password: b.password, email_confirm: true, app_metadata: { role: "admin" } }) });
        const d = await r.json().catch(() => ({}));
        return r.ok ? J({ ok: true }, 200) : J({ error: d.msg || d.message || "تعذر الإنشاء" }, 400);
      }
      if (req.method === "PATCH" && id) {
        if (!b.password || b.password.length < 8) return J({ error: "كلمة المرور 8 أحرف على الأقل" }, 400);
        const r = await fetch(`${base}/${id}`, { method: "PUT", headers: H, body: JSON.stringify({ password: b.password }) });
        return r.ok ? J({ ok: true }, 200) : J({ error: "تعذر التعديل" }, 400);
      }
      if (req.method === "DELETE" && id) {
        if (id === me.id) return J({ error: "لا يمكنك حذف حسابك" }, 400);
        const r = await fetch(`${base}/${id}`, { method: "DELETE", headers: H });
        return r.ok ? J({ ok: true }, 200) : J({ error: "تعذر الحذف" }, 400);
      }
      return J({ error: "غير مدعوم" }, 405);
    }

    // إنشاء الطلب: تحقق Turnstile ثم استدعاء place_order بمفتاح سري
    if (req.method === "POST" && url.pathname === "/order") {
      const J = (o, st) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "content-type": "application/json" } });
      let b; try { b = await req.json(); } catch { return J({ error: "طلب غير صالح" }, 400); }
      if (!b.token) return J({ error: "أكمل التحقق الأمني أولًا" }, 400);
      const v = await (await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST",
        body: new URLSearchParams({ secret: env.TURNSTILE_SECRET || "", response: b.token, remoteip: req.headers.get("CF-Connecting-IP") || "" }) })).json();
      if (!v.success) return J({ error: "فشل التحقق الأمني، أعد المحاولة" }, 403);
      const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/place_order`, { method: "POST",
        headers: { apikey: env.SUPABASE_SERVICE_KEY, "content-type": "application/json" },
        body: JSON.stringify({ p_customer: b.customer, p_items: b.items, p_method: b.method, p_coupon: b.coupon || null }) });
      const d = await r.json().catch(() => ({}));
      return r.ok ? J(d, 200) : J({ error: d.message || "تعذر تنفيذ الطلب" }, 400);
    }

    // وسيط صور: يجلب من Supabase Storage مرة واحدة ثم يُقدَّم من كاش Cloudflare
    if (req.method === "GET" && url.pathname.startsWith("/img/")) {
      const key = decodeURIComponent(url.pathname.slice(5));
      if (key.includes("..") || !/^[\w\-\/.]+\.(webp|jpe?g|png|gif)$/i.test(key)) return new Response("bad key", { status: 400 });
      const cache = caches.default;
      const hit = await cache.match(req);
      if (hit) return hit;
      const r = await fetch(`${env.SUPABASE_URL}/storage/v1/object/public/product-images/${key}`);
      if (!r.ok) return new Response("not found", { status: 404 });
      const res = new Response(r.body, { headers: {
        "content-type": r.headers.get("content-type") || "image/webp",
        "cache-control": "public, max-age=31536000, immutable",
        "Access-Control-Allow-Origin": "*" } });
      ctx.waitUntil(cache.put(req, res.clone()));
      return res;
    }

    // Webhook من Supabase عند إضافة طلب → Telegram
    if (req.method === "POST" && url.pathname === "/notify") {
      if (!env.WEBHOOK_SECRET) return new Response("WEBHOOK_SECRET not set in this worker", { status: 500 });
      if ((req.headers.get("x-webhook-secret") || "").trim() !== env.WEBHOOK_SECRET.trim()) return new Response("forbidden: secret mismatch", { status: 403 });
      if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return new Response("telegram secrets not set", { status: 500 });
      const p = await req.json();
      if (p.type !== "INSERT" || !p.record) return new Response("ignored");
      const r = p.record;
      const text = `🛒 طلب جديد #${r.order_no}\n${r.customer_name} — ${r.phone}\n${r.governorate}\nالإجمالي: ${r.total} ج.م (دفع عند الاستلام)`;
      const tg = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN.trim()}/sendMessage`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID.trim(), text }) });
      return tg.ok ? new Response("ok") : new Response("telegram error: " + (await tg.text()), { status: 502 });
    }
    if (req.method === "GET" && url.pathname === "/health")
      return new Response(JSON.stringify({ webhook: !!env.WEBHOOK_SECRET, token: !!env.TELEGRAM_BOT_TOKEN, chat: !!env.TELEGRAM_CHAT_ID, supabase: !!env.SUPABASE_URL }), { headers: { "content-type": "application/json" } });
    return new Response("not found", { status: 404 });
  },

  // ping يومي لإبقاء مشروع Supabase المجاني نشطًا
  async scheduled(_e, env) {
    await fetch(`${env.SUPABASE_URL}/rest/v1/categories?select=id&limit=1`, { headers: { apikey: env.SUPABASE_ANON_KEY } });
  },
};
