import { Fragment, useState } from 'react';
import { TYPE_LABELS, UNITS } from '../constants';
import { formatDateTime, getErrorMessage } from '../utils/helpers';
import { StatusBadge } from './Badges';
import ErrorMessage from './ErrorMessage';

const PAGE = 10;

// history table. onUpdate/onDelete are given only for the patient (owner). renderNotes(m) shows the notes under a row.
export default function MeasurementTable({ measurements, onUpdate, onDelete, renderNotes }) {
  const [filter, setFilter] = useState('all');
  const [visible, setVisible] = useState(PAGE);
  const [openId, setOpenId] = useState(null); // row whose notes are open
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [error, setError] = useState('');

  const rows = [...measurements]
    .filter((m) => filter === 'all' || m.type === filter)
    .sort((a, b) => new Date(b.measuredAt) - new Date(a.measuredAt)); // newest first

  const save = async (m) => {
    setError('');
    try {
      await onUpdate(m._id, Number(editValue));
      setEditingId(null);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const remove = async (m) => {
    if (!window.confirm('Delete this measurement?')) return;
    setError('');
    try {
      await onDelete(m._id);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3>History</h3>
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setVisible(PAGE); }}>
          <option value="all">All types</option>
          <option value="glucose">{TYPE_LABELS.glucose}</option>
          <option value="systolic">{TYPE_LABELS.systolic}</option>
        </select>
      </div>
      <ErrorMessage message={error} />

      {rows.length === 0 ? (
        <p className="muted empty">No measurement to display.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Value</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, visible).map((m) => (
                <Fragment key={m._id}>
                  <tr className={m.isAbnormal ? 'row-abnormal' : ''}>
                    <td>{formatDateTime(m.measuredAt)}</td>
                    <td>{TYPE_LABELS[m.type]}</td>
                    <td>
                      {editingId === m._id ? (
                        <input className="inline-input" type="number" step={m.type === 'glucose' ? '0.01' : '1'} value={editValue} onChange={(e) => setEditValue(e.target.value)} />
                      ) : (
                        <strong>{m.value} {UNITS[m.type]}</strong>
                      )}
                    </td>
                    <td><StatusBadge abnormal={m.isAbnormal} /></td>
                    <td className="actions">
                      {editingId === m._id ? (
                        <>
                          <button className="btn btn-primary btn-sm" onClick={() => save(m)}>Save</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                        </>
                      ) : (
                        <>
                          {renderNotes && (
                            <button className="btn btn-ghost btn-sm" onClick={() => setOpenId(openId === m._id ? null : m._id)}>
                              {openId === m._id ? 'Hide notes' : 'Notes'}
                            </button>
                          )}
                          {onUpdate && <button className="btn btn-ghost btn-sm" onClick={() => { setEditingId(m._id); setEditValue(String(m.value)); }}>Edit</button>}
                          {onDelete && <button className="btn btn-ghost btn-sm danger" onClick={() => remove(m)}>Delete</button>}
                        </>
                      )}
                    </td>
                  </tr>
                  {openId === m._id && renderNotes && (
                    <tr className="notes-row">
                      <td colSpan={5}>{renderNotes(m)}</td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rows.length > visible && (
        <button className="btn btn-ghost" onClick={() => setVisible((v) => v + PAGE)}>
          Show more ({rows.length - visible} remaining)
        </button>
      )}
    </div>
  );
}
