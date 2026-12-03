# Sampoerna Mobile Banking – Next.js + Chatbot + CMS
1. `npm i && cp .env.example .env.local` lalu isi `ADMIN_PASSWORD` dan `AUTH_SECRET`, `npm run dev`.
2. Admin: `/admin`. Login pertama: email `admin`, password = `ADMIN_PASSWORD`. Lalu buat pengguna lain (Admin/Editor/Kontributor) di menu **Pengguna & Role**.
3. Fitur CMS: dashboard marketing, editor visual, media, landing page berbasis section, jadwal publish, versioning, SEO + A/B metadata, redirect URL, tracking (GA4/GTM/Pixel), audit log, FAQ chatbot. Panduan lengkap ada di menu **Panduan CMS**.
4. Deploy: push ke GitHub → Import di Vercel → tambah Storage "Upstash Redis" → set `ADMIN_PASSWORD`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL` → Deploy.
Catatan: tanpa Redis/database, perubahan CMS tidak permanen (data di memori).


## Mengedit isi situs (tanpa developer)
- **Halaman Depan & Situs** (`/admin` → menu): form terstruktur untuk menu, hero (6 slot), tab, ikon, testimoni, video, event/berita, download, footer.
- **Mode Edit** (tombol ✎ di situs saat login sebagai Admin/Editor): klik elemen → edit → simpan. Memakai data yang sama dengan form di atas.
- Struktur halaman, tata letak, warna, dan font **terkunci di kode**; yang bisa diubah hanya isi (teks, gambar, link, video, item daftar). Isi bawaan = tampilan situs saat ini; tombol "Kembalikan ke bawaan" tersedia per bagian.
- Data tersimpan di key `site` (hanya perubahan dari bawaan), validasi di `lib/siteData.js` (`cleanValue`), skema di `lib/siteSchema.js`, bawaan di `lib/siteDefaults.js`.
