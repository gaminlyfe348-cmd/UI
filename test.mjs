import assert from 'node:assert/strict';
import test from 'node:test';
import * as C from './core.js';
const T = o => ({ id: 'a', title: 'x', date: '2026-01-31', time: '', repeat: 'none', lead: '0', done: [], ...o });
test('repeats', () => {
  assert(C.occursOn(T({ repeat: 'monthly' }), '2026-02-28')); assert(!C.occursOn(T({ repeat: 'monthly' }), '2026-03-30')); assert(C.occursOn(T({ repeat: 'monthly' }), '2026-03-31'));
  assert(!C.occursOn(T({ repeat: 'weekdays' }), '2026-01-31')); assert(C.occursOn(T({ repeat: 'weekdays' }), '2026-02-02')); assert(!C.occursOn(T({ repeat: 'daily' }), '2026-01-30'));
  assert(C.occursOn(T({ repeat: 'weekly' }), '2026-02-07'));
});
test('reminders fire once, and across midnight', () => {
  const t = T({ date: '2026-02-01', time: '00:15', lead: '30' }), now = new Date(2026, 0, 31, 23, 50);
  const [r] = C.dueReminders([t], now, []); assert(r); assert.equal(C.dueReminders([t], now, [r.id]).length, 0);
  assert.equal(C.dueReminders([{ ...t, done: ['2026-02-01'] }], now, []).length, 0); assert.equal(C.dueReminders([{ ...t, lead: 'off' }], now, []).length, 0);
});
test('calendar export', () => {
  const s = C.toICS([T({ title: 'Pay; rent, ' + 'é'.repeat(80), time: '09:05', lead: '10', repeat: 'monthly' })]);
  assert(s.includes('DTSTART:20260131T090500')); assert(s.includes('TRIGGER:-PT10M')); assert(s.includes('BYMONTHDAY=28,29,30,31;BYSETPOS=-1')); assert(s.includes('Pay\\; rent\\, '));
  assert(s.split('\r\n').every(l => Buffer.byteLength(l) <= 75)); assert(C.toICS([T({ repeat: 'weekdays' })]).includes('VALUE=DATE:20260202'));
  assert(C.googleCalUrl(T({ time: '23:50' })).includes('20260131T235000%2F20260201T000500'));
});
test('links, heading, sun, daily pick', () => {
  assert.equal(C.safeUrl('JavaScript:alert(1)'), null); assert.equal(C.safeUrl('example.com'), 'https://example.com'); assert.equal(C.safeUrl('sms:'), 'sms:');
  assert.equal(C.headingFrom({ webkitCompassHeading: 350 }, 90), 80); assert.equal(C.headingFrom({ absolute: true, alpha: 90 }), 270); assert.equal(C.headingFrom({ absolute: false, alpha: 9 }), null); assert.equal(C.cardinal(350), 'N');
  assert(Math.abs(C.sunHeight(7, 7, 17)) < 1e-9); assert(C.sunHeight(12, 7, 17) > 0);
  assert.equal(C.dailyIndex('2026-01-01', 37), C.dailyIndex('2026-01-01', 37)); assert(new Set(Array.from({ length: 30 }, (_, i) => C.dailyIndex(C.addDays('2026-01-01', i), 37))).size > 15);
});
