import db from "../db/conn.mjs";

let getAll = async (req, res) => {
    //Choose Collection
    let grades = await db.collection("grades");

    //perform action
    let result = await grades.find({}).limit(10).toArray();

    //return result
    res.json(result);

}

let createOne=async(res,req)=>{
    let{class_id,learner_id,scores}=req.body;
    if(class_id && learner_id && scores){
        let grades=await db.collection("grades");
        let result=await grades.insertOne(scores,learner_id,class_id);
        res.status(201).json(result);
    }
    else{
        res.status(400).json({msg:"Insufficient data"});
    }
}


export default {getAll,createOne}