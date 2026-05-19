import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  User, Briefcase, BookOpen, FileBadge, LogOut, CheckCircle, ArrowRight
} from 'lucide-react';

const Dashboard = () => {
  const { user, logout, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  
  const [profileData, setProfileData] = useState(null);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [recommendedCourses, setRecommendedCourses] = useState([]);

  useEffect(() => {
    if (!loading && (!user || user.role !== 'student')) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user && user.role === 'student') {
      const fetchData = async () => {
        try {
          const config = { headers: { Authorization: `Bearer ${user.token}` } };
          
          // Fetch populated profile
          const { data: profile } = await axios.get('http://localhost:5000/api/student/profile', config);
          setProfileData(profile);
          
          // Fetch recommendations (Simple logic: fetch all and filter by first interest, or just random)
          const [jobsRes, coursesRes] = await Promise.all([
            axios.get('http://localhost:5000/api/jobs'),
            axios.get('http://localhost:5000/api/courses')
          ]);
          
          const interests = profile.profileData?.careerInterests || [];
          
          if (interests.length > 0) {
            setRecommendedJobs(jobsRes.data.filter(j => interests.includes(j.category)).slice(0, 3));
            setRecommendedCourses(coursesRes.data.filter(c => interests.includes(c.category)).slice(0, 3));
          } else {
            setRecommendedJobs(jobsRes.data.slice(0, 3));
            setRecommendedCourses(coursesRes.data.slice(0, 3));
          }
          
        } catch (error) {
          console.error('Failed to fetch dashboard data', error);
        }
      };
      fetchData();
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Calculate Profile Completion
  const getCompletionPercentage = () => {
    if (!profileData) return 0;
    let score = 25; // Base score for having an account
    if (profileData.profileData?.bio) score += 25;
    if (profileData.profileData?.educationLevel) score += 25;
    if (profileData.profileData?.careerInterests?.length > 0) score += 25;
    return score;
  };

  const completion = getCompletionPercentage();

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <User size={20} /> },
    { id: 'saved_jobs', label: 'Saved Jobs', icon: <Briefcase size={20} /> },
    { id: 'saved_courses', label: 'Saved Courses', icon: <BookOpen size={20} /> },
    { id: 'applications', label: 'My Applications', icon: <FileBadge size={20} /> },
  ];

  if (!profileData) return <div className="p-8 text-center">Loading dashboard...</div>;

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-50 font-sans">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg">
              {profileData.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">{profileData.name}</p>
              <p className="text-xs text-gray-500">Student Account</p>
            </div>
          </div>
          
          {/* Profile Completion Bar */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-gray-700">Profile Completion</span>
              <span className="font-bold text-blue-600">{completion}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${completion === 100 ? 'bg-green-500' : 'bg-blue-600'}`} 
                style={{ width: `${completion}%` }}
              ></div>
            </div>
            {completion < 100 && (
              <p className="text-[10px] text-gray-500 mt-1">Complete your profile to get better recommendations.</p>
            )}
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4">
          <nav className="space-y-1 px-3">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
                  activeTab === item.id 
                    ? 'bg-blue-50 text-blue-700 font-medium' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 capitalize">{activeTab.replace('_', ' ')}</h2>
          
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Recommendations Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Recommended Jobs */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                      <Briefcase size={20} className="text-blue-600"/> Recommended Jobs
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {recommendedJobs.length > 0 ? recommendedJobs.map(job => (
                      <div key={job._id} className="p-3 border border-gray-100 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <p className="font-semibold text-gray-800">{job.title}</p>
                        <p className="text-xs text-gray-500">{job.company} • {job.category}</p>
                      </div>
                    )) : <p className="text-sm text-gray-500">No recommendations available.</p>}
                  </div>
                </div>

                {/* Recommended Courses */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                      <BookOpen size={20} className="text-indigo-600"/> Recommended Courses
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {recommendedCourses.length > 0 ? recommendedCourses.map(course => (
                      <div key={course._id} className="p-3 border border-gray-100 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <p className="font-semibold text-gray-800">{course.title}</p>
                        <p className="text-xs text-gray-500">{course.provider} • {course.category}</p>
                      </div>
                    )) : <p className="text-sm text-gray-500">No recommendations available.</p>}
                  </div>
                </div>
                
              </div>
            </div>
          )}

          {activeTab === 'saved_jobs' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 min-h-[400px]">
              {profileData.savedJobs?.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {profileData.savedJobs.map(job => (
                    <div key={job._id} className="p-4 border border-gray-200 rounded-xl">
                      <h4 className="font-bold">{job.title}</h4>
                      <p className="text-sm text-gray-600">{job.company}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Briefcase size={48} className="mx-auto text-gray-300 mb-3" />
                  <p>You haven't saved any jobs yet.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'saved_courses' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 min-h-[400px]">
              {profileData.savedCourses?.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {profileData.savedCourses.map(course => (
                    <div key={course._id} className="p-4 border border-gray-200 rounded-xl">
                      <h4 className="font-bold">{course.title}</h4>
                      <p className="text-sm text-gray-600">{course.provider}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <BookOpen size={48} className="mx-auto text-gray-300 mb-3" />
                  <p>You haven't saved any courses yet.</p>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'applications' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center text-gray-500 min-h-[400px]">
              <FileBadge size={48} className="mx-auto text-gray-300 mb-3" />
              <p>Your job applications will appear here.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
