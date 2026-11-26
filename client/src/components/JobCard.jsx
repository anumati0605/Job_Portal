import { Link } from 'react-router-dom';
import { cap, formatDate, formatSalary } from '../utils/format';

export default function JobCard({ job }) {
  return (
    <article className="card job-card">
      <div>
        <h3><Link to={`/jobs/${job._id}`}>{job.title}</Link></h3>
        <p className="muted">{job.companyName} · {job.location}</p>
        <div className="badges">
          <span className="badge">{cap(job.jobType)}</span>
          <span className="badge">{cap(job.experienceLevel || 'entry')} level</span>
          {job.skills?.slice(0, 3).map((s) => <span className="badge badge-soft" key={s}>{s}</span>)}
        </div>
      </div>
      <div className="job-side">
        <strong>{formatSalary(job)}</strong>
        <span className="muted small">Posted {formatDate(job.createdAt)}</span>
      </div>
    </article>
  );
}
