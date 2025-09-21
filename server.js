const dotenv = require("dotenv")
const app = require('./app')
const db_connect = require('./config/db.config')

// Loading & Validate Environment Variables
dotenv.config()

if(!process.env.MONGO_URL || !process.env.PORT){
    console.error("Missing Required Environmental Variables")
    process.exit(1)
}

// DB connection
db_connect()
    .then(()=> console.log("DB connected successfully"))
    .catch((err)=>{
        console.error("DB connection failed : ",err)
        process.exit(1)
    })

// Start Server
const server = app.listen(process.env.PORT, ()=>{
    console.log(`server running on ${process.env.PORT} & in mode ${process.env.NODE_ENV}`)
});

// Graceful Shutdown
process.on('unhandledRejection',(err)=>{
    console.error('Unhandled rejection', err)
    server.close(()=> process.exit(1))
})

process.on('SIGTERM', ()=>{
    console.log("SIGTERM recieved")
    server.close(()=>console.log("Process Terminated"))
})