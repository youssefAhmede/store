# متجر ملابس — Next.js + Supabase + Cloudflare

الهيكل: `supabase/` (SQL يُنفَّذ يدويًا) — `worker/` (Cloudflare Worker) — `web/` (المتجر).

## 1) قاعدة البيانات (Supabase → SQL Editor)
نفّذ بالترتيب، كل ملف في استعلام جديد:
`00_drop_old.sql` ثم `01_tables.sql` ثم `02_functions.sql` ثم `03_policies_views_seed.sql`
ثم (اختياري) `seed_sample.sql` لمنتج تجريبي.

## 2) الـ Worker (إشعارات Telegram + وسيط الصور)
```
cd worker
npm i -g wrangler
wrangler login
wrangler deploy
wrangler secret put TELEGRAM_BOT_TOKEN
wrangler secret put TELEGRAM_CHAT_ID
wrangler secret put WEBHOOK_SECRET
```
ثم في Supabase: Database → Webhooks → جدول `orders` حدث INSERT → POST إلى `رابط-الworker/notify`
مع Header: `x-webhook-secret` بنفس قيمة WEBHOOK_SECRET.

## 3) المتجر محليًا
```
cd web
npm install
npm run dev
```

## 4) النشر على Cloudflare Pages
Root directory: `web` — Build command: `npm run build` — Output directory: `out` — متغير: `NODE_VERSION=20`

## إعدادات المتجر
```sql
update store_settings set store_name='اسم متجرك', whatsapp_number='201012345678', messenger_username='صفحتك' where id=1;
```

## ملاحظات أمان
لا ترفع توكن Telegram ولا `service_role` إلى GitHub. مفتاح `sb_publishable_` عام وآمن.
