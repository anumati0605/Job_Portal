const PDFDocument = require('pdfkit');

const TEMPLATES = {
  modern: { accent: '#0f766e', font: 'Helvetica', bold: 'Helvetica-Bold', italic: 'Helvetica-Oblique' },
  classic: { accent: '#1f2937', font: 'Times-Roman', bold: 'Times-Bold', italic: 'Times-Italic' },
};

/**
 * Streams a resume as an A4 PDF into `stream` (an Express response).
 * Works from any resume-shaped object (saved resume or application snapshot).
 */
module.exports = function buildResumePdf(resume, stream) {
  const t = TEMPLATES[resume.template] || TEMPLATES.modern;
  const p = resume.personal || {};
  const M = 48;
  const doc = new PDFDocument({ size: 'A4', margin: M, info: { Title: `${p.fullName || 'Resume'} - Resume` } });
  doc.pipe(stream);

  doc.font(t.bold).fontSize(24).fillColor(t.accent).text(p.fullName || 'Your Name');
  if (p.headline) doc.font(t.italic).fontSize(12).fillColor('#374151').text(p.headline);
  const contact = [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean).join('   |   ');
  if (contact) doc.moveDown(0.3).font(t.font).fontSize(10).fillColor('#374151').text(contact);

  const heading = (title) => {
    doc.moveDown(0.9);
    doc.font(t.bold).fontSize(12).fillColor(t.accent).text(String(title || '').toUpperCase());
    const y = doc.y + 2;
    doc.moveTo(M, y).lineTo(doc.page.width - M, y).lineWidth(0.8).strokeColor(t.accent).stroke();
    doc.moveDown(0.4);
  };

  if (resume.summary) {
    heading('Summary');
    doc.font(t.font).fontSize(10.5).fillColor('#111827').text(resume.summary, { align: 'left' });
  }

  for (const section of resume.sections || []) {
    const items = (section.items || []).filter((i) => i.title || i.subtitle || i.description);
    if (!items.length) continue;
    heading(section.title || section.type);

    if (section.type === 'skills') {
      doc.font(t.font).fontSize(10.5).fillColor('#111827')
        .text(items.map((i) => i.title).filter(Boolean).join('  •  '));
      continue;
    }

    items.forEach((item, idx) => {
      if (idx > 0) doc.moveDown(0.6);
      const dates = [item.startDate, item.endDate].filter(Boolean).join(' - ');
      doc.font(t.bold).fontSize(11).fillColor('#111827').text(item.title || '', { continued: !!dates, width: doc.page.width - 2 * M });
      if (dates) doc.font(t.font).fontSize(10).fillColor('#4b5563').text(dates, { align: 'right' });
      const sub = [item.subtitle, item.location].filter(Boolean).join(', ');
      if (sub) doc.font(t.italic).fontSize(10.5).fillColor('#374151').text(sub);
      if (item.description) {
        doc.moveDown(0.2).font(t.font).fontSize(10.5).fillColor('#111827');
        item.description.split('\n').map((l) => l.trim()).filter(Boolean).forEach((line) => {
          const bullet = /^[-*•]\s*/.test(line);
          doc.text(bullet ? `•  ${line.replace(/^[-*•]\s*/, '')}` : line, { indent: bullet ? 6 : 0 });
        });
      }
    });
  }

  doc.end();
};
