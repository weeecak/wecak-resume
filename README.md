# wecak — Digital Product & Visual Craft

Website resume berbasis Next.js App Router, React, TypeScript, dan Tailwind CSS 4. Halaman utama mengikuti frame desktop 1440 × 900 dari Figma, dengan font Raleway dan aset asli yang disimpan lokal.

## Menjalankan

Gunakan Node.js 20.9+.

```sh
npm install
npm run dev
```

Buka http://localhost:3000.

```sh
npm run typecheck
npm run build
npm start
```

## Implementasi

- `src/app/page.tsx`: intro, tiga kartu keahlian desain, dan panel navigasi.
- `src/components/site-shell.tsx`: header desktop, menu mobile, latar, dan akses lewati konten. Navbar kapsul mengikuti revisi Figma: 530 × 72px, radius 40px, padding horizontal 40px, dan backdrop blur 10px. Posisi fixed di tengah dengan jarak 16px dari atas membuatnya tetap mengambang saat scroll. Slot header menjaga posisi konten, dan anchor Work memiliki ruang bebas di bawah navbar. Menu mobile tetap tersedia beserta efek hover teks.
- `src/components/Dither.jsx` dan `Dither.css`: React Bits Dither JS-CSS untuk latar hero setinggi 600px, dengan pemulihan konteks WebGL. Latar CSS bergerak tersedia saat WebGL tidak aktif. `Dither.d.ts` menyediakan tipe untuk TypeScript.
- `src/components/scramble-in.tsx`: animasi judul dan deskripsi berdasarkan [Fancy Scramble In](https://fancycomponents.dev/docs/components/text/scramble-in.md), menggunakan React tanpa dependensi animasi tambahan. Efek berjalan sekali ketika teks terlihat, dengan kecepatan 25ms dan 3 karakter acak di depan teks yang terungkap. Ruang teks dan aksesibilitas tetap stabil; reduced motion menampilkan teks tanpa animasi. Label tombol dikecualikan dari Scramble In.
- `src/components/Shuffle.jsx` dan `Shuffle.css`: [React Bits Shuffle](https://reactbits.dev/text-animations/shuffle) JS-CSS dengan GSAP. Adaptasi `hoverOnly` menjalankan gerak vertikal saat hover atau fokus keyboard. `button-shuffle.tsx` menerapkannya pada label tombol dan tautan navigasi. Reduced motion tetap dihormati.
- `next.config.mjs`: mengizinkan aset pengembangan dimuat melalui `127.0.0.1` dan `localhost`.
- `src/components/SpotlightCard.jsx` dan `SpotlightCard.css`: sumber asli [SpotlightCard JS-CSS](https://reactbits.dev/r/SpotlightCard-JS-CSS.json), tanpa dependensi tambahan.
- `src/components/design-card.tsx`: pembungkus bersama untuk semua kartu sekarang dan berikutnya. Konfigurasi: light, warna `#bc6c25`, intensity 0.15, size 240, softness 0.7, circle, borderGlow 0.6, proximity 80, smoothing 0.3, grain 0, ambient false, flare aktif. Layout dan permukaan transparan Figma dipertahankan melalui CSS pembungkus. Gunakan `DesignCard` untuk menambah kartu agar konfigurasi ini konsisten.
- `src/components/resume.module.css`: layout, ukuran aset, dan penyesuaian responsif.
- `src/app/globals.css`: token warna dan tipografi dari Figma.
- `public/figma/`: aset asli Figma, tanpa dependensi URL aset sementara.
- `public/media/`: gambar hero WebP lossless dengan hash konten untuk cache browser.
- `src/components/use-effects-ready.ts`: menjadwalkan pemuatan efek setelah konten awal mendapat kesempatan tampil.

Work dan Selected Work menuju tiga kartu dari revisi terbaru Figma dengan tema UI clarity, onboarding, dan search. Masing-masing memakai teks, ikon asli 32px, serta badge kategorinya sendiri. Ukuran desktop 372 × 192px, jarak 20px, dan latar putih transparan. Pada mobile kartu dapat digeser horizontal dan kategori tambahan diringkas menjadi badge +1. Efek Glass Figma diwujudkan menggunakan backdrop blur dan garis sorot CSS. Notes, Fun, dan About menggunakan panel sederhana. Contact Me sengaja tanpa tautan maupun aksi sesuai permintaan pemilik.

Frame mobile Figma baru berisi header. Navbar kapsul terbaru diadaptasi untuk mobile dengan logo dan ikon menu asli; konten utama diadaptasi dari desktop agar tetap terbaca pada layar kecil.

Latar hero menggunakan [React Bits Dither](https://reactbits.dev/backgrounds/dither) dari [registry JS-CSS](https://reactbits.dev/r/Dither-JS-CSS.json), dengan penanganan konteks WebGL tambahan. Registry tidak mencantumkan dependensi tambahan. Konfigurasi: warna gelombang `#bc6c25`, latar `#e8e2dd`, Bayer, 4 warna, piksel 2, kecepatan 0.05, frekuensi 3, amplitudo 0.3, dan efek mouse erase dengan radius 0.3. Komponen menghormati preferensi reduced motion dan menghentikan animasi saat tidak terlihat.

## Sumber desain

[Homepage desktop — Figma](https://www.figma.com/design/FEUYMTjdy7PqGF3QnbF0ia/?node-id=71-2)

[Header mobile — Figma](https://www.figma.com/design/FEUYMTjdy7PqGF3QnbF0ia/?node-id=77-49)

Revisi homepage terbaru mengacu pada [frame desktop lengkap](https://www.figma.com/design/FEUYMTjdy7PqGF3QnbF0ia/?node-id=188-447). Tombol utama memakai Zaitun Green/700 `#283618` dengan border `#1f2913`. Pada 1440px, card highlight dimulai di y=642 dan section Norra di y=874. Norra berisi tiga panel 372 × 372px, judul 44/52px, dan divider di bawahnya. Pada mobile, panel Norra disusun vertikal karena frame mobile yang tersedia belum memuat section ini.

`norra-case-study.tsx` menggunakan empat gambar asli yang nama dan dimensinya cocok dengan layer Figma. File JPEG disalin tanpa pengubahan, diberi hash konten, dan dimuat dengan lazy loading. Total gambar baru 169.502 byte. Teks lorem ipsum dipertahankan sesuai desain dan tombol View Details membuka panel detail lokal. Ikon `shape-20` dan dua ikon metadata masih menunggu ekspor asli. Ruang 48px untuk ikon utama sudah disediakan, tanpa menggambar ulang atau menggantinya dengan ikon lain. Konektor Figma mencapai batas paket Starter dan browser menolak unduhan pratinjau aset.

## Optimasi pemuatan

Gambar hero memakai WebP lossless dengan dimensi dan transparansi asli. Dither turun dari 685.486 menjadi 64.428 byte, potret turun dari 348.658 menjadi 206.612 byte. Total berkurang sekitar 74%. Hasil kompresi dibandingkan dengan gambar asli di atas latar halaman dan memiliki selisih piksel 0.

URL di `/media/` menyertakan hash isi. Respons memakai cache `public, max-age=31536000, immutable`. Jika mengganti gambar, buat nama dengan hash baru dan perbarui referensi di `site-shell.tsx` serta `resume.module.css`. Simpan aset Figma asli sebagai sumber.

Foto dan label tombol tersedia pada HTML awal. GSAP Shuffle, Dither, ShapeBlur, dan Noise dimuat lewat dynamic import setelah dua frame dan waktu idle browser, dengan batas tunggu idle 1,2 detik. Label tetap terlihat saat kode Shuffle dimuat. Hook bersama menjadwalkan efek sekali, dan efek asli React Bits tetap digunakan.

Dither dan ShapeBlur dibatasi 30 fps dan resolusi kanvas 1× ukuran CSS untuk mengurangi beban GPU. Foto tetap memakai resolusi aslinya. Noise tetap pada 15 fps dengan opacity 0,15. Animasi grafis berhenti saat tab tersembunyi atau efek keluar layar dan dilanjutkan saat kembali. Animasi CSS cadangan berhenti ketika Dither WebGL sudah aktif. Raleway variable Latin dimuat lokal melalui `next/font/local` dengan preload dan `display: swap`.

Build produksi webpack sebelum dan sesudah optimasi menunjukkan JavaScript yang dirujuk HTML awal turun dari sekitar 247 KB menjadi 185 KB setelah gzip, sekitar 25%. Ini adalah perbandingan ukuran berkas, bukan pengukuran waktu muat pada jaringan pengunjung. Chunk efek akan dimuat sesudah konten awal. Jalankan `npm run build -- --webpack` lalu `npm start` untuk memeriksa versi produksi.

## Interaksi Case Study Card

Ketiga kartu memakai interaksi [Animata Case Study Card](https://animata.design/docs/card/case-study-card.md), diadaptasi dari registry resmi tanpa dependensi tambahan. Cover berputar -30° dari sisi kiri dengan perspective 1000px selama 500ms; tab View details bergeser keluar dan berputar 4° selama 300ms. Geometri kartu, isi, ikon, Scramble In, dan konfigurasi Spotlight tetap dipakai. Tab memakai warna #bc6c25. Seluruh kartu dapat diklik atau diaktifkan dengan Enter untuk membuka panel berisi judul, deskripsi, kategori, dan ikon yang sudah tersedia. Escape menutup panel. Hover hanya aktif untuk pointer presisi; reduced motion meniadakan putaran cover dan transisi.

## CMS lokal

Jalankan `npm run dev` lalu buka [Content Studio](http://127.0.0.1:3000/studio).

- Saat pertama dibuka, buat akun **Super Admin** dengan username dan kata sandi pribadi. Studio akan meminta login pada kunjungan berikutnya ketika sesi berakhir atau setelah sign out.
- **Accounts** memberi Super Admin akses membuat akun, menetapkan peran, menonaktifkan akun, dan mereset kata sandi. Akun tambahan harus mengganti kata sandi sementara saat pertama masuk. Super Admin mengubah kata sandinya sendiri melalui **My account**.
- **Editor** membuat draft dan mengirimkannya untuk peninjauan. **Publisher** dan **Super Admin** bisa menerbitkan, memindahkan entri kembali ke draft, serta mengarsipkan dan memulihkan entri. Preview tersedia setelah entri disimpan.
- **Media** menampilkan gambar yang masih terpasang di entri. **Activity** memberi Super Admin riwayat terbaru atas perubahan akun dan konten.
- Gambar bisa diunggah sebagai cover atau di dalam section. Gunakan JPG, PNG, atau WebP hingga 5 MB per gambar dan 16 MB total per simpan. Kartu koleksi memakai rasio 4:3.
- Konten dan gambar tersimpan di `.portfolio-cms/` pada folder proyek. Salin folder itu jika ingin membuat cadangan. Studio dan kontennya dilayani dalam mode development melalui localhost. SIPALA dan myBCA yang sudah ada tetap berupa halaman bawaan situs dan ditautkan di daftar CMS.
