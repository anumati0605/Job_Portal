import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const [q, setQ] = useState('');
  const [location, setLocation] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (location) p.set('location', location);
    navigate(`/jobs?${p.toString()}`);
  };

  return (
    <>
      <section className="hero">
        <h1>Your next role, and the resume to win it.</h1>
        <p>Search openings, apply in one click with the resume you built here, and follow every application.</p>
        <form className="search-bar" onSubmit={search}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Job title, skill or company" aria-label="Keywords" />
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or country" aria-label="Location" />
          <button className="btn btn-primary">Search jobs</button>
        </form>
      </section>

      <section className="grid-3 features">
        <div className="card">
          <h3>Build a resume</h3>
          <p className="muted">Add education, experience, projects and custom sections, preview live, then download a PDF.</p>
          {user?.role === 'jobseeker' ? <Link to="/resume">Open the builder</Link> : <Link to="/register">Create a free account</Link>}
        </div>
        <div className="card">
          <h3>Apply and track</h3>
          <p className="muted">Send your application with a resume copy attached and watch the status move from applied to hired.</p>
          <Link to="/jobs">See open jobs</Link>
        </div>
        <div className="card">
          <h3>Hire with less effort</h3>
          <p className="muted">Post a listing, review applicants, download their resumes and update each status.</p>
          <Link to="/register">Register as an employer</Link>
        </div>
      </section>
    </>
  );
}
