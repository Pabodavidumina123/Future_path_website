const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getCourses, createCourse, enrollCourse, rateCourse } = require('../controllers/courseController');

router.route('/')
  .get(getCourses)
  .post(protect, createCourse);

router.post('/:id/enroll', protect, enrollCourse);
router.post('/:id/rate', protect, rateCourse);

module.exports = router;
