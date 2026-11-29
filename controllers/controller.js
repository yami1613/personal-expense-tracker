const Expense = require('../models/Expense');

// GET all expenses
const getExpenses = async (req, res) => {
    try {
        const expenses = await Expense.find();
        res.status(200).json(expenses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST new expense
const addExpense = async (req, res) => {
    try {
        const { title, amount, category } = req.body;

        const expense = new Expense({
            title,
            amount,
            category
        });

        const savedExpense = await expense.save();

        res.status(201).json({
            message: 'Expense added successfully',
            expense: savedExpense
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// PUT update expense
const updateExpense = async (req, res) => {
    try {
        const updatedExpense = await Expense.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedExpense) {
            return res.status(404).json({
                message: 'Expense not found'
            });
        }

        res.status(200).json({
            message: 'Expense updated successfully',
            expense: updatedExpense
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE expense
const deleteExpense = async (req, res) => {
    try {
        const deletedExpense = await Expense.findByIdAndDelete(req.params.id);

        if (!deletedExpense) {
            return res.status(404).json({
                message: 'Expense not found'
            });
        }

        res.status(200).json({
            message: 'Expense deleted successfully'
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    getExpenses,
    addExpense,
    updateExpense,
    deleteExpense
};