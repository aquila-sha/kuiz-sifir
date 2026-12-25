# Kuiz Sifir Ceria

Game kuiz sifir web untuk sifir 2 hingga 12.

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
