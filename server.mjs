//import
import express from "express";
import dotenv from "dotenv";
import log from "./middleware/loggingMiddleware.mjs"
import gradeRoutes from "./routes/gradeRoutes.mjs";
//setups
dotenv.config();
const app=express();
const PORT=process.env.PORT||3000;

//middleware
app.use(express.json());
app.use(log);
//route
app.use("/api/grades",gradeRoutes);
//error handling
app.use((err,req,res,next)=>{
    res.status(err.status||500).json({msg:err.message});
});
//listen
app.listen(PORT,(req,res)=>{
    console.log(`server listening at ${PORT}`);
})