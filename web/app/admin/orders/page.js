'use client';
import {Fragment,useEffect,useState} from 'react';
import {sb,money} from '@/lib/store';
const ST={new:'جديد',confirmed:'تم التأكيد',shipped:'تم الشحن',delivered:'تم التسليم',cancelled:'ملغي'};
export default function Orders(){
 const [rows,setRows]=useState([]),[f,setF]=useState(''),[open,setOpen]=useState(null),[err,setErr]=useState('');
 const load=async()=>{const r=await sb.from('orders').select('*,order_items(*)').order('created_at',{ascending:false}).limit(200);setRows(r.data||[]);if(r.error)setErr(r.error.message)};
 useEffect(()=>{load()},[]);
 const setSt=async(id,status)=>{if(status==='cancelled'&&!confirm('إلغاء الطلب سيعيد الكميات للمخزون. متأكد؟'))return;const {error}=await sb.from('orders').update({status}).eq('id',id);if(error)setErr(error.message);load()};
 const list=rows.filter(r=>!f||r.status===f);
 return <div><h2>الطلبات</h2>{err&&<p className="warn">{err}</p>}
  <div className="bar"><select value={f} onChange={e=>setF(e.target.value)}><option value="">كل الحالات</option>{Object.entries(ST).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div>
  <div className="box tw"><table><thead><tr><th>#</th><th>التاريخ</th><th>العميل</th><th>المحافظة</th><th>الإجمالي</th><th>الحالة</th><th></th></tr></thead><tbody>
   {list.map(r=><Fragment key={r.id}><tr><td>{r.order_no}</td><td>{new Date(r.created_at).toLocaleString('ar-EG')}</td><td>{r.customer_name}<br/><a href={`tel:${r.phone}`}>{r.phone}</a> · <a target="_blank" href={`https://wa.me/2${r.phone}`}>واتساب</a></td><td>{r.governorate}</td><td>{money(r.total)}</td>
    <td><select disabled={r.status==='cancelled'} value={r.status} onChange={e=>setSt(r.id,e.target.value)}>{Object.entries(ST).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></td>
    <td><button className="btn out sm" onClick={()=>setOpen(open===r.id?null:r.id)}>تفاصيل</button></td></tr>
    {open===r.id&&<tr><td colSpan={7} style={{textAlign:'right',background:'#f7f8f4'}}><b>العنوان:</b> {r.address}<br/>{r.notes&&<><b>ملاحظات:</b> {r.notes}<br/></>}<b>الشحن:</b> {r.shipping_method==='express'?'سريع':'عادي'} ({money(r.shipping_fee)}){r.coupon_code&&<> · كوبون {r.coupon_code}</>}{r.discount>0&&<> · خصم {money(r.discount)}</>}
     <ul>{r.order_items.map(i=><li key={i.id}>{i.product_name} — {i.color}/{i.size} × {i.qty} — {money(i.unit_price*i.qty)}</li>)}</ul></td></tr>}</Fragment>)}
   {!list.length&&<tr><td colSpan={7} className="muted">لا توجد طلبات.</td></tr>}</tbody></table></div></div>}
