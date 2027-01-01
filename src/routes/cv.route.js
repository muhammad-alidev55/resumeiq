import express from "express";
import { uploadCV } from "../controllers/cv.controller.js";
import multer, { memoryStorage } from "multer";

const router = express.Router();

const upload = multer({ storage: memoryStorage() });
router.post("/upload", upload.single("resume"), uploadCV);

export default router;
