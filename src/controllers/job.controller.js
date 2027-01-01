import { catchAsyncError } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.middleware.js";
import jobModel from "../models/Job.model.js";
import { textFromUrl } from "../prompts/textFromUrl.prompt.js";
import { scrapeJobDescription } from "../services/jobScraper.service.js";
import { llmCall } from "../services/llm.service.js";

export const uploadJobPost = catchAsyncError(async (req, res, next) => {
  const { text, url } = req.body;

  if (!text && !url) {
    return next(
      new ErrorHandler(
        "Job description & Url are missed. Please input at least option.",
        400,
      ),
    );
  }

  const webpageText = url ? await scrapeJobDescription(url) : null;

  const finalText = text || webpageText;

  if (!finalText) {
    return next(new ErrorHandler("Unable to retrieve job description.", 400));
  }

  const prompt = textFromUrl(finalText);

  const finalJobInfo = await llmCall(prompt)

  console.log("Final job information is given below: \n\n", finalJobInfo)

  const uploadJobDescription = await jobModel.create({
    postUrl: url,
    jobDescription: finalJobInfo,
  });

  res.status(200).json({
    success: true,
    uploadJobDescription,
    jobId: uploadJobDescription._id,
  });
});
