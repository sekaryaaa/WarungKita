
const shards = require("../config/database");

const shardCount = Object.keys(shards).length;

// Menentukan shard berdasarkan ID pelanggan
function getShardByCustomerId(customerId) {
    const shardId = ((customerId - 1) % shardCount) + 1;
    return shards[shardId];
}

// Menentukan shard berdasarkan ID produk
function getShardByProductId(productId) {
    const shardId = ((productId - 1) % shardCount) + 1;
    return shards[shardId];
}

module.exports = {
    getShardByCustomerId,
    getShardByProductId
};
