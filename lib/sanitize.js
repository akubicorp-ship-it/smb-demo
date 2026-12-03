// Sanitasi konten CMS (OWASP A05 Injection/XSS): allow-list tag & atribut, URL dibatasi skema aman.
// Dipakai saat SIMPAN (server), jadi HTML berbahaya tidak pernah masuk database.
const TAGS=new Set('p br hr div span h1 h2 h3 h4 h5 h6 strong b em i u s small sub sup mark blockquote pre code ul ol li a img figure figcaption table thead tbody tfoot tr th td caption details summary iframe'.split(' '));
const DROP=new Set(['script','style','object','embed','form','input','button','textarea','select','link','meta','base','svg','math','template','noscript','frame','frameset','applet']);
const ATTR={a:['href','title','target','rel'],img:['src','alt','title','width','height','loading'],iframe:['src','title','width','height','allowfullscreen','loading'],td:['colspan','rowspan'],th:['colspan','rowspan','scope'],ol:['start'],details:['open']};
const GLOBAL=['class','id','style','dir','lang'];
export const safeUrl=(u,{data=false}={})=>{
 const v=String(u||'').trim().replace(/[\u0000-\u001f\u007f\s]+/g,m=>m.includes(' ')?' ':'');
 if(!v)return '';
 if(/^(https?:|mailto:|tel:)/i.test(v)||/^(\/(?!\/)|#|\?)/.test(v))return v;
 if(data&&/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(v))return v;
 if(/^[a-z0-9][\w\-./%?=&#~+,]*$/i.test(v)&&!/^[a-z][a-z0-9+.\-]*:/i.test(v))return v; // path relatif
 return '';
};
const cleanStyle=s=>String(s||'').split(';').map(x=>x.trim()).filter(x=>x&&!/expression|javascript:|behavior|-moz-binding|url\s*\(|@import|\\/i.test(x)).join(';');
const esc=s=>s.replace(/&(?!#?\w+;)/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const TAG=/<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/g;
const ATT=/([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
export function cleanHtml(html){
 let s=String(html??'');
 s=s.replace(/<!--[\s\S]*?-->/g,'').replace(/<!\[CDATA\[[\s\S]*?\]\]>/g,'');
 // buang seluruh isi tag berbahaya (script/style/…)
 for(const t of DROP)s=s.replace(new RegExp(`<${t}\\b[\\s\\S]*?<\\/${t}\\s*>`,'gi'),'').replace(new RegExp(`<\\/?${t}\\b[^>]*>`,'gi'),'');
 let out='',last=0,m;TAG.lastIndex=0;
 const text=t=>t.replace(/<(?![\s\S]*$)/g,'&lt;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 while((m=TAG.exec(s))){
  out+=text(s.slice(last,m.index));last=TAG.lastIndex;
  const [,close,name0,attrs,self]=m,name=name0.toLowerCase();
  if(!TAGS.has(name))continue;
  if(close){out+=`</${name}>`;continue}
  const ok=[...(ATTR[name]||[]),...GLOBAL],keep=[];let a;ATT.lastIndex=0;
  while((a=ATT.exec(attrs||''))){
   const k=a[1].toLowerCase();let v=a[2]??a[3]??a[4]??'';
   if(k.startsWith('on')||!(ok.includes(k)||/^(data|aria)-[\w-]+$/.test(k)))continue;
   if(k==='href'){v=safeUrl(v);if(!v)continue}
   else if(k==='src'){v=name==='iframe'?(/^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\//i.test(v)?v:''):safeUrl(v,{data:true});if(!v)continue}
   else if(k==='style'){v=cleanStyle(v);if(!v)continue}
   keep.push(v===''&&['open','allowfullscreen'].includes(k)?k:`${k}="${esc(v)}"`);
  }
  if(name==='a'&&keep.some(x=>/^target="_blank"/.test(x))&&!keep.some(x=>x.startsWith('rel=')))keep.push('rel="noopener noreferrer"');
  if(name==='iframe'&&!keep.some(x=>x.startsWith('src=')))continue;
  out+=`<${name}${keep.length?' '+keep.join(' '):''}${self?' /':''}>`;
 }
 return out+text(s.slice(last));
}
// Bersihkan section landing page: field html di-sanitasi, URL dibatasi, teks biasa dibiarkan (React yang meng-escape).
import {SECTIONS} from './sections';
export function cleanSections(secs){
 return (Array.isArray(secs)?secs:[]).slice(0,60).filter(s=>s&&SECTIONS[s.type]).map(s=>{
  const walk=(fields,obj)=>Object.fromEntries(fields.map(f=>{
   let v=obj?.[f.k];
   if(f.t==='list')return [f.k,(Array.isArray(v)?v:[]).slice(0,40).map(it=>walk(f.of,it))];
   v=typeof v==='string'?v.slice(0,20000):'';
   if(f.t==='html')v=cleanHtml(v);
   else if(f.t==='image'||/link$|^url$|^link$/.test(f.k))v=f.k==='url'&&s.type==='embed'?(/^https:\/\//i.test(v.trim())?v.trim():''):safeUrl(v,{data:f.t==='image'});
   return [f.k,v];
  }));
  return {id:String(s.id||Math.random().toString(36).slice(2,10)).slice(0,16),type:s.type,data:walk(SECTIONS[s.type].fields,s.data)};
 });
}
