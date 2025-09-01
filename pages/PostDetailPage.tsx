import React, { useState, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { Post } from '../types';
import { supabase } from '../supabaseClient';

const { useParams, Link } = ReactRouterDOM as any;

// Helper function to create YouTube embed URL
const getEmbedUrl = (url: string | null | undefined): string | null => {
    if (!url) return null;
    let videoId = null;
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname === 'youtu.be') {
            videoId = urlObj.pathname.slice(1);
        } else if (urlObj.hostname.includes('youtube.com') && urlObj.searchParams.has('v')) {
            videoId = urlObj.searchParams.get('v');
        }
    } catch (e) { /* fallback for non-standard URLs */ }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
};

// Reusable components for the detail page
const InfoCard: React.FC<{ title: string; children: React.ReactNode; icon: React.ReactNode }> = ({ title, children, icon }) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center gap-3 mb-4">
            <div className="flex-shrink-0 w-10 h-10 bg-cyan-100 dark:bg-cyan-900/50 text-cyan-600 dark:text-cyan-300 rounded-lg flex items-center justify-center">{icon}</div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{title}</h3>
        </div>
        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">{children}</div>
    </div>
);

const DetailItem: React.FC<{ label: string; value: string | number | undefined | null }> = ({ label, value }) => (
    value ? <p><span className="font-semibold text-slate-800 dark:text-slate-200">{label}:</span> {value}</p> : null
);

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50">
        <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 border-b-2 border-cyan-500 pb-3 mb-4">{title}</h3>
        <div className="prose prose-sm dark:prose-invert max-w-none text-slate-600 dark:text-slate-300" dangerouslySetInnerHTML={{ __html: String(children) }}></div>
    </div>
);

const SkeletonLoader: React.FC = () => (
    <div className="animate-pulse">
        <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-4"></div>
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-8"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                <div className="h-48 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
                <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
            </div>
            <div className="lg:col-span-1 space-y-6">
                <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
                <div className="h-48 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
                <div className="h-40 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
            </div>
        </div>
    </div>
);

const PostDetailPage: React.FC = () => {
    const { postId } = useParams();
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPost = async () => {
            if (!postId) return;
            setLoading(true);
            setError(null);
            try {
                const { data, error: dbError } = await supabase
                    .from('posts')
                    .select('*, services(name)')
                    .eq('id', postId)
                    .single();
                if (dbError) throw dbError;
                setPost(data as Post);
            } catch (e: any) {
                setError("Could not find the requested post. It may have been removed.");
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [postId]);

    if (loading) {
        return <SkeletonLoader />;
    }

    if (error || !post) {
        return (
             <div className="text-center p-10 bg-white dark:bg-slate-800 rounded-2xl shadow-lg">
                <h2 className="text-2xl font-bold text-red-600">Error</h2>
                <p className="text-slate-500 mt-2">{error || "Post not found."}</p>
                <Link to="/latest-jobs" className="mt-6 inline-block px-6 py-2 text-white bg-cyan-500 rounded-lg hover:bg-cyan-600">Back to Jobs</Link>
            </div>
        );
    }
    
    const { details } = post;
    const embedUrl = getEmbedUrl(post.tutorial_video_url);

    const jurisdictionText = post.jurisdiction === 'center' ? 'Central Government' : post.state;
    const jurisdictionColor = post.jurisdiction === 'center' 
        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
        : 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';

    return (
        <div className="space-y-8 animate-fade-in">
             <nav className="flex items-center text-sm text-slate-500" aria-label="Breadcrumb">
                <Link to="/latest-jobs" className="hover:text-cyan-600 transition-colors">Latest Jobs</Link>
                <svg className="rtl:rotate-180 w-3 h-3 text-slate-400 mx-2" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                </svg>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{post.title}</span>
            </nav>
            
            <header>
                <h1 id="job-title" className="text-4xl md:text-5xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">{post.title}</h1>
                <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-slate-500 dark:text-slate-400">
                    <span>Posted on: {new Date(post.post_date).toLocaleDateString()}</span>
                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                    <span className={`px-2.5 py-1 font-bold rounded-full ${jurisdictionColor}`}>{jurisdictionText}</span>
                    {post.exam_name && <span className="px-2.5 py-1 font-bold rounded-full bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200">{post.exam_name}</span>}
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                 {/* Main Content */}
                <div className="lg:col-span-2 space-y-8">
                    {post.description && <Section title="About This Post">{post.description}</Section>}
                    {details?.vacancy_details && <Section title="Vacancy Details">{details.vacancy_details}</Section>}
                    {details?.eligibility && <Section title="Eligibility">{details.eligibility}</Section>}
                    {embedUrl && (
                        <Section title="Video Tutorial">
                            <div className="aspect-video">
                                <iframe src={embedUrl} title="YouTube video player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="w-full h-full rounded-lg"></iframe>
                            </div>
                        </Section>
                    )}
                </div>

                {/* Sticky Sidebar */}
                <aside className="lg:col-span-1 space-y-6 lg:sticky lg:top-28">
                    {details?.important_dates && (
                         <InfoCard title="Important Dates" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>}>
                            <DetailItem label="Start" value={details.important_dates.application_start} />
                            <DetailItem label="Last" value={details.important_dates.last_date} />
                            <DetailItem label="Fee Last" value={details.important_dates.payment_last_date} />
                            <DetailItem label="Exam" value={details.important_dates.exam_date} />
                        </InfoCard>
                    )}
                     {details?.fees && (
                         <InfoCard title="Application Fees" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.5 2.5 0 004 0V7.15c.22.071.412.164.567-.267C13.96 7.888 14 8.24 14 8.5V14a1 1 0 01-1 1H7a1 1 0 01-1-1V8.5c0-.26.04-.612.433-1.082zM9 2a1 1 0 011-1h.01a1 1 0 010 2H10a1 1 0 01-1-1z" /><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.5 4.5 0 00-1.857.792 1.5 1.5 0 00-1.28 1.48V8.5a1 1 0 001 1h5a1 1 0 001-1V8.5a1.5 1.5 0 00-1.28-1.48A4.5 4.5 0 0011 5.092V5z" clipRule="evenodd" /></svg>}>
                            <DetailItem label="General/OBC" value={details.fees.general || details.fees.obc} />
                            <DetailItem label="SC/ST" value={details.fees.sc_st} />
                            {details.fees.notes && <p className="pt-1 text-xs italic">{details.fees.notes}</p>}
                        </InfoCard>
                    )}
                     {details?.age_limit && (
                         <InfoCard title="Age Limit" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>}>
                            <DetailItem label="Range" value={`${details.age_limit.min || '?'} - ${details.age_limit.max || '?'} years`} />
                            <DetailItem label="As On" value={details.age_limit.as_on} />
                             {details.age_limit.relaxation && <p className="pt-1 text-xs italic">{details.age_limit.relaxation}</p>}
                        </InfoCard>
                    )}
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 space-y-3">
                         <a href={post.link_url} target="_blank" rel="noopener noreferrer" className="block w-full text-center px-5 py-3 bg-cyan-500 text-white font-semibold rounded-lg hover:bg-cyan-600 transition shadow-md hover:shadow-lg shadow-cyan-500/30">
                            Official Website
                        </a>
                        {post.related_service_id && (
                            <Link to={`/booking/${post.related_service_id}`} className="block w-full text-center px-5 py-3 bg-purple-500 text-white font-semibold rounded-lg hover:bg-purple-600 transition shadow-md hover:shadow-lg shadow-purple-500/30">
                                Apply via {post.services?.name || 'Us'}
                            </Link>
                        )}
                        {post.instagram_url && (
                            <a href={post.instagram_url} target="_blank" rel="noopener noreferrer" className="block w-full text-center px-5 py-3 bg-pink-500 text-white font-semibold rounded-lg hover:bg-pink-600 transition shadow-md hover:shadow-lg shadow-pink-500/30">
                                View on Instagram
                            </a>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default PostDetailPage;