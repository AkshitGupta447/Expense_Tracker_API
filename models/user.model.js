const mongoose = require("mongoose")
const bcrypt = require("bcrypt")
const validator = require('validator')

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        lowercase: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters long'],
        maxlength: [30, 'Username must be at most 30 characters long'],
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [validator.isEmail, 'Please enter a valid email address'],
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        trim: true,
        minlength: [8, 'Password must be at least 8 characters long'],
        select: false,  // Hides password by default when querying
    }
}, { timestamps: true });


// Keep Bcrypt in Models as this it his responsibility unless, Violates Single Responsibility Principle

// Hash password before saving - prev controller logic was manual, this would be called automatically
userSchema.pre('save', async function (next) {
    if(!this.isModified('password')) return next()
    this.password = await bcrypt.hash(this.password,10)
    next()
})

// Method to compare password
userSchema.methods.matchPassword = async function (entered_password) {
    return await bcrypt.compare(entered_password, this.password)
}


const userModel = mongoose.model('user',userSchema)
module.exports = userModel