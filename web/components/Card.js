import Link from 'next/link';
import {money} from '@/lib/store';
export const firstImg=p=>[...(p.product_images||[])].sort((a,b)=>a.sort_order-b.sort_order)[0]?.url||'/placeholder.svg';
export default function Card({p}){
 const sale=p.sale_price&&p.sale_price<p.base_price;
 return <Link href={`/product/?s=${p.slug}`} className="card"><div className="ph"><img src={firstImg(p)} alt={p.name} loading="lazy"/>{sale&&<i className="badge">-{Math.round(100-p.sale_price/p.base_price*100)}%</i>}</div>
  <h3>{p.name}</h3><p className="price">{money(sale?p.sale_price:p.base_price)}{sale&&<s>{money(p.base_price)}</s>}</p></Link>}
