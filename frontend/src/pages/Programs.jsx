import { useState } from 'react';
import * as programService from '../services/programService';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/helpers';
import * as aiService from '../services/aiService';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import ProgramCard from '../components/ProgramCard';

// Shared page: patients join programs, doctors also create / edit / delete them
export default function Programs() {
  const { user } = useAuth();
  const { data: programs, loading, error, reload } = useFetch(() => programService.list(), []);
  const [form, setForm] = useState({ name: '', description: '' });
  const [formError, setFormError] = useState('');
  const [aiError, setAiError] = useState('');
  const [tone, setTone] = useState('patient-friendly');
  const [generating, setGenerating] = useState(false);

  const handleGenerateDescription = async () => {
    if (form.name.trim().length < 3) {
      setAiError('Enter a program name of at least 3 characters first.');
      return;
    }

    setAiError('');
    setGenerating(true);
    try {
      const { data } = await aiService.generateDraft({ titre: form.name.trim(), ton: tone });
      setForm((current) => ({ ...current, description: data.brouillon }));
    } catch (err) {
      setAiError(getErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  // each action calls the API then refreshes the list; errors bubble up to the card that shows them
  const withReload = (fn) => async (...args) => {
    await fn(...args);
    reload();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await programService.create(form);
      setForm({ name: '', description: '' });
      reload();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  return (
    <>
      <h1>Care programs</h1>
      <p className="muted">
        {user.role === 'admin'
          ? 'Patients enrolled in the programs you follow appear on your dashboard.'
          : 'Join the program that matches your condition so that your doctor can follow your measurements.'}
      </p>

      {user.role === 'admin' && (
        <form className="card form" onSubmit={handleCreate}>
          <h3>New program</h3>
          <div className="form-row">
            <label>
              Name
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={100} />
            </label>
            <label>
              Draft tone
              <select value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="patient-friendly">Patient-friendly</option>
                <option value="academic">Academic</option>
                <option value="concise">Concise</option>
              </select>
            </label>
          </div>
          <label>
            Description
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} maxLength={1200} />
          </label>
          <p className="muted small">Gemini drafts general program information only. Do not include patient-identifying details; a care professional should review generated text.</p>
          <ErrorMessage message={aiError} />
          <ErrorMessage message={formError} />
          <div className="actions">
            <button type="button" className="btn btn-ghost" onClick={handleGenerateDescription} disabled={generating}>
              {generating ? 'Generating…' : 'Generate description with Gemini'}
            </button>
            <button className="btn btn-primary" disabled={generating}>Create program</button>
          </div>
        </form>
      )}

      {programs.length === 0 ? (
        <p className="muted empty">No program yet.</p>
      ) : (
        <div className="grid-2">
          {programs.map((p) => (
            <ProgramCard
              key={p._id}
              program={p}
              onJoin={withReload(programService.join)}
              onLeave={withReload(programService.leave)}
              onSave={withReload(programService.update)}
              onDelete={withReload(programService.remove)}
            />
          ))}
        </div>
      )}
    </>
  );
}
