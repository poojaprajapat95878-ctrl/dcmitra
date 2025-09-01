

import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { supabase } from '../supabaseClient';

const { Link, useNavigate, useLocation } = ReactRouterDOM as any;

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }
      
      navigate(from, { replace: true });

    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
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
            {/* Left side with brand/welcome message */}
            <div className="hidden md:flex flex-col justify-center items-center p-12 bg-gradient-to-br from-cyan-500 to-blue-600 text-white text-center">
                 <h1 className="text-4xl font-black tracking-tighter">Welcome Back!</h1>
                 <p className="mt-4 opacity-80 max-w-sm">Sign in to access thousands of government services right at your fingertips.</p>
            </div>

            {/* Right side with the form */}
            <div className="p-8 sm:p-14">
                <div className="mb-8 text-center md:text-left">
                    <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                        Sign In
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Don't have an account?{' '}
                        <Link to="/register" className="font-semibold text-cyan-600 dark:text-cyan-400 hover:underline">
                        Create one now
                        </Link>
                    </p>
                </div>

                <form className="space-y-6" onSubmit={handleLogin}>
                    {/* Email Input */}
                    <div className="relative">
                       <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 dark:text-slate-500" viewBox="0 0 20 20" fill="currentColor">
                           <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                           <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                         </svg>
                       </div>
                       <input
                         id="email-address"
                         name="email"
                         type="email"
                         autoComplete="email"
                         required
                         value={email}
                         onChange={(e) => setEmail(e.target.value)}
                         className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition text-slate-900 dark:text-slate-100"
                         placeholder="Email Address"
                       />
                    </div>

                    {/* Password Input */}
                    <div className="relative">
                         <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 dark:text-slate-500" viewBox="0 0 20 20" fill="currentColor">
                               <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2-2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                            </svg>
                         </div>
                         <input
                           id="password-2"
                           name="password"
                           type="password"
                           autoComplete="current-password"
                           required
                           value={password}
                           onChange={(e) => setPassword(e.target.value)}
                           className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition text-slate-900 dark:text-slate-100"
                           placeholder="Password"
                         />
                    </div>
                    
                    <div className="flex items-center justify-between">
                       <Link to="/forgot-password" className="text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:underline">Forgot your password?</Link>
                    </div>

                    {error && <p className="text-sm text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg text-center border border-red-200 dark:border-red-500/30">{error}</p>}

                    <div>
                        <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex justify-center py-3.5 px-4 border border-transparent text-base font-bold rounded-lg text-white bg-cyan-500 hover:bg-cyan-600 focus:outline-none focus:ring-4 focus:ring-cyan-300 disabled:bg-slate-400 transition-all duration-300 ease-in-out transform hover:-translate-y-1 shadow-lg hover:shadow-cyan-500/40"
                        >
                        {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </div>
                </form>

                <div className="my-6 flex items-center">
                    <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
                    <span className="mx-4 flex-shrink text-sm font-medium text-slate-500 dark:text-slate-400">OR</span>
                    <div className="flex-grow border-t border-slate-300 dark:border-slate-600"></div>
                </div>

                <div>
                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        disabled={loading}
                        className="w-full flex justify-center items-center gap-3 py-3 px-4 border border-slate-300 dark:border-slate-600 text-base font-semibold rounded-lg text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-4 focus:ring-slate-300 disabled:opacity-50 transition"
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
        </div>
    </div>
  );
};

export default LoginPage;