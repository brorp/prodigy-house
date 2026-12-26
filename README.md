# Prodigy House

Landing page iklan berbahasa Indonesia. Next.js App Router, diekspor sebagai halaman statis, tanpa backend.

| Rute | Untuk iklan | Peraga di hero |
| --- | --- | --- |
| `/` | Umum | Tangga enam tahap PLCRM |
| `/sistem` | 01 Operasional | Satu order memperbarui stok dan laporan |
| `/website` | 02 Website, 04 AI | Halaman produk dengan varian |
| `/partner` | 03 Partner teknologi | Satu fitur dari prioritas ke uji tim |

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint && npm run typecheck && npm test
npm run build      # hasil statis di out/
npm run preview    # menjalankan isi out/ secara lokal
```

Butuh Node 22.18 atau lebih baru.

## Sebelum tayang

Salin `.env.example` menjadi `.env.local`, isi, lalu build ulang.

1. **Nomor WhatsApp.** Isi `NEXT_PUBLIC_WHATSAPP_NUMBER`, diawali 62. Selama kosong, dummy, atau salah format, semua tombol membuka panel "Simulasi WhatsApp". Nomor di footer adalah `DISPLAY_NUMBER` di `lib/whatsapp.ts`.
2. **Alamat situs.** Isi `NEXT_PUBLIC_SITE_URL` untuk canonical dan gambar OG.
3. **Google.** Semua halaman `noindex` sampai `NEXT_PUBLIC_ALLOW_INDEX=true`.

## Menyaring proyek

Semua proyek ada di `projects` dalam `lib/content.ts`. Ubah `visible` menjadi `false` untuk menyembunyikan. `url` dan `media` kosong sampai Anda mengonfirmasi tautan dan gambarnya. Urutan proyek dan layanan per rute diatur di `routes` pada file yang sama.

## Memasang aset asli

Letakkan gambar di `public/`, lalu isi `media: { src, alt, width, height }` pada proyeknya. Gambar menggantikan tabel ilustrasi. Logo memakai `public/PH-Matte-cut-persegi-5cm.webp`.

## Menyalakan tracking

`NEXT_PUBLIC_TRACKING=true` menampilkan permintaan izin di atas footer. Setelah pengunjung mengizinkan, `portfolio_open`, `demo_complete`, dan `whatsapp_click` masuk ke `window.dataLayer` bersama UTM yang disaring. Isi pesan tidak pernah dikirim. GA4, GTM, atau Meta Pixel belum dipasang. `whatsapp_click` berarti niat, bukan lead.

Font Bebas Neue, DM Sans, dan DM Mono berlisensi SIL OFL, lihat `app/fonts/OFL.txt`.
