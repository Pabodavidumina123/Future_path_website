const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const {
  getAnalytics,
  getUsers,
  deleteUser,
  updateJobStatus,
  updateCourseStatus,
  sendNotification,
  uploadBook
} = require('../controllers/adminController');

// Multer Config for PDF Uploads
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDFs are allowed'));
    }
  }
});

// All routes require auth & admin
router.use(protect, admin);

router.get('/analytics', getAnalytics);
router.route('/users').get(getUsers);
router.route('/users/:id').delete(deleteUser);
router.put('/jobs/:id/approve', updateJobStatus);
router.put('/courses/:id/approve', updateCourseStatus);
router.post('/notifications', sendNotification);
router.post('/books', upload.single('pdf'), uploadBook);

module.exports = router;
