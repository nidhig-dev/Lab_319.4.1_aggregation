import {MongoClient} from "mongodb";
import dotenv from "dotenv";

dotenv.config();
//load conn string
const connectionString = process.env.atlasURI||"";
const client=new MongoClient(connectionString);

//establish db conn
let conn;
try{
    conn=await client.connect();
}catch(err){
    console.error(err.message);
    process.exit(1);
}
//choose db and export
let db=conn.db('sample_training');
//Validation
// Run collMod

// const result = await db.command({
//     collMod: "grades",
//     validator: {
//         $jsonSchema: {
//             bsonType: "object",
//             required: ["class_id", "student_id"],
//             properties: {
//                 class_id: {
//                     bsonType: "int",
//                     minimum: 0,
//                     maximum: 300,
//                     description: "class_id must be integer between 0 and 300 inclusive"
//                 },
//                 student_id: {
//                     bsonType: "int",
//                     minimum: 0,
//                     description: "learner_id must be integer >= 0"
//                 }
//             }
//         }
//     },
//     validationLevel: "strict",
//     validationAction: "error"
// });
//console.log("Validation modified:", result);

export default db;