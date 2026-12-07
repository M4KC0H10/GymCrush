import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://goudxxsakjdghrgmxghs.supabase.co';
const supabaseKey = 'sb_publishable_tovUFlWmHyZ8pCKPAbKKA_kj9y5HUO';

export const supabase = createClient(supabaseUrl, supabaseKey);