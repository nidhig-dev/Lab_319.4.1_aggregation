import express from "express";
import db from "../db/conn.mjs";
import { ObjectId } from "mongodb";
import gradeCTRL from "../controllers/gradeControllers.mjs"
const router = express.Router();


router.route("/")

    //@route:get/api/grades
    //@desc :get all grades
    //@access:public
    .get(gradeCTRL.getAll)

    //  @route: POST /api/grades
    //  @desc: Create New Grade Entry
    //  @access: Public    
    .post(gradeCTRL.createOne)
router.route("/avg")
    .get(async (req, res) => {
        let grades = await db.collection('grades');
        let result = await grades.aggregate(
            [
                {
                    $project: {
                        _id: 1,
                        student_id: 1,
                        class_id: 1,
                        avg: { $avg: '$scores.score' }
                    }
                }
            ]).limit(10).toArray();
        res.json(result);
    })
router.route("/learnergrade/stats")
    .get(async (req, res) => {
        let grades = await db.collection("grades");
        //const indexclass=await grades.createIndex({class_id:1});
        //const indexStudent= await grades.createIndex({student_id:1});
        //const indexName=await grades.createIndex({class_id:1,student_id:1});
        let result = await grades.aggregate(
            [
                {
                    $unwind: "$scores"
                },
                {
                    $group: {
                        _id: "$student_id",
                        avg: {
                            $avg: "$scores.score"
                        }
                    }
                },
                {
                    $facet:
                    {
                        learnersAbove70: [
                            {
                                $match: {
                                    avg: {
                                        $gt: 67
                                    }
                                }
                            },
                            {
                                $count: "total"
                            }
                        ],
                        totalLearners: [
                            {
                                $count: "total"
                            }
                        ]
                    }
                },
                {
                    $project: {
                        learnersAbove70: {
                            $ifNull: [{ $arrayElemAt: ["$learnersAbove70.total", 0] }, 0]

                        },
                        totalLearners: {
                            $ifNull: [{ $arrayElemAt: ["$totalLearners.total", 0] }, 0]
                        }
                    }
                },
                {
                    $addFields:
                    {
                        percentLearner: {
                            $multiply: [
                                {
                                    $divide: [
                                        "$learnersAbove70",
                                        "$totalLearners"
                                    ]
                                }, 100
                            ]
                        }
                    }
                }
            ], { maxTimeMS: 6000, allowDiskUse: true }
        ).toArray();
        res.json(result);
    })

//get by object id
router.route("/:id")
    //@route:get/api/grades/:id
    //@desc :get all grades by object id
    //@access:public

    .get(async (req, res) => {
        //create filterable object
        let query = { _id: new ObjectId(Number(req.params.id)) };
        //let id = req.params.id;
        //choose collection
        let grades = await db.collection('grades');

        //perform action
        let result = await grades.find(query).toArray();

        //send response
        if (result.length == 0)
            res.status(404).json({ msg: "Grade not found" });
        else
            res.json(result);
    })
    //added new entry of score
    /*
     {
    "type": "newexam",
     "score": 6.267513889635468
      }
     */

    .patch(async (req, res) => {
        let query = { _id: new ObjectId(Number(req.params.id)) };
        let updateObj = {
            $push: { scores: req.body },
        }
        let grades = await db.collection('grades');
        let result = await grades.updateOne(query, updateObj);
        res.json(result);

    })
    //pulled that score entry out
    /*
     {
    "type": "newexam",
     "score": 6.267513889635468
      }
     */

    .put(async (req, res) => {
        let query = {
            _id: new ObjectId(Number(req.params.id))
        }
        let updateObj = {
            $pull: { scores: req.body }
        }
        let grades = await db.collection("grades");
        let result = await grades.updateOne(query, updateObj);
        res.json(result);
    })

    //delete entire entry
    .delete(async (req, res) => {
        let query = { _id: new ObjectId(Number(req.params.id)) };
        let grades = await db.collection('grades');
        let result = await grades.deleteOne(query);
        res.json(result);
    });


//get by student id

router.route("/:id/student")
    //@route:get/api/grades/:id/student
    //@desc :get all grades by student id
    //@access:public

    .get(async (req, res) => {
        //create filterable object
        let query = { student_id: Number(req.params.id) };
        //let id = req.params.id;
        //choose collection
        let grades = await db.collection('grades');

        //perform action
        let result = await grades.find(query).limit(5).toArray();

        //send response
        if (result.length == 0)
            res.status(404).json({ msg: "Student Id not found" });
        else
            res.json(result);
    })

    .delete(async (res, req) => {
        let query = {
            learner_id: Number(req.params.id)
        }
        let grades = await db.collection("grades");
        let result = await grades.deleteOne(query);
        res.json(result);

    });
router.route("/:id/class/stats")
    .get(async (req, res) => {
        let grades = await db.collection("grades");
        //const indexclass=await grades.createIndex({class_id:1});
        //const indexStudent= await grades.createIndex({student_id:1});
        //const indexName=await grades.createIndex({class_id:1,student_id:1});
        let id = Number(req.params.id);
        let result = await grades.aggregate(
            [
                {
                    $unwind: "$scores"
                },
                {
                    $match:
                    /**
                     * query: The query in MQL.
                     */
                    {
                        class_id: id
                    }
                },
                {
                    $group: {
                        _id: "$student_id",
                        avg: {
                            $avg: "$scores.score"
                        }
                    }
                },
                {
                    $facet:
                    {
                        learnersAbove70: [
                            {
                                $match: {
                                    avg: {
                                        $gt: 70
                                    }
                                }
                            },
                            {
                                $count: "total"
                            }
                        ],
                        totalLearners: [
                            {
                                $count: "total"
                            }
                        ]
                    }
                },
                {
                    $project: {
                        learnersAbove70: {
                            $ifNull: [{ $arrayElemAt: ["$learnersAbove70.total", 0] }, 0]

                        },
                        totalLearners: {
                            $ifNull: [{ $arrayElemAt: ["$totalLearners.total", 0] }, 0]
                        }
                    }
                },
                {
                    $addFields:
                    {
                        percentLearner: {
                            $multiply: [
                                {
                                    $divide: [
                                        "$learnersAbove70",
                                        "$totalLearners"
                                    ]
                                }, 100
                            ]
                        }
                    }
                }
            ], { maxTimeMS: 6000, allowDiskUse: true }
        ).toArray();
        res.json(result);
    })

//get by class id
router.route("/:id/class")
    //@route:get/api/grades/:id/class
    //@desc :get all grades by class id
    //@access:public

    .get(async (req, res) => {
        //create filterable object
        let query = { class_id: Number(req.params.id) };
        //let id = req.params.id;
        //choose collection
        let grades = await db.collection('grades');

        //perform action
        let result = await grades.find(query).limit(5).toArray();

        //send response
        if (result.length == 0)
            res.status(404).json({ msg: "Class Id not found" });
        else
            res.json(result);
    })
    .patch(async (req, res) => {
        let query = { class_id: Number(req.params.id) };
        let updateObj = {
            $set: { class_id: req.body },
        }
        let grades = await db.collection('grades');
        let result = await grades.updateOne(query, updateObj);
        res.json(result);

    })
    .delete(async (res, req) => {
        let query = {
            class_id: Number(req.params.id)
        }
        let grades = await db.collection("grades");
        let result = await grades.deleteOne(query);
        res.json(result);

    });


//get by class id and student id
router.route("/:classid/class/:studentid/student")
    //@route:get/api/grades/:id/class
    //@desc :get all grades by class id
    //@access:public

    .get(async (req, res) => {
        //create filterable object
        let query = {
            class_id: Number(req.params.classid),
            student_id: Number(req.params.studentid),
        };
        //let id = req.params.id;
        //choose collection
        let grades = await db.collection('grades');

        //perform action
        let result = await grades.find(query).limit(5).toArray();

        //send response
        if (result.length == 0)
            res.status(404).json({ msg: "Class/student Id not found" });
        else
            res.json(result);
    })
router.get("/learner/:id/avg-class", async (req, res) => {
    let collection = await db.collection("grades");

    let result = await collection
        .aggregate([
            {
                $match: { student_id: Number(req.params.id) },
            },
            {
                $unwind: { path: "$scores" },
            },
            {
                $group: {
                    _id: "$class_id",
                    quiz: {
                        $push: {
                            $cond: {
                                if: { $eq: ["$scores.type", "quiz"] },
                                then: "$scores.score",
                                else: "$$REMOVE",
                            },
                        },
                    },
                    exam: {
                        $push: {
                            $cond: {
                                if: { $eq: ["$scores.type", "exam"] },
                                then: "$scores.score",
                                else: "$$REMOVE",
                            },
                        },
                    },
                    homework: {
                        $push: {
                            $cond: {
                                if: { $eq: ["$scores.type", "homework"] },
                                then: "$scores.score",
                                else: "$$REMOVE",
                            },
                        },
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    class_id: "$_id",
                    avg: {
                        $sum: [
                            { $multiply: [{ $avg: "$exam" }, 0.5] },
                            { $multiply: [{ $avg: "$quiz" }, 0.3] },
                            { $multiply: [{ $avg: "$homework" }, 0.2] },
                        ],
                    },
                },
            },

        ])
        .toArray();

    if (!result) res.send("Not found").status(404);
    else res.send(result).status(200);
});


export default router;