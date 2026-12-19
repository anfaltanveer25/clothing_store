import { Link } from 'react-router';

export default function NotFound() {
  return (
    <div className="container page empty-state">
      <h1 className="page-title">404</h1>
      <h3>This page doesn't exist</h3>
      <p>The link may be broken, or the page may have moved.</p>
      <Link to="/" className="btn btn-primary">Back to home</Link>
    </div>
  );
}