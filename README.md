# 🏷️ Tawar Cerdas

> **Jangan overpay barang bekas.**
> Asisten AI yang menilai kondisi barang second dari foto, memperkirakan harga wajar, dan menyiapkan strategi tawar-menawar.

🔗 **Aplikasi aktif:** [tawarcerdas.ai.studio](https://tawarcerdas.ai.studio/)

---

## 📌 Latar Belakang Masalah

Membeli barang bekas (HP, laptop, kipas, sepeda, dll.) adalah kebiasaan sehari-hari anak kos dan mahasiswa. Masalahnya:

- Pembeli **tidak tahu harga pasar** yang wajar, sehingga mudah membayar kemahalan.
- Pembeli **sulit menilai kondisi barang** hanya dari foto atau chat.
- Pembeli **canggung menawar** dan tidak tahu harus bertanya apa kepada penjual.
- Pada barang elektronik, risiko lebih besar: baterai drop, part pernah diganti, akun terkunci, atau IMEI bermasalah.

**Target pengguna:** mahasiswa, anak kos, pekerja baru, dan siapa pun yang sering membeli atau menjual barang second di marketplace maupun COD.

## 💡 Solusi

Tawar Cerdas menerima **foto barang** dan **harga yang diminta penjual**, lalu AI (Gemini) menghasilkan analisis lengkap: penilaian kondisi, rentang harga wajar, skrip tawar siap salin, dan untuk barang elektronik, daftar pertanyaan ke penjual beserta dampak setiap jawaban terhadap harga.

## ✨ Fitur Utama

| Fitur | Penjelasan |
| --- | --- |
| 📸 **Analisis kondisi dari foto** | Mendeteksi tanda keausan (baret, retak, karat, bekas bongkar) dan memberi skor kondisi 0-100. Hal yang tidak terlihat dari foto dinyatakan jujur, bukan ditebak. |
| 💰 **Verdict harga** | Menampilkan apakah harga penjual murah, wajar, atau kemahalan, lengkap dengan rentang harga wajar, titik mulai tawar, dan batas maksimal bayar. |
| 🗣️ **Skrip tawar siap salin** | Tersedia dalam tiga gaya: sopan, tegas, dan santai. |
| 🚩 **Deteksi red flag** | Menandai tanda mencurigakan seperti harga terlalu murah, foto dari internet, atau nomor seri ditutup. |
| ✅ **Checklist cek saat COD** | Daftar hal yang perlu dites langsung sebelum membayar. |
| 🔌 **Mode barang elektronik** | Pertanyaan krusial ke penjual (baterai, riwayat service, status akun, IMEI, kelengkapan), kemungkinan jawaban penjual, tingkat risikonya, dampak ke harga, dan saran balasan. Target tawar ter-update sesuai jawaban yang dipilih. |
| 📷 **Permintaan foto tambahan** | Jika foto kurang jelas, aplikasi menyarankan foto apa yang perlu ditambahkan. |

## 🔄 Cara Kerja

1. Pengguna mengunggah 1-3 foto barang dan memasukkan harga yang diminta penjual.
2. Aplikasi mengirim foto dan harga ke Gemini API melalui sisi server, sehingga API key tidak terekspos di browser.
3. Gemini mengembalikan hasil dalam format JSON terstruktur.
4. Aplikasi menampilkan hasil sebagai kartu: harga, kondisi, red flag, skrip tawar, checklist COD, dan (untuk elektronik) pertanyaan ke penjual.

## 🛠️ Teknologi

- **AI:** Google Gemini API (input gambar, output JSON terstruktur)
- **Pengembangan:** Google AI Studio (Build mode)
- **Hosting:** Google Cloud Run
- **Antarmuka:** Web responsif, mobile-first

> Sesuaikan daftar ini dengan framework yang benar-benar digenerate di proyekmu (misalnya React, Vite, Node.js).

## 🚀 Menjalankan Secara Lokal

> Sesuaikan perintah di bawah dengan struktur proyekmu (cek `package.json` atau berkas konfigurasi lain).

**Prasyarat**

- Node.js (versi terbaru yang stabil)
- API key Gemini dari [Google AI Studio](https://aistudio.google.com)

**Langkah**

```bash
# 1. Clone repositori
git clone https://github.com/USERNAME/tawar-cerdas.git
cd tawar-cerdas

# 2. Pasang dependensi
npm install

# 3. Siapkan environment variable
cp .env.example .env
# lalu isi GEMINI_API_KEY di berkas .env

# 4. Jalankan
npm run dev
```

Buka alamat yang muncul di terminal (biasanya `http://localhost:3000` atau `http://localhost:5173`).

## 🔐 Keamanan

- API key **tidak** disimpan di repositori. Gunakan environment variable (`GEMINI_API_KEY`) dan pastikan `.env` masuk ke `.gitignore`.
- Pemanggilan Gemini dilakukan dari sisi server, bukan dari browser.
- Foto yang diunggah hanya dipakai untuk proses analisis.

## ⚠️ Batasan

- Harga yang ditampilkan adalah **perkiraan** berdasarkan model AI dan bukan harga pasti. Gunakan sebagai pembanding, lalu cek juga di marketplace.
- Penilaian kondisi hanya berdasarkan foto. Pemeriksaan langsung saat COD tetap dianjurkan.
- Kualitas hasil bergantung pada kejelasan foto.

## 🗺️ Rencana Pengembangan

- Data harga pasar real-time dari marketplace
- Riwayat analisis per barang untuk membandingkan beberapa penjual
- Mode penjual: harga jual optimal dan deskripsi iklan otomatis
- Dukungan bahasa daerah

## 👤 Pembuat

**Muhammad Haqqi Nazili**, Teknologi Informasi, Institut Teknologi Sepuluh Nopember (ITS)
GitHub: [Nazil-h](https://github.com/Nazil-h)
