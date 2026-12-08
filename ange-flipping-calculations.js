(function () {
  'use strict';

  const currencies = ['divine', 'chaos', 'exalt'];
  const names = { divine: 'Divine', chaos: 'Chaos', exalt: 'Exalt', item: 'Item' };
  const pairs = [
    ['divine', 'chaos'], ['divine', 'exalt'], ['chaos', 'exalt'],
    ['divine', 'item'], ['chaos', 'item'], ['exalt', 'item']
  ];
  const key = (from, to) => `${from}-${to}`;
  const directions = pairs.flatMap(([a, b]) => [
    { from: a, to: b, key: key(a, b) },
    { from: b, to: a, key: key(b, a) }
  ]);
  const sharedPairs = pairs.filter(pair => !pair.includes('item'));
  const maxInput = 1000000000000n;
  const maxSizingCandidates = 10000n;

  class InputError extends Error {}

  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }

  function decimal(value) {
    const text = typeof value === 'string' ? value.trim() : '';
    if (text.length > 24 || !/^\d+(?:\.\d{1,6})?$/.test(text)) {
      throw new InputError('Use a positive number with at most 6 decimal places (no commas or exponents).');
    }
    const [whole, fraction = ''] = text.split('.');
    const denominator = 10n ** BigInt(fraction.length);
    const numerator = BigInt(whole + fraction);
    if (numerator <= 0n || numerator > maxInput * denominator) {
      throw new InputError('Each amount must be greater than 0 and at most 1,000,000,000,000.');
    }
    const divisor = gcd(numerator, denominator);
    return { numerator: numerator / divisor, denominator: denominator / divisor };
  }

  function normalizeQuote(raw, from, to) {
    const have = decimal(raw.have);
    const receive = decimal(raw.receive);
    const multiplier = have.denominator / gcd(have.denominator, receive.denominator) * receive.denominator;
    return {
      from, to,
      have: have.numerator * (multiplier / have.denominator),
      receive: receive.numerator * (multiplier / receive.denominator),
      multiplier
    };
  }

  function parseBudget(raw) {
    const text = typeof raw === 'string' ? raw.trim() : '';
    if (text.length > 24 || !/^\d+$/.test(text)) {
      throw new InputError('Enter a whole-number budget, without commas or decimals.');
    }

    const value = BigInt(text);
    if (value <= 0n || value > maxInput) {
      throw new InputError('Budget must be from 1 to 1,000,000,000,000 whole units.');
    }
    return value;
  }

  function expandSharedQuotes(sharedQuotes) {
    return Object.fromEntries(sharedPairs.flatMap(([from, to]) => {
      const quote = sharedQuotes[key(from, to)];
      return quote ? [
        [key(from, to), { have: quote.have, receive: quote.receive }],
        [key(to, from), { have: quote.receive, receive: quote.have }]
      ] : [];
    }));
  }

  function routeDefinitions(start) {
    if (!currencies.includes(start)) throw new InputError('Choose Divine, Chaos or Exalt as your starting currency.');
    const paths = [[start, 'item', start]];
    for (const other of currencies.filter(currency => currency !== start)) {
      paths.push([start, other, 'item', start], [start, 'item', other, start]);
    }
    return paths.map(path => ({
      id: path.join('-'),
      path,
      label: path.map(asset => names[asset]).join(' \u2192 '),
      kind: path.length === 3 ? 'Two-leg round trip' : 'Three-leg cycle',
      keys: path.slice(1).map((asset, index) => key(path[index], asset))
    }));
  }

  function minimumCapital(quotes) {
    let required = quotes[quotes.length - 1].have;
    for (let i = quotes.length - 2; i >= 0; i--) {
      const quote = quotes[i];
      required = ((required + quote.receive - 1n) / quote.receive) * quote.have;
    }
    return required;
  }

  function simulate(definition, quotes, budget) {
    const minimum = minimumCapital(quotes);
    if (budget < minimum) return { ...definition, status: 'insufficient', minimum };
    const first = quotes[0];
    const downstream = quotes.slice(1);
    const minimumLots = minimum / first.have;
    const maximumLots = budget / first.have;
    // A period adds exact whole lots at every leg, so gain changes by a fixed
    // amount within each residue class. Only its best affordable endpoint matters.
    let period = 1n;
    let periodOutput = first.receive;
    for (const quote of downstream) {
      const multiplier = quote.have / gcd(periodOutput, quote.have);
      period *= multiplier;
      periodOutput = periodOutput * multiplier / quote.have * quote.receive;
    }
    const periodGain = periodOutput - period * first.have;
    const range = maximumLots - minimumLots + 1n;
    const candidates = period < range ? period : range;
    if (candidates > maxSizingCandidates) {
      return { ...definition, status: 'unsupported', minimum, candidates, limit: maxSizingCandidates };
    }
    let bestLots;
    let bestGain;
    for (let offset = 0n; offset < candidates; offset++) {
      let count = minimumLots + offset;
      if (periodGain > 0n) count += (maximumLots - count) / period * period;
      let output = count * first.receive;
      for (const quote of downstream) output = output / quote.have * quote.receive;
      const gain = output - count * first.have;
      if (bestGain === undefined || gain > bestGain || (gain === bestGain && count < bestLots)) {
        bestGain = gain;
        bestLots = count;
      }
    }
    const start = definition.path[0];
    let available = bestLots * first.have;
    const lots = quotes.map(quote => {
      const count = available / quote.have;
      available = count * quote.receive;
      return count;
    });
    // Retain earlier-currency leftovers rather than buying unused downstream lots.
    for (let i = quotes.length - 2; i >= 0; i--) {
      const needed = lots[i + 1] * quotes[i + 1].have;
      lots[i] = (needed + quotes[i].receive - 1n) / quotes[i].receive;
    }
    const balances = { divine: 0n, chaos: 0n, exalt: 0n, item: 0n };
    balances[start] = budget;
    const steps = quotes.map((quote, index) => {
      const count = lots[index];
      const spent = count * quote.have;
      const received = count * quote.receive;
      balances[quote.from] -= spent;
      balances[quote.to] += received;
      return { ...quote, lots: count, spent, received };
    });
    const ending = balances[start];
    const gain = ending - budget;
    return {
      ...definition,
      status: gain > 0n ? 'profit' : gain === 0n ? 'break-even' : 'loss',
      minimum, budget, ending, gain, steps,
      used: steps[0].spent,
      unspent: balances[start] - steps[steps.length - 1].received,
      leftovers: Object.entries(balances)
        .filter(([asset, quantity]) => asset !== start && quantity > 0n)
        .map(([asset, quantity]) => ({ asset, quantity }))
    };
  }

  function analyze(input) {
    const quoteStates = {};
    for (const direction of directions) {
      const raw = input.quotes?.[direction.key] || {};
      const have = typeof raw.have === 'string' ? raw.have.trim() : '';
      const receive = typeof raw.receive === 'string' ? raw.receive.trim() : '';
      if (!have && !receive) {
        quoteStates[direction.key] = { status: 'missing' };
        continue;
      }
      try {
        if (!have || !receive) throw new InputError('Fill both Have and Receive, or clear both.');
        quoteStates[direction.key] = {
          status: 'ready',
          quote: normalizeQuote({ have, receive }, direction.from, direction.to)
        };
      } catch (error) {
        if (!(error instanceof InputError)) throw error;
        quoteStates[direction.key] = { status: 'invalid', error: error.message };
      }
    }
    let definitions;
    let budget;
    try {
      definitions = routeDefinitions(input.startingCurrency);
      if (typeof input.budget !== 'string' || !input.budget.trim()) {
        return { quoteStates, routes: [], completed: [], best: null, needsBudget: true };
      }
      budget = parseBudget(input.budget);
    } catch (error) {
      if (!(error instanceof InputError)) throw error;
      return { quoteStates, routes: [], completed: [], best: null, budgetError: error.message };
    }
    const routes = definitions.map(definition => {
      const missing = definition.keys.filter(quoteKey => quoteStates[quoteKey].status !== 'ready');
      if (missing.length) return { ...definition, status: 'incomplete', missing };
      return simulate(definition, definition.keys.map(quoteKey => quoteStates[quoteKey].quote), budget);
    });
    const completed = routes.filter(route => route.steps).sort((a, b) =>
      a.gain !== b.gain ? a.gain > b.gain ? -1 : 1
        : a.used !== b.used ? a.used < b.used ? -1 : 1 : a.label.localeCompare(b.label));
    const optimizationBlocked = routes.some(route => route.status === 'unsupported');
    return {
      quoteStates, routes, completed, budget, optimizationBlocked,
      best: optimizationBlocked ? null : completed.find(route => route.gain > 0n) || null
    };
  }

  function percentage(numerator, denominator) {
    const absolute = numerator < 0n ? -numerator : numerator;
    const hundredths = (absolute * 10000n + denominator / 2n) / denominator;
    const sign = hundredths === 0n ? '' : numerator < 0n ? '-' : '+';
    return `${sign}${hundredths / 100n}.${String(hundredths % 100n).padStart(2, '0')}%`;
  }

  const api = { currencies, names, directions, sharedPairs, expandSharedQuotes, normalizeQuote, routeDefinitions, analyze, percentage };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.AngeFlipping = api;
})();
