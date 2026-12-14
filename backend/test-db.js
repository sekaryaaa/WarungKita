const shards = require("./config/database");

async function testConnection() {
    for (const [id, pool] of Object.entries(shards)) {
        try {
            const result = await pool.query("SELECT NOW()");
            console.log(`Shard ${id}: BERHASIL TERHUBUNG`);
        } catch (error) {
            console.log(`Shard ${id}: GAGAL - ${error.message}`);
        } finally {
            await pool.end();
        }
    }
}

testConnection();
