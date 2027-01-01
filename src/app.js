import express from "express";
import cvRoutes from "./routes/cv.route.js"
import { errorMiddleware } from "./middlewares/error.middleware.js";
import jobRoutes from "./routes/job.routes.js";
import analysisRoute from "./routes/analysis.route.js"
import moreInfoRoute from "./routes/moreInfo.route.js";

const app = express()

app.use(express.json())

app.use("/api/cv", cvRoutes)
app.use("/api", jobRoutes)
app.use("/api", analysisRoute)
app.use("/api/v1", moreInfoRoute)

app.use(errorMiddleware)


export default app;
