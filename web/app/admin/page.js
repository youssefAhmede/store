'use client';
import {useEffect,useState} from 'react';
import {sb,money} from '@/lib/store';
export default function Dash(){
 const [d,setD]=useState([]),[low,setLow]=useState([]),[nw,setNw]=useState(0);
 useEffect(()=>{
  sb.from('admin_sales_daily').select('*').order('sale_date',{ascending:false}).limit(30).then(r=>setD(r.data||[]));
  sb.from('admin_low_stock').select('*').limit(50).then(r=>setLow(r.data||[]));
  sb.from('orders').select('id',{count:'exact',head:true}).eq('status','new').then(r=>setNw(r.count||0));
 },[]);
 const sum=k=>d.reduce((a,x)=>a+Number(x[k]||0),0);
 const exportCsv=async()=>{const {data}=await sb.from('orders').select('order_no,created_at,customer_name,phone,governorate,address,total,status').order('order_no');
  const csv='\ufeff'+[Object.keys(data[0]||{}).join(','),...data.map(r=>Object.values(r).map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(','))].join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='orders.csv';a.click()};
 return <div><h2>الملخص (آخر 30 يوم نشاط)</h2>
  <div className="stats"><div className="stat">طلبات جديدة<b>{nw}</b></div><div className="stat">عدد الطلبات<b>{sum('orders')}</b></div><div className="stat">المبيعات<b>{money(sum('revenue'))}</b></div><div className="stat">الأرباح<b>{money(sum('profit'))}</b></div></div>
  <button className="btn out sm" onClick={exportCsv}>تصدير الطلبات CSV (نسخة احتياطية)</button>
  <h3>⚠ مخزون منخفض (3 قطع أو أقل)</h3>
  <div className="box tw"><table><thead><tr><th>المنتج</th><th>اللون</th><th>المقاس</th><th>الكمية</th></tr></thead><tbody>{low.map((x,i)=><tr key={i}><td>{x.product}</td><td>{x.color}</td><td>{x.size}</td><td className={x.stock===0?'warn':''}>{x.stock}</td></tr>)}{!low.length&&<tr><td colSpan={4} className="muted">لا شيء.</td></tr>}</tbody></table></div>
  <h3>المبيعات اليومية</h3>
  <div className="box tw"><table><thead><tr><th>اليوم</th><th>الطلبات</th><th>المبيعات</th><th>الربح</th></tr></thead><tbody>{d.map(x=><tr key={x.sale_date}><td>{x.sale_date}</td><td>{x.orders}</td><td>{money(x.revenue)}</td><td>{money(x.profit)}</td></tr>)}{!d.length&&<tr><td colSpan={4} className="muted">لا توجد مبيعات بعد.</td></tr>}</tbody></table></div></div>}
