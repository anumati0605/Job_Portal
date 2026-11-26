// On-screen preview that mirrors the layout of the generated PDF
export default function ResumePreview({ resume }) {
  const p = resume.personal || {};
  const contact = [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).join('  |  ');

  return (
    <div className={`paper paper-${resume.template}`}>
      <h1>{p.fullName || 'Your name'}</h1>
      {p.headline && <p className="paper-headline">{p.headline}</p>}
      {contact && <p className="paper-contact">{contact}</p>}

      {resume.summary && (
        <section>
          <h2>Summary</h2>
          <p>{resume.summary}</p>
        </section>
      )}

      {(resume.sections || []).map((s) => {
        const items = (s.items || []).filter((i) => i.title || i.subtitle || i.description);
        if (!items.length) return null;
        return (
          <section key={s.id}>
            <h2>{s.title}</h2>
            {s.type === 'skills' ? (
              <p>{items.map((i) => i.title).filter(Boolean).join('  •  ')}</p>
            ) : (
              items.map((i, idx) => (
                <div className="paper-item" key={idx}>
                  <div className="paper-row">
                    <strong>{i.title}</strong>
                    <span>{[i.startDate, i.endDate].filter(Boolean).join(' - ')}</span>
                  </div>
                  {(i.subtitle || i.location) && <em>{[i.subtitle, i.location].filter(Boolean).join(', ')}</em>}
                  {i.description && (
                    <ul>
                      {i.description.split('\n').filter((l) => l.trim()).map((l, n) => (
                        <li key={n}>{l.replace(/^[-*•]\s*/, '')}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))
            )}
          </section>
        );
      })}
    </div>
  );
}
