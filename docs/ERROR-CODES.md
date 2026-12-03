# Daftar Kode Error Aplikasi

Pesan ke pengguna selalu singkat dan generik; detail teknis (stack trace) hanya masuk log server dengan ID rujukan.

| HTTP | Kode / Pesan | Arti | Tindakan |
|---|---|---|---|
| 400 | Kode CAPTCHA salah atau kedaluwarsa | CAPTCHA salah / lewat 5 menit / sudah dipakai | Muat CAPTCHA baru |
| 400 | Susunan halaman terkunci / validasi input | Data tidak lolos validasi | Perbaiki input |
| 401 | Email atau password salah | Kredensial/kode MFA salah (tidak dibedakan) | Coba lagi |
| 401 | Unauthorized | Sesi tidak ada / berakhir (idle 10 menit, login di tempat lain) | Login ulang |
| 403 | Tidak punya izin / MFA wajib diaktifkan | Role tidak cukup / kebijakan MFA | Hubungi Admin / aktifkan MFA |
| 409 | Akun masih aktif di perangkat lain | Jeda login 5 menit setelah sesi tidak di-logout | Logout dari sesi lain / tunggu |
| 429 | Akun terkunci / terlalu banyak permintaan | 3× gagal login → kunci 15 menit; batas permintaan reset | Tunggu |
| 500 | `E500-<ID>` Terjadi kesalahan pada server | Error tak terduga | Laporkan ID ke administrator; cari `[SMB-ERR <ID>]` di log |
