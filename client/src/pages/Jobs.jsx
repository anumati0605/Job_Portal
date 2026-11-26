import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { useNotify } from '../context/NotifyContext';
import JobCard from '../components/JobCard';
import Pagination from '../components/Pagination';
import Spinner from '../components/Spinner';
import { JOB_TYPES, LEVELS, cap } from '../utils/format';

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState({
    q: params.get('q') || '', location: params.get('location') || '',
    jobType: params.get('jobType') || '', experienceLevel: params.get('experienceLevel') || '',
  });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const notify = useNotify();
  const page = Number(params.get('page') || 1);

  useEffect(() => {
    setLoading(true);
    api
      .get('/jobs', { params: Object.fromEntries(params) })
      .then((res) => setData(res.data))
      .catch((err) => notify.error(errMsg(err)))
      .finally(() => setLoading(false));
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (next) => {
    const p = {};
    Object.entries(next).forEach(([k, v]) => v && (p[k] = v));
    setParams(p);
  };
  const submit = (e) => {
    e.preventDefault();
    apply(form);
  };
  const reset = () => {
    setForm({ q: '', location: '', jobType: '', experienceLevel: '' });
    setParams({});
  };

  return (
    <div className="jobs-layout">
      <aside>
        <form className="card form" onSubmit={submit}>
          <h2>Filter jobs</h2>
          <div className="form-group">
            <label htmlFor="q">Keywords</label>
            <input id="q" value={form.q} onChange={(e) => setForm({ ...form, q: e.target.value })} placeholder="Title, skill, company" />
          </div>
          <div className="form-group">
            <label htmlFor="loc">Location</label>
            <input id="loc" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="type">Job type</label>
            <select id="type" value={form.jobType} onChange={(e) => setForm({ ...form, jobType: e.target.value })}>
              <option value="">Any</option>
              {JOB_TYPES.map((t) => <option key={t} value={t}>{cap(t)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="lvl">Experience</label>
            <select id="lvl" value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}>
              <option value="">Any</option>
              {LEVELS.map((t) => <option key={t} value={t}>{cap(t)}</option>)}
            </select>
          </div>
          <button className="btn btn-primary">Apply filters</button>
          <button type="button" className="btn btn-outline" onClick={reset}>Clear</button>
        </form>
      </aside>

      <section>
        {loading ? (
          <Spinner />
        ) : data?.jobs.length ? (
          <>
            <p className="muted">{data.total} job{data.total === 1 ? '' : 's'} found</p>
            <div className="stack">{data.jobs.map((j) => <JobCard key={j._id} job={j} />)}</div>
            <Pagination page={page} pages={data.pages} onChange={(n) => setParams({ ...Object.fromEntries(params), page: n })} />
          </>
        ) : (
          <div className="card center-block">
            <h3>No jobs match these filters</h3>
            <p className="muted">Try fewer keywords or clear the filters.</p>
          </div>
        )}
      </section>
    </div>
  );
}
