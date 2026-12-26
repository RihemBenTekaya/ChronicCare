export default function Footer() {
  return (
    <footer className="footer">
      <p>ChronicCare · MERN project · École Polytechnique de Sousse · {new Date().getFullYear()}</p>
      <p className="muted small">Educational project: not a certified medical device. Always follow your doctor's advice.</p>
    </footer>
  );
}
