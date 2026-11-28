'use client';
import {useStore,waLink} from '@/lib/store';
export default function About(){
 const {settings:s}=useStore();
 return <div className="wrap" style={{maxWidth:760}}><h1>من نحن</h1>
  <div className="box" style={{whiteSpace:'pre-wrap',lineHeight:2}}>{s.about_text||'مرحبًا بكم في '+s.store_name}</div>
  {s.return_policy&&<><h2>سياسة الترجيع والاستبدال</h2><div className="box" style={{whiteSpace:'pre-wrap',lineHeight:2}}>{s.return_policy}</div></>}
  <h2>تواصل معنا</h2><div className="acts">
   {s.whatsapp_number&&<a className="btn wa-b" href={waLink(s.whatsapp_number)} target="_blank" rel="noopener">واتساب</a>}
   {s.messenger_enabled!==false&&s.messenger_username&&<a className="btn ms-b" href={`https://m.me/${s.messenger_username}`} target="_blank" rel="noopener">ماسنجر</a>}</div></div>}
