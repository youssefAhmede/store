'use client';
import {createContext,useContext,useEffect,useState} from 'react';
import {createClient} from '@supabase/supabase-js';
import {applyTheme} from './theme';
export const sb=createClient('https://ecyxowrcsftgvlgwfygt.supabase.co','sb_publishable_JcWdHjl3SHL-_AmkWp2j4g_GOYgZB_A',{auth:{lock:(name,timeout,fn)=>fn()}});
export const waLink=(n,t='')=>{let d=String(n||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);else if(d.startsWith('0'))d='20'+d.slice(1);return `https://wa.me/${d}${t?`?text=${encodeURIComponent(t)}`:''}`};
export const money=n=>Number(n||0).toLocaleString('ar-EG')+' ج.م';
export const useQ=()=>{const [q,setQ]=useState(null);useEffect(()=>setQ(new URLSearchParams(location.search)),[]);return q};
const Ctx=createContext(null);
export const useStore=()=>useContext(Ctx);
export function StoreProvider({children}){
 const [cart,setCart]=useState([]),[ready,setReady]=useState(false),[settings,setSettings]=useState({store_name:'متجري',whatsapp_number:'',messenger_username:'',messenger_enabled:true,home_template:1});
 useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem('cart')||'[]'))}catch{}setReady(true);
  sb.from('store_settings').select('*').eq('id',1).maybeSingle().then(({data})=>{if(data){setSettings(data);applyTheme(data)}})},[]);
 useEffect(()=>{if(ready)localStorage.setItem('cart',JSON.stringify(cart))},[cart,ready]);
 const add=it=>setCart(c=>c.find(x=>x.vid===it.vid)?c.map(x=>x.vid===it.vid?{...x,qty:Math.min(x.qty+it.qty,x.stock)}:x):[...c,it]);
 const setQty=(vid,q)=>setCart(c=>c.map(x=>x.vid===vid?{...x,qty:Math.max(1,Math.min(q,x.stock))}:x));
 const remove=vid=>setCart(c=>c.filter(x=>x.vid!==vid));
 return <Ctx.Provider value={{cart,add,setQty,remove,clear:()=>setCart([]),settings,count:cart.reduce((a,x)=>a+x.qty,0)}}>{children}</Ctx.Provider>}
