import {get} from '../../../lib/db';import {isLive} from '../../../lib/util';import {rank,norm} from '../../../lib/bot';
export async function GET(req){
 const q=new URL(req.url).searchParams.get('q')||'';const qt=norm(q);if(!qt.length)return Response.json({results:[]});
 const [faqs,content]=await Promise.all([get('faqs'),get('content')]);
 const fr=rank(q,faqs,.15).slice(0,3).map(({f})=>({t:'FAQ',title:f.question,text:f.answer.slice(0,110),href:'/faq#'+f.id}));
 const h=(s,t)=>(s||'').toLowerCase().includes(t);
 const cr=content.filter(c=>isLive(c)&&!c.seo?.noindex).map(c=>({c,s:qt.reduce((a,t)=>a+(h(c.title,t)?3:0)+(h(c.seo?.keyphrase,t)?2:0)+(h(c.excerpt,t)?1:0),0)})).filter(x=>x.s).sort((a,b)=>b.s-a.s).slice(0,5).map(({c})=>({t:c.type==='post'?'Artikel':'Halaman',title:c.title,text:(c.excerpt||'').slice(0,110),href:'/'+c.slug}));
 return Response.json({results:[...fr,...cr]});
}
