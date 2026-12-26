import { Link, useParams } from 'react-router-dom';
import * as patientService from '../../services/patientService';
import useFetch from '../../hooks/useFetch';
import { PATHOLOGY_LABELS } from '../../constants';
import { countAbnormalSince, formatDate, riskFromCount } from '../../utils/helpers';
import Loader from '../../components/Loader';
import ErrorMessage from '../../components/ErrorMessage';
import { RiskBadge } from '../../components/Badges';
import MeasurementChart from '../../components/MeasurementChart';
import MeasurementTable from '../../components/MeasurementTable';
import NotesPanel from '../../components/NotesPanel';
import ThresholdsEditor from '../../components/ThresholdsEditor';

export default function PatientDetail() {
  const { id } = useParams(); // dynamic segment of /doctor/patients/:id
  const patient = useFetch(() => patientService.get(id), [id]);
  const measurements = useFetch(() => patientService.measurements(id), [id]);

  if (patient.loading || measurements.loading) return <Loader />;
  if (patient.error || measurements.error) {
    return (
      <>
        <ErrorMessage message={patient.error || measurements.error} />
        <Link to="/doctor" className="btn btn-ghost">← Back to patients</Link>
      </>
    );
  }

  const p = patient.data;
  const list = measurements.data;
  const abnormal7d = countAbnormalSince(list, 7);

  return (
    <>
      <Link to="/doctor" className="back-link">← Back to patients</Link>
      <div className="page-head">
        <div>
          <h1>{p.user.name}</h1>
          <p className="muted">
            {p.user.email} · {PATHOLOGY_LABELS[p.pathology]} · Born {formatDate(p.birthDate)}
          </p>
        </div>
        <div className="status-box">
          <span className="muted small">{abnormal7d} abnormal in 7 days</span>
          <RiskBadge level={riskFromCount(abnormal7d)} />
        </div>
      </div>

      <MeasurementChart measurements={list} thresholds={p.effectiveThresholds} />
      <MeasurementTable measurements={list} renderNotes={(m) => <NotesPanel measurementId={m._id} canWrite />} />
      <ThresholdsEditor
        patientId={id}
        effective={p.effectiveThresholds}
        onSaved={() => { patient.reload(); measurements.reload(); }}
      />
    </>
  );
}
