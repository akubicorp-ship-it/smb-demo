'use client';
// Tahap 1: form "Halaman Depan & Situs" — mengedit isi tiap section beranda, menu, dan footer. Struktur/layout terkunci.
import {useEffect,useState} from 'react';
import {call} from './api';
import {Field} from './Builder';
import {SITE_FIELDS,SITE_GROUPS} from '../../lib/siteSchema';

// Ubah perbedaan form → daftar operasi per-field (daftar yang berubah jumlahnya diganti utuh)
function diff(def,path,a,b,out){
 if(def.t==='list'){
  if(!(a?.length)&&!(b?.length))return;
  if(def.fixed||(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length)){(b||[]).forEach((it,i)=>def.of.forEach(f=>diff(f,`${path}.${i}.${f.k}`,a?.[i]?.[f.k],it?.[f.k],out)));return}
  out.push({path,value:b});return;
 }
 if(def.t==='group'){def.of.forEach(f=>diff(f,`${path}.${f.k}`,a?.[f.k],b?.[f.k],out));return}
 const n=v=>v==null||v===false?'':v;
 if(n(a)!==n(b))out.push({path,value:b});
}
export default function SiteEditor({openPicker,setMsg,initial}){
 const [site,setSite]=useState(null),[orig,setOrig]=useState(null),[g,setG]=useState(initial&&SITE_GROUPS.some(x=>x[0]===initial)?initial:'header');
 const load=async()=>{const s=await call('site');setSite(s);setOrig(structuredClone(s))};
 useEffect(()=>{load()},[]);
 if(!site)return <p>Memuat…</p>;
 const grp=SITE_GROUPS.find(x=>x[0]===g),defs=grp[2].map(k=>SITE_FIELDS.find(f=>f.k===k));
 const ops=[];SITE_FIELDS.forEach(f=>diff(f,f.k,orig[f.k],site[f.k],ops));
 const save=async()=>{const x=await call('site',{r:'site',ops});if(x.error)return setMsg('⚠ '+x.error);setMsg('Tersimpan ✓ — langsung tampil di situs');setSite(x.site);setOrig(structuredClone(x.site))};
 const reset=async(k)=>{if(!confirm('Kembalikan bagian ini ke isi bawaan (desain awal)? Perubahanmu di bagian ini akan hilang.'))return;const x=await call('site',{r:'site',ops:[{path:k,reset:true}]});if(x.error)return setMsg('⚠ '+x.error);setMsg('Dikembalikan ke bawaan ✓');setSite(x.site);setOrig(structuredClone(x.site))};
 return <><h1>Halaman Depan & Situs<button className="b s" onClick={()=>window.open('/','_blank')}>Lihat Situs ↗</button></h1>
 <div className="bx"><h3>Cara kerja</h3><div><p style={{margin:0}}>Di sini kamu mengubah <b>isi</b> beranda, menu, dan footer: teks, gambar, link, dan video. Susunan halaman (tata letak, warna, font) terkunci agar tampilan tetap konsisten dan tidak rusak di mobile. Mau edit langsung di tampilan situs? Buka situs lalu klik <b>✎ Mode Edit</b>.</p></div></div>
 <div className="tabs-h">{SITE_GROUPS.map(([k,l])=><button key={k} className={'b s'+(g===k?' on':'')} onClick={()=>setG(k)}>{l}</button>)}</div>
 {defs.map(f=><div key={f.k} className="bx"><h3>{f.l}</h3><div>
  {f.k==='hero'&&<p style={{marginTop:0}}>Sediakan sampai <b>6 slide</b>. Slide 1–5 memakai komposisi desain sekarang (ganti gambar/teks layernya). Untuk banner baru cukup pilih <b>Mode: Gambar tunggal</b>, upload gambar desktop (1920×800 px) dan opsional gambar mobile (480×450 px), lalu isi link. Slide 6 masih kosong dan siap dipakai.</p>}
  <Field f={f.t==='group'?{...f,l:' '}:f} v={site[f.k]} set={v=>setSite({...site,[f.k]:v})} pick={openPicker}/>
  <p><button className="b s" onClick={()=>reset(f.k)}>Kembalikan ke bawaan</button></p></div></div>)}
 <div className="savebar"><button className="b" disabled={!ops.length} onClick={save}>{ops.length?`Simpan Perubahan (${ops.length})`:'Tidak ada perubahan'}</button></div></>}
