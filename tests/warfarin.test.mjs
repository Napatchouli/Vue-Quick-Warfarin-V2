import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addFollowUpPeriod,
  adjustTabletsPerDay,
  calculateDoseAdjustment,
  normalizeTabletsPerDay,
  validateDosingInput,
} from '../src/utils/warfarin.js';

test('validates dosing inputs and allows zero TWD without treating it as empty', () => {
  assert.deepEqual(validateDosingInput(2.5, 0), { inr: 2.5, twd: 0 });
  assert.equal(validateDosingInput('', 21), null);
  assert.equal(validateDosingInput(-1, 21), null);
  assert.equal(validateDosingInput(2.5, 71), null);
});

test('calculates dose adjustment boundaries and critical INR states', () => {
  assert.equal(calculateDoseAdjustment(1.5, 20).action, 'below-range');
  assert.equal(calculateDoseAdjustment(2, 20).action, 'in-range');
  assert.equal(calculateDoseAdjustment(4, 20).newDose1, 18);
  assert.equal(calculateDoseAdjustment(5, 20).recommendedTWD, null);
  assert.equal(calculateDoseAdjustment(9, 20).action, 'severe');
});

test('normalizes tablet quantities and clamps button increments', () => {
  assert.equal(normalizeTabletsPerDay(''), 0.25);
  assert.equal(normalizeTabletsPerDay(10.25), 10);
  assert.equal(adjustTabletsPerDay(9.75, 0.5), 10);
  assert.equal(adjustTabletsPerDay(0.25, -0.5), 0.25);
});

test('uses calendar months for follow-up dates', () => {
  assert.equal(addFollowUpPeriod('2024-01-31', '1 month'), '2024-02-29');
  assert.equal(addFollowUpPeriod('2024-08-31', '1 month'), '2024-09-30');
  assert.equal(addFollowUpPeriod('2024-01-31', '6 month'), '2024-07-31');
});
