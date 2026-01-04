// backend/index.js
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const Book = require('./bookModel');

const app = express();
const PORT = 5000;

// Middleware
app.use(express.json());
app.use(cors()); // Allow frontend requests

// Connect Database
connectDB();

// --- 1. SEED ROUTE (Insert 7 Books) ---
app.post('/api/seed', async (req, res) => {
    const sampleBooks = [
        { title: "The Great Gatsby", author: "F. Scott Fitzgerald", category: "Classic", publishedYear: 1925, availableCopies: 5 },
        { title: "Clean Code", author: "Robert C. Martin", category: "Tech", publishedYear: 2008, availableCopies: 10 },
        { title: "1984", author: "George Orwell", category: "Classic", publishedYear: 1949, availableCopies: 3 },
        { title: "Modern JS", author: "John Doe", category: "Tech", publishedYear: 2020, availableCopies: 8 },
        { title: "React Up & Running", author: "Stoyan Stefanov", category: "Tech", publishedYear: 2016, availableCopies: 4 },
        { title: "The Hobbit", author: "J.R.R. Tolkien", category: "Fantasy", publishedYear: 1937, availableCopies: 7 },
        { title: "Harry Potter", author: "J.K. Rowling", category: "Fantasy", publishedYear: 1997, availableCopies: 0 }
    ];
    try {
        await Book.deleteMany({}); // Clear old data
        await Book.insertMany(sampleBooks);
        res.json({ message: "7 Sample Books Inserted Successfully!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- 2. READ OPERATIONS ---

// Get All Books
app.get('/api/books', async (req, res) => {
    try {
        const books = await Book.find();
        res.json(books);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Books by Category
app.get('/api/books/category/:categoryName', async (req, res) => {
    try {
        const books = await Book.find({ category: req.params.categoryName });
        res.json(books);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Books Published After 2015
app.get('/api/books/recent', async (req, res) => {
    try {
        const books = await Book.find({ publishedYear: { $gt: 2015 } });
        res.json(books);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. CREATE OPERATION 
app.post('/api/books', async (req, res) => {
    try {
        const newBook = new Book(req.body);
        await newBook.save();
        res.status(201).json(newBook);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

//4. UPDATE OPERATION 
app.put('/api/books/:id', async (req, res) => {
    const { availableCopies, category } = req.body;
    
    try {
        // Prevent negative stock update manually if needed (though schema handles it too)
        if (availableCopies !== undefined && availableCopies < 0) {
            return res.status(400).json({ error: "Cannot update to negative stock." });
        }

        const book = await Book.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true } // Return updated doc & run schema validation
        );

        if (!book) return res.status(404).json({ error: "Book not found" });
        res.json(book);
    } catch (err) {
        res.status(400).json({ error: "Invalid update: " + err.message });
    }
});

//5. DELETE OPERATION (Only if Copies = 0)
app.delete('/api/books/:id', async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ error: "Book not found" });

        // CONDITION: Remove book only if copies = 0
        if (book.availableCopies > 0) {
            return res.status(400).json({ error: "Cannot delete: Book still has available copies." });
        }

        await Book.findByIdAndDelete(req.params.id);
        res.json({ message: "Book deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start Server
app.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));