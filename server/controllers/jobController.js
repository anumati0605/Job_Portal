const Job = require('../models/Job');
const Application = require('../models/Application');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const pick = require('../utils/pick');

const FIELDS = [
  'title', 'description', 'requirements', 'skills', 'location', 'jobType',
  'experienceLevel', 'salaryMin', 'salaryMax', 'currency', 'deadline', 'isActive',
];
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Public search with filters + pagination
exports.listJobs = asyncHandler(async (req, res) => {
  const { q, location, jobType, experienceLevel, minSalary, sort = 'newest' } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

  const and = [{ isActive: true }, { $or: [{ deadline: null }, { deadline: { $gte: new Date() } }] }];
  if (q) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    and.push({ $or: [{ title: rx }, { description: rx }, { skills: rx }, { companyName: rx }] });
  }
  if (location) and.push({ location: new RegExp(escapeRegex(location.trim()), 'i') });
  if (jobType) and.push({ jobType });
  if (experienceLevel) and.push({ experienceLevel });
  if (minSalary) and.push({ salaryMax: { $gte: Number(minSalary) } });

  const filter = { $and: and };
  const sortBy = sort === 'salary' ? { salaryMax: -1, createdAt: -1 } : { createdAt: -1 };

  const [jobs, total] = await Promise.all([
    Job.find(filter).sort(sortBy).skip((page - 1) * limit).limit(limit).lean(),
    Job.countDocuments(filter),
  ]);
  res.json({ jobs, total, page, pages: Math.ceil(total / limit) });
});

exports.getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('employer', 'name company').lean();
  if (!job) throw new ApiError(404, 'Job not found');
  res.json({ job });
});

exports.createJob = asyncHandler(async (req, res) => {
  const job = await Job.create({
    ...pick(req.body, FIELDS),
    employer: req.user._id,
    companyName: req.user.company?.name || req.user.name,
  });
  res.status(201).json({ job });
});

const loadOwnedJob = async (req) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found');
  if (req.user.role !== 'admin' && job.employer.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only manage your own job listings');
  }
  return job;
};

exports.updateJob = asyncHandler(async (req, res) => {
  const job = await loadOwnedJob(req);
  job.set(pick(req.body, FIELDS));
  await job.save();
  res.json({ job });
});

exports.deleteJob = asyncHandler(async (req, res) => {
  const job = await loadOwnedJob(req);
  await Application.deleteMany({ job: job._id });
  await job.deleteOne();
  res.json({ message: 'Job deleted' });
});

// Employer's own listings with applicant counts
exports.myJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 }).lean();
  const counts = await Application.aggregate([
    { $match: { job: { $in: jobs.map((j) => j._id) } } },
    { $group: { _id: '$job', count: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));
  res.json({ jobs: jobs.map((j) => ({ ...j, applicantCount: map[j._id.toString()] || 0 })) });
});
