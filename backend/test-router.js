const {
    getShardByCustomerId,
    getShardByProductId
} = require("./services/shardRouter");

async function testRouter() {
    console.log("=== PENGUJIAN SHARD ROUTER ===");

    for (let id = 1; id <= 9; id++) {
        const customerShard = getShardByCustomerId(id);
        const productShard = getShardByProductId(id);

        try {
            const customer = await customerShard.query(
                "SELECT name FROM customers WHERE customer_id = $1",
                [id]
            );

            const product = await productShard.query(
                "SELECT product_name FROM products WHERE product_id = $1",
                [id]
            );

            console.log(
                `ID ${id} | Customer: ${customer.rows[0]?.name || "Tidak ditemukan"} | Product: ${product.rows[0]?.product_name || "Tidak ditemukan"}`
            );
        } catch (error) {
            console.error(error.message);
        }
    }

    process.exit(0);
}

testRouter();
