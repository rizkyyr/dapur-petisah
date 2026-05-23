# Dapur Petisah - Web Bahan Masak & Backoffice CMS

Website ini adalah platform katalog online interaktif premium untuk **Dapur Petisah** (Medan) yang menjual bahan masakan segar dan olahan teri khas Pasar Petisah. Dilengkapi dengan **Backoffice CMS (Admin Panel)** dinamis untuk memperbarui harga harian, nama, unit, ikon, dan deskripsi produk secara langsung di server VPS tanpa mengedit kode manual.

---

## 🚀 Fitur Utama
1. **Dynamic Catalog**: Mengambil daftar bahan pangan dan harga langsung dari database API server.
2. **Backoffice CMS Panel (`/admin.html`)**: Halaman khusus admin untuk memperbarui database produk. Dilindungi oleh otentikasi kata sandi.
3. **Persistensi File JSON**: Data disimpan pada server di file `data/products.json`. Sangat ringan dan tidak membutuhkan instalasi database berat (seperti MySQL/PostgreSQL).
4. **Indikator Naik/Turun Harga**: Menghitung secara otomatis selisih harga hari ini dan kemarin, menampilkan badge visual hijau (`▼ Turun`), merah (`▲ Naik`), atau abu-abu (`= Stabil`).
5. **Keranjang Belanja Drawer & WhatsApp Order**: Tombol "Beli" menyusun daftar belanja, menghitung subtotal (gratis ongkir), dan mengirim detail lengkap beserta nama/alamat pemesan langsung ke WhatsApp toko.

---

## 📂 Struktur Proyek
```text
dapur-petisah/
├── data/
│   └── products.json   # DATABASE PERSISTEN (Dibuat otomatis oleh server)
├── public/
│   ├── index.html      # Halaman utama pembeli (SEO & Responsif)
│   ├── admin.html      # Dashboard CMS Backoffice
│   ├── admin.js        # Logika login & editor CMS
│   ├── app.js          # Logika katalog pembeli & integrasi keranjang/WA
│   ├── styles.css      # Desain styling premium
│   └── hero.png        # Banner visual bahan makanan segar
├── package.json        # Konfigurasi dependensi Node.js
├── server.js           # Server Express.js (REST API & Penyaji Statis)
└── README.md           # Dokumentasi ini
```

---

## 1. Menjalankan di Komputer Lokal

### Prasyarat
Instal [Node.js](https://nodejs.org/) di komputer Anda.

### Langkah-langkah
1. Masuk ke terminal/cmd di dalam direktori `dapur-petisah`.
2. Instal modul dependensi:
   ```bash
   npm install
   ```
3. Jalankan server:
   ```bash
   npm start
   ```
4. Buka browser Anda:
   * **Halaman Depan Pembeli**: [http://localhost:3000](http://localhost:3000)
   * **Halaman Backoffice Admin**: [http://localhost:3000/admin.html](http://localhost:3000/admin.html)

---

## 2. Cara Mengubah Kata Sandi Admin
Secara default, kata sandi masuk ke `/admin.html` adalah `petisah123`.

Untuk mengubah kata sandi pada server VPS:
* **Metode 1 (Variabel Lingkungan di VPS)**:
  Jalankan server Node dengan menyuntikkan variabel `ADMIN_PASSWORD`:
  ```bash
  ADMIN_PASSWORD="sandi_baru_anda" npm start
  ```
* **Metode 2 (Menggunakan PM2 di VPS)**:
  Jika menggunakan PM2, Anda bisa mendefinisikannya dalam file `ecosystem.config.js`:
  ```javascript
  module.exports = {
    apps: [{
      name: "dapur-petisah",
      script: "server.js",
      env: {
        ADMIN_PASSWORD: "sandi_baru_anda",
        PORT: 3000
      }
    }]
  }
  ```
  Lalu jalankan dengan `pm2 start ecosystem.config.js`.

---

## 3. Cara Mengubah Nomor WhatsApp Penerima Order
Buka file `public/app.js` dan edit nilai variabel berikut:
```javascript
// Temukan di baris ~369
const storePhoneNumber = "6281234567890";
```
Ganti `"6281234567890"` dengan nomor WhatsApp toko Anda (gunakan kode negara `62` di awal, tanpa tanda `+` atau spasi).

---

## 4. Cara Upload dan Deploy ke VPS

Aplikasi Node.js ini dapat dengan mudah diunggah ke VPS Linux (Ubuntu/Debian) Anda.

### Langkah 1: Transfer Folder ke VPS
Kirim seluruh folder `dapur-petisah` (kecuali `node_modules`) menggunakan SCP atau FTP:
```bash
scp -r ./dapur-petisah username@IP_VPS_ANDA:/var/www/dapur-petisah
```

### Langkah 2: Konfigurasi di Terminal VPS
Masuk ke terminal VPS via SSH, kemudian jalankan langkah ini:
```bash
# Update sistem
sudo apt update

# Instal Node.js & NPM
sudo apt install -y nodejs npm

# Instal PM2 secara global
sudo npm install -y -g pm2

# Masuk ke direktori web & instal dependensi
cd /var/www/dapur-petisah
npm install --production

# Jalankan server menggunakan PM2 agar berjalan 24 jam non-stop
ADMIN_PASSWORD="SandiUtamaTokoAnda" pm2 start server.js --name "dapur-petisah"
pm2 save
pm2 startup
```

### Langkah 3: Setup Nginx Reverse Proxy
Pasang Nginx di VPS:
```bash
sudo apt install -y nginx
```
Buat server block config:
```bash
sudo nano /etc/nginx/sites-available/dapur-petisah
```
Tempelkan konfigurasi reverse proxy ini:
```nginx
server {
    listen 80;
    server_name domainanda.com www.domainanda.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
Aktifkan dan restart Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/dapur-petisah /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Langkah 4: Aktifkan SSL HTTPS Gratis
WhatsApp API berjalan optimal di sambungan aman HTTPS. Pasang SSL gratis Let's Encrypt:
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d domainanda.com -d www.domainanda.com
```
Certbot akan mengonfigurasi otomatis pengalihan HTTP ke HTTPS secara aman. Database JSON Anda di `/var/www/dapur-petisah/data/products.json` akan terus menyimpan perubahan harga yang Anda lakukan dari admin panel secara permanen!
