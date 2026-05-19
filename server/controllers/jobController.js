const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Fetch all approved jobs (with optional category filter)
// @route   GET /api/jobs
// @access  Public or Private (depending on requirements, let's say Public to view)
const getJobs = async (req, res) => {
  try {
    const filter = { status: 'approved' };
    
    if (req.query.category) {
      filter.category = req.query.category;
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit a new job
// @route   POST /api/jobs
// @access  Private
const createJob = async (req, res) => {
  try {
    const { title, company, description, location, salary, category } = req.body;
    
    const job = await Job.create({
      title,
      company,
      description,
      location,
      salary,
      category,
      createdBy: req.user._id, // Set to current logged in user
      status: 'pending' // requires admin approval
    });

    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Apply for a job
// @route   POST /api/jobs/:id/apply
// @access  Private
const applyForJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job || job.status !== 'approved') {
      return res.status(404).json({ message: 'Job not found or not available' });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      user: req.user._id,
      job: job._id
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    const application = await Application.create({
      user: req.user._id,
      job: job._id,
      status: 'pending'
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getJobs, createJob, applyForJob };
