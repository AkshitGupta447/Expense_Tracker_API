const express = require('express')
const router = express.Router()

const expenseModel = require("../models/expense.model")

const csv = require('./expense.export');
router.use('/export',csv);


router.get('/',async (req,res,next)=>{
    console.log("Expences would be viwed here")

    try{
        const expenseData = await expenseModel.find({status:'active'}).sort({date: -1})

        res.status(200).json({
            success: true,
            count: expenseData.length,
            data: expenseData
        });
    }
    catch(err){
        next(err)
    }
    
})

router.post('/',async (req,res,next)=>{
    console.log("New Expense would be created")

    try{
        const {cost, title, category, tags, description, date, isRecurring} = req.body

        if (cost === undefined || title === undefined) {
            return res.status(400).json({ message: "Cost and title are required" });
        }

        const ExpenseData = {
            //user: req.user._id,
            cost, title,
            category : category || 'others',
            tags: Array.isArray(tags) ? tags : [],
            description: description || '',
            date: date ? new Date(date) : new Date(),
            isRecurring: isRecurring || false
        }

        const newexpense = await expenseModel.create(ExpenseData)

        res.status(201).json({
            success: true,
            data: newexpense
        });

    }
    catch(error){
        next(error)
    }
})

router.get('/:id',async (req,res,next)=>{
    console.log('Getting a particular expense in detail')

    try{
        const id = req.params.id

        const relatedData = await expenseModel.findById(id)

        if(!relatedData  ||  relatedData.status === 'deleted'){
            return res.status(404).json({
                errors: "Invalid Expense Id"
            })
        }

        res.status(200).json({
            success: true,
            data: relatedData
        })
    }
    catch(error){
        next(error)
    }
})

router.put('/:id',async (req,res,next)=>{
    try {
        const { id } = req.params;

        // Find the expense first
        const expense = await expenseModel.findById(id);

        if (!expense || expense.status === 'deleted') {
            return res.status(404).json({
                success: false,
                message: 'Expense not found or has been deleted'
            });
        }

        // Ensure the logged-in user owns the expense
        /*if (expense.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized to update this expense'
            });
        }*/

        // Whitelist allowed fields to update
        const allowedUpdates = ['cost', 'title', 'category', 'tags', 'description', 'date', 'isRecurring'];
        const updates = {};

        allowedUpdates.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        // Apply updates
        const updatedExpense = await expenseModel.findByIdAndUpdate(id, updates, { new: true, runValidators: true });

        res.status(200).json({
            success: true,
            data: updatedExpense
        });

    } catch (error) {
        next(error);
    }
})

router.delete('/:id',async (req,res,next)=>{
    try{
        const id = req.params.id
        const expense = await expenseModel.findById(id)

        if(!expense || expense.status === 'deleted'){
            return res.status(404).json({
                success: false,
                message: 'Expense not found or has been deleted'
            });
        }

        expense.status = 'deleted';
        await expense.save();

        res.status(200).json(expense)
    }
    catch(err){
        next(err)
    }
})


module.exports = router