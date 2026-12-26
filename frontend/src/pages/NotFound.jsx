import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="center-page">
      <h1>404</h1>
      <p className="muted">This page does not exist.</p>
      <Link to="/" className="btn btn-primary">Back to home</Link>
    </section>
  );
}
