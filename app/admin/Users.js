'use client';
import {useState} from 'react';
import {call,fmtAt} from './api';
import {ROLE_INFO} from '../../lib/roles';

const RN={admin:'Admin',editor:'Editor',contributor:'Kontributor'};
function Mfa({me,setMsg,reload}){
 const [st,setSt]=useState(null),[code,setCode]=useState(''),[pw,setPw]=useState(''),[rec,setRec]=useState(null);
 return <div className="bx"><h3>Autentikasi 2 Langkah (MFA)</h3><div>
  {rec?<><p className="ok"><b>MFA aktif.</b> Simpan kode pemulihan ini di tempat aman (tiap kode hanya bisa dipakai sekali; tidak akan ditampilkan lagi):</p><pre style={{background:'#f6f2f2',padding:10,borderRadius:6}}>{rec.join('\n')}</pre><button className="b" onClick={()=>{setRec(null);reload&&reload()}}>Sudah saya simpan</button></>
  :me.mfa?<><p className="ok">✔ MFA aktif untuk akunmu.</p><small>Untuk mematikan, masukkan password dan kode MFA saat ini.</small><input type="password" autoComplete="new-password" placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)}/><input inputMode="numeric" autoComplete="off" placeholder="Kode MFA 6 digit" value={code} onChange={e=>setCode(e.target.value)}/>
    <button className="b s" onClick={async()=>{const x=await call('mfa',{r:'mfa',op:'disable',pw,code});setMsg(x.error?'⚠ '+x.error:'MFA dimatikan');if(!x.error){setPw('');setCode('');reload&&reload()}}}>Matikan MFA</button></>
  :st?<><p>1. Pindai QR ini dengan Google Authenticator / Microsoft Authenticator (atau masukkan kunci manual).</p><div dangerouslySetInnerHTML={{__html:st.qr}} style={{width:180,background:'#fff'}}/><p><small>Kunci manual: <code>{st.secret}</code></small></p><p>2. Masukkan kode 6 digit yang muncul:</p><input inputMode="numeric" autoComplete="off" placeholder="000000" value={code} onChange={e=>setCode(e.target.value)}/>
    <button className="b" onClick={async()=>{const x=await call('mfa',{r:'mfa',op:'confirm',code});if(x.error)return setMsg('⚠ '+x.error);setRec(x.recovery);setSt(null);setCode('')}}>Aktifkan MFA</button></>
  :<><p>Tambahkan lapisan keamanan kedua saat login memakai aplikasi authenticator.{me.mfaRequired&&<> <b className="bad">MFA wajib untuk semua akun.</b></>}</p><button className="b" onClick={async()=>{const x=await call('mfa',{r:'mfa',op:'begin'});if(x.error)setMsg('⚠ '+x.error);else setSt(x)}}>Aktifkan MFA</button></>}
 </div></div>;
}
function Password({setMsg}){
 const [o,setO]=useState(''),[n,setN]=useState(''),[n2,setN2]=useState('');
 return <div className="bx"><h3>Ganti Password</h3><div>
  <label>Password lama</label><input type="password" autoComplete="new-password" value={o} onChange={e=>setO(e.target.value)}/>
  <label>Password baru (min. 10 karakter, huruf & angka)</label><input type="password" autoComplete="new-password" value={n} onChange={e=>setN(e.target.value)}/>
  <label>Ulangi password baru</label><input type="password" autoComplete="new-password" value={n2} onChange={e=>setN2(e.target.value)}/>
  <button className="b" onClick={async()=>{if(n!==n2)return setMsg('⚠ Ulangi password tidak sama');const x=await call('passwd',{r:'passwd',old:o,new:n});setMsg(x.error?'⚠ '+x.error:'Password diganti ✓');if(!x.error){setO('');setN('');setN2('')}}}>Simpan Password</button></div></div>;
}
export default function Users({mode,me,users=[],reload,setMsg}){
 const blank={name:'',email:'',role:'editor',pw:'',active:true};
 const [f,setF]=useState(blank);
 if(mode==='account')return <><h1>Akun Saya</h1><div className="cols"><div className="bx"><h3>Profil</h3><div><p><b>{me.name}</b><br/>{me.email}</p><p>Role: <b>{RN[me.role]}</b><br/><small>{ROLE_INFO[me.role]}</small></p>{me.weak&&<p className="bad">⚠ Password kamu masih password awal/lemah. Segera ganti.</p>}</div></div><Password setMsg={setMsg}/><Mfa me={me} setMsg={setMsg} reload={reload}/></div></>;
 const save=async()=>{const x=await call('users',{r:'users',item:f});if(x.error)return setMsg('⚠ '+x.error);setMsg('Pengguna tersimpan ✓');setF(blank);reload()};
 return <><h1>Pengguna & Role</h1><div className="cols"><div className="bx"><h3>{f.id?'Edit Pengguna':'Tambah Pengguna'}</h3><div>
  <label>Nama</label><input value={f.name} onChange={e=>setF({...f,name:e.target.value})}/>
  <label>Email (dipakai untuk login)</label><input value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
  <label>Role</label><select value={f.role} onChange={e=>setF({...f,role:e.target.value})}>{Object.entries(RN).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select><small style={{display:'block',margin:'-6px 0 10px'}}>{ROLE_INFO[f.role]}</small>
  <label>{f.id?'Password baru (kosongkan bila tidak diganti)':'Password awal (min. 10 karakter, huruf & angka)'}</label><input type="password" autoComplete="new-password" value={f.pw} onChange={e=>setF({...f,pw:e.target.value})}/>
  <label><input type="checkbox" style={{width:'auto'}} checked={f.active!==false} onChange={e=>setF({...f,active:e.target.checked})}/> Akun aktif</label><br/>
  <button className="b" onClick={save}>{f.id?'Simpan Perubahan':'Tambah Pengguna'}</button>{f.id&&<> <button className="b s" onClick={()=>setF(blank)}>Batal</button></>}
  <p><small>Mengubah role, password, atau menonaktifkan akun otomatis mengeluarkan sesi login pengguna tersebut.</small></p></div></div>
 <div className="bx"><h3>Hak Akses per Role</h3><div><table><tbody>{Object.entries(RN).map(([k,l])=><tr key={k}><td><b>{l}</b></td><td><small>{ROLE_INFO[k]}</small></td></tr>)}</tbody></table></div></div></div>
 <div className="bx"><h3>Daftar Pengguna ({users.length})</h3><table><thead><tr><th>Nama</th><th>Role</th><th>Login terakhir</th><th></th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td><b>{u.name}</b><br/><small>{u.email}</small></td><td>{RN[u.role]}{u.active===false&&<><br/><small className="bad">nonaktif</small></>}</td><td>{fmtAt(u.last)}</td>
  <td><button className="b s" onClick={()=>{setF({...u,pw:''});scrollTo(0,0)}}>Edit</button>{u.mfa&&<button className="b d" title="Reset MFA (jika perangkat pengguna hilang)" onClick={async()=>{if(!confirm('Reset MFA untuk '+u.email+'? Pengguna harus mengaktifkan ulang.'))return;const x=await call('users',{r:'users',mfaReset:u.id});setMsg(x.error?'⚠ '+x.error:'MFA direset');reload()}}>Reset MFA</button>}{u.id!==me.id&&<button className="b d" onClick={async()=>{if(!confirm('Hapus pengguna '+u.email+'?'))return;const x=await call('users',{r:'users',del:u.id});setMsg(x.error?'⚠ '+x.error:'Pengguna dihapus');reload()}}>Hapus</button>}</td></tr>)}</tbody></table></div></>}
