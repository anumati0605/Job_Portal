const Application = require('../models/Application');
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const resumeFromProfile = require('../utils/resumeFromProfile');
const buildResumePdf = require('../utils/pdf');

exports.apply = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job || !job.isActive) throw new ApiError(404, 'This job is no longer available');
  if (job.deadline && job.deadline < new Date()) throw new ApiError(400, 'The application deadline has passed');
  if (await Application.exists({ job: job._id, applicant: req.user._id })) {
    throw new ApiError(409, 'You have already applied to this job');
  }

  let resumeSnapshot;
  if (req.body.includeResume !== false) {
    const saved = await Resume.findOne({ user: req.user._id }).lean();
    resumeSnapshot = saved ? { ...saved, _id: undefined, user: undefined, __v: undefined } : resumeFromProfile(req.user);
  }

  const application = await Application.create({
    job: job._id,
    applicant: req.user._id,
    coverLetter: req.body.coverLetter,
    resumeSnapshot,
  });
  res.status(201).json({ application });
});

exports.myApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ applicant: req.user._id })
    .select('-resumeSnapshot')
    .populate('job', 'title companyName location jobType isActive')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ applications });
});

exports.withdraw = asyncHandler(async (req, res) => {
  const app = await Application.findOne({ _id: req.params.id, applicant: req.user._id });
  if (!app) throw new ApiError(404, 'Application not found');
  await app.deleteOne();
  res.json({ message: 'Application withdrawn' });
});

// Employer: applicants for one of their jobs
exports.jobApplicants = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId).lean();
  if (!job) throw new ApiError(404, 'Job not found');
  if (job.employer.toString() !== req.user._id.toString()) throw new ApiError(403, 'Not your job listing');
  const applications = await Application.find({ job: job._id })
    .populate('applicant', 'name email profile.phone profile.location profile.headline')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ job, applications });
});

const loadApplicationForEmployer = async (req) => {
  const app = await Application.findById(req.params.id).populate('job', 'employer');
  if (!app) throw new ApiError(404, 'Application not found');
  if (app.job.employer.toString() !== req.user._id.toString()) throw new ApiError(403, 'Not your job listing');
  return app;
};

exports.updateStatus = asyncHandler(async (req, res) => {
  const app = await loadApplicationForEmployer(req);
  app.status = req.body.status;
  await app.save();
  res.json({ application: { _id: app._id, status: app.status } });
});

exports.downloadApplicantResume = asyncHandler(async (req, res) => {
  const app = await loadApplicationForEmployer(req);
  if (!app.resumeSnapshot) throw new ApiError(404, 'The applicant did not attach a resume');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="applicant-resume.pdf"');
  buildResumePdf(app.resumeSnapshot, res);
});
