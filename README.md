# Personal Expense Tracker API

A RESTful API built using Node.js, Express.js, and MongoDB to manage personal expenses.

## Features

- Add a new expense
- View all expenses
- Update existing expenses
- Delete expenses
- Store expense data in MongoDB Atlas
- Validate required fields

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Postman

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/expenses | Get all expenses |
| POST | /api/expenses | Add an expense |
| PUT | /api/expenses/:id | Update an expense |
| DELETE | /api/expenses/:id | Delete an expense |

## Installation

1. Clone the repository.
2. Install dependencies:

   npm install

3. Create a .env file and add:

   MONGO_URI=your_mongodb_connection_string

4. Start the server:

   npm start

Server runs at http://localhost:3000