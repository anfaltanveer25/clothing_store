import { useState } from 'react';
import FormField from './FormField';
import { CATEGORIES } from '../utils/format';

export default function SearchFilters({ initial, onApply }) {
  const [values, setValues] = useState({
    search: initial.search || '',
    category: initial.category || '',
    minPrice: initial.minPrice || '',
    maxPrice: initial.maxPrice || '',
    sort: initial.sort || '',
  });
  const [error, setError] = useState('');

  function handleChange(e) {
    setValues({ ...values, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const min = Number(values.minPrice);
    const max = Number(values.maxPrice);

    if (values.minPrice && (isNaN(min) || min < 0)) return setError('Minimum price must be 0 or more');
    if (values.maxPrice && (isNaN(max) || max < 0)) return setError('Maximum price must be 0 or more');
    if (values.minPrice && values.maxPrice && min > max) {
      return setError('Minimum price cannot be higher than maximum');
    }

    setError('');
    onApply(values);
  }

  function handleClear() {
    setError('');
    onApply({});
  }

  return (
    <form className="filters" onSubmit={handleSubmit} noValidate>
      <FormField
        label="Search" id="search" value={values.search}
        onChange={handleChange} placeholder="e.g. lawn, kurta"
      />
      <FormField label="Category" id="category" as="select" value={values.category} onChange={handleChange}>
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c.value} value={c.value}>{c.label}</option>
        ))}
      </FormField>
      <FormField
        label="Min price" id="minPrice" type="number" min="0"
        value={values.minPrice} onChange={handleChange}
      />
      <FormField
        label="Max price" id="maxPrice" type="number" min="0"
        value={values.maxPrice} onChange={handleChange}
      />
      <FormField label="Sort by" id="sort" as="select" value={values.sort} onChange={handleChange}>
        <option value="">Newest first</option>
        <option value="price">Price: low to high</option>
        <option value="-price">Price: high to low</option>
      </FormField>

      <div className="filter-actions">
        <button className="btn btn-primary btn-sm">Apply</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={handleClear}>
          Clear
        </button>
      </div>
      {error && <p className="field-error filter-error">{error}</p>}
    </form>
  );
}