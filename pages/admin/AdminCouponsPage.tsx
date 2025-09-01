import React, { useState, useEffect, useCallback, useContext } from 'react';
import { supabase } from '../../supabaseClient';
import { Coupon, Service } from '../../types';
import { ServiceContext } from '../../context/ServiceContext';
import { flattenServices } from '../../serviceHelper';
import { Json } from '../../database.types';

// TODO: A more sophisticated multi-select component could be used here
const MultiSelectServices: React.FC<{
    selected: number[];
    onChange: (selected: number[]) => void;
}> = ({ selected, onChange }) => {
    const { allServices } = useContext(ServiceContext);
    const flatServices = flattenServices(allServices);

    const handleSelect = (id: number) => {
        if (selected.includes(id)) {
            onChange(selected.filter(s => s !== id));
        } else {
            onChange([...selected, id]);
        }
    };
    
    return (
        <div className="h-48 overflow-y-auto bg-admin-main-bg border border-admin-card-border rounded-lg p-2 space-y-1">
            {flatServices.map(s => (
                <label key={s.id} className="flex items-center gap-2 p-2 rounded hover:bg-admin-card-bg cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={selected.includes(s.id)}
                        onChange={() => handleSelect(s.id)}
                        className="w-4 h-4 accent-admin-accent rounded"
                    />
                    <span className="text-sm text-admin-heading">{s.name}</span>
                </label>
            ))}
        </div>
    );
};


const CouponFormModal: React.FC<{
    coupon: Partial<Coupon> | null;
    onClose: () => void;
    onSave: () => void;
}> = ({ coupon, onClose, onSave }) => {
    const [formState, setFormState] = useState({
        code: coupon?.code || '',
        discount_type: coupon?.discount_type || 'percentage',
        discount_value: coupon?.discount_value || 0,
        max_discount: coupon?.max_discount || null,
        min_purchase_amount: coupon?.min_purchase_amount || 0,
        valid_from: coupon?.valid_from ? new Date(coupon.valid_from).toISOString().substring(0, 16) : '',
        valid_until: coupon?.valid_until ? new Date(coupon.valid_until).toISOString().substring(0, 16) : '',
        usage_limit: coupon?.usage_limit || null,
        is_active: coupon?.is_active ?? true,
        applicable_services: coupon?.applicable_services || [],
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (field: keyof typeof formState, value: any) => {
        setFormState(prev => ({...prev, [field]: value}));
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        const payload = {
            ...formState,
            code: formState.code.toUpperCase().trim(),
            max_discount: formState.discount_type === 'percentage' ? formState.max_discount : null,
            valid_from: formState.valid_from ? new Date(formState.valid_from).toISOString() : null,
            valid_until: formState.valid_until ? new Date(formState.valid_until).toISOString() : null,
            applicable_services: formState.applicable_services.length > 0 ? formState.applicable_services : null,
        };

        try {
            let result;
            if (coupon?.id) {
                result = await supabase.from('coupons').update(payload).eq('id', coupon.id);
            } else {
                result = await supabase.from('coupons').insert(payload);
            }
            if (result.error) throw result.error;
            onSave();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    
    return (
         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-start z-50 p-4 pt-16 sm:pt-24 animate-fade-in" onClick={onClose}>
            <div className="bg-admin-card-bg rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit} className="flex flex-col h-full">
                    <header className="p-6 border-b border-admin-card-border flex-shrink-0">
                        <h2 className="text-xl font-bold text-admin-heading">{coupon?.id ? 'Edit' : 'Create'} Coupon</h2>
                    </header>
                    <main className="flex-1 overflow-y-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <input type="text" placeholder="Coupon Code (e.g., SUMMER20)" required value={formState.code} onChange={e => handleChange('code', e.target.value)} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg" />
                            <select value={formState.discount_type} onChange={e => handleChange('discount_type', e.target.value)} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg">
                                <option value="percentage">Percentage</option>
                                <option value="fixed_amount">Fixed Amount</option>
                            </select>
                            <input type="number" placeholder="Discount Value" required value={formState.discount_value} onChange={e => handleChange('discount_value', Number(e.target.value))} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg" />
                            {formState.discount_type === 'percentage' && <input type="number" placeholder="Max Discount (Optional)" value={formState.max_discount || ''} onChange={e => handleChange('max_discount', Number(e.target.value) || null)} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg" />}
                            <input type="number" placeholder="Min Purchase Amount" value={formState.min_purchase_amount} onChange={e => handleChange('min_purchase_amount', Number(e.target.value))} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg" />
                            <input type="datetime-local" placeholder="Valid From" value={formState.valid_from} onChange={e => handleChange('valid_from', e.target.value)} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg" />
                            <input type="datetime-local" placeholder="Valid Until" value={formState.valid_until} onChange={e => handleChange('valid_until', e.target.value)} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg" />
                            <input type="number" placeholder="Usage Limit (Optional)" value={formState.usage_limit || ''} onChange={e => handleChange('usage_limit', Number(e.target.value) || null)} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg" />
                            <label className="flex items-center gap-2 p-3 bg-admin-main-bg border border-admin-card-border rounded-lg"><input type="checkbox" checked={formState.is_active} onChange={e => handleChange('is_active', e.target.checked)} className="w-5 h-5 accent-admin-accent rounded"/> Is Active</label>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-admin-light mb-2">Applicable Services (leave empty for all)</label>
                            <MultiSelectServices selected={formState.applicable_services} onChange={s => handleChange('applicable_services', s)} />
                        </div>
                    </main>
                     <footer className="p-4 bg-admin-main-bg/50 border-t border-admin-card-border flex-shrink-0 flex justify-end items-center gap-3">
                        {error && <p className="text-red-400 text-sm mr-auto">{error}</p>}
                        <button type="button" onClick={onClose} className="px-5 py-2.5 bg-admin-light/20 text-admin-heading font-semibold rounded-lg hover:bg-admin-light/30 transition">Cancel</button>
                        <button type="submit" disabled={loading} className="px-5 py-2.5 bg-admin-accent text-white font-semibold rounded-lg hover:brightness-110 disabled:bg-slate-400 transition">
                            {loading ? 'Saving...' : 'Save Coupon'}
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    );
};


const AdminCouponsPage: React.FC = () => {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);

    const fetchCoupons = useCallback(async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
            if (error) throw error;
            setCoupons(data as Coupon[]);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCoupons();
    }, [fetchCoupons]);
    
    const openModal = (coupon: Coupon | null = null) => {
        setSelectedCoupon(coupon);
        setIsModalOpen(true);
    };
    
    const closeModal = () => setIsModalOpen(false);

    const handleSave = () => {
        fetchCoupons();
        closeModal();
    };

    return (
        <div className="bg-admin-card-bg p-6 rounded-xl shadow-sm border border-admin-card-border">
             <div className="flex justify-between items-center mb-6 pb-6 border-b border-admin-card-border">
                 <h2 className="text-xl font-bold text-admin-heading">Manage Coupons</h2>
                 <button onClick={() => openModal()} className="px-4 py-2 bg-admin-accent text-white font-bold rounded-lg shadow-sm hover:bg-admin-accent/90 transition-all text-sm">
                    Create Coupon
                </button>
            </div>

            {error && <p className="text-red-400 p-3 bg-red-500/10 rounded-lg">{error}</p>}

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                     <thead className="text-admin-light">
                        <tr>
                            <th className="p-3 font-semibold">Code</th>
                            <th className="p-3 font-semibold">Discount</th>
                            <th className="p-3 font-semibold">Usage</th>
                            <th className="p-3 font-semibold">Status</th>
                            <th className="p-3"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-admin-card-border">
                        {loading ? <tr><td colSpan={5} className="p-6 text-center text-admin-light">Loading...</td></tr> : 
                        coupons.map(c => (
                            <tr key={c.id} className="hover:bg-admin-main-bg">
                                <td className="p-3 font-mono text-admin-accent">{c.code}</td>
                                <td className="p-3 text-admin-heading">{c.discount_type === 'percentage' ? `${c.discount_value}%` : `₹${c.discount_value}`}</td>
                                <td className="p-3 text-admin-light">{c.usage_count} / {c.usage_limit || '∞'}</td>
                                <td className="p-3">
                                     <span className={`px-2 py-1 text-xs font-semibold rounded-full ${c.is_active ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 text-slate-300'}`}>
                                        {c.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="p-3 text-right"><button onClick={() => openModal(c)} className="font-semibold text-admin-accent hover:underline">Edit</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && <CouponFormModal coupon={selectedCoupon} onClose={closeModal} onSave={handleSave} />}
        </div>
    );
};

export default AdminCouponsPage;