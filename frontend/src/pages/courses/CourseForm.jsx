import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { courseAPI } from '../../services/api';
import { ArrowLeft, Save, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const CourseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    credit_hours: 3,
    max_students: 30
  });

  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (isEditMode) {
      const fetchCourse = async () => {
        try {
          const data = await courseAPI.getById(id);
          setFormData({
            title: data.title || '',
            description: data.description || '',
            credit_hours: data.credit_hours || 3,
            max_students: data.max_students || 30
          });
        } catch (err) {
          console.error("Failed to fetch course:", err);
          setError("Failed to load course details.");
        } finally {
          setLoading(false);
        }
      };
      
      fetchCourse();
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    // ensure numeric fields are numbers
    const parsedValue = type === 'number' ? parseInt(value, 10) : value;
    setFormData(prev => ({ ...prev, [name]: parsedValue }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccessMessage('');

    try {
      if (isEditMode) {
        await courseAPI.update(id, formData);
        setSuccessMessage('Course updated successfully!');
      } else {
        await courseAPI.create(formData);
        setSuccessMessage('Course created successfully!');
      }
      
      setTimeout(() => navigate('/courses'), 1500);
      
    } catch (err) {
      console.error('Save failed:', err);
      setError(err?.response?.data?.detail || "Failed to save course.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="mt-4 text-zinc-400 font-medium">Loading course data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center space-x-4 mb-6">
        <Link 
          to="/courses" 
          className="p-2 bg-zinc-900/60 rounded-full border border-zinc-800 text-zinc-400 hover:text-indigo-300 hover:border-indigo-500/30 hover:bg-indigo-500/10 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">
            {isEditMode ? 'Edit Course' : 'Create New Course'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {isEditMode ? 'Update the details below.' : 'Define a new course offering for students.'}
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="rounded-md bg-emerald-950/40 p-4 border border-emerald-900/60 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-emerald-400 mr-3" />
            <p className="text-sm font-medium text-emerald-200">{successMessage}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-md bg-red-950/40 p-4 border border-red-900/60">
           <div className="flex">
             <AlertCircle className="h-5 w-5 text-red-400 mr-3" />
             <p className="text-sm font-medium text-red-200">{error}</p>
           </div>
        </div>
      )}

      <div className="bg-zinc-900/60 rounded-xl shadow-sm border border-zinc-800 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 gap-y-6 gap-x-6 sm:grid-cols-2">
            
            <div className="sm:col-span-2">
              <label htmlFor="title" className="block text-sm font-medium text-zinc-300">Course Title</label>
              <div className="mt-1">
                <input
                  type="text" id="title" name="title" required
                  value={formData.title} onChange={handleChange}
                  className="block w-full rounded-md border-zinc-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-2 border outline-none transition-shadow bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                  placeholder="e.g. Intro to Computer Science"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-zinc-300">Description</label>
              <div className="mt-1">
                <textarea
                  id="description" name="description" required rows={4}
                  value={formData.description} onChange={handleChange}
                  className="block w-full rounded-md border-zinc-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-2 border outline-none transition-shadow bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                  placeholder="Provide an overview of the course content..."
                />
              </div>
            </div>

            <div>
              <label htmlFor="credit_hours" className="block text-sm font-medium text-zinc-300">Credit Hours</label>
              <div className="mt-1">
                <input
                  type="number" id="credit_hours" name="credit_hours" required min="1" max="10"
                  value={formData.credit_hours} onChange={handleChange}
                  className="block w-full rounded-md border-zinc-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-2 border outline-none transition-shadow bg-zinc-900 text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="max_students" className="block text-sm font-medium text-zinc-300">Max Students</label>
              <div className="mt-1">
                <input
                  type="number" id="max_students" name="max_students" required min="1"
                  value={formData.max_students} onChange={handleChange}
                  className="block w-full rounded-md border-zinc-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-4 py-2 border outline-none transition-shadow bg-zinc-900 text-zinc-100"
                />
              </div>
            </div>
            
          </div>

          <div className="pt-5 border-t border-zinc-800 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/courses')}
              className="px-4 py-2 bg-zinc-900 border border-zinc-700 rounded-md shadow-sm text-sm font-medium text-zinc-200 hover:bg-zinc-800/60 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex justify-center items-center px-4 py-2 bg-indigo-600 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700 transition-colors disabled:opacity-70"
            >
              {saving ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
              ) : (
                <><Save className="w-4 h-4 mr-2" /> {isEditMode ? 'Update Course' : 'Create Course'}</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseForm;
