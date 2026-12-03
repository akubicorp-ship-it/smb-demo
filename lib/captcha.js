// CAPTCHA internal (tanpa layanan pihak ketiga): kode 5 digit digambar sebagai bentuk piksel (bukan teks) + noise,
// jawaban hanya ada di token bertanda tangan HMAC yang kedaluwarsa 5 menit dan hanya bisa dipakai sekali.
import crypto from 'crypto';
const SECRET=()=>process.env.AUTH_SECRET||process.env.ADMIN_PASSWORD||'admin123';
const G={0:'01110100011001110101110011000101110',1:'00100011000010000100001000010001110',2:'01110100010000100010001000100011111',3:'11110000010000101110000010000111110',4:'00010001100101010010111110001000010',5:'11111100001111000001000011000101110',6:'00110010001000011110100011000101110',7:'11111000010001000100010000100001000',8:'01110100011000101110100011000101110',9:'01110100011000101111000010001001100'};
const used=globalThis.__capUsed||(globalThis.__capUsed=new Map());
const mac=s=>crypto.createHmac('sha256',SECRET()).update(s).digest('hex').slice(0,32);
export const captchaOff=()=>process.env.CAPTCHA_DISABLE==='1';
export function makeCaptcha(){
 const code=Array.from({length:5},()=>crypto.randomInt(0,10)).join(''),exp=Date.now()+5*60000,nonce=crypto.randomBytes(6).toString('hex');
 const token=Buffer.from(JSON.stringify({e:exp,n:nonce,h:mac(code+'|'+exp+'|'+nonce)})).toString('base64url');
 const r=(a,b)=>a+Math.random()*(b-a);let body='';
 for(let i=0;i<5;i++){const g=G[code[i]],x=14+i*42,y=r(8,14),rot=r(-7,7),s=r(5.0,5.4);
  let rects='';for(let k=0;k<35;k++)if(g[k]==='1')rects+=`<rect x="${(k%5)*s}" y="${Math.floor(k/5)*s}" width="${s+.3}" height="${s+.3}"/>`;
  body+=`<g transform="translate(${x} ${y}) rotate(${rot})" fill="#${['5f0f12','1b1b1b','33415c','4a2c2a'][i%4]}">${rects}</g>`}
 for(let i=0;i<4;i++)body+=`<path d="M${r(0,20)} ${r(4,58)} Q${r(60,130)} ${r(0,64)} ${r(190,236)} ${r(4,58)}" stroke="#${['cdbcbd','b4bdc7','d6c8b4'][i%3]}" stroke-width="1" fill="none"/>`;
 for(let i=0;i<40;i++)body+=`<circle cx="${r(0,236)}" cy="${r(0,64)}" r="${r(.6,1.6)}" fill="#999" opacity=".5"/>`;
 return {token,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 236 64" width="236" height="64" role="img" aria-label="Gambar CAPTCHA"><rect width="236" height="64" fill="#f3eeee"/>${body}</svg>`};
}
export function checkCaptcha(token,answer){
 if(captchaOff())return true;
 try{const t=JSON.parse(Buffer.from(String(token||''),'base64url').toString());
  if(!t.e||t.e<Date.now()||used.has(t.n))return false;
  const ok=String(answer||'').replace(/\s/g,'')!==''&&crypto.timingSafeEqual(Buffer.from(mac(String(answer).replace(/\s/g,'')+'|'+t.e+'|'+t.n)),Buffer.from(t.h));
  used.set(t.n,t.e);for(const [k,e] of used)if(e<Date.now())used.delete(k); // sekali pakai (benar/salah)
  return ok;
 }catch{return false}
}
