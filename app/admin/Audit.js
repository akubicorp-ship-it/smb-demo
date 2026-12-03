'use client';
import {useState} from 'react';
import {fmtAt} from './api';
const L={login:'Login',login_fail:'Login GAGAL',login_locked:'Login TERKUNCI',logout:'Logout',user_bootstrap:'Admin pertama dibuat',user_create:'Tambah pengguna',user_update:'Ubah pengguna',user_delete:'Hapus pengguna',password_change:'Ganti password',settings_update:'Ubah pengaturan',content_create:'Buat konten',content_update:'Ubah konten',content_publish:'Publish konten',content_unpublish:'Unpublish konten',content_schedule:'Jadwalkan konten',content_delete:'Hapus konten',media_upload:'Unggah media',media_save:'Tambah media',media_delete:'Hapus media',faqs_save:'Simpan FAQ',faqs_delete:'Hapus FAQ',site_update:'Ubah isi situs',redirect_save:'Simpan redirect',redirect_delete:'Hapus redirect'};
export default function Audit({audit}){
 const [q,setQ]=useState(''),[f,setF]=useState('all');
 const rows=audit.filter(a=>(f==='all'||(f==='sec'?/^(login_|user_|password|settings)/.test(a.action):a.action.startsWith(f)))&&(!q||JSON.stringify(a).toLowerCase().includes(q.toLowerCase())));
 return <><h1>Audit Log</h1><div className="bx"><h3>Jejak Aktivitas ({audit.length} terakhir)</h3><div>
  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><input style={{maxWidth:280}} placeholder="Cari nama / aksi / detail…" value={q} onChange={e=>setQ(e.target.value)}/>
   <select style={{maxWidth:220}} value={f} onChange={e=>setF(e.target.value)}><option value="all">Semua aktivitas</option><option value="sec">Keamanan (login, pengguna, pengaturan)</option><option value="content">Konten</option><option value="media">Media</option><option value="redirect">Redirect</option></select></div>
  <p><small>Mencatat siapa, kapan, dan dari IP mana. Percobaan login gagal & penguncian akun juga tercatat (OWASP A09). Isi log tidak bisa diubah dari CMS.</small></p>
  <table><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aktivitas</th><th>Detail</th><th>IP</th></tr></thead><tbody>{rows.slice(0,200).map(a=><tr key={a.id}><td>{fmtAt(a.at)}</td><td>{a.name}<br/><small>{a.role}</small></td><td className={/fail|locked/.test(a.action)?'bad':''}><b>{L[a.action]||a.action}</b></td><td><small>{a.detail}</small></td><td><small>{a.ip}</small></td></tr>)}{!rows.length&&<tr><td colSpan="5">Tidak ada data.</td></tr>}</tbody></table></div></div></>}
