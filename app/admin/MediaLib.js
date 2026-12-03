'use client';
import {useRef,useState} from 'react';
import {call,kb} from './api';
const read=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});
// Kompres di browser supaya ≤ ~850KB (batas penyimpanan database).
export async function pack(file){
 if(file.type==='image/gif'){const d=await read(file);if(d.length>850000)throw new Error('GIF terlalu besar (maks ±600KB)');return d}
 const bmp=await createImageBitmap(file);let max=1600,q=.86;
 for(let i=0;i<8;i++){
  const s=Math.min(1,max/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);
  c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  const d=c.toDataURL('image/webp',q);if(d.length<=850000)return d;
  q-=.1;if(q<.5){q=.8;max*=.75}
 }
 throw new Error('Tidak bisa dikompres cukup kecil');
}
export function useUpload(reload,setMsg){
 return async files=>{
  for(const f of files){
   if(!/^image\//.test(f.type)){setMsg('⚠ '+f.name+' bukan gambar');continue}
   try{const data=await pack(f);const r=await fetch('/api/media',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.name,data})});const j=await r.json();
    setMsg(j.error?'⚠ '+j.error:'Terunggah: '+f.name+' ✓')}catch(e){setMsg('⚠ '+f.name+': '+e.message)}
  }
  reload();
 };
}
function Add({reload,setMsg}){
 const [u,setU]=useState('');
 return <div style={{display:'flex',gap:8}}><input placeholder="…atau tempel URL gambar (https://…)" value={u} onChange={e=>setU(e.target.value)}/>
  <button className="b s" style={{alignSelf:'flex-start',marginTop:3}} onClick={async()=>{if(!/^https?:\/\//.test(u))return setMsg('⚠ URL harus diawali https://');await call('media',{r:'media',item:{kind:'url',name:u.split('/').pop().slice(0,60)||'gambar',url:u,at:new Date().toISOString()}});setU('');reload()}}>Tambah URL</button></div>
}
export function Library({media,reload,msg,setMsg}){
 const f=useRef(null),up=useUpload(reload,setMsg);
 const abs=u=>u.startsWith('/')?location.origin+u:u;
 return <><h1>Media<button className="b s" onClick={()=>f.current.click()}>Unggah Gambar</button></h1>
  <input ref={f} type="file" accept="image/*" multiple hidden onChange={e=>{up([...e.target.files]);e.target.value=''}}/>
  <div className="bx"><h3>Pustaka Media ({media.length})</h3><div>
   <p style={{marginTop:0}}>Gambar diunggah otomatis dikompres dan bisa dipakai di artikel, halaman, dan landing page. Dukungan JPG, PNG, WebP, GIF.</p><Add reload={reload} setMsg={setMsg}/>
   <div className="mgrid">{media.map(m=><div key={m.id} className="mitem"><img src={m.url} alt={m.name} loading="lazy"/><b title={m.name}>{m.name}</b><small>{m.kind==='upload'?kb(m.size||0):'URL luar'}</small>
    <div><button className="b s" onClick={()=>{navigator.clipboard?.writeText(abs(m.url));setMsg('URL disalin ✓')}}>Salin URL</button><button className="b d" onClick={async()=>{if(confirm('Hapus gambar ini dari pustaka? (halaman yang memakainya akan kehilangan gambar)')){await call('media',{r:'media',del:m.id});reload()}}}>Hapus</button></div></div>)}
    {!media.length&&<p>Belum ada gambar.</p>}</div></div></div></>}
export function Picker({media,reload,onPick,onClose,setMsg}){
 const f=useRef(null),up=useUpload(reload,setMsg);
 return <div className="modal" onClick={onClose}><div className="modal-in" onClick={e=>e.stopPropagation()}>
  <div className="modal-h"><b>Pilih gambar</b><span><button className="b s" onClick={()=>f.current.click()}>Unggah baru</button> <button className="b d" onClick={onClose}>Tutup ✕</button></span></div>
  <input ref={f} type="file" accept="image/*" multiple hidden onChange={e=>{up([...e.target.files]);e.target.value=''}}/>
  <Add reload={reload} setMsg={setMsg}/>
  <div className="mgrid sm">{media.map(m=><button key={m.id} type="button" className="mitem pick" onClick={()=>onPick(m.url)}><img src={m.url} alt={m.name}/><small>{m.name}</small></button>)}{!media.length&&<p>Pustaka kosong — unggah gambar dulu.</p>}</div>
 </div></div>}
