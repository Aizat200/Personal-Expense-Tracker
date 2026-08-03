// Personal Expense Tracker - Main JavaScript

// Data storage
const expenses = JSON.parse(localStorage.getItem('expenses')) || [];

// DOM Elements
const descInput = document.getElementById('desc');
const amtInput = document.getElementById('amt');
const catInput = document.getElementById('cat');
const dateInput = document.getElementById('date');
const expenseForm = document.getElementById('expenseForm');
const recentDiv = document.getElementById('recentExpenses');

const addViewBtn = document.getElementById('addViewBtn');
const reportViewBtn = document.getElementById('reportViewBtn');
const addView = document.getElementById('addView');
const reportView = document.getElementById('reportView');

const monthSelect = document.getElementById('monthSelect');
const totalExp = document.getElementById('totalExp');
const totalTrans = document.getElementById('totalTrans');
const totalCat = document.getElementById('totalCat');

// Chart instances
let categoryChart, dailyChart;

// Category colors
const categoryColors = {
  Food: '#FF6384',
  Transport: '#36A2EB',
  Entertainment: '#FFCE56',
  Bills: '#4BC0C0',
  Shopping: '#9966FF',
  Healthcare: '#FF9F40',
  Education: '#FF6384',
  Other: '#C9CBCF'
};

// Save expenses to localStorage
function saveExpenses() {
  localStorage.setItem('expenses', JSON.stringify(expenses));
}

// Render recent expenses
function renderRecent() {
  recentDiv.innerHTML = '';
  const sorted = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
  
  if (sorted.length === 0) {
    recentDiv.innerHTML = '<p class="text-gray-500 text-center py-8">No expenses yet.</p>';
    return;
  }
  
  sorted.forEach(exp => {
    const div = document.createElement('div');
    div.className = "flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition";
    div.innerHTML = `
      <div class="flex-1">
        <p class="font-medium">${exp.description}</p>
        <p class="text-sm text-gray-500">${exp.category} • ${exp.date}</p>
      </div>
      <div class="flex items-center gap-3">
        <span class="font-bold text-purple-600">RM${exp.amount.toFixed(2)}</span>
        <button class="text-red-500 hover:text-red-700">Delete</button>
      </div>
    `;
    
    div.querySelector('button').onclick = () => {
      const index = expenses.findIndex(e => e.id === exp.id);
      expenses.splice(index, 1);
      saveExpenses();
      renderRecent();
      renderReport();
    };
    
    recentDiv.appendChild(div);
  });
}

// Get expenses for a specific month
function getMonthlyExpenses(month) {
  return expenses.filter(exp => exp.date.startsWith(month));
}

// Get category data for charts
function getCategoryData(month) {
  const data = {};
  getMonthlyExpenses(month).forEach(exp => {
    data[exp.category] = (data[exp.category] || 0) + exp.amount;
  });
  return Object.entries(data).map(([k, v]) => ({ label: k, value: v }));
}

// Get daily data for charts
function getDailyData(month) {
  const data = {};
  getMonthlyExpenses(month).forEach(exp => {
    const day = exp.date.split('-')[2];
    data[day] = (data[day] || 0) + exp.amount;
  });
  return Object.entries(data).map(([k, v]) => ({ day: `Day ${k}`, value: v }));
}

// Render monthly report
function renderReport() {
  const month = monthSelect.value || new Date().toISOString().slice(0, 7);
  const monthly = getMonthlyExpenses(month);

  // Update summary cards
  totalExp.innerText = `RM${monthly.reduce((a, b) => a + b.amount, 0).toFixed(2)}`;
  totalTrans.innerText = monthly.length;
  totalCat.innerText = getCategoryData(month).length;

  // Category Chart (Pie)
  const catData = getCategoryData(month);
  if (categoryChart) categoryChart.destroy();
  categoryChart = new Chart(document.getElementById('categoryChart'), {
    type: 'pie',
    data: {
      labels: catData.map(d => d.label),
      datasets: [{
        data: catData.map(d => d.value),
        backgroundColor: catData.map(d => categoryColors[d.label])
      }]
    },
    options: {
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  });

  // Daily Chart (Bar)
  const dailyData = getDailyData(month);
  if (dailyChart) dailyChart.destroy();
  dailyChart = new Chart(document.getElementById('dailyChart'), {
    type: 'bar',
    data: {
      labels: dailyData.map(d => d.day),
      datasets: [{
        label: 'Amount',
        data: dailyData.map(d => d.value),
        backgroundColor: '#8b5cf6'
      }]
    },
    options: {
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}

// Form submission handler
expenseForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const newExp = {
    id: Date.now(),
    description: descInput.value,
    amount: parseFloat(amtInput.value),
    category: catInput.value,
    date: dateInput.value
  };
  
  expenses.push(newExp);
  saveExpenses();
  renderRecent();
  renderReport();
  expenseForm.reset();
});

// View switching handlers
addViewBtn.onclick = () => {
  addView.classList.remove('hidden');
  reportView.classList.add('hidden');
  addViewBtn.classList.add('bg-purple-600', 'text-white');
  addViewBtn.classList.remove('bg-gray-100', 'text-gray-600');
  reportViewBtn.classList.remove('bg-purple-600', 'text-white');
  reportViewBtn.classList.add('bg-gray-100', 'text-gray-600');
};

reportViewBtn.onclick = () => {
  addView.classList.add('hidden');
  reportView.classList.remove('hidden');
  addViewBtn.classList.remove('bg-purple-600', 'text-white');
  addViewBtn.classList.add('bg-gray-100', 'text-gray-600');
  reportViewBtn.classList.add('bg-purple-600', 'text-white');
  reportViewBtn.classList.remove('bg-gray-100', 'text-gray-600');
  renderReport();
};

// Month selector change handler
monthSelect.addEventListener('change', renderReport);

// Initialize
monthSelect.value = new Date().toISOString().slice(0, 7);
renderRecent();
renderReport();
