'use client';
import {useEffect,useState} from 'react';
import {sb} from '@/lib/store';
const F=[['store_name','اسم المتجر','text'],['about_text','نبذة عن المتجر (صفحة «من نحن»)','area'],['return_policy','سياسة الترجيع والاستبدال','area'],['whatsapp_number','رقم واتساب للتواصل والطلب (مثال 01123456789)','text'],['messenger_username','حساب ماسنجر (الاسم الذي بعد m.me/ في رابط صفحتك)','text'],['messenger_enabled','إظهار زر ماسنجر في الموقع','chk']];
export default function Info(){
 const [s,setS]=useState(null),[msg,setMsg]=useState('');
 useEffect(()=>{sb.from('store_settings').select('*').eq('id',1).maybeSingle().then(({data})=>setS(data||{}))},[]);
 if(!s)return <p className="muted">...</p>;
 const save=async e=>{e.preventDefault();const rec=Object.fromEntries(F.map(([k,,t])=>[k,t==='chk'?s[k]!==false:(s[k]||'')]));
  const {error}=await sb.from('store_settings').update(rec).eq('id',1);setMsg(error?error.message+' — نفّذ ملف 05a_settings.sql أولًا':'تم الحفظ ✓')};
 return <form className="box f" onSubmit={save} style={{maxWidth:680}}><h2>معلومات المتجر</h2>
  {F.map(([k,l,t])=>t==='chk'?<label key={k} style={{flexDirection:'row',alignItems:'center'}}><input type="checkbox" checked={s[k]!==false} onChange={e=>setS({...s,[k]:e.target.checked})}/> {l}</label>
   :<label key={k}>{l}{t==='area'?<textarea rows={5} value={s[k]||''} onChange={e=>setS({...s,[k]:e.target.value})}/>:<input value={s[k]||''} onChange={e=>setS({...s,[k]:e.target.value})}/>}</label>)}
  <button className="btn">حفظ</button>{msg&&<p className="ok">{msg}</p>}</form>}
