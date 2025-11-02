const express = require("express");  // import express
const app = express();               // create app

// Simple endpoint
app.get("/books", (req, res) => {
  res.json({ "12345": { title: "Test Book", author: "Author", reviews: {} } });
});

// Start server on port 3000
app.listen(3000, () => console.log("Test server running on port 3000"));
