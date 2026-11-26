import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import { useNotify } from '../../context/NotifyContext';
import Spinner from '../../components/Spinner';
import ResumePreview from '../../components/ResumePreview';
import { STATUSES, cap, downloadBlob, formatDate } from '../../utils/format';

export default function Applicants() {
  const { id } = useParams();
  const notify = useNotify();
  const [data, setData] = useState(null);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    api.get(`/applications/job/${id}`).then((r) => setData(r.data)).catch((e) => notify.error(errMsg(e)));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const setStatus = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      setData({ ...data, applications: data.applications.map((a) => (a._id === appId ? { ...a, status } : a)) });
      notify.success(`Marked as ${status}`);
    } catch (err) {
      notify.error(errMsg(err));
    }
  };

  const downloadResume = async (a) => {
    try {
      const res = await api.get(`/applications/${a._id}/resume`, { responseType: 'blob' });
      downloadBlob(res.data, `${a.applicant.name.replace(/\s+/g, '-').toLowerCase()}-resume.pdf`);
    } catch {
      notify.error('Could not download this resume');
    }
  };

  if (!data) return <Spinner />;

  return (
    <>
      <Link to="/employer">Back to listings</Link>
      <h1>Applicants for {data.job.title}</h1>
      {data.applications.length === 0 ? (
        <div className="card center-block"><h3>No applications yet</h3><p className="muted">They will appear here as people apply.</p></div>
      ) : (
        <div className="stack">
          {data.applications.map((a) => (
            <article className="card" key={a._id}>
              <div className="row-between wrap">
                <div>
                  <h3>{a.applicant?.name}</h3>
                  <p className="muted">{a.applicant?.email}{a.applicant?.profile?.location ? ` · ${a.applicant.profile.location}` : ''} · Applied {formatDate(a.createdAt)}</p>
                </div>
                <div className="actions">
                  <select value={a.status} onChange={(e) => setStatus(a._id, e.target.value)} aria-label={`Status for ${a.applicant?.name}`}>
                    {STATUSES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
                  </select>
                  {a.resumeSnapshot && <button className="btn btn-outline" onClick={() => downloadResume(a)}>Download resume</button>}
                  <button className="btn btn-outline" onClick={() => setOpenId(openId === a._id ? null : a._id)}>{openId === a._id ? 'Hide details' : 'View details'}</button>
                </div>
              </div>
              {openId === a._id && (
                <div className="applicant-detail">
                  {a.coverLetter && (<><h4>Cover letter</h4><p className="prewrap">{a.coverLetter}</p></>)}
                  {a.resumeSnapshot ? <ResumePreview resume={a.resumeSnapshot} /> : <p className="muted">No resume attached.</p>}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
