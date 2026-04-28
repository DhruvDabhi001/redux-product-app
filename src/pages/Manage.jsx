import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, addProduct, updateProduct, deleteProduct, clearMessages } from '../store/slices/productsSlice';
import Layout from '../components/Layout';
import ProductModal from '../components/ProductModal';
import Toast from '../components/Toast';

const ITEMS_PER_PAGE = 10;

const Manage = () => {
  const dispatch = useDispatch();
  const { items, total, loading, error, successMsg } = useSelector(s => s.products);

  const [modal, setModal] = useState({ open: false, product: null });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (items.length === 0) dispatch(fetchProducts());
  }, [dispatch, items.length]);

  useEffect(() => {
    if (successMsg) {
      const t = setTimeout(() => dispatch(clearMessages()), 3500);
      return () => clearTimeout(t);
    }
  }, [successMsg, dispatch]);

  const filtered = items.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const handleSave = (data) => {
    if (modal.product) {
      dispatch(updateProduct({ id: modal.product.id, ...data })).then(r => {
        if (!r.error) setModal({ open: false, product: null });
      });
    } else {
      dispatch(addProduct(data)).then(r => {
        if (!r.error) setModal({ open: false, product: null });
      });
    }
  };

  const handleDelete = (id) => {
    dispatch(deleteProduct(id));
    setDeleteConfirm(null);
  };

  // Stats
  const avgPrice = items.length ? (items.reduce((a, b) => a + (b.price || 0), 0) / items.length).toFixed(2) : 0;
  const lowStock = items.filter(p => p.stock < 10).length;
  const categories = new Set(items.map(p => p.category)).size;

  return (
    <Layout>
      <div className="page-container">
        {/* Stats row */}
        <div className="stats-grid">
          <div className="stat-card accent-blue">
            <div className="stat-icon">📦</div>
            <div className="stat-body">
              <p className="stat-label">Total Products</p>
              <p className="stat-value">{total.toLocaleString()}</p>
            </div>
          </div>
          <div className="stat-card accent-green">
            <div className="stat-icon">💰</div>
            <div className="stat-body">
              <p className="stat-label">Avg. Price</p>
              <p className="stat-value">${avgPrice}</p>
            </div>
          </div>
          <div className="stat-card accent-red">
            <div className="stat-icon">⚠️</div>
            <div className="stat-body">
              <p className="stat-label">Low Stock</p>
              <p className="stat-value">{lowStock}</p>
            </div>
          </div>
          <div className="stat-card accent-purple">
            <div className="stat-icon">🏷️</div>
            <div className="stat-body">
              <p className="stat-label">Categories</p>
              <p className="stat-value">{categories}</p>
            </div>
          </div>
        </div>

        <div className="page-header">
          <div>
            <h1 className="page-title">Manage Products</h1>
            <p className="page-subtitle"><strong>{filtered.length}</strong> records found</p>
          </div>
          <button className="btn-primary" onClick={() => setModal({ open: true, product: null })}>
            + Add Product
          </button>
        </div>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <div className="filter-bar">
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              placeholder="Search products..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <button className="btn-outline" onClick={() => dispatch(fetchProducts())} disabled={loading}>
            {loading ? '↻ Loading...' : '↻ Refresh'}
          </button>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Image</th>
                <th>Title</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={8} className="empty-row">
                  {loading ? 'Loading...' : 'No products found'}
                </td></tr>
              ) : paginated.map(p => (
                <tr key={p.id}>
                  <td className="id-cell">{p.id}</td>
                  <td>
                    <img
                      src={p.thumbnail || p.images?.[0]}
                      alt={p.title}
                      className="product-thumb"
                      onError={e => { e.target.src = 'https://placehold.co/40x40/eee/999?text=?'; }}
                    />
                  </td>
                  <td className="title-cell">{p.title}</td>
                  <td><span className="category-badge">{p.category}</span></td>
                  <td className="price-cell">${p.price?.toFixed(2)}</td>
                  <td>
                    <span className={`stock-badge ${p.stock < 10 ? 'low' : p.stock < 50 ? 'medium' : 'high'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td><span className="rating-num">{p.rating?.toFixed(1)} ★</span></td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-edit" onClick={() => setModal({ open: true, product: p })}>Edit</button>
                      <button className="btn-delete" onClick={() => setDeleteConfirm(p)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button onClick={() => setPage(1)} disabled={page === 1} className="page-btn">«</button>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="page-btn">‹</button>
            {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
              const pg = Math.min(Math.max(page - 3, 1) + i, totalPages);
              return <button key={pg} onClick={() => setPage(pg)} className={`page-btn ${page === pg ? 'active' : ''}`}>{pg}</button>;
            })}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="page-btn">›</button>
            <button onClick={() => setPage(totalPages)} disabled={page === totalPages} className="page-btn">»</button>
          </div>
        )}

        {/* Delete Confirm Modal */}
        {deleteConfirm && (
          <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
            <div className="modal confirm-modal" onClick={e => e.stopPropagation()}>
              <div className="confirm-icon">🗑️</div>
              <h2>Delete Product?</h2>
              <p>Are you sure you want to delete <strong>"{deleteConfirm.title}"</strong>? This action cannot be undone.</p>
              <div className="modal-actions">
                <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                <button className="btn-danger" onClick={() => handleDelete(deleteConfirm.id)} disabled={loading}>
                  {loading ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add/Edit Modal */}
        {modal.open && (
          <ProductModal
            product={modal.product}
            onClose={() => setModal({ open: false, product: null })}
            onSave={handleSave}
            loading={loading}
          />
        )}

        {/* Toast */}
        {successMsg && <Toast message={successMsg} type="success" onClose={() => dispatch(clearMessages())} />}
        {error && !successMsg && <Toast message={error} type="error" onClose={() => dispatch(clearMessages())} />}
      </div>
    </Layout>
  );
};

export default Manage;
