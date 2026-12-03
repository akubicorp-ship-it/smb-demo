'use client';
import {useEffect,useRef,useState} from 'react';import Link from 'next/link';
export default function Chat({greeting}){
 const [o,setO]=useState(false),[m,setM]=useState([{b:1,t:greeting||'Halo! Tanyakan apa saja seputar Sampoerna Mobile Banking.'}]),[v,setV]=useState(''),[sg,setSg]=useState([]),end=useRef();
 useEffect(()=>{fetch('/api/chat').then(r=>r.json()).then(j=>setSg(j.suggestions||[]))},[]);
 useEffect(()=>{end.current?.scrollIntoView({block:'end'})},[m,o]);
 async function send(t){t=(t||v).trim();if(!t)return;setV('');setSg([]);setM(a=>[...a,{t}]);
  const j=await(await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:t})})).json();
  setM(a=>[...a,{b:1,t:j.answer,link:j.link}]);setSg(j.related||[])}
 return <><button className="cfab" aria-label="Buka chatbot" onClick={()=>setO(!o)}>{o?'✕':'💬'}</button>
 {o&&<section className="cbox" aria-label="Chatbot"><header>Asisten SMB</header><div className="cmsg">{m.map((x,i)=><div key={i} className={x.b?'b':'u'}>{x.t}{x.link&&(x.link.href.startsWith('/')?<Link href={x.link.href}>{x.link.label}</Link>:<a href={x.link.href} target="_blank" rel="noopener">{x.link.label}</a>)}</div>)}
 <div className="chips">{sg.map(s=><button key={s} onClick={()=>send(s)}>{s}</button>)}</div><div ref={end}/></div>
 <form onSubmit={e=>{e.preventDefault();send()}}><input value={v} onChange={e=>setV(e.target.value)} placeholder="Tulis pertanyaan…" aria-label="Pertanyaan"/><button>Kirim</button></form></section>}</>}
