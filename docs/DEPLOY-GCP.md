# Deploy SMB ke GCP (Cloud Run + Cloud SQL PostgreSQL)

> Catatan: perintah di bawah adalah panduan konfigurasi untuk project GCP BSS. Jalankan pertama kali di lingkungan **staging** dan sesuaikan nama project/jaringan dengan standar BSS.

## Arsitektur
Pengguna → Cloud Load Balancer (HTTPS, sertifikat Google-managed) + **Cloud Armor (WAF)** → **Cloud Run** (container Next.js, non-root) → VPC connector → **Cloud SQL PostgreSQL (Private IP)**.
Image disimpan di **Artifact Registry**, rahasia di **Secret Manager**, pipeline **GitHub Actions** (`.github/workflows/ci.yml`, `deploy.yml`) dengan **Workload Identity Federation** (tanpa key JSON).

## 1. Service account (least privilege)
```bash
gcloud iam service-accounts create smb-runtime    # dipakai container saat berjalan
gcloud iam service-accounts create smb-deploy     # dipakai pipeline
# runtime: hanya baca secret + konek Cloud SQL
gcloud projects add-iam-policy-binding $PROJECT --member=serviceAccount:smb-runtime@$PROJECT.iam.gserviceaccount.com --role=roles/secretmanager.secretAccessor
gcloud projects add-iam-policy-binding $PROJECT --member=serviceAccount:smb-runtime@$PROJECT.iam.gserviceaccount.com --role=roles/cloudsql.client
# deploy: push image + deploy service (bukan owner/editor)
gcloud projects add-iam-policy-binding $PROJECT --member=serviceAccount:smb-deploy@$PROJECT.iam.gserviceaccount.com --role=roles/artifactregistry.writer
gcloud projects add-iam-policy-binding $PROJECT --member=serviceAccount:smb-deploy@$PROJECT.iam.gserviceaccount.com --role=roles/run.developer
gcloud iam service-accounts add-iam-policy-binding smb-runtime@$PROJECT.iam.gserviceaccount.com --member=serviceAccount:smb-deploy@$PROJECT.iam.gserviceaccount.com --role=roles/iam.serviceAccountUser
```

## 2. Cloud SQL (PostgreSQL) — private, TLS wajib, backup, audit
```bash
gcloud sql instances create smb-pg --database-version=POSTGRES_16 --region=asia-southeast2 \
  --tier=db-custom-2-7680 --availability-type=REGIONAL \
  --network=projects/$PROJECT/global/networks/$VPC --no-assign-ip \
  --ssl-mode=ENCRYPTED_ONLY \
  --backup-start-time=18:00 --enable-point-in-time-recovery --retained-backups-count=14 \
  --database-flags=cloudsql.enable_pgaudit=on,pgaudit.log=ddl\\,write,log_connections=on,log_disconnections=on \
  --deletion-protection
# (opsional) enkripsi dengan kunci milik BSS: tambahkan --disk-encryption-key=<CMEK>
gcloud sql databases create smb --instance=smb-pg
gcloud sql users delete postgres --instance=smb-pg 2>/dev/null || true   # jangan pakai akun default
gcloud sql users create smb_app --instance=smb-pg --password="$(openssl rand -base64 32)"  # simpan ke Secret Manager
```

## 3. Secret Manager
```bash
printf '%s' "$(openssl rand -base64 48)" | gcloud secrets create smb-auth-secret --data-file=-
printf '%s' "postgresql://smb_app:<PASSWORD>@<PRIVATE_IP>:5432/smb" | gcloud secrets create smb-database-url --data-file=-
printf '%s' "<password sementara kuat>" | gcloud secrets create smb-admin-bootstrap --data-file=-
```
Rotasi: tambah versi baru (`gcloud secrets versions add`) lalu deploy ulang. Mengganti `AUTH_SECRET` otomatis mengeluarkan semua sesi login.

## 4. Jaringan, WAF, log
- VPC connector untuk Cloud Run → Cloud SQL; `--ingress internal-and-cloud-load-balancing` (sudah di deploy.yml).
- External HTTPS Load Balancer (serverless NEG ke Cloud Run) + sertifikat Google-managed; redirect HTTP→HTTPS.
- Cloud Armor: aktifkan preconfigured WAF rules (OWASP CRS: SQLi, XSS, LFI, RCE), rate-limit per IP (mis. 100 req/menit), dan (opsional) batasi `/admin` ke IP kantor BSS.
- Cloud Audit Logs (Admin Read, Data Read/Write) aktif; buat log bucket dengan retensi ≥ 180 hari dan **kunci retensi** (immutable); sink ke Pub/Sub untuk SIEM BSS; log-based alert untuk perubahan IAM/firewall.

## 5. Pipeline
Variabel repository (Settings → Variables): `GCP_PROJECT_ID, GCP_REGION, GCP_AR_REPO, GCP_WIF_PROVIDER, GCP_DEPLOY_SA, GCP_RUNTIME_SA, GCP_VPC_CONNECTOR, SITE_URL`. Secret: `SONAR_TOKEN, SONAR_HOST_URL`.
Environment `production` di GitHub: aktifkan **Required reviewers** → deploy butuh persetujuan orang kedua (pemisahan peran requester/approver/implementer).

## 6. Setelah go-live
1. Masuk dengan `ADMIN_EMAIL`/`smb-admin-bootstrap`, **ganti password**, aktifkan MFA, buat akun Admin kedua dengan email asli.
2. Set `MFA_REQUIRED=1`.
3. Isi `RESEND_API_KEY` + `MAIL_FROM` (lupa password via email).
