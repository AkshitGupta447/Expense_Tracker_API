const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const rateLimit = require("express-rate-limit")
const morgan = require("morgan")

const userRoutes = require('./routes/user.route')
const expenseRoute = require('./routes/expense.route')
const recurring = require('./routes/recurring.route')
const stats = require('./routes/stats')

const app = express()


if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

app.use(express.json())

app.use(cors())
app.use(helmet())

const limiter = rateLimit({
    windowMS: 10 * 60 * 1000,
    max: 100
})
app.use(limiter)


app.use('/api/v0/user',userRoutes);
app.use('/api/expenses',expenseRoute);
app.use('/api/recurring-expense',recurring);
app.use('/api/expense/stats',stats)

module.exports = app;