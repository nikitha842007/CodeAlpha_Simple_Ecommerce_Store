// db/seed.js
// Populates the products table with sample data.
// Run with: npm run seed

const db = require("./init");

const products = [
  {
    name: "Wireless Headphones",
    description: "Over-ear Bluetooth headphones with noise cancellation and 30-hour battery life.",
    price: 2499,
    image_url: "https://picsum.photos/seed/headphones/400/400",
    category: "Electronics",
    stock: 25
  },
  {
    name: "Smart Watch",
    description: "Fitness tracker with heart-rate monitor, GPS, and 7-day battery.",
    price: 3999,
    image_url: "https://picsum.photos/seed/smartwatch/400/400",
    category: "Electronics",
    stock: 15
  },
  {
    name: "Cotton T-Shirt",
    description: "100% cotton, breathable, available in multiple colors.",
    price: 499,
    image_url: "https://picsum.photos/seed/tshirt/400/400",
    category: "Clothing",
    stock: 100
  },
  {
    name: "Running Shoes",
    description: "Lightweight running shoes with cushioned sole for daily training.",
    price: 2999,
    image_url: "https://picsum.photos/seed/shoes/400/400",
    category: "Footwear",
    stock: 40
  },
  {
    name: "Backpack",
    description: "Water-resistant 25L backpack with padded laptop compartment.",
    price: 1599,
    image_url: "https://picsum.photos/seed/backpack/400/400",
    category: "Accessories",
    stock: 30
  },
  {
    name: "Coffee Maker",
    description: "Automatic drip coffee maker, makes up to 12 cups.",
    price: 3499,
    image_url: "https://picsum.photos/seed/coffeemaker/400/400",
    category: "Home & Kitchen",
    stock: 20
  },
  {
    name: "Desk Lamp",
    description: "LED desk lamp with adjustable brightness and USB charging port.",
    price: 899,
    image_url: "https://picsum.photos/seed/desklamp/400/400",
    category: "Home & Kitchen",
    stock: 50
  },
  {
    name: "Bluetooth Speaker",
    description: "Portable waterproof speaker with 12-hour playtime.",
    price: 1999,
    image_url: "https://picsum.photos/seed/speaker/400/400",
    category: "Electronics",
    stock: 35
  }
];

const insert = db.prepare(`
  INSERT INTO products (name, description, price, image_url, category, stock)
  VALUES (@name, @description, @price, @image_url, @category, @stock)
`);

const countRow = db.prepare("SELECT COUNT(*) AS count FROM products").get();

if (countRow.count === 0) {
  const insertMany = db.transaction((items) => {
    for (const item of items) insert.run(item);
  });
  insertMany(products);
  console.log(`Seeded ${products.length} products.`);
} else {
  console.log(`Products table already has ${countRow.count} rows — skipping seed.`);
}
