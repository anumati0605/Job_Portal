const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.stats = asyncHandler(async (req, res) => {
  const [jobseekers, employers, pendingEmployers, jobs, applications] = await Promise.all([
    User.countDocuments({ role: 'jobseeker' }),
    User.countDocuments({ role: 'employer' }),
    User.countDocuments({ role: 'employer', isApproved: false }),
    Job.countDocuments(),
    Application.countDocuments(),
  ]);
  res.json({ jobseekers, employers, pendingEmployers, jobs, applications });
});

exports.listUsers = asyncHandler(async (req, res) => {
  const filter = { role: { $ne: 'admin' } };
  if (req.query.role) filter.role = req.query.role;
  if (req.query.pending === 'true') filter.isApproved = false;
  const users = await User.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json({ users });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(403, 'Admin accounts cannot be modified here');

  if (typeof req.body.isApproved === 'boolean') user.isApproved = req.body.isApproved;
  if (typeof req.body.isActive === 'boolean') user.isActive = req.body.isActive;
  await user.save();

  // Hide a deactivated or rejected employer's listings
  if (user.role === 'employer' && (!user.isActive || !user.isApproved)) {
    await Job.updateMany({ employer: user._id }, { isActive: false });
  }
  res.json({ user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(403, 'Admin accounts cannot be deleted here');

  const jobIds = (await Job.find({ employer: user._id }).select('_id')).map((j) => j._id);
  await Promise.all([
    Application.deleteMany({ $or: [{ applicant: user._id }, { job: { $in: jobIds } }] }),
    Job.deleteMany({ employer: user._id }),
    Resume.deleteMany({ user: user._id }),
  ]);
  await user.deleteOne();
  res.json({ message: 'User and related data deleted' });
});

exports.listJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json({ jobs });
});
