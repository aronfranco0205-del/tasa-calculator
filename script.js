const API_URL = 'https://api.exchangerate.fun/latest';

async function fetchRates() {
  const response = await fetch(`${API_URL}?base=USD`);
  if (!response.ok) throw new Error('Error al obtener tasas');
  const data = await response.json();
  return data.rates;
}

function convert(amount, from, to, rates) {
  const fromRate = from === 'USDT' ? 1 : rates[from];
  const toRate = to === 'USDT' ? 1 : rates[to];

  if (!fromRate || !toRate) {
    throw new Error(`Tasa no disponible para ${from} o ${to}`);
  }

  const amountInUSD = amount / fromRate;
  return amountInUSD * toRate;
}

async function handleConvert() {
  const btn = document.getElementById('convert-btn');
  const resultDiv = document.getElementById('result');

  const amount = parseFloat(document.getElementById('amount').value);
  const from = document.getElementById('from-currency').value;
  const to = document.getElementById('to-currency').value;

  if (isNaN(amount) || amount <= 0) {
    showResult('Ingresa una cantidad válida mayor a 0.', true);
    return;
  }

  if (from === to) {
    showResult(`${amount} ${from} = ${amount} ${to}`);
    return;
  }

  btn.disabled = true;
  resultDiv.style.display = 'none';

  try {
    const rates = await fetchRates();
    const converted = convert(amount, from, to, rates);

    const formatted = converted.toLocaleString('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4
    });

    showResult(`${amount.toLocaleString()} ${from} = ${formatted} ${to}`);
  } catch (error) {
    showResult(error.message, true);
  } finally {
    btn.disabled = false;
  }
}

function showResult(text, isError = false) {
  const div = document.getElementById('result');
  div.textContent = text;
  div.className = isError ? 'result error' : 'result';
  div.style.display = 'block';
}

function swapCurrencies() {
  const from = document.getElementById('from-currency');
  const to = document.getElementById('to-currency');
  [from.value, to.value] = [to.value, from.value];
}

document.getElementById('convert-btn').addEventListener('click', handleConvert);
document.getElementById('swap-btn').addEventListener('click', swapCurrencies);
window.addEventListener('load', handleConvert);