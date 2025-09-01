# Admin Panel & Database Setup SQL

-- =============================================================================
-- 
--                             CRITICAL WARNING
--
--    THIS SCRIPT IS DESTRUCTIVE AND WILL ERASE ALL DATA IN YOUR DATABASE.
--
--    - DO NOT run this script on a production database with live user data
--      unless you intend to completely reset it to a clean, default state.
--
--    - This script is intended for:
--      1. Initial setup of a new, empty Supabase project.
--      2. Completely resetting a development or staging environment.
--
--    - Running this script will DELETE all services, bookings, users (profiles),
--      settings, and any other data you have created.
--
--                       PROCEED WITH EXTREME CAUTION.
--
-- =============================================================================


-- IMPORTANT:
-- This is a complete, idempotent script to set up your Supabase database from scratch.
-- "Idempotent" means you can run it multiple times safely without causing errors.
-- It will completely reset your database tables to the latest schema required by the application.

-- -----------------------------------------------------------------------------
-- CRITICAL STEP 1: CREATE STORAGE BUCKETS (MANUAL & MANDATORY)
-- -----------------------------------------------------------------------------
-- Failure to complete these steps WILL result in "Bucket not found" errors in the app.
-- Please follow the detailed instructions in the `admin/buckets_setup.txt` file.
-- -----------------------------------------------------------------------------


-- -----------------------------------------------------------------------------
-- STEP 2: RUN THIS ENTIRE SQL SCRIPT
-- -----------------------------------------------------------------------------
-- Copy everything below this line and run it in your Supabase project's SQL Editor.
-- -----------------------------------------------------------------------------

-- 1. TABLES
-- Drop existing tables in reverse order of dependency to avoid foreign key errors.
-- CASCADE will automatically remove dependent objects like policies and triggers.
DROP TABLE IF EXISTS public.contact_messages CASCADE;
DROP TABLE IF EXISTS public.reviews CASCADE;
DROP TABLE IF EXISTS public.notifications CASCADE;
DROP TABLE IF EXISTS public.bookings CASCADE;
DROP TABLE IF EXISTS public.payment_gateways CASCADE;
DROP TABLE IF EXISTS public.promo_banners CASCADE;
DROP TABLE IF EXISTS public.coupons CASCADE;
DROP TABLE IF EXISTS public.settings CASCADE;
DROP TABLE IF EXISTS public.posts CASCADE;
DROP TABLE IF EXISTS public.services CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;


-- Recreate tables with the latest schema.
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  full_name TEXT,
  dob DATE,
  mobile_number TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user' NOT NULL,
  cod_enabled BOOLEAN DEFAULT false NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
COMMENT ON TABLE public.profiles IS 'Stores user-specific public data and application role.';

CREATE TABLE public.services (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  parent_id BIGINT REFERENCES services(id) ON DELETE CASCADE,
  is_featured BOOLEAN DEFAULT false NOT NULL,
  display_order INT DEFAULT 0 NOT NULL,
  is_bookable BOOLEAN DEFAULT false NOT NULL,
  booking_config JSONB,
  price NUMERIC(10, 2)
);
COMMENT ON TABLE public.services IS 'Stores all services. The booking_config field holds a JSON object with: { "form_fields": [...], "document_requirements": [...], "downloadable_documents": [...] }';


CREATE TABLE public.posts (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title TEXT NOT NULL,
  description TEXT,
  post_date DATE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('latest_jobs', 'admit_card', 'answer_key', 'result')),
  link_url TEXT NOT NULL,
  jurisdiction TEXT NOT NULL CHECK (jurisdiction IN ('center', 'state')),
  state TEXT,
  exam_name TEXT,
  details JSONB,
  related_service_id BIGINT REFERENCES services(id) ON DELETE SET NULL,
  tutorial_video_url TEXT,
  instagram_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
COMMENT ON TABLE public.posts IS 'Stores content for jobs, admit cards, etc. The details field holds a JSON object with rich information like fees, dates, eligibility.';


CREATE TABLE public.coupons (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  code TEXT UNIQUE NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed_amount')),
  discount_value NUMERIC(10, 2) NOT NULL,
  max_discount NUMERIC(10, 2), -- for percentage type
  min_purchase_amount NUMERIC(10, 2) DEFAULT 0 NOT NULL,
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  usage_limit INT,
  usage_count INT DEFAULT 0 NOT NULL,
  is_active BOOLEAN DEFAULT true NOT NULL,
  applicable_services BIGINT[], -- Array of service IDs. NULL or empty means all services.
  created_at TIMESTAMPTZ DEFAULT NOW()
);
COMMENT ON TABLE public.coupons IS 'Stores discount coupons for services.';


CREATE TABLE public.bookings (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    service_id BIGINT REFERENCES services(id) ON DELETE SET NULL,
    status TEXT DEFAULT 'Pending' NOT NULL,
    user_details JSONB,
    uploaded_files JSONB,
    proof_of_completion_files JSONB,
    admin_notes JSONB,
    user_messages JSONB,
    payment_method TEXT,
    payment_id TEXT,
    original_price NUMERIC(10, 2),
    coupon_code TEXT,
    discount_amount NUMERIC(10, 2),
    final_price NUMERIC(10, 2),
    review_submitted BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    completed_at TIMESTAMPTZ
);
COMMENT ON TABLE public.bookings IS 'Tracks all service bookings made by users.';

CREATE TABLE public.reviews (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    booking_id BIGINT UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE