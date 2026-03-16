import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentAPI } from '../services/api';
import { Edit2, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/useSearch';

const StudentsList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { role } = useAuth();
  const { query } = useSearch();

  const filteredStudents = useMemo(() => {
    const list = Array.isArray(students) ? students : [];
    const q = query.trim().toLowerCase();
    if (!q) return list;

    return list.filter((s) => {
      const fullName = `${s?.firstname || ''} ${s?.lastname || ''}`.trim().toLowerCase();
      const first = String(s?.firstname || '').toLowerCase();
      const last = String(s?.lastname || '').toLowerCase();
      const phone = String(s?.phone || '').toLowerCase();
      return (
        fullName.includes(q) ||
        first.includes(q) ||
        last.includes(q) ||
        phone.includes(q)
      );
    });
  }, [students, query]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await studentAPI.getAll();
      setStudents(data);
    } catch (err) {
      console.error('API fetch failed:', err);
      setError(err?.response?.data?.detail || 'Failed to load students. Make sure you are an Admin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Students</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Manage all registered students in the system.
            {query.trim() ? ` Showing ${filteredStudents.length} of ${students.length}.` : ''}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-amber-950/40 p-4 border border-amber-900/60">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-amber-400" aria-hidden="true" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-amber-200">Notice</h3>
              <div className="mt-2 text-sm text-amber-200/80">
                <p>{error}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-zinc-900/60 rounded-xl shadow-sm border border-zinc-800 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            <p className="mt-4 text-zinc-400 font-medium">Loading students...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-zinc-800">
              <thead className="bg-zinc-900/80">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">
                    Name
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">
                    Phone
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">
                    Date of Birth
                  </th>
                  {role === 'admin' && (
                    <th scope="col" className="relative px-6 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {filteredStudents.map((student) => (
                  <tr key={student.student_id} className="hover:bg-zinc-800/40 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold uppercase transition-transform duration-200 hover:scale-105">
                            {(student.firstname || '?')[0]}
                            {(student.lastname || '?')[0]}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-zinc-100">{student.firstname} {student.lastname}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-zinc-400">{student.phone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                        {student.date_of_birth}
                      </span>
                    </td>
                    {role === 'admin' && (
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-3">
                          <Link
                            to={`/students/edit/${student.student_id}`}
                            className="text-indigo-300 hover:text-indigo-200 bg-indigo-500/10 p-2 rounded-md transition-colors tooltip border border-indigo-500/20"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={role === 'admin' ? 4 : 3} className="px-6 py-10 text-center text-zinc-400">
                      {query.trim() ? `No students match “${query.trim()}”.` : 'No students found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentsList;
