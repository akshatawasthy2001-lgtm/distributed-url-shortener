const pool = require("../db");

const createUrl = async (originalUrl, shortCode) => {
  await pool.query(
    "INSERT INTO urls (originalurl, shortcode, clicks) VALUES ($1,$2,0)",
    [originalUrl, shortCode]
  );
};

const findUrl = async (shortCode) => {
  const result = await pool.query(
    "SELECT * FROM urls WHERE shortcode=$1",
    [shortCode]
  );
  return result.rows[0];
};

const incrementClicks = async (shortCode) => {
  await pool.query(
    "UPDATE urls SET clicks = clicks + 1 WHERE shortcode=$1",
    [shortCode]
  );
};

module.exports = { createUrl, findUrl, incrementClicks };