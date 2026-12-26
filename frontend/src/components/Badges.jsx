import { RISK_LABELS } from '../constants';

export function RiskBadge({ level }) {
  return <span className={`badge badge-${level}`}>{RISK_LABELS[level] || level}</span>;
}

export function StatusBadge({ abnormal }) {
  return abnormal ? <span className="badge badge-high">Abnormal</span> : <span className="badge badge-normal">Normal</span>;
}
