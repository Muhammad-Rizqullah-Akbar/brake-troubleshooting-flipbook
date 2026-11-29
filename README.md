# Modul Flipbook Interaktif VARK: Troubleshooting Sistem Pengereman

Flipbook pembelajaran otomotif berbasis **VARK** (*Visual, Aural, Read/Write, Kinesthetic*) untuk materi **Troubleshooting Sistem Pengereman** (SMK Teknik Otomotif / Pendidikan Teknik Otomotif UNNES).

- **Penulis:** Niken Deby Puspita (NIM 2305050006)
- **Dosen Pembimbing:** Dr. Eng. Ir. Rizqi Fitri Naryanto, S.T., M.Eng
- **Program Studi:** Pendidikan Teknik Otomotif, Universitas Negeri Semarang

## Fitur Utama

- **28 Halaman Flipbook Interaktif:** Sampul depan & belakang, profil penulis & VARK, daftar isi interaktif, BAB I (komponen & konstruksi rem cakram, rem tromol, brake booster, master cylinder), BAB II (metodologi 6 tahap troubleshooting + 3 studi kasus lengkap), serta BAB III (rangkuman & daftar pustaka).
- **6 Rig Simulasi 3D WebGL (Three.js):** Sistem Hidraulik Umum, Rem Cakram (4 varian rotor + 2 tipe kaliper), Rem Tromol Cutaway (5 varian mekanisme), Rem Seret (*Brake Drag*), *Brake Fade* termal, serta Sirkuit Diagnostik Hidraulik (*Air Bubbles, Leak, Worn Pad, Bleeding*).
- **Aset Pembelajaran Lokal Lengkap:** 35 gambar komponen & diagram, 18 narasi audio MP3, serta 3 video simulasi MP4 yang tersaji offline/online tanpa ketergantungan tautan eksternal.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka alamat localhost yang muncul (default `http://localhost:5173/`).

## Build Produksi & Deploy Vercel

```bash
npm run build
```

Hasil build statis berada pada folder `dist/` dan telah dilengkapi konfigurasi `vercel.json` untuk deploy langsung ke Vercel.
