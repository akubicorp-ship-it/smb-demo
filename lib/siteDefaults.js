// Nilai bawaan = persis tampilan situs saat ini. Override dari CMS ditumpuk di atasnya (lihat siteData.js).
import hero from './hero.json';
import {MENU,ICONS,TESTI,MARQUEE,LOGO,APP_LINK,img} from './site';
const sub=it=>Array.isArray(it)?{t:it[0],h:it[1]}:{t:it.t,h:'',sub:it.sub.map(sub)};
const slot=s=>({on:true,mode:'layers',bg:s.bg?img(s.bg):'',bgm:'',bgc:s.bgc||'',bgp:s.bgp||'center',link:s.link||'',
 layers:s.layers.map(L=>({...L,...(L.src?{src:img(L.src)}:{})}))});
export const HERO_META={gw:hero.gw,gh:hero.gh,rl:hero.rl};
const SOC=[['Facebook','https://web.facebook.com/sampoernamobile.id/'],['X','https://twitter.com/sampoernamb_id'],['Instagram','https://www.instagram.com/sampoerna.mobilebanking/'],['TikTok','https://www.tiktok.com/@sampoerna.mobilebanking'],['LinkedIn','https://www.linkedin.com/in/sampoerna-mobile-banking-9660ab204/'],['YouTube','https://www.youtube.com/channel/UChbCfjXIikLd6PmWM2QQqWQ']];
export const DEFAULT_SITE={
 marquee:MARQUEE,logo:LOGO,
 menu:MENU.map(m=>({t:m.t,h:m.h||'',sub:(m.sub||[]).map(sub)})),
 hero:[...hero.slides.map(slot),{on:false,mode:'image',bg:'',bgm:'',bgc:'',bgp:'center',link:'',layers:[]}],
 tabs:{t1:'Yang Bikin Kamu',t2:'Lebih Cuan!',more:'Selengkapnya'},
 icons:{t1:'Apapun Bisa',t2:'Dari Genggaman!',items:ICONS.map(([t,s,l])=>({t,img:img(s),link:l}))},
 testi:{title:'Testimoni',link:'https://maps.app.goo.gl/NrxM5TN6gzMw5zuo7',items:[
  {p:'/reviews/andrew.jpg',n:'Andrew Linardi',d:'Local Guide · 11 ulasan',w:'1 tahun lalu',c:'',t:'Lay out cabangnya keren, pelayanan sangat ramah dan memuaskan, recommended untuk memenuhi kebutuhan finansial dan perbankan'},
  {p:'',n:'Wel Yuliana',d:'1 ulasan',w:'2 bulan lalu',c:'#00897b',t:'Bank Sampoerna the best, berada di lokasi strategis Sudirman mudah untuk dijangkau, pelayanan ramah dan cepat oleh semua staff, suku bunga investasi the best, lengkap ada layanan SDB yang aman dengan ruang tunggu yang nyaman 👍👍👍'},
  {p:'/reviews/fenny.jpg',n:'Fenny Wirabudi',d:'Local Guide · 21 ulasan',w:'2 bulan lalu',c:'',t:'Pleasant & helpful experience by the branch team. Thanks to Mba Lista for the excellent and fast service.'},
  {p:'',n:'aninda kanefa',d:'1 ulasan',w:'4 bulan lalu',c:'#33691e',t:'Pelayanan ramah, cepat, dan profesional. Kantor cabangnya bersih dan nyaman, stafnya sangat informatif dalam membantu kebutuhan nasabah. Recommended!'},
  {p:'/reviews/justa.jpg',n:'Justa Santoso',d:'6 ulasan · 2 foto',w:'4 bulan lalu',c:'',t:'Pelayanannya sangat memuaskan, customer service sangat ramah dan membantu. Lokasi juga strategis dan sangat bersih.'},
  {p:'/reviews/mada.jpg',n:'mada.t',d:'8 ulasan · 7 foto',w:'7 bulan lalu',c:'',t:'Pelayanan cepat dan profesional, stafnya ramah dan informatif. Tempatnya bersih, rapi, dan suasananya nyaman.\nSangat direkomendasikan bagi yang mencari bank dengan pelayanan dan lingkungan yang berkualitas!'}]},
 cta:{video:'https://www.youtube.com/watch?v=BMu2jRU1aqI',title:'Tunggu Apa Lagi?',btn:'Ayo ikut Promo SMB Yang Bikin Cuan!',link:'/promo'},
 events:{title:'Upcoming Events'},news:{title:'Berita',more:'Berita Lainnya'},
 download:{bubble:img('2026/06/24fcc550-bubble-2.webp'),btn:img('2026/06/73e3bc62-download.webp'),link:APP_LINK,arlo:img('2026/06/1385e032-arlo-download-apps.webp')},
 ragu:{img:img('2026/06/b8e3bb02-sita-meyakinkan-1.webp'),title:'Kamu masih ragu?',b1t:'Hubungi #SoluSita Aja!',b1h:'/kontak-kami',b2t:'Atau mau baca FaQ kita?',b2h:'/faq'},
 footer:{apple:img('2026/05/b9b3af65-download-app-store.png'),appleLink:'https://apps.apple.com/us/app/sampoerna-mobile-banking/id1371862087',play:img('2026/05/e341387e-google-apps.png'),playLink:'https://play.google.com/store/apps/details?id=com.dwidasa.bss.mb.android&hl=en&gl=US',
  logo:img('2026/04/b540fde5-logo-bss-01-new-mb-copy-1.png'),logoLink:'https://banksampoerna.com/',company:'PT Bank Sahabat Sampoerna',address:'Sampoerna Strategic Square North Tower, Mezzanine Floor\nJl. Jend. Sudirman Kav. 45-46 Jakarta 12930',
  social:SOC.map(([n,url])=>({n,url})),squad:img('2026/06/c8533653-squad-footer-2.webp'),ojk:'Bank Sahabat Sampoerna berizin dan diawasi oleh Otoritas Jasa Keuangan dan Bank Indonesia, serta merupakan peserta penjaminan LPS.',
  l1t:'Kebijakan Privasi',l1h:'/kebijakan-privasi',l2t:'Syarat & Ketentuan',l2h:'/syarat-dan-ketentuan',phone:img('2026/04/cb098445-phone-banking.png')},
};
