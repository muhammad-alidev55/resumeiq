import express from "express"
import { moreInfo } from "../controllers/moreInfo.controller.js";

const router = express.Router()

router.post("/additional-information", moreInfo)

export default router;