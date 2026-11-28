'use client';
import {useEffect,useState} from 'react';
import {sb} from '@/lib/store';
import {applyTheme} from '@/lib/theme';
const T=[[1,'سلايدر كامل العرض','بنر كبير يتبدل تلقائيًا'],[2,'نص بجانب صورة','عنوان وزر بجانب صورة البنر'],[3,'ثلاثة بنرات','شبكة من 3 بنرات متجاورة'],[4,'غلاف بنص فوق الصورة','صورة خلفية كاملة والنص فوقها'],[5,'بسيط بدون صور','عنوان نصي فقط، سريع وخفيف']];
const C=[['color_primary','اللون الرئيسي (≈70%)','خلفية الموقع'],['color_secondary','اللون الفرعي (≈29%)','الأزرار والعناوين'],['color_accent','اللون الثالث (≈1%)','الشارات والتفاصيل الصغيرة']];
export default function Design(){
 const [s,setS]=useState(null),[msg,setMsg]=useState('');
 useEffect(()=>{sb.from('store_settings').select('*').eq('id',1).maybeSingle().then(({data})=>setS({home_template:1,color_primary:'#f7f8f4',color_secondary:'#176b50',color_accent:'#d9a441',...(data||{})}))},[]);
 if(!s)return null;
 const ch=p=>{const n={...s,...p};setS(n);applyTheme(n)};
 const save=async()=>{const {error}=await sb.from('store_settings').update({home_template:Number(s.home_template),color_primary:s.color_primary,color_secondary:s.color_secondary,color_accent:s.color_accent}).eq('id',1);
  setMsg(error?error.message+' — نفّذ ملف 05a_settings.sql أولًا':'تم الحفظ ✓')};
 return <div className="box f" style={{marginBottom:18}}><h2>تصميم الصفحة الرئيسية</h2>
  <div className="tpls">{T.map(([n,t,d])=><div key={n} className={'tpl'+(Number(s.home_template)===n?' on':'')} onClick={()=>ch({home_template:n})}><b>{n}. {t}</b>{d}</div>)}</div>
  <h3>ألوان الموقع</h3>
  <div className="colors3">{C.map(([k,l,d])=><label key={k}>{l}<small className="muted">{d}</small><input type="color" value={s[k]} onChange={e=>ch({[k]:e.target.value})}/></label>)}</div>
  <div style={{display:'flex',gap:10,alignItems:'center'}}><button className="btn" onClick={save}>حفظ التصميم</button>{msg&&<span className="ok">{msg}</span>}</div></div>}
