import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { supabase } from '../supabaseClient';

const { Link } = ReactRouterDOM as any;

const RegisterPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            dob: dob,
            mobile_number: mobile,
          },
        },
      });

      if (error) {
        throw error;
      }
      
      setSuccessMessage('Registration successful! Please check your email to confirm your account.');
      // Clear form
      setFullName('');
      setDob('');
      setMobile('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');

    } catch (err: any) {
      setError(err.message || 'An error occurred during registration.');
    } finally {
        setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
    });
    if (error) {
        setError(error.message);
        setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-250px)] p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl w-full bg-white dark:bg-slate-800 shadow-2xl rounded-3xl overflow-hidden border border-slate-200/50 dark:border-slate-700">
        <div className="p-8 sm:p-14">
          <div className="mb-8 text-center md:text-left">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Create Account
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-cyan-600 dark:text-cyan-400 hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleRegister}>
            {successMessage && (
              <p className="text-sm text-green-600 dark:text-green-300 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg text-center border border-green-200 dark:border-green-500/30">
                {successMessage}
              </p>
            )}
            {error && (
              <p className="text-sm text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg text-center border border-red-200 dark:border-red-500/30">
                {error}
              </p>
            )}
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="text" placeholder="Full Name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400 text-slate-900 dark:text-slate-100" />
                <input type="date" placeholder="Date of Birth" required value={dob} onChange={(e) => setDob(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400 text-slate-900 dark:text-slate-100" />
            </div>
            
            <input type="tel" placeholder="Mobile Number" required value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400 text-slate-900 dark:text-slate-100" />
            <input type="email" placeholder="Email Address" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400 text-slate-900 dark:text-slate-100" />
            <input type="password" placeholder="Password (min. 6 characters)" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400 text-slate-900 dark:text-slate-100" />
            <input type="password" placeholder="Confirm Password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400 text-slate-900 dark:text-slate-100" />

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent text-base font-bold rounded-lg text-white bg-cyan-500 hover:bg-cyan-600 focus:outline-none focus:ring-4 focus:ring-cyan-300 disabled:bg-slate-400 transition-all duration-300 ease-in-out transform hover:-translate-y-1 shadow-lg hover:shadow-cyan-500/40"
              >
                {loading ? 'Registering...' : 'Create Account'}
              </button>
            </div>
          </form>

          <div className="my-4 flex items-center">
              <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
              <span className="mx-4 flex-shrink text-sm font-medium text-slate-500 dark:text-slate-400">OR</span>
              <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
          </div>
          
          <div>
              <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full flex justify-center items-center gap-3 py-3.5 px-4 border border-slate-300 dark:border-slate-600 text-base font-semibold rounded-lg text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-4 focus:ring-slate-300 disabled:opacity-50 transition"
              >
                  <svg className="w-5 h-5" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M47.532 24.555C47.532 22.92 47.393 21.285 47.116 19.65H24.211V28.8H37.437C36.855 31.89 35.195 34.53 32.674 36.21V42.795H41.61C45.543 39.02 47.532 32.355 47.532 24.555Z" fill="#4285F4"/>
                      <path d="M24.211 48C30.732 48 36.211 45.81 40.076 42.795L32.674 36.21C30.505 37.695 27.62 38.655 24.211 38.655C17.886 38.655 12.496 34.32 10.611 28.71H1.5V35.49C5.464 43.23 14.116 48 24.211 48Z" fill="#34A853"/>
                      <path d="M10.611 28.71C10.169 27.315 9.92 25.83 9.92 24.3C9.92 22.77 10.169 21.285 10.611 19.89V13.11H1.5C-0.122 16.215 -0.4 19.98 -0.4 24.3C-0.4 28.62 -0.122 32.385 1.5 35.49L10.611 28.71Z" fill="#FBBC05"/>
                      <path d="M24.211 9.945C28.028 9.945 31.004 11.235 33.394 13.515L40.215 6.69C36.211 3.06 30.732 0.6 24.211 0.6C14.116 0.6 5.464 5.37 1.5 13.11L10.611 19.89C12.496 14.28 17.886 9.945 24.211 9.945Z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
              </button>
          </div>
        </div>
         <div className="hidden md:flex flex-col justify-center items-center p-12 bg-gradient-to-br from-cyan-500 to-blue-600 text-white text-center">
             <h1 className="text-4xl font-black tracking-tighter">Join Us Today!</h1>
             <p className="mt-4 opacity-80 max-w-sm">Sign up to unlock a simplified way to handle all your government-related tasks.</p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;