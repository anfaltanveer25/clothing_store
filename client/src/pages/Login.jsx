import { useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/FormField';
import Message from '../components/Message';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/'; // where the user wanted to go

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length > 0) return; // stop before calling the server

    setSubmitting(true);
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.message); // typed data stays in the form
    } finally {
      setSubmitting(false);
    }
  }

  // Already logged in: nothing to do here
  if (user) return <Navigate to={from} replace />;

  return (
    <div className="container page auth-page">
      <div className="form-card">
        <h1 className="page-title">Welcome back</h1>
        <p className="page-subtitle">Log in to place orders and track them.</p>

        <Message>{serverError}</Message>

        <form onSubmit={handleSubmit} noValidate>
          <FormField
            label="Email" id="email" type="email" value={form.email}
            onChange={handleChange} error={errors.email} autoComplete="email"
          />
          <FormField
            label="Password" id="password" type="password" value={form.password}
            onChange={handleChange} error={errors.password} autoComplete="current-password"
          />
          <button className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="auth-switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}