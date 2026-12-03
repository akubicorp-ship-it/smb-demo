export const slugify=s=>(s||'').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g,'').trim().replace(/[\s_]+/g,'-').replace(/-+/g,'-');

// Status tayang: publish | draft | scheduled (jadwal tayang) + opsional unpublishAt (jadwal turun tayang).
export const isLive=(c,now=Date.now())=>{
 if(!c)return false;
 const t=v=>v?new Date(v).getTime():NaN;
 const off=t(c.unpublishAt);if(!isNaN(off)&&off<=now)return false;
 if(c.status==='publish')return true;
 if(c.status==='scheduled'){const on=t(c.publishAt);return !isNaN(on)&&on<=now}
 return false;
};
export const statusLabel=(c,now=Date.now())=>{
 if(isLive(c,now))return c.status==='scheduled'?'Published (terjadwal)':'Published';
 const off=c.unpublishAt?new Date(c.unpublishAt).getTime():NaN;
 if(!isNaN(off)&&off<=now&&c.status!=='draft')return 'Sudah turun tayang';
 return c.status==='scheduled'?'Terjadwal':'Draft';
};

// A/B test metadata SEO: varian A = seo.title/meta utama, varian B = seo.ab.title/meta.
// mode 'A' / 'B' = dikunci manual; 'rotate' = bergantian tiap 7 hari sejak seo.ab.start.
export const abVariant=(c,now=Date.now())=>{
 const ab=c?.seo?.ab;if(!ab?.on||!(ab.title||ab.meta))return 'A';
 if(ab.mode==='B')return 'B';if(ab.mode!=='rotate')return 'A';
 const st=new Date(ab.start||'2026-01-05').getTime();
 return Math.floor(Math.max(0,now-st)/(7*864e5))%2?'B':'A';
};
export const seoFor=(c,now=Date.now())=>{
 const v=abVariant(c,now),s=c.seo||{},ab=s.ab||{};
 const base={title:s.title||c.title,meta:s.meta||c.excerpt||''};
 return v==='B'?{variant:'B',title:ab.title||base.title,meta:ab.meta||base.meta}:{variant:'A',...base};
};

export const strip=h=>(h||'').replace(/<[^>]+>/g,' ');
export const sectionText=(sections=[])=>strip(JSON.stringify(sections.map(s=>Object.values(s.data||{}).map(v=>typeof v==='string'?v:JSON.stringify(v))))).replace(/[\[\]{}"\\]/g,' ');
// Skor SEO bersama (dipakai editor, daftar, dan dashboard)
export const seoChecks=(x)=>{
 const kp=(x.seo?.keyphrase||'').trim().toLowerCase(),has=s=>!!kp&&(s||'').toLowerCase().includes(kp),st=x.seo?.title||x.title||'';
 const txt=x.type==='landing'?sectionText(x.sections):strip(x.content),words=txt.split(/\s+/).filter(Boolean).length,meta=x.seo?.meta||'';
 return [[!!kp,'Focus keyphrase sudah diisi'],[has(st),'Keyphrase ada di SEO title'],[has(meta),'Keyphrase ada di meta description'],[has((x.slug||'').replace(/-/g,' ')),'Keyphrase ada di slug'],[has(txt.slice(0,300)),'Keyphrase ada di paragraf pembuka'],[st.length>=30&&st.length<=60,`SEO title 30–60 karakter (${st.length})`],[meta.length>=120&&meta.length<=160,`Meta description 120–160 karakter (${meta.length})`],[words>=300||(x.type!=='post'&&words>=100),`Panjang konten memadai (${words} kata)`],[!!x.image,'Featured image diisi']];
};
export const seoScore=x=>{const c=seoChecks(x);return [c.filter(a=>a[0]).length,c.length]};
