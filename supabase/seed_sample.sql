-- منتج تجريبي لتجربة المتجر (يمكن حذفه لاحقًا من لوحة الأدمن)
do $$ declare p uuid; c1 uuid; c2 uuid; begin
  insert into products(name,slug,description,category_id,base_price,sale_price,cost_price)
  values('تيشيرت قطن','cotton-tee','تيشيرت قطن 100% مريح للاستخدام اليومي',(select id from categories where slug='men'),350,299,150) returning id into p;
  insert into product_colors(product_id,name,hex) values(p,'أسود','#111111') returning id into c1;
  insert into product_colors(product_id,name,hex) values(p,'أبيض','#f5f5f5') returning id into c2;
  insert into variants(product_id,color_id,size,stock) select p,c,s,10 from unnest(array[c1,c2]) c cross join unnest(array['S','M','L','XL']) s;
  insert into product_images(product_id,color_id,url,sort_order) values
    (p,c1,'https://picsum.photos/seed/tee1/800/1000',0),(p,c2,'https://picsum.photos/seed/tee2/800/1000',0);
end $$;
