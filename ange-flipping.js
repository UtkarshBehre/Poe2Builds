(function () {
  'use strict';

  const calculator = globalThis.AngeFlipping;
  const storageKey = 'poe2builds.ange-manual.v1';
  const form = document.getElementById('calculator-form');
  const startInput = document.getElementById('starting-currency');
  const budgetInput = document.getElementById('budget');
  const storageStatus = document.getElementById('storage-status');
  const fields = {};
  const sharedFields = {};
  const itemDirections = calculator.directions.filter(({ from, to }) => from === 'item' || to === 'item');
  const sharedDirections = calculator.sharedPairs.map(([from, to]) => ({ from, to, key: `${from}-${to}` }));
  let sharedQuotes = {};
  let sharedConflicts = {};
  const format = value => value.toLocaleString('en-US');
  const plural = { divine: 'Divines', chaos: 'Chaos', exalt: 'Exalts', item: 'Items' };
  const amount = (value, asset) => `${format(value)} ${value === 1n || value === -1n ? calculator.names[asset] : plural[asset]}`;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeQuote(direction, records) {
    const row = element('fieldset', 'quote-row');
    row.append(element('legend', '', `${calculator.names[direction.from]} \u2192 ${calculator.names[direction.to]}`));
    const inputs = element('div', 'quote-inputs');
    const record = {};
    for (const [side, asset, verb] of [
      ['have', direction.from, 'Have'], ['receive', direction.to, 'Receive']
    ]) {
      const label = element('label', '', `${verb} ${plural[asset]}`);
      const input = document.createElement('input');
      input.id = `${direction.key}-${side}`;
      input.name = input.id;
      input.type = 'text';
      input.inputMode = 'decimal';
      input.autocomplete = 'off';
      input.maxLength = 24;
      input.placeholder = 'Amount';
      input.setAttribute('aria-describedby', `${direction.key}-lot ${direction.key}-error`);
      label.htmlFor = input.id;
      label.append(input);
      inputs.append(label);
      record[side] = input;
    }
    record.lot = element('p', 'lot-description', 'No quote entered.');
    record.lot.id = `${direction.key}-lot`;
    record.error = element('p', 'field-error');
    record.error.id = `${direction.key}-error`;
    row.append(inputs, record.lot, record.error);
    records[direction.key] = record;
    return row;
  }

  for (const direction of itemDirections) {
    const container = `item-${direction.from === 'item' ? direction.to : direction.from}`;
    document.getElementById(container).append(makeQuote(direction, fields));
  }
  for (const direction of sharedDirections) {
    const row = makeQuote(direction, sharedFields);
    sharedFields[direction.key].conflict = element('p', 'shared-conflict');
    row.append(sharedFields[direction.key].conflict);
    document.getElementById('shared-quote-fields').append(row);
  }

  function emptyState() {
    return { version: 2, startingCurrency: 'divine', budget: '', quotes: {}, sharedQuotes: {}, sharedConflicts: {} };
  }

  function readForm() {
    return {
      version: 2,
      startingCurrency: startInput.value,
      budget: budgetInput.value,
      quotes: Object.fromEntries(itemDirections.map(({ key }) =>
        [key, { have: fields[key].have.value, receive: fields[key].receive.value }])),
      sharedQuotes, sharedConflicts
    };
  }

  function applyState(state) {
    startInput.value = state.startingCurrency;
    budgetInput.value = state.budget;
    sharedQuotes = { ...state.sharedQuotes };
    sharedConflicts = { ...state.sharedConflicts };
    for (const { key } of itemDirections) {
      fields[key].have.value = state.quotes[key]?.have || '';
      fields[key].receive.value = state.quotes[key]?.receive || '';
    }
    renderShared();
  }

  function quotedAmount(value, asset) {
    return `${value} ${/^0*1(?:\.0+)?$/.test(value) ? calculator.names[asset] : plural[asset]}`;
  }

  function renderShared() {
    document.getElementById('shared-rates').replaceChildren(...sharedDirections.map(({ from, to, key }) => {
      const block = element('div', 'shared-rate');
      block.dataset.key = key;
      const rate = sharedQuotes[key];
      const text = sharedConflicts[key] ? 'Needs review - edit to resolve saved directions'
        : rate ? `${quotedAmount(rate.have, from)} = ${quotedAmount(rate.receive, to)}` : 'Not set';
      block.append(
        element('h3', '', `${calculator.names[from]} / ${calculator.names[to]}${key === 'chaos-exalt' ? ' (optional)' : ''}`),
        element('p', sharedConflicts[key] ? 'warning-note' : '', text)
      );
      return block;
    }));
  }

  function readSharedDraft() {
    return Object.fromEntries(sharedDirections.map(({ key }) => [key, {
      have: sharedFields[key].have.value.trim(), receive: sharedFields[key].receive.value.trim()
    }]));
  }

  function validateSharedDraft() {
    const draft = readSharedDraft();
    const states = calculator.analyze({
      startingCurrency: 'divine', budget: '', quotes: calculator.expandSharedQuotes(draft)
    }).quoteStates;
    let invalid = false;
    for (const { key } of sharedDirections) {
      const record = sharedFields[key];
      const state = states[key];
      record.error.textContent = state.error || '';
      record.have.setAttribute('aria-invalid', String(state.status === 'invalid'));
      record.receive.setAttribute('aria-invalid', String(state.status === 'invalid'));
      record.lot.textContent = state.quote
        ? `Whole batch in either direction: ${amount(state.quote.have, state.quote.from)} / ${amount(state.quote.receive, state.quote.to)}.`
        : 'Leave both empty if this pair is not set.';
      invalid ||= state.status === 'invalid';
    }
    document.getElementById('shared-error').textContent = invalid ? 'Correct the highlighted shared rates before saving.' : '';
    return invalid ? null : draft;
  }

  function closeSharedEditor() {
    document.getElementById('shared-editor').hidden = true;
    document.getElementById('edit-shared').hidden = false;
    document.getElementById('edit-shared').setAttribute('aria-expanded', 'false');
    document.getElementById('edit-shared').focus();
  }

  function migrate(state) {
    const next = { ...emptyState(), startingCurrency: state.startingCurrency, budget: state.budget };
    next.quotes = Object.fromEntries(itemDirections.filter(({ key }) => state.quotes[key])
      .map(({ key }) => [key, state.quotes[key]]));
    const states = calculator.analyze({ ...state, budget: '' }).quoteStates;
    for (const { from, to, key } of sharedDirections) {
      const reverse = `${to}-${from}`;
      const forwardState = states[key];
      const reverseState = states[reverse];
      const forward = state.quotes[key] || { have: '', receive: '' };
      const backward = state.quotes[reverse] || { have: '', receive: '' };
      if (forwardState.status === 'missing' && reverseState.status === 'missing') continue;
      if (forwardState.status === 'ready' && (reverseState.status === 'missing' ||
          (reverseState.status === 'ready' &&
            forwardState.quote.have * reverseState.quote.have === forwardState.quote.receive * reverseState.quote.receive))) {
        next.sharedQuotes[key] = { have: forward.have.trim(), receive: forward.receive.trim() };
      } else if (reverseState.status === 'ready' && forwardState.status === 'missing') {
        next.sharedQuotes[key] = { have: backward.receive.trim(), receive: backward.have.trim() };
      } else {
        next.sharedConflicts[key] = { forward, reverse: backward };
      }
    }
    return next;
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(readForm()));
      storageStatus.textContent = 'Inputs saved in this browser only. No market data is fetched.';
      storageStatus.className = 'muted';
      return true;
    } catch (error) {
      storageStatus.textContent = `Inputs could not be saved (${error.name}). You can still calculate, but entries may be lost when you close this page.`;
      storageStatus.className = 'field-error';
      return false;
    }
  }

  function load() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return;
      let state = JSON.parse(saved);
      const isText = value => typeof value === 'string' && value.length <= 24;
      const isQuote = value => value && isText(value.have) && isText(value.receive);
      if (![1, 2].includes(state?.version) || !calculator.currencies.includes(state.startingCurrency) ||
          !isText(state.budget) || !state.quotes || typeof state.quotes !== 'object' ||
          calculator.directions.some(({ key }) => state.quotes[key] !== undefined &&
            !isQuote(state.quotes[key]))) {
        throw new Error('Unrecognized saved input format');
      }
      const legacy = state.version === 1;
      if (legacy) state = migrate(state);
      else {
        if (!state.sharedQuotes || typeof state.sharedQuotes !== 'object' ||
            !state.sharedConflicts || typeof state.sharedConflicts !== 'object' ||
            sharedDirections.some(({ key }) =>
              (state.sharedQuotes[key] !== undefined && !isQuote(state.sharedQuotes[key])) ||
              (state.sharedConflicts[key] !== undefined &&
                (!isQuote(state.sharedConflicts[key]?.forward) || !isQuote(state.sharedConflicts[key]?.reverse) ||
                  state.sharedQuotes[key] !== undefined)))) {
          throw new Error('Unrecognized saved shared-rate format');
        }
        const states = calculator.analyze({
          startingCurrency: 'divine', budget: '', quotes: calculator.expandSharedQuotes(state.sharedQuotes)
        }).quoteStates;
        if (sharedDirections.some(({ key }) => states[key].status === 'invalid')) {
          throw new Error('Invalid saved shared rate');
        }
      }
      applyState(state);
      if (legacy && !save()) return;
      storageStatus.textContent = Object.keys(sharedConflicts).length
        ? 'Saved Item inputs restored. Some previous shared directions conflict or need correction; Edit those pairs to resolve them. They are not used in calculations.'
        : 'Saved inputs restored. Recheck your quotes in-game; saved inputs are not live rates.';
    } catch (error) {
      storageStatus.textContent = `Saved inputs could not be restored (${error.message}). Starting with empty inputs; new saved entries will replace the unreadable data.`;
      storageStatus.className = 'field-error';
    }
  }

  function metric(label, value) {
    const block = element('div');
    block.append(element('dt', '', label), element('dd', '', value));
    return block;
  }

  function renderRoute(route, isBest, index) {
    const card = element('details', `route-card${isBest ? ' best-route' : ''}`);
    card.open = isBest;
    const summary = element('summary');
    const heading = element('div', 'route-heading');
    heading.append(element('span', 'eyebrow', isBest ? 'Recommended from these inputs' : route.kind));
    heading.append(element('strong', 'route-label', `${index + 1}. ${route.label}`));
    summary.append(heading, element('span', `gain ${route.status}`,
      `${route.gain > 0n ? '+' : ''}${amount(route.gain, route.path[0])}`));
    card.append(summary);
    const content = element('div', 'route-content');
    const stats = element('dl', 'route-stats');
    const start = route.path[0];
    stats.append(
      metric('Gross gain / loss', `${route.gain > 0n ? '+' : ''}${amount(route.gain, start)}`),
      metric('Return on currency used', calculator.percentage(route.gain, route.used)),
      metric('Starting currency used', amount(route.used, start)),
      metric('Returned from trade', amount(route.used + route.gain, start))
    );
    const steps = element('ol', 'trade-steps');
    for (const step of route.steps) {
      const item = element('li');
      item.append(element('strong', '', `Give ${amount(step.spent, step.from)} \u2192 receive ${amount(step.received, step.to)}`));
      item.append(element('span', 'muted', `${format(step.lots)} full batch${step.lots === 1n ? '' : 'es'} of ${amount(step.have, step.from)} for ${amount(step.receive, step.to)}.`));
      steps.append(item);
    }
    const leftovers = route.leftovers.map(({ asset, quantity }) => amount(quantity, asset)).join(', ');
    content.append(stats, steps,
      element('p', 'muted', `Minimum capital to complete every leg: ${amount(route.minimum, start)} (not necessarily profitable).`)
    );
    if (leftovers) content.append(element('p', 'muted', `Leftovers: ${leftovers}.`));
    card.append(content);
    return card;
  }

  function render() {
    const input = readForm();
    const result = calculator.analyze({
      ...input, quotes: { ...input.quotes, ...calculator.expandSharedQuotes(input.sharedQuotes) }
    });
    document.getElementById('budget-unit').textContent = plural[input.startingCurrency];
    const budgetError = document.getElementById('budget-error');
    budgetError.textContent = result.budgetError || '';
    budgetInput.setAttribute('aria-invalid', String(Boolean(result.budgetError)));
    let invalidCount = 0;
    for (const { key } of itemDirections) {
      const state = result.quoteStates[key];
      const record = fields[key];
      record.error.textContent = state.error || '';
      record.have.setAttribute('aria-invalid', String(state.status === 'invalid'));
      record.receive.setAttribute('aria-invalid', String(state.status === 'invalid'));
      if (state.status === 'invalid') invalidCount++;
      record.lot.textContent = state.quote
        ? `Whole batch: ${amount(state.quote.have, state.quote.from)} \u2192 ${amount(state.quote.receive, state.quote.to)}${state.quote.multiplier > 1n ? ' (expanded from your decimals)' : ''}.`
        : state.status === 'missing' ? 'No quote entered.' : 'This direction is unavailable until corrected.';
    }
    const validation = document.getElementById('validation-summary');
    validation.textContent = invalidCount
      ? `${invalidCount} quote direction${invalidCount === 1 ? '' : 's'} need attention. Other complete routes can still be compared.` : '';
    const title = document.getElementById('result-title');
    const message = document.getElementById('result-message');
    if (result.needsBudget || result.budgetError) {
      title.textContent = 'Add a starting budget';
      message.textContent = 'Enter a whole-number budget and your quotes. A round trip needs both Item directions; triangles also need the relevant currency bridge.';
    } else if (result.optimizationBlocked) {
      title.textContent = 'Exact comparison exceeds the sizing limit';
      message.textContent = 'At least one complete, affordable route needs more than 10,000 distinct batch-size patterns. No best route is recommended while that route is unresolved. Reduce your budget; the unavailable routes below show the required search size. Other calculated routes are not a complete ranking.';
    } else if (result.best) {
      title.textContent = `Best calculated route: ${result.best.label}`;
      message.textContent = `Conditional gross gain: +${amount(result.best.gain, input.startingCurrency)} (${calculator.percentage(result.best.gain, result.best.used)} on currency used), before gold. Maximized across affordable whole-batch sizes for each complete route; unused funds are excluded from the trade return.`;
    } else if (result.completed.length) {
      title.textContent = 'No profitable route in this batch model';
      message.textContent = 'No affordable whole-batch size on any complete route earns starting currency before gold. Keeping your starting currency is recommended instead of trading.';
    } else {
      title.textContent = 'No complete, affordable route yet';
      message.textContent = 'Add the missing directions or increase your budget to fit the whole batches. Unavailable routes below explain what is needed.';
    }
    const list = document.getElementById('route-list');
    list.replaceChildren(...result.completed.map((route, index) =>
      renderRoute(route, route.id === result.best?.id, index)));
    const unavailable = result.routes.filter(route => !route.steps);
    const unavailableBox = document.getElementById('unavailable-routes');
    unavailableBox.hidden = !unavailable.length;
    document.getElementById('unavailable-title').textContent = `${unavailable.length} unavailable route${unavailable.length === 1 ? '' : 's'}`;
    document.getElementById('unavailable-list').replaceChildren(...unavailable.map(route => {
      const explanation = route.status === 'insufficient'
        ? `Needs at least ${amount(route.minimum, input.startingCurrency)} to complete every leg.`
        : route.status === 'unsupported'
          ? `Exact sizing needs ${format(route.candidates)} distinct batch-size patterns; the limit is ${format(route.limit)} per route. Reduce the budget to calculate exactly. No approximate result is used.`
          : `Missing or invalid: ${route.missing.map(key => {
          const direction = calculator.directions.find(candidate => candidate.key === key);
          return `${calculator.names[direction.from]} \u2192 ${calculator.names[direction.to]}`;
        }).join('; ')}.`;
      const item = element('li');
      item.append(element('strong', '', route.label), element('span', '', explanation));
      return item;
    }));
  }

  document.getElementById('edit-shared').addEventListener('click', () => {
    for (const { from, to, key } of sharedDirections) {
      const record = sharedFields[key];
      record.have.value = sharedQuotes[key]?.have || '';
      record.receive.value = sharedQuotes[key]?.receive || '';
      const conflict = sharedConflicts[key];
      record.conflict.textContent = conflict
        ? `Previous ${calculator.names[from]} to ${calculator.names[to]}: ${conflict.forward.have || '(empty)'} for ${conflict.forward.receive || '(empty)'}. Reverse: ${conflict.reverse.have || '(empty)'} for ${conflict.reverse.receive || '(empty)'}. Enter a shared rate to resolve this pair; leaving it blank keeps it unresolved.`
        : '';
    }
    validateSharedDraft();
    document.getElementById('shared-editor').hidden = false;
    document.getElementById('edit-shared').hidden = true;
    document.getElementById('edit-shared').setAttribute('aria-expanded', 'true');
    sharedFields[sharedDirections[0].key].have.focus();
  });
  document.getElementById('cancel-shared').addEventListener('click', closeSharedEditor);
  document.getElementById('save-shared').addEventListener('click', () => {
    const draft = validateSharedDraft();
    if (!draft) return;
    sharedQuotes = Object.fromEntries(Object.entries(draft).filter(([, rate]) => rate.have && rate.receive));
    for (const key of Object.keys(sharedQuotes)) delete sharedConflicts[key];
    closeSharedEditor();
    renderShared();
    render();
    save();
  });
  function formChanged(event) {
    if (event.target.closest('#shared-editor')) {
      validateSharedDraft();
      return;
    }
    render();
    save();
  }
  form.addEventListener('input', formChanged);
  form.addEventListener('change', formChanged);
  form.addEventListener('submit', event => { event.preventDefault(); render(); });
  document.getElementById('load-example').addEventListener('click', () => {
    if (!confirm('Replace Item quotes and budget with the hypothetical 9 Exalts for 1 Item, then 1 Item for 10 Exalts example? Shared rates are kept.')) return;
    applyState({
      version: 2, startingCurrency: 'exalt', budget: '9', sharedQuotes, sharedConflicts,
      quotes: {
        'exalt-item': { have: '9', receive: '1' },
        'item-exalt': { have: '1', receive: '10' }
      }
    });
    render();
    save();
  });
  document.getElementById('reset-inputs').addEventListener('click', () => {
    if (!confirm('Clear Item quotes? Your shared currency rates and starting budget will be kept.')) return;
    for (const record of Object.values(fields)) {
      record.have.value = '';
      record.receive.value = '';
    }
    render();
    if (save()) {
      storageStatus.textContent = 'Item quotes cleared. Shared rates and starting budget kept.';
    }
  });

  load();
  renderShared();
  render();
})();
