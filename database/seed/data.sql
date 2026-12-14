-- Kategori direplikasi ke semua shard
INSERT INTO categories VALUES
(1, 'Sayuran'),
(2, 'Bumbu Dapur'),
(3, 'Bahan Pokok'),
(4, 'Makanan Ringan')
ON CONFLICT DO NOTHING;

-- Data pelanggan dibagi berdasarkan customer_id
INSERT INTO customers (customer_id, name, email, phone, address)
SELECT *
FROM (VALUES
(1, 'Andi', 'andi@gmail.com', '081234567801', 'Sukabumi'),
(2, 'Budi', 'budi@gmail.com', '081234567802', 'Sukabumi'),
(3, 'Citra', 'citra@gmail.com', '081234567803', 'Sukabumi'),
(4, 'Dina', 'dina@gmail.com', '081234567804', 'Cisaat'),
(5, 'Eka', 'eka@gmail.com', '081234567805', 'Cisaat'),
(6, 'Fajar', 'fajar@gmail.com', '081234567806', 'Cisaat'),
(7, 'Rina', 'rina@gmail.com', '081234567807', 'Cibadak'),
(8, 'Sinta', 'sinta@gmail.com', '081234567808', 'Cibadak'),
(9, 'Rudi', 'rudi@gmail.com', '081234567809', 'Cibadak')
) AS data(customer_id, name, email, phone, address)
WHERE ((customer_id - 1) % :shard_count) + 1 = :shard_id
ON CONFLICT DO NOTHING;

-- Data produk dibagi berdasarkan product_id
INSERT INTO products (product_id, category_id, product_name, price, unit, description)
SELECT *
FROM (VALUES
(1, 1, 'Tomat', 12000, 'kg', 'Tomat segar'),
(2, 1, 'Cabai', 30000, 'kg', 'Cabai merah'),
(3, 1, 'Wortel', 14000, 'kg', 'Wortel segar'),
(4, 2, 'Garam', 5000, 'pcs', 'Garam dapur'),
(5, 2, 'Gula', 16000, 'kg', 'Gula pasir'),
(6, 3, 'Minyak Goreng', 18000, 'liter', 'Minyak goreng'),
(7, 3, 'Beras', 15000, 'kg', 'Beras lokal'),
(8, 4, 'Keripik', 10000, 'bungkus', 'Keripik kentang'),
(9, 4, 'Mi Instan', 3500, 'pcs', 'Mi instan')
) AS data(product_id, category_id, product_name, price, unit, description)
WHERE ((product_id - 1) % :shard_count) + 1 = :shard_id
ON CONFLICT DO NOTHING;

-- Stok mengikuti lokasi produk
INSERT INTO inventory (product_id, stock)
SELECT *
FROM (VALUES
(1, 50),
(2, 30),
(3, 40),
(4, 40),
(5, 60),
(6, 50),
(7, 100),
(8, 75),
(9, 120)
) AS data(product_id, stock)
WHERE ((product_id - 1) % :shard_count) + 1 = :shard_id
ON CONFLICT DO NOTHING;
