const express = require("express");
const routes = require("./routes/route");

const path = require("path");
const redisPath = path.resolve(__dirname, "./config/redisClient.js");
console.log("REDIS PATH:", redisPath);

const redisModule = require(redisPath);
console.log("REDIS MODULE:", redisModule);
console.log("REDIS MODULE:", redisModule);

const { connectRedis } = redisModule;

const app = express();

app.use(express.json());
app.use("/", routes);

const startServer = async () => {
  await connectRedis();

  app.listen(5000, () => {
    console.log("🚀 Server running on http://localhost:5000");
  });
};

startServer();