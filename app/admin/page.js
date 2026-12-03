'use client';
import {useEffect,useState} from 'react';
import {LOGO} from '../../lib/site';
import {statusLabel} from '../../lib/util';
import {call,blank} from './api';
import Editor from './Editor';
import Dash from './Dash';
import Settings from './Settings';
import {Library,Picker} from './MediaLib';
import Users from './Users';
import Audit from './Audit';
import Redirects from './Redirects';
import Guide from './Guide';
import Login from './Login';
import SiteEditor from './SiteEditor';

export default function Admin(){
 const [auth,setAuth]=useState(null),[v,setV]=useState('dash'),[d,setD]=useState({content:[],faqs:[],logs:[],media:[],settings:{},stats:{},users:[],audit:[],redirects:[]}),[me,setMe]=useState(null),[em,setEm]=useState(''),[picker,setPicker]=useState(null),[ed,setEd]=useState(null),[msg,setMsg]=useState(''),[nav,setNav]=useState(false),[dk,setDk]=useState(0),[draft,setDraft]=useState(null),[pw,setPw]=useState('');
 const load=async()=>{try{
  const who=await call('me');if(!who||who.error)throw 401;
  const R=['content','faqs','logs','media','settings','stats','users','audit','redirects'],X=await Promise.all(R.map(r=>call(r)));
  const A=x=>Array.isArray(x)?x:[],O=x=>x&&!x.error&&!Array.isArray(x)?x:{};
  setD({content:A(X[0]),faqs:A(X[1]),logs:A(X[2]),media:A(X[3]),settings:O(X[4]),stats:O(X[5]),users:A(X[6]),audit:A(X[7]),redirects:A(X[8])});setMe(who);setAuth(true)}catch{setAuth(false)}};
 useEffect(()=>{load()},[]);
 const [boot,setBoot]=useState(false),[idleMsg,setIdleMsg]=useState('');
 // Logout otomatis bila tidak ada aktivitas 10 menit (server juga memaksa). Heartbeat menjaga sesi tetap hidup selama pengguna aktif mengetik/mengedit.
 useEffect(()=>{
  if(auth!==true)return;let t,act=false;
  const out=async()=>{try{await call('login',{r:'logout'})}catch{}setIdleMsg('Sesi berakhir karena tidak ada aktivitas 10 menit. Silakan masuk lagi.');setAuth(false);setMe(null)};
  const reset=()=>{act=true;clearTimeout(t);t=setTimeout(out,10*60000)};
  const ev=['mousemove','keydown','click','scroll','touchstart'];ev.forEach(e=>addEventListener(e,reset,{passive:true}));reset();
  const hb=setInterval(()=>{if(act){act=false;call('me').catch(()=>{setAuth(false)})}},4*60000);
  return()=>{clearTimeout(t);clearInterval(hb);ev.forEach(e=>removeEventListener(e,reset))};
 },[auth]);
 useEffect(()=>{if(auth===true&&me?.mfaRequired&&!me.mfa)setV('account')},[auth,me]);
 useEffect(()=>{if(auth!==true||boot)return;setBoot(true);const q=new URLSearchParams(location.search),e=q.get('edit'),vv=q.get('v');if(vv)setV(vv);if(e){const c=d.content.find(x=>x.id===e);if(c)setEd(c)}},[auth,d]);
 const save=async(r,item)=>{const x=await call(r,{r,item});if(x.error){setMsg('⚠ '+x.error);return null}setMsg('Tersimpan ✓');await load();return x.item};
 const del=async(r,id)=>{if(confirm('Hapus permanen?')){await call(r,{r,del:id});load()}};
 const go=x=>{setV(x);setEd(null);setNav(false);setMsg('')};
 if(auth===null)return <p style={{padding:20}}>Memuat…</p>;
 if(!auth)return <Login logo={LOGO} notice={idleMsg} onDone={()=>{setMsg('');setIdleMsg('');load()}}/>;
 const posts=d.content.filter(c=>c.type==='post'),pages=d.content.filter(c=>c.type==='page'),lands=d.content.filter(c=>c.type==='landing');
 const Item=([k,l])=><button key={k} className={v===k?'on':''} onClick={()=>go(k)}>{l}</button>;
 const role=me?.role,isAdmin=role==='admin',canPub=role==='admin'||role==='editor',canFaq=canPub,canRed=canPub;
 const own=x=>canPub||(x.authorId===me?.id&&x.status==='draft');
 const Sep=({t})=><span className="sep">{t}</span>;
 return <div className="adm"><aside className={nav?'open':''}><button className="top" onClick={()=>setNav(!nav)}>☰</button><h2><span className="lg"><img src={LOGO} alt="Sampoerna Mobile Banking"/></span><small>Content Management</small></h2><nav>
 {[['dash','Dashboard'],['post','Posts'],['page','Pages'],['landing','Landing Pages']].map(Item)}{canPub&&Item(['site','Halaman Depan & Situs'])}{Item(['media','Media'])}
 {canFaq&&<Sep t="Chatbot & SEO"/>}{canFaq&&[['faq','FAQ & Chatbot'],['logs',`Pertanyaan Belum Terjawab (${d.logs.length})`]].map(Item)}{canRed&&Item(['redirects','Redirect URL'])}
 {isAdmin&&<Sep t="Sistem"/>}{isAdmin&&[['settings','Pengaturan & Tracking'],['users','Pengguna & Role'],['audit','Audit Log']].map(Item)}
 <Sep t="Bantuan"/>{[['guide','Panduan CMS'],['account','Akun Saya']].map(Item)}
 </nav>
 <div className="sb-foot"><button className="vs" onClick={()=>window.open('/','_blank')}>Lihat Situs ↗</button>
 <div className="who"><span className="av" aria-hidden>{(me?.name||'?')[0]}</span><span className="wn"><b>{me?.name}</b><small>{({admin:'Admin',editor:'Editor',contributor:'Kontributor'})[role]}</small></span><button className="out" title="Keluar dari CMS" onClick={async()=>{await call('login',{r:'logout'});setAuth(false);setMe(null)}}>Keluar</button></div></div></aside>
 <main>{msg&&<div className="bx"><div>{msg}</div></div>}
 {ed?<Editor key={(ed.id||'new')+(ed.updatedAt||'')} item={ed} role={role} openPicker={cb=>setPicker({cb})} onCancel={()=>setEd(null)} onSave={async x=>{const s=await save('content',x);if(s)setEd(s)}}/>:
 v==='dash'?<Dash d={d} me={me} posts={posts} pages={pages} go={go} setEd={setEd} save={save}/>:
 v==='media'?<Library media={d.media} reload={load} msg={msg} setMsg={setMsg}/>:
 v==='site'&&canPub?<SiteEditor openPicker={cb=>setPicker({cb})} setMsg={setMsg} initial={new URLSearchParams(location.search).get('sec')}/>:
 v==='guide'?<Guide role={role}/>:
 v==='account'?<Users mode="account" me={me} setMsg={setMsg} reload={load}/>:
 v==='users'&&isAdmin?<Users mode="admin" me={me} users={d.users} reload={load} setMsg={setMsg}/>:
 v==='audit'&&isAdmin?<Audit audit={d.audit}/>:
 v==='redirects'&&canRed?<Redirects rules={d.redirects} reload={load} setMsg={setMsg}/>:
 v==='settings'&&isAdmin?<Settings key={JSON.stringify(d.settings)} settings={d.settings} onSave={s=>save('settings',s)}/>:
 v==='post'||v==='page'||v==='landing'?<List t={v} canPub={canPub} own={own} items={v==='post'?posts:v==='page'?pages:lands} onNew={()=>setEd(blank(v))} onEdit={setEd} onDel={id=>del('content',id)} onToggle={x=>save('content',{...x,status:x.status==='publish'?'draft':'publish'})}/>:
 v==='faq'?<Faqs key={dk} faqs={d.faqs} draft={draft} onSave={async f=>{if(await save('faqs',f)){setDraft(null);setDk(dk+1)}}} onDel={id=>del('faqs',id)}/>:
 <Logs logs={d.logs} onFaq={q=>{setDraft({question:q,answer:'',keywords:[],link:'',active:true});setDk(dk+1);go('faq');setDraft({question:q,answer:'',keywords:[],link:'',active:true})}} onDel={id=>del('logs',id)} onClear={async()=>{await call('logs',{r:'logs',clear:1});load()}}/>}
 </main>{picker&&<Picker media={d.media} reload={load} setMsg={setMsg} onClose={()=>setPicker(null)} onPick={u=>{picker.cb(u);setPicker(null)}}/>}</div>}

function List({t,items,canPub,own,onNew,onEdit,onDel,onToggle}){
 return <><h1>{t==='post'?'Posts':t==='landing'?'Landing Pages':'Pages'}<button className="b s" onClick={onNew}>Tambah Baru</button></h1><div className="bx"><table className="lst"><thead><tr><th>Judul</th><th>Slug</th><th>SEO</th><th>Status</th><th></th></tr></thead><tbody>
 {items.map(x=><tr key={x.id}><td>{own(x)?<a href="#" onClick={e=>{e.preventDefault();onEdit(x)}}><b>{x.title}</b></a>:<b>{x.title}</b>}{x.authorName&&<><br/><small>oleh {x.authorName}</small></>}</td><td className="slug" title={"/"+x.slug}>/{x.slug}</td><td className={'seo '+(x.seo?.keyphrase&&x.seo?.meta?'ok':'bad')}>{x.seo?.keyphrase?'● '+x.seo.keyphrase:'○ belum diisi'}</td><td className="st">{statusLabel(x)}</td>
 <td className="acts"><div>{own(x)&&<button className="b s" onClick={()=>onEdit(x)}>Edit</button>} {canPub&&<button className="b s" onClick={()=>onToggle(x)}>{x.status==='publish'?'Unpublish':'Publish'}</button>}<a className="b s pv" href={'/'+x.slug+'?preview=1'} target="_blank" rel="noopener">Preview ↗</a>{canPub&&<button className="b d" onClick={()=>onDel(x.id)}>Hapus</button>}</div></td></tr>)}</tbody></table></div></>}

function Faqs({faqs,draft,onSave,onDel}){
 const [f,setF]=useState(draft||{question:'',answer:'',keywords:[],link:'',active:true}),[kw,setKw]=useState((draft?.keywords||[]).join(', ')),[q,setQ]=useState(''),[a,setA]=useState(null);
 const edit=x=>{setF(x);setKw((x.keywords||[]).join(', '));scrollTo(0,0)};
 return <><h1>FAQ & Chatbot</h1><div className="cols"><div className="bx"><h3>{f.id?'Edit FAQ':'Tambah FAQ'}</h3><div>
 <label>Pertanyaan</label><input value={f.question} onChange={e=>setF({...f,question:e.target.value})}/>
 <label>Jawaban</label><textarea value={f.answer} onChange={e=>setF({...f,answer:e.target.value})}/>
 <label>Keywords / sinonim (pisahkan koma)</label><input value={kw} onChange={e=>setKw(e.target.value)} placeholder="download, unduh, install"/>
 <label>Link tindak lanjut (opsional)</label><input value={f.link||''} onChange={e=>setF({...f,link:e.target.value})}/>
 <label><input type="checkbox" style={{width:'auto'}} checked={f.active!==false} onChange={e=>setF({...f,active:e.target.checked})}/> Aktif</label><br/>
 <button className="b" onClick={()=>f.question&&f.answer&&onSave({...f,keywords:kw.split(',').map(s=>s.trim()).filter(Boolean)})}>Simpan FAQ</button></div></div>
 <div className="bx"><h3>Uji Chatbot / Search</h3><div><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Ketik pertanyaan user…"/><button className="b" onClick={async()=>setA(await(await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q})})).json())}>Tes</button>{a&&<p><b>Bot:</b> {a.answer}</p>}<small>Uji akan mencatat pertanyaan tak terjawab di Log.</small></div></div></div>
 <div className="bx"><h3>Knowledge Base ({faqs.length})</h3><table><tbody>{faqs.map(x=><tr key={x.id}><td><b>{x.question}</b><br/>{x.answer.slice(0,110)}…<br/><small>{(x.keywords||[]).join(', ')}</small></td><td>{x.active===false?'Nonaktif':'Aktif'}</td><td><button className="b s" onClick={()=>edit(x)}>Edit</button><button className="b d" onClick={()=>onDel(x.id)}>Hapus</button></td></tr>)}</tbody></table></div></>}

function Logs({logs,onFaq,onDel,onClear}){
 return <><h1>Pertanyaan Belum Terjawab<button className="b s" onClick={onClear}>Kosongkan</button></h1><div className="bx"><table><tbody>{logs.map(l=><tr key={l.id}><td>“{l.q}”<br/><small>{l.at?.slice(0,16).replace('T',' ')}</small></td><td><button className="b s" onClick={()=>onFaq(l.q)}>Jadikan FAQ</button><button className="b d" onClick={()=>onDel(l.id)}>Hapus</button></td></tr>)}{!logs.length&&<tr><td>Belum ada. 🎉</td></tr>}</tbody></table></div></>}
