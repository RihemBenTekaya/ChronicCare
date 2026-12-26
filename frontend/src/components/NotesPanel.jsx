import { useState } from 'react';
import * as measurementService from '../services/measurementService';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, getErrorMessage } from '../utils/helpers';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';

// Doctor notes of ONE measurement. canWrite = true for doctors (add / edit / delete their own notes).
export default function NotesPanel({ measurementId, canWrite = false }) {
  const { user } = useAuth();
  const { data: notes, loading, error, reload } = useFetch(() => measurementService.listNotes(measurementId), [measurementId]);
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [actionError, setActionError] = useState('');

  const run = async (action) => {
    setActionError('');
    try {
      await action();
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const addNote = (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    run(async () => {
      await measurementService.createNote(measurementId, content);
      setContent('');
    });
  };

  const saveEdit = () =>
    run(async () => {
      await measurementService.updateNote(editingId, editContent);
      setEditingId(null);
    });

  const removeNote = (id) => window.confirm('Delete this note?') && run(() => measurementService.removeNote(id));

  if (loading) return <Loader text="Loading notes…" />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  return (
    <div className="notes">
      {notes.length === 0 && <p className="muted small">No doctor note on this measurement.</p>}
      {notes.map((n) => (
        <div key={n._id} className="note">
          <div className="note-head">
            <strong>Dr. {n.doctor?.name}</strong>
            <span className="muted small">{formatDateTime(n.createdAt)}</span>
          </div>
          {editingId === n._id ? (
            <>
              <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} rows={2} maxLength={1000} />
              <div className="actions">
                <button className="btn btn-primary btn-sm" onClick={saveEdit}>Save</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            </>
          ) : (
            <>
              <p>{n.content}</p>
              {canWrite && n.doctor?._id === user.id && (
                <div className="actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEditingId(n._id); setEditContent(n.content); }}>Edit</button>
                  <button className="btn btn-ghost btn-sm danger" onClick={() => removeNote(n._id)}>Delete</button>
                </div>
              )}
            </>
          )}
        </div>
      ))}

      <ErrorMessage message={actionError} />

      {canWrite && (
        <form className="note-form" onSubmit={addNote}>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={2} maxLength={1000} placeholder="Write advice or a comment for the patient…" />
          <button className="btn btn-primary btn-sm" disabled={!content.trim()}>Add note</button>
        </form>
      )}
    </div>
  );
}
