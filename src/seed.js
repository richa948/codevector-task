const pool = require("./db");

const categories = [
  "Electronics",
  "Clothing",
  "Books",
  "Furniture",
  "Sports",
  "Beauty",
  "Toys",
  "Automotive",
  "Food",
  "Garden",
];

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomPrice = () => (Math.random() * 9900 + 100).toFixed(2);

async function seed() {
  const client = await pool.connect()

  try {
    console.log('Seeding 200,000 products...')

    const BATCH_SIZE = 1000
    const TOTAL = 200000

    for (let i = 0; i < TOTAL; i += BATCH_SIZE) {
        const values = []
      const placeholders = []

      for (let j = 0; j < BATCH_SIZE; j++) {
        const idx = j * 4
        const category = randomItem(categories)
        const name = `${category} Product ${i + j + 1}`
        const price = randomPrice()
        const createdAt = new Date(
          Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 730
        )

        values.push(name, category, price, createdAt)
        placeholders.push(
          `($${idx + 1}, $${idx + 2}, $${idx + 3}, $${idx + 4})`
        )
      }

      await client.query(
        `INSERT INTO products (name, category, price, created_at)
         VALUES ${placeholders.join(', ')}`,
        values
      )

      console.log(`Inserted ${Math.min(i + BATCH_SIZE, TOTAL)} / ${TOTAL}`)
    }
    
}
 catch (err) {
    console.error('Seed error:', err)
  } finally {
    client.release()
    await pool.end()
  }
}

seed()

