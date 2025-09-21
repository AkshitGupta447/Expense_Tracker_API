const express = require('express')
const router = express.Router()

const recurring = require('../models/recurring-expense.model')

router.post('/',async (req,res,next)=>{
    try{
        const {amount, title, description, category, startDate, frequency,status} = req.body

        if(!title || !amount){
            return res.status(404).json({
                messege: "Title and Amount is required"
            })
        }

        if(frequency!=='daily' && frequency!=='weekly' && frequency!=='monthly'){
            return res.status(404).json({
                messege: "Frequency is Invalid"
            })
        }

        if(status !== "active" && status !== 'deleted'){
            return res.status(404).json({
                messege: "Status is Invalid",
                data: status
            })
        }

        const newrecurring = await recurring.create({
            amount, title, 
            description : description|| '', 
            category : category|| '',
            startDate : startDate || Date.now,
            frequency,
            status 
        })

        res.json({
            success: true,
            data: newrecurring
        })

    }
    catch(err){
        next(err);
    }
})

router.get('/',async (req,res,next)=>{
    try{

        const allrecurring = await recurring.find({status: "active"})

        res.json({
            success: true,
            data: allrecurring
        })

    }
    catch(err){
        next(err);
    }
})

router.delete('/:id',async (req,res,next)=>{
    try{

        const id = req.params.id;
        const findid = await recurring.findById(id)

        if(!findid || findid.status==='deleted'){
            res.status(400).json({
                message: "Invalid Expense Id"
            })
        }

        findid.status = 'deleted'
        await findid.save()

        res.json({
            messege: "Expense Deleted",
            data: findid
        })

    }
    catch(err){
        next(err);
    }
})

router.put('/:id', async (req, res, next) => {
    try {
        const id = req.params.id;
        const updates = req.body;  // Contains fields to update: amount, title, frequency, etc.

        // Find the recurring expense by ID
        const recurringItem = await recurring.findById(id);

        if (!recurringItem || recurringItem.status === 'deleted') {
            return res.status(400).json({
                message: "Invalid Recurring Expense ID"
            });
        }

        // Apply updates (only allow safe fields to be updated)
        const allowedFields = ['amount', 'title', 'description', 'category', 'startDate', 'frequency', 'status'];

        allowedFields.forEach(field => {
            if (updates[field] !== undefined) {
                recurringItem[field] = updates[field];
            }
        });

        // Validate frequency and status if they were updated
        if (updates.frequency && !['daily', 'weekly', 'monthly'].includes(updates.frequency)) {
            return res.status(400).json({ message: "Frequency is invalid" });
        }

        if (updates.status && !['active', 'deleted'].includes(updates.status)) {
            return res.status(400).json({ message: "Status is invalid" });
        }

        // Save the updated document
        await recurringItem.save();

        res.status(200).json({
            success: true,
            message: "Recurring expense updated successfully",
            data: recurringItem
        });

    } catch (err) {
        next(err);
    }
});


module.exports = router