
// ========================================
// MONETA — PERSONAL EXPENSE TRACKER
// Frontend Application
// ========================================

const API_URL = '/api/expenses';

// DOM elements
const expenseList = document.getElementById('expenseList');
const emptyState = document.getElementById('emptyState');
const expenseModal = document.getElementById('expenseModal');
const expenseForm = document.getElementById('expenseForm');

const totalExpensesEl = document.getElementById('totalExpenses');
const monthlyExpensesEl = document.getElementById('monthlyExpenses');
const transactionCountEl = document.getElementById('transactionCount');

const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');

const themeToggle = document.getElementById('themeToggle');
const toast = document.getElementById('toast');

let expenses = [];
let editingExpenseId = null;
let categoryChart = null;
let toastTimer = null;

// Category chart colors
const chartColors = [
    '#82947b',
    '#c3a98a',
    '#9cabc1',
    '#c58c83',
    '#b6a8c8',
    '#d0bd75',
    '#8faeaa'
];

// Currency formatter
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
}

// Date formatter
function formatDate(dateValue) {
    if (!dateValue) return 'Date unavailable';

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return 'Date unavailable';
    }

    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

// Toast notification
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2800);
}

// ========================================
// FETCH EXPENSES
// ========================================

async function fetchExpenses() {
    expenseList.innerHTML =
        '<div class="loading-state">Loading your transactions...</div>';

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Unable to fetch expenses.');
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error('Unexpected server response.');
        }

        expenses = data;

        renderDashboard();

    } catch (error) {
        console.error('Fetch Error:', error);

        expenseList.innerHTML = `
            <div class="loading-state">
                Unable to load expenses.<br>
                <span>Please check that your backend and database are running.</span>
            </div>
        `;

        showToast('Could not connect to the server.');
    }
}

// ========================================
// RENDER DASHBOARD
// ========================================

function renderDashboard() {
    updateSummary();
    renderTransactions();
    renderCategoryChart();
}

// ========================================
// SUMMARY CALCULATIONS
// ========================================

function updateSummary() {
    const total = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount || 0),
        0
    );

    const now = new Date();

    const monthlyExpenses = expenses
        .filter(expense => {
            const date = new Date(expense.createdAt || expense.updatedAt);

            return !Number.isNaN(date.getTime()) &&
                date.getMonth() === now.getMonth() &&
                date.getFullYear() === now.getFullYear();
        })
        .reduce((sum, expense) => {
            return sum + Number(expense.amount || 0);
        }, 0);

    totalExpensesEl.textContent = formatCurrency(total);
    monthlyExpensesEl.textContent = formatCurrency(monthlyExpenses);
    transactionCountEl.textContent = expenses.length;

    document.getElementById('chartTotal').textContent =
        formatCurrency(total);
}

// ========================================
// RENDER TRANSACTIONS
// ========================================

function renderTransactions() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filteredExpenses = expenses.filter(expense => {
        const matchesSearch = String(expense.title || '')
            .toLowerCase()
            .includes(searchTerm);

        const matchesCategory =
            selectedCategory === 'all' ||
            expense.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    expenseList.innerHTML = '';

    if (filteredExpenses.length === 0) {
        emptyState.classList.remove('hidden');

        if (expenses.length === 0) {
            emptyState.querySelector('h3').textContent =
                'No expenses yet';

            emptyState.querySelector('p').textContent =
                'Your transactions will appear here.';
        } else {
            emptyState.querySelector('h3').textContent =
                'No matching transactions';

            emptyState.querySelector('p').textContent =
                'Try changing your search or category filter.';
        }

        return;
    }

    emptyState.classList.add('hidden');

    // Newest first
    filteredExpenses.sort((a, b) => {
        return new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0);
    });

    filteredExpenses.forEach(expense => {
        const row = document.createElement('div');

        row.className = 'expense-row';

        const details = document.createElement('div');

        const title = document.createElement('div');
        title.className = 'expense-name';
        title.textContent = expense.title;

        const date = document.createElement('span');
        date.className = 'expense-date';
        date.textContent = formatDate(
            expense.createdAt || expense.updatedAt
        );

        details.append(title, date);

        const category = document.createElement('div');

        const badge = document.createElement('span');
        badge.className = 'category-badge';
        badge.textContent = expense.category;

        category.appendChild(badge);

        const amount = document.createElement('div');
        amount.className = 'expense-amount';
        amount.textContent = formatCurrency(expense.amount);

        const actions = document.createElement('div');
        actions.className = 'action-buttons';

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.textContent = '✎';
        editButton.title = 'Edit expense';

        editButton.addEventListener('click', () => {
            openEditModal(expense);
        });

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'delete-btn';
        deleteButton.textContent = '×';
        deleteButton.title = 'Delete expense';

        deleteButton.addEventListener('click', () => {
            deleteExpense(expense._id);
        });

        actions.append(editButton, deleteButton);

        row.append(details, category, amount, actions);

        expenseList.appendChild(row);
    });
}

// ========================================
// ADD EXPENSE
// ========================================

async function addExpense(expenseData) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(expenseData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not add expense.');
        }

        showToast('Expense added successfully!');

        closeExpenseModal();
        await fetchExpenses();

    } catch (error) {
        console.error('Add Error:', error);
        showToast(error.message);
    }
}

// ========================================
// EDIT EXPENSE
// ========================================

function openEditModal(expense) {
    editingExpenseId = expense._id;

    document.getElementById('modalTitle').textContent =
        'Edit expense';

    document.getElementById('expenseTitle').value =
        expense.title;

    document.getElementById('expenseAmount').value =
        expense.amount;

    document.getElementById('expenseCategory').value =
        expense.category;

    document.getElementById('submitExpense').textContent =
        'Update expense';

    document.getElementById('formError').textContent = '';

    expenseModal.classList.remove('hidden');
}

async function updateExpense(expenseData) {
    try {
        const response = await fetch(
            `${API_URL}/${encodeURIComponent(editingExpenseId)}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(expenseData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not update expense.');
        }

        showToast('Expense updated successfully!');

        closeExpenseModal();
        await fetchExpenses();

    } catch (error) {
        console.error('Update Error:', error);
        showToast(error.message);
    }
}

// ========================================
// DELETE EXPENSE
// ========================================

async function deleteExpense(id) {
    const confirmed = confirm(
        'Are you sure you want to delete this expense?'
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: 'DELETE'
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not delete expense.');
        }

        showToast('Expense deleted successfully!');

        await fetchExpenses();

    } catch (error) {
        console.error('Delete Error:', error);
        showToast(error.message);
    }
}

// ========================================
// MODAL CONTROLS
// ========================================

function openExpenseModal() {
    editingExpenseId = null;

    expenseForm.reset();

    document.getElementById('modalTitle').textContent =
        'Add an expense';

    document.getElementById('submitExpense').textContent =
        'Save expense';

    document.getElementById('formError').textContent = '';

    expenseModal.classList.remove('hidden');

    document.getElementById('expenseTitle').focus();
}

function closeExpenseModal() {
    expenseModal.classList.add('hidden');

    expenseForm.reset();

    editingExpenseId = null;

    document.getElementById('formError').textContent = '';
}

document.getElementById('addExpenseBtn')
    .addEventListener('click', openExpenseModal);

document.getElementById('emptyAddBtn')
    .addEventListener('click', openExpenseModal);

document.getElementById('closeModal')
    .addEventListener('click', closeExpenseModal);

expenseModal.addEventListener('click', event => {
    if (event.target === expenseModal) {
        closeExpenseModal();
    }
});

document.addEventListener('keydown', event => {
    if (
        event.key === 'Escape' &&
        !expenseModal.classList.contains('hidden')
    ) {
        closeExpenseModal();
    }
});

// ========================================
// FORM SUBMISSION
// ========================================

expenseForm.addEventListener('submit', async event => {
    event.preventDefault();

    const title = document
        .getElementById('expenseTitle')
        .value.trim();

    const amount = Number(
        document.getElementById('expenseAmount').value
    );

    const category = document
        .getElementById('expenseCategory')
        .value;

    const errorElement = document.getElementById('formError');

    errorElement.textContent = '';

    if (!title || !category || !Number.isFinite(amount) || amount <= 0) {
        errorElement.textContent =
            'Please enter a valid title, amount and category.';
        return;
    }

    const expenseData = {
        title,
        amount,
        category
    };

    const submitButton = document.getElementById('submitExpense');

    submitButton.disabled = true;
    submitButton.textContent = 'Saving...';

    try {
        if (editingExpenseId) {
            await updateExpense(expenseData);
        } else {
            await addExpense(expenseData);
        }
    } finally {
        submitButton.disabled = false;

        if (!expenseModal.classList.contains('hidden')) {
            submitButton.textContent = editingExpenseId
                ? 'Update expense'
                : 'Save expense';
        }
    }
});

// ========================================
// SEARCH AND FILTER
// ========================================

searchInput.addEventListener('input', renderTransactions);

categoryFilter.addEventListener('change', renderTransactions);

// ========================================
// CATEGORY ANALYTICS CHART
// ========================================

function renderCategoryChart() {
    const categoryTotals = {};

    expenses.forEach(expense => {
        const category = expense.category || 'Other';

        categoryTotals[category] =
            (categoryTotals[category] || 0) +
            Number(expense.amount || 0);
    });

    const labels = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);

    const canvas = document.getElementById('categoryChart');

    const legend = document.getElementById('categoryLegend');

    if (categoryChart) {
        categoryChart.destroy();
        categoryChart = null;
    }

    legend.innerHTML = '';

    if (labels.length === 0) {
        legend.innerHTML =
            '<p class="muted-text">No spending data available yet.</p>';
        return;
    }

    if (typeof Chart === 'undefined') {
        legend.innerHTML =
            '<p class="muted-text">Chart library could not load.</p>';
        return;
    }

    categoryChart = new Chart(canvas, {
        type: 'doughnut',

        data: {
            labels: labels,

            datasets: [{
                data: values,
                backgroundColor: labels.map(
                    (_, index) => chartColors[index % chartColors.length]
                ),
                borderWidth: 0,
                hoverOffset: 7
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '76%',

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: context => {
                            return ' ' + formatCurrency(context.raw);
                        }
                    }
                }
            }
        }
    });

    labels.forEach((label, index) => {
        const item = document.createElement('div');
        item.className = 'legend-item';

        const nameContainer = document.createElement('div');
        nameContainer.className = 'legend-name';

        const dot = document.createElement('span');
        dot.className = 'legend-dot';

        dot.style.backgroundColor =
            chartColors[index % chartColors.length];

        const name = document.createElement('span');
        name.textContent = label;

        nameContainer.append(dot, name);

        const amount = document.createElement('span');
        amount.className = 'legend-amount';
        amount.textContent = formatCurrency(values[index]);

        item.append(nameContainer, amount);

        legend.appendChild(item);
    });
}

// ========================================
// LIGHT / DARK MODE
// ========================================

function applyTheme(theme) {
    const isDark = theme === 'dark';

    document.body.classList.toggle('dark-theme', isDark);

    themeToggle.textContent = isDark ? '☀' : '☾';

    themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );

    localStorage.setItem('moneta-theme', theme);

    if (categoryChart) {
        categoryChart.update();
    }
}

const savedTheme = localStorage.getItem('moneta-theme') || 'light';

applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
    const newTheme = document.body.classList.contains('dark-theme')
        ? 'light'
        : 'dark';

    applyTheme(newTheme);
});

// ========================================
// DATE DISPLAY
// ========================================

document.getElementById('todayDate').textContent =
    new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

// ========================================
// INITIALIZE APPLICATION
// ========================================

fetchExpenses();
