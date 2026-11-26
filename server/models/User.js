const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const educationSchema = new mongoose.Schema({
  school: { type: String, trim: true, required: true },
  degree: { type: String, trim: true },
  field: { type: String, trim: true },
  startYear: String,
  endYear: String,
});

const experienceSchema = new mongoose.Schema({
  company: { type: String, trim: true, required: true },
  title: { type: String, trim: true, required: true },
  location: { type: String, trim: true },
  startDate: String,
  endDate: String,
  current: { type: Boolean, default: false },
  description: { type: String, maxlength: 2000 },
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ['jobseeker', 'employer', 'admin'], default: 'jobseeker' },
    isApproved: { type: Boolean, default: true }, // employers may need admin approval
    isActive: { type: Boolean, default: true },

    // Job seeker profile
    profile: {
      phone: { type: String, trim: true },
      location: { type: String, trim: true },
      headline: { type: String, trim: true, maxlength: 120 },
      summary: { type: String, maxlength: 1500 },
      skills: [{ type: String, trim: true }],
      education: [educationSchema],
      experience: [experienceSchema],
    },

    // Employer company profile
    company: {
      name: { type: String, trim: true },
      website: { type: String, trim: true },
      description: { type: String, maxlength: 2000 },
      location: { type: String, trim: true },
      size: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
