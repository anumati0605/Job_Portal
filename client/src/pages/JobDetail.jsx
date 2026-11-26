import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotifyContext';
import Spinner from '../components/Spinner';
import { cap, formatDate, formatSalary } from '../utils/format';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const notify = useNotify();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applied, setApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [includeResume, setIncludeResume] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then((r) => setJob(r.data.job)).catch((e) => notify.error(errMsg(e))).finally(() => setLoading(false));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post(`/applications/${id}`, { coverLetter, includeResume });
      setApplied(true);
      notify.success('Application sent. Track it under My applications.');
    } catch (err) {
      notify.error(errMsg(err));
      if (err.response?.status === 409) setApplied(true);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner />;
  if (!job) return <div className="card center-block"><h2>Job not found</h2><Link to="/jobs">Back to jobs</Link></div>;

  const closed = !job.isActive || (job.deadline && new Date(job.deadline) < new Date());

  return (
    <div className="detail-layout">
      <article className="card">
        <h1>{job.title}</h1>
        <p className="muted">{job.companyName} · {job.location}</p>
        <div className="badges">
          <span className="badge">{cap(job.jobType)}</span>
          <span className="badge">{cap(job.experienceLevel)} level</span>
          <span className="badge badge-soft">{formatSalary(job)}</span>
        </div>
        <h3>About the role</h3>
        <p className="prewrap">{job.description}</p>
        {job.requirements?.length > 0 && (
          <>
            <h3>Requirements</h3>
            <ul>{job.requirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
          </>
        )}
        {job.skills?.length > 0 && (
          <div className="badges">{job.skills.map((s) => <span className="badge badge-soft" key={s}>{s}</span>)}</div>
        )}
        {job.deadline && <p className="muted small">Apply by {formatDate(job.deadline)}</p>}
        {job.employer?.company?.description && (
          <>
            <h3>About {job.companyName}</h3>
            <p className="prewrap">{job.employer.company.description}</p>
          </>
        )}
      </article>

      <aside className="card form">
        <h2>Apply</h2>
        {closed ? (
          <p className="muted">This listing is closed.</p>
        ) : !user ? (
          <p><Link to="/login" state={{ from: `/jobs/${id}` }}>Log in</Link> or <Link to="/register">create an account</Link> to apply.</p>
        ) : user.role !== 'jobseeker' ? (
          <p className="muted">Only job seeker accounts can apply.</p>
        ) : applied ? (
          <p>You have applied to this job. <Link to="/applications">View status</Link></p>
        ) : (
          <form className="form" onSubmit={apply}>
            <div className="form-group">
              <label htmlFor="cl">Cover letter (optional)</label>
              <textarea id="cl" rows="6" maxLength="3000" value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} />
            </div>
            <label className="check">
              <input type="checkbox" checked={includeResume} onChange={(e) => setIncludeResume(e.target.checked)} />
              Attach my resume (<Link to="/resume">edit it first</Link>)
            </label>
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Sending...' : 'Send application'}</button>
          </form>
        )}
      </aside>
    </div>
  );
}
