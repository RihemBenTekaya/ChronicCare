import { useState } from 'react';
import * as patientService from '../services/patientService';
import { TYPES, TYPE_LABELS, UNITS } from '../constants';
import { getErrorMessage } from '../utils/helpers';
import ErrorMessage from './ErrorMessage';

// Doctor only. effective = thresholds currently applied { glucose:{min,max}, systolic:{min,max} }
export default function ThresholdsEditor({ patientId, effective, onSaved }) {
  const toForm = (eff) => Object.fromEntries(TYPES.map((t) => [t, { min: String(eff[t].min), max: String(eff[t].max) }]));
  const [form, setForm] = useState(() => toForm(effective));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const setField = (type, field, value) => {
    setSaved(false);
    setForm((f) => ({ ...f, [type]: { ...f[type], [field]: value } }));
  };

  const send = async (payload) => {
    setError('');
    setSaved(false);
    setSaving(true);
    try {
      const { data } = await patientService.updateThresholds(patientId, payload);
      setForm(toForm(data.effectiveThresholds)); // shows the values really applied (e.g. after "Reset to default")
      setSaved(true);
      onSaved?.();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {};
    for (const t of TYPES) {
      const min = Number(form[t].min);
      const max = Number(form[t].max);
      if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max) {
        return setError(`${TYPE_LABELS[t]}: min must be lower than max`);
      }
      payload[t] = { min, max };
    }
    send(payload);
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h3>Alert thresholds</h3>
      <p className="muted small">A value below min or above max is flagged as abnormal. Past measurements are re-evaluated when you save.</p>
      {TYPES.map((t) => (
        <div className="form-row" key={t}>
          <strong className="threshold-title">{TYPE_LABELS[t]} ({UNITS[t]})</strong>
          <label>
            Min
            <input type="number" step="any" value={form[t].min} onChange={(e) => setField(t, 'min', e.target.value)} required />
          </label>
          <label>
            Max
            <input type="number" step="any" value={form[t].max} onChange={(e) => setField(t, 'max', e.target.value)} required />
          </label>
          <button type="button" className="btn btn-ghost btn-sm" disabled={saving} onClick={() => send({ [t]: null })}>
            Reset to default
          </button>
        </div>
      ))}
      <ErrorMessage message={error} />
      {saved && <div className="alert alert-success">Thresholds saved.</div>}
      <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save thresholds'}</button>
    </form>
  );
}
