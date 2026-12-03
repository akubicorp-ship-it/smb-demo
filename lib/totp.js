// TOTP (RFC 6238) tanpa dependensi: HMAC-SHA1, 6 digit, langkah 30 detik, toleransi ±1 langkah.
import crypto from 'crypto';
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const b32=buf=>{let bits=0,v=0,o='';for(const b of buf){v=(v<<8)|b;bits+=8;while(bits>=5){o+=A[(v>>>(bits-5))&31];bits-=5}}if(bits>0)o+=A[(v<<(5-bits))&31];return o};
const unb32=s=>{let bits=0,v=0;const o=[];for(const c of s.replace(/=+$/,'').toUpperCase()){const i=A.indexOf(c);if(i<0)continue;v=(v<<5)|i;bits+=5;if(bits>=8){o.push((v>>>(bits-8))&255);bits-=8}}return Buffer.from(o)};
export const newSecret=()=>b32(crypto.randomBytes(20));
const hotp=(secret,ctr)=>{const b=Buffer.alloc(8);b.writeBigUInt64BE(BigInt(ctr));const h=crypto.createHmac('sha1',unb32(secret)).update(b).digest();const o=h[19]&15;return String(((h.readUInt32BE(o)&0x7fffffff)%1000000)).padStart(6,'0')};
// Mengembalikan nomor langkah yang cocok (untuk cegah replay) atau -1.
export const verifyTotp=(secret,code,lastStep=0)=>{
 code=String(code||'').replace(/\s/g,'');if(!/^\d{6}$/.test(code))return -1;
 const now=Math.floor(Date.now()/30000);
 for(const d of [0,-1,1]){const st=now+d;if(st<=lastStep)continue;const e=hotp(secret,st);if(crypto.timingSafeEqual(Buffer.from(e),Buffer.from(code)))return st}
 return -1;
};
export const otpauth=(email,secret)=>`otpauth://totp/${encodeURIComponent('SMB CMS:'+email)}?secret=${secret}&issuer=${encodeURIComponent('SMB CMS')}&digits=6&period=30`;

// Seed TOTP disimpan terenkripsi (AES-256-GCM, kunci diturunkan dari AUTH_SECRET) — tidak pernah clear text di database.
const K=()=>crypto.createHash('sha256').update('totp|'+(process.env.AUTH_SECRET||process.env.ADMIN_PASSWORD||'admin123')).digest();
export const seal=t=>{const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',K(),iv),e=Buffer.concat([c.update(t,'utf8'),c.final()]);return 'e1.'+Buffer.concat([iv,c.getAuthTag(),e]).toString('base64url')};
export const open=t=>{try{if(!String(t).startsWith('e1.'))return String(t);const b=Buffer.from(t.slice(3),'base64url'),d=crypto.createDecipheriv('aes-256-gcm',K(),b.subarray(0,12));d.setAuthTag(b.subarray(12,28));return Buffer.concat([d.update(b.subarray(28)),d.final()]).toString('utf8')}catch{return ''}};
