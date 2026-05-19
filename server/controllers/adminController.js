const User = require('../models/User');
const Job = require('../models/Job');
const Course = require('../models/Course');
const Application = require('../models/Application');
const Book = require('../models/Book');
const Notification = require('../models/Notification');

// @desc    Get analytics summary
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const pendingJobs = await Job.countDocuments({ status: 'pending' });
    const totalCourses = await Course.countDocuments();
    const totalApplications = await Application.countDocuments();
    const totalBooks = await Book.countDocuments();

    // Aggregate jobs by category for Recharts
    const jobsByCategory = await Job.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    
    // Format for recharts
    const chartData = jobsByCategory.map(item => ({
      name: item._id,
      jobs: item.count
    }));

    res.json({
      totalUsers,
      totalJobs,
      pendingJobs,
      totalCourses,
      totalApplications,
      totalBooks,
      chartData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      await User.deleteOne({ _id: user._id });
      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve/Reject Job
// @route   PUT /api/admin/jobs/:id/approve
// @access  Private/Admin
const updateJobStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    const job = await Job.findById(req.params.id);
    
    if (job) {
      job.status = status;
      const updatedJob = await job.save();
      res.json(updatedJob);
    } else {
      res.status(404).json({ message: 'Job not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve/Reject Course
// @route   PUT /api/admin/courses/:id/approve
// @access  Private/Admin
const updateCourseStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const course = await Course.findById(req.params.id);
    
    if (course) {
      course.status = status;
      const updatedCourse = await course.save();
      res.json(updatedCourse);
    } else {
      res.status(404).json({ message: 'Course not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send Global Notification
// @route   POST /api/admin/notifications
// @access  Private/Admin
const sendNotification = async (req, res) => {
  try {
    const { message, type } = req.body;
    const users = await User.find({});
    
    const notifications = users.map(user => ({
      user: user._id,
      message,
      type: type || 'admin_message'
    }));

    await Notification.insertMany(notifications);
    res.status(201).json({ message: 'Notifications sent to all users' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload PDF Book
// @route   POST /api/admin/books
// @access  Private/Admin
const uploadBook = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF file' });
    }

    const book = await Book.create({
      title,
      description,
      category,
      fileUrl: `/uploads/${req.file.filename}`,
      uploadedBy: req.user._id
    });

    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAnalytics,
  getUsers,
  deleteUser,
  updateJobStatus,
  updateCourseStatus,
  sendNotification,
  uploadBook
};
