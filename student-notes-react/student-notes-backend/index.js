const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});


// DB 
/*
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",
  database: "student_notes",
});*/

db.connect(() => console.log("✅ MySQL Connected"));

// Auth middleware
function auth(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.status(403).json({ error: "No token" });

  try {
    const decoded = jwt.verify(token, SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

// Register
app.post("/register", (req, res) => {
  const { email, password } = req.body;
  const hash = bcrypt.hashSync(password, 10);

  db.query(
    "INSERT INTO users (email, password) VALUES (?, ?)",
    [email, hash],
    (err) => {
      if (err) return res.status(400).json({ error: "User exists" });
      res.json({ message: "User registered" });
    }
  );
});

// Login
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email=?", [email], (err, result) => {
    if (result.length === 0)
      return res.status(401).json({ error: "User not found" });

    const user = result[0];
    if (!bcrypt.compareSync(password, user.password))
      return res.status(401).json({ error: "Wrong password" });

    const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: "1h" });
    res.json({ token });
  });
});

// Get notes (ORDERED)
app.get("/notes", auth, (req, res) => {
  db.query(
    "SELECT * FROM notes WHERE user_id = ? ORDER BY created_at DESC",
    [req.userId],
    (err, result) => {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json(result);
    }
  );
});

// Add note
app.post("/notes", auth, (req, res) => {
  const { text, tag } = req.body;

  db.query(
    "INSERT INTO notes (text, tag, user_id) VALUES (?, ?, ?)",
    [text, tag || "General", req.userId],
    () => res.json({ message: "Note added" })
  );
});

// Edit note
app.put("/notes/:id", auth, (req, res) => {
  const { text } = req.body;

  db.query(
    "UPDATE notes SET text = ? WHERE id = ? AND user_id = ?",
    [text, req.params.id, req.userId],
    () => res.json({ message: "Note updated" })
  );
});

// Delete note
app.delete("/notes/:id", auth, (req, res) => {
  db.query(
    "DELETE FROM notes WHERE id = ? AND user_id = ?",
    [req.params.id, req.userId],
    () => res.json({ message: "Note deleted" })
  );
});

// Search notes
app.get("/notes/search", auth, (req, res) => {
  const q = `%${req.query.q}%`;

  db.query(
    "SELECT * FROM notes WHERE user_id=? AND text LIKE ? ORDER BY created_at DESC",
    [req.userId, q],
    (err, result) => res.json(result)
  );
});

app.listen(PORT, () =>
  console.log(`🚀 Backend running on http://localhost:${PORT}`)
);
