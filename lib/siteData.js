// Gabungan nilai bawaan + override dari CMS (tersimpan sebagai peta {"jalur.field": nilai}).
// Struktur selalu dari kode (terkunci); CMS hanya mengganti isi (teks, gambar, link, video) dan isi daftar.
import {cache} from 'react';
import {get} from './db';
import {DEFAULT_SITE} from './siteDefaults';
import {setPath,defAt} from './siteSchema';
import {safeUrl} from './sanitize';

export const applyOverrides=(ov={})=>{
 const s=structuredClone(DEFAULT_SITE);
 Object.keys(ov).sort((a,b)=>a.split('.').length-b.split('.').length).forEach(p=>{if(defAt(p))setPath(s,p,ov[p])});
 return s;
};
export const getSite=cache(async()=>{
 const ov=await get('site'),s=applyOverrides(ov);
 if(!ov.marquee){const st=await get('settings');if(st?.marquee)s.marquee=st.marquee}   // kompatibel dengan pengaturan lama
 return s;
});
export const U=v=>safeUrl(v,{data:false});   // URL aman untuk dirender

// Bersihkan nilai sesuai tipe field (dipakai server saat menyimpan)
export function cleanValue(def,v){
 switch(def.t){
  case 'text':return String(v??'').replace(/[\u0000-\u001f]/g,' ').slice(0,300);
  case 'textarea':return String(v??'').replace(/[\u0000-\u0009\u000b-\u001f]/g,' ').slice(0,2000);
  case 'bool':return !!v;
  case 'select':return def.o.some(([k])=>k===v)?v:def.o[0][0];
  case 'image':case 'link':return safeUrl(String(v??'').trim());
  case 'video':{const s=String(v??'').trim();return /^https:\/\/(www\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(s)?s:''}
  case 'list':return (Array.isArray(v)?v:[]).slice(0,40).map(it=>Object.fromEntries(def.of.map(f=>[f.k,cleanValue(f,it?.[f.k])])));
  case 'group':return Object.fromEntries(def.of.map(f=>[f.k,cleanValue(f,v?.[f.k])]));
 }
 return '';
}
