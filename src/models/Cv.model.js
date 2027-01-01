import mongoose from "mongoose";

const cvSchema = new mongoose.Schema({
    fileUrl: String,
    extractedText: String
})

const cvModel = new mongoose.model("userCV", cvSchema);

export default cvModel;