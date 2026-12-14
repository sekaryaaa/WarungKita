const express = require("express");
const router = express.Router();

const shards = require("../config/database");
const { getShardByProductId } = require("../services/shardRouter");

// Mengambil semua produk dari ketiga shard (Scatter-Gather)
router.get("/", async (req, res) => {
    try {
        const results = await Promise.all(
            Object.entries(shards).map(async ([shardId, db]) => {
                const result = await db.query(`
                    SELECT p.*, i.stock, c.category_name
                    FROM products p
                    JOIN inventory i ON p.product_id = i.product_id
                    JOIN categories c ON p.category_id = c.category_id
                    ORDER BY p.product_id
                `);

                return result.rows.map(product => ({
                    ...product,
                    shard: Number(shardId)
                }));
            })
        );

        res.json({
            total: results.flat().length,
            data: results.flat().sort((a, b) =>
                a.product_id - b.product_id
            )
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Mengambil satu produk berdasarkan ID (Single-Shard)
router.get("/:id", async (req, res) => {
    try {
        const productId = Number(req.params.id);

        if (!Number.isInteger(productId) || productId < 1) {
            return res.status(400).json({ message: "ID produk tidak valid" });
        }

        const db = getShardByProductId(productId);

        const result = await db.query(`
            SELECT p.*, i.stock, c.category_name
            FROM products p
            JOIN inventory i ON p.product_id = i.product_id
            JOIN categories c ON p.category_id = c.category_id
            WHERE p.product_id = $1
        `, [productId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Produk tidak ditemukan" });
        }

        res.json({
            shard: ((productId - 1) % 3) + 1,
            data: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
