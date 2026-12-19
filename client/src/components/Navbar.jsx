import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { CATEGORIES } from '../utils/format';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);         // mobile menu
  const [shopOpen, setShopOpen] = useState(false); // desktop Shop dropdown
  const [userOpen, setUserOpen] = useState(false); // user menu (avatar)
  const userRef = useRef(null);
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';

  // Close the user menu when the person clicks anywhere outside it
  useEffect(() => {
    function handleOutside(e) {
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Close every menu after a link is clicked
  function closeAll() {
    setOpen(false);
    setShopOpen(false);
    setUserOpen(false);
    document.activeElement?.blur(); // otherwise :focus-within keeps the dropdown open
  }

  function handleLogout() {
    logout();
    closeAll();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand" onClick={closeAll}>
          Libaas<span>.</span>
        </Link>

        <button
          className="menu-toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? '✕' : '☰'}
        </button>

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end onClick={closeAll}>Home</NavLink>

          <div
            className={`nav-dropdown ${shopOpen ? 'open' : ''}`}
            onMouseEnter={() => setShopOpen(true)}
            onMouseLeave={() => setShopOpen(false)}
          >
            <NavLink to="/shop" onClick={closeAll}>
              Shop <span className="caret" aria-hidden="true">▾</span>
            </NavLink>
            <div className="dropdown-menu">
              {CATEGORIES.map((c) => (
                <Link key={c.value} to={`/shop?category=${c.value}`} onClick={closeAll}>
                  {c.label}
                </Link>
              ))}
              <Link to="/shop" className="view-all" onClick={closeAll}>
                View all products →
              </Link>
            </div>
          </div>

          {/* Admin links */}
          {isAdmin && (
            <>
              <NavLink to="/admin/products" onClick={closeAll}>Products</NavLink>
              <NavLink to="/admin/orders" onClick={closeAll}>Orders</NavLink>
            </>
          )}

          {!isAdmin && (
            <NavLink to="/cart" onClick={closeAll}>
              Cart {count > 0 && <span className="badge">{count}</span>}
            </NavLink>
          )}

          {/* Customer link: sits between Cart and the profile menu */}
          {user && !isAdmin && <NavLink to="/my-orders" onClick={closeAll}>My Orders</NavLink>}

          {user ? (
            /* Logged in: profile avatar; Logout lives inside its menu */
            <div
              ref={userRef}
              className={`user-menu ${userOpen ? 'open' : ''}`}
              onMouseEnter={() => setUserOpen(true)}
              onMouseLeave={() => setUserOpen(false)}
              onKeyDown={(e) => e.key === 'Escape' && setUserOpen(false)}
            >
              <button
                type="button"
                className="user-btn"
                aria-haspopup="menu"
                aria-expanded={userOpen}
                onClick={() => setUserOpen(true)}
              >
                <span className="avatar" aria-hidden="true">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="user-name">{user.name.split(' ')[0]}</span>
                <span className="caret" aria-hidden="true">▾</span>
              </button>

              <div className="dropdown-menu user-dropdown" role="menu">
                <div className="user-head">
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                  {isAdmin && <span className="role-tag">Admin</span>}
                </div>
                <button type="button" role="menuitem" className="menu-logout" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <>
              <NavLink to="/login" onClick={closeAll}>Login</NavLink>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={closeAll}>
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
