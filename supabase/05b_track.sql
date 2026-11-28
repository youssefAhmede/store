-- تتبع بالهاتف (01xxxxxxxxx) أو برقم الطلب، بدون كشف بيانات شخصية
create function public.track_orders(p_q text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare q text := regexp_replace(coalesce(p_q,''),'[\s#-]','','g');
begin
  return coalesce((select jsonb_agg(x) from (
    select jsonb_build_object('order_no',o.order_no,'status',o.status,'total',o.total,'created_at',o.created_at,
      'items',(select coalesce(jsonb_agg(jsonb_build_object('name',product_name,'color',color,'size',size,'qty',qty,'image',image_url)),'[]'::jsonb)
               from order_items where order_id=o.id)) x
    from orders o
    where (q ~ '^01[0-9]{9}$' and o.phone=q) or (q ~ '^[0-9]{1,9}$' and o.order_no=q::bigint)
    order by o.created_at desc limit 10) t),'[]'::jsonb);
end $$;

create function public.cancel_order_by_no(p_no bigint,p_phone text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update orders set status='cancelled',cancelled_at=now()
  where order_no=p_no and phone=regexp_replace(p_phone,'[\s-]','','g') and status='new';
  return found;
end $$;
