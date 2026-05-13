// Utility to generate RPU-compatible TDS Return .txt file
export const generateTDSReturn = (transactions, quarter, formType = '26Q', deductorName = 'JINAL TECH SOLUTIONS', deductorTan = 'MUMB12345C') => {
  // Constants for Deductor
  const DEDUCTOR_TAN = deductorTan;
  const DEDUCTOR_NAME = deductorName;
  const ADDRESS = '123 Tech Park, Mumbai';
  const FY = '2025-26';

  // Helper to format dates
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
  };

  // 1. FILTER QUARTER-WISE
  const quarterMonths = {
    'Q1': [3, 4, 5], // Apr-Jun (0-indexed: 3 is April)
    'Q2': [6, 7, 8], // Jul-Sep
    'Q3': [9, 10, 11], // Oct-Dec
    'Q4': [0, 1, 2] // Jan-Mar
  };
  
  const filteredTxns = transactions; // For MVP, we process all provided transactions assuming they are pre-filtered, or we can filter them here if we had payment dates in DB

  // 2 & 4. GROUP BY CHALLAN
  // We need challan details. In our DB we have `payment_date`, `status`. Let's mock challan details if missing.
  const challanGroups = {};
  
  filteredTxns.forEach((txn, index) => {
    // Generate a pseudo-challan if not deposited yet, or use real one
    const bsr = txn.bsr_code || '1234567';
    const cDate = txn.challan_date || '07-05-2026';
    const cSerial = txn.challan_serial_no || String(1000 + index).padStart(5, '0');
    const key = `${bsr}_${cDate}_${cSerial}`;

    if (!challanGroups[key]) {
      challanGroups[key] = {
        bsr,
        cDate,
        cSerial,
        totalTds: 0,
        deductees: []
      };
    }
    
    challanGroups[key].totalTds += Number(txn.tds_amount || txn.tds || 0);
    challanGroups[key].deductees.push(txn);
  });

  // 3. BUILD OUTPUT
  let lines = [];

  // File Header
  lines.push(`FH|${DEDUCTOR_TAN}|${DEDUCTOR_NAME}|${ADDRESS}|${FY}|${quarter}`);
  
  // Batch Header
  lines.push(`BH|1|${formType}|${DEDUCTOR_TAN}|${FY}|${quarter}`);

  let challanCount = 1;
  let deducteeCount = 1;

  for (const key in challanGroups) {
    const cg = challanGroups[key];
    
    // Challan Details (CD)
    lines.push(`CD|${challanCount}|${cg.bsr}|${cg.cDate}|${cg.cSerial}|${cg.totalTds}`);
    
    // Deductee Details (DD)
    cg.deductees.forEach(d => {
      const pan = (d.deductee_pan || d.pan || 'PANNOTAVBL').toUpperCase();
      const name = d.deductee_name || d.name || 'UNKNOWN';
      const section = d.section || d.sec || '194J';
      const pDate = formatDate(d.payment_date) || '15-04-2026'; // Default if missing
      const amt = Number(d.payment_amount || d.amt || 0);
      const tds = Number(d.tds_amount || d.tds || 0);
      const rate = Number(d.tds_rate || d.rate || 0);

      lines.push(`DD|${challanCount}|${deducteeCount}|${pan}|${name}|${section}|${pDate}|${amt}|${tds}|${rate}`);
      deducteeCount++;
    });
    
    challanCount++;
  }

  // 5. CREATE AND DOWNLOAD .TXT
  const fileContent = lines.join('\n');
  const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `TDS_${formType}_${quarter}_${DEDUCTOR_TAN}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
