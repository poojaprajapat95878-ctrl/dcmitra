import React, { useState, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { supabase } from '../supabaseClient';
import type { Session } from '@supabase/supabase-js';

const { useNavigate, Link } = ReactRouterDOM as any;

const UpdatePasswordPage: React.FC = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [session, setSession] = useState<Session | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'PASSWORD_RECOVERY') {
                setSession(session);
            }
        });
        return () => subscription.unsubscribe();
    }, []);

    const handleUpdatePassword = async (e: React.FormEvent) => {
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
        setMessage('');
        setLoading(true);

        const { error } = await supabase.auth.updateUser({ password });

        if (error) {
            setError(error.message);
        } else {
            setMessage('Your password has been updated successfully. Redirecting to login...');
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        }
        setLoading(false);
    };

    if (!session) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-250px)] p-4 text-center">
                <div className="max-w-md w-full bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-lg">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Invalid or Expired Link</h2>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">
                        To reset your password, please request a new link from the forgot password page.
                    </p>
                    <Link to="/forgot-password" className="mt-6 inline-block px-6 py-2 text-white bg-cyan-500 rounded-lg hover:bg-cyan-600">
                        Request New Link
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-250px)] p-4">
            <div className="max-w-md w-full bg-white dark:bg-slate-800 shadow-2xl rounded-3xl p-8 sm:p-12 border border-slate-200/50 dark:border-slate-700">
                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                        Update Your Password
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Please enter a new password for your account.
                    </p>
                </div>

                <form className="space-y-6" onSubmit={handleUpdatePassword}>
                    <input
                        type="password"
                        placeholder="New Password (min. 6 characters)"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400"
                    />
                    <input
                        type="password"
                        placeholder="Confirm New Password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400"
                    />
                    
                    {message && <p className="text-sm text-green-600 dark:text-green-300 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg text-center border border-green-200 dark:border-green-500/30">{message}</p>}
                    {error && <p className="text-sm text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg text-center border border-red-200 dark:border-red-500/30">{error}</p>}
                    
                    <div>
                        <button
                            type="submit"
                            disabled={loading || !!message}
                            className="w-full flex justify-center py-3.5 px-4 border border-transparent text-base font-bold rounded-lg text-white bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-400 transition-all duration-300"
                        >
                            {loading ? 'Updating...' : 'Update Password'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UpdatePasswordPage;