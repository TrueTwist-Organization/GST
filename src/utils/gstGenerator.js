/**
 * Generates GSTR-1 and GSTR-3B JSON data from raw invoice records.
 * 
 * Expected invoice object structure:
 * {
 *   supplier_gstin: string,
 *   buyer_gstin: string | null,
 *   invoice_no: string,
 *   invoice_date: string (DD-MM-YYYY),
 *   taxable_value: number,
 *   cgst: number,
 *   sgst: number,
 *   igst: number,
 *   hsn: string,
 *   place_of_supply: string (2-digit state code),
 *   invoice_type: 'sale' | 'purchase'
 * }
 */

export const generateGstReturns = (invoices, companyGstin, taxPeriod) => {
  const sales = invoices.filter(inv => inv.invoice_type === 'sale');
  const purchases = invoices.filter(inv => inv.invoice_type === 'purchase');

  // --- STEP 1: Classify for GSTR-1 ---
  const b2b = [];
  const b2cl = [];
  const b2cs = [];
  
  const b2csMap = {};
  const hsnMap = {};

  sales.forEach(inv => {
    const isInterstate = (inv.igst && inv.igst > 0);
    const taxAmt = (inv.cgst || 0) + (inv.sgst || 0) + (inv.igst || 0);
    const totalVal = (inv.taxable_value || 0) + taxAmt;
    const rt = (inv.taxable_value > 0) ? Number(((taxAmt / inv.taxable_value) * 100).toFixed(2)) : 0; 

    // --- STEP 2: HSN Grouping ---
    const hsnCode = inv.hsn || '0000';
    if (!hsnMap[hsnCode]) {
      hsnMap[hsnCode] = { num: Object.keys(hsnMap).length + 1, hsn_sc: hsnCode, txval: 0, camt: 0, samt: 0, iamt: 0, csamt: 0, val: 0 };
    }
    hsnMap[hsnCode].txval += inv.taxable_value || 0;
    hsnMap[hsnCode].camt += inv.cgst || 0;
    hsnMap[hsnCode].samt += inv.sgst || 0;
    hsnMap[hsnCode].iamt += inv.igst || 0;
    hsnMap[hsnCode].val += totalVal;

    // --- Classification ---
    if (inv.buyer_gstin && inv.buyer_gstin.trim() !== '') {
      // B2B Logic
      let receiver = b2b.find(r => r.ctin === inv.buyer_gstin);
      if (!receiver) {
        receiver = { ctin: inv.buyer_gstin, inv: [] };
        b2b.push(receiver);
      }
      
      receiver.inv.push({
        inum: inv.invoice_no,
        idt: inv.invoice_date,
        val: Number(totalVal.toFixed(2)),
        pos: inv.place_of_supply,
        rchrg: "N",
        inv_typ: "R",
        itms: [{
          num: 1,
          itm_det: {
            txval: Number((inv.taxable_value || 0).toFixed(2)),
            rt: rt,
            camt: Number((inv.cgst || 0).toFixed(2)),
            samt: Number((inv.sgst || 0).toFixed(2)),
            iamt: Number((inv.igst || 0).toFixed(2)),
            csamt: 0
          }
        }]
      });
    } else if (!inv.buyer_gstin && inv.taxable_value > 250000 && isInterstate) {
      // B2CL Logic
      let posGroup = b2cl.find(p => p.pos === inv.place_of_supply);
      if (!posGroup) {
        posGroup = { pos: inv.place_of_supply, inv: [] };
        b2cl.push(posGroup);
      }
      
      posGroup.inv.push({
        inum: inv.invoice_no,
        idt: inv.invoice_date,
        val: Number(totalVal.toFixed(2)),
        itms: [{
          num: 1,
          itm_det: {
            txval: Number((inv.taxable_value || 0).toFixed(2)),
            rt: rt,
            iamt: Number((inv.igst || 0).toFixed(2)),
            csamt: 0
          }
        }]
      });
    } else {
      // B2CS Logic
      const key = `${inv.place_of_supply}_${rt}`;
      if (!b2csMap[key]) {
        b2csMap[key] = {
          pos: inv.place_of_supply,
          typ: 'OE',
          rt: rt,
          txval: 0,
          camt: 0,
          samt: 0,
          iamt: 0,
          csamt: 0
        };
      }
      b2csMap[key].txval += inv.taxable_value || 0;
      b2csMap[key].camt += inv.cgst || 0;
      b2csMap[key].samt += inv.sgst || 0;
      b2csMap[key].iamt += inv.igst || 0;
    }
  });

  // Convert Maps to Arrays and fix decimals
  Object.values(b2csMap).forEach(val => {
    if (val.txval > 0) {
      b2cs.push({
        pos: val.pos, typ: val.typ, rt: val.rt,
        txval: Number(val.txval.toFixed(2)),
        camt: Number(val.camt.toFixed(2)),
        samt: Number(val.samt.toFixed(2)),
        iamt: Number(val.iamt.toFixed(2)),
        csamt: 0
      });
    }
  });
  
  const hsnData = {
    data: Object.values(hsnMap).filter(val => val.txval > 0).map((v, i) => ({
      num: i + 1,
      hsn_sc: v.hsn_sc,
      val: Number(v.val.toFixed(2)),
      txval: Number(v.txval.toFixed(2)),
      camt: Number(v.camt.toFixed(2)),
      samt: Number(v.samt.toFixed(2)),
      iamt: Number(v.iamt.toFixed(2)),
      csamt: 0
    }))
  };

  // --- STEP 3: Build GSTR-1 JSON ---
  const gstr1 = {
    gstin: companyGstin,
    fp: taxPeriod, // e.g. "042026"
    gt: 0,
    cur_gt: 0,
    version: "GST3.0.4",
    hash: "hash_placeholder",
    b2b: b2b.length ? b2b : undefined,
    b2cl: b2cl.length ? b2cl : undefined,
    b2cs: b2cs.length ? b2cs : undefined,
    hsn: hsnData.data.length ? hsnData : undefined
  };

  // Clean undefined keys
  Object.keys(gstr1).forEach(k => gstr1[k] === undefined && delete gstr1[k]);

  // --- STEP 4: Build GSTR-3B Totals ---
  const outward = { txval: 0, iamt: 0, camt: 0, samt: 0, csamt: 0 };
  sales.forEach(inv => {
    outward.txval += inv.taxable_value || 0;
    outward.iamt += inv.igst || 0;
    outward.camt += inv.cgst || 0;
    outward.samt += inv.sgst || 0;
  });

  const itc = { iamt: 0, camt: 0, samt: 0, csamt: 0 };
  purchases.forEach(inv => {
    itc.iamt += inv.igst || 0;
    itc.camt += inv.cgst || 0;
    itc.samt += inv.sgst || 0;
  });

  const gstr3b = {
    gstin: companyGstin,
    ret_period: taxPeriod,
    sup_details: {
      osup_det: {
        txval: Number(outward.txval.toFixed(2)),
        iamt: Number(outward.iamt.toFixed(2)),
        camt: Number(outward.camt.toFixed(2)),
        samt: Number(outward.samt.toFixed(2)),
        csamt: 0
      },
      osup_zero: { txval: 0, iamt: 0, csamt: 0 },
      osup_nil_exmp: { txval: 0 },
      isup_rev: { txval: 0, iamt: 0, camt: 0, samt: 0, csamt: 0 },
      osup_nongst: { txval: 0 }
    },
    itc_elg: {
      itc_avl: [
        { ty: "IMPG", iamt: 0, csamt: 0 },
        { ty: "IMPS", iamt: 0, csamt: 0 },
        { ty: "ISRC", iamt: 0, camt: 0, samt: 0, csamt: 0 },
        { ty: "ISD", iamt: 0, camt: 0, samt: 0, csamt: 0 },
        { ty: "OTH", iamt: Number(itc.iamt.toFixed(2)), camt: Number(itc.camt.toFixed(2)), samt: Number(itc.samt.toFixed(2)), csamt: 0 }
      ],
      itc_rev: [
        { ty: "RUL", iamt: 0, camt: 0, samt: 0, csamt: 0 },
        { ty: "OTH", iamt: 0, camt: 0, samt: 0, csamt: 0 }
      ],
      itc_net: {
        iamt: Number(itc.iamt.toFixed(2)),
        camt: Number(itc.camt.toFixed(2)),
        samt: Number(itc.samt.toFixed(2)),
        csamt: 0
      },
      itc_inelg: [
        { ty: "RUL", iamt: 0, camt: 0, samt: 0, csamt: 0 },
        { ty: "OTH", iamt: 0, camt: 0, samt: 0, csamt: 0 }
      ]
    }
  };

  return { gstr1, gstr3b };
};

/**
 * STEP 5: Browser utility to file return and trigger JSON downloads
 */
export const handleFileReturnClick = async (fetchInvoicesFromDB, companyGstin, taxPeriod) => {
  try {
    // 1. Fetch real DB records
    const invoices = await fetchInvoicesFromDB();
    
    // 2 & 3 & 4. Apply rules & Generate JSONs
    const { gstr1, gstr3b } = generateGstReturns(invoices, companyGstin, taxPeriod);
    
    // 5. Provide downloadable files
    const downloadJson = (data, filename) => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };

    downloadJson(gstr1, `GSTR1_${companyGstin}_${taxPeriod}.json`);
    
    setTimeout(() => {
      downloadJson(gstr3b, `GSTR3B_${companyGstin}_${taxPeriod}.json`);
    }, 500); // slight delay to ensure browser doesn't block multiple downloads

    return { success: true, gstr1, gstr3b };
  } catch (error) {
    console.error("Failed to generate GST returns:", error);
    return { success: false, error: error.message };
  }
};
