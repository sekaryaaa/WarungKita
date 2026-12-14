
const API_URL = "http://localhost:3000";

let daftarProduk = [];
let keranjang = [];

// FOTO PRODUK
const fotoProduk = {
    "Tomat": "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600",
    "Cabai": "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=600",
    "Wortel": "https://images.unsplash.com/photo-1445282768818-728615cc910a?w=600",
    "Garam": "https://images.unsplash.com/photo-1518110925495-5fe2fda0442b?w=600",
    "Gula": "https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=600",
    "Minyak Goreng": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600",
    "Beras": "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600",
    "Keripik": "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600",
    "Mi Instan": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600"
};

const ikonProduk = {
    "Tomat": "🍅",
    "Cabai": "🌶️",
    "Wortel": "🥕",
    "Garam": "🧂",
    "Gula": "🍬",
    "Minyak Goreng": "🫒",
    "Beras": "🍚",
    "Keripik": "🍟",
    "Mi Instan": "🍜"
};

// FORMAT RUPIAH
function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(angka) || 0);
}

// ESCAPE HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// AMBIL PRODUK DARI API
async function ambilProduk() {
    const container = document.getElementById("daftarProduk");

    try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Gagal mengambil data produk");
        }

        const result = await response.json();
        daftarProduk = result.data || [];

        tampilkanProduk(daftarProduk);

        const total = document.getElementById("totalProduk");
        if (total) total.textContent = daftarProduk.length;

    } catch (error) {
        console.error(error);

        if (container) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <h5>Gagal memuat produk</h5>
                    <p>Pastikan backend WarungKita sedang berjalan.</p>
                </div>
            `;
        }
    }
}

// TAMPILKAN PRODUK
function tampilkanProduk(produk) {
    const container = document.getElementById("daftarProduk");
    if (!container) return;

    if (produk.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                Produk tidak ditemukan.
            </div>
        `;
        return;
    }

    container.innerHTML = produk.map(item => {
        const nama = escapeHTML(item.product_name);
        const foto = fotoProduk[item.product_name] || "";
        const ikon = ikonProduk[item.product_name] || "🛒";
        const stok = Number(item.stock) || 0;
        const harga = Number(item.price) || 0;

        return `
            <div class="col-6 col-md-4 col-lg-3 mb-4">
                <div class="card product-card h-100 border-0 shadow-sm">

                    <div class="product-image position-relative">
                        <div class="product-fallback">${ikon}</div>

                        ${foto ? `
                            <img
                                src="${foto}"
                                alt="${nama}"
                                loading="lazy"
                                onerror="this.style.display='none'"
                            >
                        ` : ""}
                    </div>

                    <div class="card-body d-flex flex-column">
                        <small class="text-muted">
                            ${escapeHTML(item.category_name || "Produk")}
                        </small>

                        <h6 class="fw-bold mt-1">${nama}</h6>

                        <h6 class="text-success fw-bold">
                            ${formatRupiah(harga)}
                        </h6>

                        <small class="text-muted mb-2">
                            Stok: ${stok} ${escapeHTML(item.unit || "")}
                        </small>

                        <small class="text-muted mb-3">
                            Shard ${item.shard || "-"}
                        </small>

                        <button
                            class="btn btn-success mt-auto"
                            onclick="tambahKeranjang(${Number(item.product_id)})"
                            ${stok <= 0 ? "disabled" : ""}
                        >
                            + Keranjang
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

// PENCARIAN PRODUK
function cariProduk() {
    const input = document.getElementById("searchInput");
    if (!input) return;

    const keyword = input.value.toLowerCase();

    const hasil = daftarProduk.filter(item =>
        item.product_name.toLowerCase().includes(keyword) ||
        (item.category_name || "").toLowerCase().includes(keyword)
    );

    tampilkanProduk(hasil);
}

// TAMBAH PRODUK KE KERANJANG
function tambahKeranjang(productId) {
    const produk = daftarProduk.find(
        item => Number(item.product_id) === Number(productId)
    );

    if (!produk) return;

    const itemKeranjang = keranjang.find(
        item => Number(item.product_id) === Number(productId)
    );

    if (itemKeranjang) {
        if (itemKeranjang.quantity >= Number(produk.stock)) {
            alert("Jumlah melebihi stok yang tersedia.");
            return;
        }

        itemKeranjang.quantity++;
    } else {
        keranjang.push({
            ...produk,
            quantity: 1
        });
    }

    perbaruiJumlahKeranjang();
}

// UBAH JUMLAH PRODUK
function ubahJumlah(productId, perubahan) {
    const item = keranjang.find(
        p => Number(p.product_id) === Number(productId)
    );

    if (!item) return;

    const jumlahBaru = item.quantity + perubahan;

    if (jumlahBaru <= 0) {
        hapusKeranjang(productId);
        return;
    }

    if (jumlahBaru > Number(item.stock)) {
        alert("Jumlah melebihi stok yang tersedia.");
        return;
    }

    item.quantity = jumlahBaru;
    perbaruiJumlahKeranjang();
}

// HAPUS PRODUK
function hapusKeranjang(productId) {
    keranjang = keranjang.filter(
        item => Number(item.product_id) !== Number(productId)
    );

    perbaruiJumlahKeranjang();
}

// UPDATE JUMLAH KERANJANG
function perbaruiJumlahKeranjang() {
    const total = keranjang.reduce(
        (jumlah, item) => jumlah + item.quantity,
        0
    );

    const cartCount = document.getElementById("cartCount");
    if (cartCount) cartCount.textContent = total;
}

// HITUNG TOTAL HARGA
function hitungTotal() {
    return keranjang.reduce(
        (total, item) =>
            total + Number(item.price) * item.quantity,
        0
    );
}

// BUAT DAN PERBARUI MODAL
function buatModal(id, judul, isi) {
    let modalElement = document.getElementById(id);

    if (!modalElement) {
        document.body.insertAdjacentHTML("beforeend", `
            <div class="modal fade" id="${id}" tabindex="-1">
                <div class="modal-dialog modal-dialog-centered modal-lg">
                    <div class="modal-content border-0 rounded-4">
                        <div class="modal-header">
                            <h5 class="modal-title fw-bold">${judul}</h5>
                            <button
                                type="button"
                                class="btn-close"
                                data-bs-dismiss="modal">
                            </button>
                        </div>
                        <div class="modal-body"></div>
                    </div>
                </div>
            </div>
        `);

        modalElement = document.getElementById(id);
    }

    modalElement.querySelector(".modal-title").textContent = judul;
    modalElement.querySelector(".modal-body").innerHTML = isi;

    return bootstrap.Modal.getOrCreateInstance(modalElement);
}

// BUKA KERANJANG
function lihatKeranjang() {
    if (keranjang.length === 0) {
        alert("Keranjang masih kosong.");
        return;
    }

    const modal = buatModal(
        "cartModal",
        "Keranjang Belanja",
        tampilkanKeranjang()
    );

    modal.show();
}

// ISI MODAL KERANJANG
function tampilkanKeranjang() {
    return `
        <div class="table-responsive">
            <table class="table align-middle">
                <thead>
                    <tr>
                        <th>Produk</th>
                        <th>Harga</th>
                        <th>Jumlah</th>
                        <th>Subtotal</th>
                        <th></th>
                    </tr>
                </thead>

                <tbody>
                    ${keranjang.map(item => `
                        <tr>
                            <td>${escapeHTML(item.product_name)}</td>

                            <td>${formatRupiah(item.price)}</td>

                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <button
                                        class="btn btn-sm btn-outline-secondary"
                                        onclick="ubahJumlah(${item.product_id}, -1); refreshModalKeranjang()">
                                        -
                                    </button>

                                    ${item.quantity}

                                    <button
                                        class="btn btn-sm btn-outline-secondary"
                                        onclick="ubahJumlah(${item.product_id}, 1); refreshModalKeranjang()">
                                        +
                                    </button>
                                </div>
                            </td>

                            <td>
                                ${formatRupiah(item.price * item.quantity)}
                            </td>

                            <td>
                                <button
                                    class="btn btn-sm btn-danger"
                                    onclick="hapusKeranjang(${item.product_id}); refreshModalKeranjang()">
                                    Hapus
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>

        <div class="d-flex justify-content-between fw-bold fs-5 mb-3">
            <span>Total</span>
            <span class="text-success">${formatRupiah(hitungTotal())}</span>
        </div>

        <button
            class="btn btn-success w-100"
            onclick="bukaCheckout()">
            Lanjut Checkout
        </button>
    `;
}

// REFRESH MODAL KERANJANG
function refreshModalKeranjang() {
    if (keranjang.length === 0) {
        const modalElement = document.getElementById("cartModal");
        const instance = bootstrap.Modal.getInstance(modalElement);

        if (instance) instance.hide();
        return;
    }

    const modal = buatModal(
        "cartModal",
        "Keranjang Belanja",
        tampilkanKeranjang()
    );

    modal.show();
}

// BUKA CHECKOUT
function bukaCheckout() {
    const cartModal = bootstrap.Modal.getInstance(
        document.getElementById("cartModal")
    );

    if (cartModal) cartModal.hide();

    const isi = `
        <form id="formCheckout">

            <div class="mb-3">
                <label class="form-label">Nama Penerima</label>
                <input
                    type="text"
                    class="form-control"
                    id="namaPenerima"
                    required
                    placeholder="Masukkan nama">
            </div>

            <div class="mb-3">
                <label class="form-label">Alamat Pengiriman</label>
                <textarea
                    class="form-control"
                    id="alamatPenerima"
                    rows="3"
                    required
                    placeholder="Masukkan alamat lengkap"></textarea>
            </div>

            <div class="mb-3">
                <label class="form-label">Metode Pembayaran</label>
                <select class="form-select" id="metodePembayaran">
                    <option value="COD">Bayar di Tempat (COD)</option>
                    <option value="Transfer Bank">Transfer Bank</option>
                    <option value="QRIS">QRIS</option>
                </select>
            </div>

            <div class="d-flex justify-content-between fw-bold fs-5 mb-3">
                <span>Total Pembayaran</span>
                <span class="text-success">
                    ${formatRupiah(hitungTotal())}
                </span>
            </div>

            <button
                type="submit"
                class="btn btn-success w-100"
                id="btnCheckout">
                Buat Pesanan
            </button>
        </form>
    `;

    setTimeout(() => {
        const modal = buatModal(
            "checkoutModal",
            "Checkout Pesanan",
            isi
        );

        modal.show();

        document.getElementById("formCheckout").addEventListener(
            "submit",
            prosesCheckout
        );
    }, 300);
}

// PROSES CHECKOUT KE BACKEND
async function prosesCheckout(event) {
    event.preventDefault();

    const nama = document.getElementById("namaPenerima").value.trim();
    const alamat = document.getElementById("alamatPenerima").value.trim();
    const metode = document.getElementById("metodePembayaran").value;

    if (!nama || !alamat || keranjang.length === 0) {
        alert("Lengkapi data checkout terlebih dahulu.");
        return;
    }

    const tombol = document.getElementById("btnCheckout");
    tombol.disabled = true;
    tombol.textContent = "Memproses...";

    const dataPesanan = {
        customerId: 1,
        items: keranjang.map(item => ({
            productId: Number(item.product_id),
            quantity: Number(item.quantity)
        }))
    };

    try {
        const response = await fetch(`${API_URL}/orders/checkout`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dataPesanan)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Checkout gagal.");
        }

        const detailPesanan = {
            nama,
            alamat,
            metode,
            items: [...keranjang],
            orderId: result.order_id,
            total: result.total_amount,
            status: result.status
        };

        keranjang = [];
        perbaruiJumlahKeranjang();

        const checkoutModal = bootstrap.Modal.getInstance(
            document.getElementById("checkoutModal")
        );

        if (checkoutModal) checkoutModal.hide();

        tampilkanStruk(detailPesanan);

        await ambilProduk();

    } catch (error) {
        alert(error.message);
        tombol.disabled = false;
        tombol.textContent = "Buat Pesanan";
    }
}

// TAMPILKAN STRUK
function tampilkanStruk(data) {
    const isi = `
        <div id="isiStruk">

            <div class="text-center mb-4">
                <h3 class="fw-bold text-success">WarungKita</h3>
                <p class="text-muted mb-0">Struk Pembelian</p>
            </div>

            <hr>

            <p>
                <strong>ID Pesanan:</strong><br>
                ${escapeHTML(data.orderId)}
            </p>

            <p>
                <strong>Nama:</strong><br>
                ${escapeHTML(data.nama)}
            </p>

            <p>
                <strong>Alamat:</strong><br>
                ${escapeHTML(data.alamat)}
            </p>

            <p>
                <strong>Pembayaran:</strong><br>
                ${escapeHTML(data.metode)}
            </p>

            <hr>

            <h6 class="fw-bold">Detail Produk</h6>

            <table class="table">
                <tbody>
                    ${data.items.map(item => `
                        <tr>
                            <td>
                                ${escapeHTML(item.product_name)}
                                <br>
                                <small>
                                    ${item.quantity} x ${formatRupiah(item.price)}
                                </small>
                            </td>

                            <td class="text-end">
                                ${formatRupiah(item.quantity * item.price)}
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>

            <hr>

            <div class="d-flex justify-content-between fs-5 fw-bold">
                <span>Total</span>
                <span class="text-success">
                    ${formatRupiah(data.total)}
                </span>
            </div>

            <div class="text-center mt-4">
                <span class="badge bg-success fs-6">
                    ${escapeHTML(data.status)}
                </span>

                <p class="mt-3 text-muted">
                    Terima kasih telah berbelanja di WarungKita!
                </p>
            </div>
        </div>

        <div class="d-flex gap-2 mt-3">
            <button
                class="btn btn-outline-secondary w-50"
                data-bs-dismiss="modal">
                Tutup
            </button>

            <button
                class="btn btn-success w-50"
                onclick="window.print()">
                Cetak Struk
            </button>
        </div>
    `;

    const modal = buatModal(
        "receiptModal",
        "Pesanan Berhasil",
        isi
    );

    modal.show();
}

// JALANKAN SAAT HALAMAN DIBUKA
document.addEventListener("DOMContentLoaded", () => {
    ambilProduk();

    const searchInput = document.getElementById("searchInput");

    if (searchInput) {
        searchInput.addEventListener("input", cariProduk);
    }
});

// HUBUNGKAN DENGAN HTML
window.lihatKeranjang = lihatKeranjang;
window.tambahKeranjang = tambahKeranjang;
window.ubahJumlah = ubahJumlah;
window.hapusKeranjang = hapusKeranjang;
window.bukaCheckout = bukaCheckout;
window.refreshModalKeranjang = refreshModalKeranjang;
