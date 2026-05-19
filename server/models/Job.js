const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String },
  salary: { type: String },
  category: { 
    type: String, 
    enum: [
      'Mechanical', 'Automobile', 'Cooking', 'IT Support', 
      'Hotel Management', 'Graphic Design', 'Marketing', 
      'Sales', 'Construction', 'Beauty & Salon', 'Agriculture'
    ],
    required: true
  },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
