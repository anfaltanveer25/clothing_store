import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useFetch } from '../hooks/useFetch';
import SearchFilters from '../components/SearchFilters';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import Message from '../components/Message';
import EmptyState from '../components/EmptyState';
import { categoryLabel } from '../utils/format';

const FILTER_KEYS = ['search', 'category', 'minPrice', 'maxPrice', 'sort'];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const query = searchParams.toString(); // e.g. "category=western-stitched&sort=price"

  const { data, loading, error, reload } = useFetch(`/products${query ? `?${query}` : ''}`);
  const products = data || [];

  const activeCount = FILTER_KEYS.filter((k) => searchParams.get(k)).length;
  const category = searchParams.get('category');
  const title = category ? categoryLabel(category) : 'All products';

  function applyFilters(values) {
    const params = {};
    Object.entries(values).forEach(([key, value]) => {
      if (value) params[key] = value; // skip empty fields
    });
    setSearchParams(params);
    setShowFilters(false); // close the panel after applying
  }

  return (
    <div className="container page">
      <div className="shop-head">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">Find your next favourite outfit.</p>
        </div>

        <div className="shop-controls">
          {activeCount > 0 && (
            <button className="clear-link" onClick={() => applyFilters({})}>
              Clear all
            </button>
          )}
          <button
            className="filter-toggle"
            aria-expanded={showFilters}
            aria-controls="filter-panel"
            onClick={() => setShowFilters(!showFilters)}
          >
            <span className="plus" aria-hidden="true">{showFilters ? '−' : '+'}</span>
            Filter
            {activeCount > 0 && <span className="badge">{activeCount}</span>}
          </button>
        </div>
      </div>

      {showFilters && (
        <div id="filter-panel">
          {/* key = query, so the form resets when the URL changes from outside */}
          <SearchFilters
            key={query}
            initial={Object.fromEntries(searchParams)}
            onApply={applyFilters}
          />
        </div>
      )}

      {loading && <Loader />}

      {error && (
        <>
          <Message>{error}</Message>
          <button className="btn btn-outline btn-sm" onClick={reload}>Try again</button>
        </>
      )}

      {!loading && !error && (
        <>
          <p className="result-count">
            {products.length} {products.length === 1 ? 'product' : 'products'} found
          </p>
          {products.length === 0 ? (
            <EmptyState
              title="No products found"
              text="Try a different search or clear the filters."
            />
          ) : (
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}