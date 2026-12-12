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

| Lapisan | Teknologi |
| --- | --- |
| **AI** | Google Gemini API melalui SDK `@google/genai` (input gambar, output JSON terstruktur) |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS 4, Lucide React (ikon), Motion (animasi) |
| **Backend** | Node.js, Express, TypeScript (dijalankan dengan `tsx`), `dotenv` |
| **Pengembangan** | Google AI Studio (Build mode) |
| **Hosting** | Google Cloud Run |
| **Antarmuka** | Web responsif, mobile-first |

## 🚀 Menjalankan Secara Lokal

**Prasyarat**

- Node.js (versi LTS terbaru) dan npm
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

# 4. Jalankan mode pengembangan (server Express + Vite)
npm run dev
```

Buka alamat yang muncul di terminal (cek nilai `PORT` di `server.ts`, misalnya `http://localhost:3000`).

**Perintah lain**

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Membangun frontend untuk produksi (`vite build`) |
| `npm run start` | Menjalankan server |
| `npm run lint` | Memeriksa tipe TypeScript (`tsc --noEmit`) |
| `npm run clean` | Menghapus hasil build |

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

**[Muhammad Haqqi Nazili]**, Teknologi Informasi, Institut Teknologi Sepuluh Nopember (ITS)
GitHub: [@Nazil-h](https://github.com/Nazil-h)
