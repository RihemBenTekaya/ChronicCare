import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homePathFor } from '../utils/helpers';

export default function Home() {
  const { user } = useAuth();
  if (user) return <Navigate to={homePathFor(user)} replace />; // logged-in users skip the landing page

  return (
    <>
      <section className="hero">
        <h1>Stay close to your doctor between two consultations</h1>
        <p>
          Patients with diabetes, hypertension or chronic kidney disease are usually seen every 2 to 3 months. ChronicCare lets you record your
          measurements at home, and alerts your doctor as soon as a value goes out of range.
        </p>
        <div className="actions center">
          <Link to="/register" className="btn btn-primary">Get started</Link>
          <Link to="/login" className="btn btn-ghost">I already have an account</Link>
        </div>
      </section>

      <section className="grid-3">
        <div className="card">
          <h3>1. Record</h3>
          <p className="muted">Enter your blood glucose or blood pressure in a few seconds, from home. No need to travel for a simple check.</p>
        </div>
        <div className="card">
          <h3>2. Detect</h3>
          <p className="muted">Each value is compared to your personal thresholds. Abnormal values are flagged automatically and shown in red.</p>
        </div>
        <div className="card">
          <h3>3. Follow up</h3>
          <p className="muted">Your doctor sees curves, a risk level per patient, and leaves advice directly on your measurements.</p>
        </div>
      </section>
    </>
  );
}
