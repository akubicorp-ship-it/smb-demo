# Ringkasan Kontrol Keamanan Aplikasi

| Area | Implementasi |
|---|---|
| Autentikasi | Password di-hash scrypt + salt; kebijakan min. 10 karakter huruf+angka; MFA TOTP (seed terenkripsi AES-256-GCM) + kode pemulihan; CAPTCHA internal di login & lupa password |
| Sesi | Cookie HttpOnly + SameSite=Strict + Secure (produksi); idle timeout 10 menit (server & klien); 1 sesi aktif per akun; jeda 5 menit bila sesi tidak di-logout; sesi dicabut saat password/role berubah |
| Brute force | Kunci akun 15 menit setelah 3× gagal (per akun & per IP); pesan error seragam |
| Otorisasi | RBAC admin/editor/kontributor; maker-checker (kontributor tidak bisa publish); pemeriksaan di server |
| Input/Output | Query SQL berparameter; sanitasi HTML & URL; validasi tipe & ukuran upload (whitelist MIME + magic bytes) |
| Header | HSTS, X-Frame-Options DENY, CSP (frame-ancestors/base-uri/object-src/form-action), nosniff, Referrer-Policy, Permissions-Policy, no-store untuk admin/API |
| Audit | Login/logout/gagal/kunci, CRUD konten, publish, pengguna, MFA, redirect, pengaturan |
| Error | Pesan generik + ID rujukan; stack trace hanya di log server |
| Rantai pasok | CI: `npm audit`, SonarQube; Dockerfile non-root; image discan Artifact Analysis |

## Temuan terbuka (transparan)
- **Next.js 14.2.35**: sisa advisori `npm audit` pada Next 14.x baru tertutup dengan migrasi ke Next 15/16 (estimasi 2–4 hari termasuk regresi). Fitur yang rentan (Image Optimizer remote, Server Actions, i18n, rewrites) **tidak dipakai** aplikasi ini, tetapi migrasi tetap direkomendasikan.
- **CSP penuh** (`script-src` ber-nonce) belum diaktifkan karena GA/GTM/Pixel; estimasi 1–3 hari.
- Integrasi **SSO/OIDC (AD/Entra ID)** belum ada; login lokal + MFA tersedia.
- Pemindaian malware pada upload (ClamAV) belum ada; upload dibatasi gambar, tervalidasi header, dan dikompres.
