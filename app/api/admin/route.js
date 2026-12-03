import crypto from 'crypto';
import {get,set} from '../../../lib/db';
import {me,can,login,issue,hashPw,checkPw,pub,audit,sameOrigin,cookieOpts,ROLES,createReset,findReset,dropResets,sendReset,endSession} from '../../../lib/auth';
import {checkCaptcha} from '../../../lib/captcha';import {verifyTotp,newSecret,otpauth,seal,open as unseal} from '../../../lib/totp';import QRCode from 'qrcode';
import {slugify} from '../../../lib/util';import {normPath} from '../../../lib/redirects';
import {cleanHtml,cleanSections,safeUrl} from '../../../lib/sanitize';
import {defAt} from '../../../lib/siteSchema';import {cleanValue,getSite} from '../../../lib/siteData';
import {revalidatePath} from 'next/cache';
import {NextResponse as R} from 'next/server';
const RESERVED=['admin','api','faq','sitemap.xml','robots.txt','kategori','_next'];
const E=(m,s=400)=>R.json({error:m},{status:s});
const VER_KEYS=['title','content','excerpt','sections','seo','image','status'],MAXV=8;
// ID tracking dipakai langsung di snippet script → whitelist ketat supaya tidak bisa disisipi kode.
const IDS={ga:/^G-[A-Z0-9]{4,14}$/,gtm:/^GTM-[A-Z0-9]{4,10}$/,pixel:/^\d{8,20}$/};
// resource → izin minimal untuk membaca / menulis
const ACL={content:['content','content'],faqs:['faq','faq'],logs:['faq','faq'],media:['content','media'],settings:['*','*'],stats:['content','*'],users:['*','*'],audit:['*','*'],redirects:['redirects','redirects'],site:['publish','publish']};
const emailOk=e=>/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e)||e==='admin';
const pwOk=p=>typeof p==='string'&&p.length>=10&&/[a-z]/i.test(p)&&/\d/.test(p);

async function GETi(req){
 const u=await me();if(!u)return E('Unauthorized',401);
 const r=new URL(req.url).searchParams.get('r');
 if(r==='me')return R.json(pub(u));
 if(process.env.MFA_REQUIRED==='1'&&!u.totp?.on)return E('MFA wajib diaktifkan dulu (menu Akun Saya).',403);
 if(!ACL[r])return R.json([]);
 if(!can(u,ACL[r][0]))return R.json(r==='settings'?{}:[]);
 if(r==='site')return R.json(await getSite());
 let d=await get(r);if(r==='users')d=d.map(pub);
 return R.json(d);
}
async function POSTi(req){
 if(!sameOrigin(req))return E('Origin tidak diizinkan',403);
 let b;try{b=await req.json()}catch{return E('Bad request')}
 if(b.r==='login'){
  if(!checkCaptcha(b.cap,b.capa))return E('Kode CAPTCHA salah atau kedaluwarsa. Coba lagi.',400);
  const x=await login(b.email,b.pw,b.otp);if(x.need_otp)return R.json({need_otp:1});if(x.error)return E(x.error,x.locked?429:x.busy?409:401);
  const res=R.json({ok:1,user:pub(x.user)});res.cookies.set('adm',x.token,cookieOpts);return res;
 }
 if(b.r==='forgot'){
  if(!checkCaptcha(b.cap,b.capa))return E('Kode CAPTCHA salah atau kedaluwarsa. Coba lagi.',400);
  const x=await createReset(b.email);
  if(x?.limited)return E('Terlalu banyak permintaan. Coba lagi beberapa menit lagi.',429);
  if(x?.token){const h=req.headers.get('host'),proto=req.headers.get('x-forwarded-proto')||(process.env.NODE_ENV==='production'?'https':'http');await sendReset(x.user,(process.env.SITE_URL||`${proto}://${h}`).replace(/\/$/,'')+'/admin?reset='+x.token)}
  return R.json({ok:1}); // jawaban selalu sama: tidak membocorkan email mana yang terdaftar
 }
 if(b.r==='reset'){
  const t=await findReset(b.token);if(!t)return E('Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru.');
  if(!pwOk(b.new))return E('Password minimal 10 karakter dan mengandung huruf & angka');
  const users=await get('users');
  await set('users',users.map(x=>x.id===t.id?{...x,hash:hashPw(b.new),weak:false,ver:(x.ver||1)+1}:x));await dropResets(t.id);await endSession(t);await audit(t,'reset_done','');
  return R.json({ok:1});
 }
 if(b.r==='logout'){const u=await me();if(u){await endSession(u);await audit(u,'logout','')}const res=R.json({ok:1});res.cookies.set('adm','',{path:'/',maxAge:0});return res}
 const u=await me();if(!u)return E('Unauthorized',401);
 if(process.env.MFA_REQUIRED==='1'&&!u.totp?.on&&!['passwd','mfa'].includes(b.r))return E('MFA wajib diaktifkan dulu (menu Akun Saya).',403);

 // MFA (TOTP) — pengaturan akun sendiri
 if(b.r==='mfa'){
  const users=await get('users'),me2=users.find(x=>x.id===u.id);
  if(b.op==='begin'){
   if(me2.totp?.on)return E('MFA sudah aktif');
   const secret=newSecret(),uri=otpauth(me2.email,secret);me2.totp={on:false,secret:seal(secret)};await set('users',users);
   return R.json({ok:1,secret,uri,qr:await QRCode.toString(uri,{type:'svg',margin:1,width:180})});
  }
  if(b.op==='confirm'){
   if(!me2.totp?.secret||me2.totp.on)return E('Mulai pengaturan MFA dulu');
   const st=verifyTotp(unseal(me2.totp.secret),b.code,0);if(st<0)return E('Kode salah. Cek jam perangkat & coba kode terbaru.');
   const rec=Array.from({length:8},()=>crypto.randomBytes(5).toString('hex').toUpperCase());
   me2.totp={on:true,secret:me2.totp.secret,last:st,rec:rec.map(c=>crypto.createHash('sha256').update(c).digest('hex'))};
   await set('users',users);await audit(u,'mfa_enable','');return R.json({ok:1,recovery:rec});
  }
  if(b.op==='disable'){
   if(process.env.MFA_REQUIRED==='1')return E('MFA diwajibkan oleh kebijakan dan tidak bisa dimatikan.');
   if(!me2.totp?.on)return E('MFA belum aktif');
   if(!checkPw(b.pw,me2.hash))return E('Password salah');
   const st=verifyTotp(unseal(me2.totp.secret),b.code,me2.totp.last||0);if(st<0)return E('Kode MFA salah');
   delete me2.totp;await set('users',users);await audit(u,'mfa_disable','');return R.json({ok:1});
  }
  return E('Bad request');
 }

 // ganti password sendiri
 if(b.r==='passwd'){
  const users=await get('users'),me2=users.find(x=>x.id===u.id);
  if(!checkPw(b.old,me2.hash))return E('Password lama salah');
  if(!pwOk(b.new))return E('Password baru minimal 10 karakter dan mengandung huruf & angka');
  me2.hash=hashPw(b.new);me2.ver=(me2.ver||1)+1;me2.weak=false;await set('users',users);await audit(u,'password_change','');
  const res=R.json({ok:1});res.cookies.set('adm',issue(me2,u._sid),cookieOpts);return res;
 }
 if(!ACL[b.r])return E('Bad request');
 if(!can(u,ACL[b.r][1]))return E('Tidak punya izin untuk aksi ini',403);
 if(b.r==='stats')return E('Bad request');

 if(b.r==='settings'){
  const s={};for(const k of Object.keys(IDS)){const v=String(b.item?.[k]||'').trim();if(v&&!IDS[k].test(v))return E(`Format ${k.toUpperCase()} ID tidak valid`);s[k]=v}
  s.marquee=String(b.item?.marquee||'').slice(0,300);
  const hosts=String(b.item?.embedHosts||'').split(/[\s,]+/).filter(Boolean);if(hosts.some(h=>!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(h)))return E('Domain embed tidak valid (contoh: kalkulator.banksampoerna.com)');
  s.embedHosts=hosts.join(', ');s.chatOn=b.item?.chatOn!==false;s.chatGreeting=String(b.item?.chatGreeting||'').slice(0,200);s.chatFallback=String(b.item?.chatFallback||'').slice(0,300);
  await set('settings',s);await audit(u,'settings_update','');revalidatePath('/','layout');return R.json({ok:1,item:s});
 }

 if(b.r==='site'){
  // Edit isi situs (Halaman Depan, menu, footer…): hanya nilai per-field; struktur terkunci di kode.
  const ov={...await get('site')},ops=Array.isArray(b.ops)?b.ops.slice(0,300):[];let n=0;
  const drop=p=>Object.keys(ov).forEach(k=>{if(k===p||k.startsWith(p+'.'))delete ov[k]});
  for(const o of ops){
   const def=defAt(o?.path);if(!def)return E('Jalur konten tidak valid: '+String(o?.path).slice(0,60));
   if(o.reset){drop(o.path);n++;continue}
   if(def.t==='list'){if(def.fixed)return E('Daftar ini berjumlah tetap');drop(o.path);ov[o.path]=cleanValue(def,o.value)}
   else if(def.t==='group'){drop(o.path);ov[o.path]=cleanValue(def,o.value)}
   else{const cv=cleanValue(def,o.value);if(['image','link','video'].includes(def.t)&&String(o.value??'').trim()&&!cv)return E(def.t==='video'?'Video harus tautan https YouTube':'Tautan/URL tidak valid (gunakan https:// atau /halaman)');ov[o.path]=cv}
   n++;
  }
  await set('site',ov);await audit(u,'site_update',ops.map(o=>o.path+(o.reset?' (reset)':'')).slice(0,6).join(', ')+(ops.length>6?' …':''));revalidatePath('/','layout');
  return R.json({ok:1,n,site:await getSite()});
 }

 if(b.r==='users'){
  const users=await get('users');
  if(b.mfaReset){const t=users.find(x=>x.id===b.mfaReset);if(!t)return E('User tidak ditemukan');delete t.totp;t.ver=(t.ver||1)+1;await set('users',users);await endSession(t);await audit(u,'mfa_reset',t.email);return R.json({ok:1})}
  if(b.del){
   const t=users.find(x=>x.id===b.del);if(!t)return E('User tidak ditemukan');
   if(t.id===u.id)return E('Tidak bisa menghapus akun sendiri');
   if(t.role==='admin'&&users.filter(x=>x.role==='admin'&&x.active!==false).length<2)return E('Harus tersisa minimal 1 admin aktif');
   await set('users',users.filter(x=>x.id!==b.del));await audit(u,'user_delete',t.email);return R.json({ok:1});
  }
  const it=b.item||{},email=String(it.email||'').trim().toLowerCase(),name=String(it.name||'').trim().slice(0,60);
  if(!name||!emailOk(email))return E('Nama dan email valid wajib diisi');
  if(!ROLES[it.role])return E('Role tidak valid');
  const old=it.id?users.find(x=>x.id===it.id):null;
  if(it.id&&!old)return E('User tidak ditemukan');
  if(users.some(x=>x.email===email&&x.id!==old?.id))return E('Email sudah dipakai');
  const active=it.active!==false;
  if(old&&old.role==='admin'&&(it.role!=='admin'||!active)&&users.filter(x=>x.role==='admin'&&x.active!==false).length<2)return E('Harus tersisa minimal 1 admin aktif');
  if(old&&old.id===u.id&&!active)return E('Tidak bisa menonaktifkan akun sendiri');
  let nu;
  if(old){nu={...old,name,email,role:it.role,active};
   if(it.pw){if(!pwOk(it.pw))return E('Password minimal 10 karakter dan mengandung huruf & angka');nu.hash=hashPw(it.pw);nu.weak=false;nu.ver=(old.ver||1)+1}
   else if(old.role!==it.role||old.active===false!==!active)nu.ver=(old.ver||1)+1; // role/status berubah → sesi lama dicabut
  }else{
   if(!pwOk(it.pw))return E('Password awal minimal 10 karakter dan mengandung huruf & angka');
   nu={id:crypto.randomUUID().slice(0,8),name,email,role:it.role,active,hash:hashPw(it.pw),ver:1,at:new Date().toISOString()};
  }
  await set('users',old?users.map(x=>x.id===nu.id?nu:x):[...users,nu]);if(old&&nu.ver!==old.ver)await endSession(nu);await audit(u,old?'user_update':'user_create',`${email} (${it.role}${active?'':', nonaktif'})`);
  return R.json({ok:1,item:pub(nu)});
 }

 if(b.r==='redirects'){
  const list=await get('redirects');
  if(b.del){await set('redirects',list.filter(x=>x.id!==b.del));await audit(u,'redirect_delete',b.del);return R.json({ok:1})}
  const rows=b.bulk?b.bulk:[b.item];const out=[...list];let n=0;const bad=[];
  for(const x of rows){
   const from=normPath(x?.from),to=String(x?.to||'').trim();
   const dest=/^https:\/\//i.test(to)?safeUrl(to):safeUrl(to.startsWith('/')?to:'/'+to);
   if(!x?.from||!dest||from==='/'||RESERVED.includes(from.slice(1).split('/')[0])||normPath(dest)===from){bad.push(String(x?.from||'').slice(0,60));continue}
   const i=out.findIndex(r=>normPath(r.from)===from);
   const rec={id:(x.id&&out.find(r=>r.id===x.id)?x.id:i>=0?out[i].id:crypto.randomUUID().slice(0,8)),from,to:dest,code:x.code===302?302:301,on:x.on!==false,note:String(x.note||'').slice(0,80)};
   i>=0?out[i]=rec:out.unshift(rec);n++;
  }
  if(!n&&bad.length)return E('Aturan tidak valid: '+bad.slice(0,3).join(', '));
  await set('redirects',out.slice(0,2000));await audit(u,'redirect_save',`${n} aturan`);revalidatePath('/','layout');
  return R.json({ok:1,saved:n,skipped:bad.length});
 }

 const list=await get(b.r);let it=null;
 if(b.clear)await set(b.r,[]);
 else if(b.del){
  if(b.r==='content'){if(!can(u,'delete'))return E('Tidak punya izin menghapus',403)}
  const t=list.find(x=>x.id===b.del);
  if(b.r==='media'&&t?.kind==='upload')await set('media:'+b.del,'');
  await set(b.r,list.filter(x=>x.id!==b.del));await audit(u,b.r+'_delete',t?.title||t?.name||t?.question||b.del);
 }else{
  it={...b.item};it.id=it.id||crypto.randomUUID();
  if(b.r==='media'){it={id:it.id,kind:'url',name:String(it.name||'gambar').slice(0,80),url:safeUrl(it.url),at:it.at||new Date().toISOString()};if(!/^https?:\/\//i.test(it.url))return E('URL gambar harus https://')}
  if(b.r==='content'){
   let s=slugify(it.slug||it.title);if(!s||RESERVED.includes(s))return E('Slug tidak valid / dipakai sistem');
   let n=s,i=2;while(list.some(x=>x.slug===n&&x.id!==it.id))n=s+'-'+i++;it.slug=n;
   if(!['post','page','landing'].includes(it.type))return E('Tipe konten tidak valid');
   if(!['draft','publish','scheduled'].includes(it.status))it.status='draft';
   const old=list.find(x=>x.id===it.id);
   if(it.status!=='draft'&&!can(u,'publish'))it.status='draft';
   if(u.role==='contributor'&&old&&(old.authorId!==u.id||old.status!=='draft'))return E('Kontributor hanya bisa mengedit draft miliknya sendiri',403);
   if(old&&old.status!=='draft'&&!can(u,'publish'))return E('Tidak punya izin',403);
   if(it.status==='scheduled'&&!it.publishAt)return E('Isi tanggal & jam tayang untuk status Terjadwal');
   // sanitasi (OWASP A05): HTML & URL dibersihkan sebelum disimpan
   it.content=cleanHtml(it.content);it.sections=it.type==='landing'?cleanSections(it.sections):[];
   // Susunan terkunci (template): hanya isi section yang boleh berubah; membuka kunci butuh izin publish.
   if(it.type==='landing'){
    const wasLock=!!old?.lock;it.lock=can(u,'publish')?!!it.lock:wasLock;
    if(wasLock&&it.lock){const sig=a=>(a||[]).map(x=>x.id+':'+x.type).join('|');if(sig(old.sections)!==sig(it.sections))return E('Susunan halaman ini terkunci (template). Hanya isi section yang bisa diubah.')}
   }else delete it.lock;
   it.title=String(it.title||'').slice(0,200);it.excerpt=String(it.excerpt||'').slice(0,600);it.image=safeUrl(it.image,{data:false});
   if(it.seo){it.seo.og=safeUrl(it.seo.og);if(it.seo.ab)it.seo.ab={on:!!it.seo.ab.on,title:String(it.seo.ab.title||'').slice(0,120),meta:String(it.seo.ab.meta||'').slice(0,300),mode:['A','B','rotate'].includes(it.seo.ab.mode)?it.seo.ab.mode:'rotate',start:String(it.seo.ab.start||'').slice(0,10)}}
   const now=new Date().toISOString();it.updatedAt=now;
   if(!old){it.authorId=u.id;it.authorName=u.name}else{it.authorId=old.authorId;it.authorName=old.authorName}
   // Versioning sederhana: simpan snapshot versi sebelumnya bila ada perubahan isi.
   it.versions=old?.versions||[];
   if(old&&VER_KEYS.some(k=>JSON.stringify(old[k]??null)!==JSON.stringify(it[k]??null)))
    it.versions=[{at:old.updatedAt||now,...Object.fromEntries(VER_KEYS.map(k=>[k,old[k]]))},...it.versions].slice(0,MAXV);
   // Ganti slug → otomatis buat redirect dari slug lama (jaga ranking SEO)
   if(old&&old.slug!==it.slug&&old.status!=='draft'){const rl=await get('redirects'),from=normPath('/'+old.slug);
    if(!rl.some(r=>normPath(r.from)===from))await set('redirects',[{id:crypto.randomUUID().slice(0,8),from,to:'/'+it.slug,code:301,on:true,note:'otomatis: slug diubah'},...rl])}
   const was=old?.status,st=it.status;
   await audit(u,!old?'content_create':was!==st?(st==='publish'?'content_publish':st==='scheduled'?'content_schedule':'content_unpublish'):'content_update',`${it.type}: ${it.title}`);
  }else{await audit(u,b.r+'_save',it.title||it.name||it.question||it.id)}
  const k=list.findIndex(x=>x.id===it.id);k<0?list.unshift(it):list[k]=it;await set(b.r,list);
 }
 revalidatePath('/','layout');return R.json({ok:1,item:it});
}

// Penanganan error terpusat: detail teknis tidak pernah dikirim ke browser (checklist #23, #24).
const safe=fn=>async req=>{try{return await fn(req)}catch(e){const id=Math.random().toString(36).slice(2,8).toUpperCase();console.error('[SMB-ERR '+id+']',e?.stack||e);return R.json({error:'Terjadi kesalahan pada server. Kode: E500-'+id+'. Hubungi administrator bila berlanjut.'},{status:500})}};
export const GET=safe(GETi);
export const POST=safe(POSTi);
