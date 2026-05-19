const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getJobs, createJob, applyForJob } = require('../controllers/jobController');

router.route('/')
  .get(getJobs)
  .post(protect, createJob);

router.post('/:id/apply', protect, applyForJob);

module.exports = router;
