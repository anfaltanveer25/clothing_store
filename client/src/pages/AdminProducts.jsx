import { useState } from 'react';
import { useFetch } from '../hooks/useFetch';
import { api } from '../services/api';
import ProductForm from '../components/ProductForm';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import Message from '../components/Message';
import EmptyState from '../components/EmptyState';
import { formatPrice, categoryLabel } from '../utils/format';

export default function AdminProducts() {
  const { data, loading, error, reload } = useFetch('/products');
  const products = data || [];

  const [editing, setEditing] = useState(null); // null = form hidden, 'new' = add, or a product = edit
  const [toDelete, setToDelete] = useState(null);
  const [search, setSearch] = useState('');
  const [success, setSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  const visible = products.filter((p) =>
    p.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  function openForm(target) {
    setSuccess('');
    setActionError('');
    setEditing(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // The form calls this. If it throws, the form shows the message.
  async function saveProduct(payload) {
    if (editing === 'new') {
      await api.post('/products', payload);
      setSuccess(`"${payload.name}" was added.`);
    } else {
      await api.put(`/products/${editing._id}`, payload);
      setSuccess(`"${payload.name}" was updated.`);
    }
    setEditing(null);
    reload();
  }

  async function confirmDelete() {
    const product = toDelete;
    setToDelete(null);
    setSuccess('');
    setActionError('');
    try {
      await api.delete(`/products/${product._id}`);
      setSuccess(`"${product.name}" was deleted.`);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <div className="container page">
      <div className="section-head">
        <div>
          <h1 className="page-title">Manage products</h1>
          <p className="page-subtitle">Add, edit and remove clothing items.</p>
        </div>
        {editing === null && (
          <button className="btn btn-primary" onClick={() => openForm('new')}>
            + Add product
          </button>
        )}
      </div>

      <Message type="success">{success}</Message>
      <Message>{actionError}</Message>

      {editing !== null && (
        <ProductForm
          key={editing === 'new' ? 'new' : editing._id}
          product={editing === 'new' ? null : editing}
          onSubmit={saveProduct}
          onCancel={() => setEditing(null)}
        />
      )}

      {loading && <Loader />}

      {error && (
        <>
          <Message>{error}</Message>
          <button className="btn btn-outline btn-sm" onClick={reload}>Try again</button>
        </>
      )}

      {!loading && !error && products.length === 0 && (
        <EmptyState title="No products yet" text="Click “Add product” to create the first one." />
      )}

      {products.length > 0 && (
        <>
          <div className="toolbar">
            <label htmlFor="adminSearch">Search</label>
            <input
              id="adminSearch" type="search" className="toolbar-input"
              placeholder="Filter by name" value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {visible.length === 0 ? (
            <EmptyState title="No match" text="No product has that name." />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Featured</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((p) => (
                    <tr key={p._id}>
                      <td>
                        {p.images?.[0] ? (
                          <img className="table-thumb" src={p.images[0]} alt={p.name} />
                        ) : (
                          <div className="table-thumb empty">—</div>
                        )}
                      </td>
                      <td>{p.name}</td>
                      <td>{categoryLabel(p.category)}</td>
                      <td>{formatPrice(p.price)}</td>
                      <td className={p.stock <= 5 ? 'stock-low' : ''}>{p.stock}</td>
                      <td>{p.featured ? 'Yes' : 'No'}</td>
                      <td>
                        <div className="row-actions">
                          <button className="btn btn-outline btn-sm" onClick={() => openForm(p)}>
                            Edit
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => setToDelete(p)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this product?"
        text={toDelete ? `"${toDelete.name}" will be removed from the shop. This cannot be undone.` : ''}
        confirmLabel="Yes, delete"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}