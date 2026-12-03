'use client';
import {useState} from 'react';
import {slugify,isLive,seoScore,statusLabel} from '../../lib/util';
import {blank,fmtAt} from './api';
const day=(n)=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
export default function Dash({d,me,posts,pages,go,setEd,save}){
 const [t,setT]=useState(''),[c,setC]=useState('');
 const all=d.content,now=Date.now();
 const live=all.filter(x=>isLive(x,now)),drafts=all.filter(x=>x.status==='draft'),sched=all.filter(x=>x.status==='scheduled'&&!isLive(x,now)),lands=all.filter(x=>x.type==='landing');
 const days=d.stats?.days||{},last7=[6,5,4,3,2,1,0].map(n=>{const k=day(n),m=days[k]||{};return {k,n:Object.values(m).reduce((a,b)=>a+b,0)}});
 const tot7=last7.reduce((a,b)=>a+b.n,0),max=Math.max(1,...last7.map(x=>x.n));
 const agg={};last7.forEach(({k})=>Object.entries(days[k]||{}).forEach(([p,n])=>agg[p]=(agg[p]||0)+n));
 const top=Object.entries(agg).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([p,n])=>({p,n,t:p==='/'?'Beranda':all.find(x=>'/'+x.slug===p)?.title||p}));
 const weak=live.map(x=>({x,s:seoScore(x)})).filter(a=>a.s[0]<6).sort((a,b)=>a.s[0]-b.s[0]).slice(0,5);
 const upcoming=all.filter(x=>(x.status==='scheduled'&&!isLive(x,now))||(x.unpublishAt&&new Date(x.unpublishAt)>now)).map(x=>x.status==='scheduled'&&!isLive(x,now)?{x,w:'Tayang',at:x.publishAt}:{x,w:'Turun tayang',at:x.unpublishAt}).sort((a,b)=>a.at.localeCompare(b.at)).slice(0,6);
 const recent=[...all].sort((a,b)=>(b.updatedAt||b.date||'').localeCompare(a.updatedAt||a.date||'')).slice(0,6);
 const admin=me?.role==='admin',day1=Date.now()-864e5;
 const fails=admin?d.audit.filter(a=>a.action==='login_fail'&&new Date(a.at)>day1).length:0,locks=admin?d.audit.filter(a=>a.action==='login_locked'&&new Date(a.at)>day1).length:0;
 const ch=d.stats?.chat||{},cs=[0,1,2,3,4,5,6].map(n=>ch[day(n)]||{a:0,u:0}),ca=cs.reduce((x,y)=>x+y.a,0),cu=cs.reduce((x,y)=>x+y.u,0);
 const S=(n,l,go2)=><button className="stat" onClick={go2}><b>{n}</b><span>{l}</span></button>;
 return <><h1>Dashboard</h1>
 <div className="bx"><h3>Selamat datang di CMS!</h3><div><p>Kelola artikel, halaman, landing page campaign, media, dan FAQ dari sini — tanpa developer.</p>
  <button className="b" onClick={()=>setEd(blank('post'))}>Tulis Post Baru</button> <button className="b" onClick={()=>setEd(blank('landing'))}>Buat Landing Page</button> <button className="b s" onClick={()=>setEd(blank('page'))}>Buat Page Baru</button> <button className="b s" onClick={()=>go('media')}>Media</button> <button className="b s" onClick={()=>go('faq')}>Kelola FAQ</button></div></div>
 {admin&&(me.weak||fails>=3||locks>0)&&<div className="bx warn"><h3>⚠ Peringatan Keamanan</h3><div>{me.weak&&<p>Password akunmu masih password awal/lemah. <a href="#" onClick={e=>{e.preventDefault();go('account')}}>Ganti sekarang</a>.</p>}{fails>=3&&<p>{fails} percobaan login gagal dalam 24 jam terakhir.</p>}{locks>0&&<p>{locks} akun sempat terkunci karena terlalu banyak percobaan login.</p>}<button className="b s" onClick={()=>go('audit')}>Lihat Audit Log</button></div></div>}
 <div className="stats">{S(live.length,'Tayang',()=>go('post'))}{S(drafts.length,'Draft',()=>go('post'))}{S(sched.length,'Terjadwal',()=>go('post'))}{S(lands.length,'Landing Page',()=>go('landing'))}{S(tot7,'Kunjungan 7 hari')}</div>
 <div className="cols">
  <div className="bx"><h3>Kunjungan 7 Hari Terakhir</h3><div><div className="spark">{last7.map(x=><div key={x.k} title={x.k+': '+x.n}><i style={{height:Math.max(3,x.n/max*100)+'%'}}/><small>{x.k.slice(8)}</small></div>)}</div>
   {top.length?<table><tbody>{top.map(r=><tr key={r.p}><td>{r.t}<br/><small>{r.p}</small></td><td style={{textAlign:'right'}}><b>{r.n}</b></td></tr>)}</tbody></table>:<p><small>Belum ada data kunjungan. Data terkumpul otomatis setelah situs dikunjungi (GA4/GTM/Pixel bisa diaktifkan di Pengaturan).</small></p>}</div></div>
  <div className="bx"><h3>Perlu Perhatian SEO</h3><div>{weak.map(({x,s})=><div key={x.id} className="row"><span><a href="#" onClick={e=>{e.preventDefault();setEd(x)}}><b>{x.title}</b></a><br/><small>Skor SEO {s[0]}/{s[1]}</small></span><button className="b s" onClick={()=>setEd(x)}>Perbaiki</button></div>)}{!weak.length&&<p>Semua konten tayang punya skor SEO baik 🎉</p>}</div></div>
  <div className="bx"><h3>Jadwal Tayang / Turun Tayang</h3><div>{upcoming.map(({x,w,at},i)=><div key={i} className="row"><span><b>{x.title}</b><br/><small>{w}: {fmtAt(at)}</small></span><button className="b s" onClick={()=>setEd(x)}>Edit</button></div>)}{!upcoming.length&&<p>Belum ada jadwal. Pilih status “Terjadwal” saat menyimpan konten.</p>}</div></div>
  <div className="bx"><h3>Aktivitas Terbaru</h3><div>{recent.map(x=><div key={x.id} className="row"><span><a href="#" onClick={e=>{e.preventDefault();setEd(x)}}><b>{x.title}</b></a><br/><small>{x.type==='post'?'Post':x.type==='landing'?'Landing':'Page'} · {statusLabel(x,now)} · {fmtAt(x.updatedAt)==='-'?x.date:fmtAt(x.updatedAt)}</small></span></div>)}</div></div></div>
 <div className="cols"><div className="bx"><h3>Sekilas</h3><div><p>📝 {posts.length} Post · 📄 {pages.length} Page · 🚀 {lands.length} Landing · ❓ {d.faqs.length} FAQ · 🖼 {d.media.length} Media</p><p>🕳 {d.logs.length} pertanyaan chatbot belum terjawab</p><p>💬 Chatbot 7 hari: {ca} terjawab · {cu} tidak ditemukan{ca+cu?` (${Math.round(ca/(ca+cu)*100)}% terjawab)`:''}</p></div></div>
 <div className="bx"><h3>Quick Draft</h3><div><input placeholder="Judul" value={t} onChange={e=>setT(e.target.value)}/><textarea placeholder="Isi artikel…" value={c} onChange={e=>setC(e.target.value)}/><button className="b" onClick={async()=>{if(t&&await save('content',{...blank('post'),title:t,slug:slugify(t),content:'<p>'+c+'</p>',excerpt:c.slice(0,150)})){setT('');setC('')}}}>Simpan Draft</button></div></div>
 <div className="bx"><h3>Pertanyaan chatbot terbaru</h3><div>{d.logs.slice(0,5).map(l=><p key={l.id}>“{l.q}”</p>)}{!d.logs.length&&<p>Belum ada.</p>}</div></div></div></>}
