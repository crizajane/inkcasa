// server.js — Inkcasa Book Review Server
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();
app.use(bodyParser.json());
app.use(cors());

const PORT = 4000;            // safe high port
const JWT_SECRET = "testsecret"; // hardcoded secret for JWT

// Mock database with 7 books
let users = [];
let books = {
  "12345": { title: "Atomic Habits", author: "James Clear", reviews: {} },
  "54321": { title: "The Alchemist", author: "Paulo Coelho", reviews: {} },
  "67890": { title: "Deep Work", author: "Cal Newport", reviews: {} },
  "11111": { title: "To Kill a Mockingbird", author: "Harper Lee", reviews: {} },
  "22222": { title: "The 48 Laws of Power", author: "Robert Greene", reviews: {} },
  "33333": { title: "Pride and Prejudice", author: "Jane Austen", reviews: {} },
  "44444": { title: "The Fault in Our Stars", author: "John Green", reviews: {} }
};

// Test route
app.get("/", (req, res) => res.send("📚 Inkcasa Server is running!"));

// -------------------- General User Endpoints --------------------

// Task 1: Get all books
app.get("/books", (req, res) => res.json(books));

// Task 2: Get book by ISBN
app.get("/books/isbn/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (book) return res.json(book);
  res.status(404).json({ message: "Book not found" });
});

// Task 3: Get books by Author
app.get("/books/author/:author", (req, res) => {
  const result = Object.values(books).filter(
    (b) => b.author.toLowerCase() === req.params.author.toLowerCase()
  );
  res.json(result);
});

// Task 4: Get books by Title
app.get("/books/title/:title", (req, res) => {
  const result = Object.values(books).filter(
    (b) => b.title.toLowerCase() === req.params.title.toLowerCase()
  );
  res.json(result);
});

// Task 5: Get book reviews
app.get("/books/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (book) return res.json(book.reviews);
  res.status(404).json({ message: "Book not found" });
});

// -------------------- User Registration/Login --------------------

// Task 6: Register
app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  if (users.find((u) => u.username === username)) {
    return res.status(400).json({ message: "User already exists" });
  }
  const hashed = await bcrypt.hash(password, 10);
  users.push({ username, password: hashed });
  res.json({ message: "User registered successfully" });
});

// Task 7: Login
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = users.find((u) => u.username === username);
  if (!user) return res.status(404).json({ message: "User not found" });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: "Invalid credentials" });
  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ message: "Login successful", token });
});

// -------------------- Middleware for JWT --------------------
function verifyToken(req, res, next) {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ message: "Access denied, token missing" });
  try {
    const verified = jwt.verify(token.split(" ")[1], JWT_SECRET);
    req.user = verified;
    next();
  } catch {
    res.status(400).json({ message: "Invalid token" });
  }
}

// -------------------- Registered User Endpoints --------------------

// Task 8: Add/Modify review
app.post("/auth/review/:isbn", verifyToken, (req, res) => {
  const { review } = req.body;
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  book.reviews[req.user.username] = review;
  res.json({ message: "Review added/updated", book });
});

// Task 9: Delete review
app.delete("/auth/review/:isbn", verifyToken, (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  delete book.reviews[req.user.username];
  res.json({ message: "Review deleted" });
});

// Start server
app.listen(PORT, "127.0.0.1", () => console.log(`📚 Inkcasa Server running on http://localhost:${PORT}`));
