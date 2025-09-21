const express = require('express')
const router = express.Router()

const userModel = require('../models/user.model')
const {body, validationResult} = require('express-validator')

router.post('/register',
    body('username').trim().isLength({min:3,max:30}).toLowerCase(),
    body('password').trim().isLength({min:8}),
    body('email').isEmail(),
    async (req,res,next)=>{

        const errors = validationResult(req)
        if(!errors.isEmpty()){
            console.log("Validation Failed, incorrect input")
            return res.status(400).json({ errors: errors.array() });
        }

        const {username,password,email} = req.body
        
        try{
            const existingUser = await userModel.findOne({ $or: [{ email }, { username }] });
            if (existingUser) {
                return res.status(400).json({ message: 'User with this email or username already exists' });
            }
    
            const newUser = await userModel.create({
                username,password,email
            })
    
            if(!newUser){
                console.log("DB was unable to create user")
                return next("User was unable to be created by DB")
            }
    
            res.status(201).json({
                _id: newUser._id,
                username: newUser.username,
                email: newUser.email,
            });
        }
        catch(err){
            next(err)
        }
    
})

module.exports = router