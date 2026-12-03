// Skema section Landing Page. Satu definisi ini dipakai form admin DAN renderer publik,
// jadi menambah tipe section baru cukup menambah entri di sini + 1 blok render.
const CTA=[{k:'cta_text',l:'Teks tombol'},{k:'cta_link',l:'Link tombol',ph:'/promo atau https://…'}];
export const SECTIONS={
 hero:{label:'Hero Banner',fields:[{k:'title',l:'Judul besar'},{k:'subtitle',l:'Sub judul',t:'textarea'},{k:'image',l:'Gambar latar / ilustrasi',t:'image'},{k:'align',l:'Posisi teks',t:'select',o:[['left','Kiri'],['center','Tengah']]},...CTA]},
 text:{label:'Teks bebas',fields:[{k:'heading',l:'Judul'},{k:'body',l:'Isi',t:'html'}]},
 media:{label:'Teks + Gambar',fields:[{k:'heading',l:'Judul'},{k:'body',l:'Isi',t:'textarea'},{k:'image',l:'Gambar',t:'image'},{k:'pos',l:'Posisi gambar',t:'select',o:[['right','Kanan'],['left','Kiri']]},...CTA]},
 cards:{label:'Kartu (fitur / promo)',fields:[{k:'heading',l:'Judul section'},{k:'items',l:'Kartu',t:'list',of:[{k:'image',l:'Gambar',t:'image'},{k:'title',l:'Judul'},{k:'text',l:'Deskripsi',t:'textarea'},{k:'link',l:'Link (opsional)'}]}]},
 banner:{label:'Banner angka / highlight',fields:[{k:'heading',l:'Judul'},{k:'highlight',l:'Teks besar (mis. Rp25.000)'},{k:'text',l:'Keterangan',t:'textarea'},{k:'bg',l:'Warna',t:'select',o:[['teal','Teal'],['maroon','Maroon']]},...CTA]},
 faq:{label:'FAQ (tanya-jawab)',fields:[{k:'heading',l:'Judul'},{k:'items',l:'Pertanyaan',t:'list',of:[{k:'q',l:'Pertanyaan'},{k:'a',l:'Jawaban',t:'textarea'}]}]},
 video:{label:'Video YouTube',fields:[{k:'heading',l:'Judul'},{k:'url',l:'Link YouTube',ph:'https://www.youtube.com/watch?v=…'}]},
 embed:{label:'Embed aplikasi (mis. Kalkulator SMB)',fields:[{k:'heading',l:'Judul'},{k:'url',l:'URL aplikasi (https://…)',ph:'https://kalkulator.contoh.com'},{k:'height',l:'Tinggi tampilan',t:'select',o:[['500','500 px'],['700','700 px'],['900','900 px'],['1100','1100 px']]},{k:'note',l:'Catatan di bawah (opsional)'}]},
 cta:{label:'Ajakan download aplikasi',fields:[]},
};
export const TEMPLATES={
 kosong:{label:'Kosong (mulai dari nol)',sections:[]},
 promo:{label:'Landing Promo / Campaign',sections:[
  ['hero',{title:'Judul Campaign',subtitle:'Satu kalimat yang menjelaskan keuntungan utama promo ini.',align:'left',cta_text:'Download Sekarang',cta_link:'https://onelink.to/y9f87g'}],
  ['banner',{heading:'Hadiah / Cashback',highlight:'Rp25.000',text:'Syarat dan ketentuan berlaku.',bg:'teal'}],
  ['cards',{heading:'Cara Ikutan',items:[{title:'1. Download',text:'Unduh Sampoerna Mobile Banking.'},{title:'2. Daftar',text:'Registrasi dan buka rekening.'},{title:'3. Nikmati',text:'Transaksi dan dapatkan hadiahnya.'}]}],
  ['faq',{heading:'Pertanyaan Umum',items:[{q:'Siapa yang bisa ikut?',a:'Nasabah baru dan lama sesuai syarat dan ketentuan.'}]}],
  ['cta',{}]]},
 produk:{label:'Halaman Produk / Layanan',sections:[
  ['hero',{title:'Nama Produk',subtitle:'Manfaat utama produk dalam satu kalimat.',align:'left',cta_text:'Buka Rekening',cta_link:'https://onelink.to/y9f87g'}],
  ['media',{heading:'Keunggulan',body:'Jelaskan keunggulan dan cara kerja produk.',pos:'right'}],
  ['cards',{heading:'Fitur Utama',items:[{title:'Fitur 1',text:'Deskripsi singkat.'},{title:'Fitur 2',text:'Deskripsi singkat.'},{title:'Fitur 3',text:'Deskripsi singkat.'}]}],
  ['faq',{heading:'Pertanyaan Umum',items:[{q:'Bagaimana cara memulai?',a:'Unduh aplikasi dan ikuti langkah pendaftaran.'}]}],
  ['cta',{}]]},
 event:{label:'Landing Event',sections:[
  ['hero',{title:'Nama Event',subtitle:'Tanggal · Lokasi',align:'center',cta_text:'Lihat Info Acara',cta_link:'/event-lainnya'}],
  ['media',{heading:'Tentang Acara',body:'Ceritakan acara, hadiah, dan kegiatan seru yang menunggu.',pos:'right'}],
  ['video',{heading:'Intip Keseruannya',url:''}],
  ['cta',{}]]},
};
export const newSection=(type,data)=>({id:Math.random().toString(36).slice(2,10),type,data:data||Object.fromEntries(SECTIONS[type].fields.map(f=>[f.k,f.t==='list'?[]:''])) });
export const fromTemplate=k=>(TEMPLATES[k]?.sections||[]).map(([t,d])=>newSection(t,structuredClone(d)));
export const ytId=u=>{const m=/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/.exec(u||'');return m?m[1]:''};
