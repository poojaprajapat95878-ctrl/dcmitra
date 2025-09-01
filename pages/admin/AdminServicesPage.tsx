import React, { useState, useContext, useEffect, useReducer, useRef, useMemo } from 'react';
import { supabase } from '../../supabaseClient';
import { Service, BookingConfig, FormField, DocumentRequirement, DownloadableDocument } from '../../types';
import { ServiceContext } from '../../context/ServiceContext';
import { Json } from '../../database.types';
import lottie from 'lottie-web';

const placeholderSvgUrl = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='1.5' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5' /%3E%3C/svg%3E";

// --- Form Reducer for complex state in modal ---
type FormState = Omit<Service, 'id' | 'subServices'>;
type FormAction = 
    | { type: 'SET_FIELD'; field: keyof FormState; value: any }
    | { type: 'ADD_FORM_FIELD' }
    | { type: 'REMOVE_FORM_FIELD'; index: number }
    | { type: 'UPDATE_FORM_FIELD'; index: number; field: keyof FormField; value: any }
    | { type: 'ADD_DOC_REQ' }
    | { type: 'REMOVE_DOC_REQ'; index: number }
    | { type: 'UPDATE_DOC_REQ'; index: number; field: keyof DocumentRequirement; value: any }
    | { type: 'ADD_DOWNLOAD_DOC' }
    | { type: 'REMOVE_DOWNLOAD_DOC'; index: number }
    | { type: 'UPDATE_DOWNLOAD_DOC'; index: number; field: keyof DownloadableDocument; value: any };

function formReducer(state: FormState, action: FormAction): FormState {
    const newState = { ...state, booking_config: { ...state.booking_config, form_fields: [...(state.booking_config?.form_fields || [])], document_requirements: [...(state.booking_config?.document_requirements || [])], downloadable_documents: [...(state.booking_config?.downloadable_documents || [])] }};
    const { form_fields, document_requirements, downloadable_documents } = newState.booking_config!;

    switch (action.type) {
        case 'SET_FIELD': return { ...state, [action.field]: action.value };
        case 'ADD_FORM_FIELD':
            form_fields.push({ id: `field_${Date.now()}`, label: '', type: 'text', required: false });
            return newState;
        case 'REMOVE_FORM_FIELD':
            form_fields.splice(action.index, 1);
            return newState;
        case 'UPDATE_FORM_FIELD': {
            const { index, field, value } = action;
            const newFieldData = { ...form_fields[index] };

            if (['minLength', 'maxLength', 'min', 'max'].includes(field)) {
                 // @ts-ignore
                newFieldData[field] = value === '' ? undefined : Number(value);
            } else {
                 // @ts-ignore
                newFieldData[field] = value;
            }
            form_fields[index] = newFieldData;
            return newState;
        }
        case 'ADD_DOC_REQ':
            document_requirements.push({ id: `doc_${Date.now()}`, name: '', description: '' });
            return newState;
        case 'REMOVE_DOC_REQ':
            document_requirements.splice(action.index, 1);
            return newState;
        case 'UPDATE_DOC_REQ':
            document_requirements[action.index] = { ...document_requirements[action.index], [action.field]: action.value };
            return newState;
        case 'ADD_DOWNLOAD_DOC':
            downloadable_documents.push({ name: '', description: '', url: '' });
            return newState;
        case 'REMOVE_DOWNLOAD_DOC':
            downloadable_documents.splice(action.index, 1);
            return newState;
        case 'UPDATE_DOWNLOAD_DOC':
            downloadable_documents[action.index] = { ...downloadable_documents[action.index], [action.field]: action.value };
            return newState;
        default: return state;
    }
}

// --- ServiceFormPanel Component (Replaces Modal) ---
const ServiceFormPanel: React.FC<{
    service?: Service | null;
    parentId?: number | null;
    allServices: Service[];
    onClose: () => void;
    onSave: () => void;
}> = ({ service, parentId, allServices, onClose, onSave }) => {
    
    const [state, dispatch] = useReducer(formReducer, { service, parentId }, (initArgs) => {
        const { service, parentId } = initArgs;
        return {
            name: service?.name || '',
            description: service?.description || '',
            icon_url: service?.icon_url || null,
            parent_id: service ? service.parent_id : parentId,
            is_featured: service?.is_featured || false,
            display_order: service?.display_order || 0,
            is_bookable: service?.is_bookable || false,
            booking_config: service?.booking_config || { form_fields: [], document_requirements: [], downloadable_documents: [] },
            price: service?.price ?? null,
        };
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [activeConfigTab, setActiveConfigTab] = useState<'form' | 'docs' | 'downloads'>('form');

    const [iconFile, setIconFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(state.icon_url);
    const [previewJson, setPreviewJson] = useState<object | null>(null);
    const lottiePreviewContainer = useRef<HTMLDivElement>(null);
    const [openInstructions, setOpenInstructions] = useState<Record<string, boolean>>({});


    useEffect(() => {
        if (previewJson && lottiePreviewContainer.current) {
            const container = lottiePreviewContainer.current;
            container.innerHTML = '';
            const anim = lottie.loadAnimation({
                container: container,
                renderer: 'svg',
                loop: true,
                autoplay: true,
                animationData: previewJson,
            });
            return () => anim.destroy();
        }
    }, [previewJson]);


    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setIconFile(file);
    
            if (file.type === 'application/json' || file.name.endsWith('.json')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const json = JSON.parse(event.target?.result as string);
                        setPreviewJson(json);
                        setPreviewUrl(null); // Clear image preview
                    } catch (err) {
                        console.error("Failed to parse Lottie JSON", err);
                        setPreviewJson(null);
                        setError("Invalid JSON file.");
                    }
                };
                reader.readAsText(file);
            } else { // It's an image
                setPreviewUrl(URL.createObjectURL(file));
                setPreviewJson(null); // Clear JSON preview
            }
        }
    };
    
    const convertToDirectDownloadLink = (url: string): string => {
      if (!url) return '';

      try {
        // Dropbox: Ensure dl=1 for direct download
        if (url.includes('dropbox.com')) {
          const urlObj = new URL(url);
          urlObj.searchParams.set('dl', '1');
          return urlObj.toString();
        }

        // OneDrive: Convert common share links to direct download links
        if (url.includes('1drv.ms') || url.includes('onedrive.live.com')) {
          if (url.includes('redir?')) {
              return url.replace('redir?', 'download?');
          }
          // For other links, append &download=1. Use URL object to handle existing query params.
          const urlObj = new URL(url);
          urlObj.searchParams.set('download', '1');
          return urlObj.toString();
        }
      } catch (e) {
        console.warn("Could not parse URL, returning original:", url, e);
        return url; // If URL is malformed, return it as is.
      }
      
      // If not a recognized cloud storage link, return it as is.
      return url;
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        let finalIconUrl = state.icon_url;

        try {
            if (iconFile) {
                if (service && service.icon_url) {
                    try {
                        const oldFilePath = new URL(service.icon_url).pathname.split('/service-icons/')[1];
                        if (oldFilePath) {
                            await supabase.storage.from('service-icons').remove([oldFilePath]);
                        }
                    } catch (e) {
                        console.warn("Could not parse or delete old icon, continuing.", e);
                    }
                }

                const fileExt = iconFile.name.split('.').pop();
                const newFilePath = `public/${Date.now()}.${fileExt}`;
                const { error: uploadError } = await supabase.storage.from('service-icons').upload(newFilePath, iconFile);
                if (uploadError) throw new Error(`Icon upload failed: ${uploadError.message}`);

                const { data: urlData } = supabase.storage.from('service-icons').getPublicUrl(newFilePath);
                finalIconUrl = urlData.publicUrl;
            }

            // Create a modifiable copy of the booking config
            const finalBookingConfig = state.is_bookable && state.booking_config 
                ? JSON.parse(JSON.stringify(state.booking_config)) 
                : null;

            // Convert downloadable document URLs before saving
            if (finalBookingConfig?.downloadable_documents) {
                finalBookingConfig.downloadable_documents = finalBookingConfig.downloadable_documents.map((doc: DownloadableDocument) => ({
                    ...doc,
                    url: convertToDirectDownloadLink(doc.url),
                }));
            }


            const serviceData = {
                name: state.name,
                description: state.description,
                icon_url: finalIconUrl,
                parent_id: state.parent_id,
                is_featured: state.is_featured,
                display_order: state.display_order,
                is_bookable: state.is_bookable,
                booking_config: finalBookingConfig ? (finalBookingConfig as unknown as Json) : null,
                price: state.price,
            };

            let result;
            if (service) {
                result = await supabase.from('services').update(serviceData).eq('id', service.id);
            } else {
                result = await supabase.from('services').insert([serviceData]);
            }
            if (result.error) throw result.error;
            onSave();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    
    const flatServices: {id: number, name: string, level: number}[] = [];
    const generateFlatList = (services: Service[], level: number) => {
        services.forEach(s => {
            flatServices.push({ id: s.id, name: s.name, level: level });
            if (s.subServices) {
                generateFlatList(s.subServices, level + 1);
            }
        });
    };
    generateFlatList(allServices, 0);

    const ValidationInput: React.FC<{type: 'number' | 'text', placeholder: string, value: any, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void}> = (props) => (
        <input {...props} className="w-full p-2 bg-admin-main-bg border border-admin-card-border rounded text-sm text-admin-light placeholder:text-admin-light/50" />
    );

    return (
        <div className="animate-fade-in">
            <header className="flex justify-between items-start mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-admin-heading">{service ? 'Edit' : 'Add'} Service</h2>
                    <p className="text-admin-light">Manage service details and booking configuration.</p>
                </div>
                <button onClick={onClose} className="flex items-center gap-2 text-sm font-semibold text-admin-light hover:text-admin-heading transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    Back to Services
                </button>
            </header>
            <div className="bg-admin-card-bg border border-admin-card-border rounded-xl shadow-lg w-full max-w-4xl mx-auto">
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-6">
                        {/* General Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" placeholder="Service Name" value={state.name} onChange={e => dispatch({type: 'SET_FIELD', field: 'name', value: e.target.value})} required className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg focus:ring-2 focus:ring-admin-accent focus:border-admin-accent transition" />
                            <input type="number" placeholder="Display Order" value={state.display_order} onChange={e => dispatch({type: 'SET_FIELD', field: 'display_order', value: Number(e.target.value)})} required className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg focus:ring-2 focus:ring-admin-accent focus:border-admin-accent transition" />
                        </div>
                        <textarea placeholder="Description" value={state.description || ''} onChange={e => dispatch({type: 'SET_FIELD', field: 'description', value: e.target.value})} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg min-h-[80px] focus:ring-2 focus:ring-admin-accent focus:border-admin-accent transition"></textarea>
                        
                        <div>
                            <label className="block text-sm font-semibold text-admin-light mb-2">Service Icon (.svg, .png, .webp, .json)</label>
                            <div className="flex items-center gap-4 p-3 bg-admin-main-bg border border-admin-card-border rounded-lg">
                                <div className="w-16 h-16 rounded-lg object-cover bg-admin-main-bg/50 flex items-center justify-center overflow-hidden">
                                    {previewJson ? (
                                        <div ref={lottiePreviewContainer} className="w-full h-full" />
                                    ) : (
                                        <img 
                                            src={previewUrl || placeholderSvgUrl} 
                                            alt="Icon preview" 
                                            onError={(e) => (e.currentTarget.src = placeholderSvgUrl)}
                                        />
                                    )}
                                </div>
                                <input 
                                    type="file" 
                                    accept="image/*,.svg,.json"
                                    onChange={handleFileChange}
                                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-admin-accent/20 file:text-admin-accent hover:file:bg-admin-accent/30"
                                />
                            </div>
                        </div>

                        <select value={state.parent_id || ''} onChange={e => dispatch({type: 'SET_FIELD', field: 'parent_id', value: Number(e.target.value) || null})} className="w-full p-3 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg focus:ring-2 focus:ring-admin-accent focus:border-admin-accent transition">
                            <option value="">None (Top-Level Service)</option>
                            {flatServices.filter(s => s.id !== service?.id).map(s => <option key={s.id} value={s.id}>{'--'.repeat(s.level)} {s.name}</option>)}
                        </select>
                        
                        <div className="flex items-center gap-4 pt-4 border-t border-admin-card-border">
                             <label className="flex items-center gap-3 font-semibold text-admin-heading"><input type="checkbox" checked={state.is_bookable} onChange={e => dispatch({type: 'SET_FIELD', field: 'is_bookable', value: e.target.checked})} className="w-5 h-5 accent-admin-accent rounded"/> Is Bookable</label>
                        </div>

                        {/* Pricing */}
                         {state.is_bookable && (
                            <div>
                                <label className="text-sm font-semibold text-admin-light">Price (₹)</label>
                                <input 
                                    type="number" 
                                    placeholder="e.g., 50 or 0 for FREE" 
                                    value={state.price ?? ''} 
                                    onChange={e => dispatch({type: 'SET_FIELD', field: 'price', value: e.target.value ? Number(e.target.value) : null})} 
                                    step="0.01"
                                    min="0"
                                    className="w-full mt-1 p-2 bg-admin-main-bg text-admin-heading border border-admin-card-border rounded-lg focus:ring-2 focus:ring-admin-accent focus:border-admin-accent transition"
                                />
                            </div>
                        )}

                        {/* Dynamic Booking Config */}
                        {state.is_bookable && (
                            <div className="p-4 bg-admin-main-bg rounded-lg space-y-4 border border-admin-card-border">
                                <h3 className="font-bold text-admin-heading">Booking Configuration</h3>
                                <div className="flex gap-2 border-b border-admin-card-border">
                                    <button type="button" onClick={() => setActiveConfigTab('form')} className={`px-4 py-2 font-semibold text-sm rounded-t-lg transition-colors ${activeConfigTab === 'form' ? 'bg-admin-card-bg text-admin-accent border-b-0' : 'text-admin-light border-b border-transparent'}`}>Form Fields</button>
                                    <button type="button" onClick={() => setActiveConfigTab('docs')} className={`px-4 py-2 font-semibold text-sm rounded-t-lg transition-colors ${activeConfigTab === 'docs' ? 'bg-admin-card-bg text-admin-accent border-b-0' : 'text-admin-light border-b border-transparent'}`}>Documents</button>
                                    <button type="button" onClick={() => setActiveConfigTab('downloads')} className={`px-4 py-2 font-semibold text-sm rounded-t-lg transition-colors ${activeConfigTab === 'downloads' ? 'bg-admin-card-bg text-admin-accent border-b-0' : 'text-admin-light border-b border-transparent'}`}>Downloads</button>
                                </div>
                                
                                {activeConfigTab === 'form' && <div className="space-y-3">
                                    {(state.booking_config?.form_fields || []).map((field, index) => (
                                        <div key={field.id} className="p-2 bg-admin-main-bg/50 rounded-md animate-list-item-in space-y-2">
                                            <div className="grid grid-cols-[1fr,1fr,1fr,auto] gap-2">
                                                <input value={field.label} onChange={e => dispatch({type:'UPDATE_FORM_FIELD', index, field: 'label', value: e.target.value})} placeholder="Label" className="p-2 bg-admin-main-bg text-admin-light border border-admin-card-border rounded text-sm focus:ring-1 focus:ring-admin-accent focus:border-admin-accent transition" />
                                                <input value={field.id} onChange={e => dispatch({type:'UPDATE_FORM_FIELD', index, field: 'id', value: e.target.value})} placeholder="Field ID (no spaces)" className="p-2 bg-admin-main-bg text-admin-light border border-admin-card-border rounded text-sm focus:ring-1 focus:ring-admin-accent focus:border-admin-accent transition" />
                                                <select value={field.type} onChange={e => dispatch({type:'UPDATE_FORM_FIELD', index, field: 'type', value: e.target.value})} className="p-2 bg-admin-main-bg text-admin-light border border-admin-card-border rounded text-sm focus:ring-1 focus:ring-admin-accent focus:border-admin-accent transition">
                                                    <option value="text">Text</option><option value="email">Email</option><option value="date">Date</option><option value="tel">Phone</option><option value="number">Number</option>
                                                </select>
                                                <div className="flex items-center gap-2 text-admin-light">
                                                  <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={field.required} onChange={e => dispatch({type:'UPDATE_FORM_FIELD', index, field: 'required', value: e.target.checked})} className="accent-admin-accent" /> Req.</label>
                                                  <button type="button" onClick={() => dispatch({type: 'REMOVE_FORM_FIELD', index})} className="text-red-500 hover:text-red-400 p-1 font-bold">&times;</button>
                                                </div>
                                            </div>
                                            {(field.type === 'text' || field.type === 'tel') && (
                                                <div className="grid grid-cols-2 gap-2 pl-4 pt-1">
                                                    <ValidationInput type="number" placeholder="Min Length" value={field.minLength ?? ''} onChange={e => dispatch({type: 'UPDATE_FORM_FIELD', index, field: 'minLength', value: e.target.value})} />
                                                    <ValidationInput type="number" placeholder="Max Length" value={field.maxLength ?? ''} onChange={e => dispatch({type: 'UPDATE_FORM_FIELD', index, field: 'maxLength', value: e.target.value})} />
                                                </div>
                                            )}
                                            {field.type === 'number' && (
                                                <div className="grid grid-cols-2 gap-2 pl-4 pt-1">
                                                    <ValidationInput type="number" placeholder="Min Value" value={field.min ?? ''} onChange={e => dispatch({type: 'UPDATE_FORM_FIELD', index, field: 'min', value: e.target.value})} />
                                                    <ValidationInput type="number" placeholder="Max Value" value={field.max ?? ''} onChange={e => dispatch({type: 'UPDATE_FORM_FIELD', index, field: 'max', value: e.target.value})} />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    <button type="button" onClick={() => dispatch({type: 'ADD_FORM_FIELD'})} className="text-sm font-semibold text-admin-accent hover:brightness-125">+ Add Form Field</button>
                                </div>}

                                {activeConfigTab === 'docs' && <div className="space-y-3">
                                    {(state.booking_config?.document_requirements || []).map((doc, index) => {
                                        const isInstructionsOpen = !!openInstructions[doc.id];
                                        return (
                                            <div key={doc.id} className="p-3 bg-admin-main-bg/50 rounded-lg animate-list-item-in space-y-2 transition-all">
                                                <div className="grid grid-cols-[1fr,1fr,auto,auto] items-center gap-2">
                                                    <input value={doc.name} onChange={e => dispatch({type:'UPDATE_DOC_REQ', index, field: 'name', value: e.target.value})} placeholder="Document Name" className="p-2 bg-admin-main-bg text-admin-light border border-admin-card-border rounded text-sm" />
                                                    <input value={doc.description} onChange={e => dispatch({type:'UPDATE_DOC_REQ', index, field: 'description', value: e.target.value})} placeholder="Description" className="p-2 bg-admin-main-bg text-admin-light border border-admin-card-border rounded text-sm" />
                                                    <button type="button" onClick={() => setOpenInstructions(prev => ({...prev, [doc.id]: !prev[doc.id]}))} className="p-2 text-admin-light hover:text-admin-accent rounded-full hover:bg-admin-main-bg" title="Additional Options">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.532 1.532 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.532 1.532 0 01-.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" /></svg>
                                                    </button>
                                                    <button type="button" onClick={() => dispatch({type: 'REMOVE_DOC_REQ', index})} className="text-red-500 hover:text-red-400 p-1 text-xl font-bold rounded-full" title="Remove">&times;</button>
                                                </div>
                                                {isInstructionsOpen && (
                                                    <div className="pl-2 pt-3 border-t border-admin-card-border/50 space-y-3 animate-fade-in">
                                                        <textarea 
                                                            value={doc.instructions || ''} 
                                                            onChange={e => dispatch({type:'UPDATE_DOC_REQ', index, field: 'instructions', value: e.target.value})}
                                                            placeholder="Provide specific instructions for the user (e.g., must be self-attested)."
                                                            rows={2}
                                                            className="w-full p-2 bg-admin-main-bg text-admin-light border border-admin-card-border rounded text-sm"
                                                        />
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <input
                                                                type="number"
                                                                value={doc.img_width || ''}
                                                                onChange={e => dispatch({type:'UPDATE_DOC_REQ', index, field: 'img_width', value: e.target.value ? Number(e.target.value) : null})}
                                                                placeholder="Required Width (px)"
                                                                className="w-full p-2 bg-admin-main-bg text-admin-light border border-admin-card-border rounded text-sm"
                                                            />
                                                            <input
                                                                type="number"
                                                                value={doc.img_height || ''}
                                                                onChange={e => dispatch({type:'UPDATE_DOC_REQ', index, field: 'img_height', value: e.target.value ? Number(e.target.value) : null})}
                                                                placeholder="Required Height (px)"
                                                                className="w-full p-2 bg-admin-main-bg text-admin-light border border-admin-card-border rounded text-sm"
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                    <button type="button" onClick={() => dispatch({type: 'ADD_DOC_REQ'})} className="text-sm font-semibold text-admin-accent hover:brightness-125">+ Add Document Requirement</button>
                                </div>}

                                {activeConfigTab === 'downloads' && <div className="space-y-3">
                                    {(state.booking_config?.downloadable_documents || []).map((doc, index) => (
                                        <div key={index} className="p-2 bg-admin-main-bg/50 rounded-md animate-list-item-in space-y-2">
                                             <div className="grid grid-cols-[1fr,auto] gap-2">
                                                 <input value={doc.name} onChange={e => dispatch({type:'UPDATE_DOWNLOAD_DOC', index, field: 'name', value: e.target.value})} placeholder="Document Name" className="p-2 bg-admin-main-bg text-admin-light border border-admin-card-border rounded text-sm focus:ring-1 focus:ring-admin-accent focus:border-admin-accent transition" />
                                                 <button type="button" onClick={() => dispatch({type: 'REMOVE_DOWNLOAD_DOC', index})} className="text-red-500 hover:text-red-400 p-1 font-bold">&times;</button>
                                             </div>
                                             <input value={doc.description} onChange={e => dispatch({type:'UPDATE_DOWNLOAD_DOC', index, field: 'description', value: e.target.value})} placeholder="Description" className="w-full p-2 bg-admin-main-bg text-admin-light border border-admin-card-border rounded text-sm focus:ring-1 focus:ring-admin-accent focus:border-admin-accent transition" />
                                             <input value={doc.url} onChange={e => dispatch({type:'UPDATE_DOWNLOAD_DOC', index, field: 'url', value: e.target.value})} placeholder="Dropbox or OneDrive Share URL" className="w-full p-2 bg-admin-main-bg text-admin-light border border-admin-card-border rounded text-sm focus:ring-1 focus:ring-admin-accent focus:border-admin-accent transition" />
                                        </div>
                                    ))}
                                     <button type="button" onClick={() => dispatch({type: 'ADD_DOWNLOAD_DOC'})} className="text-sm font-semibold text-admin-accent hover:brightness-125">+ Add Downloadable Document</button>
                                </div>}
                            </div>
                        )}
                    </div>
                    <div className="p-4 border-t border-admin-card-border bg-admin-main-bg/50 rounded-b-xl flex justify-end gap-3">
                        {error && <p className="text-red-500 text-sm mr-auto self-center">{error}</p>}
                        <button type="button" onClick={onClose} className="px-5 py-2.5 bg-admin-light/20 text-admin-heading font-semibold rounded-lg hover:bg-admin-light/30 transition">Cancel</button>
                        <button type="submit" disabled={loading} className="px-5 py-2.5 bg-admin-accent text-white font-semibold rounded-lg hover:brightness-110 disabled:bg-slate-400 transition shadow-md hover:shadow-lg shadow-admin-accent/30">
                            {loading ? 'Saving...' : 'Save Service'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const ServiceCategoryCard: React.FC<{ service: Service; onClick: () => void; }> = ({ service, onClick }) => {
    return (
        <div onClick={onClick} className="bg-admin-card-bg rounded-xl shadow-sm border border-admin-card-border p-4 flex flex-col items-center justify-center text-center cursor-pointer group hover:border-admin-accent hover:-translate-y-1 transition-all duration-300">
            <div className="w-16 h-16 rounded-lg bg-admin-main-bg flex items-center justify-center p-2 mb-3">
                <img src={service.icon_url || placeholderSvgUrl} alt={service.name} onError={(e) => (e.currentTarget.src = placeholderSvgUrl)} className="w-full h-full object-contain" />
            </div>
            <h3 className="font-bold text-admin-heading">{service.name}</h3>
            <p className="text-xs text-admin-light">{service.subServices?.length || 0} sub-services</p>
        </div>
    );
};

const SubServiceListItem: React.FC<{ service: Service; onEdit: () => void; onAddSub: () => void; onNavigate: () => void; }> = ({ service, onEdit, onAddSub, onNavigate }) => {
    const isCategory = service.subServices && service.subServices.length > 0;
    
    return (
        <div className="flex items-center p-3 rounded-lg hover:bg-admin-main-bg/50 group">
            <img src={service.icon_url || placeholderSvgUrl} alt={service.name} className="w-10 h-10 object-contain rounded-md bg-admin-main-bg flex-shrink-0" onError={(e) => (e.currentTarget.src = placeholderSvgUrl)} />
            <div className="ml-4 flex-grow">
                <p className="font-semibold text-admin-heading">{service.name}</p>
                <div className="flex items-center gap-4 text-xs text-admin-light">
                    {service.is_bookable 
                        ? <span className="font-bold text-emerald-400">₹{service.price ?? 0}</span>
                        : <span className="text-purple-400 font-medium">Category</span>
                    }
                    {isCategory && <span>{service.subServices?.length} children</span>}
                </div>
            </div>
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {isCategory && <button onClick={onNavigate} className="text-sm font-semibold text-cyan-500 hover:underline">View</button>}
                <button onClick={onAddSub} className="text-sm font-semibold text-admin-accent hover:underline">Add Sub</button>
                <button onClick={onEdit} className="text-sm font-semibold text-admin-purple hover:underline">Edit</button>
            </div>
        </div>
    );
};

// --- Main Page Component ---
const AdminServicesPage: React.FC = () => {
    const { allServices, loading: serviceLoading, refetchServices } = useContext(ServiceContext);
    const [editingState, setEditingState] = useState<{ service: Service | null; parentId: number | null } | null>(null);
    const [currentParent, setCurrentParent] = useState<Service | null>(null);

    const openForm = (service: Service | null = null, parentId: number | null = null) => {
        setEditingState({ service, parentId });
    };

    const closeForm = () => {
        setEditingState(null);
    };

    const handleSave = () => {
        refetchServices();
        closeForm();
    };

    const topLevelCategories = useMemo(() => allServices.filter(s => !s.parent_id && !s.is_bookable), [allServices]);
    const subServices = useMemo(() => currentParent?.subServices || [], [currentParent]);

    if (editingState) {
        return <ServiceFormPanel
            service={editingState.service}
            parentId={editingState.parentId}
            allServices={allServices}
            onClose={closeForm}
            onSave={handleSave}
        />;
    }
    
    // Sub-service View
    if (currentParent) {
        return (
            <div className="bg-admin-card-bg p-6 rounded-xl shadow-sm border border-admin-card-border animate-fade-in">
                <div className="flex justify-between items-center mb-6 pb-6 border-b border-admin-card-border">
                    <div className="flex items-center gap-3">
                         <button onClick={() => setCurrentParent(null)} className="p-2 rounded-full hover:bg-admin-main-bg transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-admin-light" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                        </button>
                        <h2 className="text-xl font-bold text-admin-heading">Services in "{currentParent.name}"</h2>
                    </div>
                    <button onClick={() => openForm(null, currentParent.id)} className="px-4 py-2 bg-admin-accent text-white font-bold rounded-lg shadow-sm hover:bg-admin-accent/90 transition-all text-sm">
                        Add Service
                    </button>
                </div>
                <div className="divide-y divide-admin-card-border">
                    {subServices.map(sub => (
                        <SubServiceListItem 
                            key={sub.id} 
                            service={sub} 
                            onEdit={() => openForm(sub, sub.parent_id)} 
                            onAddSub={() => openForm(null, sub.id)}
                            onNavigate={() => setCurrentParent(sub)}
                        />
                    ))}
                </div>
            </div>
        );
    }

    // Top-level View
    return (
        <div className="animate-fade-in">
             <div className="flex justify-between items-center mb-6">
                 <h2 className="text-xl font-bold text-admin-heading">Service Categories</h2>
                 <button onClick={() => openForm()} className="px-4 py-2 bg-admin-accent text-white font-bold rounded-lg shadow-sm hover:bg-admin-accent/90 transition-all text-sm">
                    Add Top-Level Category
                </button>
            </div>
            {serviceLoading ? (
                 <div className="p-10 text-center text-admin-light">Loading services...</div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {topLevelCategories.map(service => (
                        <ServiceCategoryCard 
                            key={service.id}
                            service={service}
                            onClick={() => setCurrentParent(service)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminServicesPage;