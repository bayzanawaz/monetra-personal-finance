# Monetra — Aplikasi Keuangan Pribadi

Monetra adalah aplikasi pencatatan dan pemantauan keuangan pribadi berbasis **Google Apps Script** dan **Google Sheets**. Antarmukanya dirancang mobile-first agar transaksi dapat dicatat langsung dari HP maupun browser desktop.

> **Penting:** GitHub digunakan untuk menyimpan dan membagikan source code. Aplikasi ini tetap dijalankan melalui Google Apps Script dan menggunakan Google Sheets sebagai database. File ini bukan aplikasi statis yang bisa langsung dijalankan dengan GitHub Pages.

## Fitur

- Dashboard ringkasan saldo seluruh dompet.
- Lima dompet: BCA, SeaBank, Cash, Tabungan, dan Dana Darurat.
- Pencatatan pemasukan dan pengeluaran.
- Kategori transaksi yang dapat dikelola dari konfigurasi backend.
- Transfer antar-dompet.
- Alokasi ke Tabungan dan Dana Darurat.
- Riwayat transaksi.
- Grafik pengeluaran berdasarkan kategori.
- Fitur sembunyikan/tampilkan nominal uang.
- Tampilan responsif untuk HP dan desktop.
- Google Sheets sebagai penyimpanan data.

## Teknologi

- Google Apps Script (backend dan web app)
- HTML, CSS, dan JavaScript (frontend)
- Google Sheets (database)

## Struktur repository

```text
monetra/
├── Code.gs          # Backend Google Apps Script
├── Index.html       # Antarmuka aplikasi
├── appsscript.json  # Manifest project Apps Script
├── .gitignore
└── README.md
```

## Persiapan

Pastikan kamu memiliki:

1. Akun Google.
2. Google Sheets yang akan digunakan sebagai database.
3. Akses ke [Google Apps Script](https://script.google.com/).
4. Akun GitHub untuk menyimpan source code (opsional untuk menjalankan aplikasi).

## Cara menggunakan / instalasi

### 1. Siapkan Google Sheets

1. Buat spreadsheet baru di Google Sheets atau gunakan spreadsheet milikmu.
2. Salin ID spreadsheet dari URL.

   Contoh URL:

   ```text
   https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
   ```

3. Simpan ID tersebut untuk konfigurasi pada langkah berikutnya.
4. Jangan membagikan spreadsheet berisi data keuangan pribadi secara publik.

Monetra akan membuat atau melengkapi sheet yang dibutuhkan saat aplikasi pertama kali dibuka. Sheet yang digunakan meliputi `Pemasukan`, `Pengeluaran`, `Tabungan`, `Dana Darurat`, `Saldo Akun`, dan `Mutasi Akun`.

**Jika menggunakan spreadsheet yang sudah berisi data:** gunakan spreadsheet tersebut dan jangan menghapus sheet atau riwayat transaksi yang sudah ada. Baris akun yang sudah ada di `Saldo Akun` tidak akan ditimpa oleh proses inisialisasi. Lakukan backup spreadsheet sebelum migrasi atau pengujian.

### 2. Buat project Google Apps Script

1. Buka [Google Apps Script](https://script.google.com/).
2. Pilih **New project**.
3. Ubah nama project menjadi `Monetra`.
4. Buka file `Code.gs` bawaan, lalu ganti seluruh isinya dengan source code dari repository ini.
5. Buat file HTML melalui tombol **+** → **HTML**, beri nama `Index` (tanpa ekstensi), lalu salin seluruh isi `Index.html` dari repository.
6. Pastikan file `appsscript.json` sesuai dengan manifest di repository. Jika perlu, aktifkan **Show "appsscript.json" manifest file** pada Project Settings lalu sesuaikan isinya.

### 3. Atur Script Properties

Jangan menaruh ID spreadsheet atau data saldo pribadi di repository publik.

1. Di Apps Script, buka **Project Settings** (ikon roda gigi).
2. Cari bagian **Script Properties**.
3. Tambahkan properti berikut:

| Property | Value |
|---|---|
| `SPREADSHEET_ID` | ID Google Sheets milikmu |
| `INITIAL_BALANCES_JSON` | Opsional; JSON saldo awal untuk akun yang belum ada |

Contoh nilai `INITIAL_BALANCES_JSON` (ganti angka sesuai kebutuhan pribadi; jangan commit nilai asli ke GitHub):

```json
{"BCA":0,"SeaBank":0,"Cash":0,"Tabungan":0,"Dana Darurat":0}
```

Jika `INITIAL_BALANCES_JSON` tidak diisi, akun baru yang belum ditemukan akan dibuat dengan saldo awal `0`. Baris akun yang sudah ada tidak diubah.

`INITIAL_BALANCES_JSON` harus berupa JSON satu baris yang valid. Nama akun harus sesuai: `BCA`, `SeaBank`, `Cash`, `Tabungan`, dan `Dana Darurat`.

### 4. Simpan dan jalankan

1. Klik **Save**.
2. Pilih fungsi `getBootstrap` dari daftar fungsi, lalu klik **Run**.
3. Berikan izin akses yang diminta Google untuk mengakses spreadsheet.
4. Periksa Google Sheets untuk memastikan sheet dan header telah disiapkan.
5. Jika terjadi error konfigurasi, periksa kembali `SPREADSHEET_ID` pada Script Properties.

### 5. Deploy sebagai Web App

1. Klik **Deploy** → **New deployment**.
2. Klik ikon roda gigi dan pilih **Web app**.
3. Pada **Execute as**, pilih akun yang memiliki akses ke spreadsheet.
4. Pada **Who has access**, pilih opsi paling terbatas yang sesuai kebutuhan. Untuk aplikasi keuangan pribadi, hindari akses publik jika tidak diperlukan.
5. Klik **Deploy**, selesaikan otorisasi, lalu buka URL Web App yang diberikan.
6. Simpan URL tersebut sebagai pintasan di layar utama HP jika ingin mengaksesnya dengan cepat.

Setiap kali memperbarui kode, buka **Deploy** → **Manage deployments** → **Edit** → pilih **New version** → **Deploy**.

## Cara mencatat transaksi

1. Buka URL Web App Monetra.
2. Tunggu sampai dashboard terhubung dengan Google Sheets.
3. Pilih menu pemasukan atau pengeluaran.
4. Isi tanggal, nominal, kategori, akun/dompet, dan catatan jika diperlukan.
5. Simpan transaksi.
6. Periksa dashboard dan riwayat transaksi untuk memastikan data tercatat.

Untuk memindahkan uang antar-dompet, gunakan fitur transfer agar saldo dompet asal berkurang dan saldo dompet tujuan bertambah. Transfer antar-dompet sendiri bukan pemasukan atau pengeluaran bersih.

## Mengunggah project ke GitHub

### Melalui website GitHub

1. Masuk ke [GitHub](https://github.com/).
2. Klik **New repository**.
3. Isi nama repository, misalnya `monetra`.
4. Tambahkan deskripsi:

   `Monetra adalah aplikasi keuangan pribadi berbasis Google Apps Script dan Google Sheets untuk mencatat pemasukan, pengeluaran, transfer antar-dompet, tabungan, dana darurat, serta memantau kondisi keuangan melalui dashboard responsif.`

5. Tentukan **Public** atau **Private**. Jika ingin membagikan source code, pilih Public setelah memastikan tidak ada data rahasia.
6. Buat repository.
7. Klik **Add file** → **Upload files**.
8. Unggah `Code.gs`, `Index.html`, `appsscript.json`, `.gitignore`, dan `README.md`.
9. Klik **Commit changes**.

### Melalui Git

Jika Git sudah terpasang, jalankan perintah berikut dari folder project:

```bash
git init
git add .
git commit -m "Initial commit: Monetra personal finance app"
git branch -M main
git remote add origin https://github.com/USERNAME/monetra.git
git push -u origin main
```

Ganti `USERNAME` dengan username GitHub milikmu.

## Keamanan dan privasi

- Jangan unggah ID spreadsheet pribadi, data transaksi, saldo, token, password, atau kredensial ke GitHub.
- Simpan konfigurasi pribadi di **Script Properties**, bukan di source code.
- Jangan mengubah akses spreadsheet menjadi publik.
- Batasi akses Web App sesuai kebutuhan. Pengaturan akses yang terlalu terbuka dapat memungkinkan orang lain menggunakan aplikasi dengan hak akses yang diberikan saat deployment.
- Buat salinan/backup Google Sheets secara berkala.
- Repository publik berarti source code dapat dilihat dan disalin orang lain; gunakan repository Private jika ingin membatasi akses.

## Catatan

- Monetra menggunakan Google Sheets sebagai database; GitHub hanya menyimpan source code.
- GitHub Pages tidak menjalankan backend Google Apps Script. Untuk menjalankan aplikasi, deploy project melalui Google Apps Script.
- Uji terlebih dahulu menggunakan salinan spreadsheet sebelum menghubungkan ke data keuangan utama.
- Pastikan saldo dan riwayat transaksi sudah benar setelah instalasi atau perubahan kode.
