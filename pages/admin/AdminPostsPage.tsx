import React, { useState, useEffect, useCallback, useMemo } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { Post } from '../../types';

const { Link } = ReactRouterDOM as any;

const POST_CATEGORIES = ['latest_jobs', 'admit_card', 'answer_key', 'result'];

const formatCategory = (category: string) => {
    return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const AdminPostsPage: React.FC = () => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // --- New State for Filters and Selection ---
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedPostIds, setSelectedPostIds] = useState<number[]>([]);

    const fetchPosts = useCallback(async (category: string, start: string, end: string) => {
        setLoading(true);
        setError('');
        try {
            let query = supabase.from('posts').select('*').order('post_date', { ascending: false });

            if (category !== 'all') {
                query = query.eq('category', category);
            }
            if (start) {
                query = query.gte('post_date', start);
            }
            if (end) {
                // To include the end date in the range, we look for dates up to the end of that day.
                const endOfDay = new Date(end);
                endOfDay.setHours(23, 59, 59, 999);
                query = query.lte('post_date', endOfDay.toISOString());
            }

            const { data, error: dbError } = await query;
            if (dbError) {
                if (dbError.code === '42P01') {
                    console.warn('The "posts" table seems to be missing. Please run the setup script.');
                    setPosts([]);
                } else {
                    throw dbError;
                }
            } else {
                setPosts(data as Post[]);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPosts(categoryFilter, startDate, endDate);
        // Clear selection when filters change
        setSelectedPostIds([]);
    }, [fetchPosts, categoryFilter, startDate, endDate]);

    const handleSetDateRange = (range: '7d' | '30d' | 'month' | 'year' | 'reset') => {
        const today = new Date();
        today.setHours(23, 59, 59, 999); // End of today
        
        if (range === 'reset') {
            setStartDate('');
            setEndDate('');
            return;
        }

        let start = new Date(today);
        
        switch (range) {
            case '7d':
                start.setDate(today.getDate() - 7);
                break;
            case '30d':
                start.setDate(today.getDate() - 30);
                break;
            case 'month':
                start = new Date(today.getFullYear(), today.getMonth(), 1);
                break;
            case 'year':
                start = new Date(today.getFullYear(), 0, 1);
                break;
        }
        start.setHours(0, 0, 0, 0); // Start of the day
        
        setStartDate(start.toISOString().split('T')[0]);
        setEndDate(today.toISOString().split('T')[0]);
    };

    // --- Selection Handlers ---
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedPostIds(posts.map(p => p.id));
        } else {
            setSelectedPostIds([]);
        }
    };

    const handleSelectOne = (e: React.ChangeEvent<HTMLInputElement>, postId: number) => {
        if (e.target.checked) {
            setSelectedPostIds(prev => [...prev, postId]);
        } else {
            setSelectedPostIds(prev => prev.filter(id => id !== postId));
        }
    };
    
    // --- Delete Handlers ---
    const handleDelete = async (postId: number) => {
        if (!window.confirm("Are you sure you want to delete this post?")) return;
        try {
            const { error: deleteError } = await supabase.from('posts').delete().eq('id', postId);
            if (deleteError) throw deleteError;
            fetchPosts(categoryFilter, startDate, endDate); // Refetch
        } catch(err: any) {
            setError(err.message);
        }
    };
    
    const handleBulkDelete = async () => {
        if (!window.confirm(`Are you sure you want to delete ${selectedPostIds.length} selected posts? This action cannot be undone.`)) return;
        
        try {
            const { error: deleteError } = await supabase.from('posts').delete().in('id', selectedPostIds);
            if (deleteError) throw deleteError;
            setSelectedPostIds([]); // Clear selection
            fetchPosts(categoryFilter, startDate, endDate); // Refetch
        } catch(err: any) {
            setError(err.message);
        }
    };

    const isAllSelected = useMemo(() => {
        return posts.length > 0 && selectedPostIds.length === posts.length;
    }, [posts, selectedPostIds]);

    return (
        <div className="bg-admin-card-bg p-6 rounded-xl shadow-sm border border-admin-card-border">
             <div className="flex justify-between items-center mb-6 pb-6 border-b border-admin-card-border">
                 <h2 className="text-xl font-bold text-admin-heading">Manage Posts</h2>
                 <Link to="/admin/posts/new" className="px-4 py-2 bg-admin-accent text-white font-bold rounded-lg shadow-sm hover:bg-admin-accent/90 transition-all text-sm">
                    Create Post
                </Link>
            </div>
            
            {/* Filter Section */}
            <div className="space-y-4 mb-6 p-4 bg-admin-main-bg rounded-lg border border-admin-card-border">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                     <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="w-full p-2 bg-admin-card-bg text-admin-heading border border-admin-card-border rounded-lg">
                        <option value="all">All Categories</option>
                        {POST_CATEGORIES.map(cat => <option key={cat} value={cat}>{formatCategory(cat)}</option>)}
                    </select>
                    <div className="flex gap-1 bg-admin-card-bg p-1 rounded-lg border border-admin-card-border col-span-1 md:col-span-2 lg:col-span-3">
                         {(['7d', '30d', 'month', 'year'] as const).map(range => (
                             <button key={range} onClick={() => handleSetDateRange(range)} className="px-3 py-1.5 text-xs font-semibold rounded-md transition-colors text-admin-light hover:text-admin-heading flex-1">
                                 {range === '7d' ? 'Last 7 Days' : range === '30d' ? 'Last 30 Days' : range === 'month' ? 'This Month' : 'This Year'}
                             </button>
                         ))}
                    </div>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div className="flex items-center gap-2">
                        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 bg-admin-card-bg text-admin-heading border border-admin-card-border rounded-lg" />
                        <span className="text-admin-light">-</span>
                        <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} min={startDate} className="w-full p-2 bg-admin-card-bg text-admin-heading border border-admin-card-border rounded-lg" />
                    </div>
                     <button onClick={() => handleSetDateRange('reset')} className="px-4 py-2 bg-admin-light/20 text-admin-heading font-semibold rounded-lg hover:bg-admin-light/30 transition text-sm">Reset Filters</button>
                </div>
            </div>

            {error && <p className="text-red-400 p-3 bg-red-500/10 rounded-lg">{error}</p>}
            
            {selectedPostIds.length > 0 && (
                <div className="mb-4 flex justify-between items-center p-3 bg-admin-accent/10 border border-admin-accent/20 rounded-lg">
                    <p className="text-sm font-semibold text-admin-accent">{selectedPostIds.length} post(s) selected.</p>
                    <button onClick={handleBulkDelete} className="px-3 py-1.5 bg-red-500 text-white text-xs font-bold rounded-lg hover:bg-red-600 transition">Delete Selected</button>
                </div>
            )}


            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="text-admin-light">
                        <tr>
                            <th className="p-3 w-4">
                                <input type="checkbox" checked={isAllSelected} onChange={handleSelectAll} className="w-4 h-4 accent-admin-accent rounded" />
                            </th>
                            <th className="p-3 font-semibold">Title</th>
                            <th className="p-3 font-semibold">Category</th>
                            <th className="p-3 font-semibold">Post Date</th>
                            <th className="p-3 font-semibold">Jurisdiction</th>
                            <th className="p-3"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-admin-card-border">
                        {loading ? <tr><td colSpan={6} className="p-6 text-center text-admin-light">Loading...</td></tr> : 
                        posts.map(p => (
                            <tr key={p.id} className={`hover:bg-admin-main-bg ${selectedPostIds.includes(p.id) ? 'bg-admin-accent/10' : ''}`}>
                                <td className="p-3">
                                    <input type="checkbox" checked={selectedPostIds.includes(p.id)} onChange={e => handleSelectOne(e, p.id)} className="w-4 h-4 accent-admin-accent rounded"/>
                                </td>
                                <td className="p-3 font-semibold text-admin-heading">{p.title}</td>
                                <td className="p-3 text-admin-light">{formatCategory(p.category)}</td>
                                <td className="p-3 text-admin-light">{new Date(p.post_date).toLocaleDateString()}</td>
                                <td className="p-3 text-admin-light">{formatCategory(p.jurisdiction)}{p.state ? ` (${p.state})` : ''}</td>
                                <td className="p-3 text-right space-x-4">
                                    <Link to={`/admin/posts/edit/${p.id}`} className="font-semibold text-admin-accent hover:underline">Edit</Link>
                                    <button onClick={() => handleDelete(p.id)} className="font-semibold text-red-500 hover:text-red-400">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 { !loading && posts.length === 0 && (
                     <div className="p-10 text-center text-admin-light/70">No posts found matching your criteria.</div>
                )}
            </div>
        </div>
    );
};

export default AdminPostsPage;
