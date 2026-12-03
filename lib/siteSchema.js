// Skema konten situs yang boleh diedit tim SMB (teks, gambar, link, video). Struktur/layout TIDAK ada di sini → terkunci di kode.
// Dipakai: form admin "Halaman Depan & Situs", mode edit di situs, dan validasi server.
const L=[{k:'t',l:'Teks',t:'text'},{k:'h',l:'Link',t:'link'}];
export const SITE_FIELDS=[
 {k:'marquee',l:'Teks berjalan (marquee) di atas situs',t:'textarea'},
 {k:'logo',l:'Logo header',t:'image'},
 {k:'menu',l:'Menu navigasi',t:'list',of:[...L,{k:'sub',l:'Submenu',t:'list',of:[...L,{k:'sub',l:'Sub-submenu',t:'list',of:L}]}]},
 {k:'hero',l:'Slider Hero (6 slot)',t:'list',fixed:true,of:[
  {k:'on',l:'Tampilkan slide ini',t:'bool'},
  {k:'mode',l:'Mode slide',t:'select',o:[['layers','Komposisi (latar + layer, seperti desain sekarang)'],['image','Gambar tunggal (upload banner jadi)']]},
  {k:'bg',l:'Gambar utama / latar — desktop (ideal 1920×800 px)',t:'image'},
  {k:'bgm',l:'Gambar mobile (opsional, ideal 480×450 px)',t:'image'},
  {k:'link',l:'Link saat slide diklik',t:'link'},
  {k:'layers',l:'Layer pada mode Komposisi (urutan & posisi terkunci)',t:'list',fixed:true,of:[{k:'src',l:'Gambar layer',t:'image',showIf:'type=image'},{k:'text',l:'Teks layer',t:'textarea',showIf:'type=text'}]}]},
 {k:'tabs',l:'Tab “Yang Bikin Kamu Lebih Cuan!”',t:'group',of:[{k:'t1',l:'Judul baris 1',t:'text'},{k:'t2',l:'Judul baris 2 (tebal)',t:'text'},{k:'more',l:'Teks tombol',t:'text'}]},
 {k:'icons',l:'Ikon fitur',t:'group',of:[{k:'t1',l:'Judul baris 1',t:'text'},{k:'t2',l:'Judul baris 2 (tebal)',t:'text'},{k:'items',l:'Ikon',t:'list',of:[{k:'t',l:'Nama',t:'text'},{k:'img',l:'Gambar ikon',t:'image'},{k:'link',l:'Link',t:'link'}]}]},
 {k:'testi',l:'Testimoni',t:'group',of:[{k:'title',l:'Judul section',t:'text'},{k:'link',l:'Link saat kartu diklik (Google Maps)',t:'link'},{k:'items',l:'Testimoni (tampil 3 per slide)',t:'list',of:[{k:'p',l:'Foto profil (kosongkan = huruf inisial seperti Google)',t:'image'},{k:'n',l:'Nama',t:'text'},{k:'d',l:'Keterangan (mis. Local Guide · 11 reviews)',t:'text'},{k:'w',l:'Waktu (mis. 2 bulan lalu)',t:'text'},{k:'c',l:'Warna huruf inisial (hex, opsional)',t:'text'},{k:'t',l:'Kutipan',t:'textarea'}]}]},
 {k:'cta',l:'Video & ajakan',t:'group',of:[{k:'video',l:'Video YouTube (link)',t:'video'},{k:'title',l:'Judul',t:'text'},{k:'btn',l:'Teks tombol',t:'text'},{k:'link',l:'Link tombol',t:'link'}]},
 {k:'events',l:'Upcoming Events',t:'group',of:[{k:'title',l:'Judul section',t:'text'}]},
 {k:'news',l:'Berita',t:'group',of:[{k:'title',l:'Judul section',t:'text'},{k:'more',l:'Teks tombol “Berita Lainnya”',t:'text'}]},
 {k:'download',l:'Ajakan download aplikasi',t:'group',of:[{k:'bubble',l:'Gambar bubble',t:'image'},{k:'btn',l:'Gambar tombol download',t:'image'},{k:'link',l:'Link download (OneLink)',t:'link'},{k:'arlo',l:'Gambar karakter',t:'image'}]},
 {k:'ragu',l:'“Kamu masih ragu?”',t:'group',of:[{k:'img',l:'Gambar',t:'image'},{k:'title',l:'Judul',t:'text'},{k:'b1t',l:'Teks tombol 1',t:'text'},{k:'b1h',l:'Link tombol 1',t:'link'},{k:'b2t',l:'Teks tombol 2',t:'text'},{k:'b2h',l:'Link tombol 2',t:'link'}]},
 {k:'footer',l:'Footer',t:'group',of:[
  {k:'apple',l:'Gambar tombol App Store',t:'image'},{k:'appleLink',l:'Link App Store',t:'link'},{k:'play',l:'Gambar tombol Google Play',t:'image'},{k:'playLink',l:'Link Google Play',t:'link'},
  {k:'logo',l:'Logo Bank Sahabat Sampoerna',t:'image'},{k:'logoLink',l:'Link logo',t:'link'},{k:'company',l:'Nama perusahaan',t:'text'},{k:'address',l:'Alamat (tiap baris = baris baru)',t:'textarea'},
  {k:'social',l:'Media sosial (kosongkan link untuk menyembunyikan)',t:'list',fixed:true,of:[{k:'url',l:'Link',t:'link'}]},
  {k:'squad',l:'Gambar karakter footer',t:'image'},{k:'ojk',l:'Teks OJK / LPS',t:'textarea'},
  {k:'l1t',l:'Tautan 1 — teks',t:'text'},{k:'l1h',l:'Tautan 1 — link',t:'link'},{k:'l2t',l:'Tautan 2 — teks',t:'text'},{k:'l2h',l:'Tautan 2 — link',t:'link'},{k:'phone',l:'Gambar Phone Banking',t:'image'}]},
];
export const SITE_GROUPS=[
 ['header','Header & Menu',['marquee','logo','menu']],['hero','Slider Hero',['hero']],['tabs','Tab Konten',['tabs']],['icons','Ikon Fitur',['icons']],['testi','Testimoni',['testi']],
 ['cta','Video & Ajakan',['cta']],['eventnews','Event & Berita',['events','news']],['dl','Download & Ragu',['download','ragu']],['footer','Footer',['footer']],
];
// Penanda elemen yang bisa diedit di situs: E(['path','tipe','label'], …) → atribut data-edit (dibaca mode edit)
export const E=(...f)=>({'data-edit':f.map(x=>x.join('|')).join(';')});
const ROOT={t:'group',of:SITE_FIELDS};
export function defAt(path){
 let cur=ROOT;
 for(const tok of String(path).split('.')){
  if(cur.t==='list'){if(!/^\d{1,2}$/.test(tok))return null;cur={t:'group',of:cur.of,_inList:true}}
  else if(cur.t==='group'){const f=cur.of.find(x=>x.k===tok);if(!f)return null;cur=f}
  else return null;
 }
 return cur._inList?null:cur;   // jalur harus berakhir di field (bukan item list polos)
}
export const getPath=(o,path)=>String(path).split('.').reduce((a,k)=>a==null?undefined:a[k],o);
export function setPath(o,path,val){
 const t=String(path).split('.');let a=o;
 for(let i=0;i<t.length-1;i++){a=a?.[t[i]];if(a==null||typeof a!=='object')return false}
 a[t[t.length-1]]=val;return true;
}
