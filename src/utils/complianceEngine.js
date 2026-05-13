/**
 * TaxPilot Indian Compliance Reminder Engine
 * 
 * Rules for GST, TDS, and Tax Compliance as per CBIC & ITD norms.
 */

export const generateComplianceData = (clientData) => {
  if (!clientData) return { reminders: [], risk_alerts: [], notices: [], checklist: [] };
  const {
    gstin,
    turnover = 0,
    filingFrequency = 'monthly',
    lastGstr1Date,
    lastGstr3bDate,
    gstr2bItc = 0,
    claimed3bItc = 0,
    tdsDeducted = 0,
    tdsChallanPaid = false,
    tan,
    notices = [],
    today = new Date().toISOString().split('T')[0]
  } = clientData;

  const results = {
    reminders: [],
    risk_alerts: [],
    notices: [],
    checklist: []
  };

  const currentDate = new Date(today);
  const dayOfMonth = currentDate.getDate();
  const month = currentDate.getMonth() + 1;
  const year = currentDate.getFullYear();

  // A) GST Return Reminders
  const isGstr1Filed = lastGstr1Date && lastGstr1Date.startsWith(`${year}-${String(month).padStart(2, '0')}`);
  const isGstr3bFiled = lastGstr3bDate && lastGstr3bDate.startsWith(`${year}-${String(month).padStart(2, '0')}`);

  // GSTR-1 logic (Due 11th)
  if (!isGstr1Filed) {
    if ([5, 8, 10, 11].includes(dayOfMonth)) {
      results.reminders.push({
        type: 'GST',
        title: 'GSTR-1 Filing Reminder',
        message: `Today is ${dayOfMonth}th. GSTR-1 due date (11th) is approaching. Please upload invoices.`,
        priority: dayOfMonth >= 10 ? 'High' : 'Medium'
      });
    }
  }

  // GSTR-3B logic (Due 20th)
  if (!isGstr3bFiled) {
    if ([14, 17, 19, 20].includes(dayOfMonth)) {
      results.reminders.push({
        type: 'GST',
        title: 'GSTR-3B Filing Reminder',
        message: `Today is ${dayOfMonth}th. GSTR-3B due date (20th) is approaching. Ensure tax payment.`,
        priority: dayOfMonth >= 19 ? 'High' : 'Medium'
      });
    }
  }

  if (isGstr1Filed && isGstr3bFiled) {
    results.reminders.push({
      type: 'STATUS',
      title: 'GST Compliant',
      message: 'All GST returns for this month have been filed.',
      priority: 'Low'
    });
  }

  // B) Detect ITC Mismatch
  if (gstr2bItc !== claimed3bItc && claimed3bItc > 0) {
    const diff = claimed3bItc - gstr2bItc;
    if (diff > 0) {
      results.risk_alerts.push({
        type: 'ITC_MISMATCH',
        title: 'Excess ITC Claimed',
        message: `Warning: Claimed ITC (₹${claimed3bItc}) exceeds GSTR-2B (₹${gstr2bItc}) by ₹${diff}. Potential ASMT-10 notice risk.`,
        severity: 'Critical'
      });
    }
  }

  // C) TDS Logic
  if (tdsDeducted > 0 && !tdsChallanPaid) {
    if ([3, 5, 6, 7].includes(dayOfMonth)) {
      results.reminders.push({
        type: 'TDS',
        title: 'TDS Challan Payment',
        message: `TDS Challan payment for previous month is due on 7th. Please pay ₹${tdsDeducted} immediately.`,
        priority: dayOfMonth >= 6 ? 'High' : 'Medium'
      });
    }
  }

  // TDS Return (Quarterly)
  const isQuarterEnd = [1, 4, 7, 10].includes(month) && dayOfMonth >= 1;
  if (isQuarterEnd) {
    results.checklist.push({
      task: 'Quarterly TDS Return (24Q/26Q)',
      status: 'Pending',
      deadline: '31st of this month'
    });
  }

  // D) Notice Tracking
  notices.forEach(notice => {
    const noticeDate = new Date(notice.date);
    const deadlineDate = new Date(notice.dueDate);
    const diffDays = Math.floor((currentDate - noticeDate) / (1000 * 86400));
    const daysToDeadline = Math.floor((deadlineDate - currentDate) / (1000 * 86400));

    if (notice.type === 'DRC-01') {
      if (diffDays % 3 === 0) {
        results.notices.push({
          code: 'DRC-01',
          title: 'Pre-Demand Notice Update',
          message: `Periodic reminder for DRC-01 response. Deadline: ${notice.dueDate}`,
          urgency: 'High'
        });
      }
    } else if (notice.type === 'ASMT-10') {
      if ([1, 3].includes(diffDays) || daysToDeadline === 2) {
        results.notices.push({
          code: 'ASMT-10',
          title: 'Scrutiny Notice Response',
          message: daysToDeadline === 2 ? 'CRITICAL: ASMT-10 response due in 2 days!' : 'Follow up required for ASMT-10 notice.',
          urgency: daysToDeadline <= 2 ? 'Critical' : 'High'
        });
      }
    } else if (notice.type === 'REG-03') {
      if ([2, 4].includes(diffDays) || daysToDeadline === 0) {
        results.notices.push({
          code: 'REG-03',
          title: 'Registration Query Response',
          message: daysToDeadline === 0 ? 'LAST DAY: Respond to REG-03 now or registration will be rejected.' : 'REG-03 response draft pending.',
          urgency: daysToDeadline === 0 ? 'Critical' : 'Medium'
        });
      }
    } else if (notice.type === 'RFD-08') {
      if (diffDays % 2 === 0) {
        results.notices.push({
          code: 'RFD-08',
          title: 'Refund Rejection Notice',
          message: 'Reply to RFD-08 required to prevent refund forfeiture.',
          urgency: 'High'
        });
      }
    }
  });

  // E) Risk Alerts
  // GST Cancellation Risk (Assuming we track missed returns in a history array)
  if (clientData.missedReturnsCount >= 2) {
    results.risk_alerts.push({
      type: 'CANCELLATION',
      title: 'GST Cancellation Warning',
      message: 'GSTR-3B has been missed for 2 consecutive months. Risk of Suo-moto cancellation of GSTIN by officer.',
      severity: 'Critical'
    });
  }

  // E-invoice Mandatory Alert (Threshold 5 Cr)
  if (turnover > 50000000) {
    results.risk_alerts.push({
      type: 'E_INVOICE',
      title: 'E-Invoice Mandatory',
      message: 'Your turnover exceeds ₹5 Cr. B2B E-Invoicing is mandatory from the next applicable date.',
      severity: 'Medium'
    });
  }

  // F) Checklist
  results.checklist.push({ task: 'Verify GSTR-2B vs Purchase Register', status: 'In Progress' });
  results.checklist.push({ task: 'Check E-way bill validity for active shipments', status: 'Regular' });
  if (tdsDeducted > 0) results.checklist.push({ task: 'Reconcile TDS with 26AS', status: 'Pending' });

  return results;
};
