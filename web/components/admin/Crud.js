'use client';
import {useEffect,useState} from 'react';
import {sb} from '@/lib/store';
import {uploadImage} from '@/lib/admin';
import Help from '@/components/admin/Help';
export default function Crud({title,table,pk='id',fields,order='created_at',asc=false,readOnly=false,note}){
 const [rows,setRows]=useState([]),[ed,setEd]=useState(null),[opts,setOpts]=useState({}),[err,setErr]=useState('');
 const load=async()=>{const r=await sb.from(table).select('*').order(order,{ascending:asc});setRows(r.data||[]);if(r.error)setErr(r.error.message)};
 useEffect(()=>{load();fields.filter(f=>f.from).forEach(f=>{sb.from(f.from).select(`id,${f.label||'name'}`).then(r=>setOpts(o=>({...o,[f.k]:(r.data||[]).map(x=>[x.id,x[f.label||'name']])}))).catch(()=>{})})},[]);
 const optsOf=f=>f.options||opts[f.k]||[];
 const blank=()=>({_new:true,...Object.fromEntries(fields.map(f=>[f.k,f.type==='checkbox'?true:f.def??'']))});
 const edit=r=>setEd({[pk]:r[pk],...Object.fromEntries(fields.map(f=>[f.k,f.type==='json'?JSON.stringify(r[f.k]??[]):f.type==='datetime-local'?(r[f.k]||'').slice(0,16):r[f.k]??(f.type==='checkbox'?false:'')]))});
 const save=async e=>{e.preventDefault();setErr('');
  try{const rec={};for(const f of fields){let v=ed[f.k];
    if(f.type==='number')v=v===''?null:Number(v);else if(f.type==='json')v=JSON.parse(v||'[]');else if(f.type==='datetime-local')v=v?new Date(v).toISOString():null;else if(v==='')v=null;rec[f.k]=v}
   const {error}=await(ed._new?sb.from(table).insert(rec):sb.from(table).update(rec).eq(pk,ed[pk]));
   if(error)throw error;setEd(null);load()}catch(x){setErr(x.message)}};
 const del=async r=>{if(!confirm('هل تريد الحذف؟'))return;const {error}=await sb.from(table).delete().eq(pk,r[pk]);if(error)setErr(error.message);else load()};
 const show=(f,r)=>{const v=r[f.k];if(f.type==='checkbox')return v?'✓':'✗';if(f.type==='image')return v?<img src={v} alt=""/>:'';
  if(f.type==='select'){const o=optsOf(f).find(x=>String(x[0])===String(v));return o?o[1]:''}if(f.type==='json')return `${(v||[]).length} صف`;return String(v??'').slice(0,40)};
 const vis=fields.filter(f=>!f.hide);
 return <div><div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><h2>{title}</h2>{!readOnly&&<button className="btn sm" onClick={()=>setEd(blank())}>＋ إضافة</button>}</div>
  {note&&<p className="hint">{note}</p>}
  {err&&<p className="warn">{err}</p>}
  {ed&&<form className="box f" onSubmit={save} style={{marginBottom:16}}>
   {fields.map(f=><label key={f.k} style={{fontSize:13,fontWeight:700}}>{f.label}{f.help&&<Help text={f.help}/>}
    {f.type==='checkbox'?<input type="checkbox" checked={!!ed[f.k]} onChange={e=>setEd({...ed,[f.k]:e.target.checked})}/>
    :f.type==='select'?<select value={ed[f.k]??''} onChange={e=>setEd({...ed,[f.k]:e.target.value})}><option value="">—</option>{optsOf(f).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>
    :f.type==='textarea'||f.type==='json'?<textarea rows={f.type==='json'?5:3} value={ed[f.k]??''} onChange={e=>setEd({...ed,[f.k]:e.target.value})} dir={f.type==='json'?'ltr':undefined}/>
    :<input type={f.type==='image'?'text':f.type||'text'} step={f.type==='number'?'any':undefined} required={f.req} readOnly={f.k===pk&&!ed._new} value={ed[f.k]??''} onChange={e=>setEd({...ed,[f.k]:e.target.value})} dir={f.type==='image'?'ltr':undefined}/>}
    {f.type==='image'&&<input type="file" accept="image/*" onChange={async e=>{try{const u=await uploadImage(e.target.files[0]);setEd(x=>({...x,[f.k]:u}))}catch(x){setErr(x.message)}}}/>}
   </label>)}
   <div style={{display:'flex',gap:8}}><button className="btn">حفظ</button><button type="button" className="btn out" onClick={()=>setEd(null)}>إلغاء</button></div></form>}
  <div className="box tw"><table><thead><tr>{vis.map(f=><th key={f.k}>{f.label}</th>)}{!readOnly&&<th></th>}</tr></thead>
   <tbody>{rows.map(r=><tr key={r[pk]}>{vis.map(f=><td key={f.k}>{show(f,r)}</td>)}{!readOnly&&<td><button className="btn out sm" onClick={()=>edit(r)}>تعديل</button> <button className="btn danger sm" onClick={()=>del(r)}>حذف</button></td>}</tr>)}
   {!rows.length&&<tr><td colSpan={9} className="muted">لا توجد بيانات.</td></tr>}</tbody></table></div></div>}
