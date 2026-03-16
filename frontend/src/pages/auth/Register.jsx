import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2, Mail, Lock, User, Phone, Calendar, AlertCircle } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'student', // Default to student
    firstname: '',
    lastname: '',
    phone: '',
    date_of_birth: ''
  });
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      // Role MUST be exact in the backend schema
      await register(formData);
      // Registration successful, backend sent an OTP
      navigate('/verify-otp', { state: { email: formData.email } });
    } catch (err) {
      setError(err?.toString() || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center flex-col items-center">
             <div className="relative w-16 h-16 mb-4 group cursor-default">
               <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl blur-md opacity-70 group-hover:opacity-100 transition-opacity duration-500 animate-pulse"></div>
               <div className="relative w-full h-full bg-zinc-900 border border-zinc-700/50 rounded-2xl flex items-center justify-center text-white shadow-xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                 <AlertCircle className="w-8 h-8 text-fuchsia-400 hidden" />
                 <span className="font-bold text-xl text-transparent bg-clip-text bg-gradient-to-br from-violet-400 to-fuchsia-400">AU</span>
               </div>
             </div>
             <h2 className="text-center text-3xl font-extrabold text-zinc-100 tracking-tight">
                Create Account
             </h2>
             <p className="mt-2 text-center text-sm text-zinc-400">
               Join the Student Management System
             </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="glass-panel py-10 px-6 shadow-2xl sm:rounded-3xl sm:px-12 border border-white/5">
          
          {error && (
            <div className="mb-4 rounded-md bg-red-950/40 p-4 border border-red-900/60">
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

          <form className="space-y-5" onSubmit={handleSubmit}>
            
            <div className="grid grid-cols-1 gap-y-5 gap-x-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="firstname" className="block text-sm font-medium text-zinc-300">First Name</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-zinc-400" />
                    </div>
                    <input
                      id="firstname" name="firstname" type="text" required
                      value={formData.firstname} onChange={handleChange}
                      className="block w-full pl-9 sm:text-sm border-zinc-700 rounded-lg focus:ring-violet-500 focus:border-violet-500 px-4 py-2 border outline-none bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                      placeholder="John"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="lastname" className="block text-sm font-medium text-zinc-300">Last Name</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-zinc-400" />
                    </div>
                    <input
                      id="lastname" name="lastname" type="text" required
                      value={formData.lastname} onChange={handleChange}
                      className="block w-full pl-9 sm:text-sm border-zinc-700 rounded-lg focus:ring-violet-500 focus:border-violet-500 px-4 py-2 border outline-none bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                      placeholder="Doe"
                    />
                  </div>
                </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-zinc-300">Email address</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-zinc-400" />
                </div>
                <input
                  id="email" name="email" type="email" required
                  value={formData.email} onChange={handleChange}
                  className="block w-full pl-10 sm:text-sm border-zinc-700 rounded-lg focus:ring-violet-500 focus:border-violet-500 px-4 py-2 border outline-none bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                  placeholder="john@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-zinc-300">Password</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-zinc-400" />
                </div>
                <input
                  id="password" name="password" type="password" required
                  value={formData.password} onChange={handleChange}
                  className="block w-full pl-10 sm:text-sm border-zinc-700 rounded-lg focus:ring-violet-500 focus:border-violet-500 px-4 py-2 border outline-none bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                  placeholder="••••••••"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-y-5 gap-x-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-zinc-300">Phone</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-4 w-4 text-zinc-400" />
                    </div>
                    <input
                      id="phone" name="phone" type="tel" required
                      value={formData.phone} onChange={handleChange}
                      className="block w-full pl-9 sm:text-sm border-zinc-700 rounded-lg focus:ring-violet-500 focus:border-violet-500 px-4 py-2 border outline-none bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                      placeholder="1234567890"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="date_of_birth" className="block text-sm font-medium text-zinc-300">Date of Birth</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-4 w-4 text-zinc-400" />
                    </div>
                    <input
                      id="date_of_birth" name="date_of_birth" type="date" required
                      value={formData.date_of_birth} onChange={handleChange}
                      className="block w-full pl-9 sm:text-sm border-zinc-700 rounded-lg focus:ring-violet-500 focus:border-violet-500 px-4 py-2 border outline-none bg-zinc-900 text-zinc-100"
                    />
                  </div>
                </div>
            </div>

            <div>
              <label htmlFor="role" className="block text-sm font-medium text-zinc-300">Account Type</label>
              <select
                 id="role" name="role"
                 value={formData.role} onChange={handleChange}
                 className="mt-1 block w-full pl-3 pr-10 py-2 sm:text-sm border-zinc-700 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-lg border bg-zinc-900 text-zinc-100"
              >
                  <option value="student">Student</option>
                  <option value="admin">Administrator</option>
              </select>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full flex justify-center py-3 text-base shadow-lg disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Sign up'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-sm text-zinc-400">
             Already have an account?{' '}
             <Link to="/login" className="font-medium text-violet-400 hover:text-fuchsia-400 transition-colors">
               Sign in instead
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
