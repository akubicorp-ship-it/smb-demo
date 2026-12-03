'use client';
// Builder landing page: susun halaman dari section siap pakai. Form tiap section dibuat otomatis dari skema (lib/sections.js).
import {useState} from 'react';
import {SECTIONS,TEMPLATES,newSection,fromTemplate} from '../../lib/sections';
import Rich from './Rich';

export function Field({f,v,set,pick,item}){
 if(f.showIf){const [a,b]=f.showIf.split('=');if(item?.[a]!==b)return null}
 const lbl=<label>{f.l}</label>;
 if(f.t==='bool')return <label style={{display:'flex',gap:8,alignItems:'center'}}><input type="checkbox" style={{width:'auto'}} checked={v!==false&&!!v} onChange={e=>set(e.target.checked)}/> {f.l}</label>;
 if(f.t==='textarea')return <>{lbl}<textarea style={{minHeight:70}} value={v||''} onChange={e=>set(e.target.value)}/></>;
 if(f.t==='html')return <>{lbl}<Rich value={v||''} onChange={set} onImage={pick} min={160}/></>;
 if(f.t==='select')return <>{lbl}<select value={v||f.o[0][0]} onChange={e=>set(e.target.value)}>{f.o.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></>;
 if(f.t==='image')return <>{lbl}<div style={{display:'flex',gap:8}}><input value={v||''} placeholder="https://… atau pilih dari Media" onChange={e=>set(e.target.value)}/><button type="button" className="b s" style={{alignSelf:'flex-start',marginTop:3,whiteSpace:'nowrap'}} onClick={()=>pick(set)}>Pilih…</button></div>{v&&<img src={v} alt="" style={{maxHeight:90,maxWidth:'100%',borderRadius:6,marginBottom:8,background:'#eee'}}/>}</>;
 if(f.t==='group')return <fieldset className="grp"><legend>{f.l}</legend>{f.of.map(sf=><Field key={sf.k} f={sf} v={v?.[sf.k]} item={v} set={val=>set({...v,[sf.k]:val})} pick={pick}/>)}</fieldset>;
 if(f.t==='list'){
  const items=v||[],up=(i,k,val)=>set(items.map((it,n)=>n===i?{...it,[k]:val}:it)),mv=(i,d)=>{const a=[...items],j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];set(a)};
  const mk=()=>Object.fromEntries(f.of.map(x=>[x.k,x.t==='list'?[]:x.t==='bool'?true:'']));
  return <>{lbl}<div className="sub-list">{items.map((it,i)=><div key={i} className="sub-item"><div className="sub-h"><b>#{i+1} <small>{it.n||it.t||it.type||''}</small></b><span><button type="button" onClick={()=>mv(i,-1)}>↑</button><button type="button" onClick={()=>mv(i,1)}>↓</button>{!f.fixed&&<button type="button" onClick={()=>set(items.filter((_,n)=>n!==i))}>✕</button>}</span></div>
   {f.of.map(sf=><Field key={sf.k} f={sf} v={it[sf.k]} item={it} set={val=>up(i,sf.k,val)} pick={pick}/>)}</div>)}
   {!f.fixed&&<button type="button" className="b s" onClick={()=>set([...items,mk()])}>+ Tambah item</button>}</div></>;
 }
 return <>{lbl}<input value={v||''} placeholder={f.ph||''} onChange={e=>set(e.target.value)}/></>;
}

export default function Builder({sections,onChange,pick,locked,onLock,canUnlock}){
 const [open,setOpen]=useState({}),[add,setAdd]=useState('text'),[tpl,setTpl]=useState('promo');
 const upd=(id,data)=>onChange(sections.map(s=>s.id===id?{...s,data}:s));
 const mv=(i,d)=>{const a=[...sections],j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];onChange(a)};
 return <div className="builder"><label>Susunan halaman (section)</label>
  {locked&&sections.length>0&&<div className="lockbar">🔒 <b>Susunan terkunci</b> — kerangka halaman dari template tidak bisa diubah; kamu hanya mengisi teks, gambar, link, dan video di tiap section.{canUnlock&&<> <button type="button" className="b s" onClick={()=>confirm('Buka kunci? Section bisa ditambah, dihapus, dan diurutkan ulang.')&&onLock(false)}>Buka kunci</button></>}</div>}
  {!sections.length&&<div className="bx" style={{marginBottom:12}}><h3>Mulai dari template</h3><div>
   <select value={tpl} onChange={e=>setTpl(e.target.value)}>{Object.entries(TEMPLATES).map(([k,t])=><option key={k} value={k}>{t.label}</option>)}</select>
   <button type="button" className="b" onClick={()=>{onChange(fromTemplate(tpl));onLock&&TEMPLATES[tpl].sections.length&&onLock(true)}}>Pakai template</button> <small>Kerangka template terkunci — tim cukup mengisi konten (admin/editor bisa membuka kunci).</small></div></div>}
  {sections.map((s,i)=>{const def=SECTIONS[s.type];if(!def)return null;const o=open[s.id]!==false&&(open[s.id]||i===0||sections.length<=3);
   const title=s.data?.title||s.data?.heading||s.data?.highlight||'';
   return <div key={s.id} className="sec-card"><div className="sec-h"><button type="button" className="sec-t" onClick={()=>setOpen({...open,[s.id]:!o})}>{o?'▾':'▸'} <b>{i+1}. {def.label}</b>{title&&<em> — {String(title).slice(0,50)}</em>}</button>
    {!locked&&<span><button type="button" title="Naik" onClick={()=>mv(i,-1)}>↑</button><button type="button" title="Turun" onClick={()=>mv(i,1)}>↓</button><button type="button" title="Gandakan" onClick={()=>{const a=[...sections];a.splice(i+1,0,{...structuredClone(s),id:Math.random().toString(36).slice(2,10)});onChange(a)}}>⧉</button><button type="button" title="Hapus" onClick={()=>confirm('Hapus section ini?')&&onChange(sections.filter(x=>x.id!==s.id))}>✕</button></span>}</div>
    {o&&<div className="sec-b">{def.fields.length?def.fields.map(f=><Field key={f.k} f={f} v={s.data?.[f.k]} set={v=>upd(s.id,{...s.data,[f.k]:v})} pick={pick}/>):<p style={{margin:0}}>Section ini otomatis menampilkan blok download aplikasi (tanpa pengaturan).</p>}</div>}</div>})}
  {!locked&&<div className="sec-add"><select value={add} onChange={e=>setAdd(e.target.value)}>{Object.entries(SECTIONS).map(([k,d])=><option key={k} value={k}>{d.label}</option>)}</select>
   <button type="button" className="b s" onClick={()=>onChange([...sections,newSection(add)])}>+ Tambah section</button></div>}</div>}
