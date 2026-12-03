const SW=new Set('yang dan di ke dari untuk apa bagaimana cara saya aku bisa ada itu ini dengan atau apakah mau ingin tolong mohon gimana kok sih dong nih'.split(' '));
export const norm=s=>(s||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w&&!SW.has(w));
// Rule-based: keyword exact (+4 frasa), token di pertanyaan (+2), token di jawaban (+.5); confidence 0..1
export function rank(q,faqs,min=.3){
 const qt=norm(q);if(!qt.length)return[];const ql=q.toLowerCase();
 return faqs.filter(f=>f.active!==false).map(f=>{
  const kws=f.keywords||[],kw=kws.flatMap(norm),qw=norm(f.question),aw=norm(f.answer);let s=0;
  for(const t of qt){if(kw.includes(t))s+=3;if(qw.includes(t))s+=2;else if(aw.includes(t))s+=.5}
  if(kws.some(k=>k&&ql.includes(k.toLowerCase())))s+=4;
  return{f,conf:Math.min(1,s/(qt.length*2.5+2))}}).filter(x=>x.conf>=min).sort((a,b)=>b.conf-a.conf);
}
