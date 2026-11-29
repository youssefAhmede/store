-- يوحّد كود الكوبون على حروف كبيرة (يحل مشكلة قبول الكوبون أحيانًا ورفضه أحيانًا)
update public.coupons set code = upper(trim(code));

create function public.coupons_upper() returns trigger language plpgsql as $$
begin
  new.code := upper(trim(new.code));
  return new;
end $$;

create trigger coupons_upper_t before insert or update on public.coupons
for each row execute function public.coupons_upper();
