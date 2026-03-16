import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { studentAPI } from '../services/api';
import { ArrowLeft, Save, Loader2, CheckCircle } from 'lucide-react';

const StudentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    phone: '',
    date_of_birth: ''
  });

  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (isEditMode) {
      const fetchStudent = async () => {
        try {
          // If no real API, simulate loading from local mock
          const data = await studentAPI.getById(id);
            setFormData({
              firstname: data.firstname || '',
              lastname: data.lastname || '',
              phone: data.phone || '',
              date_of_birth: data.date_of_birth || ''
            });
        } catch (err) {
          console.error("Failed to fetch student:", err);
          setError("Failed to load student profile");
        } finally {
          setLoading(false);
        }
      };
      
      fetchStudent();
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccessMessage('');

    try {
      if (isEditMode) {
        await studentAPI.updateAdmin(id, formData);
        setSuccessMessage('Student updated successfully!');
      } else {
        // Technically this shouldn't be reached if they use /register, 
        // but keeping it safe if they manually went to /new
        setError("To add a new student, please create a new Account via Registration.");
        setSaving(false);
        return;
      }
      
      // Navigate back after a short delay
      setTimeout(() => {
        navigate('/students');
      }, 1500);
      
    } catch (err) {
      console.error('Save failed:', err);
      setError(err?.response?.data?.detail || "Failed to save student profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="mt-4 text-zinc-400 font-medium">Loading student data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center space-x-4 mb-6">
        <Link 
          to="/students" 
          className="p-2 bg-zinc-900/60 rounded-full border border-zinc-800 text-zinc-400 hover:text-indigo-300 hover:border-indigo-500/30 hover:bg-indigo-500/10 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">
            {isEditMode ? 'Edit Student' : 'Add New Student'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {isEditMode ? 'Update student information below.' : 'Fill out the form to register a new student.'}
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
          <p className="text-sm font-medium text-red-200">{error}</p>
        </div>
      )}

      <div className="glass-panel rounded-2xl border-white/5 shadow-lg overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 gap-y-6 gap-x-6 sm:grid-cols-2">
            
            <div className="sm:col-span-1">
              <label htmlFor="firstname" className="block text-sm font-medium text-zinc-300">
                First Name
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  name="firstname"
                  id="firstname"
                  required
                  value={formData.firstname}
                  onChange={handleChange}
                  className="block w-full rounded-xl border-zinc-700 shadow-sm focus:border-violet-500 focus:ring-violet-500 focus:ring-2 sm:text-sm px-4 py-2.5 border outline-none transition-all bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500 hover:border-zinc-600"
                  placeholder="John"
                />
              </div>
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="lastname" className="block text-sm font-medium text-zinc-300">
                Last Name
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  name="lastname"
                  id="lastname"
                  required
                  value={formData.lastname}
                  onChange={handleChange}
                  className="block w-full rounded-xl border-zinc-700 shadow-sm focus:border-violet-500 focus:ring-violet-500 focus:ring-2 sm:text-sm px-4 py-2.5 border outline-none transition-all bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500 hover:border-zinc-600"
                  placeholder="Doe"
                />
              </div>
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="phone" className="block text-sm font-medium text-zinc-300">
                Phone Number
              </label>
              <div className="mt-1">
                <input
                  type="tel"
                  name="phone"
                  id="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="block w-full rounded-xl border-zinc-700 shadow-sm focus:border-violet-500 focus:ring-violet-500 focus:ring-2 sm:text-sm px-4 py-2.5 border outline-none transition-all bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500 hover:border-zinc-600"
                  placeholder="1234567890"
                />
              </div>
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="date_of_birth" className="block text-sm font-medium text-zinc-300">
                Date of Birth
              </label>
              <div className="mt-1">
                <input
                  type="date"
                  name="date_of_birth"
                  id="date_of_birth"
                  required
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  className="block w-full rounded-xl border-zinc-700 shadow-sm focus:border-violet-500 focus:ring-violet-500 focus:ring-2 sm:text-sm px-4 py-2.5 border outline-none transition-all bg-zinc-900/50 text-zinc-100 hover:border-zinc-600"
                />
              </div>
            </div>
            
          </div>

          <div className="pt-6 border-t border-zinc-800/80 flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/students')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary inline-flex justify-center items-center disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:shadow-[0_0_15px_rgba(139,92,246,0.5)]"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {isEditMode ? 'Update Student' : 'Save Student'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentForm;
