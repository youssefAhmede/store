export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const cors = { "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN, "Access-Control-Allow-Headers": "content-type,authorization", "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS", Vary: "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });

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
      const text = `🛒 طلب جديد #${r.order_no}\n${r.customer_name} — ${r.phone}\n${r.governorate}${r.coupon_code ? `\nكوبون: ${r.coupon_code} (خصم ${r.discount} ج.م)` : ""}\nالإجمالي: ${r.total} ج.م (دفع عند الاستلام)`;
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
