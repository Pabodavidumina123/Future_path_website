const User = require('../models/User');
const Application = require('../models/Application');
const Enrollment = require('../models/Enrollment');
const Notification = require('../models/Notification');
const Resume = require('../models/Resume');
const Job = require('../models/Job');
const Course = require('../models/Course');

// @desc    Get user profile (populate saved items)
// @route   GET /api/student/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('savedJobs')
      .populate('savedCourses');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/student/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      if (req.body.profileData) {
        user.profileData = { ...user.profileData, ...req.body.profileData };
      }

      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        profileData: updatedUser.profileData,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle Save Job
// @route   PUT /api/student/saved-jobs/:id
// @access  Private
const toggleSaveJob = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const jobId = req.params.id;
    
    const isSaved = user.savedJobs.includes(jobId);
    if (isSaved) {
      user.savedJobs = user.savedJobs.filter(id => id.toString() !== jobId);
    } else {
      user.savedJobs.push(jobId);
    }
    
    await user.save();
    res.json({ savedJobs: user.savedJobs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle Save Course
// @route   PUT /api/student/saved-courses/:id
// @access  Private
const toggleSaveCourse = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const courseId = req.params.id;
    
    const isSaved = user.savedCourses.includes(courseId);
    if (isSaved) {
      user.savedCourses = user.savedCourses.filter(id => id.toString() !== courseId);
    } else {
      user.savedCourses.push(courseId);
    }
    
    await user.save();
    res.json({ savedCourses: user.savedCourses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student applications
// @route   GET /api/student/applications
// @access  Private
const getApplications = async (req, res) => {
  try {
    const applications = await Application.find({ user: req.user._id }).populate('job');
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student enrollments
// @route   GET /api/student/enrollments
// @access  Private
const getEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user._id }).populate('course');
    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student notifications
// @route   GET /api/student/notifications
// @access  Private
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/student/notifications/:id/read
// @access  Private
const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isRead: true },
      { new: true }
    );
    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student resume
// @route   GET /api/student/resume
// @access  Private
const getResume = async (req, res) => {
  try {
    let resume = await Resume.findOne({ user: req.user._id });
    if (!resume) {
      resume = await Resume.create({ user: req.user._id });
    }
    res.json(resume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update student resume
// @route   PUT /api/student/resume
// @access  Private
const updateResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { user: req.user._id },
      { ...req.body },
      { new: true, upsert: true }
    );
    res.json(resume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  toggleSaveJob,
  toggleSaveCourse,
  getApplications,
  getEnrollments,
  getNotifications,
  markNotificationRead,
  getResume,
  updateResume
};
