import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/helpers';
import * as aiService from '../services/aiService';
import ErrorMessage from './ErrorMessage';

// onJoin/onLeave/onDelete(id) and onSave(id, {name, description}) are async functions given by the page
export default function ProgramCard({ program, onJoin, onLeave, onSave, onDelete }) {
  const { user } = useAuth();
  const isDoctor = user.role === 'admin';
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(program.name);
  const [description, setDescription] = useState(program.description || '');
  const [error, setError] = useState('');
  const [aiError, setAiError] = useState('');
  const [summary, setSummary] = useState(null);
  const [summarizing, setSummarizing] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async (action) => {
    setError('');
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const save = (e) => {
    e.preventDefault();
    run(async () => {
      await onSave(program._id, { name, description });
      setEditing(false);
      setSummary(null);
    });
  };

  const summarizeDescription = async () => {
    setAiError('');
    setSummarizing(true);
    try {
      const { data } = await aiService.summarizeText({ titre: program.name, contenu: program.description });
      setSummary(data);
    } catch (err) {
      setAiError(getErrorMessage(err));
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <article className="card program">
      {editing ? (
        <form className="form" onSubmit={save}>
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} maxLength={1200} />
          <div className="actions">
            <button className="btn btn-primary btn-sm" disabled={busy}>Save</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <>
          <div className="card-header">
            <h3>{program.name}</h3>
            {program.isMember && <span className="badge badge-normal">{isDoctor ? 'You follow it' : 'Enrolled'}</span>}
          </div>
          <p className="muted">{program.description || 'No description.'}</p>
          {program.description?.trim().length >= 30 && (
            <div>
              <button className="btn btn-ghost btn-sm" onClick={summarizeDescription} disabled={summarizing}>
                {summarizing ? 'Summarizing…' : 'Summarize with Gemini'}
              </button>
              {summary && (
                <div className="ai-summary">
                  <ul>{summary.points.map((point, index) => <li key={`${index}-${point}`}>{point}</li>)}</ul>
                  <p className="muted small">Estimated reading time: {summary.tempsLecture} min</p>
                </div>
              )}
            </div>
          )}
          <p className="small">
            <strong>Doctors:</strong> {program.doctors.map((d) => `Dr. ${d.name}`).join(', ') || '—'}
          </p>
          <p className="small"><strong>Patients:</strong> {program.patientsCount}</p>
          {isDoctor && program.patients?.length > 0 && (
            <div className="chips">
              {program.patients.map((p) => <span className="chip" key={p._id}>{p.name}</span>)}
            </div>
          )}
        </>
      )}

      <ErrorMessage message={error} />
      <ErrorMessage message={aiError} />

      {!editing && (
        <div className="actions">
          {program.isMember ? (
            <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => run(() => onLeave(program._id))}>Leave</button>
          ) : (
            <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => run(() => onJoin(program._id))}>
              {isDoctor ? 'Join as doctor' : 'Join program'}
            </button>
          )}
          {isDoctor && program.isMember && (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>Edit</button>
              <button
                className="btn btn-ghost btn-sm danger"
                disabled={busy}
                onClick={() => window.confirm(`Delete "${program.name}"?`) && run(() => onDelete(program._id))}
              >
                Delete
              </button>
            </>
          )}
        </div>
      )}
    </article>
  );
}
