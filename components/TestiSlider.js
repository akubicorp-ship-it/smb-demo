'use client';
// Slider testimoni: 3 kartu per slide, bergantian. Transisi "lampu sein" — kartu muncul berurutan kiri→kanan, lembut.
import {useEffect,useRef,useState} from 'react';
import {E} from '../lib/siteSchema';

const AVC=['#1a73e8','#e8710a','#188038','#a142f4','#d93025','#12b5cb','#e52592','#7b5e3c'];
const Star=()=><svg viewBox="0 0 24 24" width="15" height="15" fill="#fbbc04" aria-hidden><path d="M12 17.3l-5.4 3.2 1.4-6.1-4.7-4.1 6.2-.5L12 4l2.5 5.8 6.2.5-4.7 4.1 1.4 6.1z"/></svg>;
function Avatar({x,k}){
  const ini=(String(x.n||'?').trim()[0]||'?');
  const e=E([`testi.items.${k}.p`,'image','Foto profil']);
  if(x.p)return <span className="ti-av ti-ph" {...e}><img src={x.p} alt="" referrerPolicy="no-referrer" loading="lazy"/></span>;
  const bg=/^#[0-9a-f]{3,8}$/i.test(x.c||'')?x.c:AVC[(ini.toUpperCase().charCodeAt(0)||0)%AVC.length];
  return <span className="ti-av ti-ini" style={{background:bg}} aria-hidden {...e}>{ini}</span>;
}

export default function TestiSlider({items,link}){
  const per=3,pages=[];
  for(let i=0;i<items.length;i+=per)pages.push(items.slice(i,i+per).map((x,j)=>({x,k:i+j,j})));
  const [cur,setCur]=useState(0),[hold,setHold]=useState(false);
  const n=pages.length,tm=useRef(null);
  useEffect(()=>{
    if(n<2||hold)return;
    const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
    if(mq.matches)return;
    tm.current=setTimeout(()=>{if(!document.body.classList.contains('em-on'))setCur(c=>(c+1)%n)},8000);
    return()=>clearTimeout(tm.current);
  },[cur,hold,n]);
  const Card=({x,k,j})=>{
    const inner=<div className="ti-in">
      <div className="ti-head"><Avatar x={x} k={k}/>
        <div><div className="ti-name" {...E([`testi.items.${k}.n`,'text','Nama'])}>{x.n}</div><div className="ti-date" {...E([`testi.items.${k}.d`,'text','Keterangan'])}>{x.d}</div></div></div>
      <div className="ti-stars" aria-label="5 dari 5 bintang"><Star/><Star/><Star/><Star/><Star/><span className="ti-when" {...E([`testi.items.${k}.w`,'text','Waktu'])}>{x.w}</span></div>
      <blockquote {...E([`testi.items.${k}.t`,'textarea','Kutipan testimoni'])}>{x.t}</blockquote>
    </div>;
    return <figure className="ti-item" style={{'--i':j}}>{link?<a className="ti-link" href={link} target="_blank" rel="noopener noreferrer" aria-label={`Ulasan ${x.n} di Google Maps`}>{inner}</a>:inner}</figure>;
  };
  return <div className="ti-wrap" onMouseEnter={()=>setHold(true)} onMouseLeave={()=>setHold(false)} onFocus={()=>setHold(true)} onBlur={()=>setHold(false)}>
    <div className="ti ti-slider">
      {pages.map((pg,pi)=><div key={pi} className={'ti-page'+(pi===cur?' on':'')} aria-hidden={pi!==cur}>
        {pg.map(c=><Card key={c.k} {...c}/>)}
      </div>)}
    </div>
    {n>1&&<div className="ti-dots" role="tablist" aria-label="Slide testimoni">{pages.map((_,i)=><button key={i} role="tab" aria-selected={i===cur} aria-label={`Slide ${i+1}`} className={i===cur?'on':''} onClick={()=>setCur(i)}/>)}</div>}
  </div>;
}
