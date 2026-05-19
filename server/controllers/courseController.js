const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// @desc    Fetch all approved courses
// @route   GET /api/courses
// @access  Public
const getCourses = async (req, res) => {
  try {
    const filter = { status: 'approved' };
    if (req.query.category) filter.category = req.query.category;
    
    const courses = await Course.find(filter).sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit a new course
// @route   POST /api/courses
// @access  Private
const createCourse = async (req, res) => {
  try {
    const { title, provider, description, duration, level, category } = req.body;
    const course = await Course.create({
      title, provider, description, duration, level, category,
      createdBy: req.user._id,
      status: 'pending'
    });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Enroll in a course
// @route   POST /api/courses/:id/enroll
// @access  Private
const enrollCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course || course.status !== 'approved') {
      return res.status(404).json({ message: 'Course not found or not available' });
    }

    const existingEnrollment = await Enrollment.findOne({ user: req.user._id, course: course._id });
    if (existingEnrollment) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    const enrollment = await Enrollment.create({
      user: req.user._id,
      course: course._id,
      status: 'enrolled'
    });

    res.status(201).json(enrollment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Rate a course
// @route   POST /api/courses/:id/rate
// @access  Private
const rateCourse = async (req, res) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Please provide a valid rating between 1 and 5' });
    }

    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    // Check if user already rated
    const existingRating = course.ratings.find(r => r.user.toString() === req.user._id.toString());
    
    if (existingRating) {
      existingRating.rating = Number(rating);
    } else {
      course.ratings.push({ user: req.user._id, rating: Number(rating) });
    }

    await course.save(); // pre-save hook calculates average
    res.json({ message: 'Rating submitted', averageRating: course.averageRating });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCourses, createCourse, enrollCourse, rateCourse };
