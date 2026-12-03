export const call=async(r,b)=>{const x=await fetch('/api/admin'+(b?'':'?r='+r),b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{});if(x.status===401&&r!=='login')throw 401;return x.json()};
const today=()=>new Date().toISOString().slice(0,10);
export const blank=t=>({type:t,title:'',slug:'',content:'',excerpt:'',image:'',category:'',status:'draft',date:today(),publishAt:'',unpublishAt:'',news:false,eventDate:'',sections:[],seo:{keyphrase:'',title:'',meta:'',noindex:false,og:'',ab:{on:false,title:'',meta:'',mode:'rotate',start:today()}}});
// Gabungkan item lama (yang belum punya field baru) dengan default supaya form selalu lengkap.
export const norm=it=>{const b=blank(it.type);return {...b,...it,seo:{...b.seo,...it.seo,ab:{...b.seo.ab,...(it.seo?.ab||{})}},sections:it.sections||[]}};
const p2=n=>String(n).padStart(2,'0');
export const toLocal=iso=>{if(!iso)return '';const d=new Date(iso);return isNaN(d)?'':`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`};
export const fromLocal=v=>{if(!v)return '';const d=new Date(v);return isNaN(d)?'':d.toISOString()};
export const fmtAt=iso=>{const l=toLocal(iso);return l?l.replace('T',' '):'-'};
export const kb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
