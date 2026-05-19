const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  summary: { type: String, default: '' },
  education: [{
    institution: String,
    degree: String,
    year: String
  }],
  experience: [{
    company: String,
    role: String,
    duration: String
  }],
  skills: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
