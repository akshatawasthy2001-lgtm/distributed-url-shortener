const { createClient } = require("redis");

const client = createClient({
  url: "redis://localhost:6379",
});

client.on("error", (err) => {
  console.error("❌ Redis Error:", err);
});

const connectRedis = async () => {
  await client.connect();
  console.log("✅ Redis connected");
};

module.exports = { client, connectRedis };