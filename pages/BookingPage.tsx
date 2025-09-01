

import React, { useState, useContext, useMemo, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { findServiceById, getBreadcrumbs } from '../serviceHelper';
import Breadcrumb from '../components/Breadcrumb';
import DocumentUploader from '../components/DocumentUploader';
import { ServiceContext } from '../context/ServiceContext';
import { useAuth } from '../context/AuthContext';
import { FormField, Coupon, DownloadableDocument } from '../types';
import { supabase } from '../supabaseClient';

const { useParams, Link, useSearchParams } = ReactRouterDOM as any;

// --- New Downloadable Documents Component ---
const DownloadableDocuments: React.FC<{
  documents: DownloadableDocument[];
}> = ({ documents }) => {

  return (
    <div className="mb-10">
      <div className="p-8 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/50 rounded-2xl">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-6">Required Forms & Downloads</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 -mt-4">
          Please download and prepare these documents. You may need to fill them out and upload them in the next step.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {documents.map((doc, index) => {
            return (
              <div key={index} className="bg-white dark:bg-slate-700/50 p-5 rounded-xl border border-slate-200/80 dark:border-slate-700 flex flex-col items-start gap-3">
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 h-12 w-12 flex items-center justify-center bg-cyan-100 dark:bg-cyan-900/50 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-600 dark:text-cyan-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-bold text-slate-800 dark:text-slate-200 truncate">{doc.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{doc.description}</p>
                  </div>
                </div>
                <a
                  href={doc.url}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full mt-2 text-center px-4 py-2 text-sm font-semibold text-white bg-slate-700 hover:bg-slate-800 dark:bg-slate-600 dark:hover:bg-slate-500 transition-colors rounded-lg shadow"
                >
                  Download
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};


// Dynamic Form Component, now lives inside BookingPage
const DynamicUserDetailsForm: React.FC<{
  fields: FormField[];
  onDetailsSubmit: (details: Record<string, any>) => void;
}> = ({ fields, onDetailsSubmit }) => {
  const [formData, setFormData] = useState<Record<string, any>>({});
  
  const handleInputChange = (id: string, value: string) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onDetailsSubmit(formData);
  };
  
  const isFormValid = fields.every(field => !field.required || (formData[field.id] && formData[field.id] !== ''));

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="p-8 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/50 rounded-2xl">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-6">Applicant Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fields.map(field => (
            <div key={field.id}>
              <label htmlFor={field.id} className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">
                  {field.label} {field.required && <span className="text-red-500">*</span>}
              </label>
              <input
                type={field.type}
                id={field.id}
                value={formData[field.id] || ''}
                onChange={(e) => handleInputChange(field.id, e.target.value)}
                required={field.required}
                minLength={field.minLength}
                maxLength={field.maxLength}
                min={field.min}
                max={field.max}
                className="w-full px-4 py-2.5 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition dark:text-slate-100"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="text-center pt-4">
        <button
          type="submit"
          disabled={!isFormValid}
          className="w-full sm:w-auto px-12 py-3 text-base font-bold text-white bg-cyan-500 rounded-xl shadow-lg hover:shadow-xl hover:bg-cyan-600 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed disabled:shadow-none focus:outline-none focus:ring-4 focus:ring-cyan-300 transition-all duration-300 ease-in-out transform hover:-translate-y-1 disabled:transform-none"
        >
          Save & Proceed to Upload
        </button>
      </div>
    </form>
  );
};


const BookingPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [userDetails, setUserDetails] = useState<Record<string, any> | null>(null);
  const [searchParams] = useSearchParams();
  
  const params = useParams();
  const { allServices, loading: servicesLoading } = useContext(ServiceContext);
  
  const serviceId = Number(params.serviceId);

  // Coupon State
  const [couponCode, setCouponCode] = useState(searchParams.get('coupon') || '');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const { service, breadcrumbs } = useMemo(() => {
    if (servicesLoading || !serviceId) return { service: null, breadcrumbs: [] };
    const foundService = findServiceById(allServices, serviceId);
    const crumbs = getBreadcrumbs(allServices, serviceId);
    return { service: foundService, breadcrumbs: crumbs };
  }, [allServices, serviceId, servicesLoading]);
  
  const originalPrice = useMemo(() => service?.price || 0, [service]);

  const { finalPrice, discountAmount } = useMemo(() => {
      if (!appliedCoupon) return { finalPrice: originalPrice, discountAmount: 0 };
      
      let discount = 0;
      if (appliedCoupon.discount_type === 'fixed_amount') {
          discount = appliedCoupon.discount_value;
      } else if (appliedCoupon.discount_type === 'percentage') {
          discount = (originalPrice * appliedCoupon.discount_value) / 100;
          if (appliedCoupon.max_discount && discount > appliedCoupon.max_discount) {
              discount = appliedCoupon.max_discount;
          }
      }
      
      const newFinalPrice = Math.max(0, originalPrice - discount);
      return { finalPrice: newFinalPrice, discountAmount: originalPrice - newFinalPrice };

  }, [originalPrice, appliedCoupon]);

  const handleApplyCoupon = async () => {
      if (!couponCode.trim() || !service) return;
      setCouponLoading(true);
      setCouponError(null);
      setAppliedCoupon(null);

      try {
          const { data, error } = await supabase
              .from('coupons')
              .select('*')
              .eq('code', couponCode.trim().toUpperCase())
              .single();
          
          if (error || !data) throw new Error('Invalid coupon code.');
          
          const coupon = data as Coupon;

          // --- Validate Coupon ---
          if (!coupon.is_active) throw new Error('This coupon is no longer active.');
          if (coupon.valid_until && new Date(coupon.valid_until) < new Date()) throw new Error('This coupon has expired.');
          if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) throw new Error('This coupon has reached its usage limit.');
          if (originalPrice < coupon.min_purchase_amount) throw new Error(`Minimum purchase of ₹${coupon.min_purchase_amount} required.`);
          if (coupon.applicable_services && !coupon.applicable_services.includes(service.id)) {
              throw new Error('This coupon is not valid for the selected service.');
          }

          setAppliedCoupon(coupon);

      } catch (err: any) {
          setCouponError(err.message);
      } finally {
          setCouponLoading(false);
      }
  };

  // Auto-apply coupon from URL on load
  useEffect(() => {
    if (couponCode) {
        handleApplyCoupon();
    }
  }, [service]); // Run when service is loaded

  const handleDetailsSubmit = (details: Record<string, any>) => {
    setUserDetails(details);
    setCurrentStep(2);
    window.scrollTo(0, 0);
  };

  if (servicesLoading) {
    return <div className="text-center p-10">Loading...</div>;
  }
  
  if (!service || !service.is_bookable || !service.booking_config) {
    return (
      <div className="text-center p-10 bg-white dark:bg-slate-800 rounded-2xl shadow-lg">
        <h2 className="text-2xl font-bold">Booking Not Available</h2>
        <p className="text-slate-500 mt-2">This service does not have a booking process defined.</p>
        <Link to="/" className="mt-6 inline-block px-6 py-2 text-white bg-cyan-500 rounded-lg hover:bg-cyan-600">Go to Homepage</Link>
      </div>
    );
  }
  
  const buttonLabel = finalPrice === 0 ? 'Complete Booking' : 'Proceed to Payment';

  const downloadableDocuments = service?.booking_config?.downloadable_documents;

  return (
    <div>
      <Breadcrumb crumbs={breadcrumbs} />
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-10 rounded-2xl shadow-xl border border-slate-200/50 dark:border-slate-800/50">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-200 tracking-tight">
            Complete Your Booking for {service.name}
          </h2>
           {service.price != null && (
              <div className="mt-4">
                  {discountAmount > 0 ? (
                      <div className="inline-flex items-baseline justify-center gap-3">
                          <span className="text-2xl font-bold text-slate-400 line-through">₹{originalPrice.toFixed(2)}</span>
                          <span className="text-4xl font-black tracking-tighter bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                              ₹{finalPrice.toFixed(2)}
                          </span>
                      </div>
                  ) : (
                      <div className="inline-block text-4xl font-black tracking-tighter bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                          Total: ₹{originalPrice.toFixed(2)}
                      </div>
                  )}
              </div>
           )}
          <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl mx-auto">
             {currentStep === 2
              ? `Step 2: Please upload the required documents to ${buttonLabel.toLowerCase()}.`
              : `Step 1: Fill in applicant details and apply coupons before proceeding.`}
          </p>
        </div>
        
        {currentStep === 1 && (
            <>
                {downloadableDocuments && downloadableDocuments.length > 0 && (
                    <DownloadableDocuments documents={downloadableDocuments} />
                )}

                <DynamicUserDetailsForm 
                    fields={service.booking_config.form_fields} 
                    onDetailsSubmit={handleDetailsSubmit} 
                />
                 {/* Coupon Section */}
                <div className="max-w-md mx-auto mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex gap-2">
                        <input 
                            type="text"
                            placeholder="Enter Coupon Code"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                           className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition dark:text-slate-100"
                        />
                        <button onClick={handleApplyCoupon} disabled={couponLoading} className="px-5 py-2.5 text-sm font-bold text-white bg-slate-700 dark:bg-slate-600 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-500 disabled:bg-slate-400 transition">
                            {couponLoading ? '...' : 'Apply'}
                        </button>
                    </div>
                    {couponError && <p className="text-red-500 text-sm mt-2">{couponError}</p>}
                    {appliedCoupon && <p className="text-green-600 dark:text-green-400 text-sm mt-2">Success! Coupon "{appliedCoupon.code}" applied.</p>}
                </div>
            </>
        )}

        {currentStep === 2 && userDetails && (
          <DocumentUploader 
            documentRequirements={service.booking_config.document_requirements} 
            service={service}
            userDetails={userDetails}
            finalPrice={finalPrice}
            originalPrice={originalPrice}
            discountAmount={discountAmount}
            couponCode={appliedCoupon?.code || null}
          />
        )}
      </div>
    </div>
  );
};

export default BookingPage;