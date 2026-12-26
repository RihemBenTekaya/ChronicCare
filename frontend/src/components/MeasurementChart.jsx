import { useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TYPES, TYPE_LABELS, UNITS } from '../constants';
import { formatShort } from '../utils/helpers';

// Dot of the curve: red when the measurement is abnormal
const Dot = ({ cx, cy, payload }) =>
  cx == null || cy == null ? null : (
    <circle cx={cx} cy={cy} r={5} fill={payload.isAbnormal ? '#dc2626' : '#0f766e'} stroke="#fff" strokeWidth={1.5} />
  );

// measurements: array sorted oldest -> newest. thresholds: { glucose:{min,max}, systolic:{min,max} }
export default function MeasurementChart({ measurements, thresholds }) {
  const [type, setType] = useState('glucose');

  const data = useMemo(
    () =>
      measurements
        .filter((m) => m.type === type)
        .map((m) => ({ label: formatShort(m.measuredAt), value: m.value, isAbnormal: m.isAbnormal })),
    [measurements, type]
  );
  const th = thresholds?.[type];

  return (
    <div className="card">
      <div className="card-header">
        <h3>Evolution</h3>
        <div className="tabs">
          {TYPES.map((t) => (
            <button key={t} className={t === type ? 'tab active' : 'tab'} onClick={() => setType(t)}>
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {data.length === 0 ? (
        <p className="muted empty">No {TYPE_LABELS[type].toLowerCase()} measurement yet.</p>
      ) : (
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} minTickGap={24} />
              <YAxis
                tick={{ fontSize: 11 }}
                width={44}
                domain={th ? [(min) => Math.min(min, th.min), (max) => Math.max(max, th.max)] : ['auto', 'auto']}
                tickFormatter={(v) => (Number.isInteger(v) ? v : Number(v).toFixed(2))}
              />
              <Tooltip formatter={(v) => [`${v} ${UNITS[type]}`, TYPE_LABELS[type]]} />
              {th && <ReferenceLine y={th.max} stroke="#dc2626" strokeDasharray="5 4" label={{ value: `max ${th.max}`, fontSize: 11, fill: '#dc2626', position: 'insideTopRight' }} />}
              {th && <ReferenceLine y={th.min} stroke="#d97706" strokeDasharray="5 4" label={{ value: `min ${th.min}`, fontSize: 11, fill: '#d97706', position: 'insideBottomRight' }} />}
              <Line type="monotone" dataKey="value" stroke="#0f766e" strokeWidth={2} dot={<Dot />} activeDot={{ r: 7 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      <p className="muted small">Red dots are values outside the thresholds ({UNITS[type]}).</p>
    </div>
  );
}
