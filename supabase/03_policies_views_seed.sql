-- نفّذه بعد 02
drop trigger if exists orders_restore_stock on public.orders;
create trigger orders_restore_stock after update of status on public.orders for each row execute function public.restore_stock();

-- ========== تقارير (للأدمن فقط عبر RLS) ==========
create view public.admin_sales_daily with (security_invoker=true) as
select o.created_at::date as sale_date,count(*) as orders,sum(o.total) as revenue,sum(g.gp-o.discount) as profit
from orders o cross join lateral (select coalesce(sum((unit_price-unit_cost)*qty),0) gp from order_items where order_id=o.id) g
where o.status<>'cancelled' group by 1 order by 1 desc;

create view public.admin_customers with (security_invoker=true) as
select phone,max(customer_name) as name,count(*) as orders,sum(total) as spent,max(created_at) as last_order
from orders where status<>'cancelled' group by phone;

create view public.admin_low_stock with (security_invoker=true) as
select p.name as product,c.name as color,v.size,v.stock from variants v
join products p on p.id=v.product_id join product_colors c on c.id=v.color_id where v.stock<=3 order by v.stock;

-- ========== الصلاحيات: RLS + GRANT ==========
do $$ declare t text; begin
  foreach t in array array['categories','products','product_colors','product_images','variants','size_guides',
    'shipping_rates','banners','offers','coupons','orders','order_items'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('create policy "admin all" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',t);
    execute format('grant select,insert,update,delete on public.%I to authenticated',t);
  end loop;
end $$;

create policy "pub read" on public.categories for select to anon,authenticated using(is_active);
create policy "pub read" on public.products for select to anon,authenticated using(is_active);
create policy "pub read" on public.product_colors for select to anon,authenticated using(true);
create policy "pub read" on public.product_images for select to anon,authenticated using(true);
create policy "pub read" on public.variants for select to anon,authenticated using(true);
create policy "pub read" on public.size_guides for select to anon,authenticated using(true);
create policy "pub read" on public.shipping_rates for select to anon,authenticated using(is_active);
create policy "pub read" on public.banners for select to anon,authenticated using(is_active);
create policy "pub read" on public.offers for select to anon,authenticated using(is_active);

grant usage on schema public to anon,authenticated;
grant select on public.categories,public.products,public.product_colors,public.product_images,public.variants,
  public.size_guides,public.shipping_rates,public.banners,public.offers to anon;
grant select on public.admin_sales_daily,public.admin_customers,public.admin_low_stock to authenticated;
revoke all on public.admin_sales_daily,public.admin_customers,public.admin_low_stock from anon;
grant execute on function public.quote_order,public.place_order,public.get_order,public.cancel_order to anon,authenticated;

-- ========== بيانات أولية ==========
insert into public.categories(name,slug,sort_order) values('رجالي','men',1),('حريمي','women',2),('أطفال','kids',3) on conflict do nothing;

insert into public.shipping_rates(governorate,method,fee,eta_days)
select t.g,m.method,t.base+m.extra,m.eta from (
  select g,case when g in('القاهرة','الجيزة') then 50
                when g in('الإسكندرية','القليوبية','الشرقية','الدقهلية','الغربية','المنوفية','البحيرة') then 65 else 80 end base
  from unnest(array['القاهرة','الجيزة','الإسكندرية','القليوبية','الشرقية','الدقهلية','الغربية','المنوفية','البحيرة',
    'كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','الفيوم','بني سويف','المنيا',
    'أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح']) g) t
cross join (values('standard',0,3),('express',30,1)) m(method,extra,eta)
on conflict do nothing;
