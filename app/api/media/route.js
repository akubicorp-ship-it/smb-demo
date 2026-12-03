// Upload gambar dari CMS. Gambar sudah dikompres di browser (≤ ~600KB), disimpan di database yang sama dengan konten,
// lalu disajikan lewat /api/media/<id> — jadi tidak perlu storage terpisah.
import {get,set} from '../../../lib/db';import {me,can,audit,sameOrigin} from '../../../lib/auth';
const MAX=900_000;
export async function POST(req){
 const u=await me();if(!u)return Response.json({error:'Unauthorized'},{status:401});
 if(!sameOrigin(req)||!can(u,'media'))return Response.json({error:'Tidak punya izin'},{status:403});
 const {name,data}=await req.json();
 const m=/^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(data||'');
 if(!m)return Response.json({error:'Format gambar harus JPG/PNG/WebP/GIF'},{status:400});
 if(data.length>MAX)return Response.json({error:'Gambar terlalu besar setelah kompres (maks ~650KB)'},{status:400});
 const hdr=Buffer.from(m[2].slice(0,24),'base64'),magic={'image/jpeg':[0xff,0xd8,0xff],'image/png':[0x89,0x50,0x4e,0x47],'image/gif':[0x47,0x49,0x46],'image/webp':[0x52,0x49,0x46,0x46]}[m[1]];
 if(!magic.every((b,i)=>hdr[i]===b))return Response.json({error:'Isi file tidak sesuai format gambar'},{status:400});
 const id=crypto.randomUUID().slice(0,12),list=await get('media');
 const item={id,kind:'upload',name:String(name||'gambar').slice(0,80),url:'/api/media/'+id,size:Math.round(m[2].length*.75),at:new Date().toISOString()};
 await set('media:'+id,data);await set('media',[item,...list]);
 await audit(u,'media_upload',item.name);
 return Response.json({ok:1,item});
}
