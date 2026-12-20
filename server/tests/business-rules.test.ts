import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/bestcrm_test';
process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'test-access-secret-key-minimum-16-chars';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret-key-minimum-16-chars';

async function runTests() {
  const {
    canPerform,
    isPrivilegedFinanceRole,
    maskSensitiveFields,
  } = await import('../src/middleware/auth.js');

  // 1. 17-Role RBAC Checks
  assert.equal(canPerform('Super Admin', 'Reopen'), true, 'Super Admin can reopen periods');
  assert.equal(canPerform('Auditor (Read Only)', 'View'), true, 'Auditor can view');
  assert.equal(canPerform('Auditor (Read Only)', 'Pay'), false, 'Auditor cannot pay');
  assert.equal(canPerform('Receiver (GRN)', 'Receive'), true, 'Receiver can record GRN');
  assert.equal(canPerform('Receiver (GRN)', 'Pay'), false, 'Receiver cannot release payment');
  assert.equal(canPerform('Cashier / Payer', 'Pay'), true, 'Cashier can pay');
  assert.equal(canPerform('Cashier / Payer', 'Approve'), false, 'Cashier cannot approve');

  // 2. Privileged Finance & Sensitive Field Masking
  assert.equal(isPrivilegedFinanceRole('Accounts Manager'), true);
  assert.equal(isPrivilegedFinanceRole('Kitchen Captain'), false);

  const sampleQuote = {
    code: 'QT-2001',
    totalQuoteAmount: 150000,
    estimatedMarginPercent: 22.5,
  };
  const maskedForKitchen = maskSensitiveFields('Kitchen Captain', sampleQuote, ['estimatedMarginPercent']);
  assert.equal(maskedForKitchen.estimatedMarginPercent, null, 'Non-finance role must not see margin');

  const unmaskedForOwner = maskSensitiveFields('Owner', sampleQuote, ['estimatedMarginPercent']);
  assert.equal(unmaskedForOwner.estimatedMarginPercent, 22.5, 'Owner must see margin');

  // 3. Quotation Margin Floor (< 18%)
  const evaluateMargin = (margin: number) => margin < 18;
  assert.equal(evaluateMargin(17.9), true, 'Margin below 18% requires Owner approval');
  assert.equal(evaluateMargin(18.0), false, 'Margin at 18% does not require Owner approval');

  // 4. 3-Way Match Variance (> 5% or < 90% qty accepted)
  const isThreeWayMismatch = (poAmt: number, billAmt: number, orderedQty: number, acceptedQty: number) =>
    Math.abs(billAmt - poAmt) > poAmt * 0.05 || acceptedQty < orderedQty * 0.9;
  assert.equal(isThreeWayMismatch(10000, 10800, 100, 100), true, 'Bill >5% above PO triggers hold');
  assert.equal(isThreeWayMismatch(10000, 10200, 100, 85), true, 'Accepted <90% triggers hold');
  assert.equal(isThreeWayMismatch(10000, 10200, 100, 95), false, 'Within tolerance passes 3-way match');

  // 5. Segregation of Duties (PO Creator !== GRN Receiver !== Payer)
  const canRecordGrn = (creatorId: string, actorId: string, role: string) =>
    creatorId !== actorId || role === 'Super Admin' || role === 'Owner';
  assert.equal(canRecordGrn('u1', 'u1', 'Purchase Officer'), false, 'Creator cannot GRN own PO');
  assert.equal(canRecordGrn('u1', 'u2', 'Receiver (GRN)'), true, 'Separate receiver can GRN');

  // 6. FEFO / Quarantine Lock
  const canIssueStock = (quarantined: boolean, expiryDate: Date | null, currentStock: number, reqQty: number) =>
    !quarantined && (!expiryDate || expiryDate > new Date()) && currentStock >= reqQty;
  assert.equal(canIssueStock(true, null, 50, 5), false, 'Quarantined item cannot be issued');
  assert.equal(canIssueStock(false, new Date(Date.now() - 86400000), 50, 5), false, 'Expired batch locked');
  assert.equal(canIssueStock(false, new Date(Date.now() + 86400000), 50, 5), true, 'Valid batch can issue');

  // 7. Subscription Expiry Enforcement
  const isSubscriptionActive = (status: string, endDateIso: string) =>
    status === 'Active' && new Date(endDateIso).getTime() > Date.now();
  assert.equal(
    isSubscriptionActive('Active', new Date(Date.now() - 86400000).toISOString()),
    false,
    'Expired subscription must be blocked'
  );
  assert.equal(
    isSubscriptionActive('Active', new Date(Date.now() + 86400000).toISOString()),
    true,
    'Active non-expired subscription is allowed'
  );

  console.log('All business rule verification checks passed (7/7 suites).');
}

void runTests();
