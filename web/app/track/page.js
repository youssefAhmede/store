'use client';
import {useState} from 'react';
import {sb,money} from '@/lib/store';
const ST={new:'جديد',confirmed:'تم التأكيد',shipped:'تم الشحن',delivered:'تم التسليم',cancelled:'ملغي'};
export default function Track(){
 const [code,setCode]=useState(''),[phone,setPhone]=useState(''),[o,setO]=useState(undefined),[msg,setMsg]=useState('');
 const find=async e=>{e?.preventDefault();const {data}=await sb.rpc('get_order',{p_track:code.trim(),p_phone:phone});setO(data||null)};
 const cancel=async()=>{if(!confirm('هل تريد إلغاء الطلب؟'))return;const {data}=await sb.rpc('cancel_order',{p_track:code.trim(),p_phone:phone});setMsg(data?'تم إلغاء الطلب':'لا يمكن الإلغاء بعد تأكيد الطلب');find()};
 return <div className="wrap" style={{maxWidth:560}}><h2>تتبع طلبك</h2>
  <form className="box f" onSubmit={find}><input required placeholder="رقم التتبع" value={code} onChange={e=>setCode(e.target.value)}/><input required placeholder="رقم الهاتف" value={phone} onChange={e=>setPhone(e.target.value)}/><button className="btn">بحث</button></form>
  {o===null&&<p className="warn">لم نجد طلبًا بهذه البيانات.</p>}
  {o&&<div className="box" style={{marginTop:16}}><h3>طلب #{o.order_no} — {ST[o.status]}</h3>
   {o.items.map((x,i)=><div className="row" key={i}><img src={x.image||'/placeholder.svg'} alt=""/><div>{x.name}<br/>{x.color} / {x.size} × {x.qty}</div></div>)}
   <div className="tot big"><span>الإجمالي</span><span>{money(o.total)}</span></div>
   {o.status==='new'&&<button className="btn out" onClick={cancel}>إلغاء الطلب</button>}{msg&&<p className="ok">{msg}</p>}</div>}</div>}
