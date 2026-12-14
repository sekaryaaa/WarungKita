const express = require("express");
const router = express.Router();

const { getDistributedSummary } = require("../services/scatterGather");
const { checkout } = require("../services/saga");

// Statistik lintas shard
router.get("/summary", async (req, res) => {
    try {
        const summary = await getDistributedSummary();

        res.json({
            message: "Agregasi data dari 3 shard berhasil",
            data: summary
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Transaksi checkout menggunakan Saga
router.post("/checkout", async (req, res) => {
    try {
        const { customerId, items } = req.body;

        if (
            !Number.isInteger(customerId) || customerId < 1 ||
            !Array.isArray(items) || items.length === 0
        ) {
            return res.status(400).json({
                message: "Data checkout tidak valid"
            });
        }

        for (const item of items) {
            if (
                !Number.isInteger(item.productId) || item.productId < 1 ||
                !Number.isInteger(item.quantity) || item.quantity < 1
            ) {
                return res.status(400).json({
                    message: "ID produk dan jumlah pembelian harus berupa bilangan bulat positif"
                });
            }
        }

        const result = await checkout(customerId, items);
        res.status(201).json(result);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;
