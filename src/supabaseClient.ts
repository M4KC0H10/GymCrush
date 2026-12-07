import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://goudxxsakjdghrgmxghs.supabase.co';
const supabaseKey = 'sb_publishable_tovUflWmrHyz8pCKPAbkKA_kJ9y5HUO';

export const supabase = createClient(supabaseUrl, supabaseKey);