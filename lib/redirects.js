// Redirect mapping (migrasi WordPress → URL baru) agar ranking SEO tidak hilang.
import {get} from './db';
export const normPath=p=>{let s=String(p||'').trim().split('#')[0].split('?')[0];try{s=decodeURI(s)}catch{}if(!s.startsWith('/'))s='/'+s;return s.replace(/\/+$/,'').toLowerCase()||'/'};
export async function findRedirect(path){
 const k=normPath(path);
 return (await get('redirects')).find(r=>r.on!==false&&normPath(r.from)===k&&normPath(r.to)!==k)||null;
}
