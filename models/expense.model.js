const mongoose = require('mongoose')

const expenseSchema = new mongoose.Schema({
    cost:{
        required: [true, "Cost is required"],
        type: Number,
    },
    title:{
        required: [true, "Title is required"],
        type: String
    },
    description:{
        type: String
    },
    tags:{
        type: [String],
        default: []
    },
    category:{
        type: String,
        enum: ['food', 'rent', 'entertainment', 'utilities', 'transportation', 'other'],
        default: 'others'
    },
    date: {
        type: Date,
        default: Date.now,
    },
    isRecurring: {
        type: Boolean,
        default: false,
    },
    status: {
        type: String,
        enum: ['active', 'deleted'],
        default: 'active',
    }
    /*user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },*/
},{
    timestamps:true
})

module.exports = mongoose.model('Expense',expenseSchema);