import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const links = [{ to: '/jobs', label: 'Find jobs' }];
  if (user?.role === 'jobseeker') {
    links.push(
      { to: '/resume', label: 'Resume builder' },
      { to: '/applications', label: 'My applications' },
      { to: '/profile', label: 'Profile' }
    );
  }
  if (user?.role === 'employer') {
    links.push(
      { to: '/employer', label: 'My listings' },
      { to: '/employer/jobs/new', label: 'Post a job' },
      { to: '/employer/company', label: 'Company' }
    );
  }
  if (user?.role === 'admin') links.push({ to: '/admin', label: 'Admin' });

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand" onClick={close}>Hirebook</Link>
        <button className="nav-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
          {open ? 'Close' : 'Menu'}
        </button>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end onClick={close}>{l.label}</NavLink>
          ))}
          {user ? (
            <button
              className="btn btn-outline"
              onClick={() => {
                logout();
                close();
                navigate('/');
              }}
            >
              Log out ({user.name.split(' ')[0]})
            </button>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>Log in</NavLink>
              <Link to="/register" className="btn btn-primary" onClick={close}>Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
