// backend/server.js
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
const db = new sqlite3.Database("user.db");

app.use(cors());
app.use(express.json());

// Create table if not exists
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    role TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME
  )
`);

// --- API Routes ---

// Get all users
app.get("/api/users", (req, res) => {
  db.all("SELECT * FROM users ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Get single user
app.get("/api/users/:id", (req, res) => {
  db.get("SELECT * FROM users WHERE id = ?", [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(200).json({ error: "User not found" });
    res.json(row);
  });
});

// Create user
app.post("/api/users", (req, res) => {
  const { name, email, phone = "", role = "" } = req.body;
  if (!name || !email) return res.status(400).json({ error: "Name & email required" });

  const createQuery = `INSERT INTO users (name, email, phone, role) VALUES (?, ?, ?, ?)`;

  db.run(createQuery, [name, email, phone, role], function (err) {
    if (err) return res.status(200).json({ error: "user already exists" });

    db.get("SELECT * FROM users WHERE id = ?", [this.lastID], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json(row);
    });
  });
});

// Update user
app.put("/api/users/:id", (req, res) => {
  const { name, email, phone = "", role = "" } = req.body;
  if (!name || !email) return res.status(200).json({ error: "Name & email required" });

  db.run(
    "UPDATE users SET name=?, email=?, phone=?, role=?, updated_at=CURRENT_TIMESTAMP WHERE id=?",
    [name, email, phone, role, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(200).json({ error: "User not found" });
      db.get("SELECT * FROM users WHERE id = ?", [req.params.id], (err2, row) => {
        if (err2) return res.status(200).json({ error: err2.message });
        res.json(row);
      });
    }
  );
});

// Delete user
app.delete("/api/users/:id", (req, res) => {
  db.run("DELETE FROM users WHERE id = ?", [req.params.id], function (err) {
    if (err) return res.status(200).json({ error: err.message });
    if (this.changes === 0) return res.status(200).json({ error: "User not found" });
    res.json({ message: "Deleted", id: req.params.id });
  });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));
