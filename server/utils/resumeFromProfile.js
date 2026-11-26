// Builds a resume document from a user's profile data
module.exports = function resumeFromProfile(user) {
  const p = user.profile || {};
  const sections = [
    {
      id: 'experience', type: 'experience', title: 'Work Experience',
      items: (p.experience || []).map((e) => ({
        title: e.title, subtitle: e.company, location: e.location,
        startDate: e.startDate, endDate: e.current ? 'Present' : e.endDate, description: e.description,
      })),
    },
    {
      id: 'education', type: 'education', title: 'Education',
      items: (p.education || []).map((e) => ({
        title: [e.degree, e.field].filter(Boolean).join(', '), subtitle: e.school,
        startDate: e.startYear, endDate: e.endYear, description: '',
      })),
    },
    { id: 'skills', type: 'skills', title: 'Skills', items: (p.skills || []).map((s) => ({ title: s })) },
  ].filter((s) => s.items.length);

  return {
    title: 'My Resume',
    template: 'modern',
    personal: { fullName: user.name, email: user.email, phone: p.phone || '', location: p.location || '', headline: p.headline || '' },
    summary: p.summary || '',
    sections,
  };
};
