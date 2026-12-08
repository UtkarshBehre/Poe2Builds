const test = require('node:test');
const assert = require('node:assert/strict');
const { analyze, normalizeQuote, percentage, expandSharedQuotes } = require('./ange-flipping-calculations.js');

const quote = (have, receive) => ({ have: String(have), receive: String(receive) });
const input = (startingCurrency, budget, quotes) => ({
  startingCurrency, budget: String(budget), quotes
});
const find = (result, id) => result.routes.find(route => route.id === id);

test('confirmed 9 Exalts to 1 Item to 10 Exalts round trip', () => {
  const result = analyze(input('exalt', 9, {
    'exalt-item': quote(9, 1), 'item-exalt': quote(1, 10)
  }));
  assert.equal(result.best.id, 'exalt-item-exalt');
  assert.equal(result.best.gain, 1n);
  assert.equal(result.best.ending, 10n);
  assert.equal(result.best.minimum, 9n);
  assert.equal(percentage(result.best.gain, result.budget), '+11.11%');
});

test('a single shared ratio supplies reciprocal currency directions but not Item quotes or an inferred bridge', () => {
  const shared = expandSharedQuotes({ 'divine-chaos': quote(1, 12) });
  assert.deepEqual(shared, { 'divine-chaos': quote(1, 12), 'chaos-divine': quote(12, 1) });
  const result = analyze(input('chaos', 12, {
    ...shared, 'divine-item': quote(1, 4), 'item-chaos': quote(1, 4)
  }));
  assert.equal(result.best.id, 'chaos-divine-item-chaos');
  assert.equal(result.best.gain, 4n);
  assert.equal(result.quoteStates['chaos-item'].status, 'missing');
  assert.equal(result.quoteStates['chaos-exalt'].status, 'missing');
});

test('shared decimal ratios reverse exact whole lots without a floating-point reciprocal', () => {
  const result = analyze(input('chaos', 5, {
    ...expandSharedQuotes({ 'divine-chaos': quote('1.5', '2.5') }),
    'divine-item': quote(3, 1), 'item-chaos': quote(1, 6)
  }));
  assert.equal(result.best.gain, 1n);
  assert.deepEqual(result.best.steps.map(step => [step.spent, step.received]),
    [[5n, 3n], [3n, 1n], [1n, 6n]]);
});

test('Divine to Chaos to Item to Divine uses three independently entered quotes', () => {
  const result = analyze(input('divine', 1, {
    'divine-chaos': quote(1, 12),
    'chaos-item': quote(3, 1),
    'item-divine': quote(2, 1),
    'divine-item': quote(1, 1),
    'item-chaos': quote(1, 6),
    'chaos-divine': quote(6, 1)
  }));
  assert.equal(result.best.id, 'divine-chaos-item-divine');
  assert.equal(result.best.gain, 1n);
  assert.deepEqual(result.best.steps.map(step => [step.spent, step.received]),
    [[1n, 12n], [12n, 4n], [4n, 2n]]);
  assert.equal(find(result, 'divine-item-chaos-divine').status, 'break-even');
});

test('Chaos to Divine to Item to Chaos and its reverse are distinct routes', () => {
  const result = analyze(input('chaos', 12, {
    'chaos-divine': quote(12, 1),
    'divine-item': quote(1, 4),
    'item-chaos': quote(1, 4),
    'chaos-item': quote(2, 1),
    'item-divine': quote(2, 1),
    'divine-chaos': quote(1, 5)
  }));
  const forward = find(result, 'chaos-divine-item-chaos');
  const reverse = find(result, 'chaos-item-divine-chaos');
  assert.equal(forward.gain, 4n);
  assert.equal(reverse.gain, 3n);
  assert.deepEqual(forward.path, ['chaos', 'divine', 'item', 'chaos']);
  assert.deepEqual(reverse.path, ['chaos', 'item', 'divine', 'chaos']);
});

test('Divine to Exalt to Item to Divine is covered too', () => {
  const result = analyze(input('divine', 2, {
    'divine-exalt': quote(1, 100),
    'exalt-item': quote(50, 1),
    'item-divine': quote(1, 1)
  }));
  assert.equal(result.best.id, 'divine-exalt-item-divine');
  assert.equal(result.best.gain, 2n);
});

test('a missing reverse quote is not synthesized from a forward quote', () => {
  const result = analyze(input('exalt', 9, { 'exalt-item': quote(9, 1) }));
  assert.equal(result.best, null);
  assert.deepEqual(find(result, 'exalt-item-exalt').missing, ['item-exalt']);
});

test('Chaos/Exalt is never inferred through Divine; explicit bridge enables the triangle', () => {
  const quotes = {
    'chaos-divine': quote(10, 1),
    'divine-exalt': quote(1, 100),
    'exalt-item': quote(10, 1),
    'item-chaos': quote(1, 2)
  };
  const missing = analyze(input('chaos', 10, quotes));
  assert.equal(find(missing, 'chaos-exalt-item-chaos').status, 'incomplete');
  assert.equal(missing.routes.length, 5);
  assert(missing.routes.every(route => route.path.length <= 4));
  quotes['chaos-exalt'] = quote(1, 10);
  const result = analyze(input('chaos', 10, quotes));
  assert.equal(find(result, 'chaos-exalt-item-chaos').gain, 10n);
});

test('insufficient budget cannot run a fractional lot', () => {
  const result = analyze(input('exalt', 8, {
    'exalt-item': quote(9, 1), 'item-exalt': quote(1, 10)
  }));
  assert.equal(result.best, null);
  assert.equal(find(result, 'exalt-item-exalt').status, 'insufficient');
  assert.equal(find(result, 'exalt-item-exalt').minimum, 9n);
});

test('minimum capital accounts for downstream lots and preserves intermediate leftovers', () => {
  const quotes = {
    'divine-chaos': quote(1, 3),
    'chaos-item': quote(4, 1),
    'item-divine': quote(2, 5)
  };
  const small = analyze(input('divine', 2, quotes));
  assert.equal(find(small, 'divine-chaos-item-divine').minimum, 3n);
  const route = find(analyze(input('divine', 3, quotes)), 'divine-chaos-item-divine');
  assert.equal(route.gain, 2n);
  assert.deepEqual(route.leftovers, [{ asset: 'chaos', quantity: 1n }]);
});

test('unnecessary buys are trimmed and unused starting funds count only once', () => {
  const route = analyze(input('exalt', 10, {
    'exalt-item': quote(3, 2), 'item-exalt': quote(4, 7)
  })).best;
  assert.equal(route.used, 6n);
  assert.equal(route.unspent, 4n);
  assert.equal(route.ending, 11n);
  assert.equal(route.gain, 1n);
  assert.deepEqual(route.steps.map(step => step.lots), [2n, 1n]);
});

test('trade proceeds and return on used capital exclude idle budget; executable minimum is not profitable', () => {
  const quotes = { 'chaos-item': quote(7, 2), 'item-chaos': quote(5, 21) };
  for (const budget of [35, 50, 55]) {
    const route = analyze(input('chaos', budget, quotes)).best;
    assert.equal(route.used, 35n);
    assert.equal(route.gain, 7n);
    assert.equal(route.used + route.gain, 42n);
    assert.equal(route.steps.at(-1).received, 42n);
    assert.equal(route.unspent, BigInt(budget) - 35n);
    assert.equal(percentage(route.gain, route.used), '+20.00%');
    assert.equal(route.minimum, 21n);
    assert.deepEqual(route.leftovers, []);
  }
  for (let budget = 1; budget < 35; budget++) {
    assert.equal(analyze(input('chaos', budget, quotes)).best, null);
  }
  const minimum = analyze(input('chaos', 21, quotes)).completed[0];
  assert.equal(minimum.status, 'break-even');
  assert.equal(minimum.used + minimum.gain, 21n);
  assert.deepEqual(minimum.leftovers, [{ asset: 'item', quantity: 1n }]);
});

test('whole input lots are retained rather than reduced to a different lot size', () => {
  const result = analyze(input('exalt', 9, {
    'exalt-item': quote(10, 2), 'item-exalt': quote(1, 6)
  }));
  assert.equal(find(result, 'exalt-item-exalt').minimum, 10n);
  assert.equal(result.best, null);
});

test('decimal quotes expand to exact whole lots, without floating-point artifacts', () => {
  assert.deepEqual(normalizeQuote(quote('1.9', '1'), 'divine', 'item'),
    { from: 'divine', to: 'item', have: 19n, receive: 10n, multiplier: 10n });
  assert.deepEqual(normalizeQuote(quote('2.5', '1.5'), 'exalt', 'item'),
    { from: 'exalt', to: 'item', have: 5n, receive: 3n, multiplier: 2n });
  const result = analyze(input('divine', 19, {
    'divine-item': quote('1.9', 1), 'item-divine': quote(1, '2.1')
  }));
  assert.equal(result.best.gain, 2n);
  assert.equal(result.best.ending, 21n);
});

test('zero and negative returns never receive a recommendation', () => {
  for (const [receive, status, gain] of [[9, 'break-even', 0n], [8, 'loss', -1n]]) {
    const result = analyze(input('exalt', 9, {
      'exalt-item': quote(9, 1), 'item-exalt': quote(1, receive)
    }));
    assert.equal(result.best, null);
    assert.equal(result.completed[0].status, status);
    assert.equal(result.completed[0].gain, gain);
  }
});

test('empty, partial and invalid inputs have distinct actionable states', () => {
  assert.equal(analyze(input('divine', '', {})).needsBudget, true);
  const partial = analyze(input('divine', 1, { 'divine-item': quote(1, '') }));
  assert.match(partial.quoteStates['divine-item'].error, /both Have and Receive/);
  for (const invalid of ['0', '-1', 'NaN', 'Infinity', '1e3', '1,000', '0.0000001', '1000000000001']) {
    const result = analyze(input('divine', 1, { 'divine-item': quote(invalid, 1) }));
    assert.equal(result.quoteStates['divine-item'].status, 'invalid', invalid);
  }
  for (const invalid of ['0', '-1', '1.5', 'NaN', '1000000000001']) {
    assert(analyze(input('divine', invalid, {})).budgetError, invalid);
  }
});

test('an invalid unrelated quote does not block a valid route', () => {
  const result = analyze(input('exalt', 9, {
    'exalt-item': quote(9, 1), 'item-exalt': quote(1, 10),
    'divine-chaos': quote('bad', 12)
  }));
  assert.equal(result.best.gain, 1n);
  assert.equal(result.quoteStates['divine-chaos'].status, 'invalid');
});

test('large outcomes retain exact integer precision beyond Number safe integers', () => {
  const result = analyze(input('exalt', '1000000000000', {
    'exalt-item': quote(1, '1000000000000'),
    'item-exalt': quote(1, '1000000000000')
  }));
  assert.equal(result.best.ending, 10n ** 36n);
  assert.equal(result.best.gain, 10n ** 36n - 10n ** 12n);
});

test('only the selected starting currency is used for gain comparisons', () => {
  const result = analyze(input('chaos', 10, {
    'chaos-item': quote(1, 1), 'item-chaos': quote(1, 2),
    'divine-item': quote(1, 100), 'item-divine': quote(1, 100),
    'chaos-divine': quote(10, 1)
  }));
  assert(result.completed.every(route => route.path[0] === 'chaos' && route.path.at(-1) === 'chaos'));
  assert.equal(result.best.id, 'chaos-divine-item-chaos');
  assert.equal(result.best.gain, 190n);
});

test('smaller positions beat maximum-output sizing on round trips and triangles', () => {
  for (const [id, quotes] of [
    ['exalt-item-exalt', {
      'exalt-item': quote(9, 10), 'item-exalt': quote(11, 10)
    }],
    ['exalt-chaos-item-exalt', {
      'exalt-chaos': quote(9, 10), 'chaos-item': quote(1, 1), 'item-exalt': quote(11, 10)
    }]
  ]) {
    const result = analyze(input('exalt', 117, quotes));
    const route = find(result, id);
    // The maximum-output position spends 117 and receives 110, losing 7.
    assert.equal(route.gain, 1n);
    assert.equal(route.used, 99n);
    assert.equal(route.unspent, 18n);
    assert.equal(route.ending, 118n);
    assert.equal(route.steps.at(-1).received, 100n);
    assert.equal(result.best.id, id);
  }
});

test('nonpositive periodic gains select the least capital among equal best gains', () => {
  const flat = analyze(input('exalt', 117, {
    'exalt-item': quote(9, 10), 'item-exalt': quote(10, 9)
  }));
  assert.equal(flat.completed[0].gain, 0n);
  assert.equal(flat.completed[0].used, 9n);
  const loss = analyze(input('exalt', '1000000000000', {
    'exalt-item': quote(9, 1), 'item-exalt': quote(1, 8)
  }));
  assert.equal(loss.completed[0].gain, -1n);
  assert.equal(loss.completed[0].used, 9n);
  assert.equal(loss.best, null);
});

test('exact search boundary rejects unsupported comparisons without recommending another route', () => {
  const quotes = {
    'exalt-item': quote(1, 1), 'item-exalt': quote(10001, 10002),
    'exalt-divine': quote(1, 1), 'divine-item': quote(1, 10001)
  };
  const supported = analyze(input('exalt', 20000, quotes));
  assert.equal(supported.optimizationBlocked, false);
  assert.equal(find(supported, 'exalt-item-exalt').gain, 1n);
  const unsupported = analyze(input('exalt', 20001, quotes));
  const route = find(unsupported, 'exalt-item-exalt');
  assert.equal(route.status, 'unsupported');
  assert.equal(route.candidates, 10001n);
  assert.equal(route.limit, 10000n);
  assert.equal(unsupported.optimizationBlocked, true);
  assert(unsupported.completed.some(candidate => candidate.gain > 0n));
  assert.equal(unsupported.best, null);
  assert.equal(route.steps, undefined);
});

test('exact sizing agrees with exhaustive lot combinations for small two- and three-leg routes', () => {
  const brute = (lots, budget) => {
    let best;
    function visit(index, available, used) {
      const [have, receive] = lots[index];
      for (let count = 1; count * have <= available; count++) {
        const spent = index === 0 ? count * have : used;
        const output = count * receive;
        if (index + 1 < lots.length) {
          visit(index + 1, output, spent);
        } else {
          const gain = output - spent;
          if (!best || gain > best.gain || (gain === best.gain && spent < best.used)) {
            best = { gain, used: spent };
          }
        }
      }
    }
    visit(0, budget, 0);
    return best;
  };
  for (const keys of [
    ['exalt-item', 'item-exalt'],
    ['exalt-chaos', 'chaos-item', 'item-exalt']
  ]) {
    const combinations = 3 ** (keys.length * 2);
    for (let encoded = 0; encoded < combinations; encoded++) {
      let value = encoded;
      const lots = keys.map(() => {
        const have = value % 3 + 1;
        value = Math.floor(value / 3);
        const receive = value % 3 + 1;
        value = Math.floor(value / 3);
        return [have, receive];
      });
      const quotes = Object.fromEntries(keys.map((key, i) => [key, quote(...lots[i])]));
      const id = keys[0] + '-' + keys.slice(1).map(key => key.split('-')[1]).join('-');
      for (let budget = 1; budget <= 8; budget++) {
        const expected = brute(lots, budget);
        const route = find(analyze(input('exalt', budget, quotes)), id);
        const context = JSON.stringify({ lots, budget });
        if (!expected) {
          assert.equal(route.status, 'insufficient', context);
          continue;
        }
        assert.equal(route.gain, BigInt(expected.gain), context);
        assert.equal(route.used, BigInt(expected.used), context);
        assert.equal(route.ending, BigInt(budget + expected.gain), context);
        for (let i = 1; i < route.steps.length; i++) {
          assert(route.steps[i].spent <= route.steps[i - 1].received, context);
        }
      }
    }
  }
});
