'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {sb} from '@/lib/store';
const NAV=[['/admin/','الملخص والتقارير'],['/admin/orders/','الطلبات'],['/admin/products/','المنتجات والمخزون'],['/admin/categories/','الأقسام'],['/admin/customers/','العملاء'],['/admin/offers/','العروض'],['/admin/coupons/','الكوبونات'],['/admin/banners/','البنرات وتصميم الموقع'],['/admin/info/','معلومات المتجر'],['/admin/staff/','الموظفون'],['/admin/sizes/','جداول المقاسات']];
export default function Shell({children}){
 const path=(usePathname()||'').replace(/\/$/,''),[s,setS]=useState(undefined),[em,setEm]=useState(''),[pw,setPw]=useState(''),[err,setErr]=useState('');
 useEffect(()=>{sb.auth.getSession().then(({data})=>setS(data.session));const {data:l}=sb.auth.onAuthStateChange((_e,x)=>setS(x));return()=>l.subscription.unsubscribe()},[]);
 const login=async e=>{e.preventDefault();setErr('');const {error}=await sb.auth.signInWithPassword({email:em.trim(),password:pw});if(error)setErr('بيانات الدخول غير صحيحة')};
 if(s===undefined)return <div className="wrap muted">...</div>;
 if(!s)return <div className="wrap" style={{maxWidth:400}}><form className="box f" onSubmit={login}><h2>دخول الإدارة</h2>
  <input type="email" required autoComplete="username" placeholder="البريد الإلكتروني" value={em} onChange={e=>setEm(e.target.value)}/>
  <input type="password" required autoComplete="current-password" placeholder="كلمة المرور" value={pw} onChange={e=>setPw(e.target.value)}/>
  <button className="btn">دخول</button>{err&&<p className="warn">{err}</p>}</form></div>;
 if(s.user.app_metadata?.role!=='admin')return <div className="wrap"><p className="warn">هذا الحساب ليس أدمن.</p><button className="btn" onClick={()=>sb.auth.signOut()}>خروج</button></div>;
 return <div className="adm"><aside className="side"><b style={{marginBottom:8}}>لوحة الإدارة</b>{NAV.map(([h,t])=><Link key={h} href={h} className={path===h.replace(/\/$/,'')?'on':''}>{t}</Link>)}
  <a href="/" target="_blank">عرض المتجر ↗</a><button className="btn out sm" onClick={()=>sb.auth.signOut()}>تسجيل الخروج</button></aside><div className="adm-main">{children}</div></div>}
