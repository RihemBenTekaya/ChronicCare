import { useState } from 'react';
import * as measurementService from '../services/measurementService';
import { TYPES, TYPE_LABELS, UNITS } from '../constants';
import { getErrorMessage } from '../utils/helpers';
import ErrorMessage from './ErrorMessage';

// Controlled form: every input value lives in React state
export default function MeasurementForm({ onCreated }) {
  const [type, setType] = useState('glucose');
  const [value, setValue] = useState('');
  const [measuredAt, setMeasuredAt] = useState(''); // empty = "now"
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback(null);
    if (value === '' || Number.isNaN(Number(value))) return setError('Please enter a valid number');

    setSubmitting(true);
    try {
      const payload = { type, value: Number(value) };
      if (measuredAt) payload.measuredAt = new Date(measuredAt).toISOString();
      const { data } = await measurementService.create(payload);
      setValue('');
      setMeasuredAt('');
      setFeedback(data.isAbnormal ? 'abnormal' : 'normal');
      onCreated?.(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h3>Add a measurement</h3>
      <div className="form-row">
        <label>
          Type
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => (
              <option key={t} value={t}>{TYPE_LABELS[t]}</option>
            ))}
          </select>
        </label>
        <label>
          Value ({UNITS[type]})
          <input
            type="number"
            inputMode="decimal"
            step={type === 'glucose' ? '0.01' : '1'}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={type === 'glucose' ? 'e.g. 1.05' : 'e.g. 125'}
            required
          />
        </label>
        <label>
          Date and time (optional)
          <input type="datetime-local" value={measuredAt} onChange={(e) => setMeasuredAt(e.target.value)} />
        </label>
      </div>

      <ErrorMessage message={error} />
      {feedback === 'abnormal' && (
        <div className="alert alert-warning">This value is outside your thresholds. Your doctor will see it on his dashboard.</div>
      )}
      {feedback === 'normal' && <div className="alert alert-success">Measurement saved. The value is within your thresholds.</div>}

      <button className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Saving…' : 'Save measurement'}
      </button>
    </form>
  );
}
