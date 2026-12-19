import { useState } from 'react';
import FormField from './FormField';
import Message from './Message';
import { CATEGORIES } from '../utils/format';

// "S, M, L" -> ['S', 'M', 'L']
const toList = (text) => text.split(',').map((s) => s.trim()).filter(Boolean);

export default function ProductForm({ product, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price ?? '',
    category: product?.category || '',
    sizes: product?.sizes?.join(', ') || '',
    stock: product?.stock ?? '',
    images: product?.images?.join('\n') || '',
    featured: product?.featured || false,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, type, value, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  }

  function validate() {
    const e = {};
    if (form.name.trim().length < 3) e.name = 'Name must be at least 3 characters';
    if (!form.description.trim()) e.description = 'Description is required';

    const price = Number(form.price);
    if (form.price === '' || isNaN(price) || price < 0) e.price = 'Enter a valid price';

    if (!form.category) e.category = 'Choose a category';

    const stock = Number(form.stock);
    if (form.stock === '' || !Number.isInteger(stock) || stock < 0) {
      e.stock = 'Stock must be a whole number, 0 or more';
    }

    const urls = form.images.split('\n').map((s) => s.trim()).filter(Boolean);
    if (urls.some((u) => !/^https?:\/\/\S+$/.test(u))) {
      e.images = 'Each image must be a full link starting with http:// or https://';
    }
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        sizes: toList(form.sizes),
        stock: Number(form.stock),
        images: form.images.split('\n').map((s) => s.trim()).filter(Boolean),
        featured: form.featured,
      });
    } catch (err) {
      setServerError(err.message); // typed data stays in the form
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form-panel" onSubmit={handleSubmit} noValidate>
      <h3>{product ? 'Edit product' : 'Add a new product'}</h3>
      <Message>{serverError}</Message>

      <div className="form-grid">
        <FormField label="Name (add the color here, e.g. Lawn Suit - Teal)" id="name" value={form.name}
          onChange={handleChange} error={errors.name} />
        <FormField label="Category" id="category" as="select" value={form.category}
          onChange={handleChange} error={errors.category}>
          <option value="">Choose a category</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </FormField>
        <FormField label="Price (Rs.)" id="price" type="number" min="0" value={form.price}
          onChange={handleChange} error={errors.price} />
        <FormField label="Stock" id="stock" type="number" min="0" value={form.stock}
          onChange={handleChange} error={errors.stock} />
        <FormField label="Sizes (comma separated)" id="sizes" value={form.sizes}
          onChange={handleChange} placeholder="S, M, L, XL (leave empty for unstitched)" />
      </div>

      <FormField label="Description" id="description" as="textarea" rows="3" value={form.description}
        onChange={handleChange} error={errors.description} />
      <FormField label="Image links (one per line)" id="images" as="textarea" rows="3" value={form.images}
        onChange={handleChange} error={errors.images} placeholder="https://..." />

      <label className="checkbox">
        <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} />
        Show on the home page as featured
      </label>

      <div className="form-actions">
        <button className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : product ? 'Save changes' : 'Add product'}
        </button>
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
      </div>
    </form>
  );
}