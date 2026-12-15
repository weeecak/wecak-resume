# Acuan implementasi website resume wecak

Permintaan pemilik: mengikuti desain Figma yang diberikan, dengan Contact Me tanpa tujuan atau aksi. Pembaruan terbaru mengganti gambar latar hero dengan komponen React Bits Dither varian JS-CSS, menggunakan konfigurasi yang diberikan pemilik pada area setinggi 600px.

Semua judul dan deskripsi memakai Fancy Scramble In sesuai permintaan terbaru, menggantikan Breathing Text. Efek berjalan sekali saat teks terlihat, termasuk pada kartu proyek dan panel detail, tanpa Scramble In pada label tombol. Tipografi Raleway, ruang teks, dan dukungan reduced motion dipertahankan.

Revisi terbaru frame `71:2` mengganti kartu SIPALA, myBCA, dan CuciKLIK dengan tiga kartu Product Design. Masing-masing berukuran 372 × 234px pada desktop, padding 24px, jarak antarkartu 20px, dan radius 16px. Semua kartu menampilkan ikon asli 32px dan badge statis. Kartu UI memakai Product Design; onboarding memakai Product Design dan Product Strategy; search memakai Research dan User Behavior. Teks tiap kartu mengikuti revisi terbaru Figma. Dither dan Scramble In tetap mengikuti permintaan sebelumnya.

Label tombol memakai efek hover Fancy Random Letter Swap sesuai contoh “Right here!” pertama: forward, reverse=true, spring 0.8 detik, stagger acak 0.02 detik. Efek mencakup navigasi dan CTA, dengan dukungan fokus keyboard serta reduced motion. Badge kategori tetap berupa label statis.

Semua kartu saat ini dan kartu baru menggunakan `DesignCard`, yang membungkus sumber asli React Bits SpotlightCard JS-CSS. Konfigurasi Spotlight memakai theme light, warna `#bc6c25`, intensity 0.15, ukuran 240, softness 0.7, circle, borderGlow 0.6, proximity 80, smoothing 0.3, grain 0, ambient false, dan flare aktif. Tampilan dasar transparan dan geometri Figma dipertahankan; isi kartu tetap memakai Scramble In.

Navbar mengikuti revisi terbaru frame `141:434`: kapsul 530 × 72px, radius 40px, padding horizontal 40px, jarak antar elemen 16px, dan posisi tengah 16px dari atas. Efek Glass radius 10px diwujudkan dengan backdrop blur 10px; fills kosong dan stroke tersembunyi. Posisi fixed membuat navbar tetap mengambang saat scroll, sedangkan slot 72px menjaga alur konten. Anchor Work memiliki scroll margin 104px. Pada mobile, kapsul mengikuti lebar layar dikurangi 32px dan menu dropdown empat kolom tetap dapat digunakan hingga lebar 320px. Efek hover Random Letter Swap dipertahankan.

## Acuan visual

- Desktop: frame `71:2`, ukuran 1440 × 900.
- Mobile: frame `77:49`, berisi header. Konten diadaptasi dari desktop.
- Font: Raleway, disajikan lokal melalui Fontsource.
- Teks utama: `#281506`.
- Tombol utama: `#582F0E`.
- Latar: `#E8E2DD`.
- Teks sekunder: `#717171`.
- Kartu: `#FFFFFF33` dengan efek glass menggunakan backdrop blur 37px dan garis sorot CSS.
- Badge Product Design: `#E1E1E1`.

Aset visual asli disimpan dalam `public/figma/`. Layout menggunakan alur dokumen dan grid responsif. Posisi absolut hanya digunakan untuk latar dan dekorasi kartu, mengikuti layer Figma.

## Batas konten

Frame acuan menyediakan halaman utama dan kartu Product Design. Panel ringkasan serta halaman Notes, Fun, dan About belum memiliki desain lengkap pada acuan tersebut. Panel ringkas menyediakan interaksi dasar tanpa mengarang detail proyek. Contact Me tetap tanpa aksi.

## Verifikasi

Jalankan pemeriksaan TypeScript dan build produksi. Cocokkan halaman desktop pada 1440 × 900, periksa seluruh aset serta geometri rendernya, lalu periksa layout dan menu pada mobile.

## Interaksi Case Study Card

Ketiga kartu memakai interaksi [Animata Case Study Card](https://animata.design/docs/card/case-study-card.md), diadaptasi dari registry resmi tanpa dependensi tambahan. Cover berputar -30° dari sisi kiri dengan perspective 1000px selama 500ms; tab View details bergeser keluar dan berputar 4° selama 300ms. Geometri kartu, isi, ikon, Scramble In, dan konfigurasi Spotlight tetap dipakai. Tab memakai warna #bc6c25. Seluruh kartu dapat diklik atau diaktifkan dengan Enter untuk membuka panel berisi judul, deskripsi, kategori, dan ikon yang sudah tersedia. Escape menutup panel. Hover hanya aktif untuk pointer presisi; reduced motion meniadakan putaran cover dan transisi.
