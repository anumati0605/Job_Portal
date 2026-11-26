import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import { useNotify } from '../../context/NotifyContext';
import Spinner from '../../components/Spinner';
import { cap, formatDate } from '../../utils/format';

export default function AdminDashboard() {
  const notify = useNotify();
  const [tab, setTab] = useState('users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState(null);
  const [jobs, setJobs] = useState(null);
  const [filter, setFilter] = useState('');

  const loadStats = () => api.get('/admin/stats').then((r) => setStats(r.data)).catch((e) => notify.error(errMsg(e)));

  useEffect(() => { loadStats(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const params = filter === 'pending' ? { role: 'employer', pending: 'true' } : filter ? { role: filter } : {};
    api.get('/admin/users', { params }).then((r) => setUsers(r.data.users)).catch((e) => notify.error(errMsg(e)));
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (tab === 'jobs' && !jobs) api.get('/admin/jobs').then((r) => setJobs(r.data.jobs)).catch((e) => notify.error(errMsg(e)));
  }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps

  const patchUser = async (u, body, msg) => {
    try {
      const { data } = await api.patch(`/admin/users/${u._id}`, body);
      setUsers(users.map((x) => (x._id === u._id ? data.user : x)));
      setJobs(null);
      loadStats();
      notify.success(msg);
    } catch (err) {
      notify.error(errMsg(err));
    }
  };

  const deleteUser = async (u) => {
    if (!window.confirm(`Delete ${u.name} and everything they own? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${u._id}`);
      setUsers(users.filter((x) => x._id !== u._id));
      setJobs(null);
      loadStats();
      notify.success('User deleted');
    } catch (err) {
      notify.error(errMsg(err));
    }
  };

  const deleteJob = async (j) => {
    if (!window.confirm(`Delete "${j.title}"?`)) return;
    try {
      await api.delete(`/admin/jobs/${j._id}`);
      setJobs(jobs.filter((x) => x._id !== j._id));
      loadStats();
      notify.success('Listing deleted');
    } catch (err) {
      notify.error(errMsg(err));
    }
  };

  return (
    <>
      <h1>Admin</h1>
      {stats && (
        <div className="stats">
          {[['Job seekers', stats.jobseekers], ['Employers', stats.employers], ['Awaiting approval', stats.pendingEmployers], ['Jobs', stats.jobs], ['Applications', stats.applications]].map(([label, n]) => (
            <div className="card stat" key={label}><strong>{n}</strong><span className="muted">{label}</span></div>
          ))}
        </div>
      )}

      <div className="segmented">
        <button className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}>Users</button>
        <button className={tab === 'jobs' ? 'active' : ''} onClick={() => setTab('jobs')}>Job listings</button>
      </div>

      {tab === 'users' && (
        <>
          <div className="form-group inline">
            <label htmlFor="uf">Show</label>
            <select id="uf" value={filter} onChange={(e) => { setUsers(null); setFilter(e.target.value); }}>
              <option value="">All users</option>
              <option value="jobseeker">Job seekers</option>
              <option value="employer">Employers</option>
              <option value="pending">Employers awaiting approval</option>
            </select>
          </div>
          {!users ? <Spinner /> : users.length === 0 ? <div className="card center-block">No users match this filter.</div> : (
            <div className="table-wrap card">
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th><th /></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>{u.name}{u.company?.name ? ` (${u.company.name})` : ''}</td>
                      <td>{u.email}</td>
                      <td>{cap(u.role)}</td>
                      <td>{formatDate(u.createdAt)}</td>
                      <td>{!u.isActive ? 'Deactivated' : u.role === 'employer' && !u.isApproved ? 'Awaiting approval' : 'Active'}</td>
                      <td className="actions">
                        {u.role === 'employer' && !u.isApproved && (
                          <button className="btn btn-primary" onClick={() => patchUser(u, { isApproved: true }, 'Employer approved')}>Approve</button>
                        )}
                        {u.role === 'employer' && u.isApproved && (
                          <button className="btn btn-outline" onClick={() => patchUser(u, { isApproved: false }, 'Employer approval revoked')}>Reject</button>
                        )}
                        <button className="btn btn-outline" onClick={() => patchUser(u, { isActive: !u.isActive }, u.isActive ? 'Account deactivated' : 'Account reactivated')}>
                          {u.isActive ? 'Deactivate' : 'Reactivate'}
                        </button>
                        <button className="btn btn-danger" onClick={() => deleteUser(u)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {tab === 'jobs' && (!jobs ? <Spinner /> : jobs.length === 0 ? <div className="card center-block">No job listings yet.</div> : (
        <div className="table-wrap card">
          <table>
            <thead><tr><th>Title</th><th>Company</th><th>Location</th><th>Posted</th><th>Status</th><th /></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j._id}>
                  <td><Link to={`/jobs/${j._id}`}>{j.title}</Link></td>
                  <td>{j.companyName}</td>
                  <td>{j.location}</td>
                  <td>{formatDate(j.createdAt)}</td>
                  <td>{j.isActive ? 'Open' : 'Closed'}</td>
                  <td><button className="btn btn-danger" onClick={() => deleteJob(j)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}
