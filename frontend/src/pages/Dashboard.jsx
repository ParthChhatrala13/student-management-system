import { useEffect, useMemo, useState } from 'react';
import { Users, BookOpen, TrendingUp, Award, CalendarDays, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { courseAPI, enrollmentAPI, gradeAPI, studentAPI } from '../services/api';

const formatId = (value) => {
  if (!value) return '-';
  const str = String(value);
  return str.length > 12 ? `${str.slice(0, 8)}…${str.slice(-4)}` : str;
};

const timeAgo = (isoDateString) => {
  if (!isoDateString) return '-';
  const date = new Date(isoDateString);
  if (Number.isNaN(date.getTime())) return '-';

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  const absSeconds = Math.abs(seconds);

  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  const ranges = [
    { unit: 'year', seconds: 60 * 60 * 24 * 365 },
    { unit: 'month', seconds: 60 * 60 * 24 * 30 },
    { unit: 'day', seconds: 60 * 60 * 24 },
    { unit: 'hour', seconds: 60 * 60 },
    { unit: 'minute', seconds: 60 },
  ];

  for (const range of ranges) {
    if (absSeconds >= range.seconds) {
      const delta = Math.round(seconds / range.seconds);
      return rtf.format(-delta, range.unit);
    }
  }

  return rtf.format(0, 'second');
};

const Dashboard = () => {
  const { user, role } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [me, setMe] = useState(null);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [grades, setGrades] = useState([]);
  const [summary, setSummary] = useState(null);
  const [adminCounts, setAdminCounts] = useState({ students: 0, courses: 0, enrollments: 0, grades: 0 });

  const coursesById = useMemo(() => {
    const map = new Map();
    for (const c of courses || []) map.set(c.course_id, c);
    return map;
  }, [courses]);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError('');

      try {
        const coursesData = await courseAPI.getAll();
        setCourses(coursesData || []);

        if (role === 'admin') {
          const [studentsData, enrollmentsData, gradesData] = await Promise.all([
            studentAPI.getAll(),
            enrollmentAPI.getAll(),
            gradeAPI.getAll(),
          ]);

          setAdminCounts({
            students: Array.isArray(studentsData) ? studentsData.length : 0,
            courses: Array.isArray(coursesData) ? coursesData.length : 0,
            enrollments: Array.isArray(enrollmentsData) ? enrollmentsData.length : 0,
            grades: Array.isArray(gradesData) ? gradesData.length : 0,
          });

          setEnrollments(enrollmentsData || []);
          setGrades(gradesData || []);
          setMe(null);
          setSummary(null);
        } else {
          const meData = await studentAPI.me();
          setMe(meData);

          const [myEnrollments, myGrades, mySummary] = await Promise.all([
            enrollmentAPI.getStudentCourses(meData.student_id),
            gradeAPI.getGradesForStudent(meData.student_id),
            gradeAPI.getGpaSummary(meData.student_id),
          ]);

          setEnrollments(myEnrollments || []);
          setGrades(myGrades || []);
          setSummary(mySummary || null);
          setAdminCounts({ students: 0, courses: 0, enrollments: 0, grades: 0 });
        }
      } catch (err) {
        console.error('Dashboard fetch failed:', err);
        setError(err?.response?.data?.detail || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [role]);

  const studentStats = useMemo(() => {
    const enrolledCount = Array.isArray(enrollments) ? enrollments.length : 0;
    const gradedCount = Array.isArray(grades) ? grades.length : 0;
    const gpaValue = summary?.gpa ?? null;

    let totalCredits = 0;
    for (const enr of enrollments || []) {
      const course = coursesById.get(enr.course_id);
      if (course?.credit_hours) totalCredits += Number(course.credit_hours);
    }

    return {
      enrolledCount,
      gradedCount,
      gpaValue,
      totalCredits,
    };
  }, [coursesById, enrollments, grades, summary]);

  const recentEnrollments = useMemo(() => {
    const list = Array.isArray(enrollments) ? [...enrollments] : [];
    list.sort((a, b) => new Date(b.enrolled_at || 0) - new Date(a.enrolled_at || 0));
    return list.slice(0, 6);
  }, [enrollments]);

  const recentGrades = useMemo(() => {
    const list = Array.isArray(grades) ? [...grades] : [];
    list.sort((a, b) => new Date(b.graded_at || 0) - new Date(a.graded_at || 0));
    return list.slice(0, 6);
  }, [grades]);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gradient tracking-tight drop-shadow-sm pb-1">Dashboard</h1>
          <p className="text-sm text-zinc-400 mt-1">
             Welcome back, {user?.email || 'User'}. Here's what's happening today.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-950/40 p-4 border border-red-900/60">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-400" />
            <p className="text-sm font-medium text-red-200">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 bg-zinc-900/40 rounded-xl border border-zinc-800 shadow-sm">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
          <p className="mt-4 text-zinc-400 font-medium">Loading dashboard...</p>
        </div>
      ) : (
        <>
          {/* Stats */}
          {role === 'admin' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'Total Students', value: adminCounts.students, icon: Users, color: 'bg-blue-500' },
                { title: 'Total Courses', value: adminCounts.courses, icon: BookOpen, color: 'bg-emerald-500' },
                { title: 'Total Enrollments', value: adminCounts.enrollments, icon: TrendingUp, color: 'bg-amber-500' },
                { title: 'Grades Recorded', value: adminCounts.grades, icon: Award, color: 'bg-purple-500' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.title} className="glass-panel rounded-2xl border-white/5 shadow-lg hover:shadow-violet-500/10 hover:border-violet-500/30 hover:-translate-y-1 transition-all duration-500 p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-zinc-400 mb-1">{stat.title}</p>
                        <h3 className="text-3xl font-bold text-zinc-100">{stat.value}</h3>
                      </div>
                      <div className={`p-3 rounded-lg ${stat.color} bg-opacity-10`}>
                        <Icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'Enrolled Courses', value: studentStats.enrolledCount, icon: BookOpen, color: 'bg-emerald-500' },
                { title: 'Graded Courses', value: studentStats.gradedCount, icon: Award, color: 'bg-purple-500' },
                { title: 'Credits (enrolled)', value: studentStats.totalCredits, icon: TrendingUp, color: 'bg-amber-500' },
                { title: 'Cumulative GPA', value: studentStats.gpaValue ?? 'N/A', icon: Users, color: 'bg-blue-500' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.title} className="glass-panel rounded-2xl border-white/5 shadow-lg hover:shadow-violet-500/10 hover:border-violet-500/30 hover:-translate-y-1 transition-all duration-500 p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-zinc-400 mb-1">{stat.title}</p>
                        <h3 className="text-3xl font-bold text-zinc-100">{stat.value}</h3>
                      </div>
                      <div className={`p-3 rounded-lg ${stat.color} bg-opacity-10`}>
                        <Icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left */}
            <div className="lg:col-span-2 space-y-6">
              <div className="glass-panel rounded-2xl border-white/5 shadow-lg hover:shadow-violet-500/10 hover:border-violet-500/30 hover:-translate-y-1 transition-all duration-500 overflow-hidden">
                <div className="px-6 py-5 border-b border-zinc-800 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-violet-400" />
                    Recent Enrollments
                  </h2>
                  <span className="text-xs text-zinc-400">Latest {recentEnrollments.length}</span>
                </div>
                <div className="divide-y divide-zinc-800">
                  {recentEnrollments.length === 0 ? (
                    <div className="p-6 text-sm text-zinc-400">No enrollments found.</div>
                  ) : (
                    recentEnrollments.map((enr) => {
                      const course = coursesById.get(enr.course_id);
                      return (
                        <div key={enr.id} className="p-6 flex items-start gap-4 hover:bg-violet-500/5 hover:border-l-2 hover:border-violet-500 transition-all">
                          <div className="w-10 h-10 rounded-lg bg-violet-500/20 text-violet-300 flex items-center justify-center font-bold text-sm flex-shrink-0 border border-indigo-500/20">
                            {course?.title?.[0]?.toUpperCase() || 'C'}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-zinc-100">{course?.title || formatId(enr.course_id)}</p>
                            <p className="text-sm text-zinc-400 mt-1">
                              {role === 'admin' ? `Student: ${formatId(enr.student_id)}` : `Enrollment ID: ${formatId(enr.id)}`}
                            </p>
                          </div>
                          <span className="text-xs text-zinc-500 whitespace-nowrap">{timeAgo(enr.enrolled_at)}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="glass-panel rounded-2xl border-white/5 shadow-lg hover:shadow-violet-500/10 hover:border-violet-500/30 hover:-translate-y-1 transition-all duration-500 overflow-hidden">
                <div className="px-6 py-5 border-b border-zinc-800 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
                    <Award className="w-5 h-5 text-violet-400" />
                    Recent Grades
                  </h2>
                  <span className="text-xs text-zinc-400">Latest {recentGrades.length}</span>
                </div>
                <div className="divide-y divide-zinc-800">
                  {recentGrades.length === 0 ? (
                    <div className="p-6 text-sm text-zinc-400">No grades recorded.</div>
                  ) : (
                    recentGrades.map((g) => (
                      <div key={g.grades_id} className="p-6 flex items-start gap-4 hover:bg-violet-500/5 hover:border-l-2 hover:border-violet-500 transition-all">
                        <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-300 flex items-center justify-center font-bold text-sm flex-shrink-0 border border-emerald-500/20">
                          {g.grade_letter || '-'}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-zinc-100">Score: {g.marks_obtained} / {g.total_marks}</p>
                          <p className="text-sm text-zinc-400 mt-1">
                            {role === 'admin' ? `Enrollment: ${formatId(g.enrollment_id)}` : (g.remarks || '—')}
                          </p>
                        </div>
                        <span className="text-xs text-zinc-500 whitespace-nowrap">{timeAgo(g.graded_at)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right */}
            <div className="space-y-6">
              <div className="glass-panel rounded-2xl border-white/5 shadow-lg hover:shadow-violet-500/10 hover:border-violet-500/30 hover:-translate-y-1 transition-all duration-500 p-6">
                <h3 className="text-lg font-semibold text-zinc-100 mb-4">Profile</h3>
                {role === 'admin' ? (
                  <div className="text-sm text-zinc-300 space-y-2">
                    <p><span className="text-zinc-500">Role:</span> Admin</p>
                    <p><span className="text-zinc-500">Email:</span> {user?.email || '-'}</p>
                  </div>
                ) : (
                  <div className="text-sm text-zinc-300 space-y-2">
                    <p className="font-medium text-zinc-100">{me ? `${me.firstname} ${me.lastname}` : '-'}</p>
                    <p><span className="text-zinc-500">Student ID:</span> {formatId(me?.student_id)}</p>
                    <p><span className="text-zinc-500">Phone:</span> {me?.phone || '-'}</p>
                    <p><span className="text-zinc-500">DOB:</span> {me?.date_of_birth || '-'}</p>
                  </div>
                )}
              </div>

              <div className="glass-panel rounded-2xl border-white/5 shadow-lg hover:shadow-violet-500/10 hover:border-violet-500/30 hover:-translate-y-1 transition-all duration-500 p-6">
                <h3 className="text-lg font-semibold text-zinc-100 mb-4">Quick Tips</h3>
                <ul className="text-sm text-zinc-300 space-y-2 list-disc pl-5">
                  {role === 'admin' ? (
                    <>
                      <li>Use Courses to create/update offerings.</li>
                      <li>Use Enrollments to manage registrations.</li>
                      <li>Use Grades to assign marks and compute GPA.</li>
                    </>
                  ) : (
                    <>
                      <li>Enroll in courses from the Enrollments page.</li>
                      <li>Check Grades for your latest results.</li>
                      <li>Keep your phone number updated.</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
