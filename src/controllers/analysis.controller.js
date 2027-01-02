import { catchAsyncError } from "../middlewares/catchAsyncError.js";
import cvModel from "../models/Cv.model.js";
import jobModel from "../models/Job.model.js";
import eligibilityPrompt from "../prompts/eligibility.prompt.js";
import ErrorHandler from "../middlewares/error.middleware.js";
import { llmCall } from "../services/llm.service.js";
import evaluateEligibility from "../utils/evaluateEligibility.js";
import analysisModel from "../models/analysis.model.js";
import generatePdf from "../services/generatePdf.js";
import uploadFile from "../services/storage.service.js";

export const analysis = catchAsyncError(async (req, res, next) => {
  const { cvId, jobId } = req.body;

  const cv = await cvModel.findById(cvId);
  const job = await jobModel.findById(jobId);

  if (!cv) {
    return next(new ErrorHandler("CV not found.", 404));
  }

  if (!job) {
    return next(new ErrorHandler("Job not found.", 404));
  }

  const extractedText = cv.extractedText;
  const jobDescription = job.jobDescription;
  const prompt = eligibilityPrompt(extractedText, jobDescription);
  const llmResponse = await llmCall(prompt);

  let result;

  try {
    result = await JSON.parse(llmResponse);
  } catch (err) {
    return next(
      new ErrorHandler("Your llmResponse is not valid JSON String Format", 400),
    );
  }

  let clarificationCount = 0;

  const evaluationResult = await evaluateEligibility(
    result,
    extractedText,
    jobDescription,
    clarificationCount,
    []
  );


  const analysisReport = await analysisModel.create({
    cvId: cvId,
    jobId: jobId,
    analysisResult: result,
    eligibility : {
      status: evaluationResult.status,
    },
    additionalInformationRequired : evaluationResult.additionalInformationRequired || [],
    additionalInformationAnswers: [],
    clarificationCount: 0,
    tailoredCV: evaluationResult.tailoredCv_Result || null
  })

// Generate PDF only when tailored CV exists
if (analysisReport.tailoredCV) {
  try {
    // Convert tailoredCv JSON into PDF_Buffer
    const pdfBuffer = await generatePdf(analysisReport.tailoredCV);

    // Upload PDF_Buffer to ImageKit
    const uploadResult = await uploadFile(
      pdfBuffer,
      `ResumeIQ-${analysisReport._id}.pdf`
    );

    // 3. Save ImageKit information in MongoDB
    analysisReport.pdf = {
      fileId: uploadResult.fileId,
      url: uploadResult.url,
      status: "completed",
      generatedAt: new Date(),
    };

    await analysisReport.save();

  } catch (error) {
    console.error("PDF generation/upload failed:", error);

    analysisReport.pdf.status = "failed";
    await analysisReport.save();
  }
}

  return res.status(200).json({
    success: true,
    analysisID : analysisReport._id,
    analysisReport
  });
});
