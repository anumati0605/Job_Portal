import { useState } from 'react';
import TagInput from './TagInput';
import { JOB_TYPES, LEVELS, cap } from '../utils/format';

// Shared form for creating and editing a job listing
export default function JobForm({ initial, onSubmit, submitting, submitLabel }) {
  const [f, setF] = useState({
    title: '', description: '', requirementsText: '', skills: [], location: '', jobType: 'full-time',
    experienceLevel: 'entry', salaryMin: '', salaryMax: '', currency: 'USD', deadline: '', isActive: true,
    ...initial,
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = (e) => {
    e.preventDefault();
    onSubmit({
      title: f.title,
      description: f.description,
      location: f.location,
      jobType: f.jobType,
      experienceLevel: f.experienceLevel,
      currency: f.currency,
      isActive: f.isActive,
      skills: f.skills,
      requirements: f.requirementsText.split('\n').map((l) => l.trim()).filter(Boolean),
      salaryMin: f.salaryMin === '' ? undefined : Number(f.salaryMin),
      salaryMax: f.salaryMax === '' ? undefined : Number(f.salaryMax),
      deadline: f.deadline || null,
    });
  };

  return (
    <form className="card form" onSubmit={submit}>
      <div className="form-group">
        <label htmlFor="title">Job title</label>
        <input id="title" value={f.title} onChange={set('title')} required />
      </div>
      <div className="grid-2">
        <div className="form-group">
          <label htmlFor="location">Location</label>
          <input id="location" value={f.location} onChange={set('location')} required />
        </div>
        <div className="form-group">
          <label htmlFor="jobType">Job type</label>
          <select id="jobType" value={f.jobType} onChange={set('jobType')}>
            {JOB_TYPES.map((t) => <option key={t} value={t}>{cap(t)}</option>)}
          </select>
        </div>
      </div>
      <div className="grid-2">
        <div className="form-group">
          <label htmlFor="level">Experience level</label>
          <select id="level" value={f.experienceLevel} onChange={set('experienceLevel')}>
            {LEVELS.map((t) => <option key={t} value={t}>{cap(t)}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="deadline">Apply by</label>
          <input id="deadline" type="date" value={f.deadline} onChange={set('deadline')} />
        </div>
      </div>
      <div className="grid-3">
        <div className="form-group">
          <label htmlFor="min">Salary from</label>
          <input id="min" type="number" min="0" value={f.salaryMin} onChange={set('salaryMin')} />
        </div>
        <div className="form-group">
          <label htmlFor="max">Salary to</label>
          <input id="max" type="number" min="0" value={f.salaryMax} onChange={set('salaryMax')} />
        </div>
        <div className="form-group">
          <label htmlFor="cur">Currency</label>
          <select id="cur" value={f.currency} onChange={set('currency')}>
            {['USD', 'INR', 'EUR', 'GBP'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group">
        <label htmlFor="desc">Description</label>
        <textarea id="desc" rows="6" value={f.description} onChange={set('description')} required />
      </div>
      <div className="form-group">
        <label htmlFor="req">Requirements (one per line)</label>
        <textarea id="req" rows="4" value={f.requirementsText} onChange={set('requirementsText')} />
      </div>
      <div className="form-group">
        <label>Skills</label>
        <TagInput value={f.skills} onChange={(skills) => setF({ ...f, skills })} placeholder="e.g. React, then Enter" />
      </div>
      <label className="check">
        <input type="checkbox" checked={f.isActive} onChange={set('isActive')} /> Listing is open for applications
      </label>
      <button className="btn btn-primary" disabled={submitting}>{submitting ? 'Saving...' : submitLabel}</button>
    </form>
  );
}
