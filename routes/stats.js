const express = require("express")
const expenseModel = require("../models/expense.model")
const { default: mongoose } = require("mongoose")
const router = express.Router()

router.get('/summary',async (req,res,next)=>{
    try{

        //const user = req.query.userID

        const result = await expenseModel.aggregate([
            { $match : { status:'active'/*, user: mongoose.Types.ObjectId(userID) */} },
            { $group : {
                _id: null,
                totalExpense : {$sum: '$cost'},
                firstExpenseDate : { $min: '$date'}
            }}
        ]);

        if(result.length === 0){
            return res.json({ totalExpense: 0, averagePerMonth: 0 });
        }

        const {totalExpense, firstExpenseDate} = result[0]

        const totalMonths = ((new Date()).getFullYear() - firstExpenseDate.getFullYear()) * 12 
                            + ((new Date()).getMonth() - firstExpenseDate.getMonth()) + 1;

        const avgExpense = totalExpense/totalMonths;

        res.json({ totalExpense, averagePerMonth: Number(avgExpense.toFixed(2)) })

    }
    catch(err){
        next(err);
    }
})

router.get('/by-category', async (req,res,next)=>{
    try{

        const result = await expenseModel.aggregate([
            { $match: {status:"active"}},
            { $group: {
                _id: "$category",
                totalAmount: {$sum : "$cost"},
            }},
            { $sort: { totalAmount: -1 } }
        ])


        if(result.length === 0){
            return res.json({
                category: "",
                cost: 0
            })
        }

        res.json(result);

    }
    catch(err){
        next(err);
    }
})

router.get('/trends', async (req,res,next)=>{
    try{

        const result = await expenseModel.aggregate([
            { $match: {status:"active"}},
            { $group: {
                _id:{
                    year: {$year: "$date"},
                    month: {$month: "$date"}
                },
                cost: {$sum : "$cost"},
            }},
            { $sort: {"_id.year": 1, "_id.month":1}}
        ])

        res.json(result)

    }
    catch(err){
        next(err)
    }
})

module.exports = router