const express = require('express');
const router = express.Router();

const {
    getExpenses,
    addExpense,
    updateExpense,
    deleteExpense
} = require('../controllers/controller');

// GET all expenses
router.get('/', getExpenses);

// POST new expense
router.post('/', addExpense);

// PUT update expense
router.put('/:id', updateExpense);

// DELETE expense
router.delete('/:id', deleteExpense);

module.exports = router;