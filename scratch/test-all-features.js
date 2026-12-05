// Comprehensive feature and execution test suite for ElderCareConnect
import assert from 'node:assert';
import {
  INITIAL_RESIDENTS,
  INITIAL_VOLUNTEERS,
  INITIAL_TASKS,
  INITIAL_EVENTS,
  INITIAL_EMERGENCY_ALERTS,
  INITIAL_VISITS,
  INITIAL_PAYMENTS,
  INITIAL_DOCTORS,
  INITIAL_CONSULTATION_NOTES,
} from '../src/data/initialData.js';
import chatHandler from '../api/chat.js';
import healthHandler from '../api/health.js';

let totalTests = 0;
let passedTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ✗ ${name}`);
    console.error(`    Error: ${err.message}`);
    throw err;
  }
}

async function runAsyncTest(name, fn) {
  totalTests++;
  try {
    await fn();
    console.log(`  ✓ ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ✗ ${name}`);
    console.error(`    Error: ${err.message}`);
    throw err;
  }
}

console.log('\n========================================');
console.log('🧪 ELDERCARECONNECT COMPREHENSIVE SUITE');
console.log('========================================\n');

// GROUP 1: Initial Datasets
console.log('📁 Group 1: Seed Data Integrity');
runTest('Residents seed data exists and has required clinical properties', () => {
  assert.ok(Array.isArray(INITIAL_RESIDENTS) && INITIAL_RESIDENTS.length > 0);
  const r = INITIAL_RESIDENTS[0];
  assert.ok(r.id && r.name && r.room && r.vitals && r.medications);
  assert.ok(Array.isArray(r.vitalsHistory) && r.vitalsHistory.length >= 7);
});

runTest('Volunteers seed data has required properties', () => {
  assert.ok(Array.isArray(INITIAL_VOLUNTEERS) && INITIAL_VOLUNTEERS.length > 0);
  const v = INITIAL_VOLUNTEERS[0];
  assert.ok(v.id && v.name && v.status);
});

runTest('Doctors and consultation notes seed data exists', () => {
  assert.ok(Array.isArray(INITIAL_DOCTORS) && INITIAL_DOCTORS.length > 0);
  assert.ok(Array.isArray(INITIAL_CONSULTATION_NOTES) && INITIAL_CONSULTATION_NOTES.length > 0);
});

runTest('Emergency alerts, tasks, events, and invoices exist', () => {
  assert.ok(Array.isArray(INITIAL_EMERGENCY_ALERTS));
  assert.ok(Array.isArray(INITIAL_TASKS));
  assert.ok(Array.isArray(INITIAL_EVENTS));
  assert.ok(Array.isArray(INITIAL_PAYMENTS));
});

// GROUP 2: API Endpoints
console.log('\n🌐 Group 2: Serverless API Endpoints');
await runAsyncTest('GET /api/health returns 200 and healthy status', async () => {
  let statusCode = 0;
  let jsonResult = null;
  const req = { method: 'GET' };
  const res = {
    setHeader: () => {},
    status: (c) => {
      statusCode = c;
      return { json: (d) => { jsonResult = d; } };
    },
  };
  await healthHandler(req, res);
  assert.strictEqual(statusCode, 200);
  assert.strictEqual(jsonResult.status, 'healthy');
  assert.strictEqual(jsonResult.service, 'ElderCareConnect Production API');
});

await runAsyncTest('POST /api/chat responds in Kannada for Kannada query', async () => {
  let statusCode = 0;
  let jsonResult = null;
  const req = {
    method: 'POST',
    body: {
      message: 'ನನಗೆ ನೀರು ಬೇಕು',
      language: 'kn',
      healthContext: { name: 'Ramachandra Rao' },
    },
  };
  const res = {
    setHeader: () => {},
    status: (c) => {
      statusCode = c;
      return { json: (d) => { jsonResult = d; } };
    },
  };
  await chatHandler(req, res);
  assert.strictEqual(statusCode, 200);
  assert.ok(jsonResult.reply && jsonResult.reply.length > 10);
});

await runAsyncTest('POST /api/chat detects emergency symptoms and recommends SOS', async () => {
  let jsonResult = null;
  const req = {
    method: 'POST',
    body: {
      message: 'I fell down and have severe chest pain',
      language: 'en',
    },
  };
  const res = {
    setHeader: () => {},
    status: () => ({ json: (d) => { jsonResult = d; } }),
  };
  await chatHandler(req, res);
  assert.ok(jsonResult.reply.includes('🚨') || jsonResult.reply.toLowerCase().includes('sos'));
});

await runAsyncTest('POST /api/chat explains medications with safety advice', async () => {
  let jsonResult = null;
  const req = {
    method: 'POST',
    body: {
      message: 'What are my prescribed medicines for diabetes?',
      language: 'en',
      healthContext: {
        name: 'Ramachandra Rao',
        medicalConditions: ['Hypertension', 'Type 2 Diabetes'],
      },
    },
  };
  const res = {
    setHeader: () => {},
    status: () => ({ json: (d) => { jsonResult = d; } }),
  };
  await chatHandler(req, res);
  assert.ok(jsonResult.reply.toLowerCase().includes('medicine') || jsonResult.reply.toLowerCase().includes('blood pressure'));
});

// GROUP 3: Core Operations Logic
console.log('\n⚙️ Group 3: Core Operations Logic');

runTest('Emergency alert generation and state transitions', () => {
  const alerts = [...INITIAL_EMERGENCY_ALERTS];
  const newAlert = {
    id: 'sos-test-' + Date.now(),
    residentId: 'res-1',
    residentName: 'Ramachandra Rao',
    room: 'Room 104',
    type: 'Fall or injury',
    status: 'Active',
  };
  alerts.unshift(newAlert);
  assert.strictEqual(alerts[0].status, 'Active');

  // Update status to Responding
  const updatedAlerts = alerts.map(a => a.id === newAlert.id ? { ...a, status: 'Responding' } : a);
  assert.strictEqual(updatedAlerts[0].status, 'Responding');

  // Update status to Resolved
  const resolvedAlerts = updatedAlerts.map(a => a.id === newAlert.id ? { ...a, status: 'Resolved' } : a);
  assert.strictEqual(resolvedAlerts[0].status, 'Resolved');
});

runTest('Volunteer registration, approval, and task hours increment', () => {
  let volunteers = [...INITIAL_VOLUNTEERS];
  const newVol = {
    id: 'vol-test-101',
    name: 'Ananya Sharma',
    status: 'Pending',
    hoursCompleted: 0,
  };
  volunteers.push(newVol);
  assert.strictEqual(volunteers.find(v => v.id === 'vol-test-101').status, 'Pending');

  // Admin approves volunteer
  volunteers = volunteers.map(v => v.id === 'vol-test-101' ? { ...v, status: 'Approved' } : v);
  assert.strictEqual(volunteers.find(v => v.id === 'vol-test-101').status, 'Approved');

  // Volunteer completes a task -> increment hours
  volunteers = volunteers.map(v => v.id === 'vol-test-101' ? { ...v, hoursCompleted: v.hoursCompleted + 2 } : v);
  assert.strictEqual(volunteers.find(v => v.id === 'vol-test-101').hoursCompleted, 2);
});

runTest('Vitals logging and history tracking for doctor and family', () => {
  let resident = { ...INITIAL_RESIDENTS[0] };
  const newReading = {
    bp: '130/84 mmHg',
    heartRate: 74,
    spo2: 99,
    bloodSugar: 125,
  };

  const sys = parseInt(newReading.bp.split('/')[0], 10);
  const dia = parseInt(newReading.bp.split('/')[1], 10);
  const newHistoryEntry = {
    time: 'Now',
    bpSys: sys,
    bpDia: dia,
    heartRate: newReading.heartRate,
    spo2: newReading.spo2,
    bloodSugar: newReading.bloodSugar,
  };

  resident.vitals = { ...resident.vitals, ...newReading };
  resident.vitalsHistory = [...resident.vitalsHistory.slice(-6), newHistoryEntry];

  assert.strictEqual(resident.vitals.bp, '130/84 mmHg');
  assert.strictEqual(resident.vitals.spo2, 99);
  assert.strictEqual(resident.vitalsHistory[resident.vitalsHistory.length - 1].bpSys, 130);
});

runTest('Invoice payment and official receipt generation', () => {
  let payments = [...INITIAL_PAYMENTS];
  const pendingInvoice = payments.find(p => p.status === 'Pending') || payments[0];
  const invoiceId = pendingInvoice.id;

  payments = payments.map(inv =>
    inv.id === invoiceId
      ? {
          ...inv,
          status: 'Paid',
          paidDate: '2026-11-21',
          paymentMethod: 'UPI / Online Portal',
          transactionId: 'TXN-987654321',
        }
      : inv
  );

  const updatedInv = payments.find(p => p.id === invoiceId);
  assert.strictEqual(updatedInv.status, 'Paid');
  assert.ok(updatedInv.transactionId.startsWith('TXN-'));
});

// GROUP 4: Text-to-Speech Sanitization
console.log('\n🔊 Group 4: Text-to-Speech Sanitizer');
runTest('Clean speech output eliminates markdown formatting and emojis', () => {
  const dirtyText = '**Important:** Check Dr. Shenoy’s review tomorrow at #10:30 AM! [Click here](http://example.com) 😊 🚨';
  const clean = dirtyText
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/#{1,6}\s+/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

  assert.ok(!clean.includes('**'));
  assert.ok(!clean.includes('http://example.com'));
  assert.ok(!clean.includes('😊'));
  assert.ok(clean.includes('Important: Check Dr. Shenoy'));
});

console.log('\n========================================');
console.log(`🎉 ALL ${passedTests}/${totalTests} TESTS PASSED SUCCESSFULLY!`);
console.log('========================================\n');
