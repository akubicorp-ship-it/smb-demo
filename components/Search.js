'use client';
import {useEffect,useState} from 'react';import Link from 'next/link';
export default function Search(){
 const [q,setQ]=useState(''),[r,setR]=useState([]),[open,setO]=useState(false);
 useEffect(()=>{if(q.trim().length<2){setR([]);return}const t=setTimeout(async()=>{const j=await(await fetch('/api/search?q='+encodeURIComponent(q))).json();setR(j.results||[]);setO(true)},250);return()=>clearTimeout(t)},[q]);
 return <div className="sb"><input type="search" value={q} onChange={e=>setQ(e.target.value)} onFocus={()=>setO(true)} placeholder="Pencarian cerdas…" aria-label="Pencarian"/>
 {open&&q.trim().length>=2&&<div className="sr" onMouseLeave={()=>setO(false)}>{r.length?r.map((x,i)=><Link key={i} href={x.href} onClick={()=>{setO(false);setQ('')}}><b>{x.title}</b><small>{x.t} · {x.text}</small></Link>):<p>Tidak ada hasil. Coba tanya chatbot di pojok kanan bawah.</p>}</div>}</div>
}
