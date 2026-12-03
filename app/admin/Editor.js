'use client';
import {useState} from 'react';
import {slugify,strip,seoChecks,abVariant,seoFor} from '../../lib/util';
import {norm,toLocal,fromLocal,fmtAt} from './api';
import Rich from './Rich';
import Builder from './Builder';

const NAMES={post:'Post',page:'Page',landing:'Landing Page'};
export default function Editor({item,onSave,onCancel,openPicker,role}){
 const [x,setX]=useState(()=>norm(item)),[tk,setTk]=useState(!!item.id),[rk,setRk]=useState(0);
 const set=(k,v)=>setX(o=>({...o,[k]:v})),ss=(k,v)=>setX(o=>({...o,seo:{...o.seo,[k]:v}})),sab=(k,v)=>setX(o=>({...o,seo:{...o.seo,ab:{...o.seo.ab,[k]:v}}}));
 const ch=seoChecks(x),sc=ch.filter(a=>a[0]).length,col=sc>=7?'#00a32a':sc>=4?'#dba617':'#d63638',site=typeof location!=='undefined'?location.host:'';
 const st=x.seo.title||x.title,landing=x.type==='landing',live=abVariant(x);
 const pick=cb=>openPicker(cb);
 const restore=v=>{if(!confirm('Pulihkan versi '+fmtAt(v.at)+'? Isi sekarang akan diganti (klik Simpan untuk menerapkan; versi sekarang tetap tersimpan di riwayat).'))return;
  setX(o=>({...o,title:v.title??o.title,content:v.content??o.content,excerpt:v.excerpt??o.excerpt,sections:v.sections??o.sections,seo:v.seo?{...o.seo,...v.seo}:o.seo,image:v.image??o.image}));setRk(rk+1)};
 const pv=x.id&&<a className="b s pv" href={'/'+x.slug+'?preview=1'} target="_blank" rel="noopener">Preview ↗</a>;
 return <><h1>{x.id?'Edit':'Tambah'} {NAMES[x.type]}<button className="b s" onClick={onCancel}>← Kembali</button></h1><div className="ed"><div>
 <input className="big" placeholder="Judul" value={x.title} onChange={e=>{set('title',e.target.value);if(!tk)set('slug',slugify(e.target.value))}}/>
 <label>Slug (URL)</label><input value={x.slug} onChange={e=>{setTk(true);set('slug',slugify(e.target.value))}}/>
 {landing
  ?<Builder key={rk} sections={x.sections} onChange={v=>set('sections',v)} pick={pick} locked={!!x.lock} onLock={v=>set('lock',v)} canUnlock={role==='admin'||role==='editor'}/>
  :<><label>Konten</label><Rich key={rk} value={x.content} onChange={v=>set('content',v)} onImage={pick}/></>}
 <label>Excerpt (ringkasan{landing?' — dipakai pencarian & meta cadangan':''})</label><textarea value={x.excerpt} onChange={e=>set('excerpt',e.target.value)}/></div>
 <div>
 <div className="bx"><h3>Publish</h3><div>
  <select value={x.status} disabled={role==='contributor'} onChange={e=>set('status',e.target.value)}><option value="draft">Draft</option><option value="publish">Published</option><option value="scheduled">Terjadwal (tayang otomatis)</option></select>{role==='contributor'&&<small style={{display:'block'}}>Kontributor hanya bisa menyimpan draft; editor yang mem-publish.</small>}
  {x.status==='scheduled'&&<><label>Tayang pada</label><input type="datetime-local" value={toLocal(x.publishAt)} onChange={e=>set('publishAt',fromLocal(e.target.value))}/></>}
  {x.status!=='draft'&&<><label>Turun tayang otomatis (opsional, untuk campaign)</label><input type="datetime-local" value={toLocal(x.unpublishAt)} onChange={e=>set('unpublishAt',fromLocal(e.target.value))}/></>}
  <label>Tanggal tampil</label><input type="date" value={x.date} onChange={e=>set('date',e.target.value)}/>
  <button className="b" onClick={()=>onSave(x)}>{x.status==='publish'?'Update / Publish':x.status==='scheduled'?'Simpan Jadwal':'Simpan Draft'}</button>{x.id&&<> {pv}</>}
  {x.updatedAt&&<p style={{margin:'10px 0 0'}}><small>Terakhir disimpan: {fmtAt(x.updatedAt)}</small></p>}</div></div>
 {x.type==='post'&&<div className="bx"><h3>Kategori & Tampil</h3><div><label>Kategori (pisahkan koma)</label><input value={x.category} onChange={e=>set('category',e.target.value)} placeholder="mis. Cashback"/>
  <label><input type="checkbox" style={{width:'auto'}} checked={!!x.news} onChange={e=>set('news',e.target.checked)}/> Tampilkan di bagian Berita beranda</label>
  <label>Tanggal acara (muncul di kalender Upcoming Events)</label><input type="date" value={x.eventDate||''} onChange={e=>set('eventDate',e.target.value)}/>
  {x.eventDate&&<small>Hapus tanggal untuk mengeluarkan dari kalender.</small>}</div></div>}
 <div className="bx"><h3>Featured Image</h3><div><div style={{display:'flex',gap:8}}><input value={x.image} onChange={e=>set('image',e.target.value)} placeholder="https://… atau pilih dari Media"/><button type="button" className="b s" style={{alignSelf:'flex-start',marginTop:3,whiteSpace:'nowrap'}} onClick={()=>pick(u=>set('image',u))}>Pilih…</button></div>{x.image&&<img src={x.image} alt="" style={{maxWidth:'100%'}}/>}</div></div>
 <div className="bx"><h3>SEO</h3><div><label>Focus keyphrase</label><input value={x.seo.keyphrase} onChange={e=>ss('keyphrase',e.target.value)}/>
 <label>SEO title</label><input value={x.seo.title} onChange={e=>ss('title',e.target.value)} placeholder={x.title}/>
 <label>Meta description</label><textarea style={{minHeight:70}} value={x.seo.meta} onChange={e=>ss('meta',e.target.value)}/>
 <label>Gambar share (OG, opsional — default: featured image)</label><input value={x.seo.og||''} onChange={e=>ss('og',e.target.value)} placeholder="https://…"/>
 <label><input type="checkbox" style={{width:'auto'}} checked={!!x.seo.noindex} onChange={e=>ss('noindex',e.target.checked)}/> Jangan diindeks Google (noindex)</label>
 <div className="snip"><i>{site}/{x.slug}</i><b>{st||'Judul'}</b><p>{x.seo.meta||x.excerpt}</p></div>
 <p>Skor SEO: {sc}/{ch.length}</p><div className="bar"><i style={{width:sc/ch.length*100+'%',background:col}}/></div>
 <ul style={{paddingLeft:18}}>{ch.map(([o,l])=><li key={l} className={o?'ok':'bad'}>{o?'✔':'✖'} {l}</li>)}</ul></div></div>
 <div className="bx"><h3>A/B Test Metadata SEO</h3><div>
  <label><input type="checkbox" style={{width:'auto'}} checked={!!x.seo.ab.on} onChange={e=>sab('on',e.target.checked)}/> Aktifkan varian B (judul & deskripsi Google)</label>
  {x.seo.ab.on&&<><p style={{margin:'0 0 6px'}}><small>Varian A = SEO title & meta di atas. Varian B = di bawah ini.</small></p>
  <label>Varian B — SEO title</label><input value={x.seo.ab.title} onChange={e=>sab('title',e.target.value)}/>
  <label>Varian B — Meta description</label><textarea style={{minHeight:60}} value={x.seo.ab.meta} onChange={e=>sab('meta',e.target.value)}/>
  <label>Mode</label><select value={x.seo.ab.mode} onChange={e=>sab('mode',e.target.value)}><option value="rotate">Bergantian tiap 7 hari (A lalu B)</option><option value="A">Kunci varian A</option><option value="B">Kunci varian B</option></select>
  {x.seo.ab.mode==='rotate'&&<><label>Mulai rotasi</label><input type="date" value={x.seo.ab.start} onChange={e=>sab('start',e.target.value)}/></>}
  <p style={{margin:0}}>Varian tayang sekarang: <b>{live}</b> — <small>{seoFor(x).title}</small></p>
  <p><small>Bandingkan CTR tiap varian di Google Search Console (filter halaman ini, per minggu). Ubah langsung di sini, tanpa deploy ulang.</small></p></>}</div></div>
 {!!x.versions?.length&&<div className="bx"><h3>Riwayat Versi ({x.versions.length})</h3><div>{x.versions.map((v,i)=><div key={i} className="ver"><span><b>{fmtAt(v.at)}</b><br/><small>{(v.title||'').slice(0,40)} · {strip(v.content||JSON.stringify(v.sections||'')).trim().split(/\s+/).length} kata</small></span><button className="b s" onClick={()=>restore(v)}>Pulihkan</button></div>)}<small>Setiap kali disimpan, versi sebelumnya otomatis tercatat (8 terakhir).</small></div></div>}
 </div></div></>}
