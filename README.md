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
- `npm run build` (hasil dalam `dist/`)

## Lancar
Setiap push ke `main` diuji dan dilancar automatik ke GitHub Pages: https://ekwanbiz.github.io/analyticx/

## Kod penjejak
Tampal dalam `index.html` setiap app (tukar `id-app`):

```html
<script defer src="https://ekwanbiz.github.io/analyticx/t.js" data-app="id-app"></script>
```
