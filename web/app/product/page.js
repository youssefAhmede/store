'use client';
import {useEffect,useState} from 'react';
import {sb,useQ,useStore,money,waLink} from '@/lib/store';
import Card from '@/components/Card';
const ORDER=['XS','S','M','L','XL','XXL','3XL'],rank=s=>ORDER.indexOf(s)<0?99:ORDER.indexOf(s);
export default function Product(){
 const q=useQ(),{add,settings:st}=useStore(),[p,setP]=useState(undefined),[sim,setSim]=useState([]),[ci,setCi]=useState(0),[size,setSize]=useState(''),[qty,setQty]=useState(1),[im,setIm]=useState(0),[guide,setGuide]=useState(false),[msg,setMsg]=useState('');
 useEffect(()=>{if(!q)return;
  sb.from('products').select('*,product_colors(*),product_images(*),variants(*),size_guides(*),categories(name,slug)').eq('slug',q.get('s')).maybeSingle().then(({data})=>{
   setP(data);document.title=data?.name||'متجري';
   if(data?.category_id)sb.from('products').select('*,product_images(url,sort_order)').eq('category_id',data.category_id).neq('id',data.id).limit(4).then(r=>setSim(r.data||[]));
  })},[q]);
 if(p===undefined)return <div className="wrap muted">جارٍ التحميل...</div>;
 if(!p)return <div className="wrap">المنتج غير موجود.</div>;
 const colors=[...p.product_colors].sort((a,b)=>a.sort_order-b.sort_order),col=colors[ci];
 const avail=p.variants.filter(v=>v.color_id===col?.id&&v.stock>0).sort((a,b)=>rank(a.size)-rank(b.size)),v=avail.find(x=>x.size===size);
 const imgs=p.product_images.filter(i=>i.color_id===col?.id||!i.color_id).sort((a,b)=>(a.color_id?0:1)-(b.color_id?0:1)||a.sort_order-b.sort_order);
 const price=v?.price_override??p.sale_price??p.base_price,sale=price<p.base_price;
 const rows=p.size_guides?.rows||[];
 const pick=i=>{setCi(i);setSize('');setIm(0);setQty(1);setMsg('')};
 const addCart=()=>{if(!v)return setMsg('اختر المقاس أولًا');add({vid:v.id,pid:p.id,name:p.name,color:col.name,size:v.size,price,image:imgs[0]?.url||'',qty,stock:v.stock});setMsg('تمت الإضافة إلى السلة ✓')};
 const msgTxt=()=>`مرحباً، أريد طلب:\n• ${p.name} (${col?.name==='افتراضي'?'':col?.name+' / '}${size}) × ${qty}\nالسعر: ${money(price)}\n${location.href}`;
 const needSize=()=>{if(!v){setMsg('اختر المقاس أولًا');return true}return false};
 const orderWa=()=>{if(needSize())return;open(waLink(st.whatsapp_number,msgTxt()),'_blank')};
 const orderMs=()=>{if(needSize())return;navigator.clipboard&&navigator.clipboard.writeText(msgTxt());setMsg('تم نسخ تفاصيل الطلب، الصقها في محادثة ماسنجر');open(`https://m.me/${st.messenger_username}`,'_blank')};
 return <div className="wrap"><div className="pd">
  <div><img className="main" src={imgs[im]?.url||'/placeholder.svg'} alt={p.name}/>
   <div className="thumbs">{imgs.map((x,k)=><img key={x.id} src={x.url} alt="" className={k===im?'on':''} onClick={()=>setIm(k)}/>)}</div></div>
  <div><span className="muted">{p.categories?.name}</span><h1 style={{margin:'4px 0'}}>{p.name}</h1>
   <p className="price" style={{fontSize:24,margin:'6px 0'}}>{money(price)}{sale&&<s>{money(p.base_price)}</s>}</p>
   {colors.length>0&&!(colors.length===1&&colors[0].name==='افتراضي')&&<><b>اللون: {col?.name}</b><div className="opts">{colors.map((c,k)=><button key={c.id} title={c.name} className={'sw'+(k===ci?' on':'')} style={{background:c.hex}} onClick={()=>pick(k)}/>)}</div></>}
   <b>المقاس</b>
   {avail.length?<div className="opts">{avail.map(x=><button key={x.id} className={'sz'+(x.size===size?' on':'')} onClick={()=>{setSize(x.size);setQty(1);setMsg('')}}>{x.size}</button>)}</div>:<p className="warn">نفد المخزون لهذا اللون</p>}
   {v&&v.stock<=3&&<p className="warn">متبقي {v.stock} قطع فقط!</p>}
   <div className="qty" style={{margin:'10px 0'}}><button onClick={()=>setQty(Math.max(1,qty-1))}>−</button> <b>{qty}</b> <button onClick={()=>setQty(Math.min(v?.stock||1,qty+1))}>+</button></div>
   <div className="acts"><button className="btn" disabled={!avail.length} onClick={addCart}>أضف إلى السلة</button>{st.whatsapp_number&&<button className="btn wa-b" disabled={!avail.length} onClick={orderWa}>اطلب عبر واتساب</button>}{st.messenger_enabled!==false&&st.messenger_username&&<button className="btn ms-b" disabled={!avail.length} onClick={orderMs}>اطلب عبر ماسنجر</button>}</div>{msg&&<p className="ok">{msg}</p>}
   {rows.length>0&&<p><button className="btn out" onClick={()=>setGuide(!guide)}>جدول المقاسات</button></p>}
   {guide&&<table><thead><tr>{Object.keys(rows[0]).map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{Object.values(r).map((x,j)=><td key={j}>{x}</td>)}</tr>)}</tbody></table>}
   <p style={{lineHeight:2}}>{p.description}</p></div></div>
  {sim.length>0&&<><h2>منتجات مشابهة</h2><div className="grid">{sim.map(x=><Card key={x.id} p={x}/>)}</div></>}</div>}
