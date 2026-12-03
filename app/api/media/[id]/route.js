import {get} from '../../../../lib/db';
export async function GET(_,{params}){
 const d=await get('media:'+params.id);
 const m=typeof d==='string'&&/^data:(image\/[a-z]+);base64,(.+)$/.exec(d);
 if(!m)return new Response('Not found',{status:404});
 return new Response(Buffer.from(m[2],'base64'),{headers:{'Content-Type':m[1],'Cache-Control':'public, max-age=31536000, immutable'}});
}
