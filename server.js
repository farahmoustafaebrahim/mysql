// Postman collection link:
// https://farahmoustafaebrahim-4267084.postman.co/workspace/263be043-1ef3-4276-8342-a3fd09364235/collection/60449656-f880b670-7e9c-4896-8c5a-ed7952edc5d4?action=share&source=copy-link&creator=60449656

const express = require("express");
const { connectDB, getPool } = require("./db");

const app = express();
app.use(express.json());

// ================= Products =================

// create product
app.post("/products", async (req, res) => {
  const { ProductName, Price, StockQuantity, SupplierID } = req.body;
  const db = getPool();

  const [result] = await db.query(
    "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)",
    [ProductName, Price, StockQuantity, SupplierID]
  );

  res.status(201).json({ message: "Product added successfully.", ProductID: result.insertId });
});

// get all products
app.get("/products", async (req, res) => {
  const [products] = await getPool().query("SELECT * FROM Products");
  res.json(products);
});

// update price of Bread to 25 (Q7)
app.patch("/products/bread/price", async (req, res) => {
  const [result] = await getPool().query(
    "UPDATE Products SET Price = 25.00 WHERE ProductName = 'Bread'"
  );

  if (!result.affectedRows) {
    return res.status(404).json({ message: "Bread not found." });
  }

  res.json({ message: "Bread price updated to 25.00" });
});

// delete Eggs (Q8)
app.delete("/products/eggs", async (req, res) => {
  const [result] = await getPool().query("DELETE FROM Products WHERE ProductName = 'Eggs'");

  if (!result.affectedRows) {
    return res.status(404).json({ message: "Eggs not found." });
  }

  res.json({ message: "Eggs deleted successfully." });
});

// get product by id
app.get("/products/:id", async (req, res) => {
  const [rows] = await getPool().query("SELECT * FROM Products WHERE ProductID = ?", [
    req.params.id,
  ]);

  if (!rows.length) {
    return res.status(404).json({ message: "Product not found." });
  }

  res.json(rows[0]);
});

// update product
app.patch("/products/:id", async (req, res) => {
  const { ProductName, Price, StockQuantity, SupplierID } = req.body;

  // if a field is not sent it keeps its old value
  const [result] = await getPool().query(
    `UPDATE Products SET
      ProductName = COALESCE(?, ProductName),
      Price = COALESCE(?, Price),
      StockQuantity = COALESCE(?, StockQuantity),
      SupplierID = COALESCE(?, SupplierID)
    WHERE ProductID = ?`,
    [ProductName ?? null, Price ?? null, StockQuantity ?? null, SupplierID ?? null, req.params.id]
  );

  if (!result.affectedRows) {
    return res.status(404).json({ message: "Product not found." });
  }

  res.json({ message: "Product updated successfully." });
});

// delete product
app.delete("/products/:id", async (req, res) => {
  const [result] = await getPool().query("DELETE FROM Products WHERE ProductID = ?", [
    req.params.id,
  ]);

  if (!result.affectedRows) {
    return res.status(404).json({ message: "Product not found." });
  }

  res.json({ message: "Product deleted successfully." });
});

// ================= Suppliers =================

// create supplier
app.post("/suppliers", async (req, res) => {
  const { SupplierName, ContactNumber } = req.body;

  const [result] = await getPool().query(
    "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)",
    [SupplierName, ContactNumber]
  );

  res.status(201).json({ message: "Supplier added successfully.", SupplierID: result.insertId });
});

// get all suppliers
app.get("/suppliers", async (req, res) => {
  const [suppliers] = await getPool().query("SELECT * FROM Suppliers");
  res.json(suppliers);
});

// update supplier
app.patch("/suppliers/:id", async (req, res) => {
  const { SupplierName, ContactNumber } = req.body;

  const [result] = await getPool().query(
    `UPDATE Suppliers SET
      SupplierName = COALESCE(?, SupplierName),
      ContactNumber = COALESCE(?, ContactNumber)
    WHERE SupplierID = ?`,
    [SupplierName ?? null, ContactNumber ?? null, req.params.id]
  );

  if (!result.affectedRows) {
    return res.status(404).json({ message: "Supplier not found." });
  }

  res.json({ message: "Supplier updated successfully." });
});

// delete supplier
app.delete("/suppliers/:id", async (req, res) => {
  const [result] = await getPool().query("DELETE FROM Suppliers WHERE SupplierID = ?", [
    req.params.id,
  ]);

  if (!result.affectedRows) {
    return res.status(404).json({ message: "Supplier not found." });
  }

  res.json({ message: "Supplier deleted successfully." });
});

// ================= Sales =================

// record a sale
app.post("/sales", async (req, res) => {
  const { ProductID, QuantitySold, SaleDate } = req.body;
  const db = getPool();

  const [products] = await db.query("SELECT * FROM Products WHERE ProductID = ?", [ProductID]);
  if (!products.length) {
    return res.status(404).json({ message: "Product not found." });
  }

  if (products[0].StockQuantity < QuantitySold) {
    return res.status(400).json({ message: "Not enough stock." });
  }

  await db.query("INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)", [
    ProductID,
    QuantitySold,
    SaleDate,
  ]);

  // decrease the stock
  await db.query("UPDATE Products SET StockQuantity = StockQuantity - ? WHERE ProductID = ?", [
    QuantitySold,
    ProductID,
  ]);

  res.status(201).json({ message: "Sale recorded successfully." });
});

// get all sales
app.get("/sales", async (req, res) => {
  const [sales] = await getPool().query("SELECT * FROM Sales");
  res.json(sales);
});

// get sales for a specific product
app.get("/sales/product/:productId", async (req, res) => {
  const [sales] = await getPool().query("SELECT * FROM Sales WHERE ProductID = ?", [
    req.params.productId,
  ]);

  if (!sales.length) {
    return res.status(404).json({ message: "No sales for this product." });
  }

  res.json(sales);
});

// ================= Alter Tables (Q5) =================

app.patch("/alter/add-category", async (req, res) => {
  await getPool().query("ALTER TABLE Products ADD COLUMN Category VARCHAR(100)");
  res.json({ message: "Category column added." });
});

app.patch("/alter/remove-category", async (req, res) => {
  await getPool().query("ALTER TABLE Products DROP COLUMN Category");
  res.json({ message: "Category column removed." });
});

app.patch("/alter/contact-number", async (req, res) => {
  await getPool().query("ALTER TABLE Suppliers MODIFY ContactNumber VARCHAR(15)");
  res.json({ message: "ContactNumber changed to VARCHAR(15)." });
});

app.patch("/alter/product-name-not-null", async (req, res) => {
  await getPool().query("ALTER TABLE Products MODIFY ProductName TEXT NOT NULL");
  res.json({ message: "ProductName is now NOT NULL." });
});

// ================= Insert Data (Q6) =================

app.post("/seed", async (req, res) => {
  const db = getPool();

  const [exists] = await db.query("SELECT * FROM Suppliers WHERE SupplierName = 'FreshFoods'");
  if (exists.length) {
    return res.status(409).json({ message: "Data already inserted." });
  }

  // a) supplier
  const [supplier] = await db.query(
    "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES ('FreshFoods', '01001234567')"
  );
  const supplierId = supplier.insertId;

  // b) products
  await db.query(
    "INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?)",
    ["Milk", 15.0, 50, supplierId, "Bread", 10.0, 30, supplierId, "Eggs", 20.0, 40, supplierId]
  );

  // c) sale of 2 milk
  const [milk] = await db.query("SELECT ProductID FROM Products WHERE ProductName = 'Milk'");
  await db.query("INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, 2, '2025-05-20')", [
    milk[0].ProductID,
  ]);

  res.status(201).json({ message: "Data inserted successfully." });
});

// ================= Reports =================

// Q9 total quantity sold for each product
app.get("/reports/total-sold", async (req, res) => {
  const [rows] = await getPool().query(`
    SELECT p.ProductName, IFNULL(SUM(s.QuantitySold), 0) AS TotalSold
    FROM Products p
    LEFT JOIN Sales s ON p.ProductID = s.ProductID
    GROUP BY p.ProductID, p.ProductName
  `);
  res.json(rows);
});

// Q10 product with the highest stock
app.get("/reports/highest-stock", async (req, res) => {
  const [rows] = await getPool().query(
    "SELECT * FROM Products ORDER BY StockQuantity DESC LIMIT 1"
  );
  res.json(rows[0] || { message: "No products found." });
});

// Q11 suppliers whose names start with F
app.get("/reports/suppliers-f", async (req, res) => {
  const [rows] = await getPool().query("SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'");
  res.json(rows);
});

// Q12 products that were never sold
app.get("/reports/never-sold", async (req, res) => {
  const [rows] = await getPool().query(`
    SELECT p.*
    FROM Products p
    LEFT JOIN Sales s ON p.ProductID = s.ProductID
    WHERE s.SaleID IS NULL
  `);
  res.json(rows);
});

// Q13 all sales with product name
app.get("/reports/sales-details", async (req, res) => {
  const [rows] = await getPool().query(`
    SELECT p.ProductName, s.QuantitySold, s.SaleDate
    FROM Sales s
    JOIN Products p ON s.ProductID = p.ProductID
  `);
  res.json(rows);
});

// if any query fails
app.use((err, req, res, next) => {
  res.status(500).json({ message: "Something went wrong", error: err.message });
});

connectDB()
  .then(() => {
    app.listen(3000, () => {
      console.log("Server is running on port 3000");
    });
  })
  .catch((err) => {
    console.log("Failed to connect to database:", err.message);
  });
