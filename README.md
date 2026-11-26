# Paper Sack Calculator

Aplikasi kalkulator dimensi, perforator, rubber klise, dan cutting length untuk paper sack cement (W&H tuber AM8105 process).

## Struktur project

```
paper-sack-app/
├── index.html          # Struktur halaman utama
├── css/
│   └── style.css       # Semua styling
├── js/
│   └── app.js           # Semua logika kalkulasi
├── assets/
│   └── images/          # Taruh gambar Anda di sini (sketsa, foto pola, dll)
└── README.md
```

## Cara menjalankan (offline)

Cukup buka `index.html` langsung di browser (double-click, atau drag ke jendela browser). Tidak perlu server, tidak perlu instalasi apa pun.

## Cara menjalankan (development, disarankan)

Supaya perubahan file kelihatan otomatis tanpa refresh manual terus-menerus, disarankan pakai extension **Live Server** di VS Code:

1. Buka folder ini di VS Code (`File > Open Folder`)
2. Install extension "Live Server" (dari Extensions Marketplace, ikon kotak di sidebar kiri)
3. Klik kanan `index.html` → "Open with Live Server"
4. Browser otomatis terbuka dan refresh tiap kali file disimpan

## Status data (per [tanggal terakhir update])

Banyak nilai di aplikasi ini masih **placeholder/contoh**, bukan hasil konfirmasi final:
- Preset dimensi 40kg (C:470/P:575/B:110) dan 50kg (C:495/P:600/B:127) — sudah dikonfirmasi
- Densitas bahan: 1 input netral (default 1,44 g/cm³), tanpa preset semen dan tanpa safety factor
- Chart g (without bottom patch, rentang B 100-140mm) — sudah dikonfirmasi
- Rumus rubber klise dan cutting length Flexa — sudah dikonfirmasi
- Bagian yang MASIH placeholder/belum final: lihat komentar `TODO` atau catatan di dalam `app.js`

## Menambahkan gambar Anda sendiri

1. Taruh file gambar di folder `assets/images/`
2. Di `index.html`, tambahkan tag `<img src="assets/images/nama-file.png" alt="...">` di lokasi yang sesuai
3. Kalau gambar dipakai di banyak tempat / perlu ditampilkan dinamis lewat JavaScript, referensikan path yang sama (`assets/images/...`) di `app.js`

## Rencana pengembangan lanjutan

- Multi-bahasa (Indonesia + Inggris) untuk penggunaan internasional
- Sistem 2 kategori akses (PIN sederhana, client-side)
- Progressive Web App (PWA) untuk versi online + offline sekaligus
- Pola perforasi & rubber klise sebagai gambar SVG dinamis (bukan kotak proporsional sederhana)
