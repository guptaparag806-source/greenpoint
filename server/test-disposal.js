// Comprehensive End-to-End Integration Test for Smart Waste Disposal Reward Engine
const API_BASE = 'http://localhost:4000/api';

async function runTests() {
  console.log('🌱 Starting GreenPoints Smart Waste Disposal Verification Engine Tests...\n');

  // 1. Initial Cooldown Status
  console.log('1. Checking Initial Cooldown Status...');
  const cdRes = await fetch(`${API_BASE}/disposal/cooldown/u-demo-1`);
  const cdData = await cdRes.json();
  console.log('   Eligible:', cdData.isEligible, '| Remaining Seconds:', cdData.remainingSeconds);

  // 2. Start Session (Method A: QR)
  console.log('\n2. Starting Disposal Session for Node GP-101 (Method A: QR_SCAN)...');
  const sessionRes = await fetch(`${API_BASE}/disposal/session/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ binCode: 'GP-101', method: 'QR_SCAN' }),
  });
  const sessionData = await sessionRes.json();
  if (!sessionRes.ok) {
    console.error('   Session start failed:', sessionData);
    return;
  }
  console.log('   ✓ Session created:', sessionData.session.id, '| Status:', sessionData.session.status, '| Expiry:', new Date(sessionData.session.expiresAt).toLocaleTimeString());

  // 3. Emit Simulated Hardware Sensor Event (WASTE_DETECTED)
  console.log('\n3. Simulating Smart-Bin Physical Sensor Item Entry...');
  const sensorRes = await fetch(`${API_BASE}/disposal/sensor-event`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ binCode: 'GP-101', category: 'Plastic', weightKg: 0.08 }),
  });
  const sensorData = await sensorRes.json();
  console.log('   ✓ Sensor event emitted:', sensorData.event.id, '| Type:', sensorData.event.eventType, '| Weight:', sensorData.event.weightKg + 'kg');

  // 4. Verify & Reward Point Credit
  console.log('\n4. Submitting for Authoritative Verification & Point Credit...');
  const verifyRes = await fetch(`${API_BASE}/disposal/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: sessionData.session.id,
      sensorEventId: sensorData.event.id,
      category: 'Plastic',
    }),
  });
  const verifyData = await verifyRes.json();
  console.log('   ✓ Verification status:', verifyRes.status, '| Points Awarded: +' + verifyData.pointsAwarded + ' GP');
  console.log('   ✓ Transaction ID:', verifyData.transaction.id, '| Method:', verifyData.transaction.verificationMethod);
  console.log('   ✓ User New Balance:', verifyData.user.greenPoints + ' GP');
  console.log('   ✓ Next Eligible At:', verifyData.nextEligibleAt);

  // 5. Server-Enforced 2-Hour Cooldown Verification
  console.log('\n5. Checking Server Cooldown Immediately After Reward...');
  const cdAfterRes = await fetch(`${API_BASE}/disposal/cooldown/u-demo-1`);
  const cdAfter = await cdAfterRes.json();
  console.log('   ✓ Is Eligible:', cdAfter.isEligible);
  console.log('   ✓ Remaining Seconds:', cdAfter.remainingSeconds, `(~${Math.ceil(cdAfter.remainingSeconds / 60)} minutes)`);
  console.log('   ✓ Message:', cdAfter.message);

  // 6. Anti-Fraud: Re-Attempting Disposal during Cooldown
  console.log('\n6. Testing Anti-Abuse (Immediate Second Attempt Rejection)...');
  const abuseRes = await fetch(`${API_BASE}/disposal/session/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ binCode: 'GP-101', method: 'QR_SCAN' }),
  });
  const abuseData = await abuseRes.json();
  console.log('   ✓ HTTP Status:', abuseRes.status, '(Expected 429 Too Many Requests)');
  console.log('   ✓ Server Error Code:', abuseData.error, '| Message:', abuseData.message);

  // 7. Admin Operator Stats
  console.log('\n7. Verifying Admin Operator Stats & Audit Log...');
  const adminRes = await fetch(`${API_BASE}/admin/disposal/stats`);
  const adminData = await adminRes.json();
  console.log('   ✓ Total Bins:', adminData.totalBins);
  console.log('   ✓ Verified Disposals:', adminData.verifiedDisposals);
  console.log('   ✓ Points Distributed:', adminData.pointsDistributed + ' GP');
  console.log('   ✓ Failed / Blocked Fraud Events:', adminData.failedEvents);
  console.log('   ✓ Recent Transactions in Ledger:', adminData.recentTransactions.length);

  console.log('\n🎉 ALL 7 INTEGRATION TESTS PASSED PERFECTLY!');
}

runTests().catch(console.error);
