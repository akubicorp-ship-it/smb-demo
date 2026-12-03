// Penghitung kunjungan sederhana (per hari, per halaman) untuk dashboard tim marketing. Tanpa cookie, tanpa data pribadi.
import {get,set} from '../../../lib/db';import {me} from '../../../lib/auth';
export async function POST(req){
 if(await me())return Response.json({ok:1,skip:1}); // kunjungan admin tidak dihitung
 let p='';try{p=String((await req.json()).path||'')}catch{}
 if(!/^\/[a-z0-9\-\/]{0,100}$/.test(p))return Response.json({ok:0});
 const st=await get('stats'),days=st.days||{},d=new Date().toISOString().slice(0,10);
 (days[d]=days[d]||{})[p]=(days[d][p]||0)+1;
 Object.keys(days).sort().slice(0,-35).forEach(k=>delete days[k]);
 await set('stats',{...st,days});return Response.json({ok:1});
}
