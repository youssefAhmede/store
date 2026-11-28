'use client';
import {useEffect,useState} from 'react';
import {sb,useQ} from '@/lib/store';
import Card from '@/components/Card';
export default function Shop(){
 const q=useQ(),[all,setAll]=useState(null),[cats,setCats]=useState([]),[f,setF]=useState({c:'',s:'',sort:'new'});
 useEffect(()=>{
  sb.from('categories').select('*').order('sort_order').then(r=>setCats(r.data||[]));
  sb.from('products').select('*,product_images(url,sort_order),categories(slug)').order('created_at',{ascending:false}).then(r=>setAll(r.data||[]));
 },[]);
 useEffect(()=>{if(q)setF(x=>({...x,c:q.get('c')||'',s:q.get('s')||''}))},[q]);
 const pr=p=>p.sale_price??p.base_price;
 let list=(all||[]).filter(p=>(!f.c||p.categories?.slug===f.c)&&p.name.toLowerCase().includes(f.s.trim().toLowerCase()));
 if(f.sort==='lo')list=[...list].sort((a,b)=>pr(a)-pr(b));
 if(f.sort==='hi')list=[...list].sort((a,b)=>pr(b)-pr(a));
 if(f.sort==='sale')list=list.filter(p=>p.sale_price&&p.sale_price<p.base_price);
 return <div className="wrap"><h2>المنتجات</h2>
  <div className="bar"><input placeholder="ابحث عن منتج..." value={f.s} onChange={e=>setF({...f,s:e.target.value})}/>
   <select value={f.c} onChange={e=>setF({...f,c:e.target.value})}><option value="">كل الأقسام</option>{cats.map(c=><option key={c.id} value={c.slug}>{c.name}</option>)}</select>
   <select value={f.sort} onChange={e=>setF({...f,sort:e.target.value})}><option value="new">الأحدث</option><option value="lo">الأرخص</option><option value="hi">الأغلى</option><option value="sale">التخفيضات فقط</option></select></div>
  {all===null?<p className="muted">جارٍ التحميل...</p>:list.length?<div className="grid">{list.map(p=><Card key={p.id} p={p}/>)}</div>:<p className="muted">لا توجد منتجات مطابقة.</p>}</div>}
