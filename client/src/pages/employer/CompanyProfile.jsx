import { useState } from 'react';
import api, { errMsg } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotifyContext';

export default function CompanyProfile() {
  const { user, setUser } = useAuth();
  const notify = useNotify();
  const c = user.company || {};
  const [name, setName] = useState(user.name);
  const [f, setF] = useState({ name: c.name || '', website: c.website || '', location: c.location || '', size: c.size || '', description: c.description || '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.put('/users/profile', { name, company: f });
      setUser(data.user);
      notify.success('Company profile saved');
    } catch (err) {
      notify.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form narrow-wide" onSubmit={save}>
      <h1>Company profile</h1>
      <div className="grid-2">
        <div className="form-group"><label htmlFor="cn">Company name</label><input id="cn" value={f.name} onChange={set('name')} required /></div>
        <div className="form-group"><label htmlFor="cw">Website</label><input id="cw" value={f.website} onChange={set('website')} placeholder="https://" /></div>
        <div className="form-group"><label htmlFor="cl">Headquarters</label><input id="cl" value={f.location} onChange={set('location')} /></div>
        <div className="form-group"><label htmlFor="cs">Company size</label><input id="cs" value={f.size} onChange={set('size')} placeholder="e.g. 50-200 people" /></div>
      </div>
      <div className="form-group"><label htmlFor="cd">About the company</label><textarea id="cd" rows="5" maxLength="2000" value={f.description} onChange={set('description')} /></div>
      <div className="form-group"><label htmlFor="rn">Your name</label><input id="rn" value={name} onChange={(e) => setName(e.target.value)} required /></div>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save company profile'}</button>
    </form>
  );
}
