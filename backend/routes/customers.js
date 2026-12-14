const express = require("express");
const router = express.Router();

const shards = require("../config/database");
const { getShardByCustomerId } = require("../services/shardRouter");

// Mengambil satu pelanggan (Single-Shard Query)
router.get("/:id", async (req, res) => {
    try {
        const customerId = Number(req.params.id);

        if (!Number.isInteger(customerId) || customerId < 1) {
            return res.status(400).json({ message: "ID pelanggan tidak valid" });
        }

        const db = getShardByCustomerId(customerId);

        const result = await db.query(
            "SELECT * FROM customers WHERE customer_id = $1",
            [customerId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Pelanggan tidak ditemukan" });
        }

        res.json({
            shard: ((customerId - 1) % 3) + 1,
            data: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Mengambil semua pelanggan (Scatter-Gather Query)
router.get("/", async (req, res) => {
    try {
        const results = await Promise.all(
            Object.entries(shards).map(async ([shardId, db]) => {
                const result = await db.query(
                    "SELECT * FROM customers ORDER BY customer_id"
                );

                return result.rows.map(customer => ({
                    ...customer,
                    shard: Number(shardId)
                }));
            })
        );

        res.json({
            total: results.flat().length,
            data: results.flat().sort((a, b) =>
                a.customer_id - b.customer_id
            )
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
