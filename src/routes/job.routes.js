import express from "express"
import { uploadJobPost } from "../controllers/job.controller.js";

const router = express.Router()

router.post("/job-description", uploadJobPost);

export default router;