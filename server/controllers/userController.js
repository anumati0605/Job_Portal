const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Updates name and profile (job seekers) or company details (employers)
exports.updateProfile = asyncHandler(async (req, res) => {
  const update = {};
  if (req.body.name) update.name = req.body.name;
  if (req.user.role === 'jobseeker' && req.body.profile) update.profile = req.body.profile;
  if (req.user.role === 'employer' && req.body.company) update.company = req.body.company;

  const user = await User.findByIdAndUpdate(req.user._id, { $set: update }, { new: true, runValidators: true });
  res.json({ user });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  user.password = req.body.newPassword;
  await user.save();
  res.json({ message: 'Password updated' });
});
