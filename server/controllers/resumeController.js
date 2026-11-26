const Resume = require('../models/Resume');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const pick = require('../utils/pick');
const resumeFromProfile = require('../utils/resumeFromProfile');
const buildResumePdf = require('../utils/pdf');

const FIELDS = ['title', 'template', 'personal', 'summary', 'sections'];

// Returns the saved resume, or a starter document if none exists yet
exports.getResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ user: req.user._id }).lean();
  res.json({ resume: resume || resumeFromProfile(req.user), saved: !!resume });
});

exports.fromProfile = (req, res) => res.json({ resume: resumeFromProfile(req.user) });

exports.saveResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOneAndUpdate(
    { user: req.user._id },
    { $set: pick(req.body, FIELDS), user: req.user._id },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.json({ resume });
});

exports.downloadResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ user: req.user._id }).lean();
  if (!resume) throw new ApiError(404, 'Save your resume before downloading');
  const name = (resume.personal?.fullName || 'resume').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${name}-resume.pdf"`);
  buildResumePdf(resume, res);
});
