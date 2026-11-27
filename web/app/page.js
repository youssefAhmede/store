'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {sb} from '@/lib/store';
import Card from '@/components/Card';
export default function Home(){
 const [b,setB]=useState([]),[c,setC]=useState([]),[o,setO]=useState([]),[p,setP]=useState(null),[i,setI]=useState(0);
 useEffect(()=>{
  sb.from('banners').select('*').order('sort_order').then(r=>setB(r.data||[]));
  sb.from('categories').select('*').order('sort_order').then(r=>setC(r.data||[]));
  sb.from('offers').select('name').then(r=>setO(r.data||[]));
  sb.from('products').select('*,product_images(url,sort_order)').order('created_at',{ascending:false}).limit(8).then(r=>setP(r.data||[]));
 },[]);
 useEffect(()=>{if(b.length>1){const t=setInterval(()=>setI(x=>(x+1)%b.length),4500);return()=>clearInterval(t)}},[b]);
 const bn=b[i];
 return <>
  {bn?<Link href={bn.link||'/shop/'} className="banner"><img src={bn.image_url} alt={bn.title||''}/><div><h1>{bn.title}</h1><p>{bn.subtitle}</p></div></Link>
   :<section className="hero"><h1>اكتشف أحدث الأزياء</h1><Link href="/shop/" className="btn">تسوّق الآن</Link></section>}
  {o.length>0&&<div className="offers">{o.map((x,k)=><span key={k}>🎁 {x.name}</span>)}</div>}
  <section className="wrap"><h2>الأقسام</h2><div className="cats">{c.map(x=><Link key={x.id} href={`/shop/?c=${x.slug}`} className="cat">{x.name}</Link>)}</div></section>
  <section className="wrap"><h2>أحدث المنتجات</h2>{p===null?<p className="muted">جارٍ التحميل...</p>:p.length?<div className="grid">{p.map(x=><Card key={x.id} p={x}/>)}</div>:<p className="muted">لا توجد منتجات بعد.</p>}</section></>}
