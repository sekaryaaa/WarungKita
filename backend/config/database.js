
const { Pool } = require("pg");

const commonConfig = {
    user: "warung",
    password: "warung123",
    database: "warungkita",
    host: "localhost",
};

const allShards = {
    1: new Pool({
        ...commonConfig,
        port: 5433,
    }),

    2: new Pool({
        ...commonConfig,
        port: 5434,
    }),

    3: new Pool({
        ...commonConfig,
        port: 5435,
    }),
};

const shardCount = Number(process.env.SHARD_COUNT || 3);

if (![1, 2, 3].includes(shardCount)) {
    throw new Error("SHARD_COUNT harus bernilai 1, 2, atau 3");
}

const shards = {};

for (let i = 1; i <= shardCount; i++) {
    shards[i] = allShards[i];
}

module.exports = shards;
