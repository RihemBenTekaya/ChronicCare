import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as patientService from '../../services/patientService';
import useFetch from '../../hooks/useFetch';
import { PATHOLOGY_LABELS } from '../../constants';
import { formatDateTime } from '../../utils/helpers';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';
import { RiskBadge } from '../../components/Badges';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'high', label: 'High risk' },
  { key: 'warning', label: 'Warning' },
  { key: 'normal', label: 'Normal' },
];

export default function DoctorDashboard() {
  const { data: patients, loading, error, reload } = useFetch(() => patientService.list(), []);
  const [risk, setRisk] = useState('all');
  const [search, setSearch] = useState('');

  const counts = useMemo(() => {
    const c = { all: 0, high: 0, warning: 0, normal: 0 };
    (patients || []).forEach((p) => { c.all += 1; c[p.riskLevel] += 1; });
    return c;
  }, [patients]);

  const rows = useMemo(
    () =>
      (patients || []).filter(
        (p) => (risk === 'all' || p.riskLevel === risk) && p.name.toLowerCase().includes(search.trim().toLowerCase())
      ),
    [patients, risk, search]
  );

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>My patients</h1>
          <p className="muted">Sorted by number of abnormal values over the last 7 days.</p>
        </div>
        <button className="btn btn-ghost" onClick={reload}>Refresh</button>
      </div>

      <div className="grid-4">
        {FILTERS.map((f) => (
          <button key={f.key} className={`card stat stat-btn ${risk === f.key ? 'selected' : ''} stat-${f.key}`} onClick={() => setRisk(f.key)}>
            <span className="muted small">{f.label}</span>
            <strong className="stat-value">{counts[f.key]}</strong>
          </button>
        ))}
      </div>

      {counts.all === 0 ? (
        <div className="card empty">
          <p>No patient yet. Patients appear here once they join one of your <Link to="/programs">care programs</Link>.</p>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <h3>Patients ({rows.length})</h3>
            <input className="search" type="search" placeholder="Search by name…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {rows.length === 0 ? (
            <p className="muted empty">No patient matches this filter.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Condition</th>
                    <th>Programs</th>
                    <th>Last measurement</th>
                    <th>Abnormal (7 days)</th>
                    <th>Risk</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.name}</strong><br /><span className="muted small">{p.email}</span></td>
                      <td>{PATHOLOGY_LABELS[p.pathology]}</td>
                      <td className="small">{p.programs.join(', ')}</td>
                      <td>{p.lastMeasurementAt ? formatDateTime(p.lastMeasurementAt) : 'Never'}</td>
                      <td>{p.abnormalLast7Days}</td>
                      <td><RiskBadge level={p.riskLevel} /></td>
                      <td><Link className="btn btn-ghost btn-sm" to={`/doctor/patients/${p.id}`}>Open</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  );
}
