const express = require('express')
const router = express.Router()

const expense = require('../models/expense.model')
const recurring = require('../models/recurring-expense.model')

const { Parser } = require('json2csv')


router.get('/',async (req,res,next)=>{
    try{

        const expenses = await expense.find({status:"active"}).lean()
        console.log(expenses)

        if(!expenses){
            return res.status(400).json({
                success: false,
                messege: "No expense to convert into csv file"
            })
        }

        const column = ["cost", "title", "description", "tags", "category", "date", "isRecurring"]
        const column_object = {column}

        const parser = new Parser(column_object)

        const formattedExpenses = expenses.map(e => ({
            cost: e.cost,
            title: e.title,
            description: e.description || '',
            tags: JSON.stringify(e.tags || []),
            category: e.category || '',
            date: e.date,
            isRecurring: e.isRecurring
        }));

        const csv = expenses.length === 0
            ? column.join(',') + '\n'
            : parser.parse(formattedExpenses);



        const RecExpenses = await recurring.find({status:"active"}).lean()
        console.log(RecExpenses)

        const rec_col = ["amount","title","description","category","startDate","frequency"]
        const rec_object = {rec_col}

        const parser1 = new Parser(rec_object)

        const formattedRecurring = RecExpenses.map(e => ({
            amount: e.amount,
            title: e.title,
            description: e.description || '',
            category: e.category || '',
            startDate: e.startDate,
            frequency: e.frequency
        }));

        const csv1 = RecExpenses.length === 0
            ? rec_col.join(',') + '\n'
            : parser1.parse(formattedRecurring);

        
        const finalcsv = `${csv} \n\n--- Recurring Expenses ---\n\n ${csv1}`

        res.header('Content-Type','text/csv')
        res.attachment('expense-export.csv')
        
        return res.send(finalcsv)

    }
    catch(err){
        next(err);
    }
})


module.exports = router