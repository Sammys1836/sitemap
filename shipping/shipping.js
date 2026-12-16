(() => {
  'use strict';
  const get = id => document.getElementById(id);
  if (navigator.standalone === true) document.body.classList.add('installed');

  // The app is a launcher. Keep all access to actual orders on Pirate Ship.
  for (const trigger of document.querySelectorAll('[data-open]')) {
    trigger.addEventListener('click', () => {
      const dialog = get(trigger.dataset.open);
      dialog.showModal();
      dialog.scrollTop = trigger.classList.contains('setup') ? dialog.scrollHeight : 0;
      if (dialog.id === 'weight') get('amount').focus();
    });
  }
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
  }

  // Only the current page's checkbox state is needed. No order details or credentials.
  const checks = Array.from(document.querySelectorAll('.list input'));
  function progress() {
    const done = checks.filter(c => c.checked).length;
    get('count').textContent = done + ' / ' + checks.length;
    get('count').classList.toggle('complete', done === checks.length);
    get('reset').disabled = !done;
    get('reset').textContent = done === checks.length ? 'Next Package' : 'Reset';
  }
  checks.forEach(c => c.addEventListener('change', progress));
  get('reset').addEventListener('click', () => {
    checks.forEach(c => c.checked = false);
    progress();
    checks[0].focus({preventScroll:true});
  });
  window.addEventListener('pageshow', progress);
  progress();

  const input = get('amount'), unit = get('unit'), result = get('conversion');
  function convert() {
    const text = input.value.trim().replace(',','.');
    const grams = {lb:453.59237, oz:28.349523125, kg:1000, g:1};
    const n = Number(text);
    let message, state = 'hint';
    if (!text) message = 'Enter a weight to see pounds and ounces.';
    else if (!/^(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)$/.test(text) || !(n > 0)) {
      message = 'Enter a number greater than zero.';
      state = 'error';
    } else {
      const hundredths = Math.round(n * (grams[unit.value] / grams.oz) * 100);
      if (!Number.isSafeInteger(hundredths)) {
        message = 'Enter a smaller weight.';
        state = 'error';
      } else {
        state = 'valid';
        message = hundredths === 0 ? 'Less than 0.01 oz' :
          Math.floor(hundredths / 1600) + ' lb  ' + (hundredths % 1600) / 100 + ' oz';
      }
    }
    input.setAttribute('aria-invalid', String(state === 'error'));
    result.dataset.state = state;
    result.textContent = message;
  }
  input.addEventListener('input',convert);
  unit.addEventListener('change',convert);
  get('weight').addEventListener('close', () => {input.value='';convert()});
  convert();
})();
