'use client';
import {useEffect,useState} from 'react';
import {sb} from '@/lib/store';
import {API} from '@/lib/config';
export default function Staff(){
 const [rows,setRows]=useState([]),[f,setF]=useState({email:'',password:''}),[err,setErr]=useState(''),[ok,setOk]=useState('');
 const call=async(path,method='GET',body)=>{const {data:{session}}=await sb.auth.getSession();
  const r=await fetch(API+path,{method,headers:{authorization:'Bearer '+session.access_token,'content-type':'application/json'},body:body?JSON.stringify(body):undefined});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'خطأ');return d};
 const load=()=>call('/admin/users').then(setRows).catch(x=>setErr(x.message));
 useEffect(()=>{load()},[]);
 const run=async fn=>{setErr('');setOk('');try{await fn();setOk('تم ✓');load()}catch(x){setErr(x.message)}};
 return <div><h2>حسابات الموظفين</h2>
  <p className="hint">كل حساب هنا يدخل لوحة الإدارة بالبريد وكلمة المرور، وله نفس صلاحيات الأدمن.</p>
  {err&&<p className="warn">{err}</p>}{ok&&<p className="ok">{ok}</p>}
  <form className="box f" style={{maxWidth:480,marginBottom:16}} onSubmit={e=>{e.preventDefault();run(async()=>{await call('/admin/users','POST',f);setF({email:'',password:''})})}}>
   <input type="email" required placeholder="البريد الإلكتروني" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
   <input type="text" required minLength={8} placeholder="كلمة المرور (8 أحرف على الأقل)" value={f.password} onChange={e=>setF({...f,password:e.target.value})}/><button className="btn">＋ إضافة موظف</button></form>
  <div className="box tw"><table><thead><tr><th>البريد</th><th>آخر دخول</th><th></th></tr></thead><tbody>
   {rows.map(u=><tr key={u.id}><td>{u.email}{u.me&&' (أنت)'}</td><td>{u.last?new Date(u.last).toLocaleString('ar-EG'):'—'}</td>
    <td><button className="btn out sm" onClick={()=>{const p=prompt('كلمة المرور الجديدة (8 أحرف على الأقل)');if(p)run(()=>call('/admin/users/'+u.id,'PATCH',{password:p}))}}>تغيير كلمة المرور</button>{!u.me&&<> <button className="btn danger sm" onClick={()=>{if(confirm('حذف هذا الحساب؟'))run(()=>call('/admin/users/'+u.id,'DELETE'))}}>حذف</button></>}</td></tr>)}
   {!rows.length&&<tr><td colSpan={3} className="muted">لا توجد بيانات.</td></tr>}</tbody></table></div></div>}
