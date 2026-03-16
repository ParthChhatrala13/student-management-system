import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Edit2, Trash2, Plus, AlertCircle, Loader2, BookOpen } from 'lucide-react';

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const { role } = useAuth();

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await courseAPI.getAll();
      setCourses(data);
    } catch (err) {
      console.error('API fetch failed:', err);
      setError(err?.response?.data?.detail || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        setDeleteLoading(id);
        await courseAPI.delete(id);
        setCourses(courses.filter(c => c.course_id !== id));
      } catch (err) {
        console.error('Delete failed:', err);
        alert(err?.response?.data?.detail || 'Failed to delete course');
      } finally {
        setDeleteLoading(null);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight flex items-center">
            <BookOpen className="w-6 h-6 mr-2 text-indigo-400" />
            Courses
          </h1>
          <p className="text-sm text-zinc-400 mt-1">Manage and view all available courses.</p>
        </div>
        
        {role === 'admin' && (
          <div className="mt-4 sm:mt-0">
            <Link 
              to="/courses/new" 
              className="inline-flex items-center justify-center px-4 py-2 bg-indigo-600 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              <Plus className="w-5 h-5 mr-1.5 -ml-1" />
              New Course
            </Link>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-md bg-red-950/40 p-4 border border-red-900/60">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-400" aria-hidden="true" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-200">{error}</h3>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
          {loading ? (
             <div className="col-span-full flex flex-col items-center justify-center p-12">
               <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
               <p className="mt-4 text-zinc-400 font-medium">Loading courses...</p>
             </div>
          ) : courses.length === 0 ? (
             <div className="col-span-full p-12 text-center bg-zinc-900/60 rounded-xl border border-zinc-800 shadow-sm">
                <BookOpen className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-zinc-100">No courses available.</h3>
                {role === 'admin' && <p className="text-zinc-400 mt-2">Click on New Course to create one.</p>}
             </div>
          ) : (
            courses.map(course => (
               <div key={course.course_id} className="bg-zinc-900/60 rounded-xl shadow-sm border border-zinc-800 overflow-hidden flex flex-col hover:border-indigo-500/40 hover:shadow-md transition-all group">
                  <div className="p-6 flex-1">
                     <div className="flex justify-between items-start">
                        <h3 className="text-lg font-bold text-zinc-100 leading-tight group-hover:text-indigo-300 transition-colors">{course.title}</h3>
                        <span className="bg-blue-500/10 text-blue-300 border border-blue-500/20 text-xs font-semibold px-2.5 py-0.5 rounded ml-2 whitespace-nowrap">
                           {course.credit_hours} Credits
                        </span>
                     </div>
                     <p className="mt-3 text-sm text-zinc-300 line-clamp-3 leading-relaxed">
                        {course.description}
                     </p>
                     
                     <div className="mt-4 pt-4 border-t border-zinc-800 flex items-center text-sm text-zinc-400">
                        <span className="font-medium mr-1.5">Max Students:</span> {course.max_students}
                     </div>
                  </div>
                  
                  {role === 'admin' && (
                     <div className="bg-zinc-900/80 px-6 py-3 flex justify-end space-x-3 border-t border-zinc-800">
                        <Link 
                          to={`/courses/edit/${course.course_id}`} 
                          className="text-indigo-300 hover:text-indigo-200 transition-colors font-medium text-sm flex items-center"
                        >
                          <Edit2 className="w-4 h-4 mr-1" />
                          Edit
                        </Link>
                        <button 
                          onClick={() => handleDelete(course.course_id)}
                          disabled={deleteLoading === course.course_id}
                          className="text-red-300 hover:text-red-200 transition-colors font-medium text-sm flex items-center disabled:opacity-50"
                        >
                          {deleteLoading === course.course_id ? (
                            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4 mr-1" />
                          )}
                          Delete
                        </button>
                     </div>
                  )}
               </div>
            ))
          )}
      </div>

    </div>
  );
};

export default CourseList;
