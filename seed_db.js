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

const sampleInvoices = [
  { invoice_type: 'sale', buyer_gstin: '27AAGFF2194N1Z1', invoice_no: 'INV-1001', invoice_date: '15-04-2026', taxable_value: 50000, cgst: 4500, sgst: 4500, igst: 0, hsn: '998311', place_of_supply: '27' },
  { invoice_type: 'sale', buyer_gstin: null, invoice_no: 'INV-1002', invoice_date: '16-04-2026', taxable_value: 300000, cgst: 0, sgst: 0, igst: 54000, hsn: '998312', place_of_supply: '07' },
  { invoice_type: 'sale', buyer_gstin: null, invoice_no: 'INV-1003', invoice_date: '17-04-2026', taxable_value: 15000, cgst: 1350, sgst: 1350, igst: 0, hsn: '998313', place_of_supply: '27' },
  { invoice_type: 'purchase', buyer_gstin: '27ABCDE1234F1Z5', invoice_no: 'PUR-550', invoice_date: '10-04-2026', taxable_value: 20000, cgst: 1800, sgst: 1800, igst: 0, hsn: '8517', place_of_supply: '27' }
];

async function seed() {
  console.log("Seeding data to Supabase...");
  const { data, error } = await supabase.from('invoices').insert(sampleInvoices);
  if (error) {
    console.error("Error inserting data. Does the 'invoices' table exist with correct columns?");
    console.error(error.message);
  } else {
    console.log("Data inserted successfully!");
  }
}

seed();
