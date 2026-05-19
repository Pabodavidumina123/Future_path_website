const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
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
} = require('../controllers/studentController');

router.route('/profile').get(protect, getProfile).put(protect, updateProfile);

router.put('/saved-jobs/:id', protect, toggleSaveJob);
router.put('/saved-courses/:id', protect, toggleSaveCourse);

router.route('/applications').get(protect, getApplications);
router.route('/enrollments').get(protect, getEnrollments);

router.route('/notifications').get(protect, getNotifications);
router.put('/notifications/:id/read', protect, markNotificationRead);

router.route('/resume').get(protect, getResume).put(protect, updateResume);

module.exports = router;
