import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotifyContext';
import Spinner from '../../components/Spinner';
import { formatDate } from '../../utils/format';

export default function EmployerDashboard() {
  const { user } = useAuth();
  const notify = useNotify();
  const [jobs, setJobs] = useState(null);

  useEffect(() => {
    api.get('/jobs/mine/list').then((r) => setJobs(r.data.jobs)).catch((e) => notify.error(errMsg(e)));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (job) => {
    if (!window.confirm(`Delete "${job.title}" and all its applications?`)) return;
    try {
      await api.delete(`/jobs/${job._id}`);
      setJobs(jobs.filter((j) => j._id !== job._id));
      notify.success('Listing deleted');
    } catch (err) {
      notify.error(errMsg(err));
    }
  };

  if (!jobs) return <Spinner />;

  return (
    <>
      <div className="row-between wrap">
        <h1>{user.company?.name || 'Your'} listings</h1>
        <Link className="btn btn-primary" to="/employer/jobs/new">Post a job</Link>
      </div>
      {jobs.length === 0 ? (
        <div className="card center-block"><h3>No listings yet</h3><p className="muted">Post your first job to start receiving applications.</p></div>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead><tr><th>Title</th><th>Location</th><th>Posted</th><th>Applicants</th><th>Status</th><th /></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j._id}>
                  <td><Link to={`/jobs/${j._id}`}>{j.title}</Link></td>
                  <td>{j.location}</td>
                  <td>{formatDate(j.createdAt)}</td>
                  <td><Link to={`/employer/jobs/${j._id}/applicants`}>{j.applicantCount} applicant{j.applicantCount === 1 ? '' : 's'}</Link></td>
                  <td>{j.isActive ? 'Open' : 'Closed'}</td>
                  <td className="actions">
                    <Link className="btn btn-outline" to={`/employer/jobs/${j._id}/edit`}>Edit</Link>
                    <button className="btn btn-danger" onClick={() => remove(j)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
