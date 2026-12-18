const { test } = require('node:test');
const assert = require('node:assert');
const { parseAmount } = require('./amount');

const cases = [
  ['50000 an trua', 50000, 'an trua'],
  ['50k cafe', 50000, 'cafe'],
  ['50.5k cafe', 50500, 'cafe'],
  ['50.000 an trua', 50000, 'an trua'],
  ['1.500.000 tien nha', 1500000, 'tien nha'],
  ['1,500,000 tien nha', 1500000, 'tien nha'],
  ['1.5tr hoc phi', 1500000, 'hoc phi'],
  ['1,5tr hoc phi', 1500000, 'hoc phi'],
  ['1.234tr hoc phi', 1234000, 'hoc phi'],
  ['1,234tr hoc phi', 1234000, 'hoc phi'],
  ['2tr5 tien nha', 2500000, 'tien nha'],
  ['50k5 cafe', 50500, 'cafe'],
  ['50000đ an trua', 50000, 'an trua'],
  ['  200k  xang  ', 200000, 'xang'],
  ['50 nghìn cafe', 50000, 'cafe'],
  ['50 ngàn cafe', 50000, 'cafe'],
  ['50 nghin cafe', 50000, 'cafe'],
  ['1 triệu tiền nhà', 1000000, 'tiền nhà'],
  ['1,5 triệu học phí', 1500000, 'học phí'],
  ['50kđ', 50000, ''],
  ['50000vnd', 50000, ''],
  ['50000 đ', 50000, ''],
  ['2 tỷ mua nhà', 2000000000, 'mua nhà'],
  ['1,5 tỷ mua nhà', 1500000000, 'mua nhà'],
  ['2ty mua nhà', 2000000000, 'mua nhà'],
  ['50 nghìn đồng cafe', 50000, 'cafe'],
  ['500000 đồng tiền điện', 500000, 'tiền điện'],
  ['500k đồng hồ', 500000, 'đồng hồ'],
];

for (const [input, amount, rest] of cases) {
  test(`parseAmount(${JSON.stringify(input)})`, () => {
    assert.deepStrictEqual(parseAmount(input), { amount, rest });
  });
}

test('tu choi so khong hop le hoac qua lon', () => {
  assert.strictEqual(parseAmount('an trua'), null);
  assert.strictEqual(parseAmount('0 cafe'), null);
  assert.strictEqual(parseAmount('9999999999999 go nham'), null);
});
