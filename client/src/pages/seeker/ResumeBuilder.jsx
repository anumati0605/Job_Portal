import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api/axios';
import { useNotify } from '../../context/NotifyContext';
import ResumePreview from '../../components/ResumePreview';
import Spinner from '../../components/Spinner';
import { downloadBlob } from '../../utils/format';

const SECTION_TYPES = {
  experience: { title: 'Work Experience', a: 'Job title', b: 'Company' },
  education: { title: 'Education', a: 'Degree', b: 'School' },
  skills: { title: 'Skills', a: 'Skill' },
  projects: { title: 'Projects', a: 'Project name', b: 'Role or link' },
  certifications: { title: 'Certifications', a: 'Certification', b: 'Issuer' },
  custom: { title: 'Custom Section', a: 'Heading', b: 'Subheading' },
};
const blankItem = { title: '', subtitle: '', location: '', startDate: '', endDate: '', description: '' };
const uid = () => Math.random().toString(36).slice(2, 10);

export default function ResumeBuilder() {
  const notify = useNotify();
  const [resume, setResume] = useState(null);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [newType, setNewType] = useState('projects');

  useEffect(() => {
    api.get('/resume').then((r) => setResume({ ...r.data.resume, sections: (r.data.resume.sections || []).map((s) => ({ ...s, id: s.id || uid() })) }))
      .catch((e) => notify.error(errMsg(e)));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!resume) return <Spinner />;

  const setPersonal = (k) => (e) => setResume({ ...resume, personal: { ...resume.personal, [k]: e.target.value } });
  const mapSection = (id, fn) => setResume({ ...resume, sections: resume.sections.map((s) => (s.id === id ? fn(s) : s)) });

  const addSection = () =>
    setResume({
      ...resume,
      sections: [...resume.sections, { id: uid(), type: newType, title: SECTION_TYPES[newType].title, items: [{ ...blankItem }] }],
    });
  const removeSection = (id) => setResume({ ...resume, sections: resume.sections.filter((s) => s.id !== id) });
  const moveSection = (id, dir) => {
    const i = resume.sections.findIndex((s) => s.id === id);
    const j = i + dir;
    if (j < 0 || j >= resume.sections.length) return;
    const next = [...resume.sections];
    [next[i], next[j]] = [next[j], next[i]];
    setResume({ ...resume, sections: next });
  };
  const addItem = (id) => mapSection(id, (s) => ({ ...s, items: [...s.items, { ...blankItem }] }));
  const removeItem = (id, idx) => mapSection(id, (s) => ({ ...s, items: s.items.filter((_, n) => n !== idx) }));
  const setItem = (id, idx, k, v) =>
    mapSection(id, (s) => ({ ...s, items: s.items.map((it, n) => (n === idx ? { ...it, [k]: v } : it)) }));

  const importProfile = async () => {
    if (!window.confirm('Replace this resume with details from your profile?')) return;
    try {
      const { data } = await api.get('/resume/from-profile');
      setResume({ ...resume, ...data.resume, sections: data.resume.sections.map((s) => ({ ...s, id: uid() })) });
      notify.info('Imported from your profile. Save to keep the changes.');
    } catch (err) {
      notify.error(errMsg(err));
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/resume', resume);
      notify.success('Resume saved');
      return true;
    } catch (err) {
      notify.error(errMsg(err));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const download = async () => {
    if (!(await save())) return;
    setDownloading(true);
    try {
      const res = await api.get('/resume/download', { responseType: 'blob' });
      downloadBlob(res.data, `${(resume.personal.fullName || 'resume').replace(/\s+/g, '-').toLowerCase()}-resume.pdf`);
    } catch (err) {
      notify.error('Could not generate the PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <div className="row-between wrap">
        <h1>Resume builder</h1>
        <div className="actions">
          <button className="btn btn-outline" onClick={importProfile}>Import from profile</button>
          <button className="btn btn-outline" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          <button className="btn btn-primary" onClick={download} disabled={downloading || saving}>{downloading ? 'Preparing...' : 'Save and download PDF'}</button>
        </div>
      </div>

      <div className="builder">
        <div className="stack">
          <section className="card form">
            <h2>Basics</h2>
            <div className="form-group">
              <label htmlFor="tpl">Template</label>
              <select id="tpl" value={resume.template} onChange={(e) => setResume({ ...resume, template: e.target.value })}>
                <option value="modern">Modern (sans-serif, teal)</option>
                <option value="classic">Classic (serif, charcoal)</option>
              </select>
            </div>
            <div className="grid-2">
              {[['fullName', 'Full name'], ['headline', 'Headline'], ['email', 'Email'], ['phone', 'Phone'], ['location', 'Location'], ['website', 'Website'], ['linkedin', 'LinkedIn']].map(([k, label]) => (
                <div className="form-group" key={k}>
                  <label>{label}</label>
                  <input value={resume.personal?.[k] || ''} onChange={setPersonal(k)} />
                </div>
              ))}
            </div>
            <div className="form-group">
              <label htmlFor="sum">Summary</label>
              <textarea id="sum" rows="4" maxLength="1500" value={resume.summary || ''} onChange={(e) => setResume({ ...resume, summary: e.target.value })} />
            </div>
          </section>

          {resume.sections.map((s, si) => {
            const labels = SECTION_TYPES[s.type] || SECTION_TYPES.custom;
            return (
              <section className="card form" key={s.id}>
                <div className="row-between wrap">
                  <input className="section-title" value={s.title} aria-label="Section title" onChange={(e) => mapSection(s.id, (x) => ({ ...x, title: e.target.value }))} />
                  <div className="actions">
                    <button type="button" className="btn btn-outline" disabled={si === 0} onClick={() => moveSection(s.id, -1)} aria-label="Move section up">Up</button>
                    <button type="button" className="btn btn-outline" disabled={si === resume.sections.length - 1} onClick={() => moveSection(s.id, 1)} aria-label="Move section down">Down</button>
                    <button type="button" className="btn btn-danger" onClick={() => removeSection(s.id)}>Delete section</button>
                  </div>
                </div>

                {s.items.map((it, idx) => (
                  <div className="subcard" key={idx}>
                    <div className="grid-2">
                      <div className="form-group"><label>{labels.a}</label><input value={it.title || ''} onChange={(e) => setItem(s.id, idx, 'title', e.target.value)} /></div>
                      {s.type !== 'skills' && (
                        <>
                          <div className="form-group"><label>{labels.b}</label><input value={it.subtitle || ''} onChange={(e) => setItem(s.id, idx, 'subtitle', e.target.value)} /></div>
                          <div className="form-group"><label>Location</label><input value={it.location || ''} onChange={(e) => setItem(s.id, idx, 'location', e.target.value)} /></div>
                          <div className="grid-2">
                            <div className="form-group"><label>From</label><input value={it.startDate || ''} onChange={(e) => setItem(s.id, idx, 'startDate', e.target.value)} /></div>
                            <div className="form-group"><label>To</label><input value={it.endDate || ''} onChange={(e) => setItem(s.id, idx, 'endDate', e.target.value)} /></div>
                          </div>
                        </>
                      )}
                    </div>
                    {s.type !== 'skills' && (
                      <div className="form-group">
                        <label>Details (one point per line)</label>
                        <textarea rows="3" value={it.description || ''} onChange={(e) => setItem(s.id, idx, 'description', e.target.value)} />
                      </div>
                    )}
                    {s.items.length > 1 && <button type="button" className="btn btn-danger" onClick={() => removeItem(s.id, idx)}>Remove entry</button>}
                  </div>
                ))}
                <button type="button" className="btn btn-outline" onClick={() => addItem(s.id)}>{s.type === 'skills' ? 'Add skill' : 'Add entry'}</button>
              </section>
            );
          })}

          <section className="card form">
            <h2>Add a section</h2>
            <div className="actions">
              <select value={newType} onChange={(e) => setNewType(e.target.value)} aria-label="Section type">
                {Object.entries(SECTION_TYPES).map(([k, v]) => <option key={k} value={k}>{v.title}</option>)}
              </select>
              <button type="button" className="btn btn-primary" onClick={addSection}>Add section</button>
            </div>
          </section>
        </div>

        <div className="preview-col">
          <h2>Live preview</h2>
          <ResumePreview resume={resume} />
        </div>
      </div>
    </>
  );
}
