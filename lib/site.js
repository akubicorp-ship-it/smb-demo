// Konstanta situs: gambar, menu, dan helper. Semua URL gambar sama persis dengan situs asli (Google Cloud Storage WordPress).
export const UP = 'https://storage.googleapis.com/sampoernamobile-statics.banksampoerna.com/wp-content/uploads/';
export const img = (p) => UP + p;
export const APP_LINK = 'https://onelink.to/y9f87g';
export const MARQUEE = 'Buka Sampoerna Mobile Time Deposit lewat aplikasi Sampoerna Mobile Banking, Banyak Cuannya! - Ada Cashback Hanya Untuk Kamu Yang Registrasi';

export const LOGO = img('2026/04/9b217044-sampoerna-mobile-banking-logo-red.png');

const FITUR = [
  ['Pembukaan Tabungan', '/pembukaan-tabungan'], ['QRIS', '/transaksi-qris'], ['Transfer', '/transfer'],
  ['Top Up E-Wallet', '/top-up-e-wallet'], ['Bayar', '/bayar'], ['Beli', '/beli'], ['Deposito', '/deposito'],
  ['Transaksi Terjadwal', '/transaksi-terjadwal'], ['Pengaturan Kartu', '/pengaturan-kartu'],
  ['Kirim ke Teman', '/kirim-ke-teman'], ['Transaksi Tanpa Kartu', '/transaksi-tanpa-kartu'],
];

// Struktur menu = menu "main-menu-2026" di situs asli
export const MENU = [
  { t: 'Promo', h: '/promo' },
  { t: 'Produk', h: '/produk', sub: [
    ['Sampoerna Mobile Saving', '/produk#sampoerna-mobile-saving'],
    ['Tabungan Hati', '/produk#tabungan-hati'],
    ['Sampoerna Mobile Time Deposit', '/produk#sampoerna-time-deposit'],
    { t: 'Fitur & Transaksi', sub: FITUR },
  ] },
  { t: 'Acara', sub: [['SampoernaFest', 'https://sampoernafest.com/'], ['Jadwal Acara', '/event-lainnya'], ['Berita', '/kategori/berita'], ['Moment Seru', '/moment-seru']] },
  { t: 'Undian', sub: [['Sampoerna Mobile Saving 2026', '/undian-2026'], ['Sampoerna Mobile Saving 2025', '/undian-2025'], ['Sampoerna Mobile Saving 2024', '/undian-2024'], ['Sampoerna Mobile Saving 2023', '/undian-2023'], ['Testimoni', '/undian#testimoni']] },
  { t: 'Informasi', sub: [['Tentang Kami', '/tentang-kami'], ['Edukasi', '/edukasi-lainnya'], ['Kontak Kami', '/kontak-kami'], ['Pengkinian Data', '/informasi-pengkinian-data-nasabah']] },
];

// Ikon "Apapun Bisa Dari Genggaman!" (urut sama dengan carousel asli)
export const ICONS = [
  ['Pembukaan Tabungan', '2026/05/5194e478-pembukaan-tabungan.png', '/pembukaan-tabungan'],
  ['QRIS', '2026/05/3dbcd3bf-qris.png', '/transaksi-qris'],
  ['Transfer', '2026/05/9cdc24a5-transfer.png', '/transfer'],
  ['Top Up E-Wallet', '2026/05/89c9efb5-top-up-e-wallet.png', '/top-up-e-wallet'],
  ['Bayar', '2026/05/ba977486-bayar.png', '/bayar'],
  ['Beli', '2026/05/bd651416-beli.png', '/beli'],
  ['Deposito', '2026/06/fb1b9175-deposito-icon.png', '/deposito'],
  ['Transaksi Terjadwal', '2026/05/b399f661-transaksi-terjadwal.png', '/transaksi-terjadwal'],
  ['Pengaturan Kartu', '2026/05/920b0c13-pengaturan-kartu.png', '/pengaturan-kartu'],
  ['Kirim ke Teman', '2026/05/eb5444bc-kirim-ke-teman.png', '/kirim-ke-teman'],
  ['Transaksi Tanpa Kartu', '2026/06/642ed813-transaksi-tanpa-kartu-icon.png', '/transaksi-tanpa-kartu'],
];

// Tab "Yang Bikin Kamu Lebih Cuan!" (urutan desktop = tabs-1, urutan tablet/mobile = tabs-2)
export const TABS_LG = ['Sampoerna Mobile Saving', 'Undian', 'Sampoerna Mobile Time Deposit', 'Cashback', 'Poin', 'Entertainment', 'Tabungan Hati', 'Sampoerna Fest'];
export const TABS_MD = [['Undian', 'Informasi Pemenang Undian'], ['Cashback'], ['Poin'], ['Entertainment'], ['Sampoerna Mobile Saving'], ['Tabungan Hati'], ['Sampoerna Mobile Time Deposit'], ['Sampoerna Fest']];

export const TESTI = [
  ['Wansen Halim - Jakarta', 'Pemenang BYD Seal Premium 2025', '"Bunganya menarik, program-programnya bagus, jadi jangan ragu menabung di sini. Sampoerna Mobile Banking aman dan terpercaya untuk bertransaksi."'],
  ['Widyawati', 'Pemenang hadiah Grand Prize 25 Juta Rupiah Periode Januari-Maret 2022', '“Saya sangat bangga dengan aplikasi Sampoerna Mobile Banking dan saya sangat bangga bisa memenangkan hadiah undian 25 Juta Rupiah. Terima kasih Sampoerna Mobile Banking.”'],
  ['Danny Thamrin', 'Jakarta', '“Saya sudah merasakan sendiri keuntungan aplikasi ini dan menabung di Sampoerna Mobile Saving, Yuk kamu juga ikutan siapa tahu jadi pemenang undian selanjutnya.”'],
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const fmtDate = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : iso || ''; };
export const cats = (p) => (p.category || '').split(',').map((s) => s.trim()).filter(Boolean);
export const small = (u) => (u || '').replace('-700x441', '-320x202');
