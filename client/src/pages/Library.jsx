import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Book, Download, Eye, Library as LibraryIcon } from 'lucide-react';

const CATEGORIES = ['IT', 'Engineering', 'Marketing', 'Business', 'Languages', 'Other'];

const Library = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');
  const [selectedPdf, setSelectedPdf] = useState(null);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        let url = 'http://localhost:5000/api/books';
        if (activeCategory) {
          url += `?category=${encodeURIComponent(activeCategory)}`;
        }
        const { data } = await axios.get(url);
        setBooks(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching books:', error);
        setLoading(false);
      }
    };
    fetchBooks();
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {/* Header */}
      <div className="bg-emerald-700 py-10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-extrabold text-white flex justify-center items-center gap-3">
            <LibraryIcon size={40} />
            Digital Library
          </h1>
          <p className="mt-2 text-emerald-100 text-lg">Access hundreds of PDF resources for your studies.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* PDF Modal Reader */}
        {selectedPdf && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-5xl h-[90vh] rounded-xl flex flex-col overflow-hidden shadow-2xl">
              <div className="flex justify-between items-center p-4 bg-gray-50 border-b">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Book size={20} className="text-emerald-600" /> Reading View
                </h3>
                <button 
                  onClick={() => setSelectedPdf(null)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md font-medium text-gray-700 transition-colors"
                >
                  Close Reader
                </button>
              </div>
              <iframe 
                src={`http://localhost:5000${selectedPdf}#toolbar=0`} 
                className="w-full h-full border-none"
                title="PDF Reader"
              ></iframe>
            </div>
          </div>
        )}

        {/* Categories Bar */}
        <div className="flex flex-wrap justify-center gap-2 mb-10 bg-white p-4 rounded-xl shadow-sm">
          <button
            onClick={() => setActiveCategory('')}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
              activeCategory === '' ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All Books
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Book Grid */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading library...</div>
        ) : books.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl">
            <Book size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No books found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {books.map(book => (
              <div key={book._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-lg transition-shadow">
                {/* Book Cover Placeholder */}
                <div className="h-48 bg-emerald-50 border-b border-emerald-100 flex items-center justify-center relative">
                  <div className="absolute top-2 right-2 bg-emerald-600 text-white text-xs px-2 py-1 rounded">PDF</div>
                  <Book size={64} className="text-emerald-200 group-hover:scale-110 transition-transform duration-300" />
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">
                    {book.category || 'General'}
                  </span>
                  <h3 className="text-lg font-bold text-gray-900 leading-tight mb-2 line-clamp-2">
                    {book.title}
                  </h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">
                    {book.description || 'No description provided.'}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-2 mt-auto">
                    <button 
                      onClick={() => setSelectedPdf(book.fileUrl)}
                      className="flex items-center justify-center gap-1 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Eye size={16} /> Read
                    </button>
                    <a 
                      href={`http://localhost:5000${book.fileUrl}`}
                      download
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1 py-2 bg-gray-50 text-gray-700 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Download size={16} /> Save
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Library;
