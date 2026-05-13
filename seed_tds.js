import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const sampleTds = [
  { deductee_name: 'Rohan Mehta', payment_type: 'Professional Fees', deductee_pan: 'ABCDE1234F', section: '194J', payment_amount: 150000, tds_rate: 10, tds_amount: 15000, status: 'Pending' },
  { deductee_name: 'Aakash Textiles', payment_type: 'Contractor Payment', deductee_pan: '', section: '194C', payment_amount: 50000, tds_rate: 20, tds_amount: 10000, status: 'Pending' },
  { deductee_name: 'Neha Sharma', payment_type: 'Salary (April)', deductee_pan: 'XYZDE5678G', section: '192', payment_amount: 85000, tds_rate: 0, tds_amount: 7200, status: 'Deposited' },
  { deductee_name: 'Reliance Ind.', payment_type: 'Rent Payment', deductee_pan: 'RELI12345H', section: '194I', payment_amount: 300000, tds_rate: 10, tds_amount: 30000, status: 'Deposited' },
  { deductee_name: 'Vikas Brokerage', payment_type: 'Commission', deductee_pan: 'VIKS98765B', section: '194H', payment_amount: 40000, tds_rate: 5, tds_amount: 2000, status: 'Pending' }
];

async function seed() {
  console.log("Seeding TDS data to Supabase...");
  const { data, error } = await supabase.from('tds_entries').insert(sampleTds);
  if (error) {
    console.error("Error inserting data. Does the 'tds_entries' table exist?");
    console.error(error.message);
  } else {
    console.log("Data inserted successfully!");
  }
}

seed();
