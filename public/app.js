const API_URL = '/api/expenses';

const expenseForm = document.getElementById('expenseForm');
const expenseList = document.getElementById('expenseList');
const totalAmount = document.getElementById('totalAmount');

// Fetch and display expenses
async function fetchExpenses() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Failed to fetch expenses');
        }

        const expenses = await response.json();

        displayExpenses(expenses);
        calculateTotal(expenses);

    } catch (error) {
        console.error(error);
        expenseList.innerHTML =
            '<p class="empty-message">Unable to load expenses.</p>';
    }
}

// Display expenses
function displayExpenses(expenses) {
    expenseList.innerHTML = '';

    if (expenses.length === 0) {
        expenseList.innerHTML =
            '<p class="empty-message">No expenses added yet.</p>';
        return;
    }

    expenses.forEach(expense => {
        const item = document.createElement('div');
        item.className = 'expense-item';

        const info = document.createElement('div');
        info.className = 'expense-info';

        const title = document.createElement('h3');
        title.textContent = expense.title;

        const category = document.createElement('p');
        category.textContent = expense.category;

        const amount = document.createElement('strong');
        amount.textContent = `₹${Number(expense.amount).toFixed(2)}`;

        info.append(title, category);

        const actions = document.createElement('div');
        actions.className = 'expense-actions';

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => editExpense(expense));

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.className = 'delete-btn';
        deleteButton.addEventListener('click', () => deleteExpense(expense._id));

        actions.append(editButton, deleteButton);
        item.append(info, amount, actions);

        expenseList.appendChild(item);
    });
}

// Calculate total expenses
function calculateTotal(expenses) {
    const total = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount),
        0
    );

    totalAmount.textContent = `₹${total.toFixed(2)}`;
}

// Add new expense
expenseForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const expense = {
        title: document.getElementById('title').value.trim(),
        amount: Number(document.getElementById('amount').value),
        category: document.getElementById('category').value
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(expense)
        });

        if (!response.ok) {
            throw new Error('Failed to add expense');
        }

        expenseForm.reset();
        fetchExpenses();

    } catch (error) {
        alert('Unable to add expense.');
        console.error(error);
    }
});

// Edit expense
async function editExpense(expense) {
    const newTitle = prompt('Enter new title:', expense.title);

    if (newTitle === null) return;

    const newAmount = prompt('Enter new amount:', expense.amount);

    if (newAmount === null) return;

    const amount = Number(newAmount);

    if (!newTitle.trim() || !Number.isFinite(amount) || amount <= 0) {
        alert('Please enter a valid title and amount.');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${expense._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: newTitle.trim(),
                amount,
                category: expense.category
            })
        });

        if (!response.ok) {
            throw new Error('Failed to update expense');
        }

        fetchExpenses();

    } catch (error) {
        alert('Unable to update expense.');
        console.error(error);
    }
}

// Delete expense
async function deleteExpense(id) {
    if (!confirm('Are you sure you want to delete this expense?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete expense');
        }

        fetchExpenses();

    } catch (error) {
        alert('Unable to delete expense.');
        console.error(error);
    }
}

// Load expenses when website opens
fetchExpenses();