// frontend/src/App.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; // You can use default Vite CSS or clear it

function App() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({ title: '', author: '', category: '', publishedYear: '', availableCopies: '' });
  const [message, setMessage] = useState('');

  // 1. READ: Fetch books on load
  const fetchBooks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/books');
      setBooks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchBooks(); }, []);

  // Handle Input Change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 2. CREATE: Add New Book
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/books', form);
      setMessage('✅ Book Added!');
      fetchBooks();
      setForm({ title: '', author: '', category: '', publishedYear: '', availableCopies: '' });
    } catch (err) {
      setMessage('❌ Error: ' + err.response.data.error);
    }
  };

  // 3. UPDATE: Increase/Decrease Copies
  const updateCopies = async (id, currentCopies, change) => {
    const newCopies = currentCopies + change;
    if (newCopies < 0) return alert("Stock cannot be negative!");

    try {
      await axios.put(`http://localhost:5000/api/books/${id}`, { availableCopies: newCopies });
      fetchBooks();
    } catch (err) {
      alert(err.response.data.error);
    }
  };

  // 4. DELETE: Remove Book
  const deleteBook = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/books/${id}`);
      fetchBooks();
      alert('Book Deleted');
    } catch (err) {
      alert('❌ Failed: ' + err.response.data.error);
    }
  };

  // Seed Data Trigger
  const seedData = async () => {
    await axios.post('http://localhost:5000/api/seed');
    fetchBooks();
    alert("7 Sample books added!");
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>📚 Library Management System</h1>
      
      {/* Dashboard Stats */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
        <div className="card">Total Books: {books.length}</div>
        <div className="card">Total Copies: {books.reduce((acc, b) => acc + b.availableCopies, 0)}</div>
        <button onClick={seedData} style={{backgroundColor: '#4CAF50', color: 'white'}}>⚡ Load Sample Data</button>
      </div>

      {/* Message Banner */}
      {message && <p style={{ color: 'blue' }}>{message}</p>}

      {/* Add Book Form */}
      <form onSubmit={handleSubmit} style={{ marginBottom: '20px', padding: '10px', border: '1px solid #ccc' }}>
        <h3>Add New Book</h3>
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
        <input name="author" placeholder="Author" value={form.author} onChange={handleChange} required />
        <input name="category" placeholder="Category" value={form.category} onChange={handleChange} required />
        <input name="publishedYear" type="number" placeholder="Year" value={form.publishedYear} onChange={handleChange} required />
        <input name="availableCopies" type="number" placeholder="Copies" value={form.availableCopies} onChange={handleChange} required />
        <button type="submit">Add Book</button>
      </form>

      {/* Book Table */}
      <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Category</th>
            <th>Year</th>
            <th>Copies</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <tr key={book._id}>
              <td>{book.title}</td>
              <td>{book.author}</td>
              <td>{book.category}</td>
              <td>{book.publishedYear}</td>
              <td>
                <button onClick={() => updateCopies(book._id, book.availableCopies, -1)}>-</button>
                <span style={{ margin: '0 10px' }}>{book.availableCopies}</span>
                <button onClick={() => updateCopies(book._id, book.availableCopies, 1)}>+</button>
              </td>
              <td>
                <button onClick={() => deleteBook(book._id)} style={{ backgroundColor: 'red', color: 'white' }}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
