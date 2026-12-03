'use client';
import {useState} from 'react';
import {call} from './api';
export default function Redirects({rules,reload,setMsg}){
 const [f,setF]=useState({from:'',to:'',code:301,note:''}),[bulk,setBulk]=useState('');
 const save=async()=>{const x=await call('redirects',{r:'redirects',item:f});if(x.error)return setMsg('⚠ '+x.error);setMsg('Redirect tersimpan ✓');setF({from:'',to:'',code:301,note:''});reload()};
 const imp=async()=>{
  const rows=bulk.split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#')).map(l=>{const [a,b]=l.split(/\s*(?:,|→|->|\t|\s{2,})\s*/);return {from:a,to:b,code:301}}).filter(x=>x.from&&x.to);
  if(!rows.length)return setMsg('⚠ Tidak ada baris valid. Format: /url-lama  /url-baru');
  const x=await call('redirects',{r:'redirects',bulk:rows});setMsg(x.error?'⚠ '+x.error:`${x.saved} redirect diimpor${x.skipped?`, ${x.skipped} dilewati (tidak valid)`:''} ✓`);if(!x.error){setBulk('');reload()}};
 return <><h1>Redirect URL</h1><div className="cols"><div className="bx"><h3>Tambah Redirect</h3><div>
  <p style={{marginTop:0}}>Mengalihkan alamat lama (mis. dari WordPress) ke alamat baru agar ranking Google tidak hilang. Slug yang diubah pada konten yang sudah tayang otomatis dibuatkan redirect.</p>
  <label>Dari (URL lama)</label><input value={f.from} placeholder="/2026/05/judul-lama" onChange={e=>setF({...f,from:e.target.value})}/>
  <label>Ke (URL baru)</label><input value={f.to} placeholder="/judul-baru atau https://…" onChange={e=>setF({...f,to:e.target.value})}/>
  <label>Jenis</label><select value={f.code} onChange={e=>setF({...f,code:+e.target.value})}><option value={301}>301 — Permanen (disarankan untuk SEO)</option><option value={302}>302 — Sementara</option></select>
  <label>Catatan (opsional)</label><input value={f.note} onChange={e=>setF({...f,note:e.target.value})}/>
  <button className="b" onClick={save}>Simpan Redirect</button></div></div>
 <div className="bx"><h3>Impor Massal (redirect mapping)</h3><div><p style={{marginTop:0}}>Satu baris satu aturan: <code>/url-lama  /url-baru</code> (pisah dengan spasi ganda, tab, koma, atau →). Baris berawalan # diabaikan.</p>
  <textarea style={{minHeight:150}} placeholder={'/2025/10/promo-lama  /promo-baru\n/kategori/berita/lama, /kategori/berita'} value={bulk} onChange={e=>setBulk(e.target.value)}/><button className="b" onClick={imp}>Impor</button></div></div></div>
 <div className="bx"><h3>Daftar Redirect ({rules.length})</h3><table><thead><tr><th>Dari</th><th>Ke</th><th>Jenis</th><th></th></tr></thead><tbody>{rules.map(r=><tr key={r.id}><td>{r.from}{r.note&&<><br/><small>{r.note}</small></>}</td><td>{r.to}</td><td>{r.code}</td><td><button className="b d" onClick={async()=>{await call('redirects',{r:'redirects',del:r.id});reload()}}>Hapus</button></td></tr>)}{!rules.length&&<tr><td colSpan="4">Belum ada redirect.</td></tr>}</tbody></table></div></>}
