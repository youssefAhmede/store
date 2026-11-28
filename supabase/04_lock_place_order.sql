-- نفّذه فقط بعد نجاح طلب تجريبي عبر Worker + Turnstile
revoke execute on function public.place_order(jsonb,jsonb,text,text) from public, anon, authenticated;
grant execute on function public.place_order(jsonb,jsonb,text,text) to service_role;

-- للتراجع عند أي مشكلة:
-- grant execute on function public.place_order(jsonb,jsonb,text,text) to anon, authenticated;
