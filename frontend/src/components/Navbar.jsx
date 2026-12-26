import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homePathFor } from '../utils/helpers';
import logo from '../assets/logo.svg';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false); // mobile menu

  const close = () => setOpen(false);
  const handleLogout = () => {
    logout();
    close();
    navigate('/');
  };
  const linkClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={user ? homePathFor(user) : '/'} className="brand" onClick={close}>
          <img src={logo} alt="" width="28" height="28" />
          <span>ChronicCare</span>
        </Link>

        <button className="menu-toggle" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          ☰
        </button>

        <nav className={open ? 'nav open' : 'nav'}>
          {!user && (
            <>
              <NavLink to="/login" className={linkClass} onClick={close}>Login</NavLink>
              <NavLink to="/register" className="btn btn-primary btn-sm" onClick={close}>Create account</NavLink>
            </>
          )}

          {user?.role === 'user' && (
            <>
              <NavLink to="/patient" end className={linkClass} onClick={close}>My dashboard</NavLink>
              <NavLink to="/programs" className={linkClass} onClick={close}>Programs</NavLink>
              <NavLink to="/patient/profile" className={linkClass} onClick={close}>Profile</NavLink>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <NavLink to="/doctor" end className={linkClass} onClick={close}>Patients</NavLink>
              <NavLink to="/programs" className={linkClass} onClick={close}>Programs</NavLink>
            </>
          )}

          {user && (
            <div className="nav-user">
              <span className="muted">{user.role === 'admin' ? 'Dr. ' : ''}{user.name}</span>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
