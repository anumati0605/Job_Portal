import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import { useNotify } from '../../context/NotifyContext';
import Spinner from '../../components/Spinner';
import { cap, formatDate } from '../../utils/format';

export default function MyApplications() {
  const notify = useNotify();
  const [apps, setApps] = useState(null);

  useEffect(() => {
    api.get('/applications/mine').then((r) => setApps(r.data.applications)).catch((e) => notify.error(errMsg(e)));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await api.delete(`/applications/${id}`);
      setApps(apps.filter((a) => a._id !== id));
      notify.success('Application withdrawn');
    } catch (err) {
      notify.error(errMsg(err));
    }
  };

  if (!apps) return <Spinner />;

  return (
    <>
      <h1>My applications</h1>
      {apps.length === 0 ? (
        <div className="card center-block">
          <h3>You have not applied to any jobs yet</h3>
          <Link className="btn btn-primary" to="/jobs">Find jobs</Link>
        </div>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead><tr><th>Job</th><th>Company</th><th>Applied</th><th>Status</th><th /></tr></thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a._id}>
                  <td>{a.job ? <Link to={`/jobs/${a.job._id}`}>{a.job.title}</Link> : 'Job removed'}</td>
                  <td>{a.job?.companyName}</td>
                  <td>{formatDate(a.createdAt)}</td>
                  <td><span className={`status status-${a.status}`}>{cap(a.status)}</span></td>
                  <td><button className="btn btn-outline" onClick={() => withdraw(a._id)}>Withdraw</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
