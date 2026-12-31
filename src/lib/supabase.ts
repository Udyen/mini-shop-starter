import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** Null until .env.local has both public Supabase values. */
export const supabase =
  url && publishableKey
    ? createClient(url, publishableKey, {
        // Email links return with ?code= instead of using the # part, which holds our page addresses.
        auth: { flowType: 'pkce' },
      })
    : null
