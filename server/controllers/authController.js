const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role, companyName } = req.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'An account with this email already exists');

  const needsApproval = role === 'employer' && process.env.REQUIRE_EMPLOYER_APPROVAL === 'true';
  const user = await User.create({
    name,
    email,
    password,
    role,
    isApproved: !needsApproval,
    ...(role === 'employer' ? { company: { name: companyName } } : {}),
  });

  if (needsApproval) {
    return res.status(201).json({ pendingApproval: true, message: 'Registered. An admin will review your employer account soon.' });
  }
  res.status(201).json({ token: signToken(user), user });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Incorrect email or password');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');
  if (user.role === 'employer' && !user.isApproved) throw new ApiError(403, 'Your employer account is awaiting admin approval');
  res.json({ token: signToken(user), user });
});

exports.me = (req, res) => res.json({ user: req.user });
