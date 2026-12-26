import { Link } from 'react-router-dom';
import * as measurementService from '../../services/measurementService';
import * as authService from '../../services/authService';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { PATHOLOGY_LABELS, TYPES, TYPE_LABELS, UNITS } from '../../constants';
import { countAbnormalSince, formatDateTime, riskFromCount } from '../../utils/helpers';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';
import { RiskBadge } from '../../components/Badges';
import MeasurementForm from '../../components/MeasurementForm';
import MeasurementChart from '../../components/MeasurementChart';
import MeasurementTable from '../../components/MeasurementTable';
import NotesPanel from '../../components/NotesPanel';

export default function PatientDashboard() {
  const { user } = useAuth();
  const profile = useFetch(() => authService.getProfile(), []);
  const measurements = useFetch(() => measurementService.listMine(), []);

  if (profile.loading || measurements.loading) return <Loader />;
  if (profile.error || measurements.error) {
    return <ErrorMessage message={profile.error || measurements.error} onRetry={() => { profile.reload(); measurements.reload(); }} />;
  }

  const list = measurements.data; // sorted oldest -> newest by the API
  const abnormal7d = countAbnormalSince(list, 7);
  const latest = (type) => [...list].reverse().find((m) => m.type === type);

  const handleUpdate = async (id, value) => {
    await measurementService.update(id, { value });
    measurements.reload();
  };
  const handleDelete = async (id) => {
    await measurementService.remove(id);
    measurements.reload();
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Hello, {user.name}</h1>
          <p className="muted">
            {PATHOLOGY_LABELS[profile.data.pathology]} follow-up ·{' '}
            <Link to="/programs">Manage my programs</Link>
          </p>
        </div>
        <div className="status-box">
          <span className="muted small">Last 7 days</span>
          <RiskBadge level={riskFromCount(abnormal7d)} />
        </div>
      </div>

      {abnormal7d > 0 && (
        <div className="alert alert-warning">
          You have {abnormal7d} abnormal value{abnormal7d > 1 ? 's' : ''} in the last 7 days. Your doctor can see it. If you feel unwell, contact him or the emergency services.
        </div>
      )}

      <div className="grid-3">
        {TYPES.map((t) => {
          const m = latest(t);
          return (
            <div className="card stat" key={t}>
              <span className="muted small">Latest {TYPE_LABELS[t].toLowerCase()}</span>
              {m ? (
                <>
                  <strong className={m.isAbnormal ? 'stat-value danger' : 'stat-value'}>{m.value} <small>{UNITS[t]}</small></strong>
                  <span className="muted small">{formatDateTime(m.measuredAt)}</span>
                </>
              ) : (
                <strong className="stat-value">—</strong>
              )}
            </div>
          );
        })}
        <div className="card stat">
          <span className="muted small">Measurements recorded</span>
          <strong className="stat-value">{list.length}</strong>
        </div>
      </div>

      <MeasurementForm onCreated={measurements.reload} />
      <MeasurementChart measurements={list} thresholds={profile.data.effectiveThresholds} />
      <MeasurementTable
        measurements={list}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        renderNotes={(m) => <NotesPanel measurementId={m._id} />}
      />
    </>
  );
}
