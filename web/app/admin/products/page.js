'use client';
import {useEffect,useState} from 'react';
import {sb,money} from '@/lib/store';
import {uploadImage} from '@/lib/admin';
import Help from '@/components/admin/Help';
const blankP=()=>({name:'',slug:'p-'+Date.now().toString(36),description:'',category_id:'',size_guide_id:'',base_price:'',sale_price:'',cost_price:0,is_active:true,is_featured:false,sizesTxt:'S,M,L,XL',hasColors:false,colors:[{name:'افتراضي',hex:'#cccccc',images:[],stock:{}}]});
const sizesOf=e=>[...new Set(e.sizesTxt.split(',').map(s=>s.trim()).filter(Boolean))];
const ck=r=>{if(r.error)throw r.error;return r};
export default function Products(){
 const [list,setList]=useState([]),[cats,setCats]=useState([]),[guides,setGuides]=useState([]),[e,setE]=useState(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
 const load=async()=>{const r=await sb.from('products').select('*,product_images(url,sort_order),variants(stock)').order('created_at',{ascending:false});setList(r.data||[])};
 useEffect(()=>{load();sb.from('categories').select('id,name').then(r=>setCats(r.data||[]));sb.from('size_guides').select('id,name').then(r=>setGuides(r.data||[]))},[]);
 const edit=async id=>{const {data}=await sb.from('products').select('*,product_colors(*),product_images(*),variants(*)').eq('id',id).single();setErr('');
  setE({...data,category_id:data.category_id||'',size_guide_id:data.size_guide_id||'',sale_price:data.sale_price??'',sizesTxt:[...new Set(data.variants.map(v=>v.size))].join(','),hasColors:!(data.product_colors.length===1&&data.product_colors[0].name==='افتراضي'),
   colors:[...data.product_colors].sort((a,b)=>a.sort_order-b.sort_order).map(c=>({id:c.id,name:c.name,hex:c.hex,
    images:data.product_images.filter(i=>i.color_id===c.id).sort((a,b)=>a.sort_order-b.sort_order).map(i=>i.url),
    stock:Object.fromEntries(data.variants.filter(v=>v.color_id===c.id).map(v=>[v.size,v.stock]))}))})};
 const del=async id=>{if(!confirm('حذف المنتج نهائيًا؟'))return;const {error}=await sb.from('products').delete().eq('id',id);if(error)alert(error.message);load()};
 const set=k=>ev=>setE({...e,[k]:ev.target.type==='checkbox'?ev.target.checked:ev.target.value});
 const setC=(i,p)=>setE(x=>({...x,colors:x.colors.map((c,k)=>k===i?{...c,...p}:c)}));
 const up=async(i,files)=>{try{const urls=[];for(const f of files)urls.push(await uploadImage(f));setE(x=>({...x,colors:x.colors.map((c,k)=>k===i?{...c,images:[...c.images,...urls]}:c)}))}catch(x){setErr('فشل رفع الصورة: '+x.message)}};
 const save=async ev=>{ev.preventDefault();setBusy(true);setErr('');
  try{const sizes=sizesOf(e);
   if(!sizes.length)throw new Error('أدخل مقاسًا واحدًا على الأقل');
   const cols=e.hasColors?e.colors:[{...e.colors[0],name:'افتراضي',hex:'#cccccc'}];
   if(!cols.length||cols.some(c=>!c.name.trim()))throw new Error('أدخل اسم كل لون');
   const rec={name:e.name.trim(),slug:e.slug.trim(),description:e.description||null,category_id:e.category_id||null,size_guide_id:e.size_guide_id||null,base_price:Number(e.base_price),sale_price:e.sale_price===''?null:Number(e.sale_price),cost_price:Number(e.cost_price||0),is_active:e.is_active,is_featured:e.is_featured};
   let pid=e.id;
   if(pid)ck(await sb.from('products').update(rec).eq('id',pid));else pid=ck(await sb.from('products').insert(rec).select().single()).data.id;
   const ids=[];
   for(const [i,c] of cols.entries()){
    const cr={product_id:pid,name:c.name.trim(),hex:c.hex,sort_order:i};let cid=c.id;
    if(cid)ck(await sb.from('product_colors').update(cr).eq('id',cid));else cid=ck(await sb.from('product_colors').insert(cr).select().single()).data.id;
    ids.push(cid);
    ck(await sb.from('variants').upsert(sizes.map(s=>({product_id:pid,color_id:cid,size:s,stock:Math.max(0,parseInt(c.stock[s])||0)})),{onConflict:'color_id,size'}));
    ck(await sb.from('variants').delete().eq('color_id',cid).not('size','in',`(${sizes.map(s=>`"${s}"`).join(',')})`));
   }
   ck(await sb.from('product_colors').delete().eq('product_id',pid).not('id','in',`(${ids.join(',')})`));
   ck(await sb.from('product_images').delete().eq('product_id',pid));
   const imgs=cols.flatMap((c,i)=>c.images.map((url,j)=>({product_id:pid,color_id:ids[i],url,sort_order:j})));
   if(imgs.length)ck(await sb.from('product_images').insert(imgs));
   setE(null);load();
  }catch(x){setErr(x.message)}finally{setBusy(false)}};
 if(e){const sizes=sizesOf(e);return <form className="box f" onSubmit={save}><h2>{e.id?'تعديل منتج':'منتج جديد'}</h2>
  <div className="gr"><label>اسم المنتج<input required value={e.name} onChange={set('name')}/></label><label>الرابط (slug بالإنجليزية)<Help text="الرابط هو اسم المنتج داخل عنوان الصفحة، مثل cotton-tee فيصبح /product/?s=cotton-tee. اكتبه بالإنجليزية وبحروف صغيرة وبدون مسافات (استخدم - بدل المسافة)، ولا تكرره بين منتجين."/><input required dir="ltr" pattern="[a-z0-9\-]+" value={e.slug} onChange={set('slug')}/></label></div>
  <div className="gr"><label>القسم<select value={e.category_id} onChange={set('category_id')}><option value="">—</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>جدول المقاسات<select value={e.size_guide_id} onChange={set('size_guide_id')}><option value="">—</option>{guides.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>
  <div className="gr gr3"><label>السعر<input required type="number" min="0" step="any" value={e.base_price} onChange={set('base_price')}/></label><label>السعر بعد الخصم<input type="number" min="0" step="any" value={e.sale_price} onChange={set('sale_price')}/></label><label>سعر التكلفة<input type="number" min="0" step="any" value={e.cost_price} onChange={set('cost_price')}/></label></div>
  <label>الوصف<textarea rows={3} value={e.description||''} onChange={set('description')}/></label>
  <label>المقاسات (افصل بفاصلة)<input dir="ltr" value={e.sizesTxt} onChange={set('sizesTxt')}/></label>
  <label><input type="checkbox" checked={e.hasColors} onChange={ev=>setE({...e,hasColors:ev.target.checked})}/> هذا المنتج له ألوان مختلفة (اتركه فارغًا إن لم يكن له ألوان)</label>
  {(e.hasColors?e.colors:e.colors.slice(0,1)).map((c,i)=><div className="sub" key={i}>{e.hasColors&&<div className="gr"><label>اسم اللون<input value={c.name} onChange={ev=>setC(i,{name:ev.target.value})} placeholder="أسود"/></label><label>اللون<input type="color" value={c.hex} onChange={ev=>setC(i,{hex:ev.target.value})}/></label></div>}
   <b style={{fontSize:13}}>المخزون لكل مقاس</b><div className="mini">{sizes.map(s=><label key={s} style={{width:70,fontSize:12}}>{s}<input type="number" min="0" value={c.stock[s]??''} onChange={ev=>setC(i,{stock:{...c.stock,[s]:ev.target.value}})}/></label>)}</div>
   <b style={{fontSize:13}}>صور هذا اللون</b><div className="mini">{c.images.map((u,k)=><span key={k}><img src={u} alt=""/><button type="button" className="sm" onClick={()=>setC(i,{images:c.images.filter((_,q)=>q!==k)})}>✕</button></span>)}</div>
   <input type="file" accept="image/*" multiple onChange={ev=>up(i,[...ev.target.files])}/>
   <input dir="ltr" placeholder="أو الصق رابط صورة ثم Enter" onKeyDown={ev=>{if(ev.key==='Enter'){ev.preventDefault();if(ev.target.value.trim()){setC(i,{images:[...c.images,ev.target.value.trim()]});ev.target.value=''}}}}/>
   {e.hasColors&&e.colors.length>1&&<button type="button" className="btn danger sm" onClick={()=>setE({...e,colors:e.colors.filter((_,k)=>k!==i)})}>حذف اللون</button>}</div>)}
  {e.hasColors&&<button type="button" className="btn out sm" onClick={()=>setE({...e,colors:[...e.colors,{name:'',hex:'#cccccc',images:[],stock:{}}]})}>＋ إضافة لون</button>}
  <label><input type="checkbox" checked={e.is_active} onChange={set('is_active')}/> ظاهر في المتجر</label><label><input type="checkbox" checked={e.is_featured} onChange={set('is_featured')}/> منتج مميز</label>
  {err&&<p className="warn">{err}</p>}<div style={{display:'flex',gap:8}}><button className="btn" disabled={busy}>{busy?'جارٍ الحفظ...':'حفظ المنتج'}</button><button type="button" className="btn out" onClick={()=>setE(null)}>إلغاء</button></div></form>}
 return <div><div style={{display:'flex',justifyContent:'space-between'}}><h2>المنتجات والمخزون</h2><button className="btn sm" onClick={()=>{setErr('');setE(blankP())}}>＋ منتج جديد</button></div>
  <div className="box tw"><table><thead><tr><th></th><th>المنتج</th><th>السعر</th><th>المخزون</th><th>الحالة</th><th></th></tr></thead><tbody>
  {list.map(p=>{const im=[...p.product_images].sort((a,b)=>a.sort_order-b.sort_order)[0]?.url,st=p.variants.reduce((a,v)=>a+v.stock,0);return <tr key={p.id}><td>{im&&<img src={im} alt=""/>}</td><td>{p.name}</td><td>{money(p.sale_price??p.base_price)}</td><td className={st===0?'warn':''}>{st}</td><td>{p.is_active?'ظاهر':'مخفي'}</td>
   <td><button className="btn out sm" onClick={()=>edit(p.id)}>تعديل</button> <button className="btn danger sm" onClick={()=>del(p.id)}>حذف</button></td></tr>})}
  {!list.length&&<tr><td colSpan={6} className="muted">لا توجد منتجات.</td></tr>}</tbody></table></div></div>}
