import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { BookOpen, Filter, Star, Clock, Award, CheckCircle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const CATEGORIES = [
  'IT', 'Software Engineering', 'English', 'Marketing', 'Cooking', 'Hotel Management'
];

const CourseBoard = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');
  const { user } = useContext(AuthContext);
  const [enrollingId, setEnrollingId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        let url = 'http://localhost:5000/api/courses';
        if (activeCategory) {
          url += `?category=${encodeURIComponent(activeCategory)}`;
        }
        const { data } = await axios.get(url);
        setCourses(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching courses:', error);
        setLoading(false);
      }
    };
    fetchCourses();
  }, [activeCategory]);

  const handleEnroll = async (courseId) => {
    if (!user) {
      setMessage('Please log in to enroll.');
      return;
    }
    
    try {
      setEnrollingId(courseId);
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post(`http://localhost:5000/api/courses/${courseId}/enroll`, {}, config);
      setMessage('Successfully enrolled! Check your dashboard.');
      setEnrollingId(null);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error enrolling in course');
      setEnrollingId(null);
    }
    
    setTimeout(() => setMessage(''), 4000);
  };

  const handleRate = async (courseId, rating) => {
    if (!user) {
      setMessage('Please log in to rate.');
      return;
    }
    
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post(`http://localhost:5000/api/courses/${courseId}/rate`, { rating }, config);
      
      // Update local state to reflect new average
      setCourses(courses.map(c => 
        c._id === courseId ? { ...c, averageRating: rating /* simplified optimistic UI */ } : c
      ));
      setMessage('Thank you for rating!');
    } catch (error) {
      setMessage('Error submitting rating');
    }
    
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <div className="bg-indigo-700 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold text-white sm:text-5xl tracking-tight flex items-center justify-center gap-3">
            <BookOpen size={48} />
            Course Catalog
          </h1>
          <p className="mt-3 max-w-md mx-auto text-indigo-100 sm:text-lg md:mt-5 md:text-xl">
            Expand your knowledge with our curated selection of professional courses.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        {/* Filters */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sticky top-6">
            <div className="flex items-center space-x-2 text-gray-900 font-semibold mb-4 border-b pb-2">
              <Filter size={18} />
              <span>Categories</span>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => setActiveCategory('')}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                  activeCategory === '' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                All Courses
              </button>
              {CATEGORIES.map(category => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    activeCategory === category ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Listings */}
        <div className="flex-1">
          {message && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center gap-2">
              <CheckCircle size={20} />
              {message}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-12 text-gray-500">Loading courses...</div>
          ) : courses.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <BookOpen size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900">No courses found</h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {courses.map(course => (
                <div key={course._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col h-full hover:shadow-md transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                      {course.category}
                    </span>
                    <div className="flex items-center text-yellow-400">
                      <Star size={16} fill="currentColor" />
                      <span className="ml-1 text-sm font-bold text-gray-700">
                        {course.averageRating ? course.averageRating.toFixed(1) : 'New'}
                      </span>
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mt-2">{course.title}</h3>
                  <p className="text-sm font-medium text-indigo-600 mb-4">By {course.provider}</p>
                  
                  <p className="text-gray-600 text-sm flex-grow line-clamp-3 mb-6">
                    {course.description}
                  </p>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                    <span className="flex items-center gap-1"><Clock size={16}/> {course.duration || 'Flexible'}</span>
                    <span className="flex items-center gap-1"><Award size={16}/> {course.level || 'All Levels'}</span>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button 
                          key={star} 
                          onClick={() => handleRate(course._id, star)}
                          className="text-gray-300 hover:text-yellow-400 transition-colors"
                          title={`Rate ${star} stars`}
                        >
                          <Star size={18} />
                        </button>
                      ))}
                    </div>
                    <button 
                      onClick={() => handleEnroll(course._id)}
                      disabled={enrollingId === course._id}
                      className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-70"
                    >
                      {enrollingId === course._id ? 'Enrolling...' : 'Enroll Now'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseBoard;
