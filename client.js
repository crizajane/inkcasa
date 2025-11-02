const axios = require("axios");
const BASE_URL = "http://localhost:4000";

let token = ""; // JWT for auth

// -------------------- General Book Operations --------------------
async function getAllBooks() {
  try {
    const res = await axios.get(`${BASE_URL}/books`);
    console.log("\n📚 All Books:", res.data);
  } catch (err) {
    console.error(err.response?.data || err.message);
  }
}

async function getBookByISBN(isbn) {
  try {
    const res = await axios.get(`${BASE_URL}/books/isbn/${isbn}`);
    console.log(`\n🔍 ISBN ${isbn}:`, res.data);
  } catch (err) {
    console.error(err.response?.data || err.message);
  }
}

async function getBooksByAuthor(author) {
  try {
    const res = await axios.get(`${BASE_URL}/books/author/${author}`);
    console.log(`\n👩‍💻 Books by ${author}:`, res.data);
  } catch (err) {
    console.error(err.response?.data || err.message);
  }
}

async function getBooksByTitle(title) {
  try {
    const res = await axios.get(`${BASE_URL}/books/title/${title}`);
    console.log(`\n📖 Books titled "${title}":`, res.data);
  } catch (err) {
    console.error(err.response?.data || err.message);
  }
}

// -------------------- User Registration/Login --------------------
async function registerUser(username, password) {
  try {
    const res = await axios.post(`${BASE_URL}/register`, { username, password });
    console.log(`\n✅ Registration: ${res.data.message}`);
  } catch (err) {
    console.error("❌ Registration error:", err.response?.data || err.message);
  }
}

async function loginUser(username, password) {
  try {
    const res = await axios.post(`${BASE_URL}/login`, { username, password });
    token = res.data.token;
    console.log(`\n🔑 Login: ${res.data.message}`);
  } catch (err) {
    console.error("❌ Login error:", err.response?.data || err.message);
  }
}

// -------------------- Add/Modify/Delete Review --------------------
async function addOrModifyReview(isbn, reviewText) {
  try {
    const res = await axios.post(
      `${BASE_URL}/auth/review/${isbn}`,
      { review: reviewText },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log(`\n📝 Review Added/Updated for ISBN ${isbn}:`, res.data.book.reviews);
  } catch (err) {
    console.error("❌ Add/Modify review error:", err.response?.data || err.message);
  }
}

async function deleteReview(isbn) {
  try {
    const res = await axios.delete(`${BASE_URL}/auth/review/${isbn}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`\n🗑 Review Deleted for ISBN ${isbn}:`, res.data.message);
  } catch (err) {
    console.error("❌ Delete review error:", err.response?.data || err.message);
  }
}

// -------------------- Run All Tasks --------------------
(async function runAllTasks() {
  // 1. Fetch all books
  await getAllBooks();

  // 2. Search books by ISBN
  await getBookByISBN("11111"); // To Kill a Mockingbird
  await getBookByISBN("22222"); // 48 Laws of Power

  // 3. Search books by Author
  await getBooksByAuthor("Harper Lee");
  await getBooksByAuthor("Robert Greene");

  // 4. Search books by Title
  await getBooksByTitle("Pride and Prejudice");
  await getBooksByTitle("The Fault in Our Stars");

  // 5. Register & login
  const username = "jane";
  const password = "password123";
  await registerUser(username, password);
  await loginUser(username, password);

  // 6. Add reviews
  await addOrModifyReview("11111", "A timeless classic!");
  await addOrModifyReview("22222", "Very strategic and insightful.");

  // 7. Delete review
  await deleteReview("11111");
})();
