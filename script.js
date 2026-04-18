const ageRange = document.getElementById('ageRange');
const ageValue = document.getElementById('ageValue');
const allowanceInput = document.getElementById('allowanceInput');
const resultArea = document.getElementById('resultArea');
const statusMessage = document.getElementById('statusMessage');
const comparisonText = document.getElementById('comparisonText');
const averageValue = document.getElementById('averageValue');
const rangeValue = document.getElementById('rangeValue');
const distributionList = document.getElementById('distributionList');
const resultAge = document.getElementById('resultAge');
const resultAllowance = document.getElementById('resultAllowance');

const bucketMidpoints = [0, 5.5, 15.5, 25.5, 35.5, 45.5, 55.5, 65.5, 75.5, 90];

const dataset = {
  rows: [
    { c: [{ v: '0 €' }, { v: 33.67346939 }, { v: 9.8 }, { v: 4.5 }] },
    { c: [{ v: '1 bis 10 €' }, { v: 47.04081633 }, { v: 10.9 }, { v: 1.4 }] },
    { c: [{ v: '11 bis 20 €' }, { v: 13.7755102 }, { v: 36.9 }, { v: 5.9 }] },
    { c: [{ v: '21 bis 30 €' }, { v: 2.448979592 }, { v: 21.0 }, { v: 5.5 }] },
    { c: [{ v: '31 bis 40 €' }, { v: 1.326530612 }, { v: 9.2 }, { v: 13.1 }] },
    { c: [{ v: '41 bis 50 €' }, { v: 0.8163265306 }, { v: 6.8 }, { v: 19.3 }] },
    { c: [{ v: '51 bis 60 €' }, { v: 0.0 }, { v: 1.7 }, { v: 5.2 }] },
    { c: [{ v: '61 bis 70 €' }, { v: 0.2040816327 }, { v: 0.3 }, { v: 5.2 }] },
    { c: [{ v: '71 bis 80 €' }, { v: 0.306122449 }, { v: 0.9 }, { v: 9.7 }] },
    { c: [{ v: 'mehr als 80 €' }, { v: 0.4081632653 }, { v: 2.4 }, { v: 30.3 }] },
  ]
};

function getAgeColumn(age) {
  if (age <= 10) return 1;
  if (age <= 13) return 2;
  return 3;
}

function formatCurrency(value) {
  return value.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 1 });
}

function computeStatistics(columnIndex) {
  const rows = dataset.rows;
  let totalPercent = 0;
  let weightedSum = 0;
  const values = [];

  rows.forEach((row, index) => {
    const cell = row.c[columnIndex];
    const percent = cell && typeof cell.v === 'number' ? cell.v : 0;
    totalPercent += percent;
    weightedSum += bucketMidpoints[index] * percent;
    values.push({ bucket: row.c[0]?.v || '', percent });
  });

  const average = totalPercent ? weightedSum / totalPercent : 0;
  const distribution = values.map((item, index) => ({ ...item, midpoint: bucketMidpoints[index] }));
  const activeBuckets = distribution.filter(item => item.percent > 0);
  const rangeMin = activeBuckets[0]?.midpoint ?? 0;
  const rangeMax = activeBuckets[activeBuckets.length - 1]?.midpoint ?? 0;

  return {
    average,
    rangeMin,
    rangeMax,
    values: distribution,
  };
}

function updateUI() {
  const age = parseInt(ageRange.value, 10);
  const allowance = parseFloat(allowanceInput.value) || 0;
  ageValue.textContent = age;
  resultAge.textContent = age;
  resultAllowance.textContent = formatCurrency(allowance);

  const columnIndex = getAgeColumn(age);
  const stats = computeStatistics(columnIndex);

  averageValue.textContent = formatCurrency(stats.average);
  rangeValue.textContent = `${formatCurrency(stats.rangeMin)} - ${formatCurrency(stats.rangeMax)}`;

  const diff = allowance - stats.average;
  const absDiff = Math.abs(diff);
  if (absDiff < 3) {
    comparisonText.textContent = 'Dein Taschengeld liegt nahe am typischen Mittelwert für deine Altersgruppe.';
  } else if (diff > 0) {
    comparisonText.textContent = `Dein Taschengeld liegt etwa ${formatCurrency(absDiff)} über dem Durchschnitt.`;
  } else {
    comparisonText.textContent = `Dein Taschengeld liegt etwa ${formatCurrency(absDiff)} unter dem Durchschnitt.`;
  }

  distributionList.innerHTML = '';
  stats.values.forEach(item => {
    const percentText = `${item.percent.toFixed(1).replace('.', ',')} %`;
    const row = document.createElement('div');
    row.className = 'distribution-item';
    row.innerHTML = `
      <div>
        <strong>${item.bucket}</strong>
        <div class="bar"><div class="bar-fill" style="width: ${Math.min(item.percent, 100)}%"></div></div>
      </div>
      <div class="bar-value">${percentText}</div>
    `;
    distributionList.appendChild(row);
  });
}

function init() {
  statusMessage.textContent = 'Daten lokal geladen.';
  statusMessage.style.color = '#9fb4cc';
  resultArea.classList.remove('hidden');
  updateUI();
}

ageRange.addEventListener('input', updateUI);
allowanceInput.addEventListener('input', updateUI);
init();
