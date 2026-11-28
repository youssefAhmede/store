'use client';
import {useState} from 'react';
import {sb,money} from '@/lib/store';
const ST={new:'جديد',confirmed:'تم التأكيد',shipped:'تم الشحن',delivered:'تم التسليم',cancelled:'ملغي'};
export default function Track(){
 const [q,setQ]=useState(''),[rows,setRows]=useState(undefined),[msg,setMsg]=useState('');
 const find=async e=>{e&&e.preventDefault();const {data}=await sb.rpc('track_orders',{p_q:q});setRows(data||[])};
 const cancel=async o=>{const d=q.replace(/\D/g,'');const phone=/^01\d{9}$/.test(d)?d:prompt('للتأكيد اكتب رقم هاتفك المسجل في الطلب');
  if(!phone||!confirm('هل تريد إلغاء الطلب؟'))return;
  const {data}=await sb.rpc('cancel_order_by_no',{p_no:o.order_no,p_phone:phone});setMsg(data?'تم إلغاء الطلب':'تعذر الإلغاء: الهاتف غير مطابق أو تم تأكيد الطلب');find()};
 return <div className="wrap" style={{maxWidth:560}}><h2>تتبع طلبك</h2>
  <form className="box f" onSubmit={find}><input required placeholder="رقم الطلب أو رقم الهاتف" value={q} onChange={e=>setQ(e.target.value)}/><button className="btn">بحث</button></form>
  {msg&&<p className="ok">{msg}</p>}
  {rows&&!rows.length&&<p className="warn">لم نجد طلبات بهذه البيانات.</p>}
  {(rows||[]).map(o=><div className="box" style={{marginTop:14}} key={o.order_no}><h3>طلب #{o.order_no} — {ST[o.status]}</h3>
   {o.items.map((x,i)=><div className="row" key={i}><img src={x.image||'/placeholder.svg'} alt=""/><div>{x.name}<br/>{x.color==='افتراضي'?'':x.color+' / '}{x.size} × {x.qty}</div></div>)}
   <div className="tot big"><span>الإجمالي</span><span>{money(o.total)}</span></div>
   {o.status==='new'&&<button className="btn out" onClick={()=>cancel(o)}>إلغاء الطلب</button>}</div>)}</div>}
