'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useStore,waLink} from '@/lib/store';
export default function Chrome({children}){
 const {count,settings:s}=useStore(),path=usePathname();
 if(path&&path.startsWith('/admin'))return children;
 const wa=s.whatsapp_number&&waLink(s.whatsapp_number),ms=s.messenger_enabled!==false&&s.messenger_username&&`https://m.me/${s.messenger_username}`;
 return <>
  <header className="hdr"><Link href="/" className="brand">{s.store_name}</Link>
   <nav><Link href="/shop/">المنتجات</Link><Link href="/about/">من نحن</Link><Link href="/track/">تتبع طلبك</Link><Link href="/cart/" className="cartb">السلة <b>{count}</b></Link></nav></header>
  <main>{children}</main>
  <footer>© {new Date().getFullYear()} {s.store_name}</footer>
  <div className="float">{ms&&<a href={ms} target="_blank" rel="noopener" className="ms">ماسنجر</a>}{wa&&<a href={wa} target="_blank" rel="noopener" className="wa">واتساب</a>}</div></>}
