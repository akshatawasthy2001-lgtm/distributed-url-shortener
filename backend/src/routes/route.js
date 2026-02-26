const express = require("express");
const { createUrl, findUrl, incrementClicks } = require("../models/urlModel");
const { client } = require("../config/redisClient");

const router = express.Router();

/* =========================
   CREATE SHORT URL
========================= */
router.post("/shorten", async (req, res) => {
  try {
    console.log("Incoming body:", req.body);

    const { originalUrl } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ error: "originalUrl is required" });
    }

    const shortCode = Math.random().toString(36).substring(2, 8);

    await createUrl(originalUrl, shortCode);

    res.json({
      shortUrl: `http://localhost:5000/${shortCode}`,
    });
  } catch (err) {
    console.error("🔥 SHORTEN ERROR FULL:");
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

/* =========================
   REDIRECT URL
========================= */
router.get("/:shortCode", async (req, res) => {
  try {
    const { shortCode } = req.params;

    console.log("Redirect requested for:", shortCode);

    // 1️⃣ Check Redis first
    const cachedUrl = await client.get(shortCode);

    if (cachedUrl) {
      console.log("⚡ Redis HIT");
      await incrementClicks(shortCode);
      return res.redirect(cachedUrl);
    }

    // 2️⃣ If not in Redis, check DB
    const url = await findUrl(shortCode);

    if (!url) {
      return res.status(404).json({ error: "URL not found" });
    }

    // 3️⃣ Save in Redis for 1 hour
    await client.set(shortCode, url.originalurl, {
      EX: 3600,
    });

    // 4️⃣ Increment clicks
    await incrementClicks(shortCode);

    console.log("📦 Saved to Redis");
   console.log("Redirecting to:", url.originalurl);
    res.redirect(url.originalurl);
  } catch (err) {
    console.error("🔥 REDIRECT ERROR FULL:");
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;