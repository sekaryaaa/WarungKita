# WarungKita – Distributed E-Commerce

WarungKita adalah aplikasi e-commerce sederhana untuk penjualan kebutuhan dapur dan produk harian. Aplikasi ini dibuat sebagai proyek mata kuliah Komputasi Paralel dan Terdistribusi dengan menerapkan konsep Distributed Database menggunakan PostgreSQL dan Docker.

## Teknologi yang Digunakan

- **Backend:** Node.js dan Express.js
- **Database:** PostgreSQL
- **Container:** Docker dan Docker Compose
- **Frontend:** HTML, CSS, JavaScript, Bootstrap
- **Pengujian:** Autocannon
- **Version Control:** Git dan GitHub

## Arsitektur Database

WarungKita menggunakan tiga shard PostgreSQL yang dijalankan melalui Docker Compose.

Pembagian data menggunakan horizontal fragmentation dengan aturan:

- `customers`, `orders`, dan `order_items` dibagi berdasarkan `customer_id`.
- `products` dan `inventory` dibagi berdasarkan `product_id`.
- `categories` direplikasi pada seluruh shard.

Pembagian shard menggunakan rumus:

```text
shard_id = ((id - 1) % jumlah_shard) + 1
```

Backend bertindak sebagai coordinator yang mengatur permintaan ke masing-masing shard.

## Fitur Aplikasi

- Menampilkan daftar produk dan stok.
- Pencarian produk.
- Keranjang belanja.
- Checkout pesanan.
- Pengurangan stok produk.
- Menampilkan struk transaksi.
- Single-shard query.
- Scatter-Gather query.
- Agregasi data lintas shard.
- Transaksi lintas shard menggunakan pola Saga dengan mekanisme kompensasi ketika terjadi kegagalan.

## Struktur Folder

```text
WarungKita/
├── backend/
│   ├── config/
│   ├── routes/
│   ├── services/
│   ├── server.js
│   └── package.json
├── database/
│   ├── init/
│   └── seed/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── docker-compose.yml
├── README.md
└── .gitignore
```

## Cara Menjalankan Aplikasi

### 1. Persiapan

Pastikan perangkat sudah memiliki:

- Docker Desktop dengan WSL Integration aktif.
- Node.js dan npm.
- Git.

### 2. Clone Repository

```bash
git clone https://github.com/sekaryaaa/WarungKita.git
cd WarungKita
```

### 3. Menjalankan Database

Jalankan tiga container PostgreSQL:

```bash
docker compose up -d
```

### 4. Membuat Struktur Database

Jalankan perintah berikut untuk menerapkan schema pada ketiga shard:

```bash
for i in 1 2 3; do
  docker exec -i warungkita-shard$i \
  psql -U warung -d warungkita \
  < database/init/schema.sql
done
```

### 5. Memasukkan Data Awal

Jalankan seed data pada masing-masing shard:

```bash
for i in 1 2 3; do
  docker exec -i warungkita-shard$i \
  psql -U warung -d warungkita \
  -v shard_id=$i -v shard_count=3 \
  < database/seed/data.sql
done
```

### 6. Menjalankan Backend

Masuk ke folder backend:

```bash
cd backend
npm install
```

Jalankan server dengan konfigurasi tiga shard:

```bash
SHARD_COUNT=3 node server.js
```

Backend berjalan pada:

```text
http://localhost:3000
```

### 7. Menjalankan Frontend

Buka folder `frontend`, kemudian jalankan `index.html` menggunakan browser atau VS Code Live Server.

Pastikan backend dan seluruh container database sedang berjalan.

## Endpoint API

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/` | Informasi API |
| GET | `/customers` | Menampilkan seluruh pelanggan |
| GET | `/customers/:id` | Detail pelanggan berdasarkan ID |
| GET | `/products` | Menampilkan seluruh produk |
| GET | `/products/:id` | Detail produk berdasarkan ID |
| GET | `/orders/summary` | Agregasi data lintas shard |
| POST | `/orders/checkout` | Memproses checkout pesanan |

## Pengujian Performa

Pengujian dilakukan menggunakan Autocannon dengan konfigurasi 20 koneksi selama 
