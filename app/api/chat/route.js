import {get,set} from '../../../lib/db';import {rank} from '../../../lib/bot';
const J=(o)=>Response.json(o);
const count=async(k)=>{try{const st=await get('stats'),d=new Date().toISOString().slice(0,10),c=st.chat||{};(c[d]=c[d]||{a:0,u:0})[k]++;Object.keys(c).sort().slice(0,-35).forEach(x=>delete c[x]);await set('stats',{...st,chat:c})}catch{}};
export async function GET(){const f=(await get('faqs')).filter(x=>x.active!==false);return J({suggestions:f.slice(0,4).map(x=>x.question)})}
export async function POST(req){
 const m=String((await req.json()).message||'').slice(0,300).trim();if(!m)return J({answer:'Silakan tulis pertanyaanmu.'});
 if(/^(hai|halo|hi|hello|selamat (pagi|siang|sore|malam)|permisi)\b/i.test(m))return J({answer:'Halo! Aku asisten Sampoerna Mobile Banking. Mau tanya soal apa?'});
 if(/terima ?kasih|makasih|thanks/i.test(m))return J({answer:'Sama-sama! Ada lagi yang bisa dibantu?'});
 const faqs=await get('faqs'),r=rank(m,faqs,.3),cfg=await get('settings');
 if(!r.length){const l=await get('logs');await set('logs',[{id:crypto.randomUUID(),q:m,at:new Date().toISOString()},...l].slice(0,200));
  await count('u');
  return J({answer:cfg.chatFallback||'Maaf, aku belum menemukan jawabannya. Coba kata kunci lain atau hubungi kami.',link:{href:'/kontak-kami',label:'Hubungi kami'},related:faqs.filter(f=>f.active!==false).slice(0,3).map(f=>f.question)})}
 await count('a');
 const [b,...rest]=r;
 return J({answer:b.f.answer,link:b.f.link?{href:b.f.link,label:'Selengkapnya'}:null,related:rest.slice(0,2).map(x=>x.f.question)});
}
