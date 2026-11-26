export const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote'];
export const LEVELS = ['entry', 'mid', 'senior', 'lead'];
export const STATUSES = ['applied', 'reviewed', 'shortlisted', 'rejected', 'hired'];

export const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '';

export const formatSalary = (job) => {
  const { salaryMin: lo, salaryMax: hi, currency = 'USD' } = job;
  if (!lo && !hi) return 'Salary not listed';
  const f = (n) => Number(n).toLocaleString();
  if (lo && hi) return `${currency} ${f(lo)} - ${f(hi)}`;
  return `${currency} ${f(lo || hi)}${lo ? '+' : ' max'}`;
};

export const homeFor = (role) => (role === 'employer' ? '/employer' : role === 'admin' ? '/admin' : '/jobs');

// Saves a Blob (e.g. a PDF response) as a file download
export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
