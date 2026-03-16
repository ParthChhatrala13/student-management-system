import { useState, useEffect } from 'react';
import { gradeAPI, enrollmentAPI, studentAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FileCheck, AlertCircle, Loader2 } from 'lucide-react';

const GradeList = () => {
    const { role, user } = useAuth();
    const [grades, setGrades] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [adminEnrollments, setAdminEnrollments] = useState([]);
    const [formData, setFormData] = useState({ enrollment_id: '', marks_obtained: '', total_marks: 100, remarks: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            if (role === 'student' && user?.id) {
                const me = await studentAPI.me();
                const studentGrades = await gradeAPI.getGradesForStudent(me.student_id);
                setGrades(studentGrades);
                const gpaData = await gradeAPI.getGpaSummary(me.student_id);
                setSummary(gpaData);
            } else if (role === 'admin') {
                const allGrades = await gradeAPI.getAll();
                setGrades(allGrades);
                
                // Fetch enrollments for the dropdown
                const enrollData = await enrollmentAPI.getAll();
                setAdminEnrollments(enrollData);
            }
        } catch (err) {
            console.error(err);
            setError(err?.response?.data?.detail || "Failed to load grades.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [role, user]);

    const handleAssignGrade = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        try {
             const payload = {
                enrollment_id: formData.enrollment_id,
                marks_obtained: Number(formData.marks_obtained),
                total_marks: Number(formData.total_marks),
                remarks: formData.remarks
             };
             await gradeAPI.create(payload);
             setFormData({ enrollment_id: '', marks_obtained: '', total_marks: 100, remarks: '' });
             await fetchData();
        } catch (err) {
             setError(err?.response?.data?.detail || "Failed to assign grade");
        } finally {
             setIsSubmitting(false);
        }
    }

    return (
        <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
                <div>
                <h1 className="text-2xl font-bold text-zinc-100 tracking-tight flex items-center">
                    <FileCheck className="w-6 h-6 mr-2 text-indigo-400" />
                    {role === 'admin' ? 'Grade Management' : 'My Academic Record'}
                </h1>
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

            {role === 'student' && summary && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-zinc-900/60 p-6 rounded-xl border border-indigo-500/20 shadow-sm flex items-center justify-between">
                         <div>
                            <p className="text-sm text-zinc-400 font-medium">Cumulative GPA</p>
                            <h2 className="text-3xl font-bold text-indigo-300 mt-1">{summary.gpa || 'N/A'}</h2>
                         </div>
                         <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-full flex items-center justify-center text-indigo-300">
                             <FileCheck />
                         </div>
                    </div>
                    <div className="bg-zinc-900/60 p-6 rounded-xl border border-zinc-800 shadow-sm flex items-center justify-between">
                         <div>
                            <p className="text-sm text-zinc-400 font-medium">Graded Courses</p>
                            <h2 className="text-3xl font-bold text-zinc-100 mt-1">{summary.total_courses || 0}</h2>
                         </div>
                    </div>
                </div>
            )}

            {role === 'admin' && (
                <div className="bg-zinc-900/60 p-6 rounded-xl border border-zinc-800 shadow-sm">
                   <h3 className="text-lg font-medium text-zinc-100 mb-4">Assign New Grade</h3>
                   <form onSubmit={handleAssignGrade} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                      <div className="md:col-span-2">
                         <label className="block text-sm text-zinc-300 mb-1">Enrollment Record</label>
                         <select required value={formData.enrollment_id} onChange={e => setFormData({...formData, enrollment_id: e.target.value})}
                                 className="w-full rounded-md border-zinc-700 px-3 py-2 border outline-none bg-zinc-900 text-zinc-100">
                             <option value="" disabled>Select enrollment...</option>
                             {adminEnrollments.map(enr => (
                                 <option key={enr.id} value={enr.id}>{enr.id} ({enr.student_id})</option>
                             ))}
                         </select>
                      </div>
                      <div>
                         <label className="block text-sm text-zinc-300 mb-1">Marks</label>
                         <input type="number" required value={formData.marks_obtained} onChange={e => setFormData({...formData, marks_obtained: e.target.value})}
                                className="w-full rounded-md border-zinc-700 px-3 py-2 border outline-none bg-zinc-900 text-zinc-100 placeholder:text-zinc-500" placeholder="e.g. 85" />
                      </div>
                      <div>
                         <label className="block text-sm text-zinc-300 mb-1">Total</label>
                         <input type="number" required value={formData.total_marks} onChange={e => setFormData({...formData, total_marks: e.target.value})}
                                className="w-full rounded-md border-zinc-700 px-3 py-2 border outline-none bg-zinc-900 text-zinc-100" />
                      </div>
                      <div>
                         <button type="submit" disabled={isSubmitting} className="w-full bg-indigo-600 text-white py-2 rounded-md font-medium hover:bg-indigo-700 transition h-[42px]">
                            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Assign'}
                         </button>
                      </div>
                   </form>
                </div>
            )}

            <div className="bg-zinc-900/60 rounded-xl shadow-sm border border-zinc-800 overflow-hidden">
                {loading ? (
                    <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-indigo-500 animate-spin" /></div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-zinc-800">
                        <thead className="bg-zinc-900/80">
                            <tr>
                                {role === 'admin' && <th className="px-6 py-3 text-left text-xs text-zinc-400 uppercase">Enrollment ID</th>}
                                <th className="px-6 py-3 text-left text-xs text-zinc-400 uppercase">Grade Letter</th>
                                <th className="px-6 py-3 text-left text-xs text-zinc-400 uppercase">Score</th>
                                <th className="px-6 py-3 text-left text-xs text-zinc-400 uppercase">Remarks</th>
                                <th className="px-6 py-3 text-left text-xs text-zinc-400 uppercase">Recorded On</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800">
                            {grades.length === 0 && (
                              <tr>
                                <td colSpan={role === 'admin' ? 5 : 4} className="p-8 text-center text-zinc-400">
                                  No grades recorded.
                                </td>
                              </tr>
                            )}
                            {grades.map(g => (
                                <tr key={g.grades_id} className="hover:bg-zinc-800/40">
                                    {role === 'admin' && <td className="px-6 py-4 font-mono text-xs text-zinc-400">{g.enrollment_id}</td>}
                                    <td className="px-6 py-4 font-bold text-zinc-100">{g.grade_letter}</td>
                                    <td className="px-6 py-4 text-zinc-300">{g.marks_obtained} / {g.total_marks}</td>
                                    <td className="px-6 py-4 text-sm text-zinc-400">{g.remarks || '-'}</td>
                                    <td className="px-6 py-4 text-sm text-zinc-500">{g.graded_at ? new Date(g.graded_at).toLocaleDateString() : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default GradeList;
