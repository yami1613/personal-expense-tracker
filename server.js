require('dotenv').config();

const express = require('express');
const connectDB = require('./config/db');
const expenseRoutes = require('./routes/route');

const app = express();

app.use(express.json());
app.use(express.static('public'));
app.use('/api/expenses', expenseRoutes);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();