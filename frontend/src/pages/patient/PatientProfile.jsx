import { useEffect, useState } from 'react';
import * as authService from '../../services/authService';
import useFetch from '../../hooks/useFetch';
import { PATHOLOGY_LABELS, TYPES, TYPE_LABELS, UNITS } from '../../constants';
import { getErrorMessage } from '../../utils/helpers';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';

export default function PatientProfile() {
  const { data: profile, loading, error, reload } = useFetch(() => authService.getProfile(), []);
  const [form, setForm] = useState({ pathology: 'other', birthDate: '' });
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState(false);

  // fill the form once the profile is loaded
  useEffect(() => {
    if (profile) setForm({ pathology: profile.pathology, birthDate: profile.birthDate ? profile.birthDate.slice(0, 10) : '' });
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError('');
    setSaved(false);
    try {
      await authService.updateProfile({ pathology: form.pathology, birthDate: form.birthDate || null });
      setSaved(true);
      reload();
    } catch (err) {
      setSaveError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  return (
    <>
      <h1>My profile</h1>
      <div className="grid-2">
        <form className="card form" onSubmit={handleSubmit}>
          <h3>{profile.user.name}</h3>
          <p className="muted">{profile.user.email}</p>
          <label>
            Condition followed
            <select value={form.pathology} onChange={(e) => { setSaved(false); setForm({ ...form, pathology: e.target.value }); }}>
              {Object.entries(PATHOLOGY_LABELS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </label>
          <label>
            Birth date
            <input type="date" value={form.birthDate} onChange={(e) => { setSaved(false); setForm({ ...form, birthDate: e.target.value }); }} max={new Date().toISOString().slice(0, 10)} />
          </label>
          <ErrorMessage message={saveError} />
          {saved && <div className="alert alert-success">Profile updated.</div>}
          <button className="btn btn-primary">Save</button>
        </form>

        <div className="card">
          <h3>My alert thresholds</h3>
          <p className="muted small">Set by your doctor. A value outside these limits is flagged as abnormal.</p>
          <table>
            <thead><tr><th>Measure</th><th>Min</th><th>Max</th></tr></thead>
            <tbody>
              {TYPES.map((t) => (
                <tr key={t}>
                  <td>{TYPE_LABELS[t]}</td>
                  <td>{profile.effectiveThresholds[t].min} {UNITS[t]}</td>
                  <td>{profile.effectiveThresholds[t].max} {UNITS[t]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
