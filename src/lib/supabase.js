import { createClient } from '@supabase/supabase-js';

// Browser client: used only for login and file uploads.
// Importing this without the .env values throws an error.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
