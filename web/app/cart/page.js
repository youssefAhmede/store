'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {sb,useStore,money,waLink} from '@/lib/store';
export default function Cart(){
 const {cart,setQty,remove,clear,settings:s}=useStore(),[rates,setRates]=useState([]),[f,setF]=useState({name:'',phone:'',governorate:'',address:'',notes:''}),
  [method,setMethod]=useState('standard'),[coupon,setCoupon]=useState(''),[applied,setApplied]=useState(''),[quote,setQuote]=useState(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[done,setDone]=useState(null);
 useEffect(()=>{sb.from('shipping_rates').select('*').then(r=>setRates(r.data||[]))},[]);
 useEffect(()=>{try{const c=JSON.parse(localStorage.getItem('cust')||'null');if(c)setF(x=>({...x,...c}))}catch{}},[]);
 useEffect(()=>{try{const {name,phone,governorate,address}=f;if(name||phone||address)localStorage.setItem('cust',JSON.stringify({name,phone,governorate,address}))}catch{}},[f.name,f.phone,f.governorate,f.address]);
 const govs=[...new Set(rates.map(r=>r.governorate))],items=cart.map(x=>({variant_id:x.vid,qty:x.qty})),set=k=>e=>setF({...f,[k]:e.target.value});
 useEffect(()=>{setErr('');if(!cart.length||!f.governorate){setQuote(null);return}
  sb.rpc('quote_order',{p_items:items,p_governorate:f.governorate,p_method:method,p_coupon:applied||null}).then(({data,error})=>{if(error){setErr(error.message);setQuote(null)}else setQuote(data)}).catch(()=>{setErr('تعذر الاتصال، أعد المحاولة');setQuote(null)})},[cart,f.governorate,method,applied]);
 const place=async e=>{e.preventDefault();setBusy(true);setErr('');
  const {data,error}=await sb.rpc('place_order',{p_customer:f,p_items:items,p_method:method,p_coupon:applied||null});
  setBusy(false);if(error)return setErr(error.message);clear();setDone(data)};
 if(done)return <div className="wrap"><div className="box"><h2>تم استلام طلبك ✓</h2><p>رقم الطلب: <b>#{done.order_no}</b></p>
  <p>رقم التتبع: <b>{done.tracking_code}</b> — احتفظ به مع رقم هاتفك لمتابعة الطلب أو إلغائه.</p><p>المطلوب عند الاستلام: <b>{money(done.total)}</b></p><Link className="btn" href="/track/">تتبع الطلب</Link></div></div>;
 if(!cart.length)return <div className="wrap"><h2>السلة فارغة</h2><Link className="btn" href="/shop/">تصفح المنتجات</Link></div>;
 const rate=rates.find(r=>r.governorate===f.governorate&&r.method===method);
 const wa=()=>open(waLink(s.whatsapp_number,'مرحباً، أريد طلب:\n'+cart.map(x=>`• ${x.name} (${x.color}/${x.size}) × ${x.qty}`).join('\n')),'_blank');
 return <div className="wrap"><h2>السلة وإتمام الطلب</h2><div className="cl">
  <div className="box">{cart.map(x=><div className="row" key={x.vid}><img src={x.image||'/placeholder.svg'} alt=""/><div><b>{x.name}</b><br/>{x.color} / {x.size}<br/>{money(x.price)}</div>
   <div className="qty"><button onClick={()=>setQty(x.vid,x.qty-1)}>−</button> {x.qty} <button onClick={()=>setQty(x.vid,x.qty+1)}>+</button></div><button className="qty" onClick={()=>remove(x.vid)}>✕</button></div>)}</div>
  <form className="box f" onSubmit={place}><b>بيانات التوصيل</b>
   <input required minLength={3} placeholder="الاسم بالكامل" value={f.name} onChange={set('name')}/>
   <input required inputMode="tel" pattern="01[0-9]{9}" title="رقم موبايل مصري مثل 01012345678" placeholder="رقم الهاتف (01xxxxxxxxx)" value={f.phone} onChange={set('phone')}/>
   <select required value={f.governorate} onChange={set('governorate')}><option value="">اختر المحافظة</option>{govs.map(g=><option key={g}>{g}</option>)}</select>
   <textarea required minLength={8} rows={2} placeholder="العنوان بالتفصيل (الشارع، المبنى، الدور)" value={f.address} onChange={set('address')}/>
   <textarea rows={1} placeholder="ملاحظات (اختياري)" value={f.notes} onChange={set('notes')}/>
   <select value={method} onChange={e=>setMethod(e.target.value)}><option value="standard">شحن عادي (2-3 أيام)</option><option value="express">شحن سريع (خلال يوم)</option></select>
   {rate&&<small className="muted">تكلفة الشحن: {money(rate.fee)}</small>}
   <div style={{display:'flex',gap:8}}><input placeholder="كود الخصم" value={coupon} onChange={e=>setCoupon(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();setApplied(coupon.trim())}}}/><button type="button" className="btn out" onClick={()=>setApplied(coupon.trim())}>تطبيق</button>{applied&&<button type="button" className="btn out" onClick={()=>{setApplied('');setCoupon('')}}>إزالة</button>}</div>
   {applied&&!f.governorate&&<small className="muted">اختر المحافظة ليُحسب الإجمالي بعد الكوبون</small>}
   {applied&&quote&&quote.discount>0&&<p className="ok">✓ تم تطبيق الكوبون {applied.toUpperCase()}. المبلغ المطلوب أصبح {money(quote.total)} (وفّرت {money(quote.discount)})</p>}
   {quote&&<div><div className="tot"><span>المنتجات</span><span>{money(quote.subtotal)}</span></div>{quote.discount>0&&<div className="tot ok"><span>الخصم</span><span>- {money(quote.discount)}</span></div>}
    <div className="tot"><span>الشحن</span><span>{money(quote.shipping)}</span></div><div className="tot big"><span>الإجمالي</span><span>{money(quote.total)}</span></div></div>}
   {err&&<p className="warn">{err}</p>}
   <small className="muted">طريقة الدفع: الدفع عند الاستلام</small>
   <button className="btn" disabled={!quote||busy}>{busy?'جارٍ الإرسال...':'تأكيد الطلب'}</button>
   {s.whatsapp_number&&<button type="button" className="btn out" onClick={wa}>أو اطلب عبر واتساب</button>}
   {s.messenger_enabled!==false&&s.messenger_username&&<a className="btn out" style={{textAlign:'center'}} href={`https://m.me/${s.messenger_username}`} target="_blank" rel="noopener">أو راسلنا على ماسنجر</a>}
  </form></div></div>}
