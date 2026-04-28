import { useState, useEffect } from 'react';

const CATEGORIES = ['smartphones', 'laptops', 'fragrances', 'skincare', 'groceries', 'home-decoration', 'furniture', 'tops', 'womens-dresses', 'womens-shoes', 'mens-shirts', 'mens-shoes', 'mens-watches', 'womens-watches', 'womens-bags', 'womens-jewellery', 'sunglasses', 'automotive', 'motorcycle', 'lighting'];

const defaultForm = { title: '', description: '', price: '', discountPercentage: '', rating: '', stock: '', brand: '', category: '' };

const ProductModal = ({ product, onClose, onSave, loading }) => {
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (product) {
      setForm({
        title: product.title || '',
        description: product.description || '',
        price: product.price || '',
        discountPercentage: product.discountPercentage || '',
        rating: product.rating || '',
        stock: product.stock || '',
        brand: product.brand || '',
        category: product.category || '',
      });
    }
  }, [product]);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.price || isNaN(form.price) || +form.price <= 0) e.price = 'Valid price required';
    if (!form.category) e.category = 'Category is required';
    if (form.stock && isNaN(form.stock)) e.stock = 'Stock must be a number';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      price: +form.price,
      discountPercentage: +form.discountPercentage || 0,
      rating: +form.rating || 0,
      stock: +form.stock || 0,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product ? 'Edit Product' : 'Add New Product'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid">
            <div className={`form-group ${errors.title ? 'has-error' : ''}`}>
              <label>Title *</label>
              <input name="title" value={form.title} onChange={handleChange} placeholder="Product title" />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>
            <div className={`form-group ${errors.category ? 'has-error' : ''}`}>
              <label>Category *</label>
              <select name="category" value={form.category} onChange={handleChange}>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <span className="field-error">{errors.category}</span>}
            </div>
            <div className={`form-group ${errors.price ? 'has-error' : ''}`}>
              <label>Price ($) *</label>
              <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="0.00" min="0" step="0.01" />
              {errors.price && <span className="field-error">{errors.price}</span>}
            </div>
            <div className="form-group">
              <label>Discount (%)</label>
              <input name="discountPercentage" type="number" value={form.discountPercentage} onChange={handleChange} placeholder="0" min="0" max="100" />
            </div>
            <div className="form-group">
              <label>Stock</label>
              <input name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="0" min="0" />
              {errors.stock && <span className="field-error">{errors.stock}</span>}
            </div>
            <div className="form-group">
              <label>Brand</label>
              <input name="brand" value={form.brand} onChange={handleChange} placeholder="Brand name" />
            </div>
            <div className="form-group full-width">
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} placeholder="Product description..." rows={3} />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : product ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductModal;
