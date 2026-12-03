# Katalog Buku Digital Terintegrasi SIBI — MIS & SMP Jihadiyah Palembang

Aplikasi web statis mandiri (di luar proyek `labinven`) yang mengintegrasikan katalog resmi **SIBI (Sistem Informasi Perbukuan Indonesia — Pusat Perbukuan Kemendikdasmen)** dengan koleksi lokal madrasah/sekolah untuk **MIS Jihadiyah Palembang** (NPSN `60705163`) dan **SMP Jihadiyah Palembang** (NPSN `10609521`).

## Fitur Utama

1. **Integrasi Langsung API Resmi SIBI Kemendikdasmen**
   - Mengambil daftar katalog langsung dari `https://api.buku.cloudapp.web.id/katalog/books` dan detail buku dari `https://api.buku.cloudapp.web.id/api/catalogue/getDetails?id={id}`.
   - Menyaring otomatis buku jenjang **SD/MI (MIS Kelas 1–6)**, **SMP/MTs (SMP Kelas 7–9)**, serta **Buku Bacaan Literasi / Non-Teks (Jenjang A, B1, B2, B3, C, D)**.
   - Caching otomatis di `localStorage` selama 6 jam + tombol **Sinkronkan SIBI** + cadangan offline terkurasi (`js/fallback-data.js`).
2. **Filter Multi-Faset & Pencarian Cepat**
   - Tab unit: *Semua Buku*, *MIS Jihadiyah (Kelas 1–6)*, *SMP Jihadiyah (Kelas 7–9)*, *Literasi & Non-Teks*, *Rak Saya*, dan *Koleksi Sekolah*.
   - Filter berdasarkan Kurikulum (Kurikulum Merdeka, Kurikulum 2013, Non-Teks, Kemenag/Lokal), Kelas, Peruntukan (Buku Siswa / Panduan Guru), Mata Pelajaran, dan Format (PDF, Audio, Interaktif).
   - Pintasan keyboard `/` untuk fokus pencarian dan `Esc` untuk menutup modal.
3. **Pembaca PDF Terintegrasi, Buku Audio & Bagikan WhatsApp**
   - Detail buku menampilkan penulis, penerbit, ISBN, tahun terbit, HET Zona 2 (Sumatera Selatan), tautan resmi portal SIBI, serta pemutar audio per bab untuk buku audio.
   - Pembaca PDF langsung di dalam halaman (`<iframe>`) beserta tombol unduh PDF resmi dan berbagi tautan ke WhatsApp grup kelas.
4. **Rak Saya & Koleksi Lokal Sekolah**
   - *Rak Saya*: bookmark buku favorit dan riwayat baca tersimpan di perangkat.
   - *Koleksi Sekolah*: dilengkapi daftar awal buku Kemenag Madrasah MI serta fitur tambah, ubah, hapus, ekspor JSON, dan impor JSON untuk modul ajar guru atau buku internal sekolah.

## Cara Menjalankan

Aplikasi ini dibuat tanpa build step dan tanpa ES modules sehingga dapat dijalankan dengan salah satu cara berikut:

1. **Buka langsung**: Klik dua kali file `index.html` di folder `katalog-sibi-jihadiyah/`.
2. **Melalui Laragon / Web Server Lokal**: Akses `http://localhost/labinventoryfinal/katalog-sibi-jihadiyah/` melalui browser.
3. **Hosting Statis**: Unggah seluruh isi folder `katalog-sibi-jihadiyah/` ke Netlify, Vercel, GitHub Pages, atau hosting sekolah.

## Struktur Folder

```text
katalog-sibi-jihadiyah/
├── index.html
├── README.md
├── css/
│   └── styles.css
└── js/
    ├── fallback-data.js
    ├── storage.js
    ├── sibi-service.js
    └── app.js
```

## Profil Sekolah

- **Yayasan Jihadiyah Palembang**
- **MIS Jihadiyah Palembang** — NPSN: `60705163`
- **SMP Jihadiyah Palembang** — NPSN: `10609521`
- **Alamat**: Jl. Sultan Agung No. 228, RT 09 / RW 03, Kel. 1 Ilir, Kec. Ilir Timur II, Kota Palembang, Sumatera Selatan 30117
