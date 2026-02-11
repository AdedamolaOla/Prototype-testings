// Currency data
const CURRENCIES = {
  CAD: { flag: '🇨🇦', symbol: 'C$' },
  GBP: { flag: '🇬🇧', symbol: '£' },
  USD: { flag: '🇺🇸', symbol: '$' },
  NGN: { flag: '🇳🇬', symbol: '₦' },
  EUR: { flag: '🇪🇺', symbol: '€' }
};

// Approximate exchange rates (base: GBP)
const EXCHANGE_RATES = {
  GBP: 1,
  EUR: 1.19966,
  USD: 1.27,
  CAD: 1.72,
  NGN: 1950
};

const TRANSFER_TYPES = [
  'Bank Account Transfers',
  'Mobile Money Transfers',
  'Raenest to Raenest Transfers'
];

const FEE_AMOUNT = 4;

// State
let sendCurrency = 'GBP';
let receiveCurrency = 'EUR';
let transferType = 'Bank Account Transfers';

// Elements
const sendAmountInput = document.getElementById('sendAmount');
const receiveAmountDisplay = document.getElementById('receiveAmount');
const sendCurrencyBtn = document.getElementById('sendCurrencyBtn');
const receiveCurrencyBtn = document.getElementById('receiveCurrencyBtn');
const sendFlag = document.getElementById('sendFlag');
const sendCode = document.getElementById('sendCode');
const receiveFlag = document.getElementById('receiveFlag');
const receiveCode = document.getElementById('receiveCode');
const sendCurrencyDropdown = document.getElementById('sendCurrencyDropdown');
const receiveCurrencyDropdown = document.getElementById('receiveCurrencyDropdown');
const transferTypeDisplay = document.getElementById('transferTypeDisplay');
const changeTypeBtn = document.getElementById('changeTypeBtn');
const transferTypeDropdown = document.getElementById('transferTypeDropdown');
const swapBtn = document.getElementById('swapBtn');
const exchangeRateDisplay = document.getElementById('exchangeRateDisplay');
const feeDisplay = document.getElementById('feeDisplay');

// Initialize currency dropdowns
function initCurrencyDropdown(dropdown, currentCode, onSelect) {
  dropdown.innerHTML = Object.entries(CURRENCIES)
    .map(([code, { flag }]) => `
      <li role="option" data-value="${code}" class="${code === currentCode ? 'selected' : ''}">
        <span class="flag">${flag}</span> ${code}
      </li>
    `)
    .join('');

  dropdown.querySelectorAll('li').forEach(li => {
    li.addEventListener('click', () => {
      const code = li.dataset.value;
      onSelect(code);
      dropdown.classList.remove('open');
      dropdown.previousElementSibling?.setAttribute('aria-expanded', 'false');
      dropdown.querySelectorAll('li').forEach(l => l.classList.remove('selected'));
      li.classList.add('selected');
    });
  });
}

// Format number with commas
function formatNumber(num) {
  const [intPart, decPart] = num.toFixed(2).split('.');
  const formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart ? `${formatted}.${decPart}` : formatted;
}

// Parse input to number
function parseAmount(str) {
  const cleaned = String(str).replace(/[^\d.]/g, '');
  return Math.max(0, parseFloat(cleaned) || 0);
}

// Get rate from send to receive
function getExchangeRate(from, to) {
  const fromRate = EXCHANGE_RATES[from];
  const toRate = EXCHANGE_RATES[to];
  return toRate / fromRate;
}

// Calculate and update UI
function updateConversion() {
  const sendAmount = parseAmount(sendAmountInput.value);
  const rate = getExchangeRate(sendCurrency, receiveCurrency);
  const receiveAmount = sendAmount * rate;

  const sendSymbol = CURRENCIES[sendCurrency].symbol;
  const receiveSymbol = CURRENCIES[receiveCurrency].symbol;

  receiveAmountDisplay.textContent = `${receiveSymbol}${formatNumber(receiveAmount)}`;

  const rateFrom = 1;
  const rateTo = getExchangeRate(sendCurrency, receiveCurrency);
  exchangeRateDisplay.textContent = `${sendSymbol}${rateFrom} = ${receiveSymbol}${rateTo.toFixed(6)}`;

  feeDisplay.textContent = `${sendSymbol}${FEE_AMOUNT.toFixed(2)}`;
}

// Format send amount with commas on blur
function formatSendInput() {
  const val = sendAmountInput.value;
  const num = parseAmount(val);
  if (val && !isNaN(num)) {
    sendAmountInput.value = formatNumber(num);
  }
}

// Update send currency UI
function setSendCurrency(code) {
  sendCurrency = code;
  sendFlag.textContent = CURRENCIES[code].flag;
  sendCode.textContent = code;
  updateConversion();
}

// Update receive currency UI
function setReceiveCurrency(code) {
  receiveCurrency = code;
  receiveFlag.textContent = CURRENCIES[code].flag;
  receiveCode.textContent = code;
  updateConversion();
}

// Close all dropdowns when clicking outside
function setupDropdownClose(dropdowns, buttons) {
  document.addEventListener('click', (e) => {
    const isDropdown = dropdowns.some(d => d.contains(e.target));
    const isButton = buttons.some(b => b?.contains(e.target));
    if (!isDropdown && !isButton) {
      dropdowns.forEach(d => {
        d.classList.remove('open');
        d.previousElementSibling?.setAttribute('aria-expanded', 'false');
      });
    }
  });
}

// Transfer type dropdown
changeTypeBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = transferTypeDropdown.classList.toggle('open');
  changeTypeBtn.setAttribute('aria-expanded', isOpen);
});

transferTypeDropdown.querySelectorAll('li').forEach(li => {
  li.addEventListener('click', (e) => {
    e.stopPropagation();
    transferType = li.dataset.value;
    transferTypeDisplay.textContent = transferType;
    transferTypeDropdown.classList.remove('open');
    changeTypeBtn.setAttribute('aria-expanded', 'false');
  });
});

// Send currency dropdown
sendCurrencyBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  receiveCurrencyDropdown.classList.remove('open');
  receiveCurrencyBtn.setAttribute('aria-expanded', 'false');
  const isOpen = sendCurrencyDropdown.classList.toggle('open');
  sendCurrencyBtn.setAttribute('aria-expanded', isOpen);
});

// Receive currency dropdown
receiveCurrencyBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  sendCurrencyDropdown.classList.remove('open');
  sendCurrencyBtn.setAttribute('aria-expanded', 'false');
  const isOpen = receiveCurrencyDropdown.classList.toggle('open');
  receiveCurrencyBtn.setAttribute('aria-expanded', isOpen);
});

// Swap currencies
swapBtn.addEventListener('click', () => {
  [sendCurrency, receiveCurrency] = [receiveCurrency, sendCurrency];
  setSendCurrency(sendCurrency);
  setReceiveCurrency(receiveCurrency);
  initCurrencyDropdown(sendCurrencyDropdown, sendCurrency, setSendCurrency);
  initCurrencyDropdown(receiveCurrencyDropdown, receiveCurrency, setReceiveCurrency);
});

// Input handling
sendAmountInput.addEventListener('input', updateConversion);
sendAmountInput.addEventListener('blur', formatSendInput);

// Send money button
document.getElementById('sendMoneyBtn').addEventListener('click', () => {
  alert(`Transfer initiated!\n\nType: ${transferType}\nAmount: ${CURRENCIES[sendCurrency].symbol}${formatNumber(parseAmount(sendAmountInput.value))}\nRecipient receives: ${receiveAmountDisplay.textContent}`);
});

// Initialize
initCurrencyDropdown(sendCurrencyDropdown, sendCurrency, setSendCurrency);
initCurrencyDropdown(receiveCurrencyDropdown, receiveCurrency, setReceiveCurrency);
updateConversion();

setupDropdownClose(
  [transferTypeDropdown, sendCurrencyDropdown, receiveCurrencyDropdown],
  [changeTypeBtn, sendCurrencyBtn, receiveCurrencyBtn]
);
