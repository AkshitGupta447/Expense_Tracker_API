const mongoose = require("mongoose")

const dbconnect = async () => {
    try{
        await mongoose.connect(process.env.MONGO_URL).then(()=>
            console.log("DB connected")
        )
    }
    catch(err){
        console.log("Db connection failed : ", err)
        process.exit(1)
    }
}

module.exports = dbconnect