const views = Array.from(document.querySelectorAll('.step-view'));
const indicators = Array.from(document.querySelectorAll('.step-indicator'));
const goBackBtn = document.getElementById('go-back-btn');
const nextBtn = document.getElementById('next-btn');
const navFooter = document.getElementById('nav-footer');

const formFields = {
  name: document.getElementById('name'),
  email: document.getElementById('email'),
  phone: document.getElementById('phone'),
};

const errorNodes = {
  name: document.getElementById('name-error'),
  email: document.getElementById('email-error'),
  phone: document.getElementById('phone-error'),
  plan: document.getElementById('plan-error'),
  addon: document.getElementById('addon-error'),
};

const planCards = Array.from(document.querySelectorAll('.plan-card'));
const addonInputs = Array.from(document.querySelectorAll('input[data-addon]'));
const addonItems = Array.from(document.querySelectorAll('.addon-item'));
const billingToggle = document.getElementById('billing-toggle');
const billingThumb = document.getElementById('billing-thumb');
const billingMonthly = document.getElementById('billing-monthly');
const billingYearly = document.getElementById('billing-yearly');

const summaryPlan = document.getElementById('summary-plan');
const summaryPlanPrice = document.getElementById('summary-plan-price');
const summaryAddons = document.getElementById('summary-addons');
const summaryTotalLabel = document.getElementById('summary-total-label');
const summaryTotal = document.getElementById('summary-total');
const changePlanBtn = document.getElementById('change-plan-btn');

const prices = {
  plans: {
    arcade: { name: 'Arcade', monthly: 9, yearly: 90 },
    advanced: { name: 'Advanced', monthly: 12, yearly: 120 },
    pro: { name: 'Pro', monthly: 15, yearly: 150 },
  },
  addons: {
    online: { name: 'Online service', monthly: 1, yearly: 10 },
    storage: { name: 'Larger storage', monthly: 2, yearly: 20 },
    custom: { name: 'Customizable profile', monthly: 2, yearly: 20 },
  },
};

const state = {
  step: 1,
  billing: 'monthly',
  form: {
    name: '',
    email: '',
    phone: '',
  },
  selectedPlan: 'arcade',
  selectedAddons: new Set(['online', 'storage']),
};

const getInitialStep = () => {
  const params = new URLSearchParams(window.location.search);
  const raw = Number(params.get('step'));
  if (Number.isNaN(raw) || raw < 1 || raw > 5) return 1;
  return raw;
};

const getInitialBilling = () => {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('billing');
  return raw === 'yearly' ? 'yearly' : 'monthly';
};

state.step = getInitialStep();
state.billing = getInitialBilling();

const formatPrice = (amount) => (state.billing === 'monthly' ? `$${amount}/mo` : `$${amount}/yr`);
const cadence = () => (state.billing === 'monthly' ? 'mo' : 'yr');
const buildStepUrl = (step, billing = state.billing) => `./index.html?step=${step}&billing=${billing}`;

const setIndicatorState = () => {
  const currentIndicatorStep = Math.min(state.step, 4);
  indicators.forEach((indicator) => {
    const isActive = Number(indicator.dataset.stepIndicator) === currentIndicatorStep;
    indicator.classList.toggle('bg-lightBlue', isActive);
    indicator.classList.toggle('border-lightBlue', isActive);
    indicator.classList.toggle('text-marineBlue', isActive);
    indicator.classList.toggle('text-white', !isActive);
    indicator.classList.toggle('border-white', !isActive);
  });
};

const showStep = () => {
  views.forEach((view) => {
    view.classList.toggle('hidden', Number(view.dataset.view) !== state.step);
  });

  goBackBtn.classList.toggle('invisible', state.step === 1 || state.step === 5);
  if (state.step <= 2) {
    goBackBtn.setAttribute('href', './index.html');
  } else if (state.step === 3 && state.billing === 'yearly') {
    goBackBtn.setAttribute('href', buildStepUrl(3, 'monthly'));
  } else if (state.step === 4 && state.billing === 'yearly') {
    goBackBtn.setAttribute('href', buildStepUrl(4, 'monthly'));
  } else {
    goBackBtn.setAttribute('href', buildStepUrl(state.step - 1));
  }

  if (state.step === 3 && state.billing === 'monthly') {
    nextBtn.setAttribute('href', buildStepUrl(3, 'yearly'));
  } else if (state.step === 4 && state.billing === 'monthly') {
    nextBtn.setAttribute('href', buildStepUrl(4, 'yearly'));
  } else {
    nextBtn.setAttribute('href', buildStepUrl(Math.min(state.step + 1, 5)));
  }

  if (state.step === 4) {
    nextBtn.textContent = 'Confirm';
    nextBtn.classList.remove('bg-marineBlue');
    nextBtn.classList.add('bg-purplishBlue');
  } else if (state.step === 5) {
    nextBtn.textContent = 'Start Again';
    nextBtn.classList.remove('bg-purplishBlue');
    nextBtn.classList.add('bg-marineBlue');
    nextBtn.setAttribute('href', './index.html?step=1&billing=monthly');
  } else {
    nextBtn.textContent = 'Next Step';
    nextBtn.classList.add('bg-marineBlue');
    nextBtn.classList.remove('bg-purplishBlue');
  }

  navFooter.classList.remove('hidden');
  const url = new URL(window.location.href);
  if (state.step === 1) {
    url.searchParams.delete('step');
  } else {
    url.searchParams.set('step', String(state.step));
  }
  url.searchParams.set('billing', state.billing);
  window.history.replaceState({}, '', url);
  setIndicatorState();
};

const setFieldError = (name, show, message) => {
  const input = formFields[name];
  const error = errorNodes[name];
  if (!input || !error) return;

  error.classList.toggle('hidden', !show);
  if (message) error.textContent = message;

  input.classList.toggle('border-strawberryRed', show);
  input.classList.toggle('focus:border-strawberryRed', show);
  input.classList.toggle('border-lightGray', !show);
};

const validateStepOne = () => {
  state.form.name = formFields.name.value.trim();
  state.form.email = formFields.email.value.trim();
  state.form.phone = formFields.phone.value.trim();

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.form.email);

  setFieldError('name', !state.form.name, 'This field is required');
  setFieldError('phone', !state.form.phone, 'This field is required');

  if (!state.form.email) {
    setFieldError('email', true, 'This field is required');
  } else {
    setFieldError('email', !emailOk, 'Please enter a valid email');
  }

  return Boolean(state.form.name && state.form.phone && emailOk);
};

const renderPlanPrices = () => {
  planCards.forEach((card) => {
    const planKey = card.dataset.plan;
    const plan = prices.plans[planKey];
    if (!plan) return;

    const priceNode = card.querySelector('[data-price]');
    const bonusNode = card.querySelector('[data-bonus]');

    if (priceNode) priceNode.textContent = formatPrice(plan[state.billing]);
    if (bonusNode) bonusNode.classList.toggle('hidden', state.billing !== 'yearly');
  });
};

const renderAddonPrices = () => {
  const addonPriceNodes = Array.from(document.querySelectorAll('[data-addon-price]'));
  addonPriceNodes.forEach((node) => {
    const key = node.dataset.addonPrice;
    const addon = prices.addons[key];
    if (!addon) return;
    node.textContent = `+${formatPrice(addon[state.billing])}`;
  });
};

const setPlanSelection = (selectedKey) => {
  state.selectedPlan = selectedKey;
  errorNodes.plan?.classList.add('hidden');

  planCards.forEach((card) => {
    const active = card.dataset.plan === selectedKey;
    card.classList.toggle('border-purplishBlue', active);
    card.classList.toggle('bg-alabaster', active);
    card.classList.toggle('border-lightGray', !active);
  });
};

const updateBillingUI = () => {
  const isYearly = state.billing === 'yearly';

  billingToggle?.setAttribute('aria-pressed', String(isYearly));
  if (billingThumb) {
    billingThumb.style.transform = isYearly ? 'translateX(20px)' : 'translateX(0)';
  }

  if (billingMonthly) {
    billingMonthly.className = isYearly
      ? 'text-sm font-medium text-coolGray'
      : 'text-sm font-bold text-marineBlue';
  }
  if (billingYearly) {
    billingYearly.className = isYearly
      ? 'text-sm font-bold text-marineBlue'
      : 'text-sm font-medium text-coolGray';
  }

  renderPlanPrices();
  renderAddonPrices();
  renderSummary();
};

const setBilling = (mode) => {
  state.billing = mode === 'yearly' ? 'yearly' : 'monthly';
  updateBillingUI();
  applyStepThreeDefault();
};

const validateStepTwo = () => {
  const valid = Boolean(state.selectedPlan);
  errorNodes.plan?.classList.toggle('hidden', valid);
  return valid;
};

const updateAddonStyles = () => {
  addonItems.forEach((label) => {
    const checkbox = label.querySelector('input[data-addon]');
    const checked = Boolean(checkbox?.checked);
    label.classList.toggle('bg-alabaster', checked);
    label.classList.toggle('border-purplishBlue', checked);
    label.classList.toggle('border-lightGray', !checked);
  });
};

const applyStepThreeDefault = () => {
  if (state.step !== 3) return;

  state.selectedAddons = new Set(['online', 'storage']);

  addonInputs.forEach((input) => {
    if (input.dataset.addon === 'online' || input.dataset.addon === 'storage') {
      input.checked = true;
    } else {
      input.checked = false;
    }
  });

  updateAddonStyles();
  renderAddonPrices();
};

const validateStepThree = () => {
  const valid = state.selectedAddons.size > 0;
  errorNodes.addon?.classList.toggle('hidden', valid);
  return valid;
};

const renderSummary = () => {
  if (!state.selectedPlan) return;

  const plan = prices.plans[state.selectedPlan];
  const planCost = plan[state.billing];
  summaryPlan.textContent = `${plan.name} (${state.billing === 'monthly' ? 'Monthly' : 'Yearly'})`;
  summaryPlanPrice.textContent = formatPrice(planCost);

  summaryAddons.innerHTML = '';

  let addonsTotal = 0;
  state.selectedAddons.forEach((addonKey) => {
    const addon = prices.addons[addonKey];
    if (!addon) return;
    addonsTotal += addon[state.billing];

    const row = document.createElement('div');
    row.className = 'flex items-center justify-between';
    row.innerHTML = `
      <p class="text-sm text-coolGray">${addon.name}</p>
      <p class="text-sm">+${formatPrice(addon[state.billing])}</p>
    `;
    summaryAddons.appendChild(row);
  });

  const total = planCost + addonsTotal;
  summaryTotalLabel.textContent = `Total (per ${cadence()})`;
  summaryTotal.textContent = `+$${total}/${cadence()}`;
};

const goToStep = (target) => {
  state.step = Math.max(1, Math.min(5, target));
  if (state.step === 3 && target === 3 && state.billing !== 'yearly') {
    state.billing = 'monthly';
    updateBillingUI();
  }
  if (state.step === 3 && target < 3) {
    state.billing = 'monthly';
    updateBillingUI();
  }
  applyStepThreeDefault();
  if (state.step === 4) renderSummary();
  showStep();
};

nextBtn.addEventListener('click', (event) => {
  event.preventDefault();
  if (state.step === 4) {
    if (state.billing === 'monthly') {
      setBilling('yearly');
      goToStep(4);
      return;
    }
    goToStep(5);
    return;
  }

  if (state.step === 5) {
    goToStep(1);
    return;
  }

  if (state.step === 2) {
    setBilling('monthly');
    goToStep(3);
    return;
  }

  if (state.step === 3 && state.billing === 'monthly') {
    setBilling('yearly');
    goToStep(3);
    return;
  }

  if (state.step === 3 && state.billing === 'yearly') {
    setBilling('monthly');
    goToStep(4);
    return;
  }

  goToStep(state.step + 1);
});

goBackBtn.addEventListener('click', (event) => {
  event.preventDefault();
  if (state.step === 4 && state.billing === 'yearly') {
    setBilling('monthly');
    goToStep(4);
    return;
  }
  if (state.step === 3 && state.billing === 'yearly') {
    setBilling('monthly');
    goToStep(3);
    return;
  }
  if (state.step > 1) goToStep(state.step - 1);
});

changePlanBtn?.addEventListener('click', () => goToStep(2));

planCards.forEach((card) => {
  card.addEventListener('click', () => setPlanSelection(card.dataset.plan));
});

addonInputs.forEach((input) => {
  input.addEventListener('change', () => {
    if (input.checked) {
      state.selectedAddons.add(input.dataset.addon);
    } else {
      state.selectedAddons.delete(input.dataset.addon);
    }

    errorNodes.addon?.classList.add('hidden');
    updateAddonStyles();
  });
});

billingToggle?.addEventListener('click', () => {
  setBilling(state.billing === 'monthly' ? 'yearly' : 'monthly');
});

billingMonthly?.addEventListener('click', () => setBilling('monthly'));
billingYearly?.addEventListener('click', () => setBilling('yearly'));

Object.keys(formFields).forEach((key) => {
  formFields[key].addEventListener('input', () => setFieldError(key, false));
});

renderPlanPrices();
if (state.selectedPlan) {
  setPlanSelection(state.selectedPlan);
}
renderAddonPrices();
updateAddonStyles();
updateBillingUI();
applyStepThreeDefault();
showStep();
