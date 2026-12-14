const express = require("express");
const cors = require("cors");

const customerRoutes = require("./routes/customers");
const productRoutes = require("./routes/products");
const orderRoutes = require("./routes/orders");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "API WarungKita berjalan",
        architecture: "Distributed Database - 3 Shards"
    });
});

app.use("/customers", customerRoutes);
app.use("/products", productRoutes);
app.use("/orders", orderRoutes);

app.listen(PORT, () => {
    console.log(`WarungKita berjalan di http://localhost:${PORT}`);
});
