import express from "express"
import { analysis } from "../controllers/analysis.controller.js";
import { downloadCV } from "../controllers/downloadCV.controller.js";

const router = express.Router()

router.post("/analysis", analysis)
router.get("/download/:analysisID", downloadCV);

export default router;