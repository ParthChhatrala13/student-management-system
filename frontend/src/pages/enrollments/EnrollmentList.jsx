import { useState, useEffect } from 'react';
import { enrollmentAPI, courseAPI, studentAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Trash2, AlertCircle, Loader2, Link as LinkIcon } from 'lucide-react';

const EnrollmentList = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // For new enrollment (admin only usually, or student enrolling self)
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [newEnrollment, setNewEnrollment] = useState({ student_id: '', course_id: '' });

  const { role, user } = useAuth();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch available courses for the dropdown
      const coursesData = await courseAPI.getAll();
      setCourses(coursesData);
      
      let enrollmentsData = [];
      if (role === 'admin') {
         enrollmentsData = await enrollmentAPI.getAll();
      } else if (role === 'student' && user?.id) {
         const me = await studentAPI.me();
         enrollmentsData = await enrollmentAPI.getStudentCourses(me.student_id);
         setNewEnrollment(prev => ({ ...prev, student_id: me.student_id }));
      }
      setEnrollments(enrollmentsData || []);
    } catch (err) {
      console.error('Fetch failed', err);
      setError(err?.response?.data?.detail || 'Failed to load enrollments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [role, user]);

  const handleEnroll = async (e) => {
    e.preventDefault();
    setIsEnrolling(true);
    setError('');
    
    try {
       await enrollmentAPI.create(newEnrollment);
       // Reset and refresh
       if (role === 'admin') {
          setNewEnrollment({ student_id: '', course_id: '' });
       } else {
          setNewEnrollment(prev => ({ ...prev, course_id: '' }));
       }
       await fetchData();
    } catch (err) {
       console.error("Enrollment failed:", err);
       setError(err?.response?.data?.detail || "Enrollment failed. Maybe already enrolled?");
    } finally {
       setIsEnrolling(false);
    }
  };

  const handleDrop = async (id) => {
      if (window.confirm("Are you sure you want to drop this course?")) {
          try {
             await enrollmentAPI.delete(id);
             setEnrollments(enrollments.filter(e => e.id !== id));
          } catch(err) {
             alert(err?.response?.data?.detail || "Failed to drop course");
          }
      }
  }

  // Helper to find course title
  const getCourseTitle = (courseId) => {
      const course = courses.find(c => c.course_id === courseId);
      return course ? course.title : courseId;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight flex items-center">
            <LinkIcon className="w-6 h-6 mr-2 text-indigo-400" />
            {role === 'admin' ? 'All Enrollments' : 'My Courses'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {role === 'admin' ? 'Manage student enrollments across all courses.' : 'View classes you are currently enrolled in.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-950/40 p-4 border border-red-900/60">
           <div className="flex">
             <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
             <p className="text-sm font-medium text-red-200">{error}</p>
           </div>
        </div>
      )}

      {/* Enroll Form */}
      <div className="bg-zinc-900/60 p-6 rounded-xl border border-zinc-800 shadow-sm animate-in fade-in">
         <h3 className="text-lg font-medium text-zinc-100 mb-4">Enroll in a Course</h3>
         <form onSubmit={handleEnroll} className="flex flex-col sm:flex-row gap-4">
            {role === 'admin' && (
                <div className="flex-1">
                    <input 
                       type="text" 
                       required 
                       placeholder="Student ID (UUID)"
                       value={newEnrollment.student_id}
                       onChange={e => setNewEnrollment({...newEnrollment, student_id: e.target.value})}
                       className="w-full rounded-md border-zinc-700 px-4 py-2 border outline-none focus:ring-2 focus:ring-indigo-500 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                    />
                </div>
            )}
            <div className="flex-1">
               <select 
                  required
                  value={newEnrollment.course_id}
                  onChange={e => setNewEnrollment({...newEnrollment, course_id: e.target.value})}
                  className="w-full rounded-md border-zinc-700 px-4 py-2 border outline-none focus:ring-2 focus:ring-indigo-500 bg-zinc-900 text-zinc-100"
               >
                  <option value="" disabled>Select a course</option>
                  {courses.map(c => (
                      <option key={c.course_id} value={c.course_id}>{c.title}</option>
                  ))}
               </select>
            </div>
            <button 
               type="submit" 
               disabled={isEnrolling}
               className="bg-indigo-600 text-white px-6 py-2 rounded-md font-medium hover:bg-indigo-700 transition"
            >
               {isEnrolling ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Enroll'}
            </button>
         </form>
      </div>

      <div className="bg-zinc-900/60 rounded-xl shadow-sm border border-zinc-800 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            <p className="mt-4 text-zinc-400 font-medium">Loading records...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-zinc-800">
              <thead className="bg-zinc-900/80">
                <tr>
                  {role === 'admin' && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Student ID</th>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Course</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Enrollment Date</th>
                  {role === 'admin' && (
                    <th className="relative px-6 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {enrollments.length === 0 ? (
                    <tr>
                       <td colSpan={role === 'admin' ? 4 : 2} className="px-6 py-10 text-center text-zinc-400">
                           No enrollments found.
                       </td>
                    </tr>
                ) : (
                    enrollments.map(enr => (
                        <tr key={enr.id} className="hover:bg-zinc-800/40">
                            {role === 'admin' && (
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-zinc-100 font-mono text-xs">
                                    {enr.student_id}
                                </td>
                            )}
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-zinc-100">
                                {getCourseTitle(enr.course_id)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-zinc-400">
                                {enr.enrolled_at ? new Date(enr.enrolled_at).toLocaleDateString() : '-'}
                            </td>
                            {role === 'admin' && (
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                  <button 
                                      onClick={() => handleDrop(enr.id)}
                                      className="text-red-300 hover:text-red-200 p-2 bg-red-500/10 border border-red-500/20 rounded-md transition-colors"
                                      title="Delete Enrollment"
                                  >
                                      <Trash2 className="w-4 h-4" />
                                  </button>
                              </td>
                            )}
                        </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default EnrollmentList;
