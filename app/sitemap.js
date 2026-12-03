import {get} from '../lib/db';import {isLive} from '../lib/util';export const dynamic='force-dynamic';
export default async function s(){const b=process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000';const c=(await get('content')).filter(x=>isLive(x)&&!x.seo?.noindex);return[{url:b},{url:b+'/faq'},...c.map(x=>({url:`${b}/${x.slug}`,lastModified:x.date}))]}
