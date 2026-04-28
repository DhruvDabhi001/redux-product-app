import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../store/slices/productsSlice';
import Layout from '../components/Layout';
import { useNavigate } from 'react-router-dom';

const ITEMS_PER_PAGE = 15;

const Products = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, total, loading, error } = useSelector((s) => s.products);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState({ key: 'id', dir: 'asc' });

  useEffect(() => {
    if (items.length === 0) dispatch(fetchProducts());
  }, [dispatch, items.length]);

  const categories = [...new Set(items.map(p => p.category))].sort();

  const filtered = items
    .filter(p => p.title?.toLowerCase().includes(search.toLowerCase()) || p.brand?.toLowerCase().includes(search.toLowerCase()))
    .filter(p => !category || p.category === category)
    .sort((a, b) => {
      const av = a[sort.key] ?? '';
      const bv = b[sort.key] ?? '';
      if (typeof av === 'number') return sort.dir === 'asc' ? av - bv : bv - av;
      return sort.dir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const handleSort = (key) => {
    setSort(s => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }));
    setPage(1);
  };

  const SortIcon = ({ col }) => (
    <span className={`sort-icon ${sort.key === col ? 'active' : ''}`}>
      {sort.key === col ? (sort.dir === 'asc' ? '↑' : '↓') : '⇅'}
    </span>
  );

  if (loading && items.length === 0) return (
    <Layout>
      <div className="page-loading">
        <div className="loader-ring" />
        <p>Loading products...</p>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Products</h1>
            <p className="page-subtitle">Showing <strong>{filtered.length}</strong> of <strong>{total}</strong> products</p>
          </div>
          <button className="btn-primary" onClick={() => navigate('/manage')}>+ Manage Products</button>
        </div>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <div className="filter-bar">
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              placeholder="Search by title or brand..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="filter-select" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('id')}># <SortIcon col="id" /></th>
                <th>Image</th>
                <th onClick={() => handleSort('title')}>Title <SortIcon col="title" /></th>
                <th onClick={() => handleSort('category')}>Category <SortIcon col="category" /></th>
                <th onClick={() => handleSort('brand')}>Brand <SortIcon col="brand" /></th>
                <th onClick={() => handleSort('price')}>Price <SortIcon col="price" /></th>
                <th onClick={() => handleSort('stock')}>Stock <SortIcon col="stock" /></th>
                <th onClick={() => handleSort('rating')}>Rating <SortIcon col="rating" /></th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={8} className="empty-row">No products found</td></tr>
              ) : paginated.map(p => (
                <tr key={p.id}>
                  <td className="id-cell">{p.id}</td>
                  <td>
                    <img
                      src={p.thumbnail || p.images?.[0]}
                      alt={p.title}
                      className="product-thumb"
                      onError={e => { e.target.src = 'https://via.placeholder.com/40'; }}
                    />
                  </td>
                  <td className="title-cell">{p.title}</td>
                  <td><span className="category-badge">{p.category}</span></td>
                  <td>{p.brand || '—'}</td>
                  <td className="price-cell">${p.price?.toFixed(2)}</td>
                  <td>
                    <span className={`stock-badge ${p.stock < 10 ? 'low' : p.stock < 50 ? 'medium' : 'high'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td>
                    <span className="rating">{'★'.repeat(Math.round(p.rating))}{'☆'.repeat(5 - Math.round(p.rating))} {p.rating?.toFixed(1)}</span>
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
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.min(Math.max(page - 2, 1) + i, totalPages);
              return (
                <button key={p} onClick={() => setPage(p)} className={`page-btn ${page === p ? 'active' : ''}`}>{p}</button>
              );
            })}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="page-btn">›</button>
            <button onClick={() => setPage(totalPages)} disabled={page === totalPages} className="page-btn">»</button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Products;
