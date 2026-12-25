# SifirPop!

Game kuiz sifir web untuk sifir 2 hingga 12.

## Pasang sebagai aplikasi telefon

Game ini disediakan sebagai Progressive Web App (PWA). Untuk memasangnya, terbitkan seluruh kandungan folder ini ke GitHub Pages, termasuk `manifest.webmanifest`, `service-worker.js` dan folder `icons`.

- **Android (Chrome):** buka pautan GitHub Pages, tekan menu tiga titik, kemudian pilih `Install app` atau `Add to Home screen`.
- **iPhone/iPad (Safari):** buka pautan GitHub Pages, tekan butang `Share`, pilih `Add to Home Screen`, kemudian tekan `Add`.

Pemasangan memerlukan pautan GitHub Pages menggunakan HTTPS. Selepas laman dibuka sekali dengan internet, halaman game dan asetnya boleh dimuatkan semula tanpa internet. Penghantaran keputusan ke Google Sheet masih memerlukan internet.

## Cara guna

1. Buka `index.html` dalam pelayar.
2. Masukkan nama murid dan nama kelas.
3. Tekan `Masuk`.

Game akan memilih 50 soalan berbeza secara rawak daripada sifir 2 hingga 12. Susunan seperti `2 x 5` dan `5 x 2` dianggap soalan berbeza.

## Level

- Level 1: 10 saat setiap soalan
- Level 2: 7 saat setiap soalan
- Level 3: 5 saat setiap soalan
- Level 4: 3 saat setiap soalan
- Level 5: 2 saat setiap soalan

Setiap level mempunyai 10 soalan. Jika salah 10 soalan, permainan tamat.

## Sambung Google Sheet

1. Buka Google Sheet baharu.
2. Pergi ke `Extensions` > `Apps Script`.
3. Tampal kandungan `google-apps-script.gs`.
4. Klik `Deploy` > `New deployment`.
5. Pilih jenis `Web app`.
6. Tetapkan akses kepada `Anyone`.
7. Salin Web App URL.
8. Tampal URL itu ke dalam `script.js` pada bahagian:

```js
const GOOGLE_SHEET_WEB_APP_URL = "URL_ANDA_DI_SINI";
```

Selepas itu keputusan akan dihantar ke Google Sheet apabila permainan tamat.
