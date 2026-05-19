import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  BarChart, Users, Briefcase, BookOpen, Upload, Bell, LogOut 
} from 'lucide-react';
import { 
  BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

const AdminDashboard = () => {
  const { user, logout, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('analytics');
  const [stats, setStats] = useState(null);
  const [notificationMsg, setNotificationMsg] = useState('');
  const [notificationType, setNotificationType] = useState('admin_message');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (!loading && user?.role !== 'admin') {
      navigate('/');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (activeTab === 'analytics' && user) {
      const fetchAnalytics = async () => {
        try {
          const config = { headers: { Authorization: `Bearer ${user.token}` } };
          const { data } = await axios.get('http://localhost:5000/api/admin/analytics', config);
          setStats(data);
        } catch (error) {
          console.error('Failed to fetch analytics', error);
        }
      };
      fetchAnalytics();
    }
  }, [activeTab, user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('http://localhost:5000/api/admin/notifications', {
        message: notificationMsg,
        type: notificationType
      }, config);
      setStatusMessage('Notification broadcasted successfully!');
      setNotificationMsg('');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (error) {
      setStatusMessage('Error broadcasting notification.');
    }
  };

  const navItems = [
    { id: 'analytics', label: 'Analytics', icon: <BarChart size={20} /> },
    { id: 'users', label: 'Manage Users', icon: <Users size={20} /> },
    { id: 'jobs', label: 'Approve Jobs', icon: <Briefcase size={20} /> },
    { id: 'courses', label: 'Approve Courses', icon: <BookOpen size={20} /> },
    { id: 'uploads', label: 'PDF Uploads', icon: <Upload size={20} /> },
    { id: 'notifications', label: 'Announcements', icon: <Bell size={20} /> },
  ];

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-50 font-sans">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-6">
          <p className="text-sm text-gray-400">Admin Control Panel</p>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4">
          <nav className="space-y-1 px-3">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
                  activeTab === item.id 
                    ? 'bg-blue-600 text-white font-medium' 
                    : 'text-gray-300 hover:bg-gray-800'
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
          <h2 className="text-3xl font-bold text-gray-900 mb-6 capitalize">{activeTab.replace('-', ' ')}</h2>
          
          <div className="bg-white shadow rounded-xl border border-gray-100 p-6 min-h-[500px]">
            {activeTab === 'analytics' && stats && (
              <div className="space-y-8">
                {/* Metric Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                    <p className="text-sm text-blue-600 font-medium">Total Users</p>
                    <p className="text-3xl font-bold text-blue-900 mt-1">{stats.totalUsers}</p>
                  </div>
                  <div className="bg-green-50 p-6 rounded-xl border border-green-100">
                    <p className="text-sm text-green-600 font-medium">Total Jobs</p>
                    <p className="text-3xl font-bold text-green-900 mt-1">{stats.totalJobs}</p>
                  </div>
                  <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                    <p className="text-sm text-indigo-600 font-medium">Total Courses</p>
                    <p className="text-3xl font-bold text-indigo-900 mt-1">{stats.totalCourses}</p>
                  </div>
                  <div className="bg-purple-50 p-6 rounded-xl border border-purple-100">
                    <p className="text-sm text-purple-600 font-medium">Total Books</p>
                    <p className="text-3xl font-bold text-purple-900 mt-1">{stats.totalBooks}</p>
                  </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 gap-8 mt-8">
                  <div className="border border-gray-200 rounded-xl p-6">
                    <h3 className="font-bold text-lg mb-6">Jobs Distribution by Category</h3>
                    {stats.chartData && stats.chartData.length > 0 ? (
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsBarChart data={stats.chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} />
                            <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Bar dataKey="jobs" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                          </RechartsBarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-10">No job data available.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="max-w-2xl mx-auto">
                <h3 className="text-xl font-bold mb-4">Broadcast Announcement</h3>
                {statusMessage && (
                  <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg">{statusMessage}</div>
                )}
                <form onSubmit={handleSendNotification} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notification Type</label>
                    <select 
                      value={notificationType}
                      onChange={(e) => setNotificationType(e.target.value)}
                      className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="admin_message">General Admin Message</option>
                      <option value="job_alert">New Job Alert</option>
                      <option value="course_update">Course Update</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message Content</label>
                    <textarea 
                      required
                      value={notificationMsg}
                      onChange={(e) => setNotificationMsg(e.target.value)}
                      rows={4}
                      className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Type the message to send to all users..."
                    />
                  </div>
                  <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700">
                    Send to All Users
                  </button>
                </form>
              </div>
            )}

            {['users', 'jobs', 'courses', 'uploads'].includes(activeTab) && (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-4 pt-20">
                <div className="p-4 bg-gray-50 rounded-full">
                  {navItems.find(i => i.id === activeTab)?.icon}
                </div>
                <p>Admin interface for {activeTab} is under construction.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
