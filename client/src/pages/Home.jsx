import { Link } from 'react-router';
import { useFetch } from '../hooks/useFetch';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import Message from '../components/Message';
import EmptyState from '../components/EmptyState';
import { CATEGORIES } from '../utils/format';
import dummyImg from '../assets/dummy.jpg';

function ProductRow({ title, path }) {
  const { data, loading, error } = useFetch(path);
  const products = (data || []).slice(0, 4); // show the first four only

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <h2>{title}</h2>
          <Link to="/shop" className="link-more">View all →</Link>
        </div>

        {loading && <Loader />}
        <Message>{error}</Message>
        {!loading && !error && products.length === 0 && (
          <EmptyState title="Nothing here yet" text="Please check back soon." />
        )}
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <section className="banner">
        <div className="container banner-inner">
          <div className="banner-image">
            {/* Dummy picture. Replace public/hero-dummy.svg with your own cut-out photo (PNG with transparent background works best) */}
            <img src={dummyImg} alt="Libaas collection" />
          </div>

          <div className="banner-text">
            <span className="banner-script">Season Sale</span>
            <h1>COLLECTIONS</h1>
            <p className="banner-offer">UPTO 65% OFF</p>
            <div className="banner-actions">
              <Link to="/shop" className="btn btn-primary btn-square">Shop now</Link>
              <Link to="/shop?sort=newest" className="btn btn-outline btn-square">New arrivals</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Shop by category</h2>
          </div>
          <div className="category-grid">
            {CATEGORIES.map((c) => (
              <Link key={c.value} to={`/shop?category=${c.value}`} className="category-tile">
                <span>{c.label}</span>
                <small>Explore →</small>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ProductRow title="Featured collection" path="/products?featured=true" />
      <ProductRow title="New arrivals" path="/products?sort=newest" />

      <section className="perks">
        <div className="container perks-grid">
          <div><strong>Cash on Delivery</strong><span>Pay when it arrives</span></div>
          <div><strong>Easy ordering</strong><span>Choose size and color</span></div>
          <div><strong>Track your orders</strong><span>See status in your account</span></div>
        </div>
      </section>
    </>
  );
}