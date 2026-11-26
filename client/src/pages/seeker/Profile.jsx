import { useState } from 'react';
import api, { errMsg } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotifyContext';
import TagInput from '../../components/TagInput';

const blankEdu = { school: '', degree: '', field: '', startYear: '', endYear: '' };
const blankExp = { company: '', title: '', location: '', startDate: '', endDate: '', current: false, description: '' };

export default function Profile() {
  const { user, setUser } = useAuth();
  const notify = useNotify();
  const p = user.profile || {};
  const [name, setName] = useState(user.name);
  const [f, setF] = useState({
    phone: p.phone || '', location: p.location || '', headline: p.headline || '', summary: p.summary || '',
    skills: p.skills || [],
    education: (p.education || []).map(({ _id, ...e }) => e),
    experience: (p.experience || []).map(({ _id, ...e }) => e),
  });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const updateRow = (key, i, field, value) =>
    setF({ ...f, [key]: f[key].map((row, idx) => (idx === i ? { ...row, [field]: value } : row)) });
  const addRow = (key, blank) => setF({ ...f, [key]: [...f[key], { ...blank }] });
  const removeRow = (key, i) => setF({ ...f, [key]: f[key].filter((_, idx) => idx !== i) });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.put('/users/profile', { name, profile: f });
      setUser(data.user);
      notify.success('Profile saved');
    } catch (err) {
      notify.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="stack" onSubmit={save}>
      <h1>Your profile</h1>

      <section className="card form">
        <h2>Personal details</h2>
        <div className="grid-2">
          <div className="form-group"><label htmlFor="n">Full name</label><input id="n" value={name} onChange={(e) => setName(e.target.value)} required /></div>
          <div className="form-group"><label htmlFor="h">Headline</label><input id="h" value={f.headline} onChange={set('headline')} placeholder="e.g. Frontend developer" /></div>
          <div className="form-group"><label htmlFor="ph">Phone</label><input id="ph" value={f.phone} onChange={set('phone')} /></div>
          <div className="form-group"><label htmlFor="lo">Location</label><input id="lo" value={f.location} onChange={set('location')} /></div>
        </div>
        <div className="form-group"><label htmlFor="s">About you</label><textarea id="s" rows="4" maxLength="1500" value={f.summary} onChange={set('summary')} /></div>
      </section>

      <section className="card form">
        <h2>Skills</h2>
        <TagInput value={f.skills} onChange={(skills) => setF({ ...f, skills })} placeholder="Add a skill and press Enter" />
      </section>

      <section className="card form">
        <div className="row-between"><h2>Education</h2><button type="button" className="btn btn-outline" onClick={() => addRow('education', blankEdu)}>Add education</button></div>
        {f.education.length === 0 && <p className="muted">No education added yet.</p>}
        {f.education.map((ed, i) => (
          <div className="subcard" key={i}>
            <div className="grid-2">
              <div className="form-group"><label>School</label><input value={ed.school} onChange={(e) => updateRow('education', i, 'school', e.target.value)} required /></div>
              <div className="form-group"><label>Degree</label><input value={ed.degree} onChange={(e) => updateRow('education', i, 'degree', e.target.value)} /></div>
              <div className="form-group"><label>Field of study</label><input value={ed.field} onChange={(e) => updateRow('education', i, 'field', e.target.value)} /></div>
              <div className="grid-2">
                <div className="form-group"><label>From</label><input value={ed.startYear} onChange={(e) => updateRow('education', i, 'startYear', e.target.value)} placeholder="2019" /></div>
                <div className="form-group"><label>To</label><input value={ed.endYear} onChange={(e) => updateRow('education', i, 'endYear', e.target.value)} placeholder="2023" /></div>
              </div>
            </div>
            <button type="button" className="btn btn-danger" onClick={() => removeRow('education', i)}>Remove</button>
          </div>
        ))}
      </section>

      <section className="card form">
        <div className="row-between"><h2>Work experience</h2><button type="button" className="btn btn-outline" onClick={() => addRow('experience', blankExp)}>Add experience</button></div>
        {f.experience.length === 0 && <p className="muted">No experience added yet.</p>}
        {f.experience.map((ex, i) => (
          <div className="subcard" key={i}>
            <div className="grid-2">
              <div className="form-group"><label>Job title</label><input value={ex.title} onChange={(e) => updateRow('experience', i, 'title', e.target.value)} required /></div>
              <div className="form-group"><label>Company</label><input value={ex.company} onChange={(e) => updateRow('experience', i, 'company', e.target.value)} required /></div>
              <div className="form-group"><label>Location</label><input value={ex.location} onChange={(e) => updateRow('experience', i, 'location', e.target.value)} /></div>
              <div className="grid-2">
                <div className="form-group"><label>From</label><input value={ex.startDate} onChange={(e) => updateRow('experience', i, 'startDate', e.target.value)} placeholder="Jun 2021" /></div>
                <div className="form-group"><label>To</label><input value={ex.endDate} disabled={ex.current} onChange={(e) => updateRow('experience', i, 'endDate', e.target.value)} placeholder="Aug 2023" /></div>
              </div>
            </div>
            <label className="check"><input type="checkbox" checked={ex.current} onChange={(e) => updateRow('experience', i, 'current', e.target.checked)} /> I currently work here</label>
            <div className="form-group"><label>What you did</label><textarea rows="3" value={ex.description} onChange={(e) => updateRow('experience', i, 'description', e.target.value)} /></div>
            <button type="button" className="btn btn-danger" onClick={() => removeRow('experience', i)}>Remove</button>
          </div>
        ))}
      </section>

      <div><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save profile'}</button></div>
    </form>
  );
}
