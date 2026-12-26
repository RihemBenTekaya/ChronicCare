import { useState } from 'react';
import * as programService from '../services/programService';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/helpers';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import ProgramCard from '../components/ProgramCard';

// Shared page: patients join programs, doctors also create / edit / delete them
export default function Programs() {
  const { user } = useAuth();
  const { data: programs, loading, error, reload } = useFetch(() => programService.list(), []);
  const [form, setForm] = useState({ name: '', description: '' });
  const [formError, setFormError] = useState('');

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
              Description
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={500} />
            </label>
          </div>
          <ErrorMessage message={formError} />
          <button className="btn btn-primary">Create program</button>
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
