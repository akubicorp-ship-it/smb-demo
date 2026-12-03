// Autentikasi & RBAC CMS: user + role di database, password di-hash (scrypt), sesi bertanda tangan (HMAC) & kedaluwarsa,
// pembatasan percobaan login, dan audit log. Pengganti password tunggal versi awal.
import crypto from 'crypto';import {cookies,headers} from 'next/headers';import {get,set} from './db';
import {verifyTotp,open as unseal} from './totp';
const SECRET=()=>process.env.AUTH_SECRET||process.env.ADMIN_PASSWORD||'admin123';
export const SESSION_SEC=12*3600;
export const IDLE_MS=Number(process.env.IDLE_MINUTES||10)*60000;      // logout otomatis bila tidak aktif (checklist #15)
export const COOLDOWN_MS=Number(process.env.LOGOUT_COOLDOWN_MINUTES||5)*60000; // jeda login ulang bila sesi sebelumnya tidak di-logout (#16, #19)
export const MAX_FAIL=3;                                               // kunci akun setelah 3x salah berturut-turut (#13)
const getSess=async()=>{const x=await get('sess');return Array.isArray(x)?{}:x};
export const ROLES={admin:'Admin',editor:'Editor',contributor:'Kontributor'};
export {ROLE_INFO} from './roles';
const PERMS={admin:['*'],editor:['content','publish','delete','media','faq','redirects'],contributor:['content','media']};
export const can=(u,a)=>!!u&&!!PERMS[u.role]&&(PERMS[u.role].includes('*')||PERMS[u.role].includes(a));

const b64=b=>Buffer.from(b).toString('base64url');
const mac=p=>crypto.createHmac('sha256',SECRET()).update(p).digest('base64url');
const eq=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y)};
export const hashPw=(pw)=>{const s=crypto.randomBytes(16).toString('hex');return 's1$'+s+'$'+crypto.scryptSync(pw,s,32).toString('hex')};
export const checkPw=(pw,h)=>{const [v,s,x]=String(h||'').split('$');return v==='s1'&&!!s&&!!x&&eq(crypto.scryptSync(String(pw),s,32).toString('hex'),x)};
export const pub=u=>({id:u.id,name:u.name,email:u.email,role:u.role,active:u.active!==false,at:u.at,last:u.last,weak:!!u.weak,mfa:!!u.totp?.on,mfaRequired:process.env.MFA_REQUIRED==='1'});
export const issue=(u,sid)=>{const p=b64(JSON.stringify({uid:u.id,ver:u.ver||1,sid,exp:Date.now()+SESSION_SEC*1000}));return p+'.'+mac(p)};

export async function me(){
 try{
  const t=cookies().get('adm')?.value;if(!t)return null;
  const [p,sig]=t.split('.');if(!p||!sig||!eq(sig,mac(p)))return null;
  const d=JSON.parse(Buffer.from(p,'base64url').toString());if(!d.exp||d.exp<Date.now())return null;
  const u=(await get('users')).find(x=>x.id===d.uid);
  if(!(u&&u.active!==false&&(u.ver||1)===d.ver&&d.sid))return null;
  // Satu sesi per user + idle timeout: sesi dicatat di key 'sess' (terpisah dari data user supaya tidak saling menimpa).
  const ss=await getSess(),c=ss[u.id];
  if(!c||c.sid!==d.sid||c.out||Date.now()-c.seen>IDLE_MS)return null;
  if(Date.now()-c.seen>15000){ss[u.id]={...c,seen:Date.now()};await set('sess',ss)}
  return {...u,_sid:d.sid};
 }catch{return null}
}
export const ok=me; // kompatibel: truthy bila sudah login (sekarang async → pakai await)

export const ip=()=>{try{return(headers().get('x-forwarded-for')||'').split(',')[0].trim()||'local'}catch{return 'local'}};
const F=globalThis.__fails||(globalThis.__fails=new Map());
export async function audit(u,action,detail=''){
 try{const l=await get('audit');
  await set('audit',[{id:crypto.randomUUID().slice(0,8),at:new Date().toISOString(),uid:u?.id||'',name:u?.name||u?.email||'-',role:u?.role||'',action,detail:String(detail).slice(0,200),ip:ip()},...l].slice(0,600));
 }catch{}
}
async function alertHook(text){const U=process.env.ALERT_WEBHOOK_URL;if(!U)return;try{await fetch(U,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:'[SMB CMS] '+text})})}catch{}}

// Pemulihan darurat (admin lupa password & tidak ada admin lain): isi ADMIN_RECOVER_PASSWORD di .env.local lalu restart server.
// Password admin utama di-reset ke nilai itu SEKALI (ditandai hash-nya). Setelah masuk: hapus variabel tsb & ganti password.
async function envRecovery(users){
 const RP=process.env.ADMIN_RECOVER_PASSWORD;if(!RP||RP.length<8||!users.length)return;
 const a=users.find(x=>x.email===(process.env.ADMIN_EMAIL||'admin').toLowerCase())||users.find(x=>x.role==='admin');if(!a)return;
 const mark=crypto.createHash('sha256').update(RP).digest('hex').slice(0,16);if(a.recov===mark)return;
 const nu={...a,hash:hashPw(RP),ver:(a.ver||1)+1,weak:true,active:true,recov:mark};
 await set('users',users.map(x=>x.id===a.id?nu:x));await audit(nu,'admin_recovery','Password admin direset lewat ADMIN_RECOVER_PASSWORD');alertHook(`Password admin "${a.email}" direset lewat ADMIN_RECOVER_PASSWORD.`);
}

// Lupa password: tautan sekali pakai (berlaku 30 menit), hanya hash token yang disimpan.
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const FG=globalThis.__forgot||(globalThis.__forgot=new Map());
export async function createReset(email){
 email=String(email||'').trim().toLowerCase();const k=ip(),f=(FG.get(k)||[]).filter(t=>t>Date.now()-15*60000);
 if(f.length>=5)return {limited:1};FG.set(k,[...f,Date.now()]);
 const users=await get('users'),u=users.find(x=>x.email===email&&x.active!==false);if(!u)return null;
 const raw=crypto.randomBytes(32).toString('hex'),now=Date.now();
 const list=(await get('resets')).filter(r=>r.exp>now&&r.uid!==u.id).slice(0,50);
 await set('resets',[...list,{h:sha(raw),uid:u.id,exp:now+30*60000}]);
 await audit(u,'reset_requested','');return {token:raw,user:u};
}
export async function findReset(token){
 const h=sha(String(token||''));const r=(await get('resets')).find(x=>x.h===h&&x.exp>Date.now());if(!r)return null;
 const u=(await get('users')).find(x=>x.id===r.uid&&x.active!==false);return u||null;
}
export async function dropResets(uid){await set('resets',(await get('resets')).filter(r=>r.uid!==uid))}
// Kirim email via Resend (RESEND_API_KEY + MAIL_FROM). Tanpa itu: tautan dikirim ke ALERT_WEBHOOK_URL (kanal admin).
export async function sendReset(u,link){
 const to=u.email==='admin'?process.env.ADMIN_RECOVERY_EMAIL:u.email;
 const text=`Halo ${u.name},\n\nAda permintaan reset password CMS Sampoerna Mobile Banking.\nBuka tautan ini (berlaku 30 menit, sekali pakai):\n${link}\n\nJika bukan kamu yang meminta, abaikan email ini.`;
 if(process.env.RESEND_API_KEY&&process.env.MAIL_FROM&&to&&/@/.test(to)){
  try{const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.MAIL_FROM,to:[to],subject:'Reset password CMS Sampoerna Mobile Banking',text})});if(r.ok)return 'email'}catch{}
 }
 if(process.env.ALERT_WEBHOOK_URL){await alertHook(`Permintaan reset password untuk ${u.email} (${u.name}). Tautan (30 menit): ${link}`);return 'webhook'}
 return '';
}

export async function endSession(u){const ss=await getSess();if(ss[u.id]){ss[u.id]={...ss[u.id],out:true};await set('sess',ss)}}

export async function login(email,pw,otp){
 email=String(email||'').trim().toLowerCase();pw=String(pw||'');
 const key=ip()+'|'+email,f=F.get(key)||{n:0,until:0},fe=F.get('e|'+email)||{n:0,until:0};
 if(fe.until>Date.now()&&email)return {error:`Akun terkunci karena terlalu banyak percobaan gagal. Coba lagi ${Math.ceil((fe.until-Date.now())/60000)} menit lagi.`,locked:1};
 if(f.until>Date.now())return {error:`Terlalu banyak percobaan gagal. Coba lagi ${Math.ceil((f.until-Date.now())/60000)} menit lagi.`,locked:1};
 let users=await get('users');
 await envRecovery(users);users=await get('users');
 let u=users.find(x=>x.email===email);
 // Bootstrap: belum ada user → admin pertama dibuat dari ADMIN_PASSWORD (email: admin)
 const boot=process.env.ADMIN_PASSWORD||'admin123',bootEmail=(process.env.ADMIN_EMAIL||'admin').toLowerCase();
 if(!users.length&&(email===bootEmail||email==='')&&eq(pw,boot)){
  u={id:crypto.randomUUID().slice(0,8),name:'Administrator',email:bootEmail,role:'admin',hash:hashPw(pw),ver:1,active:true,at:new Date().toISOString(),weak:pw==='admin123'||pw.length<10};
  users=[u];await set('users',users);await audit(u,'user_bootstrap','Admin pertama dibuat dari ADMIN_PASSWORD');
 }
 const fail=async why=>{
  for(const [k,x] of [[key,f],['e|'+email,fe]]){x.n++;if(x.n>=MAX_FAIL){x.until=Date.now()+15*60000;x.n=0;await audit(null,'login_locked',email);alertHook(`Akun "${email}" terkunci 15 menit dari ${ip()} (${MAX_FAIL}x gagal).`)}F.set(k,x)}
  await audit(null,'login_fail',email+(why?' ('+why+')':''));
  return {error:'Email atau password salah'};
 };
 if(!u||u.active===false||!checkPw(pw,u.hash)){
  if(!u)crypto.scryptSync(pw,'x',32); // samakan waktu respons
  return fail('');
 }
 // MFA (TOTP / kode pemulihan)
 let tot=u.totp;
 if(tot?.on){
  if(!otp)return {need_otp:1};
  const st=verifyTotp(unseal(tot.secret),otp,tot.last||0);
  if(st>0)u={...u,totp:{...tot,last:st}};
  else{const h=crypto.createHash('sha256').update(String(otp).trim().toUpperCase()).digest('hex'),i=(tot.rec||[]).indexOf(h);
   if(i<0)return fail('otp');
   u={...u,totp:{...tot,rec:tot.rec.filter((_,j)=>j!==i)}};await audit(u,'mfa_recovery_used','')}
 }
 // Sesi sebelumnya masih aktif / tidak di-logout normal → jeda (cooldown)
 const ss=await getSess(),prev=ss[u.id];
 if(prev&&!prev.out&&Date.now()-prev.seen<COOLDOWN_MS)return {error:`Akun ini masih aktif di browser/perangkat lain. Keluar (logout) dari sesi tersebut, atau coba lagi dalam ${Math.ceil((COOLDOWN_MS-(Date.now()-prev.seen))/60000)} menit.`,busy:1};
 F.delete(key);F.delete('e|'+email);u={...u,last:new Date().toISOString()};
 const sid=crypto.randomUUID();ss[u.id]={sid,seen:Date.now(),out:false};await set('sess',ss);
 await set('users',users.map(x=>x.id===u.id?u:x));await audit(u,'login','');
 return {token:issue(u,sid),user:u};
}
// Perlindungan CSRF: request tulis harus berasal dari origin yang sama.
export const sameOrigin=req=>{const o=req.headers.get('origin');if(!o)return true;try{return new URL(o).host===req.headers.get('host')}catch{return false}};
export const cookieOpts={httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',maxAge:SESSION_SEC};
