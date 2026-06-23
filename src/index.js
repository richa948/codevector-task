const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();

app.use(
  cors({
    origin: "*",
  }),
);
app.use(express.json());

app.get("/products", async (req, res) => {
  try {
    const limit = 20;
    const { cursor, category } = req.query;

    let query;
    let params;

    if (category && cursor) {
      query = `SELECT * FROM products 
               WHERE category = $1 AND created_at < $2 
               ORDER BY created_at DESC LIMIT $3`;
      params = [category, cursor, limit];
    } else if (category) {
      query = `SELECT * FROM products 
               WHERE category = $1 
               ORDER BY created_at DESC LIMIT $2`;
      params = [category, limit];
    } else if (cursor) {
      query = `SELECT * FROM products 
               WHERE created_at < $1 
               ORDER BY created_at DESC LIMIT $2`;
      params = [cursor, limit];
    } else {
      query = `SELECT * FROM products 
               ORDER BY created_at DESC LIMIT $1`;
      params = [limit];
    }

    const result = await pool.query(query, params);
    const products = result.rows;

    const nextCursor =
      products.length === limit
        ? products[products.length - 1].created_at
        : null;

    res.json({
      data: products,
      nextCursor: nextCursor,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.get("/categories", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT DISTINCT category FROM products ORDER BY category",
    );
    res.json({ data: result.rows.map((r) => r.category) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log(`Server running on port ${process.env.PORT || 3000}`);
});