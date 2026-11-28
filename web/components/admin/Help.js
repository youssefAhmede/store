'use client';
import {useState} from 'react';
export default function Help({text}){
 const [o,setO]=useState(false);
 return <span className="help"><button type="button" aria-label="شرح" onClick={()=>setO(!o)}>!</button>{o&&<small>{text}</small>}</span>}
