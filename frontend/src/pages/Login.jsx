import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, homePathFor } from '../utils/helpers';
import ErrorMessage from '../components/ErrorMessage';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      // go back to the page the visitor wanted before being redirected to /login
      navigate(location.state?.from?.pathname || homePathFor(user), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <form className="card form" onSubmit={handleSubmit}>
        <h2>Login</h2>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" required />
        </label>
        <label>
          Password
          <input type="password" name="password" value={form.password} onChange={handleChange} autoComplete="current-password" required />
        </label>
        <ErrorMessage message={error} />
        <button className="btn btn-primary" disabled={submitting}>{submitting ? 'Signing in…' : 'Login'}</button>
        <p className="muted small">No account yet? <Link to="/register">Create one</Link></p>
      </form>
    </section>
  );
}
