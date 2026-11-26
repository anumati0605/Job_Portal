const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, maxlength: 200 },
    subtitle: { type: String, trim: true, maxlength: 200 },
    location: { type: String, trim: true, maxlength: 120 },
    startDate: { type: String, maxlength: 30 },
    endDate: { type: String, maxlength: 30 },
    description: { type: String, maxlength: 3000 },
  },
  { _id: false }
);

const sectionSchema = new mongoose.Schema(
  {
    id: String,
    type: {
      type: String,
      enum: ['experience', 'education', 'skills', 'projects', 'certifications', 'custom'],
      default: 'custom',
    },
    title: { type: String, trim: true, maxlength: 80 },
    items: [itemSchema],
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    title: { type: String, default: 'My Resume', maxlength: 80 },
    template: { type: String, enum: ['modern', 'classic'], default: 'modern' },
    personal: {
      fullName: { type: String, trim: true, maxlength: 80 },
      headline: { type: String, trim: true, maxlength: 120 },
      email: { type: String, trim: true },
      phone: { type: String, trim: true },
      location: { type: String, trim: true },
      website: { type: String, trim: true },
      linkedin: { type: String, trim: true },
    },
    summary: { type: String, maxlength: 1500 },
    sections: [sectionSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resume', resumeSchema);
