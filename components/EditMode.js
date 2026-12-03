'use client';
// Tahap 2: Mode Edit di situs langsung (hanya untuk Editor/Admin yang sedang login).
// Klik teks / gambar / link / video yang bertanda ✎ → kotak edit kecil → tersimpan langsung. Struktur halaman tidak bisa diubah dari sini.
import {useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {pack} from '../app/admin/MediaLib';
import {getPath} from '../lib/siteSchema';

const parse=el=>(el.getAttribute('data-edit')||'').split(';').filter(Boolean).map(s=>{const [path,type,label]=s.split('|');return {path,type,label}});
export default function EditMode({name}){
 const router=useRouter();
 const [on,setOn]=useState(false),[site,setSite]=useState(null),[media,setMedia]=useState([]),[pop,setPop]=useState(null),[vals,setVals]=useState({}),[busy,setBusy]=useState(false),[toast,setToast]=useState(''),[cid,setCid]=useState('');
 const fileRef=useRef(null),upFor=useRef('');
 useEffect(()=>{try{setOn(localStorage.getItem('smb-edit')==='1')}catch{} },[]);
 useEffect(()=>{setCid(document.querySelector('[data-content-id]')?.getAttribute('data-content-id')||'')});
 const flash=m=>{setToast(m);setTimeout(()=>setToast(''),3500)};
 const load=async()=>{try{const [s,m]=await Promise.all([fetch('/api/admin?r=site').then(r=>r.json()),fetch('/api/admin?r=media').then(r=>r.json())]);setSite(s);setMedia(Array.isArray(m)?m.slice(0,18):[])}catch{}};
 const toggle=v=>{setOn(v);setPop(null);try{localStorage.setItem('smb-edit',v?'1':'0')}catch{}};
 useEffect(()=>{
  document.body.classList.toggle('em-on',on);
  if(!on)return;
  load();
  const h=e=>{
   if(e.target.closest('.em-ui'))return;
   const el=e.target.closest('[data-edit]');
   if(!el){setPop(null);return}
   e.preventDefault();e.stopPropagation();
   const fields=parse(el);if(!fields.length)return;
   const r=el.getBoundingClientRect();
   setPop({fields,top:Math.min(Math.max(r.bottom+10,70),innerHeight-60),left:Math.min(Math.max(r.left,12),Math.max(12,innerWidth-380))});
  };
  const k=e=>{if(e.key==='Escape')setPop(null)};
  document.addEventListener('click',h,true);document.addEventListener('keydown',k);
  return()=>{document.removeEventListener('click',h,true);document.removeEventListener('keydown',k);document.body.classList.remove('em-on')};
 },[on]);
 useEffect(()=>{if(pop&&site)setVals(Object.fromEntries(pop.fields.map(f=>[f.path,getPath(site,f.path)??''])))},[pop,site]);
 const upload=async f=>{
  if(!f)return;setBusy(true);
  try{const data=await pack(f);const r=await fetch('/api/media',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.name,data})}).then(x=>x.json());
   if(r.error)flash('⚠ '+r.error);else{setVals(v=>({...v,[upFor.current]:r.item.url}));setMedia(m=>[r.item,...m].slice(0,18))}
  }catch(e){flash('⚠ '+e.message)}setBusy(false);
 };
 const post=async ops=>{
  setBusy(true);
  try{const x=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({r:'site',ops})}).then(r=>r.json());
   if(x.error)flash('⚠ '+x.error);else{setSite(x.site);setPop(null);flash('Tersimpan ✓');router.refresh()}
  }catch{flash('⚠ Gagal menyimpan')}setBusy(false);
 };
 const save=()=>{const ops=pop.fields.filter(f=>(vals[f.path]??'')!==(getPath(site,f.path)??'')).map(f=>({path:f.path,value:vals[f.path]}));if(!ops.length)return setPop(null);post(ops)};
 return <div className="em-ui">
  <div className="em-bar">
   <button className={on?'on':''} onClick={()=>toggle(!on)} title="Klik teks/gambar di halaman untuk mengedit">✎ Mode Edit: {on?'ON':'OFF'}</button>
   {on&&cid&&<a href={'/admin?edit='+cid} target="_blank" rel="noopener">Edit halaman ini</a>}
   {on&&<a href="/admin?v=site" target="_blank" rel="noopener">Slider, menu & daftar</a>}
   <a href="/admin" target="_blank" rel="noopener">Dashboard</a>
  </div>
  {on&&!pop&&<div className="em-hint">Klik teks atau gambar yang berkotak putus-putus untuk mengedit.</div>}
  {toast&&<div className="em-toast">{toast}</div>}
  {on&&pop&&<div className="em-pop" style={{top:pop.top,left:pop.left}} role="dialog" aria-label="Edit konten">
   {pop.fields.map(f=><div key={f.path} className="em-f">
    <label>{f.label}</label>
    {f.type==='textarea'?<textarea value={vals[f.path]??''} onChange={e=>setVals({...vals,[f.path]:e.target.value})}/>
     :<input value={vals[f.path]??''} placeholder={f.type==='link'?'/halaman atau https://…':f.type==='video'?'https://www.youtube.com/watch?v=…':f.type==='image'?'URL gambar atau unggah':''} onChange={e=>setVals({...vals,[f.path]:e.target.value})}/>}
    {f.type==='image'&&<>
     {vals[f.path]&&<img className="em-prev" src={vals[f.path]} alt=""/>}
     <div className="em-row"><button type="button" onClick={()=>{upFor.current=f.path;fileRef.current.click()}}>⬆ Unggah gambar</button></div>
     {media.length>0&&<div className="em-grid">{media.map(m=><button type="button" key={m.id} onClick={()=>setVals({...vals,[f.path]:m.url})} title={m.name}><img src={m.url} alt=""/></button>)}</div>}
    </>}
    <button type="button" className="em-reset" onClick={()=>post([{path:f.path,reset:true}])}>Kembalikan bawaan</button>
   </div>)}
   <input ref={fileRef} type="file" accept="image/*" hidden onChange={e=>{upload(e.target.files[0]);e.target.value=''}}/>
   <div className="em-act"><button className="go" disabled={busy} onClick={save}>{busy?'Menyimpan…':'Simpan'}</button><button onClick={()=>setPop(null)}>Batal</button></div>
  </div>}
 </div>;
}
