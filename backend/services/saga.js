const {
    getShardByCustomerId,
    getShardByProductId
} = require("./shardRouter");

async function checkout(customerId, items) {
    const customerDb = getShardByCustomerId(customerId);

    // 1. Periksa pelanggan dan produk
    const customer = await customerDb.query(
        "SELECT * FROM customers WHERE customer_id = $1",
        [customerId]
    );

    if (customer.rows.length === 0) {
        throw new Error("Pelanggan tidak ditemukan");
    }

    if (new Set(items.map(item => item.productId)).size !== items.length) {
        throw new Error("ID produk tidak boleh duplikat");
    }

    const products = [];
    let total = 0;

    for (const item of items) {
        const productDb = getShardByProductId(item.productId);

        const result = await productDb.query(
            `SELECT p.product_id, p.product_name, p.price
             FROM products p
             WHERE p.product_id = $1`,
            [item.productId]
        );

        if (result.rows.length === 0) {
            throw new Error(`Produk ${item.productId} tidak ditemukan`);
        }

        const product = result.rows[0];
        const subtotal = Number(product.price) * item.quantity;

        products.push({
            ...product,
            quantity: item.quantity,
            subtotal
        });

        total += subtotal;
    }

    // 2. Buat pesanan berstatus PENDING
    const client = await customerDb.connect();
    let orderId;

    try {
        await client.query("BEGIN");

        const order = await client.query(
            `INSERT INTO orders (customer_id, status, total_amount)
             VALUES ($1, 'PENDING', $2)
             RETURNING order_id`,
            [customerId, total]
        );

        orderId = order.rows[0].order_id;

        for (const product of products) {
            await client.query(
                `INSERT INTO order_items
                 (order_id, customer_id, product_id, product_name,
                  quantity, unit_price, subtotal)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [
                    orderId,
                    customerId,
                    product.product_id,
                    product.product_name,
                    product.quantity,
                    product.price,
                    product.subtotal
                ]
            );
        }

        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }

    // 3. Kurangi stok pada shard produk masing-masing
    const completed = [];

    try {
        for (const product of products) {
            const productDb = getShardByProductId(product.product_id);

            const result = await productDb.query(
                `UPDATE inventory
                 SET stock = stock - $1,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE product_id = $2 AND stock >= $1
                 RETURNING product_id`,
                [product.quantity, product.product_id]
            );

            if (result.rowCount === 0) {
                throw new Error(
                    `Stok ${product.product_name} tidak mencukupi`
                );
            }

            completed.push(product);
        }

        // 4. Semua stok berhasil dikurangi
        await customerDb.query(
            "UPDATE orders SET status = 'COMPLETED' WHERE order_id = $1",
            [orderId]
        );

        return {
            message: "Checkout berhasil",
            order_id: orderId,
            total_amount: total,
            status: "COMPLETED"
        };

    } catch (error) {
        // 5. Compensation: kembalikan stok yang sudah dikurangi
        let compensationFailed = false;

        for (const product of completed.reverse()) {
            try {
                const productDb = getShardByProductId(product.product_id);

                await productDb.query(
                    `UPDATE inventory
                     SET stock = stock + $1,
                         updated_at = CURRENT_TIMESTAMP
                     WHERE product_id = $2`,
                    [product.quantity, product.product_id]
                );
            } catch (compensationError) {
                compensationFailed = true;
                console.error("Kompensasi gagal:", compensationError.message);
            }
        }

        const finalStatus = compensationFailed
            ? "COMPENSATION_FAILED"
            : "CANCELLED";

        try {
            await customerDb.query(
                "UPDATE orders SET status = $1 WHERE order_id = $2",
                [finalStatus, orderId]
            );
        } catch (statusError) {
            console.error("Gagal memperbarui status pesanan:", statusError.message);
        }

        throw new Error(
            compensationFailed
                ? "Checkout gagal dan kompensasi stok belum selesai"
                : `${error.message}. Pesanan dibatalkan dan stok dikembalikan`
        );
    }
}

module.exports = { checkout };
