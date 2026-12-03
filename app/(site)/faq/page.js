import {get} from '../../../lib/db';export const dynamic='force-dynamic';
export const metadata={title:'FAQ - Pertanyaan Umum Sampoerna Mobile Banking',description:'Jawaban atas pertanyaan yang sering diajukan seputar Sampoerna Mobile Banking.',alternates:{canonical:'/faq'}};
export default async function F(){const f=(await get('faqs')).filter(x=>x.active!==false);
 const ld={'@context':'https://schema.org','@type':'FAQPage',mainEntity:f.map(x=>({'@type':'Question',name:x.question,acceptedAnswer:{'@type':'Answer',text:x.answer}}))};
 return <main className="wrap art"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld)}}/><h1>FAQ</h1>{f.map(x=><details key={x.id} id={x.id}><summary>{x.question}</summary><p>{x.answer}</p></details>)}</main>}
