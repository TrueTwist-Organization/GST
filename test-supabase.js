import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://bnnzkkntejnzecrsfgwh.supabase.co';
const supabaseAnonKey = 'sb_publishable_VGQ9a7t4-rsF6Ei6nFMTgA_u6_lLsJr';
const supabase = createClient(supabaseUrl, supabaseAnonKey);
supabase.auth.getSession().then(console.log).catch(console.error);
