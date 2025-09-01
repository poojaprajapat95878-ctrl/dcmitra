import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { supabase } from '../supabaseClient';

const { Link } = ReactRouterDOM as any;

const ForgotPasswordPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handlePasswordReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + '/#/update-password',
        });

        if (error) {
            setError(error.message);
        } else {
            setMessage('Password reset link has been sent to your email address. Please check your inbox.');
        }
        setLoading(false);
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-250px)] p-4">
            <div className="max-w-md w-full bg-white dark:bg-slate-800 shadow-2xl rounded-3xl p-8 sm:p-12 border border-slate-200/50 dark:border-slate-700">
                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                        Forgot Password
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Enter your email and we'll send you a link to reset your password.
                    </p>
                </div>

                <form className="space-y-6" onSubmit={handlePasswordReset}>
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

                    {message && <p className="text-sm text-green-600 dark:text-green-300 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg text-center border border-green-200 dark:border-green-500/30">{message}</p>}
                    {error && <p className="text-sm text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg text-center border border-red-200 dark:border-red-500/30">{error}</p>}

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center py-3.5 px-4 border border-transparent text-base font-bold rounded-lg text-white bg-cyan-500 hover:bg-cyan-600 focus:outline-none focus:ring-4 focus:ring-cyan-300 disabled:bg-slate-400 transition-all duration-300 ease-in-out transform hover:-translate-y-1 shadow-lg hover:shadow-cyan-500/40"
                        >
                            {loading ? 'Sending...' : 'Send Reset Link'}
                        </button>
                    </div>
                </form>

                <div className="mt-6 text-center">
                    <Link to="/login" className="text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:underline">
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;