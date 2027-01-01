import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
    postUrl: String,
    jobDescription: String
})

const jobModel = new mongoose.model("jobPost", jobSchema)

export default jobModel;