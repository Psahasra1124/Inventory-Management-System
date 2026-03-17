import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    category: "",
    quantity: "",
    price: "",
    description: "",
  });
  const [editId, setEditId] = useState(null);
  
  // New State for Search and Filtering
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  // FETCH DATA
  const fetchProducts = () => {
    axios
      .get(process.env.REACT_APP_API_URL + "/products")
      .then((res) => setProducts(res.data))
      .catch((err) => console.log(err));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // INPUT CHANGE
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ADD / UPDATE
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.quantity) {
      alert("Name, Price, and Quantity are required!");
      return;
    }

    if (editId) {
      axios.put(`${process.env.REACT_APP_API_URL}/products/${editId}`, form).then(() => {
        setEditId(null);
        fetchProducts();
      });
    } else {
      axios.post(process.env.REACT_APP_API_URL + "/products", form).then(() => {
        fetchProducts();
      });
    }

    setForm({
      name: "",
      category: "",
      quantity: "",
      price: "",
      description: "",
    });
  };

  // DELETE
  const deleteProduct = (id) => {
    if(window.confirm("Are you sure you want to delete this product?")) {
      axios.delete(`${process.env.REACT_APP_API_URL}/products/${id}`).then(() => fetchProducts());
    }
  };

  // EDIT
  const editProduct = (p) => {
    setForm(p);
    setEditId(p.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Derived State for UI
  const categories = ["All", ...new Set(products.map((p) => p.category).filter(Boolean))];
  
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "All" || p.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const totalProducts = products.length;
  const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
  const lowStockCount = products.filter(p => p.quantity < 10).length;

  return (
    <div className="app-container">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">📦</div>
          <h1>InventoryHub</h1>
        </div>
        <nav className="nav-menu">
          <div className="nav-item active">
            <span>📊</span> Dashboard
          </div>
          <div className="nav-item">
            <span>📦</span> Products
          </div>
          <div className="nav-item">
            <span>⚙️</span> Settings
          </div>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        {/* HEADER */}
        <header className="header-area">
          <div className="header-title">
            <h2>Dashboard</h2>
            <p>Welcome back! Here is your inventory overview.</p>
          </div>
          <div className="search-bar">
            <input 
              type="text" 
              placeholder="Search products by name or description..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </header>

        {/* STATS GRID */}
        <div className="stats-grid">
          <div className="stat-card blue">
            <div className="stat-label">Total Products</div>
            <div className="stat-value">{totalProducts}</div>
            <div className="stat-label" style={{textTransform:'none',fontSize:'0.8rem'}}>Items in inventory</div>
          </div>
          <div className="stat-card purple">
            <div className="stat-label">Total Value</div>
            <div className="stat-value">₹{totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="stat-label" style={{textTransform:'none',fontSize:'0.8rem'}}>Estimated inventory value</div>
          </div>
          <div className="stat-card green">
            <div className="stat-label">Low Stock Alerts</div>
            <div className="stat-value" style={{ color: lowStockCount > 0 ? "var(--warning-color)" : "inherit" }}>
              {lowStockCount}
            </div>
            <div className="stat-label" style={{textTransform:'none',fontSize:'0.8rem'}}>Items with &lt; 10 qty</div>
          </div>
        </div>

        {/* CONTENT GRID */}
        <div className="content-grid">
          
          {/* PRODUCT LIST SECTION */}
          <div className="product-section">
            <div className="section-header">
              <h3>Inventory List</h3>
              <div className="filter-group">
                <select 
                  value={filterCategory} 
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="product-list">
              {filteredProducts.length === 0 ? (
                 <div style={{ textAlign: "center", padding: "2rem", color: "var(--text-secondary)" }}>
                   No products found.
                 </div>
              ) : (
                filteredProducts.map((p) => (
                  <div key={p.id} className="product-item">
                    <div className="product-info">
                      <h3>{p.name}</h3>
                      <div className="product-meta">
                        {p.category && <span className="meta-badge">{p.category}</span>}
                        <span>Qty: {p.quantity}</span>
                        <span style={{color:"var(--success-color)", fontWeight:600}}>₹{p.price}</span>
                      </div>
                    </div>
                    <div className="product-actions">
                      <button className="btn btn-icon edit" onClick={() => editProduct(p)} title="Edit">
                        ✏️
                      </button>
                      <button className="btn btn-icon delete" onClick={() => deleteProduct(p.id)} title="Delete">
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* FORM SECTION */}
          <div className="form-section">
            <h3 style={{marginBottom:'1.5rem'}}>{editId ? "Update Product" : "Add New Product"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Product Name <span style={{color:"var(--danger-color)"}}>*</span></label>
                <input
                  name="name"
                  value={form.name}
                  placeholder="e.g. Wireless Mouse"
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <input
                  name="category"
                  value={form.category}
                  placeholder="e.g. Electronics"
                  onChange={handleChange}
                />
              </div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem'}}>
                <div className="form-group">
                  <label>Quantity <span style={{color:"var(--danger-color)"}}>*</span></label>
                  <input
                    type="number"
                    name="quantity"
                    value={form.quantity}
                    placeholder="0"
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Price (₹) <span style={{color:"var(--danger-color)"}}>*</span></label>
                  <input
                    type="number"
                    step="0.01"
                    name="price"
                    value={form.price}
                    placeholder="0.00"
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  placeholder="Add product details..."
                  onChange={handleChange}
                />
              </div>
              
              <button type="submit" className="btn btn-primary">
                {editId ? "Update Product" : "Add Product"} <span>→</span>
              </button>
              
              {editId && (
                <button 
                  type="button" 
                  className="btn" 
                  style={{width:'100%', marginTop:'0.5rem', background:'transparent', border:'1px solid var(--card-border)'}}
                  onClick={() => {
                    setEditId(null);
                    setForm({ name: "", category: "", quantity: "", price: "", description: "" });
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </form>
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;