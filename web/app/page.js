'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {sb,useStore} from '@/lib/store';
import Card from '@/components/Card';
export default function Home(){
 const {settings:st}=useStore(),router=useRouter(),t=Number(st.home_template)||1;
 const [b,setB]=useState([]),[c,setC]=useState([]),[o,setO]=useState([]),[p,setP]=useState(null),[i,setI]=useState(0),[sq,setSq]=useState('');
 useEffect(()=>{
  sb.from('banners').select('*').order('sort_order').then(r=>setB(r.data||[]));
  sb.from('categories').select('*').order('sort_order').then(r=>setC(r.data||[]));
  sb.from('offers').select('name').then(r=>setO(r.data||[]));
  sb.from('products').select('*,product_images(url,sort_order)').order('created_at',{ascending:false}).limit(8).then(r=>setP(r.data||[]));
 },[]);
 useEffect(()=>{if(b.length>1&&t!==3){const x=setInterval(()=>setI(k=>(k+1)%b.length),4500);return()=>clearInterval(x)}},[b,t]);
 const bs=b.length?b:[{image_url:'',title:'اكتشف أحدث الأزياء',subtitle:'',link:'/shop/'}],B=bs[i%bs.length];
 const cta=<Link href={B.link||'/shop/'} className="btn">تسوّق الآن</Link>;
 let hero;
 if(t===2)hero=<section className="wrap hero2"><div><h1>{B.title}</h1><p>{B.subtitle}</p>{cta}</div>{B.image_url&&<img src={B.image_url} alt=""/>}</section>;
 else if(t===3)hero=<section className="wrap bgrid">{bs.slice(0,3).map((x,k)=><Link key={k} href={x.link||'/shop/'} className="bcard">{x.image_url&&<img src={x.image_url} alt=""/>}<span>{x.title}</span></Link>)}</section>;
 else if(t===4)hero=<section className="hero4" style={B.image_url?{backgroundImage:`url(${B.image_url})`}:{}}><div><h1>{B.title}</h1><p>{B.subtitle}</p>{cta}</div></section>;
 else if(t===5)hero=<section className="hero"><h1>{B.title||'اكتشف أحدث الأزياء'}</h1><p>{B.subtitle}</p>{cta}</section>;
 else hero=B.image_url?<Link href={B.link||'/shop/'} className="banner"><img src={B.image_url} alt={B.title||''}/><div><h1>{B.title}</h1><p>{B.subtitle}</p></div></Link>:<section className="hero"><h1>{B.title}</h1>{cta}</section>;
 return <>
  {hero}
  <form className="wrap sh" onSubmit={e=>{e.preventDefault();router.push('/shop/?s='+encodeURIComponent(sq.trim()))}}><input placeholder="ابحث عن منتج..." value={sq} onChange={e=>setSq(e.target.value)}/><button className="btn">بحث</button></form>
  {o.length>0&&<div className="offers">{o.map((x,k)=><span key={k}>🎁 {x.name}</span>)}</div>}
  <section className="wrap"><h2>الأقسام</h2><div className="cats">{c.map(x=><Link key={x.id} href={`/shop/?c=${x.slug}`} className="cat">{x.name}</Link>)}</div></section>
  <section className="wrap"><h2>أحدث المنتجات</h2>{p===null?<p className="muted">جارٍ التحميل...</p>:p.length?<div className="grid">{p.map(x=><Card key={x.id} p={x}/>)}</div>:<p className="muted">لا توجد منتجات بعد.</p>}</section></>}
