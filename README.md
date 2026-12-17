# Analytic X

App PWA untuk pantau pelawat semua app Cg. Ikhwan di satu tempat.

## Struktur
- `src/db.js` : SEMUA bacaan/simpanan data (sekarang data contoh + localStorage; nanti Supabase).
- `src/stats.js` : kira angka (pelawat unik, paparan, pengguna kembali, halaman, sumber, peranti).
- `src/screens/` : Login, Utama, View, Tetapan.
- `public/` : manifest PWA, ikon (logo B Grid Trend), service worker.

## Arahan
- `npm install`
- `npm run dev` (cuba di komputer)
- `npm test` (ujian automatik, wajib lulus sebelum push)
- `npm run build` (hasil dalam `dist/`, untuk Netlify: Build `npm run build`, Publish `dist`)
