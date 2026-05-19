import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Briefcase, Search, Filter } from 'lucide-react';

const CATEGORIES = [
  'Mechanical', 'Automobile', 'Cooking', 'IT Support', 
  'Hotel Management', 'Graphic Design', 'Marketing', 
  'Sales', 'Construction', 'Beauty & Salon', 'Agriculture'
];

const JobBoard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        let url = 'http://localhost:5000/api/jobs';
        if (activeCategory) {
          url += `?category=${encodeURIComponent(activeCategory)}`;
        }
        const { data } = await axios.get(url);
        setJobs(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching jobs:', error);
        setLoading(false);
      }
    };
    fetchJobs();
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <div className="bg-blue-700 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-extrabold text-white sm:text-5xl md:text-6xl tracking-tight">
              FuturePath Job Board
            </h1>
            <p className="mt-3 max-w-md mx-auto text-base text-blue-100 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
              Discover opportunities that align with your career goals and interests.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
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
                  activeCategory === '' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                All Categories
              </button>
              {CATEGORIES.map(category => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    activeCategory === category ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Job Listings */}
        <div className="flex-1">
          {loading ? (
            <div className="flex justify-center py-12 text-gray-500">Loading jobs...</div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <Briefcase size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900">No jobs found</h3>
              <p className="mt-1 text-gray-500">Try selecting a different category.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map(job => (
                <div key={job._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                      <p className="text-blue-600 font-medium mt-1">{job.company}</p>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {job.category}
                    </span>
                  </div>
                  
                  <div className="mt-4 flex items-center space-x-4 text-sm text-gray-500">
                    {job.location && (
                      <span className="flex items-center"><Briefcase size={14} className="mr-1" /> {job.location}</span>
                    )}
                    {job.salary && (
                      <span className="font-medium text-green-600">{job.salary}</span>
                    )}
                  </div>
                  
                  <p className="mt-4 text-gray-600 text-sm line-clamp-2">
                    {job.description}
                  </p>
                  
                  <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
                    <button className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                      Apply Now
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

export default JobBoard;
