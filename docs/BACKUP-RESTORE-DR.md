# Backup, Restore, dan Disaster Recovery

## Backup
| Data | Mekanisme | Frekuensi | Retensi |
|---|---|---|---|
| PostgreSQL (konten, pengguna, audit, media) | Cloud SQL automated backup + PITR | Harian + log transaksi kontinu | 14 hari (dapat disesuaikan) |
| Export logis | `gcloud sql export sql` ke bucket privat (public access prevention) | Mingguan | 90 hari |
| Kode & konfigurasi | GitHub (branch protection) + Artifact Registry (image ber-tag SHA) | Setiap commit | Tanpa batas |
| Rahasia | Secret Manager (versioning) | Setiap perubahan | Versi lama dinonaktifkan |

## Restore (SOP)
1. Tentukan titik waktu pemulihan (mis. sebelum konten terhapus). Umumkan jendela perawatan ke tim marketing.
2. Clone instance: `gcloud sql instances clone smb-pg smb-pg-restore --point-in-time '2026-12-03T10:00:00Z'` (atau `gcloud sql backups restore <ID> --restore-instance=smb-pg`).
3. Verifikasi di instance clone: jumlah konten, pengguna, audit log terakhir.
4. Ubah secret `smb-database-url` ke instance clone → deploy ulang revision Cloud Run (atau arahkan balik setelah verifikasi).
5. Tes: buka situs, login CMS, cek halaman utama & 3 konten terbaru. Catat di audit/insiden.
Uji restore dijalankan minimal **setiap 3 bulan** dan hasilnya didokumentasikan.

## Pemulihan Aplikasi
- Rollback cepat: `gcloud run services update-traffic smb-website --to-revisions=<REVISION_SEBELUMNYA>=100`.
- Image lama tetap ada di Artifact Registry (ber-tag commit SHA).
- Situs publik tetap mati-minimal: `min-instances=1`; deployment rolling tanpa downtime (revision baru menerima traffic setelah health check `/api/health` sehat).

## Disaster Recovery
- Ketersediaan: Cloud SQL **HA regional (multi-zona)** + Cloud Run multi-zona otomatis.
- Target awal: **RPO ≤ 5 menit** (PITR), **RTO ≤ 2 jam** (restore + redeploy). Disesuaikan dengan kebijakan BSS.
- Skenario region down: pulihkan dari backup/export ke region/DRC yang ditetapkan BSS (data residency Indonesia). **Detail DRC & jadwal drill ditetapkan bersama BSS Cloud Team.**
- Drill DR: minimal 1×/tahun.
