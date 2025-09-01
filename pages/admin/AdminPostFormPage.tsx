import React, { useState, useEffect, useCallback, useContext } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { Post, Service, PostDetails } from '../../types';
import { ServiceContext } from '../../context/ServiceContext';
import { flattenServices } from '../../serviceHelper';

const { useParams, useNavigate, Link } = ReactRouterDOM as any;


const POST_CATEGORIES = ['latest_jobs', 'admit_card', 'answer_key', 'result'];
const JURISDICTIONS = ['center', 'state'];
const indianStates = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", 
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", 
    "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", 
    "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

const formatCategory = (category: string) => {
    return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

type FormState = Omit<Post, 'id' | 'created_at' | 'services'>;

const getInitialState = (post: Partial<Post> | null): FormState => {
    const defaultDetails: PostDetails = {
        fees: { general: '', obc: '', sc_st: '', notes: '' },
        important_dates: { application_start: '', last_date: '', payment_last_date: '', exam_date: '' },
        age_limit: { min: undefined, max: undefined, as_on: '', relaxation: '' },
        eligibility: '',
        vacancy_details: '',
        total_vacancy: '',
    };

    return {
        title: post?.title || '',
        description: post?.description || '',
        post_date: post?.post_date || new Date().toISOString().split('T')[0],
        category: post?.category || 'latest_jobs',
        link_url: post?.link_url || '',
        jurisdiction: post?.jurisdiction || 'center',
        state: post?.state || null,
        exam_name: post?.exam_name || '',
        related_service_id: post?.related_service_id || null,
        tutorial_video_url: post?.tutorial_video_url || null,
        instagram_url: post?.instagram_url || null,
        details: {
            ...defaultDetails,
            ...(post?.details || {}),
            fees: { ...defaultDetails.fees, ...(post?.details?.fees || {}) },
            important_dates: { ...defaultDetails.important_dates, ...(post?.details?.important_dates || {}) },
            age_limit: { ...defaultDetails.age_limit, ...(post?.details?.age_limit || {}) },
        },
    };
};

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => <input {...props} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg" />;
const Textarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...props} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg" />;
const Select = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => <select {...props} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg" />;
const Fieldset: React.FC<{legend: string, children: React.ReactNode}> = ({ legend, children }) => (
    <fieldset className="p-4 border border-admin-card-border rounded-lg space-y-4">
        <legend className="px-2 font-semibold text-admin-accent">{legend}</legend>
        {children}
    </fieldset>
);

const AdminPostFormPage: React.FC = () => {
    const { postId } = useParams();
    const navigate = useNavigate();
    const { allServices } = useContext(ServiceContext);
    
    const [state, setState] = useState<FormState | null>(null);
    const [pageLoading, setPageLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');

    const bookableServices = flattenServices(allServices).filter(s => s.is_bookable);

    useEffect(() => {
        const fetchPost = async () => {
            if (postId) {
                setPageLoading(true);
                try {
                    const { data, error: dbError } = await supabase
                        .from('posts')
                        .select('*')
                        .eq('id', postId)
                        .single();
                    
                    if (dbError) throw dbError;

                    setState(getInitialState(data as Post));
                } catch (err: any) {
                     setError('Failed to load post data.');
                     console.error(err);
                } finally {
                    setPageLoading(false);
                }
            } else {
                setState(getInitialState(null));
                setPageLoading(false);
            }
        };

        fetchPost();
    }, [postId]);

    const handleChange = useCallback((field: string, value: any) => {
        setState(prevState => {
            if (!prevState) return null;
            const keys = field.split('.');
            if (keys.length > 1 && keys[0] === 'details') {
                const newState = JSON.parse(JSON.stringify(prevState));
                let currentLevel: any = newState.details;
                for (let i = 1; i < keys.length - 1; i++) {
                    if (!currentLevel[keys[i]]) currentLevel[keys[i]] = {};
                    currentLevel = currentLevel[keys[i]];
                }
                currentLevel[keys[keys.length - 1]] = value;
                return newState;
            } else {
                return { ...prevState, [field]: value };
            }
        });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!state) return;
        setIsSaving(true);
        setError('');

        const payload = {
            title: state.title,
            description: state.description || null,
            post_date: state.post_date,
            category: state.category,
            link_url: state.link_url,
            jurisdiction: state.jurisdiction,
            state: state.jurisdiction === 'state' ? state.state : null,
            exam_name: state.exam_name || null,
            related_service_id: state.related_service_id ? Number(state.related_service_id) : null,
            tutorial_video_url: state.tutorial_video_url || null,
            instagram_url: state.instagram_url || null,
            details: state.category === 'latest_jobs' ? {
                ...state.details,
                age_limit: {
                    ...state.details?.age_limit,
                    min: state.details?.age_limit?.min ? Number(state.details.age_limit.min) : undefined,
                    max: state.details?.age_limit?.max ? Number(state.details.age_limit.max) : undefined,
                },
            } : null
        };

        try {
            let result;
            if (postId) {
                result = await supabase.from('posts').update(payload).eq('id', postId);
            } else {
                result = await supabase.from('posts').insert(payload);
            }
            if (result.error) throw result.error;
            navigate('/admin/posts');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (pageLoading || !state) {
        return <div className="p-8 text-center text-admin-light">Loading form...</div>;
    }

    return (
        <div className="bg-admin-card-bg rounded-2xl shadow-2xl w-full border border-admin-card-border">
            <form onSubmit={handleSubmit}>
                <header className="p-6 border-b border-admin-card-border flex justify-between items-center">
                    <h2 className="text-xl font-bold text-admin-heading">{postId ? 'Edit' : 'Create'} Post</h2>
                    <Link to="/admin/posts" className="text-sm font-semibold text-admin-light hover:text-admin-heading">Cancel</Link>
                </header>
                <main className="p-8 space-y-6 max-h-[calc(100vh-20rem)] overflow-y-auto">
                    <Fieldset legend="Basic Information">
                        <Input type="text" placeholder="Title" required value={state.title} onChange={e => handleChange('title', e.target.value)} />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input type="date" required value={state.post_date} onChange={e => handleChange('post_date', e.target.value)} />
                            <Select required value={state.category} onChange={e => handleChange('category', e.target.value)}>
                                {POST_CATEGORIES.map(cat => <option key={cat} value={cat}>{formatCategory(cat)}</option>)}
                            </Select>
                        </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select required value={state.jurisdiction} onChange={e => handleChange('jurisdiction', e.target.value)}>
                                {JURISDICTIONS.map(j => <option key={j} value={j}>{formatCategory(j)}</option>)}
                            </Select>
                            <Select required={state.jurisdiction === 'state'} disabled={state.jurisdiction !== 'state'} value={state.state || ''} onChange={e => handleChange('state', e.target.value)} className="disabled:opacity-50 disabled:cursor-not-allowed">
                                <option value="" disabled>Select a state...</option>
                                {indianStates.map(s => <option key={s} value={s}>{s}</option>)}
                            </Select>
                        </div>
                        <Input type="text" placeholder="Exam Name (e.g., SSC CGL, UPSC)" value={state.exam_name || ''} onChange={e => handleChange('exam_name', e.target.value)} />
                    </Fieldset>
                    
                    {state.category === 'latest_jobs' && (
                      <>
                        <Fieldset legend="Detailed Information">
                            <Input type="text" placeholder="Total Vacancy" value={state.details?.total_vacancy || ''} onChange={e => handleChange('details.total_vacancy', e.target.value)} />
                            <Textarea placeholder="Post Description / Summary" value={state.description || ''} onChange={e => handleChange('description', e.target.value)} rows={3} />
                            <Textarea placeholder="Eligibility Details" value={state.details?.eligibility || ''} onChange={e => handleChange('details.eligibility', e.target.value)} rows={4} />
                            <Textarea placeholder="Vacancy Details" value={state.details?.vacancy_details || ''} onChange={e => handleChange('details.vacancy_details', e.target.value)} rows={4} />
                        </Fieldset>
                        
                        <Fieldset legend="Important Dates">
                             <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div><label className="text-xs text-admin-light">Application Start</label><Input type="date" value={state.details?.important_dates?.application_start || ''} onChange={e => handleChange('details.important_dates.application_start', e.target.value)} /></div>
                                <div><label className="text-xs text-admin-light">Last Date</label><Input type="date" value={state.details?.important_dates?.last_date || ''} onChange={e => handleChange('details.important_dates.last_date', e.target.value)} /></div>
                                <div><label className="text-xs text-admin-light">Payment Last Date</label><Input type="date" value={state.details?.important_dates?.payment_last_date || ''} onChange={e => handleChange('details.important_dates.payment_last_date', e.target.value)} /></div>
                                <div><label className="text-xs text-admin-light">Exam Date</label><Input type="date" value={state.details?.important_dates?.exam_date || ''} onChange={e => handleChange('details.important_dates.exam_date', e.target.value)} /></div>
                             </div>
                        </Fieldset>

                        <Fieldset legend="Fees & Age Limit">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Input placeholder="Fees (General)" value={state.details?.fees?.general || ''} onChange={e => handleChange('details.fees.general', e.target.value)} />
                                <Input placeholder="Fees (OBC)" value={state.details?.fees?.obc || ''} onChange={e => handleChange('details.fees.obc', e.target.value)} />
                                <Input placeholder="Fees (SC/ST)" value={state.details?.fees?.sc_st || ''} onChange={e => handleChange('details.fees.sc_st', e.target.value)} />
                            </div>
                            <Input placeholder="Fee Notes (e.g., payment modes)" value={state.details?.fees?.notes || ''} onChange={e => handleChange('details.fees.notes', e.target.value)} />
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Input type="number" placeholder="Min Age" value={state.details?.age_limit?.min || ''} onChange={e => handleChange('details.age_limit.min', e.target.value)} />
                                <Input type="number" placeholder="Max Age" value={state.details?.age_limit?.max || ''} onChange={e => handleChange('details.age_limit.max', e.target.value)} />
                                <div><label className="text-xs text-admin-light">Age as on</label><Input type="date" value={state.details?.age_limit?.as_on || ''} onChange={e => handleChange('details.age_limit.as_on', e.target.value)} /></div>
                            </div>
                            <Input placeholder="Age Relaxation Notes" value={state.details?.age_limit?.relaxation || ''} onChange={e => handleChange('details.age_limit.relaxation', e.target.value)} />
                        </Fieldset>
                      </>
                    )}
                    
                    <Fieldset legend="Links & Services">
                        <Input type="url" placeholder="Official Website / Link URL" required value={state.link_url} onChange={e => handleChange('link_url', e.target.value)} />
                        <Input type="url" placeholder="Tutorial Video URL (YouTube)" value={state.tutorial_video_url || ''} onChange={e => handleChange('tutorial_video_url', e.target.value)} />
                        <Input type="url" placeholder="Instagram URL" value={state.instagram_url || ''} onChange={e => handleChange('instagram_url', e.target.value)} />
                        <Select value={state.related_service_id || ''} onChange={e => handleChange('related_service_id', e.target.value)}>
                            <option value="">No Related Booking Service</option>
                            {bookableServices.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </Select>
                    </Fieldset>
                </main>
                <footer className="p-4 bg-admin-main-bg/50 border-t border-admin-card-border flex-shrink-0 flex justify-end items-center gap-3">
                    {error && <p className="text-red-400 text-sm mr-auto">{error}</p>}
                    <Link to="/admin/posts" className="px-5 py-2.5 bg-admin-light/20 text-admin-heading font-semibold rounded-lg hover:bg-admin-light/30 transition">Cancel</Link>
                    <button type="submit" disabled={isSaving} className="px-5 py-2.5 bg-admin-accent text-white font-semibold rounded-lg hover:brightness-110 disabled:bg-slate-400 transition">
                        {isSaving ? 'Saving...' : 'Save Post'}
                    </button>
                </footer>
            </form>
        </div>
    );
};

export default AdminPostFormPage;