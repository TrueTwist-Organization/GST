import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://bnnzkkntejnzecrsfgwh.supabase.co';
const supabaseAnonKey = 'sb_publishable_VGQ9a7t4-rsF6Ei6nFMTgA_u6_lLsJr';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  const { data, error } = await supabase.auth.signInWithPassword({ email: 'admin@taxpilot.in', password: 'Admin@123' });
  console.log('Error:', error?.message);
  console.log('Data:', data);
}
test();
