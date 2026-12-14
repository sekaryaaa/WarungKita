const shards = require("../config/database");

async function getDistributedSummary() {
    // Mengambil ringkasan dari seluruh shard secara bersamaan
    const results = await Promise.all(
        Object.entries(shards).map(async ([shardId, db]) => {
            const result = await db.query(`
                SELECT
                    (SELECT COUNT(*) FROM customers) AS total_customers,
                    (SELECT COUNT(*) FROM products) AS total_products,
                    (SELECT COALESCE(SUM(stock), 0) FROM inventory) AS total_stock
            `);

            return {
                shard: Number(shardId),
                ...result.rows[0]
            };
        })
    );

    // Menggabungkan hasil dari ketiga shard
    return {
        total_customers: results.reduce(
            (sum, row) => sum + Number(row.total_customers), 0
        ),
        total_products: results.reduce(
            (sum, row) => sum + Number(row.total_products), 0
        ),
        total_stock: results.reduce(
            (sum, row) => sum + Number(row.total_stock), 0
        ),
        detail_per_shard: results
    };
}

module.exports = { getDistributedSummary };
