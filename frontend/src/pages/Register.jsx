import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PATHOLOGY_LABELS } from '../constants';
import { getErrorMessage, homePathFor } from '../utils/helpers';
import ErrorMessage from '../components/ErrorMessage';

const initial = { role: 'user', name: '', email: '', password: '', confirm: '', pathology: 'diabetes', birthDate: '', inviteCode: '' };

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const isDoctor = form.role === 'admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) return setError('Password must have at least 8 characters');
    if (form.password !== form.confirm) return setError('Passwords do not match');

    const payload = { role: form.role, name: form.name, email: form.email, password: form.password };
    if (isDoctor) payload.inviteCode = form.inviteCode;
    else {
      payload.pathology = form.pathology;
      if (form.birthDate) payload.birthDate = form.birthDate;
    }

    setSubmitting(true);
    try {
      const user = await register(payload);
      navigate(homePathFor(user), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <form className="card form" onSubmit={handleSubmit}>
        <h2>Create an account</h2>

        <div className="tabs">
          <button type="button" className={!isDoctor ? 'tab active' : 'tab'} onClick={() => setForm({ ...form, role: 'user' })}>I am a patient</button>
          <button type="button" className={isDoctor ? 'tab active' : 'tab'} onClick={() => setForm({ ...form, role: 'admin' })}>I am a doctor</button>
        </div>

        <label>
          Full name
          <input name="name" value={form.name} onChange={handleChange} required minLength={2} />
        </label>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" required />
        </label>
        <div className="form-row">
          <label>
            Password
            <input type="password" name="password" value={form.password} onChange={handleChange} autoComplete="new-password" required />
          </label>
          <label>
            Confirm password
            <input type="password" name="confirm" value={form.confirm} onChange={handleChange} autoComplete="new-password" required />
          </label>
        </div>

        {isDoctor ? (
          <label>
            Doctor invite code
            <input name="inviteCode" value={form.inviteCode} onChange={handleChange} required />
            <span className="muted small">Given by the administrator of the platform.</span>
          </label>
        ) : (
          <div className="form-row">
            <label>
              Condition followed
              <select name="pathology" value={form.pathology} onChange={handleChange}>
                {Object.entries(PATHOLOGY_LABELS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
              </select>
            </label>
            <label>
              Birth date (optional)
              <input type="date" name="birthDate" value={form.birthDate} onChange={handleChange} max={new Date().toISOString().slice(0, 10)} />
            </label>
          </div>
        )}

        <ErrorMessage message={error} />
        <button className="btn btn-primary" disabled={submitting}>{submitting ? 'Creating…' : 'Create account'}</button>
        <p className="muted small">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </section>
  );
}
