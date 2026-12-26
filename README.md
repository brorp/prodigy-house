# Prodigy House

Landing page iklan berbahasa Indonesia berbentuk ruko 3D. Menggulir halaman berarti turun dari atap ke lantai demi lantai, mengikuti satu order. Next.js App Router, diekspor sebagai halaman statis, tanpa backend. Scene 3D memakai Three.js.

| Rute | Untuk iklan | Lantai teratas |
| --- | --- | --- |
| `/` | Umum | Etalase: sprei dengan warna dan ukuran |
| `/sistem` | 01 Operasional | Meja admin: satu input ke tiga layar |
| `/website` | 02 Website, 04 AI | Etalase |
| `/partner` | 03 Partner teknologi | Ruang sales: enam langkah PLCRM |

Urutan lantai per rute diatur di `floors` dalam `lib/content.ts`.

## Di mana letaknya

- `lib/ruko.ts`: seluruh scene 3D. Setiap elemen `[data-stop]` di halaman adalah satu perhentian kamera.
- `lib/world.ts`: jembatan dari tombol di halaman ke scene.
- `components/Rooms.tsx`: teks dan kontrol tiap lantai.
- `public/ruko/`: gambar diam yang tampil sebelum scene siap, dan di browser tanpa WebGL. Buat ulang tangkapan layarnya kalau bentuk ruko berubah.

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

Semua proyek ada di `projects` dalam `lib/content.ts`. Ubah `visible` menjadi `false` untuk menyembunyikan. Pintunya ikut hilang dari ruko. `url` kosong sampai Anda mengonfirmasi tautannya. Proyek baru memerlukan benda di balik pintunya, tambahkan di `trinkets` dalam `lib/ruko.ts`.

## Menyalakan tracking

`NEXT_PUBLIC_TRACKING=true` menampilkan permintaan izin di atas footer. Setelah pengunjung mengizinkan, `portfolio_open`, `demo_complete`, dan `whatsapp_click` masuk ke `window.dataLayer` bersama UTM yang disaring. Isi pesan tidak pernah dikirim. GA4, GTM, atau Meta Pixel belum dipasang. `whatsapp_click` berarti niat, bukan lead.

Font Bebas Neue, DM Sans, dan DM Mono berlisensi SIL OFL, lihat `app/fonts/OFL.txt`.
