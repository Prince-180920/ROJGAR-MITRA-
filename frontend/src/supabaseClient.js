import { createClient } from '@supabase/supabase-js';


const supabaseUrl = 'https://ohfsaenvzlpgivieavyk.supabase.co';
const supabaseKey = 'TOMAR_SUPABASE_PUBLISHABLE_KEY_EKHANE_PASTE_KORO';

export const supabase = createClient(supabaseUrl, supabaseKey);