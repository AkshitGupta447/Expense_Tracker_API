const mongoose = require("mongoose")

const recurringSchema = new mongoose.Schema({
    amount: {
        type: Number,
        required: [true, "Amount is required"]
    },
    title: {
        type: String,
        required: [true, "Title is required"]
    },
    description: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        default: ''
    },
    startDate: {type:Date, default:Date.now},
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly'], required: [true, "Frequency is required"]},
    status: { 
        type: String,
        enum: ['active', 'deleted'],
        default: 'active'
    },
})

module.exports = mongoose.model('recurring',recurringSchema)
