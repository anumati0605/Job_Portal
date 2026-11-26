const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    companyName: { type: String, trim: true },
    title: { type: String, required: [true, 'Job title is required'], trim: true, maxlength: 120 },
    description: { type: String, required: [true, 'Description is required'], maxlength: 8000 },
    requirements: [{ type: String, trim: true }],
    skills: [{ type: String, trim: true }],
    location: { type: String, required: [true, 'Location is required'], trim: true },
    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'remote'],
      required: [true, 'Job type is required'],
    },
    experienceLevel: { type: String, enum: ['entry', 'mid', 'senior', 'lead'], default: 'entry' },
    salaryMin: { type: Number, min: 0 },
    salaryMax: { type: Number, min: 0 },
    currency: { type: String, default: 'USD' },
    deadline: Date,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
