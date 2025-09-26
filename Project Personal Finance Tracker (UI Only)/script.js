// Data and State
let transactions = [];

// Get DOM elements
const balanceElement = document.getElementById("total-balance");
const incomeElement = document.getElementById("total-income");
const expenseElement = document.getElementById("total-expense");
const transactionForm = document.getElementById("transaction-form");
const transactionList = document.getElementById("transaction-list");
const themeToggleBtn = document.getElementById("theme-toggle");
const initialBalanceModal = document.getElementById("initial-balance-modal");
const initialBalanceForm = document.getElementById("initial-balance-form");

let pieChart, barChart;

/**
 * Renders the transaction list in the UI.
 */
function renderTransactions() {
    transactionList.innerHTML = "";
    transactions.forEach(transaction => {
        const sign = transaction.type === "income" ? "+" : "-";
        const itemClass = transaction.type === "income" ? "income-item" : "expense-item";
        const item = document.createElement("li");
        item.classList.add(itemClass);
        item.innerHTML = `
            <span>${transaction.description}</span>
            <span>${sign}$${Math.abs(transaction.amount).toFixed(2)}</span>
            <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">
                ❌
            </button>
        `;
        transactionList.appendChild(item);
    });
}

/**
 * Calculates and updates the total balance, income, and expenses.
 */
function calculateBalance() {
    const totalIncome = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    const totalBalance = totalIncome - totalExpense;

    balanceElement.textContent = `$${totalBalance.toFixed(2)}`;
    incomeElement.textContent = `$${totalIncome.toFixed(2)}`;
    expenseElement.textContent = `$${totalExpense.toFixed(2)}`;
    
    updateCharts(totalIncome, totalExpense);
}

/**
 * Deletes a transaction by its ID.
 * @param {number} id - The ID of the transaction to delete.
 */
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    renderTransactions();
    calculateBalance();
}

/**
 * Adds a new transaction from the form data.
 * @param {Event} e - The form submission event.
 */
function addTransaction(e) {
    e.preventDefault();

    const description = document.getElementById("description").value;
    const amount = +document.getElementById("amount").value;
    const type = document.getElementById("type").value;

    const newTransaction = {
        id: Math.floor(Math.random() * 100000),
        description,
        amount,
        type,
        date: new Date()
    };

    transactions.push(newTransaction);
    renderTransactions();
    calculateBalance();
    
    document.getElementById("description").value = "";
    document.getElementById("amount").value = "";
}

/**
 * Renders and updates the Pie and Bar charts using Chart.js.
 * @param {number} totalIncome - The total income.
 * @param {number} totalExpense - The total expense.
 */
function updateCharts(totalIncome, totalExpense) {
    const pieCtx = document.getElementById('pie-chart').getContext('2d');
    if (pieChart) {
        pieChart.destroy();
    }
    pieChart = new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: ['Income', 'Expenses'],
            datasets: [{
                data: [totalIncome, totalExpense],
                backgroundColor: [
                    '#4CAF50',
                    '#F44336'
                ],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-light')
                    }
                }
            }
        }
    });

    const barCtx = document.getElementById('bar-chart').getContext('2d');
    if (barChart) {
        barChart.destroy();
    }
    
    const monthlyData = {};
    transactions.forEach(t => {
        const month = t.date.toLocaleString('default', { month: 'short' });
        if (!monthlyData[month]) {
            monthlyData[month] = { income: 0, expense: 0 };
        }
        if (t.type === 'income') {
            monthlyData[month].income += t.amount;
        } else {
            monthlyData[month].expense += t.amount;
        }
    });

    barChart = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: Object.keys(monthlyData),
            datasets: [{
                label: 'Income',
                data: Object.values(monthlyData).map(m => m.income),
                backgroundColor: '#4CAF50'
            }, {
                label: 'Expenses',
                data: Object.values(monthlyData).map(m => m.expense),
                backgroundColor: '#F44336'
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-light')
                    },
                    grid: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-light') + '30'
                    }
                },
                x: {
                    ticks: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-light')
                    },
                    grid: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-light') + '30'
                    }
                }
            },
            plugins: {
                legend: {
                    labels: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-light')
                    }
                }
            }
        }
    });
}

/**
 * Toggles dark mode on and off.
 */
function darkModeToggle() {
    document.body.classList.toggle("dark-mode");
    const isDarkMode = document.body.classList.contains("dark-mode");
    themeToggleBtn.textContent = isDarkMode ? "🌙 Light" : "☀️ Dark";
    calculateBalance();
}

// Event Listeners
initialBalanceForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const incomeAmount = parseFloat(document.getElementById('initial-balance-input').value);
    
    if (!isNaN(incomeAmount) && incomeAmount > 0) {
        transactions.push({
            id: Math.floor(Math.random() * 100000),
            description: "Starting Income",
            amount: incomeAmount,
            type: "income",
            date: new Date()
        });
    }

    initialBalanceModal.style.display = 'none';
    renderTransactions();
    calculateBalance();
});

transactionForm.addEventListener("submit", addTransaction);
themeToggleBtn.addEventListener("click", darkModeToggle);

// Initial setup
document.addEventListener("DOMContentLoaded", () => {
    initialBalanceModal.style.display = 'flex';
});