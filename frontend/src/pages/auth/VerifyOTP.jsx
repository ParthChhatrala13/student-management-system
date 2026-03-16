import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2, MailCheck, AlertCircle } from 'lucide-react';

const VerifyOTP = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']); // 6-digit OTP usually
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;
  const inputRefs = useRef([]);

  useEffect(() => {
     if (!email) {
         navigate('/register');
     }
  }, [email, navigate]);

  const handleChange = (index, value) => {
    if (isNaN(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // move to next input if current one has a value
    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // move back on backspace if empty
    if (e.key === 'Backspace' && !otp[index] && index > 0 && inputRefs.current[index - 1]) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text/plain').slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return; // Ensure numbers only

    const newOtp = [...otp];
    for (let i = 0; i < pastedData.length; i++) {
        newOtp[i] = pastedData[i];
    }
    setOtp(newOtp);
    
    // Focus last filled input
    if (pastedData.length <= 6 && inputRefs.current[pastedData.length - 1]) {
       inputRefs.current[Math.min(pastedData.length, 5)].focus();
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');
    
    if (otpValue.length < 6) {
        setError('Please enter all 6 digits');
        return;
    }

    setError('');
    setIsLoading(true);
    
    try {
      await verifyOtp(email, otpValue);
      setSuccess('Email verified successfully! You can now log in.');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err?.toString() || 'Verification failed. Invalid or expired OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center flex-col items-center">
             <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-4 shadow-sm">
               <MailCheck className="w-8 h-8" />
             </div>
             <h2 className="text-center text-3xl font-extrabold text-zinc-100 tracking-tight">
                Verify your email
             </h2>
             <p className="mt-2 text-center text-sm text-zinc-400">
               We sent a 6-digit code to <span className="font-semibold text-zinc-100">{email}</span>
             </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-zinc-900/60 py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-zinc-800">
          
          {error && (
            <div className="mb-6 rounded-md bg-red-950/40 p-4 border border-red-900/60">
              <div className="flex">
                <AlertCircle className="h-5 w-5 text-red-400 mt-0.5" aria-hidden="true" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-red-200">{error}</p>
                </div>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 rounded-md bg-emerald-950/40 p-4 border border-emerald-900/60">
              <p className="text-sm font-medium text-emerald-200 text-center">{success}</p>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            
            <div className="flex justify-center gap-2 sm:gap-4" onPaste={handlePaste}>
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  disabled={!!success}
                  className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold text-zinc-100 bg-zinc-900 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm"
                  autoFocus={index === 0}
                />
              ))}
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading || !!success}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Verify Email'
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 text-center text-sm text-zinc-400">
             Didn't receive a code?{' '}
             <button className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors" disabled={isLoading || !!success}>
               Resend OTP
             </button>
          </div>
          <div className="mt-2 text-center text-sm text-zinc-400">
              <Link to="/register" className="font-medium text-zinc-400 hover:text-zinc-200 transition-colors">
                 Back to registration
              </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
