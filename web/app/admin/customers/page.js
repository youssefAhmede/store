'use client';
import {useEffect,useState} from 'react';
import {sb,money} from '@/lib/store';
const P=[['all','كل الوقت',0],['week','هذا الأسبوع',7],['month','هذا الشهر',30],['year','هذه السنة',365]];
export default function Customers(){
 const [p,setP]=useState('all'),[rows,setRows]=useState([]),[err,setErr]=useState('');
 useEffect(()=>{const days=P.find(x=>x[0]===p)[2];
  let q=sb.from('orders').select('customer_name,phone,total,created_at').neq('status','cancelled').limit(5000);
  if(days)q=q.gte('created_at',new Date(Date.now()-days*864e5).toISOString());
  q.then(({data,error})=>{if(error)return setErr(error.message);const m={};
   for(const o of data){const c=m[o.phone]||(m[o.phone]={phone:o.phone,name:o.customer_name,orders:0,spent:0,last:o.created_at});c.orders++;c.spent+=Number(o.total);if(o.created_at>c.last){c.last=o.created_at;c.name=o.customer_name}}
   setRows(Object.values(m).sort((a,b)=>b.spent-a.spent))})},[p]);
 return <div><h2>العملاء (الأعلى شراءً أولًا)</h2>{err&&<p className="warn">{err}</p>}
  <div className="chips">{P.map(([k,l])=><button key={k} className={'chip'+(p===k?' on':'')} onClick={()=>setP(k)}>{l}</button>)}</div>
  <div className="box tw"><table><thead><tr><th>#</th><th>الاسم</th><th>الهاتف</th><th>عدد الطلبات</th><th>إجمالي الشراء</th><th>آخر طلب</th></tr></thead><tbody>
   {rows.map((r,i)=><tr key={r.phone}><td>{i+1}</td><td>{r.name}</td><td>{r.phone}</td><td>{r.orders}</td><td>{money(r.spent)}</td><td>{new Date(r.last).toLocaleDateString('ar-EG')}</td></tr>)}
   {!rows.length&&<tr><td colSpan={6} className="muted">لا يوجد عملاء في هذه الفترة.</td></tr>}</tbody></table></div></div>}
