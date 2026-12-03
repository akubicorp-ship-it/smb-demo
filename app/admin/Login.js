'use client';
import {useEffect,useState} from 'react';
import {call} from './api';

// Login + Lupa password + Atur password baru (dari tautan email). Tampilan form login tidak berubah.
export default function Login({logo,onDone,notice}){
 const [cap,setCap]=useState(null),[capa,setCapa]=useState(''),[otp,setOtp]=useState(''),[needOtp,setNeedOtp]=useState(false);
 const [mode,setMode]=useState('login'),[em,setEm]=useState(''),[pw,setPw]=useState(''),[pw2,setPw2]=useState(''),[msg,setMsg]=useState(''),[ok,setOk]=useState(''),[tok,setTok]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{const t=new URLSearchParams(location.search).get('reset');if(t){setTok(t);setMode('reset')}},[]);
 const head=<h3><img src={logo} alt="Sampoerna Mobile Banking" style={{height:38,display:'block',margin:'4px 0'}}/>{mode==='login'?'Masuk CMS':mode==='forgot'?'Lupa Password':'Atur Password Baru'}</h3>;
 const loadCap=async()=>{setCapa('');try{setCap(await (await fetch('/api/captcha',{cache:'no-store'})).json())}catch{}};
 useEffect(()=>{if(mode!=='reset')loadCap()},[mode]);
 const to=m=>{setMode(m);setMsg('');setOk('');setNeedOtp(false);setOtp('')};
 const submit=async e=>{
  e.preventDefault();setMsg('');setOk('');setBusy(true);
  try{
   if(mode==='login'){const x=await call('login',{r:'login',email:em,pw,otp,cap:cap?.token,capa});if(x.ok){setPw('');setOtp('');onDone()}else if(x.need_otp){setNeedOtp(true);setMsg('');loadCap()}else{setMsg(x.error||'Gagal masuk');loadCap()}}
   else if(mode==='forgot'){const x=await call('login',{r:'forgot',email:em,cap:cap?.token,capa});loadCap();if(x.ok)setOk('Jika email terdaftar, tautan untuk mengatur password baru sudah dikirim (berlaku 30 menit). Cek juga folder spam. Belum menerima? Hubungi Admin CMS.');else setMsg(x.error||'Gagal')}
   else{if(pw!==pw2){setMsg('Ulangi password tidak sama');setBusy(false);return}
    const x=await call('login',{r:'reset',token:tok,new:pw});
    if(x.ok){history.replaceState(null,'','/admin');setPw('');setPw2('');setMode('login');setOk('Password berhasil diganti. Silakan masuk.')}else setMsg(x.error||'Gagal')}
  }catch{setMsg('Gagal terhubung ke server')}
  setBusy(false);
 };
 return <div className="adm" style={{justifyContent:'center',alignItems:'center'}}><form className="bx" style={{width:340}} onSubmit={submit}>{head}<div>
  {mode!=='reset'&&<input type="text" autoComplete="off" placeholder="Email" value={em} onChange={e=>setEm(e.target.value)} autoFocus={!needOtp} readOnly={needOtp}/>}
  {mode==='login'&&<input type="password" autoComplete="new-password" placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)} readOnly={needOtp}/>}
  {mode==='login'&&needOtp&&<><small style={{display:'block',marginBottom:4}}>Masukkan kode 6 digit dari aplikasi authenticator (atau kode pemulihan).</small><input type="text" inputMode="numeric" autoComplete="one-time-code" placeholder="Kode MFA" value={otp} onChange={e=>setOtp(e.target.value)} autoFocus/></>}
  {mode!=='reset'&&cap&&!cap.off&&<div className="capt"><div dangerouslySetInnerHTML={{__html:cap.svg}}/><button type="button" className="lnk" onClick={loadCap} title="Ganti gambar">↻ Ganti</button><input type="text" inputMode="numeric" autoComplete="off" placeholder="Ketik 5 angka pada gambar" value={capa} onChange={e=>setCapa(e.target.value)}/></div>}
  {mode==='reset'&&<><small style={{display:'block',marginBottom:6}}>Min. 10 karakter, mengandung huruf &amp; angka.</small><input type="password" autoComplete="new-password" placeholder="Password baru" value={pw} onChange={e=>setPw(e.target.value)} autoFocus/><input type="password" autoComplete="new-password" placeholder="Ulangi password baru" value={pw2} onChange={e=>setPw2(e.target.value)}/></>}
  <button className="b" disabled={busy}>{mode==='login'?'Masuk':mode==='forgot'?'Kirim tautan reset':'Simpan password'}</button>
  {mode==='login'&&<> <button type="button" className="lnk" onClick={()=>to('forgot')}>Lupa password?</button></>}
  {mode!=='login'&&<> <button type="button" className="lnk" onClick={()=>to('login')}>← Kembali masuk</button></>}
  {notice&&mode==='login'&&!ok&&!msg&&<p className="bad">{notice}</p>}
  {ok&&<p className="ok">{ok}</p>}{msg&&<p className="bad">{msg}</p>}
  {mode==='login'&&<small>Pertama kali? Email <b>admin</b>, password = <code>ADMIN_PASSWORD</code> di .env.local.</small>}
 </div></form></div>;
};
