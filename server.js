const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Expense = require('./models/Expense');
const app = express();
mongoose.connect(process.env.MONGO_URI)  // useNewUrlParser: true,
    // useUnifiedTopology: true
// })
    .then(() => console.log('MongoDB Connected Successfully!'))
    .catch((error) => console.log('MongoDB Connection Error:', error));

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Welcome to Personal Expense Tracker API!');
});

app.get('/api/expenses', async (req, res) => {
    try {
        const expenses = await Expense.find();
        res.json(expenses);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching expenses",
            error: error.message
        });
    }
});

let expenses = [
    {
        id: 1,
        title: "Food",
        amount: 200,
        category: "Personal"
    },
    {
        id: 2,
        title: "Travel",
        amount: 100,
        category: "Transport"
    }
];

app.post('/api/expenses', async (req, res) => {
    try {
        const newExpense = new Expense({
            title: req.body.title,
            amount: req.body.amount,
            category: req.body.category
        });

        const savedExpense = await newExpense.save();

        res.status(201).json({
            message: "Expense added successfully",
            expense: savedExpense
        });

    } catch (error) {
        res.status(500).json({
            message: "Error adding expense",
            error: error.message
        });
    }
});
app.put('/api/expenses/:id', async (req, res) => {
    try {
        const updatedExpense = await Expense.findByIdAndUpdate(
            req.params.id,
            {
                title: req.body.title,
                amount: req.body.amount,
                category: req.body.category
            },
            { new: true, runValidators: true }
        );

        if (!updatedExpense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.json({
            message: "Expense updated successfully",
            expense: updatedExpense
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating expense",
            error: error.message
        });
    }
});
app.delete('/api/expenses/:id', async (req, res) => {
    try {
        const deletedExpense = await Expense.findByIdAndDelete(req.params.id);

        if (!deletedExpense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.json({
            message: "Expense deleted successfully",
            expense: deletedExpense
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting expense",
            error: error.message
        });
    }
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
