import React, { useState, useMemo, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { Post } from '../types';
import AdvancedFilter from '../components/AdvancedFilter';
import ExamSlider from '../components/ExamSlider';
import { supabase } from '../supabaseClient';

const { useNavigate } = ReactRouterDOM as any;

const PostCard: React.FC<{ post: Post; }> = ({ post }) => {
    const navigate = useNavigate();
    const postDate = new Date(post.post_date);
    const isNew = (new Date().getTime() - postDate.getTime()) / (1000 * 3600 * 24) < 3;
    const jurisdictionText = post.jurisdiction === 'center' ? 'Central' : post.state;
    const jurisdictionColor = post.jurisdiction === 'center' 
        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
        : 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 flex flex-col transition-all duration-300 hover:shadow-cyan-500/10 dark:hover:shadow-cyan-400/10 hover:-translate-y-1.5">
            <div className="flex justify-between items-start gap-2">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${jurisdictionColor}`}>{jurisdictionText}</span>
                {isNew && <span className="text-xs font-bold text-white bg-red-500 px-2.5 py-1 rounded-full flex-shrink-0">NEW</span>}
            </div>
            <h3 className="mt-3 text-xl font-bold text-slate-800 dark:text-slate-100 flex-grow">{post.title}</h3>
            {post.description && <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{post.description}</p>}
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                    Posted: {postDate.toLocaleDateString()}
                </p>
                <button onClick={() => navigate(`/latest-jobs/${post.id}`)} className="px-5 py-2.5 bg-cyan-500 text-white text-sm font-bold rounded-lg shadow-md shadow-cyan-500/20 hover:bg-cyan-600 hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-300">
                    View Details
                </button>
            </div>
        </div>
    );
};

const LatestJobsPage: React.FC = () => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState<'all' | '7d' | '30d'>('all');
    const [sortOrder, setSortOrder] = useState<'latest' | 'oldest'>('latest');
    const [jurisdictionFilter, setJurisdictionFilter] = useState<'all' | 'center' | 'state'>('all');
    const [stateFilter, setStateFilter] = useState<string>('all');
    const [selectedExam, setSelectedExam] = useState<string | null>(null);
    
    useEffect(() => {
        const fetchPosts = async () => {
            setLoading(true);
            setError(null);
            try {
                const { data, error: dbError } = await supabase
                    .from('posts')
                    .select('*, services(name)')
                    .eq('category', 'latest_jobs')
                    .order('post_date', { ascending: false });

                if (dbError) {
                    if (dbError.code === '42P01') {
                        // This specific error means the table doesn't exist.
                        // We'll treat it as "no posts found" instead of an error for the user.
                        console.warn('The "posts" table is missing. Please run the setup script in admin/SETUP.md to create it.');
                        setPosts([]);
                    } else {
                        // For any other database error, we should show a generic error message.
                        throw dbError;
                    }
                } else {
                    setPosts(data as Post[]);
                }
            } catch (e: any) {
                // Catch errors thrown from above or other unexpected issues.
                setError('Could not load jobs at the moment. Please try again later.');
            } finally {
                setLoading(false);
            }
        };
        fetchPosts();
    }, []);

    const examNames = useMemo(() => 
        [...new Set(posts.map(p => p.exam_name).filter(Boolean))] as string[],
        [posts]
    );

    const filteredPosts = useMemo(() => {
        let filtered = posts;

        if (jurisdictionFilter === 'center') {
            filtered = filtered.filter(p => p.jurisdiction === 'center');
        } else if (jurisdictionFilter === 'state') {
            if (stateFilter !== 'all') {
                filtered = filtered.filter(p => p.state === stateFilter);
            } else {
                filtered = filtered.filter(p => p.jurisdiction === 'state');
            }
        }

        if (dateFilter !== 'all') {
            const now = new Date();
            const daysToSubtract = dateFilter === '7d' ? 7 : 30;
            const pastDate = new Date(new Date().setDate(now.getDate() - daysToSubtract));
            filtered = filtered.filter(post => new Date(post.post_date) >= pastDate);
        }

        if (searchTerm) {
            filtered = filtered.filter(post =>
                post.title.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        
        if (selectedExam) {
            filtered = filtered.filter(post => post.exam_name === selectedExam);
        }

        filtered.sort((a, b) => {
            const dateA = new Date(a.post_date).getTime();
            const dateB = new Date(b.post_date).getTime();
            return sortOrder === 'latest' ? dateB - dateA : dateA - dateB;
        });

        return filtered;
    }, [posts, searchTerm, dateFilter, sortOrder, jurisdictionFilter, stateFilter, selectedExam]);
    
    const handleExamSelect = (exam: string | null) => {
        setSelectedExam(selectedExam === exam ? null : exam);
    };

    const filtersAreActive = useMemo(() => {
        return !!(searchTerm || 
                dateFilter !== 'all' || 
                sortOrder !== 'latest' || 
                jurisdictionFilter !== 'all' || 
                stateFilter !== 'all' || 
                selectedExam);
    }, [searchTerm, dateFilter, sortOrder, jurisdictionFilter, stateFilter, selectedExam]);


    return (
        <div className="space-y-8">
            <div className="text-center">
                <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 dark:text-slate-200 tracking-tight">Latest Jobs</h1>
                <p className="mt-3 text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
                    Stay updated with the latest government job opportunities.
                </p>
            </div>

            <div className="space-y-6">
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-6">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <input
                        type="text"
                        placeholder="Search for a job title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-14 pr-6 py-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-full focus:ring-4 focus:ring-cyan-200 dark:focus:ring-cyan-800 focus:border-cyan-400 dark:focus:border-cyan-500 transition-all duration-300 ease-in-out shadow-sm text-md"
                    />
                </div>
                
                <ExamSlider exams={examNames} onExamSelect={handleExamSelect} selectedExam={selectedExam} />

                <AdvancedFilter
                    dateFilter={dateFilter} setDateFilter={setDateFilter}
                    sortOrder={sortOrder} setSortOrder={setSortOrder}
                    jurisdictionFilter={jurisdictionFilter} setJurisdictionFilter={setJurisdictionFilter}
                    stateFilter={stateFilter} setStateFilter={setStateFilter}
                />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 animate-pulse">
                            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
                            <div className="mt-4 h-6 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                            <div className="mt-2 h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
                            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
                                <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-lg w-1/3"></div>
                            </div>
                        </div>
                    ))
                ) : error ? (
                    <div className="md:col-span-2 lg:col-span-3 text-center p-10 bg-red-50 dark:bg-red-900/20 rounded-2xl border-2 border-dashed border-red-200 dark:border-red-500/30">
                        <h3 className="text-xl font-bold text-red-800 dark:text-red-200">An Error Occurred</h3>
                        <p className="text-sm text-red-600 dark:text-red-300 mt-2">{error}</p>
                    </div>
                ) : filteredPosts.length > 0 ? (
                    filteredPosts.map(post => <PostCard key={post.id} post={post} />)
                ) : (
                    <div className="md:col-span-2 lg:col-span-3 text-center p-10 bg-slate-100 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        {filtersAreActive ? (
                            <>
                                <p className="mt-4 font-semibold text-slate-700 dark:text-slate-200">No jobs found matching your criteria.</p>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Try adjusting your filters or search term.</p>
                            </>
                        ) : (
                            <>
                                <p className="mt-4 font-semibold text-slate-700 dark:text-slate-200">No jobs are currently available.</p>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Please check back later for new opportunities.</p>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default LatestJobsPage;