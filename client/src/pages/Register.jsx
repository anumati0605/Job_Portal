import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotifyContext';
import { errMsg } from '../api/axios';
import { homeFor } from '../utils/format';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'jobseeker', companyName: '' });
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) return notify.error('Password must be at least 8 characters');
    setBusy(true);
    try {
      const data = await register(form);
      if (data.pendingApproval) {
        notify.info(data.message);
        navigate('/login');
      } else {
        notify.success('Welcome aboard!');
        navigate(homeFor(form.role));
      }
    } catch (err) {
      notify.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form narrow" onSubmit={submit}>
      <h1>Create your account</h1>
      <div className="segmented" role="radiogroup" aria-label="Account type">
        {[['jobseeker', 'I am looking for work'], ['employer', 'I am hiring']].map(([v, label]) => (
          <button type="button" key={v} className={form.role === v ? 'active' : ''} aria-pressed={form.role === v} onClick={() => setForm({ ...form, role: v })}>
            {label}
          </button>
        ))}
      </div>
      <div className="form-group">
        <label htmlFor="name">Full name</label>
        <input id="name" value={form.name} onChange={set('name')} required />
      </div>
      {form.role === 'employer' && (
        <div className="form-group">
          <label htmlFor="company">Company name</label>
          <input id="company" value={form.companyName} onChange={set('companyName')} required />
        </div>
      )}
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} required />
      </div>
      <div className="form-group">
        <label htmlFor="password">Password (8+ characters)</label>
        <input id="password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} required />
      </div>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
      <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
