'use client';
import {useState} from 'react';
export default function Settings({settings,onSave}){
 const [s,setS]=useState({ga:'',gtm:'',pixel:'',marquee:'',embedHosts:'',chatOn:true,chatGreeting:'',chatFallback:'',...settings});
 const F=(k,l,ph,hint)=><><label>{l}</label><input value={s[k]||''} placeholder={ph} onChange={e=>setS({...s,[k]:e.target.value})}/>{hint&&<small style={{display:'block',margin:'-6px 0 10px'}}>{hint}</small>}</>;
 return <><h1>Pengaturan & Tracking</h1><div className="cols">
  <div className="bx"><h3>Analytics & Tracking</h3><div>
   <p style={{marginTop:0}}>Isi ID saja — script dipasang otomatis di seluruh halaman publik (tidak di /admin dan tidak saat preview). Kosongkan untuk menonaktifkan.</p>
   {F('ga','Google Analytics 4 — Measurement ID','G-XXXXXXXXXX')}
   {F('gtm','Google Tag Manager — Container ID','GTM-XXXXXXX','Pakai GTM bila tag lain (TikTok pixel, Google Ads, dll.) dikelola dari sana.')}
   {F('pixel','Meta (Facebook) Pixel ID','1234567890123456')}
   <button className="b" onClick={()=>onSave(s)}>Simpan Pengaturan</button></div></div>
  <div className="bx"><h3>Konten Global</h3><div>
   <p style={{marginTop:0}}>Teks berjalan, menu, footer, dan isi halaman depan kini diedit lewat menu <b>Halaman Depan & Situs</b> atau tombol <b>Mode Edit</b> di situs.</p>
   {F('embedHosts','Domain embed yang diizinkan (section “Embed aplikasi”)','kalkulator.banksampoerna.com, app.contoh.com','Pisahkan dengan koma. Kosong = semua domain https diizinkan. Disarankan diisi.')}
   <button className="b" onClick={()=>onSave(s)}>Simpan Pengaturan</button></div></div>
  <div className="bx"><h3>Chatbot & Pencarian</h3><div>
   <label><input type="checkbox" style={{width:'auto'}} checked={s.chatOn!==false} onChange={e=>setS({...s,chatOn:e.target.checked})}/> Tampilkan widget chatbot di situs</label>
   {F('chatGreeting','Sapaan pembuka chatbot','Halo! Tanyakan apa saja seputar Sampoerna Mobile Banking.')}
   <label>Jawaban bila pertanyaan tidak ditemukan</label><textarea style={{minHeight:70}} value={s.chatFallback||''} placeholder="Maaf, aku belum menemukan jawabannya. Coba kata kunci lain atau hubungi kami." onChange={e=>setS({...s,chatFallback:e.target.value})}/>
   <small>Kosongkan untuk memakai teks bawaan. Isi jawaban dikelola di menu FAQ & Chatbot.</small><br/><br/>
   <button className="b" onClick={()=>onSave(s)}>Simpan Pengaturan</button></div></div></div></>}
