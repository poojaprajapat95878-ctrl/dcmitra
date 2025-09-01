
import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';

// --- IMPORTANT ---
// These credentials are used to connect to your Supabase project.
// The Anon Key is publicly exposable and is secured by Supabase's Row Level Security (RLS).
const supabaseUrl = 'https://eqhoghvittwcrhkdcgkj.supabase.co'; // e.g., 'https://xyzabc.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVxaG9naHZpdHR3Y3Joa2RjZ2tqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIxNDQzMDUsImV4cCI6MjA2NzcyMDMwNX0.7TAXi7MsgDpMNXuN-xexFI2gCRm-jW9aSCFiivnlnTM'; // e.g., 'ey...'

// In a typical production workflow with a build step (like Vite or Next.js),
// these values would be stored in environment variables (e.g., process.env.VITE_SUPABASE_URL)
// to avoid committing them directly to version control.
if (supabaseUrl.includes('YOUR_SUPABASE_URL') || supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')) {
  const errorMessage = "Supabase credentials are not set. This is a configuration issue that needs to be resolved by the developer setting up the project. Please replace 'YOUR_SUPABASE_URL' and 'YOUR_SUPABASE_ANON_KEY' in supabaseClient.ts with your actual Supabase project credentials.";
  
  // Display a user-friendly error on the page itself to make it obvious.
  const root = document.getElementById('root');
  if (root) {
      root.innerHTML = `
        <div style="padding: 2rem; text-align: center; font-family: sans-serif; background-color: #fff5f5; border: 1px solid #fecaca; color: #991b1b; margin: 2rem; border-radius: 0.5rem;">
            <h1 style="font-size: 1.5rem; font-weight: bold;">Configuration Error</h1>
            <p style="margin-top: 1rem;">${errorMessage}</p>
        </div>
      `;
  }
  throw new Error(errorMessage);
}

// Explicitly providing the fetch implementation can help resolve intermittent "TypeError: Failed to fetch" errors
// that can occur due to environment-specific issues or problems with how dependencies are bundled.
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  global: {
    fetch: (...args: [input: RequestInfo | URL, init?: RequestInit]) => fetch(...args),
  },
});