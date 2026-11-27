-- الدوال (نفّذه بعد 01)
create function public.is_admin() returns boolean language sql stable as $$
  select coalesce(auth.jwt()->'app_metadata'->>'role','')='admin' $$;

create function public.quote_order(p_items jsonb,p_governorate text,p_method text,p_coupon text default null)
returns jsonb language plpgsql stable security definer set search_path=public as $$
declare lines jsonb; sub numeric; v_offer numeric:=0; v_cpn numeric:=0; v_fee numeric; c coupons%rowtype; v_disc numeric;
begin
  with req as (
    select (e->>'variant_id')::uuid vid, sum(least(greatest((e->>'qty')::int,1),20))::int qty
    from jsonb_array_elements(p_items) e group by 1
  ), l as (
    select v.id vid,p.id pid,p.category_id cid,p.name,pc.name color,v.size,r.qty,v.stock,
      coalesce(v.price_override,p.sale_price,p.base_price) price,
      (select url from product_images i where i.product_id=p.id and (i.color_id=v.color_id or i.color_id is null)
        order by (i.color_id is null),i.sort_order limit 1) image
    from req r join variants v on v.id=r.vid
    join products p on p.id=v.product_id and p.is_active
    join product_colors pc on pc.id=v.color_id
  ) select jsonb_agg(to_jsonb(l)),coalesce(sum(price*qty),0) into lines,sub from l;
  if lines is null then raise exception 'السلة فارغة أو المنتجات غير متاحة'; end if;

  select coalesce(max(case o.discount_type when 'percent' then s.amt*o.discount_value/100 else o.discount_value end),0)
  into v_offer from offers o
  cross join lateral (select coalesce(sum((x->>'price')::numeric*(x->>'qty')::int),0) amt,
      coalesce(sum((x->>'qty')::int),0) q from jsonb_array_elements(lines) x
      where (o.product_id is null or (x->>'pid')::uuid=o.product_id)
        and (o.category_id is null or (x->>'cid')::uuid=o.category_id)) s
  where o.is_active and (o.starts_at is null or o.starts_at<=now()) and (o.ends_at is null or o.ends_at>=now()) and s.q>=o.min_qty;
  v_offer:=least(v_offer,sub);

  if coalesce(trim(p_coupon),'')<>'' then
    select * into c from coupons where code=upper(trim(p_coupon)) and is_active
      and (expires_at is null or expires_at>now()) and (max_uses is null or used_count<max_uses)
      and sub-v_offer>=min_order;
    if not found then raise exception 'الكوبون غير صالح'; end if;
    v_cpn:=case c.type when 'percent' then (sub-v_offer)*c.value/100 else c.value end;
  end if;
  v_disc:=least(sub,v_offer+v_cpn);

  select fee into v_fee from shipping_rates where governorate=p_governorate and method=p_method and is_active;
  if not found then raise exception 'الشحن غير متاح لهذه المحافظة/الطريقة'; end if;

  return jsonb_build_object('lines',lines,'subtotal',sub,'discount',round(v_disc,2),'shipping',v_fee,'total',round(sub-v_disc+v_fee,2));
end $$;

create function public.place_order(p_customer jsonb,p_items jsonb,p_method text,p_coupon text default null)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_name text:=trim(coalesce(p_customer->>'name',''));
  v_phone text:=regexp_replace(coalesce(p_customer->>'phone',''),'[\s-]','','g');
  v_gov text:=trim(coalesce(p_customer->>'governorate',''));
  v_addr text:=trim(coalesce(p_customer->>'address',''));
  q jsonb; l jsonb; v_id uuid; v_no bigint; v_track text;
begin
  if length(v_name)<3 or length(v_addr)<8 then raise exception 'بيانات العميل غير مكتملة'; end if;
  if v_phone !~ '^01[0-9]{9}$' then raise exception 'رقم الهاتف غير صحيح'; end if;
  if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items) not between 1 and 30 then raise exception 'السلة غير صالحة'; end if;
  q:=quote_order(p_items,v_gov,p_method,p_coupon);
  if jsonb_array_length(q->'lines')<>(select count(distinct e->>'variant_id') from jsonb_array_elements(p_items) e)
    then raise exception 'منتج غير متاح'; end if;
  for l in select x from jsonb_array_elements(q->'lines') x order by x->>'vid' loop
    perform 1 from variants where id=(l->>'vid')::uuid and stock>=(l->>'qty')::int for update;
    if not found then raise exception 'نفدت الكمية: % - % - %',l->>'name',l->>'color',l->>'size'; end if;
  end loop;
  v_track:=substr(replace(gen_random_uuid()::text,'-',''),1,10);
  insert into orders(customer_name,phone,governorate,address,notes,shipping_method,shipping_fee,subtotal,discount,coupon_code,total,tracking_code)
  values(v_name,v_phone,v_gov,v_addr,left(p_customer->>'notes',500),p_method,(q->>'shipping')::numeric,(q->>'subtotal')::numeric,
    (q->>'discount')::numeric,nullif(upper(trim(coalesce(p_coupon,''))),''),(q->>'total')::numeric,v_track)
  returning id,order_no into v_id,v_no;
  insert into order_items(order_id,variant_id,product_name,color,size,unit_price,unit_cost,qty,image_url)
  select v_id,(x->>'vid')::uuid,x->>'name',x->>'color',x->>'size',(x->>'price')::numeric,
    (select cost_price from products where id=(x->>'pid')::uuid),(x->>'qty')::int,x->>'image'
  from jsonb_array_elements(q->'lines') x;
  update variants v set stock=v.stock-i.qty from order_items i where i.order_id=v_id and i.variant_id=v.id;
  if coalesce(trim(p_coupon),'')<>'' then update coupons set used_count=used_count+1 where code=upper(trim(p_coupon)); end if;
  return jsonb_build_object('order_no',v_no,'tracking_code',v_track,'total',(q->>'total')::numeric);
end $$;

create function public.get_order(p_track text,p_phone text) returns jsonb
language sql stable security definer set search_path=public as $$
  select jsonb_build_object('order_no',o.order_no,'status',o.status,'total',o.total,'shipping_fee',o.shipping_fee,
    'discount',o.discount,'created_at',o.created_at,
    'items',(select coalesce(jsonb_agg(jsonb_build_object('name',product_name,'color',color,'size',size,'qty',qty,'price',unit_price,'image',image_url)),'[]'::jsonb)
             from order_items where order_id=o.id))
  from orders o where o.tracking_code=p_track and o.phone=regexp_replace(p_phone,'[\s-]','','g') $$;

create function public.cancel_order(p_track text,p_phone text) returns boolean
language plpgsql security definer set search_path=public as $$
begin
  update orders set status='cancelled',cancelled_at=now()
  where tracking_code=p_track and phone=regexp_replace(p_phone,'[\s-]','','g') and status='new';
  return found;
end $$;

create function public.restore_stock() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.status='cancelled' and old.status<>'cancelled' then
    update variants v set stock=v.stock+i.qty from order_items i where i.order_id=new.id and i.variant_id=v.id;
  end if; return new;
end $$;
