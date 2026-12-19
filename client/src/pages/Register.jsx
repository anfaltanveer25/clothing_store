import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/FormField';
import Message from '../components/Message';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match';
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
      await register(form.name.trim(), form.email, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // Already logged in: nothing to do here
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="container page auth-page">
      <div className="form-card">
        <h1 className="page-title">Create account</h1>
        <p className="page-subtitle">It takes less than a minute.</p>

        <Message>{serverError}</Message>

        <form onSubmit={handleSubmit} noValidate>
          <FormField
            label="Full name" id="name" value={form.name}
            onChange={handleChange} error={errors.name} autoComplete="name"
          />
          <FormField
            label="Email" id="email" type="email" value={form.email}
            onChange={handleChange} error={errors.email} autoComplete="email"
          />
          <FormField
            label="Password" id="password" type="password" value={form.password}
            onChange={handleChange} error={errors.password} autoComplete="new-password"
          />
          <FormField
            label="Confirm password" id="confirm" type="password" value={form.confirm}
            onChange={handleChange} error={errors.confirm} autoComplete="new-password"
          />
          <button className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}